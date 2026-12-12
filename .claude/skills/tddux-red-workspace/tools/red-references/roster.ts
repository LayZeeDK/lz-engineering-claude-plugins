// Roster integrity: the LAST check, over the rows emitted before it.
//
// expectedChecks is a HAND-MAINTAINED LITERAL, predicted from the guard inventory in advance, never set from a
// post-hoc measurement. Deriving it by summing topics plus flags would be WRONG ON PURPOSE: deleting a guard would
// lower BOTH sides, making the gate unable to fail. A tolerance band would be just as wrong: six removals against five
// additions land inside any band. If the measured count differs, a guard was dropped or duplicated -- FIND WHICH
// before changing the literal.
//
// WHAT THIS GATE CATCHES that nothing else does: a deleted `topics` or `absent` entry; `topics: []` (the loop emits
// nothing) and `absent: []`; and a post-loop check that emits nothing when its file vanishes, as the honesty gate and
// the tddux-tpp pointer check both do.
//
// WHAT IT DOES NOT CATCH: a guard WEAKENED IN PLACE leaves the count unchanged; only the evasion fixtures in the tests
// cover that. A bare count is also blind to a SHORT SWAP that happens to balance, which is why the label-set
// assertions below exist and why the row-guards tests assert the exported guard NAME set independently.
import { type ReportLine, row, rowLabels } from "../lib/report.ts";
import { retiredLabels } from "../lib/row-guards.ts";
import { rowGuards } from "./provenance.ts";
import { linkResolvesLabel, raggedTableLabel, taxonomyCopyLabel } from "./shipped-tree.ts";

export const expectedChecks = 120;
export const rosterLabel = "[2ig] roster integrity: exact emitted-check count";

// Every label the surviving rounds ADD, composed exactly as emitted (`<filename>: <label>` inside the per-file loop,
// verbatim for a post-loop check). Hand-maintained alongside expectedChecks for the same reason: a short swap that
// balances the count still fails here. The roster label itself is absent: it has not been emitted when it is checked.
//
// A STRING LITERAL here catches a RENAME, because its copy of the text is independent of the emission site's: a rename
// edits ONE side only, so a missing new label fires. An entry read off the same guard object or constant that the
// emission site uses is rename-BLIND: a rename moves both sides together. Five entries are literals; the four
// row-guard labels and the three shipped-tree label constants are rename-blind.
export const newLabels: readonly string[] = [
  ...rowGuards.map((guard) => guard.label),
  "[wev G17] no bare unqualified contested word in the shipped tree",
  "testing-stance/message-matrix.md: [lc9] Test Spy named for the record-then-inspect double",
  "testing-stance/message-matrix.md: [lc9] no Mock rule label",
  "testing-stance/functional-core.md: [lc9] no Mock rule label",
  "SKILL.md: [lc9] side-qualification rule inline in the decision procedure",
  raggedTableLabel,
  linkResolvesLabel,
  taxonomyCopyLabel,
];

export function roster(emitted: readonly ReportLine[]): ReportLine[] {
  const emittedLabels = rowLabels(emitted);
  const emittedBeforeRoster = emittedLabels.length;
  const missingNewLabels = newLabels.filter((label) => !emittedLabels.includes(label));
  const survivingRetiredLabels = retiredLabels.filter((label) => emittedLabels.includes(label));
  const rosterOk = emittedBeforeRoster === expectedChecks && missingNewLabels.length === 0 && survivingRetiredLabels.length === 0;
  const rosterDetail = [
    emittedBeforeRoster === expectedChecks
      ? `${String(emittedBeforeRoster)} checks, equal to the PREDICTED literal`
      : `emitted ${String(emittedBeforeRoster)}, PREDICTED ${String(expectedChecks)} -- a guard was dropped or duplicated`,
    missingNewLabels.length === 0
      ? `all ${String(newLabels.length)} new labels present`
      : `MISSING new label(s): ${missingNewLabels.join("; ")}`,
    survivingRetiredLabels.length === 0
      ? `none of the ${String(retiredLabels.length)} retired labels survive`
      : `RETIRED label(s) still emitted: ${survivingRetiredLabels.join("; ")}`,
  ].join("; ");

  return [row(rosterOk, rosterLabel, rosterDetail)];
}
