import assert from "node:assert/strict";
import { test } from "node:test";

import { formatLine } from "../lib/report.ts";
import { provenanceLabel, provenanceRows, provenanceTiers, rowGuards } from "./provenance.ts";

const provenance = [
  "Khorikov backs the four pillars.",
  "",
  "| Recommendation | Source | Access tier |",
  "| --- | --- | --- |",
  "| [Three Laws of TDD spine](three-laws-and-test-selection.md) | Robert C. Martin, Clean Code Ch. 9 | Owned; oracle-verified against the clean-room source. |",
  "| [Fail for the right reason: the failure-versus-error boundary](vitest-typescript-mechanics.md) | Martin Fowler, Refactoring 2nd Edition Ch. 4 | Owned; oracle-verified against the clean-room source. |",
  "| [Fail for the right reason: clear the compile error, then run and fail](vitest-typescript-mechanics.md) | Kent Beck, TDD is Kanban for Code (essay) | Owned; oracle-verified against the clean-room source. |",
  "| [Classify-first and the forward tddux-tpp handoff](three-laws-and-test-selection.md) | tddux-red orchestration | Unowned; high-confidence core only (no-oracle). |",
].join("\n");

const honesty = `${provenanceLabel}: D-05 honesty gate (no Owned row cites the book)`;

test("a fitting provenance file passes the honesty gate, the tier topics and the row guards", () => {
  assert.deepEqual([...provenanceTiers({ provenance }), ...provenanceRows({ provenance })].map(formatLine), [
    `  [PASS] ${honesty}`,
    `  [PASS] ${provenanceLabel}: owned/oracle-verified tier`,
    `  [PASS] ${provenanceLabel}: no-oracle tier`,
    `  [PASS] ${provenanceLabel}: named Phase-17 source (Khorikov)`,
    ...rowGuards.map(({ label }) => `  [PASS] ${label}`),
  ]);
});

test("a row citing the book while tagged Owned fails the honesty gate by name", () => {
  const violating = provenance.replace("Kent Beck, TDD is Kanban for Code (essay)", "Kent Beck, Test-Driven Development by Example");

  assert.deepEqual(provenanceTiers({ provenance: violating }).map(formatLine).slice(0, 1), [
    `  [FAIL] ${honesty} -- violating rows: Fail for the right reason: clear the compile error, then run and fail`,
  ]);
});

test("a missing provenance file emits no honesty row and fails every topic", () => {
  assert.deepEqual(provenanceTiers({ provenance: null }).map(formatLine), [
    `  [FAIL] ${provenanceLabel}: owned/oracle-verified tier -- topic token absent`,
    `  [FAIL] ${provenanceLabel}: no-oracle tier -- topic token absent`,
    `  [FAIL] ${provenanceLabel}: named Phase-17 source (Khorikov) -- topic token absent`,
  ]);
});

test("a missing provenance file fails every row guard, each with its reason", () => {
  assert.deepEqual(
    provenanceRows({ provenance: null }).map(formatLine),
    [
      "the failure-versus-error boundary backing row",
      "the classify-first / forward tddux-tpp handoff backing row",
      "the Three Laws of TDD spine backing row",
      "the clear-the-compile-error backing row",
    ].map((description, index) => `  [FAIL] ${rowGuards[index]?.label ?? ""} -- expected exactly ONE ${description}, found 0`),
  );
});
