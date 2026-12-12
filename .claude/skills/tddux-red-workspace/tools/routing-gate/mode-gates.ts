// Mode-gate admission: each mode gate admits every case its own skill owns and leaves ownership to step 1. The gate
// runs before step 1, so an ask it excludes never reaches the routing branches. Repository-only; nothing here ships
// with the plugin.
import { sectionBody } from "../lib/section-body.ts";
import type { RoutingCase } from "../lib/routing/case-routing.ts";
import { flatten } from "../lib/routing/regions.ts";
import type { RoutingSurface } from "../lib/routing/surfaces.ts";
import { affirmedPhrasesIn } from "../lib/routing/vocabulary.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, textOf } from "./context.ts";

// An allowlist, so rewording the delegation fails closed until the new wording is listed.
export const delegationPhrases: readonly string[] = [
  "step 1 classifies the ask",
  "step 1 classifies the request",
  "step 1 decides which skill owns",
];

const usableCount = (kase: RoutingCase): number => kase.matchTokens.filter((t) => t.trim() !== "").length;

// Affirmed rather than present: inverting the clause ("is NEVER coach mode") keeps every ask-word, and a substring
// test would score the inversion as an admission.
const admits = (coach: string, kase: RoutingCase): boolean => affirmedPhrasesIn(coach, kase.matchTokens).length === usableCount(kase);

const doingBulletRe = /^-\s+Doing mode:/m;
const explainBulletRe = /^-\s+Explain mode:/m;

// The reasons a mode gate fails, read from its doing bullet alone (from `- Doing mode:` up to `- Explain mode:`);
// pooling the whole section would let a token in the explain bullet satisfy the admission.
export function modeGateReasons(body: string, surface: RoutingSurface, cases: readonly RoutingCase[]): { readonly reasons: string[]; readonly delegates: string[] } {
  const coach = flatten(body.slice(0, explainBulletRe.exec(body)?.index).replace(doingBulletRe, ""));
  const ownedCases = cases.filter((k) => k.expectedOwner === surface.owner);
  const notAdmitted = ownedCases.filter((k) => !admits(coach, k)).map((k) => k.id);
  const delegates = affirmedPhrasesIn(coach, delegationPhrases);
  const reasons = [
    ...(!doingBulletRe.test(body) || coach === "" ? ["no `- Doing mode:` bullet found in this section"] : []),
    ...(!explainBulletRe.test(body) ? ["no `- Explain mode:` bullet found in this section, so the doing bullet runs to its end"] : []),
    ...(ownedCases.length === 0 ? [`no corpus case is owned by ${surface.owner}, so this assertion would say nothing`] : []),
    ...(notAdmitted.length > 0
      ? [
          `coach clause does not admit [${notAdmitted.join(", ")}], which ${surface.owner} OWNS -- the gate runs before step 1, so an ask it excludes never reaches the routing branches`,
        ]
      : []),
    ...(delegates.length === 0 ? [`coach clause does not DELEGATE classification to step 1; expected one of [${delegationPhrases.join(" | ")}]`] : []),
  ];

  return { reasons, delegates };
}

export function modeGates(context: GateContext): ReportLine[] {
  return [
    text("[cls-03] mode gates -- each admits what its own skill owns and delegates the rest"),
    ...context.surfaces
      .filter((s) => s.kind === "mode-gate")
      .map((surface) => {
        const body = sectionBody(textOf(context, surface.file), surface.heading);

        if (body === null) {
          return row(false, `[cls-03] mode gate admission -- ${surface.id}`, `heading "## ${surface.heading}" absent`);
        }

        const { reasons, delegates } = modeGateReasons(body, surface, context.cases);
        const owned = context.cases.filter((k) => k.expectedOwner === surface.owner).map((k) => k.id);

        return row(
          reasons.length === 0,
          `[cls-03] mode gate admission -- ${surface.id} admits ${surface.owner}'s own cases and delegates`,
          reasons.length === 0 ? `admits [${owned.join(", ")}] and delegates via "${delegates.join('", "')}"` : reasons.join("; "),
        );
      }),
    text(""),
  ];
}
