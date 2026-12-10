import assert from "node:assert/strict";
import { test } from "node:test";

import { formatLine, type ReportLine, row, text } from "../lib/report.ts";
import { retiredLabels } from "../lib/row-guards.ts";
import { expectedChecks, newLabels, roster, rosterLabel } from "./roster.ts";

// A full roster: every new label, padded with filler rows to the predicted count, between text lines.
function emitted(labels: readonly string[] = newLabels, count = expectedChecks): ReportLine[] {
  const filler = Array.from({ length: count - labels.length }, (_, index) => `filler ${String(index)}`);

  return [text("header"), ...[...labels, ...filler].map((label) => row(true, label, "")), text("")];
}

function rosterLine(lines: readonly ReportLine[]): string {
  return roster(lines).map(formatLine).join("\n");
}

const allNew = `all ${String(newLabels.length)} new labels present`;
const noneRetired = `none of the ${String(retiredLabels.length)} retired labels survive`;

test("the predicted count with every new label and no retired one passes", () => {
  assert.equal(rosterLine(emitted()), `  [PASS] ${rosterLabel} -- ${String(expectedChecks)} checks, equal to the PREDICTED literal; ${allNew}; ${noneRetired}`);
});

test("a count off by one either way fails", () => {
  assert.deepEqual(
    [rosterLine(emitted(newLabels, expectedChecks - 1)), rosterLine(emitted(newLabels, expectedChecks + 1))],
    [expectedChecks - 1, expectedChecks + 1].map(
      (count) => `  [FAIL] ${rosterLabel} -- emitted ${String(count)}, PREDICTED ${String(expectedChecks)} -- a guard was dropped or duplicated; ${allNew}; ${noneRetired}`,
    ),
  );
});

test("a missing new label fails even when the count balances", () => {
  const [missing = "", ...rest] = newLabels;

  assert.equal(
    rosterLine(emitted(rest)),
    `  [FAIL] ${rosterLabel} -- ${String(expectedChecks)} checks, equal to the PREDICTED literal; MISSING new label(s): ${missing}; ${noneRetired}`,
  );
});

test("a surviving retired label fails even when the count balances", () => {
  const [retired = ""] = retiredLabels;

  assert.equal(
    rosterLine(emitted([...newLabels, retired])),
    `  [FAIL] ${rosterLabel} -- ${String(expectedChecks)} checks, equal to the PREDICTED literal; ${allNew}; RETIRED label(s) still emitted: ${retired}`,
  );
});

test('two missing new labels and two surviving retired labels are each listed, separated by semicolons', () => {
  const [first = '', second = '', ...rest] = newLabels;
  const [retiredA = '', retiredB = ''] = retiredLabels;

  assert.equal(
    rosterLine(emitted([...rest, retiredA, retiredB])),
    `  [FAIL] ${rosterLabel} -- ${String(expectedChecks)} checks, equal to the PREDICTED literal; MISSING new label(s): ${first}; ${second}; RETIRED label(s) still emitted: ${retiredA}; ${retiredB}`,
  );
});

test("text lines are not counted as checks", () => {
  assert.equal(rosterLine([text("a"), text("b"), ...emitted()]).startsWith("  [PASS] "), true);
});
