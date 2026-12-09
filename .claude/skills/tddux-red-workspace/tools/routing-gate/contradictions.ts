// The contradiction sweep over prose regions no routing assertion reaches: each description, each skill intro, the
// prose between a decision-procedure heading and its item 1, and the plugin reference's intro. Repository-only;
// nothing here ships with the plugin.
//
// Contradiction only: no sentence may cover a case and lead with a skill that does not own it. Requiring these
// regions to route every case they mention fails on the shipped descriptions (a two-hop split across a sentence
// boundary), so a clean result means no region contradicts the corpus, never that every region routes correctly.
import { sectionBody } from "../lib/section-body.ts";
import { covers, type RoutingCase } from "../lib/routing/case-routing.ts";
import { destinationsIn } from "../lib/routing/destinations.ts";
import { foldedDescription, introBody } from "../lib/routing/regions.ts";
import { skillNames } from "../lib/routing/surfaces.ts";
import { residualMarkerRe } from "../lib/routing/vocabulary.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { beckReferenceFile, flatten, type GateContext, skillFile, textOf } from "./context.ts";

export interface SweepRegion {
  readonly id: string;
  // null when the region is unreachable: an absent heading or H1, or an unreadable file.
  readonly text: string | null;
}

// The sentences of a region that name a destination or declare the residual, shaped like branches.
const proseBranches = (regionText: string) =>
  flatten(regionText)
    .split(/(?<=[.!?])\s+/)
    .map((t, i) => ({ branchId: `p${String(i + 1)}`, conditionText: t, destinations: destinationsIn(t), isResidual: residualMarkerRe.test(t) }))
    .filter((b) => b.destinations.length > 0 || b.isResidual);

// Only the first destination is judged: prose legitimately names a second skill while routing to the first.
export const contradictionsIn = (regionText: string, cases: readonly RoutingCase[]): string[] => {
  const branches = proseBranches(regionText);

  return cases
    .filter((kase) => kase.expectedOwner !== "NONE")
    .flatMap((kase) =>
      branches
        .filter((b) => covers(b, kase) && b.destinations.length > 0 && b.destinations[0] !== kase.expectedOwner)
        .map((b) => `#${b.branchId} covers ${kase.id} but leads with ${String(b.destinations[0])} (${kase.id} is owned by ${kase.expectedOwner})`),
    );
};

export function sweepRegions(context: GateContext): SweepRegion[] {
  return [
    ...skillNames.flatMap((skill) => {
      const skillText = textOf(context, skillFile(skill));
      const body = sectionBody(skillText, "Decision procedure");

      return [
        { id: `${skill} description`, text: foldedDescription(skillText) },
        { id: `${skill} intro`, text: introBody(skillText) },
        { id: `${skill} pre-item-1`, text: body === null ? null : (body.split(/^1\.[ \t]+/m)[0] ?? "") },
      ];
    }),
    { id: "beck reference intro", text: introBody(textOf(context, beckReferenceFile)) },
  ];
}

export function contradictions(context: GateContext): ReportLine[] {
  return [
    text("[cls-04] contradiction sweep -- no unasserted prose region routes a case to the wrong skill"),
    ...sweepRegions(context).map((region) => {
      const label = `[cls-04] contradiction sweep -- ${region.id}`;

      if (region.text === null) {
        return row(false, label, "region unreachable -- absent heading, absent H1, or unreadable file");
      }

      const bad = contradictionsIn(region.text, context.cases);

      return row(bad.length === 0, label, bad.length === 0 ? "no sentence routes a case to a non-owner" : bad.join("; "));
    }),
    text(""),
  ];
}
