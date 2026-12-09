// The floors that keep the gate from passing with nothing to check: every surface parses, the corpus is loaded and
// keeps its declared shape, and each free router still covers its measured cases. Repository-only; nothing here ships
// with the plugin.
import type { ParseResult } from "../lib/routing/branches.ts";
import type { RoutingCase } from "../lib/routing/case-routing.ts";
import { type RoutingSurface, routingSurfaces, skillNames } from "../lib/routing/surfaces.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, parsedOf } from "./context.ts";

const ownerVocabulary: readonly string[] = [...skillNames, "NONE"];
const skills: readonly string[] = skillNames;

// Every listed surface parses to at least one branch, over a non-empty list.
export function scanFloorOk(surfaces: readonly RoutingSurface[], parse: (surface: RoutingSurface) => ParseResult): boolean {
  return surfaces.length > 0 && surfaces.every((surface) => parse(surface).ok);
}

export function scanFloor(context: GateContext): ReportLine[] {
  return [
    text("[cls] scan floor -- every declared surface parses to at least one branch"),
    ...context.surfaces.map((surface) => {
      const result = parsedOf(context, surface);

      return row(
        scanFloorOk([surface], () => result),
        `[cls] scan floor -- ${surface.id}`,
        result.ok ? `${String(result.branches.length)} branch(es) from ${surface.file}` : `${result.why} (${surface.file})`,
      );
    }),
    text(""),
  ];
}

const usableTokens = (kase: RoutingCase): readonly string[] => kase.matchTokens.filter((t) => t.trim() !== "");

const bracketed = (ids: readonly string[]): string => (ids.length ? ` [${ids.join(", ")}]` : "");

// Why the corpus or the surface list would let the assertions pass with nothing to check, or would retire one of
// them: the corpus is an input to every assertion, so its own shape is part of the floor. One no-owner case, one
// ordered two-hop and owners from the real vocabulary are the claims the assertions cannot restate for themselves;
// the counts are exactly one, so which case pins the two-hop order is never ambiguous.
export function corpusFloorReasons(cases: readonly RoutingCase[], surfaces: readonly RoutingSurface[]): string[] {
  const step1 = surfaces.filter((s) => s.kind === "router" && s.parseMode === "lettered");
  const tokenless = cases.filter((c) => usableTokens(c).length === 0).map((c) => c.id);
  const noneCases = cases.filter((c) => c.expectedOwner === "NONE").map((c) => c.id);
  const twoHopCases = cases.filter((c) => c.expectedSecondHop).map((c) => c.id);
  const badOwners = cases.filter((c) => !ownerVocabulary.includes(c.expectedOwner)).map((c) => `${c.id}:${c.expectedOwner}`);
  const badSecondHops = cases
    .filter((c) => c.expectedSecondHop && !skills.includes(c.expectedSecondHop))
    .map((c) => `${c.id}:${String(c.expectedSecondHop)}`);

  return [
    ...(cases.length === 0 ? ["corpus carries zero cases"] : []),
    ...(surfaces.length === 0 ? ["surface list is empty"] : []),
    ...(step1.length !== 3 ? [`expected 3 step-1 router surfaces, found ${String(step1.length)}`] : []),
    ...(tokenless.length > 0 ? [`case(s) with no usable matchTokens: ${tokenless.join(", ")}`] : []),
    ...(noneCases.length !== 1
      ? [`expected exactly 1 no-owner case (D-01's declared residual), found ${String(noneCases.length)}${bracketed(noneCases)}`]
      : []),
    ...(twoHopCases.length !== 1
      ? [
          `expected exactly 1 ordered two-hop case (D-02), found ${String(twoHopCases.length)}${bracketed(twoHopCases)} -- the ordered-pair arm of owns() is untested without it`,
        ]
      : []),
    ...(badOwners.length > 0 ? [`expectedOwner outside [${ownerVocabulary.join(" | ")}]: ${badOwners.join(", ")}`] : []),
    ...(badSecondHops.length > 0 ? [`expectedSecondHop outside [${skills.join(" | ")}]: ${badSecondHops.join(", ")}`] : []),
  ];
}

export function corpusFloorOk(cases: readonly RoutingCase[], surfaces: readonly RoutingSurface[] = routingSurfaces): boolean {
  return corpusFloorReasons(cases, surfaces).length === 0;
}

export function corpusFloor(context: GateContext): ReportLine[] {
  const reasons = corpusFloorReasons(context.cases, context.surfaces);
  const noneCase = context.cases.find((c) => c.expectedOwner === "NONE")?.id;
  const twoHopCase = context.cases.find((c) => c.expectedSecondHop)?.id;

  return [
    row(
      reasons.length === 0,
      "[cls] corpus floor -- cases loaded with non-empty matchTokens, declared shape intact, over a non-empty surface list",
      reasons.length === 0
        ? `${String(context.cases.length)} cases, ${String(context.surfaces.length)} surfaces, ${String(context.step1Surfaces.length)} step-1 procedures, 1 no-owner case (${String(noneCase)}), 1 ordered two-hop (${String(twoHopCase)})`
        : reasons.join("; "),
    ),
    text(""),
  ];
}

// The cases each free router covered when measured on the tracked tree, as sets, so swapping which cases a surface
// covers fails too. A surface may cover more than its floor; never less.
//
// Known gap: the corpus holds no stance, test-shape or right-reason ask ("match how this codebase already writes its
// tests", "how should I structure this test", "does this test fail for the right reason"), because branch (a) of the
// three step-1 tables does not route them: measured, three such asks route nowhere on all three tables. Adding those
// cases turns the gate red until the skill text routes them.
export const coverageFloor: Readonly<Record<string, readonly string[]>> = {
  "refactor-narrative": ["c3", "c4", "c5", "c6"],
  "red-narrative": ["c3", "c4", "c5", "c6"],
  "tpp-narrative": ["c3", "c4", "c5", "c6"],
  "laws-classify": ["c1", "c3", "c4", "c5", "c6", "c10"],
  "beck-seam": ["c1", "c3", "c4", "c5", "c6", "c10"],
};
