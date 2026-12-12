// What the gate's tests build their contexts with: the real tree, and in-memory edits of it that removal controls
// make. The gate itself calls none of this. Repository-only; nothing here ships with the plugin.
import path from "node:path";

import type { RoutingCase } from "../lib/routing/case-routing.ts";
import { escapeRegExp } from "../lib/routing/regions.ts";
import { buildContext, type GateContext, type GateInputs, readContext, repoRootFrom, textOf } from "./context.ts";

// The tracked tree, read as the gate reads it.
export function realGateContext(): GateContext {
  const result = readContext(repoRootFrom(undefined, path.dirname(import.meta.dirname)));

  if (!result.ok) {
    throw new Error(result.message);
  }

  return result.context;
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
