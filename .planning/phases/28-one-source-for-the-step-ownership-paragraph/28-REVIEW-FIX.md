---
phase: 28-one-source-for-the-step-ownership-paragraph
fixed_at: 2026-12-12T02:38:22Z
review_path: .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-REVIEW.md
iteration: 1
base: 591df056
head: d5dfbf04
shipped_range: b5eb9d17..d5dfbf04
findings_in_scope: 7
fixed: 7
skipped: 0
status: all_fixed
in05_fixed_in: a93b6aea, 5b33e585
---

# Phase 28: Code Review Fix Report

**Fixed at:** 2026-12-12
**Source review:** .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-REVIEW.md
**Iteration:** 1

Fixer: Claude (gsd-code-fixer brief from the orchestrator). In scope: WR-01, WR-02, IN-01, IN-02, IN-03, IN-04 and
IN-06. IN-05 stays open by the brief (recorded below). Every edit ran in the main checkout on gsd/tddux-0.1.1 (no
worktree), and every local check below ran there too. The shipped-text findings (WR-01, WR-02, IN-03) share one
commit with instruction review round 2 (IR-17..IR-21); see 28-INSTRUCTION-FIX.md, round 2.

**Summary:**
- Findings in scope: 7
- Fixed: 7
- Skipped: 0

| Id | Finding | Commit | Test | Status |
|----|---------|--------|------|--------|
| WR-01 | c12 and `shape` checked the gloss word, not the structure ask | d5dfbf04 | red gate run after the token change, before the text: 3 FAIL rows, among them red-modes "does not admit [c12]" (the doing bullet had only the gloss); new removal control replaces the ask on six surfaces and pins 7 FAIL rows; drift control removes the ask alone from tpp-step1 -> MISSING shape | fixed: requires human verification |
| WR-02 | laws-classify sent the three RED-01 asks to its no-owner terminal, pinned as an omission | d5dfbf04 | same red gate run: laws floor MISSING [c11, c12, c13] and drift MISSING stance, shape, right-reason; green 17 classes, omits [test-file-code, no-tests] | fixed: requires human verification |
| IN-01 | `wordsPattern` did not escape regex characters; callers joined tokens | 32e79786 | red: the new literal-words test returned [false x5] against [true, true, false, false, false]; green 131/131 on the touched files | fixed |
| IN-02 | `editSurface` was not bounded to its section | dcbafc7b | red run: 2 fail (old message, edit outside the section); green 22/22 context tests | fixed |
| IN-03 | "will fail" vs "fails"; no instruction for a test that passes | d5dfbf04 | wording only, no gate reads it; c13 rows stay PASS with the token `fail for the right reason` | fixed: requires human verification |
| IN-04 | registry invariants enforced only by a unit test | b5eb9d17 | red: the all-surfaces removal of the dedupe ask gave 0 FAIL rows (actual []); green: one registry FAIL row; evasion entry CLS5 CAUGHT | fixed |
| IN-06 | a local `seam` shadowed the fixture | b5eb9d17 | the real-tree parse left the registry test with the IN-04 move, so the local is gone; drift.test.ts 24/24 | fixed |

## Fixed Issues

### WR-01: The c12 and `shape` guards check the gloss word, not the structure ask

**Files modified:** `.claude/skills/tddux-red-workspace/tools/rgr-cases.json`,
`.claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts`, `plugins/tddux/skills/tddux-red/SKILL.md`, the
three step-1 tables, the seam, and the tests named below
**Commit:** d5dfbf04
**Applied fix:** c12 and `shape` match `["how to structure", "arrange-act-assert"]`. "how to structure" is not a
substring of "how to restructure", so IR-01 still holds (the drift test that a "restructure this test" branch
satisfies neither stays green). tddux-red's doing bullet carries "how to structure the test being written
(arrange-act-assert or given-when-then)" as a clause on the line after the M12 anchor, and the "Shape means ..."
gloss sentence is gone. The `provenance_note` now names the exception (tokens are the branch's wording of the ask
plus a disambiguating word where the request's own words are a substring of another branch's ask) and the c12
rationale says why. New controls: check-rgr-routing.test.ts replaces "how to structure the test being written" with
"which assertion library to import" on beck-seam, the three step-1 tables, laws-classify and red-modes, keeping the
gloss, and pins the 7 FAIL rows (exhaustive x3, coverage floor x2, red-modes admission, registry); drift.test.ts does
the same edit on tpp-step1 alone and expects MISSING shape. The existing c12 removal controls remove each token on
its own (IN-01's `withoutWords`). Marked for human verification because the doing bullet now names both "how to
shape or name it" (line 32, the M12 anchor, unchanged) and the structure clause; IR-04 had merged them into one
clause plus a gloss, and WR-01 needs the ask words in the bullet.

### WR-02: The laws paragraph sends the three RED-01 asks to its no-owner terminal

**Files modified:** `plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md`,
`.claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts`, `.claude/skills/tddux-red-workspace/tools/routing-gate/floors.ts`
and tests
**Commit:** d5dfbf04
**Applied fix:** Option 1. The `Classify first:` red-step sentence lists the three clauses in the seam's order and
wording (after IR-17..IR-19). `omits` for laws-classify is `["test-file-code", "no-tests"]`; its coverage floor adds
c11, c12 and c13. Pins: drift row 17 classes; the routing test includes laws-classify (#s20 -> tddux-red); the
seam-removal control now also fails laws-classify with EXTRA on all three; two new drift removals (right-reason,
shape on laws-classify -> MISSING); the floor removal controls run c11..c13 on laws-classify as well as the seam;
exhaustive non-step-1 rows 37 -> 40; gate rows 203 -> 206. The rest of the paragraph is reflowed (wrapping only; no
gate reads its line breaks). Needs the one instruction-file re-review the review asked for.

### IN-01: `wordsPattern` does not escape regex metacharacters

**Files modified:** `tools/lib/routing/regions.ts`, `tools/routing-gate/context.ts`, `context.test.ts`,
`drift.test.ts`, `exhaustive.test.ts`, `floors.test.ts`, `mode-gates.test.ts` (under `.claude/skills/tddux-red-workspace/`)
**Commit:** 32e79786
**Applied fix:** `regions.ts` exports `escapeRegExp`; `wordsPattern` is
`words.trim().split(/\s+/).map(escapeRegExp).join("\\s+")`. New `withoutWords(context, surfaceId, phrases)` removes
each phrase on its own with `reduce`; the four callers that joined `matchTokens` use it.

### IN-02: `editSurface` is not bounded to the surface's section

**Files modified:** `.claude/skills/tddux-red-workspace/tools/routing-gate/context.ts`, `context.test.ts`
**Commit:** dcbafc7b
**Applied fix:** The heading is found with `^## <escaped heading>[ \t]*$` (m flag), so `### <heading>`,
`## <heading> and more` and a mid-line `## <heading>` are not the surface; the edit runs only up to the next
`\n## `, and the error says "changes nothing in" the section. section-body.ts was not reused because it is a
byte-checked copy shared with tddux-refactor-workspace (tools/evals/copies.test.ts) and returns no offsets.

### IN-03: "will fail" vs "fails"; no instruction for a test that passes

**Files modified:** `plugins/tddux/skills/tddux-red/SKILL.md`, the three step-1 tables, the seam, the laws paragraph
**Commit:** d5dfbf04
**Applied fix:** Taken through IR-19 and IR-20: "whether this test fails or will fail for the right reason" (token
`fail for the right reason` stays contiguous), and the Doing text "run that test alone and read its result against
step 5 rather than writing a new one: where a failure starts, or, when it passes, whether it is a pin or a false
green". Wording only; no gate reads it.

### IN-04: The registry invariants are enforced by a unit test, not by the gate

**Files modified:** `tools/routing-gate/drift.ts`, `drift.test.ts`, `tools/check-rgr-routing.test.ts`,
`tools/evasions/attack-entries.ts`, `attack-entries.test.ts`, `tools/check-rgr-routing.evasions.test.ts`
**Commit:** b5eb9d17
**Applied fix:** `askClassDrift` ends with `[cls-05] ask-class registry -- beck-seam carries every registered class`:
PASS "19 classes", FAIL "beck-seam lacks [ids]", or FAIL with the reason when the seam is undeclared or does not
parse. The static invariants (unique ids, usable tokens, omissions that name a registered class) stay in
drift.test.ts. Evasion entry CLS5 drops ", de-duplicate this module" from the seam and expects the registry label;
the suite is 46 entries, 39 caught. An entry edits one file, so the suite cannot replay the all-surfaces edit that
no drift row sees; drift.test.ts runs that edit in memory and expects exactly the registry FAIL row.

### IN-06: A local `seam` shadows the module-level `seam` fixture

**Files modified:** `.claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts`
**Commit:** b5eb9d17
**Applied fix:** The registry test no longer parses the real seam (that check is the gate row now), so the
shadowing local is removed rather than renamed.

## Fixed later (instruction review round 5)

### IN-05: Exports used only inside their module, and test utilities in the gate module

Left open in iteration 1 by the brief; fixed with IR-35 in instruction review round 5 (28-INSTRUCTION-FIX.md,
Round 5).

**Files modified:** `.claude/skills/tddux-red-workspace/tools/routing-gate/context.ts`, `context.test.ts`, the new
`context-edits.ts` and `context-edits.test.ts`, `drift.ts`, the five test files that imported the utilities, and
`package.json` (`check` runs context-edits.test.ts)
**Commits:** a93b6aea (move), 5b33e585 (exports)
**Applied fix:** `wordsPattern`, `editSurface`, `withoutWords` and `casesById` moved from context.ts to the
test-support module `routing-gate/context-edits.ts`, with their tests. The new file matches the gate mutation row's
`tools/routing-gate/*.ts`, so it needed no new layout or mutation row, and its tests kill its mutants as they did in
context.ts. `sourceSurface`, `driftOf`, `ClassOwner`, `DanglingRef` and `ClassRoute` lost their `export` keyword.
**Test:** structure only, no behavior change: the moved tests pass from their new file (117/117 on the touched
files), tsc clean, and the red workspace check exits 0 on 5b33e585. CI on 5b33e585: Workspace mutation 48931097810
15/15 rows 100.00, Evals mutation (force) 48931100867 10/10 rows 100.00, Evals check 48931088976 (push) and
48931095554 (pull_request) success.
**Status:** fixed
**Original issue:** `sourceSurface`, `ClassOwner`, `DanglingRef`, `ClassRoute` and `driftOf` are exported but only
used in drift.ts; the removal-control utilities sit in the gate's context.ts.

## Local checks (main checkout, d5dfbf04 tree)

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, 858 pass, 0 fail; RGR-ROUTING GREEN (13
  cases), EVASIONS GREEN (39 CAUGHT, 0 OPEN, 7 CEILING, 0 unexplained; no entry changed verdict), RED-REFS,
  variants, routing selfcheck and RED-SAMPLES GREEN.
- tools/evals single files: port-cases, shipped-text, loop-text, leaf-read-text, shipped-contract, check-skills and
  copies tests 267/267; `node tools/evals/check-skills.ts`: OK - 4 skills, 9 example lines, 6 grader definitions.
- ASCII scan of `git diff 591df056..d5dfbf04`: no non-ASCII byte; no email-shaped token in the diff. Author and
  committer on all four commits are the approved public address.

## CI

One round, on d5dfbf04 (the last code commit; d5dfbf04f61b551228f5e55889793d7827c8991a).

| Run | Workflow | Event | Conclusion |
|-----|----------|-------|------------|
| 48920254775 | Workspace mutation | workflow_dispatch | success: 15/15 rows "Final mutation score of 100.00" |
| 48920257496 | Evals mutation | workflow_dispatch (force) | success: 10/10 rows "Final mutation score of 100.00" |
| 48920203934 | Evals check | push | success |
| 48920208567 | Evals check | pull_request | success |

Break is 100 in all three stryker.base.ts files (thresholds high, low and break 100). No local Stryker run, no
`claude` or `claude -p` run, and no full tools/evals check.

---

_Fixed: 2026-12-12_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
