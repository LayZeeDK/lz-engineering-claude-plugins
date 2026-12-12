import assert from "node:assert/strict";
import { test } from "node:test";

import { failureCount, formatLine, row, rowLabels, text } from "./report.ts";

test("a passing row prints its label and detail after a [PASS] tag", () => {
  assert.equal(formatLine(row(true, "a label", "a detail")), "  [PASS] a label -- a detail");
});

test("a failing row prints a [FAIL] tag", () => {
  assert.equal(formatLine(row(false, "a label", "a detail")), "  [FAIL] a label -- a detail");
});

test("an empty detail prints no separator", () => {
  assert.deepEqual([formatLine(row(true, "a label", "")), formatLine(row(false, "a label", ""))], ["  [PASS] a label", "  [FAIL] a label"]);
});

test("a text line prints as it is, an empty one as an empty line", () => {
  assert.deepEqual([formatLine(text("  references dir: x")), formatLine(text(""))], ["  references dir: x", ""]);
});

test("failureCount counts the failing rows and skips text lines", () => {
  const lines = [text("header"), row(true, "a", ""), row(false, "b", "why"), text(""), row(false, "c", "")];

  assert.deepEqual([failureCount(lines), failureCount([text("x"), row(true, "a", "")]), failureCount([])], [2, 0, 0]);
});

test("rowLabels lists the row labels in order and skips text lines", () => {
  assert.deepEqual(rowLabels([text("header"), row(true, "a", ""), text("x"), row(false, "b", "why")]), ["a", "b"]);
});
