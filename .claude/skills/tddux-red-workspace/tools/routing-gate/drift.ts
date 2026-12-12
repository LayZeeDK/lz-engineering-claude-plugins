// Ask-class drift: every restatement of the router names the ask classes the seam in red-green-refactor.md names,
// minus the ones it declares it leaves out. Routing facts are compared, never bytes, so a paraphrase passes and a
// dropped or added ask does not. Repository-only; nothing here ships with the plugin.
import type { RoutingBranch } from "../lib/routing/branches.ts";
import { covers } from "../lib/routing/case-routing.ts";
import { destinationsIn } from "../lib/routing/destinations.ts";
import { sentenceChunks } from "../lib/routing/regions.ts";
import type { RoutingSurface } from "../lib/routing/surfaces.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, parsedOf } from "./context.ts";

export interface AskClass {
  readonly id: string;
  readonly tokens: readonly string[];
}

// Tokens are the seam's own words, and each is contiguous in every copy that carries the class.
export const askClasses: readonly AskClass[] = [
  { id: "next-test", tokens: ["test comes next"] },
  { id: "assert", tokens: ["what a test should assert"] },
  { id: "name", tokens: ["how to name it"] },
  { id: "good-test", tokens: ["good test"] },
  { id: "pins", tokens: ["code that already works"] },
  { id: "make-pass", tokens: ["make a failing test pass"] },
  { id: "add-behavior", tokens: ["add a new behavior"] },
  { id: "change-behavior", tokens: ["change what working code does"] },
  { id: "improve-structure", tokens: ["improve structure or readability without changing behavior"] },
  { id: "clean-up", tokens: ["clean up this function"] },
  { id: "tidy-test-file", tokens: ["tidy this test file"] },
  { id: "dedupe", tokens: ["de-duplicate this module"] },
  { id: "just-finished", tokens: ["just finished making a test pass"] },
  { id: "test-file-code", tokens: ["happens to live in a test file"] },
  { id: "no-tests", tokens: ["no tests"] },
  { id: "test-itself", tokens: ["how it reads as a test"] },
  { id: "stance", tokens: ["already writes its tests"] },
  { id: "shape", tokens: ["arrange-act-assert"] },
  { id: "right-reason", tokens: ["fail for the right reason"] },
];

export const sourceSurface = "beck-seam";

// The classes each copy leaves out of its restatement, measured on the shipped text.
export const omits: Readonly<Record<string, readonly string[]>> = {
  "red-step1": [],
  "tpp-step1": [],
  "refactor-step1": [],
  "red-narrative": ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "test-itself", "stance", "shape", "right-reason"],
  "refactor-narrative": ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "test-itself", "stance", "shape", "right-reason"],
  "tpp-narrative": ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "no-tests", "test-itself", "stance", "shape", "right-reason"],
  "laws-classify": ["test-file-code", "no-tests", "stance", "shape", "right-reason"],
};

export interface ClassOwner {
  readonly branchId: string;
  // The skills the class routes to, in order, joined with ">"; "" when the sentence routes nowhere.
  readonly owner: string;
}

// A class sentence that says "is (x)" for a lettered branch 1x the surface does not have.
export interface DanglingRef {
  readonly branchId: string;
  readonly dangling: string;
}

export type ClassRoute = ClassOwner | DanglingRef;

const isDangling = (route: ClassRoute | undefined): route is DanglingRef => route !== undefined && "dangling" in route;

type OwnerBranch = Pick<RoutingBranch, "branchId" | "conditionText" | "destinations">;

// The first sentence, in branch order, that holds the class decides its owner: the skills that sentence names; for
// a sentence that names none but says "is (x)", lettered branch 1x's skills, or a dangling reference when the surface
// has no branch 1x; otherwise its branch's skills.
export function classOwner(branches: readonly OwnerBranch[], askClass: AskClass): ClassRoute | null {
  const tokens = { matchTokens: askClass.tokens };
  const hit = branches
    .flatMap((branch) => sentenceChunks(branch.conditionText).map((chunk) => ({ branch, sentence: chunk.text })))
    .find(({ sentence }) => covers({ conditionText: sentence }, tokens));

  if (hit === undefined) {
    return null;
  }

  const branchId = hit.branch.branchId;
  const named = destinationsIn(hit.sentence);

  if (named.length > 0) {
    return { branchId, owner: named.join(">") };
  }

  const letter = /\bis \(([a-z])\)/.exec(hit.sentence)?.[1];

  if (letter === undefined) {
    return { branchId, owner: hit.branch.destinations.join(">") };
  }

  const target = branches.find((branch) => branch.branchId === `1${letter}`);

  return target === undefined ? { branchId, dangling: letter } : { branchId, owner: target.destinations.join(">") };
}

export function classMap(branches: readonly OwnerBranch[]): ReadonlyMap<string, ClassRoute> {
  return new Map(
    askClasses.flatMap((askClass) => {
      const found = classOwner(branches, askClass);

      return found === null ? [] : [[askClass.id, found] as const];
    }),
  );
}

const danglingFinding = (id: string, where: string, route: ClassRoute | undefined): string[] =>
  isDangling(route) ? [`DANGLING ${id} (${where}#${route.branchId} says is (${route.dangling}), and no branch 1${route.dangling} exists)`] : [];

// DANGLING: the sentence holding the class points at a lettered branch its surface lacks, so it has no owner to
// compare. MISSING: the seam has the class and the copy neither has nor omits it. EXTRA: the copy has a class the
// seam lacks or one it declares it omits. OWNER: both have it and route it to different skills.
export function driftOf(source: ReadonlyMap<string, ClassRoute>, copy: ReadonlyMap<string, ClassRoute>, omitted: readonly string[]): string[] {
  return askClasses.flatMap(({ id }) => {
    const inSource = source.get(id);
    const inCopy = copy.get(id);
    const left = omitted.includes(id);

    if (isDangling(inSource) || isDangling(inCopy)) {
      return [...danglingFinding(id, `${sourceSurface} `, inSource), ...danglingFinding(id, "", inCopy)];
    }

    if (inCopy === undefined) {
      return inSource === undefined || left ? [] : [`MISSING ${id} (${sourceSurface} #${inSource.branchId} -> ${inSource.owner})`];
    }

    if (inSource === undefined || left) {
      return [`EXTRA ${id} (#${inCopy.branchId} -> ${inCopy.owner})`];
    }

    return inCopy.owner === inSource.owner
      ? []
      : [`OWNER ${id} (#${inCopy.branchId} -> ${inCopy.owner}, ${sourceSurface} #${inSource.branchId} -> ${inSource.owner})`];
  });
}

const label = (surfaceId: string): string => `[cls-05] ask-class drift -- ${surfaceId} matches ${sourceSurface}`;

type SourceRead = { readonly ok: true; readonly map: ReadonlyMap<string, ClassRoute> } | { readonly ok: false; readonly why: string };

function readSource(context: GateContext): SourceRead {
  const source = context.routerSurfaces.find((surface) => surface.id === sourceSurface);

  if (source === undefined) {
    return { ok: false, why: `the source surface ${sourceSurface} is not declared` };
  }

  const parsed = parsedOf(context, source);

  return parsed.ok ? { ok: true, map: classMap(parsed.branches) } : { ok: false, why: `the source ${sourceSurface} does not parse: ${parsed.why}` };
}

const omitLists: ReadonlyMap<string, readonly string[]> = new Map(Object.entries(omits));

// Each check that cannot run is a FAIL row with its reason, never a skip: no source to compare with, no declared
// omission list, or a copy that does not parse.
function copyRow(context: GateContext, source: SourceRead, surface: RoutingSurface): ReportLine {
  const omitted = omitLists.get(surface.id);
  const parsed = parsedOf(context, surface);
  const fail = (why: string): ReportLine => row(false, label(surface.id), `${surface.file}: ${why}`);

  if (!source.ok) {
    return fail(source.why);
  }

  if (omitted === undefined) {
    return fail(`no omission list is declared for ${surface.id}`);
  }

  if (!parsed.ok) {
    return fail(parsed.why);
  }

  const copyMap = classMap(parsed.branches);
  const findings = driftOf(source.map, copyMap, omitted);

  return findings.length === 0 ? row(true, label(surface.id), `${String(copyMap.size)} ask classes, omits [${omitted.join(", ")}]`) : fail(findings.join("; "));
}

export function askClassDrift(context: GateContext): ReportLine[] {
  const source = readSource(context);
  const copies = context.routerSurfaces.filter((surface) => surface.id !== sourceSurface);
  const undeclared = [...omitLists.keys()].filter((id) => !copies.some((surface) => surface.id === id));

  return [
    text(`[cls-05] ask-class drift -- each copy carries the seam's ask classes, minus its declared omissions`),
    ...copies.map((surface) => copyRow(context, source, surface)),
    ...undeclared.map((id) => row(false, label(id), `the omission list for ${id} names no router copy this gate declares`)),
    text(""),
  ];
}
