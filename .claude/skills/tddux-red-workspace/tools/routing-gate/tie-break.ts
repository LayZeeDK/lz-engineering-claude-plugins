// The three step-1 lead-in rules that make overlapping branches deterministic: take the first branch that matches, a
// developer's report of where they are is context, and a multi-ask request goes to its primary ask. Repository-only;
// nothing here ships with the plugin.
//
// The routing verdict is order-independent, so it cannot notice the rules being deleted; an allowlist read through
// the negation-aware pass fails closed instead ("do NOT take the first branch that matches" does not count).
import { step1LeadIn } from "../lib/routing/regions.ts";
import { affirmedPhrasesIn } from "../lib/routing/vocabulary.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, textOf } from "./context.ts";

export const tieBreakRules: readonly string[] = ["first branch that matches", "report of where they are", "primary ask"];

export function tieBreak(context: GateContext): ReportLine[] {
  return [
    text("[cls-04] step-1 tie-break rules -- the three rules that make overlapping branches deterministic"),
    ...context.step1Surfaces.map((surface) => {
      const leadIn = step1LeadIn(textOf(context, surface.file), surface.heading);

      if (leadIn === null) {
        return row(false, `[cls-04] tie-break rules -- ${surface.id}`, "lead-in unreachable -- heading or item 1 absent");
      }

      const present = affirmedPhrasesIn(leadIn, tieBreakRules);
      const missing = tieBreakRules.filter((p) => !present.includes(p));

      return row(
        missing.length === 0,
        `[cls-04] tie-break rules -- ${surface.id} states first-match, self-report-is-context and primary-ask`,
        missing.length === 0
          ? "all three present"
          : `MISSING [${missing.join(" | ")}] -- without these the overlapping branches are non-deterministic and c8 has no single owner`,
      );
    }),
    text(""),
  ];
}
