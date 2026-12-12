// In-memory fixtures only; this file never reads a shipped document.
//
// Every guard in row-guards.ts PASSES against the live text, because its subject is already right and its job is to
// stop a REGRESSION, so a baseline FAIL is neither available nor meaningful. These fixtures are the proof instead:
//
//   1. PRISTINE   -> PASS. The guard accepts correct content.
//   2. EVASION    -> FAIL. The evasion strips the subject from the ROW while leaving a DECOY elsewhere in the fixture
//                   (a Sources bullet, a section lead-in, a prose cross-link) -- the shape that kept the old
//                   file-scoped needle green.
//   3. OLD NEEDLE -> PASSES the same evasion fixture, the "catches an evasion the old guard passed" evidence.
//   4. EMPTY TEXT -> FAIL. A guard that reports PASS on an empty document cannot fail.
import assert from "node:assert/strict";
import { test } from "node:test";

import { parseRows } from "./pipe-table.ts";
import { oldNeedles, retiredLabels, rowScopedGuards } from "./row-guards.ts";

const backingLines = [
  "# Fixture principle backing",
  "",
  "The Three Laws of TDD spine and the classify-first seam and handoff are backed here.",
  "A build failure is a legitimate red, and that failure is not an assertion mismatch.",
  "Beck's owned surface for that step is the essay TDD is Kanban for Code.",
  "Seams and characterization are handled in another leaf, and four owned sources name it.",
  // A decoy: prose can carry the attribution phrase while the ROW that is supposed to state it goes bare.
  "The school name is Fowler's label, a fact a prose line can state without the row saying it.",
  "",
  "| Recommendation | Source | Access tier |",
  "| --- | --- | --- |",
  "| [Three Laws of TDD spine](three-laws-and-test-selection.md) | Robert C. Martin, Clean Code Ch. 9 | Owned; oracle-verified against the clean-room source. |",
  "| [Fail for the right reason: the failure-versus-error boundary](vitest-typescript-mechanics.md) | Martin Fowler, Refactoring 2nd Edition Ch. 4 -- a failure is an assertion mismatch | Owned; oracle-verified against the clean-room source. |",
  "| [Fail for the right reason: clear the compile error, then run and fail](vitest-typescript-mechanics.md) | Kent Beck, TDD is Kanban for Code (essay) | Owned; oracle-verified against the clean-room source. |",
  "| [Classify-first and the forward tddux-tpp handoff](three-laws-and-test-selection.md) | tddux-red orchestration | Unowned; high-confidence core only (no-oracle). |",
  "| [Mockist counterpoint, stated fairly](anti-patterns.md) | Steve Freeman and Nat Pryce, Growing Object-Oriented Software, Guided by Tests -- the school name is Fowler's label for the position, not one these authors gave themselves | Unowned; high-confidence core only (no-oracle). |",
];

const backing = backingLines.join("\n");

// Replace the FIRST occurrence, and assert the replacement happened: a mutation that silently no-ops would turn a
// FAIL assertion into a false pass on unmodified text.
const mutate = (text: string, from: string | RegExp, to: string): string => {
  const next = text.replace(from, to);

  assert.notEqual(next, text, `fixture mutation did not apply: ${String(from)}`);

  return next;
};

// Drop the whole line containing `marker` -- the row-deletion evasion.
const dropLine = (text: string, marker: string): string => {
  const lines = text.split("\n");
  const kept = lines.filter((line) => !line.includes(marker));

  assert.notEqual(kept.length, lines.length, `fixture line drop did not apply: ${marker}`);

  return kept.join("\n");
};

test("backing fixture parses to 5 data rows", () => {
  assert.equal(parseRows(backing, 3, "Recommendation").length, 5);
});

// Evasion: delete the ROW; prose lines carrying the bare word "failure" kept the old needle green.
const failureRowEvasion = dropLine(backing, "the failure-versus-error boundary");

test("failureVsErrorRowBacked: pristine row names Fowler's Refactoring 2e Ch. 4 -> PASS", () => {
  assert.equal(rowScopedGuards.failureVsErrorRowBacked(backing).ok, true);
});

test("failureVsErrorRowBacked: EVASION (row deleted, prose still says failure) -> FAIL", () => {
  assert.equal(rowScopedGuards.failureVsErrorRowBacked(failureRowEvasion).ok, false);
});

test("failureVsErrorRowBacked: OLD file-scoped needle PASSES that same evasion", () => {
  assert.equal(oldNeedles.failureVsErrorRowBacked(failureRowEvasion), true);
});

test("failureVsErrorRowBacked: empty text -> FAIL (an empty match never passes)", () => {
  assert.equal(rowScopedGuards.failureVsErrorRowBacked("").ok, false);
});

// Evasion: delete the ROW; prose lines carrying "seam" or "handoff" kept the old needle green. The tier assertion is
// the canonical STRING, not a bare non-empty check.
const seamRowEvasion = dropLine(backing, "Classify-first and the forward tddux-tpp handoff");
const seamTierMutation = mutate(
  backing,
  "| [Classify-first and the forward tddux-tpp handoff](three-laws-and-test-selection.md) | tddux-red orchestration | Unowned; high-confidence core only (no-oracle). |",
  "| [Classify-first and the forward tddux-tpp handoff](three-laws-and-test-selection.md) | tddux-red orchestration | Owned; oracle-verified against the clean-room source. |",
);

test("seamRowBacked: pristine row carries the canonical no-oracle tier -> PASS", () => {
  assert.equal(rowScopedGuards.seamRowBacked(backing).ok, true);
});

test("seamRowBacked: EVASION (row deleted, prose still says seam and handoff) -> FAIL", () => {
  assert.equal(rowScopedGuards.seamRowBacked(seamRowEvasion).ok, false);
});

test("seamRowBacked: OLD file-scoped needle PASSES that same evasion", () => {
  assert.equal(oldNeedles.seamRowBacked(seamRowEvasion), true);
});

test("seamRowBacked: a NON-EMPTY but wrong tier -> FAIL (a bare non-empty check could not catch this)", () => {
  assert.equal(rowScopedGuards.seamRowBacked(seamTierMutation).ok, false);
});

test("seamRowBacked: empty text -> FAIL (an empty match never passes)", () => {
  assert.equal(rowScopedGuards.seamRowBacked("").ok, false);
});

// Evasion: delete the ROW; the section lead-in kept the old needle green.
const threeLawsRowEvasion = dropLine(backing, "| [Three Laws of TDD spine]");

test("threeLawsRowBacked: pristine row names Robert C. Martin -> PASS", () => {
  assert.equal(rowScopedGuards.threeLawsRowBacked(backing).ok, true);
});

test("threeLawsRowBacked: EVASION (row deleted, section lead-in survives) -> FAIL", () => {
  assert.equal(rowScopedGuards.threeLawsRowBacked(threeLawsRowEvasion).ok, false);
});

test("threeLawsRowBacked: OLD file-scoped needle PASSES that same evasion", () => {
  assert.equal(oldNeedles.threeLawsRowBacked(threeLawsRowEvasion), true);
});

test("threeLawsRowBacked: empty text -> FAIL (an empty match never passes)", () => {
  assert.equal(rowScopedGuards.threeLawsRowBacked("").ok, false);
});

// Evasion: revert the ROW's Source cell to the chapter the same file says CONTRADICTS the criterion, while a prose
// bullet still names the essay; and the honesty-gate-adjacent regression, the row citing the BOOK.
const kanbanEvasion = mutate(backing, "| Kent Beck, TDD is Kanban for Code (essay) |", "| Robert C. Martin, Clean Code Ch. 9 |");
const kanbanBookEvasion = mutate(
  backing,
  "| Kent Beck, TDD is Kanban for Code (essay) |",
  "| Kent Beck, Test-Driven Development by Example |",
);

test("kanbanEssayNamedInRow: pristine row names the owned essay -> PASS", () => {
  assert.equal(rowScopedGuards.kanbanEssayNamedInRow(backing).ok, true);
});

test("kanbanEssayNamedInRow: EVASION (row reverted to the contradicting chapter, prose still names the essay) -> FAIL", () => {
  assert.equal(rowScopedGuards.kanbanEssayNamedInRow(kanbanEvasion).ok, false);
});

test("kanbanEssayNamedInRow: OLD file-scoped needle PASSES that same evasion", () => {
  assert.equal(oldNeedles.kanbanEssayNamedInRow(kanbanEvasion), true);
});

test("kanbanEssayNamedInRow: row citing the BOOK instead of the essay -> FAIL", () => {
  assert.equal(rowScopedGuards.kanbanEssayNamedInRow(kanbanBookEvasion).ok, false);
});

test("kanbanEssayNamedInRow: empty text -> FAIL (an empty match never passes)", () => {
  assert.equal(rowScopedGuards.kanbanEssayNamedInRow("").ok, false);
});

// A DUPLICATED row must FAIL as loudly as a missing one, or the guard silently asserts about whichever copy it found
// first. `oneRow` is shared by every row-scoped guard, so one guard's duplicate exercises the shared path.
const duplicatedThreeLaws = mutate(backing, /^(\| \[Three Laws of TDD spine\].*)$/m, "$1\n$1");

test("oneRow: a DUPLICATED target row -> FAIL (exactly one, or fail)", () => {
  assert.equal(rowScopedGuards.threeLawsRowBacked(duplicatedThreeLaws).ok, false);
});

// A bare emitted-check COUNT is blind to a swap that happens to balance, so the guard NAME SET is asserted here and
// the emitted LABEL SET by the checker's roster gate.
test("rowScopedGuards exports exactly the four named row-scoped guards", () => {
  assert.deepEqual(Object.keys(rowScopedGuards).sort(), [
    "failureVsErrorRowBacked",
    "kanbanEssayNamedInRow",
    "seamRowBacked",
    "threeLawsRowBacked",
  ]);
});

test("oldNeedles carries one superseded needle per row-scoped guard", () => {
  assert.deepEqual(Object.keys(oldNeedles).sort(), Object.keys(rowScopedGuards).sort());
});

// The exact results: a pass carries no reason, and each failure names the row and what its cell reads.
test("every guard passes the pristine fixture with an empty reason", () => {
  assert.deepEqual(
    Object.values(rowScopedGuards).map((guard) => guard(backing)),
    [0, 1, 2, 3].map(() => ({ ok: true, why: "" })),
  );
});

test("every guard on empty text names the row it expected exactly once", () => {
  assert.deepEqual(
    Object.values(rowScopedGuards).map((guard) => guard("").why),
    [
      "expected exactly ONE the failure-versus-error boundary backing row, found 0",
      "expected exactly ONE the classify-first / forward tddux-tpp handoff backing row, found 0",
      "expected exactly ONE the Three Laws of TDD spine backing row, found 0",
      "expected exactly ONE the clear-the-compile-error backing row, found 0",
    ],
  );
});

test("a wrong cell names the row, the column, the expectation and what the cell reads", () => {
  assert.deepEqual(
    [
      rowScopedGuards.failureVsErrorRowBacked(mutate(backing, "| Martin Fowler, Refactoring 2nd Edition Ch. 4 -- a failure is an assertion mismatch |", "| Martin Fowler |")),
      rowScopedGuards.seamRowBacked(seamTierMutation),
      rowScopedGuards.threeLawsRowBacked(mutate(backing, "| Robert C. Martin, Clean Code Ch. 9 |", "| Uncle Bob |")),
      rowScopedGuards.kanbanEssayNamedInRow(mutate(backing, "| Kent Beck, TDD is Kanban for Code (essay) |", "| Kent Beck |")),
    ],
    [
      { ok: false, why: "the failure-versus-error boundary backing row: its Source cell does not name Fowler's Refactoring 2e Ch. 4 -- cell reads \"Martin Fowler\"" },
      {
        ok: false,
        why: "the classify-first / forward tddux-tpp handoff backing row: its Access tier cell does not match the canonical no-oracle tier string -- cell reads \"Owned; oracle-verified against the clean-room source.\"",
      },
      { ok: false, why: "the Three Laws of TDD spine backing row: its Source cell does not name Robert C. Martin -- cell reads \"Uncle Bob\"" },
      { ok: false, why: "the clear-the-compile-error backing row: its Source cell does not name the owned kanban-cycle essay -- cell reads \"Kent Beck\"" },
    ],
  );
});

test("seamRowBacked: the canonical tier may drop its full stop but gains no text on either side", () => {
  const tier = "| Unowned; high-confidence core only (no-oracle). |";

  assert.deepEqual(
    ["| Unowned; high-confidence core only (no-oracle) |", "| Now Unowned; high-confidence core only (no-oracle). |", "| Unowned; high-confidence core only (no-oracle). Later |"].map(
      (cellText) => rowScopedGuards.seamRowBacked(mutate(backing, tier, cellText)).ok,
    ),
    [true, false, false],
  );
});

test("kanbanEssayNamedInRow: the row naming the essay AND the book fails; the book in another row does not", () => {
  assert.deepEqual(
    rowScopedGuards.kanbanEssayNamedInRow(mutate(backing, "| Kent Beck, TDD is Kanban for Code (essay) |", "| Kent Beck, TDD is Kanban for Code; Test-Driven Development by Example |")),
    { ok: false, why: "the clear-the-compile-error backing row cites the BOOK, not the owned essay" },
  );
  assert.deepEqual(rowScopedGuards.kanbanEssayNamedInRow(mutate(backing, "| Robert C. Martin, Clean Code Ch. 9 |", "| Kent Beck, Test-Driven Development by Example |")), {
    ok: true,
    why: "",
  });
});

test("retiredLabels carries exactly eighty composed labels", () => {
  assert.equal(retiredLabels.length, 80);
});

// The shape leg catches a bare label with NEITHER a bracketed tag NOR a `.md`; nearly every FILES label opens with a
// bracketed tag, which this accepts. The non-empty and duplicate-free legs are the ones that bite generally. The real
// protection against a mistranscribed retirement is that the labels were transcribed from a captured run.
test("retiredLabels are non-empty, duplicate-free, and each carries a filename or a bracketed tag", () => {
  assert.equal(
    retiredLabels.every((label) => label.trim() !== "" && (label.includes(".md") || /^\[[^\]]+\] /.test(label))) &&
      new Set(retiredLabels).size === retiredLabels.length,
    true,
  );
});
