// Each skill hands forward to the next skill in the loop: tddux-red to tddux-tpp, tddux-tpp to tddux-refactor,
// tddux-refactor back to tddux-red. Repository-only; nothing here ships with the plugin.
//
// The rule reads one phrase shape, "hand off forward to <slug>" or "hands forward to <slug>"; a handoff worded any
// other way is not read.
import { flatten } from "../lib/routing/regions.ts";
import { skillNames } from "../lib/routing/surfaces.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, skillFile, textOf } from "./context.ts";

export const nextSkill: Readonly<Record<(typeof skillNames)[number], string>> = {
  "tddux-red": "tddux-tpp",
  "tddux-tpp": "tddux-refactor",
  "tddux-refactor": "tddux-red",
};

// The forward handoffs each SKILL.md carried when measured on the shipped tree. More is fine; fewer fails, so deleting
// or rewording a handoff a skill has today turns the row red.
export const handoffFloor: Readonly<Record<(typeof skillNames)[number], number>> = {
  "tddux-red": 1,
  "tddux-tpp": 0,
  "tddux-refactor": 0,
};

const forwardHandoffRe = /\bhands? (?:off )?forward to (tddux-[a-z]+)/gi;

// The slug each forward handoff in `text` names, in order, lowercased, read over whitespace-flattened text.
export const forwardHandoffsIn = (text: string): string[] => [...flatten(text).matchAll(forwardHandoffRe)].map((m) => String(m[1]).toLowerCase());

function handoffDetail(found: readonly string[], wrong: readonly string[], expected: string, floor: number): string {
  if (found.length < floor) {
    return `${String(found.length)} forward handoff(s) found; floor ${String(floor)}`;
  }

  if (found.length === 0) {
    return "no forward handoff carried today (floor 0), so nothing to hold";
  }

  return wrong.length === 0 ? `hands forward to [${found.join(", ")}]` : `hands forward to [${found.join(", ")}]; expected only ${expected}`;
}

export function forwardHandoffs(context: GateContext): ReportLine[] {
  return [
    text("[cls-01] forward handoff -- each skill hands forward to the next skill in the loop"),
    ...skillNames.map((skill) => {
      const expected = nextSkill[skill];
      const floor = handoffFloor[skill];
      const found = forwardHandoffsIn(textOf(context, skillFile(skill)));
      const wrong = found.filter((slug) => slug !== expected);

      return row(wrong.length === 0 && found.length >= floor, `[cls-01] forward handoff -- ${skill}`, handoffDetail(found, wrong, expected, floor));
    }),
    text(""),
  ];
}
