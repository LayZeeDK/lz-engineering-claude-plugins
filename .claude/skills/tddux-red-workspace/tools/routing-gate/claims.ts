// No router keeps a bare catch-all terminal, and no router branch takes the request for itself in the house
// self-reference form. Repository-only; nothing here ships with the plugin.
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, parsedOf } from "./context.ts";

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
