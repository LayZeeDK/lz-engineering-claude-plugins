// No router keeps a bare catch-all terminal, no router branch takes the request for itself in the house
// self-reference form, and no step-1 branch outside tddux-refactor claims a named refactoring. Repository-only;
// nothing here ships with the plugin.
import { phrasesIn, refactoringAskPhrases } from "../lib/routing/vocabulary.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, parsedOf } from "./context.ts";

// A step-1 branch that does not route to tddux-refactor first may not claim a named refactoring: first-match-wins would
// keep that ask from ever reaching the refactor step, and a branch that names tddux-refactor only after another skill
// still sends the request there first. The corpus samples the classifier, it does not bound it, so this rule reads the
// branch text itself. The phrases are a literal list: a refactoring asked for in other words walks through.
export function refactoringAskStaysWithRefactor(context: GateContext): ReportLine[] {
  return [
    text("[cls-01] refactoring ask -- no step-1 branch outside tddux-refactor claims a named refactoring"),
    ...context.step1Surfaces.map((surface) => {
      const offenders = parsedOf(context, surface)
        .branches.filter((b) => b.destinations[0] !== "tddux-refactor")
        .flatMap((b) => {
          const asks = phrasesIn(b.conditionText, refactoringAskPhrases);

          return asks.length === 0 ? [] : [`#${b.branchId} -> ${b.destinations.join(", ") || "no skill"}: [${asks.join(" | ")}]`];
        });

      return row(
        offenders.length === 0,
        `[cls-01] refactoring ask stays with tddux-refactor -- ${surface.id}`,
        offenders.length === 0 ? "" : offenders.join("; "),
      );
    }),
    text(""),
  ];
}

export function noBareCatchAll(context: GateContext): ReportLine[] {
  return [
    text("[cls-01] no bare catch-all terminal -- no router keeps an otherwise-is-this-skill branch"),
    ...context.routerSurfaces.map((surface) => {
      const offenders = parsedOf(context, surface).branches.filter((b) => b.isBareCatchAll);

      return row(
        offenders.length === 0,
        `[cls-01] no bare catch-all terminal -- ${surface.id}`,
        offenders.length === 0
          ? ""
          : `bare residual condition without the explicit no-owner marker at ${offenders.map((b) => `#${b.branchId}`).join(", ")}`,
      );
    }),
    text(""),
  ];
}

// A self-claiming branch names no slug, so it satisfies no owning rule and cannot contradict one; this rule is what
// judges it. Residual branches are left to the routing verdict, which already names a residual's self-claim.
// The self-claim phrases are a literal list: an unlisted paraphrase walks through.
export function noSelfClaim(context: GateContext): ReportLine[] {
  return [
    text("[cls-01] no self-claiming branch -- no router branch takes the request for itself"),
    ...context.routerSurfaces.map((surface) => {
      const offenders = parsedOf(context, surface).branches.filter((b) => !b.isResidual && b.selfClaims.length > 0);

      return row(
        offenders.length === 0,
        `[cls-01] no self-claiming branch -- ${surface.id}`,
        offenders.length === 0
          ? ""
          : `branch(es) claim the request in the house self-reference form, naming no destination: ${offenders
              .map((b) => `#${b.branchId} (${b.selfClaims.join(", ")})`)
              .join("; ")}`,
      );
    }),
    text(""),
  ];
}
