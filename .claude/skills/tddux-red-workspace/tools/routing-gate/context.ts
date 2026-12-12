// Everything the routing gate reads, gathered once into a read-only context the rule families share. Repository-only;
// nothing here ships with the plugin.
//
// Fail-closed reads: a surface file that cannot be read becomes "", which has no heading, so its parse fails and the
// scan floor reports it. No read is gated on an existence probe, so every surface gets its rows on every run.
import fs from "node:fs";
import path from "node:path";

import { type ParseResult, parseRoutingBranches } from "../lib/routing/branches.ts";
import type { RoutingCase } from "../lib/routing/case-routing.ts";
import { escapeRegExp, flatten } from "../lib/routing/regions.ts";
import { type RoutingSurface, routingSurfaces } from "../lib/routing/surfaces.ts";
import { text, type ReportLine } from "../lib/report.ts";

export { flatten };

export interface GateInputs {
  // The corpus path as the header prints it, relative to the repository root.
  readonly corpusShown: string;
  readonly cases: readonly RoutingCase[];
  readonly surfaces: readonly RoutingSurface[];
  // Repository-relative path (forward slashes) to its text; "" when the file could not be read.
  readonly texts: ReadonlyMap<string, string>;
  // Every `.md` file under plugins/tddux, repository-relative path (forward slashes) to its text, for the rules that
  // read the whole plugin rather than the declared surfaces.
  readonly markdown?: ReadonlyMap<string, string>;
}

export interface GateContext extends GateInputs {
  readonly markdown: ReadonlyMap<string, string>;
  // The three step-1 decision procedures: routers whose branches are lettered sub-items.
  readonly step1Surfaces: readonly RoutingSurface[];
  readonly routerSurfaces: readonly RoutingSurface[];
  readonly parsed: ReadonlyMap<string, ParseResult>;
}

export type ContextResult = { readonly ok: true; readonly context: GateContext } | { readonly ok: false; readonly message: string };

export const skillFile = (skill: string): string => `plugins/tddux/skills/${skill}/SKILL.md`;

export const refactorSkillFile = skillFile("tddux-refactor");

export const beckReferenceFile = "plugins/tddux/references/red-green-refactor.md";

export const textOf = (context: Pick<GateInputs, "texts">, rel: string): string => context.texts.get(rel) ?? "";

export function parsedOf(context: GateContext, surface: RoutingSurface): ParseResult {
  const parsed = context.parsed.get(surface.id);

  if (parsed === undefined) {
    throw new Error(`surface ${surface.id} is not one of the gate's declared surfaces`);
  }

  return parsed;
}

export function buildContext(inputs: GateInputs): GateContext {
  const { corpusShown, cases, surfaces, texts } = inputs;

  return {
    corpusShown,
    cases,
    surfaces,
    texts,
    markdown: inputs.markdown ?? new Map(),
    step1Surfaces: surfaces.filter((s) => s.kind === "router" && s.parseMode === "lettered"),
    routerSurfaces: surfaces.filter((s) => s.kind === "router"),
    parsed: new Map(surfaces.map((s) => [s.id, parseRoutingBranches(textOf(inputs, s.file), s)] as const)),
  };
}

// The words as a pattern that matches them literally across any run of whitespace, so a phrase wrapped over lines
// still matches and a `?` or `(` in a word is a character, not regex syntax.
export const wordsPattern = (words: string): RegExp => new RegExp(words.trim().split(/\s+/).map(escapeRegExp).join("\\s+"));

// A copy of the context with the first match of `pattern` in the surface's section replaced: the in-memory edit a
// removal control makes. The section runs from its exact `## <heading>` line to the next `## ` heading, so an edit
// cannot land in the next surface of the same file. It throws when the surface is undeclared, its heading is absent
// or nothing in the section matches, so a control that edits nothing cannot pass.
export function editSurface(context: GateContext, surfaceId: string, pattern: RegExp, replacement: string): GateContext {
  const surface = context.surfaces.find((s) => s.id === surfaceId);

  if (surface === undefined) {
    throw new Error(`surface ${surfaceId} is not declared`);
  }

  const before = textOf(context, surface.file);
  const start = before.search(new RegExp(`^## ${escapeRegExp(surface.heading)}[ \\t]*$`, "m"));

  if (start < 0) {
    throw new Error(`${surface.file}: no "## ${surface.heading}" heading`);
  }

  const next = before.indexOf("\n## ", start);
  const end = next === -1 ? before.length : next;
  const section = before.slice(start, end);
  const edited = section.replace(pattern, replacement);

  if (edited === section) {
    throw new Error(`${surface.file}: ${String(pattern)} changes nothing in "## ${surface.heading}"`);
  }

  return buildContext({ ...context, texts: new Map(context.texts).set(surface.file, before.slice(0, start) + edited + before.slice(end)) });
}

// The context with each phrase removed from the surface on its own, as a corpus case's match tokens need: they are
// all required, but not adjacent.
export const withoutWords = (context: GateContext, surfaceId: string, phrases: readonly string[]): GateContext =>
  phrases.reduce((edited, phrase) => editSurface(edited, surfaceId, wordsPattern(phrase), ""), context);

const fail = (message: string): never => {
  throw new Error(message);
};

// The corpus cases with these ids, in the order asked.
export const casesById = (context: Pick<GateInputs, "cases">, ids: readonly string[]): RoutingCase[] =>
  ids.map((id) => context.cases.find((kase) => kase.id === id) ?? fail(`the corpus has no case ${id}`));

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null;
}

const shown = (value: unknown): string => (typeof value === "string" ? value : String(value));

// Each case is read field by field. A malformed field keeps a value the corpus floor reports (an owner outside the
// vocabulary, no usable match tokens) rather than stopping the gate, so a broken case is a FAIL row with its id.
function parseCase(value: unknown): RoutingCase {
  const record = isRecord(value) ? value : {};
  const tokens = record["matchTokens"];
  const secondHop = record["expectedSecondHop"];

  return {
    id: shown(record["id"]),
    expectedOwner: shown(record["expectedOwner"]),
    expectedSecondHop: secondHop ? shown(secondHop) : null,
    matchTokens: Array.isArray(tokens) ? tokens.filter((t: unknown): t is string => typeof t === "string") : [],
  };
}

// A corpus without a `cases` array has no cases, which the corpus floor reports.
export function parseCorpus(value: unknown): RoutingCase[] {
  const cases = isRecord(value) ? value["cases"] : undefined;

  return Array.isArray(cases) ? cases.map(parseCase) : [];
}

// RGR_ROUTING_ROOT points the gate at a copy of the tree, so the evasion suite never mutates a tracked file; else the
// root is four folders above the tools folder.
export const repoRootFrom = (override: string | undefined, toolsDir: string): string =>
  override ? path.resolve(override) : path.resolve(toolsDir, "..", "..", "..", "..");

function readOrEmpty(file: string): string {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return "";
  }
}

// Every `.md` path under plugins/tddux, repository-relative and sorted; none when the folder cannot be listed.
function pluginMarkdownFiles(repoRoot: string): string[] {
  try {
    return fs
      .readdirSync(path.join(repoRoot, "plugins", "tddux"), { recursive: true, encoding: "utf8" })
      .filter((rel) => rel.endsWith(".md"))
      .map((rel) => `plugins/tddux/${rel.split(path.sep).join("/")}`)
      .sort();
  } catch {
    return [];
  }
}

// A corpus that cannot be read or parsed means the gate could not run at all, so it is an error result (exit 2),
// never a check failure.
export function readContext(repoRoot: string): ContextResult {
  const corpusPath = path.join(repoRoot, ".claude", "skills", "tddux-red-workspace", "tools", "rgr-cases.json");
  const corpusShown = path.relative(repoRoot, corpusPath);
  let corpus: unknown;

  try {
    corpus = JSON.parse(fs.readFileSync(corpusPath, "utf8"));
  } catch (error) {
    return {
      ok: false,
      message: `SUMMARY: RGR-ROUTING ERROR -- cannot read or parse ${corpusShown}: ${error instanceof Error ? error.message : String(error)}`,
    };
  }

  const files = [...new Set(routingSurfaces.map((s) => s.file))];
  const read = (rel: string) => [rel, readOrEmpty(path.join(repoRoot, ...rel.split("/")))] as const;
  const texts = new Map(files.map(read));
  const markdown = new Map(pluginMarkdownFiles(repoRoot).map(read));

  return { ok: true, context: buildContext({ corpusShown, cases: parseCorpus(corpus), surfaces: routingSurfaces, texts, markdown }) };
}

export function header(context: GateContext): ReportLine[] {
  const routers = context.routerSurfaces.length;
  const total = context.surfaces.length;

  return [
    text("RGR routing gate (exhaustive + at-most-one + single-axis over a parsed routing table)"),
    text(`  surfaces: ${String(total)} (${String(routers)} router, ${String(total - routers)} mode-gate)`),
    text(`  corpus:   ${String(context.cases.length)} cases from ${context.corpusShown}`),
    text(""),
  ];
}
