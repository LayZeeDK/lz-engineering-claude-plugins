// Ask-class drift: every restatement of the router names the ask classes the seam in red-green-refactor.md names,
// minus the ones it declares it leaves out. Routing facts are compared, never bytes, so a paraphrase passes and a
// dropped or added ask does not. Repository-only; nothing here ships with the plugin.
import type { RoutingBranch } from "../lib/routing/branches.ts";
import { covers } from "../lib/routing/case-routing.ts";
import { destinationsIn } from "../lib/routing/destinations.ts";
import { sentenceChunks } from "../lib/routing/regions.ts";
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
  { id: "shape", tokens: ["structure this test"] },
  { id: "right-reason", tokens: ["fail for the right reason"] },
];

export const sourceSurface = "beck-seam";

// The classes each copy leaves out of its restatement, measured on the shipped text.
export const omits: Readonly<Record<string, readonly string[]>> = {
  "red-step1": [],
  "tpp-step1": [],
  "refactor-step1": [],
  "red-narrative": ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "test-itself"],
  "refactor-narrative": ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "test-itself"],
  "tpp-narrative": ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "no-tests", "test-itself"],
  "laws-classify": ["test-file-code", "no-tests"],
};

export interface ClassOwner {
  readonly branchId: string;
  // The skills the class routes to, in order, joined with ">"; "" when the sentence routes nowhere.
  readonly owner: string;
}

type OwnerBranch = Pick<RoutingBranch, "branchId" | "conditionText" | "destinations">;

// The first sentence, in branch order, that holds the class decides its owner: the skills that sentence names; for
// a sentence that names none but says "is (x)", lettered branch 1x's skills; otherwise its branch's skills.
export function classOwner(branches: readonly OwnerBranch[], askClass: AskClass): ClassOwner | null {
  const tokens = { matchTokens: askClass.tokens };
  const hit = branches
    .flatMap((branch) => sentenceChunks(branch.conditionText).map((chunk) => ({ branch, sentence: chunk.text })))
    .find(({ sentence }) => covers({ conditionText: sentence }, tokens));

  if (hit === undefined) {
    return null;
  }

  const named = destinationsIn(hit.sentence);
  const letter = /\bis \(([a-e])\)/.exec(hit.sentence)?.[1];
  const skills =
    named.length > 0
      ? named
      : letter === undefined
        ? hit.branch.destinations
        : (branches.find((branch) => branch.branchId === `1${letter}`)?.destinations ?? []);

  return { branchId: hit.branch.branchId, owner: skills.join(">") };
}

export function classMap(branches: readonly OwnerBranch[]): ReadonlyMap<string, ClassOwner> {
  return new Map(
    askClasses.flatMap((askClass) => {
      const found = classOwner(branches, askClass);

      return found === null ? [] : [[askClass.id, found] as const];
    }),
  );
}

// MISSING: the seam has the class and the copy neither has nor omits it. EXTRA: the copy has a class the seam lacks
// or one it declares it omits.
export function driftOf(source: ReadonlyMap<string, ClassOwner>, copy: ReadonlyMap<string, ClassOwner>, omitted: readonly string[]): string[] {
  return askClasses.flatMap(({ id }) => {
    const inSource = source.get(id);
    const inCopy = copy.get(id);
    const left = omitted.includes(id);

    if (inCopy === undefined) {
      return inSource === undefined || left ? [] : [`MISSING ${id} (${sourceSurface} #${inSource.branchId} -> ${inSource.owner})`];
    }

    return inSource === undefined || left ? [`EXTRA ${id} (#${inCopy.branchId} -> ${inCopy.owner})`] : [];
  });
}

const label = (surfaceId: string): string => `[cls-05] ask-class drift -- ${surfaceId} matches ${sourceSurface}`;

export function askClassDrift(context: GateContext): ReportLine[] {
  const source = context.routerSurfaces.find((surface) => surface.id === sourceSurface);
  const sourceMap = source === undefined ? new Map<string, ClassOwner>() : classMap(parsedOf(context, source).branches);
  const copies = context.routerSurfaces.filter((surface) => surface.id !== sourceSurface);

  return [
    text(`[cls-05] ask-class drift -- each copy carries the seam's ask classes, minus its declared omissions`),
    ...copies.map((surface) => {
      const omitted = omits[surface.id] ?? [];
      const copyMap = classMap(parsedOf(context, surface).branches);
      const findings = driftOf(sourceMap, copyMap, omitted);

      return row(
        findings.length === 0,
        label(surface.id),
        findings.length === 0 ? `${String(copyMap.size)} ask classes, omits [${omitted.join(", ")}]` : `${surface.file}: ${findings.join("; ")}`,
      );
    }),
    text(""),
  ];
}
