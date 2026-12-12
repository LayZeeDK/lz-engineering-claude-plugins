// Ask-class drift: every restatement of the router names the ask classes the seam in red-green-refactor.md names,
// minus the ones it declares it leaves out. Routing facts are compared, never bytes: the words around an ask may
// change, its tokens may not, and a dropped or added ask fails. Repository-only; nothing here ships with the plugin.
import type { RoutingBranch } from "../lib/routing/branches.ts";
import { covers } from "../lib/routing/case-routing.ts";
import { destinationsIn } from "../lib/routing/destinations.ts";
import { sentenceChunks } from "../lib/routing/regions.ts";
import type { RoutingSurface } from "../lib/routing/surfaces.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, parsedOf } from "./context.ts";

// The same match-token shape as a corpus case, so `covers` reads an ask class directly. `cases` names the corpus
// cases whose ask-words a surface carries when it carries this class: the coverage floor of each free router is
// derived from it, so the registry is the one list of asks every rule reads.
export interface AskClass {
  readonly id: string;
  readonly matchTokens: readonly string[];
  readonly cases: readonly string[];
}

// Tokens are the seam's own words, and each is contiguous in every copy that carries the class.
export const askClasses: readonly AskClass[] = [
  { id: "next-test", matchTokens: ["test comes next"], cases: [] },
  { id: "assert", matchTokens: ["what a test should assert"], cases: [] },
  { id: "name", matchTokens: ["how to name it"], cases: [] },
  { id: "good-test", matchTokens: ["good test"], cases: ["c3"] },
  { id: "pins", matchTokens: ["code that already works"], cases: ["c10"] },
  { id: "make-pass", matchTokens: ["make a failing test pass"], cases: ["c6"] },
  { id: "add-behavior", matchTokens: ["add a new behavior"], cases: ["c4"] },
  { id: "change-behavior", matchTokens: ["change what working code does"], cases: [] },
  { id: "improve-structure", matchTokens: ["improve structure or readability without changing behavior"], cases: [] },
  { id: "clean-up", matchTokens: ["clean up this function"], cases: [] },
  { id: "tidy-test-file", matchTokens: ["tidy this test file"], cases: ["c5"] },
  { id: "dedupe", matchTokens: ["de-duplicate this module"], cases: [] },
  { id: "just-finished", matchTokens: ["just finished making a test pass"], cases: ["c1"] },
  { id: "test-file-code", matchTokens: ["happens to live in a test file"], cases: ["c5"] },
  { id: "no-tests", matchTokens: ["no tests"], cases: [] },
  { id: "test-itself", matchTokens: ["how it reads as a test"], cases: [] },
  { id: "stance", matchTokens: ["already writes its tests"], cases: ["c11"] },
  { id: "shape", matchTokens: ["how to structure", "arrange-act-assert", "the test being written"], cases: ["c12"] },
  { id: "right-reason", matchTokens: ["fail for the right reason"], cases: ["c13"] },
];

export const sourceSurface = "beck-seam";

const narrativeOmits = ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "test-itself", "stance", "shape", "right-reason"];

// The classes each copy leaves out of its restatement, measured on the shipped text. A Map, so a surface id that is
// an Object.prototype key cannot read a prototype member as its list.
export const omits: ReadonlyMap<string, readonly string[]> = new Map<string, readonly string[]>([
  ["red-step1", []],
  ["tpp-step1", []],
  ["refactor-step1", []],
  ["red-narrative", narrativeOmits],
  ["refactor-narrative", narrativeOmits],
  ["tpp-narrative", ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "no-tests", "test-itself", "stance", "shape", "right-reason"]],
  ["laws-classify", ["test-file-code", "no-tests"]],
]);

// What the registry may not hold: a blank or repeated id, a class with no usable token, or an omission of a class it
// does not register.
export function registryProblems(classes: readonly AskClass[], omissions: ReadonlyMap<string, readonly string[]>): string[] {
  const ids = classes.map(({ id }) => id);

  return [
    ...ids.filter((id, i) => id === "" || ids.indexOf(id) !== i).map((id) => `blank or repeated id "${id}"`),
    ...classes.filter(({ matchTokens }) => matchTokens.length === 0 || matchTokens.some((t) => t.trim() === "")).map(({ id }) => `"${id}" has a blank token or none`),
    ...[...omissions].flatMap(([surfaceId, omitted]) => omitted.filter((id) => !ids.includes(id)).map((id) => `${surfaceId} omits "${id}", which is not a registered class`)),
  ];
}

interface ClassOwner {
  readonly branchId: string;
  // The skills the class routes to, in order, joined with ">"; "" when the sentence routes nowhere.
  readonly owner: string;
}

// A class sentence that says "is (x)" for a lettered branch 1x the surface does not have.
interface DanglingRef {
  readonly branchId: string;
  readonly dangling: string;
}

type ClassRoute = ClassOwner | DanglingRef;

const isDangling = (route: ClassRoute | undefined): route is DanglingRef => route !== undefined && "dangling" in route;

type OwnerBranch = Pick<RoutingBranch, "branchId" | "conditionText" | "destinations">;

// The first sentence, in branch order, that holds the class decides its owner: the skills that sentence names; for
// a sentence that names none but says "is (x)", lettered branch 1x's skills, or a dangling reference when the surface
// has no branch 1x; otherwise its branch's skills.
export function classOwner(branches: readonly OwnerBranch[], askClass: AskClass): ClassRoute | null {
  const hit = branches
    .flatMap((branch) => sentenceChunks(branch.conditionText).map((chunk) => ({ branch, sentence: chunk.text })))
    .find(({ sentence }) => covers({ conditionText: sentence }, askClass));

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

const danglingFinding = (id: string, route: ClassRoute | undefined, surfaceId?: string): string[] =>
  isDangling(route)
    ? [`DANGLING ${id} (${surfaceId === undefined ? "" : `${surfaceId} `}#${route.branchId} says is (${route.dangling}), and no branch 1${route.dangling} exists)`]
    : [];

// DANGLING: the sentence holding the class points at a lettered branch its surface lacks, so it has no owner to
// compare. MISSING: the seam has the class and the copy neither has nor omits it. EXTRA: the copy has a class the
// seam lacks or one it declares it omits. OWNER: both have it and route it to different skills.
function driftOf(source: ReadonlyMap<string, ClassRoute>, copy: ReadonlyMap<string, ClassRoute>, omitted: readonly string[]): string[] {
  return askClasses.flatMap(({ id }) => {
    const inSource = source.get(id);
    const inCopy = copy.get(id);
    const left = omitted.includes(id);

    if (isDangling(inSource) || isDangling(inCopy)) {
      return [...danglingFinding(id, inSource, sourceSurface), ...danglingFinding(id, inCopy)];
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

const prefix = "[cls-05] ask-class drift --";

const label = (surfaceId: string): string => `${prefix} ${surfaceId} matches ${sourceSurface}`;

type SourceRead = { readonly ok: true; readonly map: ReadonlyMap<string, ClassRoute> } | { readonly ok: false; readonly why: string };

function readSource(context: GateContext): SourceRead {
  const source = context.routerSurfaces.find((surface) => surface.id === sourceSurface);

  if (source === undefined) {
    return { ok: false, why: `the source surface ${sourceSurface} is not declared` };
  }

  const parsed = parsedOf(context, source);

  return parsed.ok ? { ok: true, map: classMap(parsed.branches) } : { ok: false, why: `the source ${sourceSurface} does not parse: ${parsed.why}` };
}

// Each check that cannot run is a FAIL row with its reason, never a skip: no source to compare with, no declared
// omission list, or a copy that does not parse.
function copyRow(context: GateContext, source: SourceRead, surface: RoutingSurface, omissions: ReadonlyMap<string, readonly string[]>): ReportLine {
  const omitted = omissions.get(surface.id);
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

const registryLabel = `[cls-05] ask-class registry -- ${sourceSurface} carries every registered class`;

// A class that leaves the seam and every copy in one edit drifts nowhere, so the seam itself must carry every
// registered class.
function registryRow(source: SourceRead, omissions: ReadonlyMap<string, readonly string[]>): ReportLine {
  if (!source.ok) {
    return row(false, registryLabel, source.why);
  }

  const lacking = askClasses.filter(({ id }) => !source.map.has(id)).map(({ id }) => id);
  const problems = [...(lacking.length === 0 ? [] : [`${sourceSurface} lacks [${lacking.join(", ")}]`]), ...registryProblems(askClasses, omissions)];

  return problems.length === 0 ? row(true, registryLabel, `${String(askClasses.length)} classes`) : row(false, registryLabel, problems.join("; "));
}

export function askClassDrift(context: GateContext, omissions: ReadonlyMap<string, readonly string[]> = omits): ReportLine[] {
  const source = readSource(context);
  const copies = context.routerSurfaces.filter((surface) => surface.id !== sourceSurface);
  const undeclared = [...omissions.keys()].filter((id) => !copies.some((surface) => surface.id === id));

  return [
    text(`${prefix} each copy carries the seam's ask classes, minus its declared omissions`),
    ...copies.map((surface) => copyRow(context, source, surface, omissions)),
    ...undeclared.map((id) => row(false, label(id), `the omission list for ${id} names no router copy this gate declares`)),
    registryRow(source, omissions),
    text(""),
  ];
}
