// The intro prose above each skill's first `## ` heading, which no surface reaches: it keys on the ask only, and
// tddux-refactor's intro routes the first hop to tddux-red before tddux-tpp. Repository-only; nothing here ships with
// the plugin.
import { destinationsIn } from "../lib/routing/destinations.ts";
import { introBody } from "../lib/routing/regions.ts";
import { skillNames } from "../lib/routing/surfaces.ts";
import { affirmedPhrasesIn, keysOnTestState } from "../lib/routing/vocabulary.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { flatten, type GateContext, refactorSkillFile, skillFile, textOf } from "./context.ts";

// An allowlist, so rewording the claim fails closed until the new wording is listed.
export const firstHopClaimPhrases: readonly string[] = [
  "opens the red step",
  "red step first",
  "starts in the red step",
  "starts with the red step",
  "goes to the red step first",
];

// tddux-red is a hop, and tddux-tpp is a hop from tddux-red's index on, which holds tddux-red itself.
export function hopsOrderedOk(hops: readonly string[]): boolean {
  return hops.includes("tddux-red") && hops.includes("tddux-tpp", hops.indexOf("tddux-red"));
}

export function introSingleAxis(context: GateContext): ReportLine[] {
  return [
    text("[cls-03] intro prose -- the blind spot above the first heading"),
    ...skillNames.map((skill) => {
      const intro = introBody(textOf(context, skillFile(skill)));

      if (intro === null) {
        return row(false, `[cls-03] intro single-axis -- ${skill}`, "no H1 heading found; intro is unreachable");
      }

      const offenders = keysOnTestState(flatten(intro));

      return row(
        offenders.length === 0,
        `[cls-03] intro single-axis -- ${skill}'s intro keys on the ask only`,
        offenders.length === 0 ? "no test-state token in the intro paragraph" : `keys on [${offenders.join(" | ")}]`,
      );
    }),
    text(""),
  ];
}

// Mention order is not a hop: an intro can name both skills in order while claiming the request for itself. So the
// first sentence that affirms tddux-red must also claim the first hop, through the negation-aware pass.
export function introTwoHop(context: GateContext): ReportLine[] {
  const intro = introBody(textOf(context, refactorSkillFile));
  const flat = flatten(intro);
  const hops = destinationsIn(flat);
  const ordered = hopsOrderedOk(hops);
  const redSentence = flat.split(/(?<=[.!?])\s/).find((s) => destinationsIn(s).includes("tddux-red"));
  const claimed = affirmedPhrasesIn(redSentence, firstHopClaimPhrases);
  const named = `hops [${hops.join(", ")}]`;
  const detail =
    intro === null
      ? "intro unreachable -- no H1 heading found in tddux-refactor/SKILL.md"
      : !ordered
        ? `${named} -- expected tddux-red before tddux-tpp`
        : claimed.length > 0
          ? `${named} claimed via "${claimed.join('", "')}" -- D-02's two-hop rule (the surface the phase's BLOCKER lived on)`
          : `${named} are named in order but the sentence affirming tddux-red CLAIMS no first hop -- mention order is not a hop; expected one of [${firstHopClaimPhrases.join(" | ")}]`;

  return [
    row(ordered && claimed.length > 0,"[cls-03] intro two-hop rule -- tddux-refactor's intro routes the first hop to tddux-red before tddux-tpp", detail),
    text(""),
  ];
}
