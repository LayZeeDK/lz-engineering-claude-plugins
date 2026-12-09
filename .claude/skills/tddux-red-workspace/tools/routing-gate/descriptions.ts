// Each skill's folded description, the text the skill selector reads before any body loads: within the listing's
// per-entry character cap, and keyed on the ask only. Repository-only; nothing here ships with the plugin.
import { foldedDescription } from "../lib/routing/regions.ts";
import { skillNames } from "../lib/routing/surfaces.ts";
import { keysOnTestState } from "../lib/routing/vocabulary.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, skillFile, textOf } from "./context.ts";

// The listing's per-entry cap. The gate prints each length and its headroom on every run, so no baseline is pinned.
export const descriptionCharCap = 1536;

// No shipped description comes near this short, so a shorter fold means the parse truncated, and both checks refuse
// to report a reassuring number over text they could not see.
export const descriptionMinChars = 200;

// The fold of a skill's description, or the detail of the row that refuses it.
function readableFold(context: GateContext, skill: string, refusal: string): { readonly folded: string } | { readonly refused: string } {
  const folded = foldedDescription(textOf(context, skillFile(skill)));

  if (folded === null) {
    return { refused: "no folded description block found" };
  }

  if (folded.length < descriptionMinChars) {
    return { refused: `folded to only ${String(folded.length)} chars, below the ${String(descriptionMinChars)}-char plausibility floor -- ${refusal}` };
  }

  return { folded };
}

export function descriptionCap(context: GateContext): ReportLine[] {
  return [
    text(`[cls] description char cap -- each skill's description within ${String(descriptionCharCap)} chars`),
    ...skillNames.map((skill) => {
      const label = `[cls] description char cap -- ${skill}`;
      const fold = readableFold(context, skill, "the fold is truncating, so the cap measurement is not trustworthy");

      if ("refused" in fold) {
        return row(false, label, fold.refused);
      }

      const length = fold.folded.length;

      return row(length <= descriptionCharCap, label, `${String(length)} chars, ${String(descriptionCharCap - length)} of headroom`);
    }),
    text(""),
  ];
}

export function descriptionSingleAxis(context: GateContext): ReportLine[] {
  return [
    text("[cls-03] description single-axis -- no skill's description keys on test state"),
    ...skillNames.map((skill) => {
      const label = `[cls-03] description single-axis -- ${skill}`;
      const fold = readableFold(context, skill, "banned=[] over a truncated fold proves nothing");

      if ("refused" in fold) {
        return row(false, label, fold.refused);
      }

      const offenders = keysOnTestState(fold.folded);

      return row(
        offenders.length === 0,
        label,
        offenders.length === 0 ? `banned=[] over ${String(fold.folded.length)} folded chars` : `keys on [${offenders.join(" | ")}]`,
      );
    }),
    text(""),
  ];
}
