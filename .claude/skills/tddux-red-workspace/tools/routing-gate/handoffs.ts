// Each skill hands forward to the next skill in the loop: tddux-red to tddux-tpp, tddux-tpp to tddux-refactor,
// tddux-refactor back to tddux-red. Repository-only; nothing here ships with the plugin.
//
// The rule reads one phrase shape, "hand off forward to <slug>" or "hands forward to <slug>"; a handoff worded any
// other way is not read.
import { skillNames } from "../lib/routing/surfaces.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { flatten, type GateContext, skillFile, textOf } from "./context.ts";

export const nextSkill: Readonly<Record<(typeof skillNames)[number], string>> = {
  "tddux-red": "tddux-tpp",
  "tddux-tpp": "tddux-refactor",
  "tddux-refactor": "tddux-red",
};

const forwardHandoffRe = /\bhands?\s+(?:off\s+)?forward\s+to\s+(tddux-[a-z]+)/gi;

// The slug each forward handoff in `text` names, in order, lowercased.
export const forwardHandoffsIn = (text: string): string[] => [...flatten(text).matchAll(forwardHandoffRe)].map((m) => (m[1] ?? "").toLowerCase());

export function forwardHandoffs(context: GateContext): ReportLine[] {
  return [
    text("[cls-01] forward handoff -- each skill hands forward to the next skill in the loop"),
    ...skillNames.map((skill) => {
      const expected = nextSkill[skill];
      const found = forwardHandoffsIn(textOf(context, skillFile(skill)));
      const wrong = found.filter((slug) => slug !== expected);

      return row(
        wrong.length === 0,
        `[cls-01] forward handoff -- ${skill}`,
        found.length === 0
          ? "no forward handoff found"
          : wrong.length === 0
            ? `hands forward to [${found.join(", ")}]`
            : `hands forward to [${found.join(", ")}]; expected only ${expected}`,
      );
    }),
    text(""),
  ];
}
