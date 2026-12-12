---
phase: 28-one-source-for-the-step-ownership-paragraph
review: 28-INSTRUCTION-REVIEW.md
round: 2
base: 34f2d6bb
head: d5dfbf04
shipped_range: 34f2d6bb..f637aec6
round_2_base: 591df056
round_2_shipped_range: b5eb9d17..d5dfbf04
findings_in_scope: 15
fixed: 15
skipped: 0
status: all_fixed
---

# Phase 28 instruction-file review fixes (IR-01..IR-10)

Fixer: Claude (gsd-code-fixer brief from the orchestrator). IR-11..IR-16 stay recorded in 28-INSTRUCTION-REVIEW.md
and are not touched here. Every edit ran in the main checkout on gsd/tddux-0.1.1 (no worktree), and every local check
below ran there too.

| Id | Finding | Commit | Check | Status |
|----|---------|--------|-------|--------|
| IR-01 | "structure this test" in branch (a) is a substring of the tidy ask "restructure this test" | f637aec6 | red run 9 fail (the new restructure leg failed with covers true and owner `1d -> tddux-refactor`); green 88/88 | fixed |
| IR-02 | step-1 tables put the new clauses before "how to name it" | f637aec6 | drift rows: 19 classes per table, PASS | fixed |
| IR-03 | tddux-red's Doing text gives no procedure for "does this test fail for the right reason" | f637aec6 | re-read; tools/evals shipped-text set 283/283; check-skills OK | fixed: requires human verification |
| IR-04 | tddux-red's Doing bullet says both "shape or name it" and "structure this test" | f637aec6 | red-modes PASS admits c2..c13; M12 anchor still caught | fixed (adapted, see Notes) |
| IR-05 | "how to match how the codebase" doubles "how" | f637aec6 | c11 rows PASS | fixed |
| IR-06 | short leftover lines in all four copies | f637aec6 | E1 removed 422 -> 467; evasions 38 CAUGHT, 0 OPEN, 7 CEILING, 0 unexplained | fixed |
| IR-07 | unknown "is (x)" letter gives owner '' silently; nested ternary | 44e0af9f, f29195eb | red run 2 fail (OWNER with an empty owner instead of DANGLING); green 22/22; tsc clean | fixed |
| IR-08 | drift.test.ts pins askClasses and omits verbatim | 31f837ef | red run 1 fail (stub returned no problems); green 22/22 | fixed |
| IR-09 | editInSection duplicates withoutWords; c11-c13 triples typed by hand | 9bbe9a9e, f29195eb | red run: context.test.ts failed to load (no casesById export); green 89/89; 15 RED-01 removal controls still run | fixed |
| IR-10 | tokens renamed into matchTokens by an adapter; omits Record turned into a Map; prefix twice; missing space | b4227a79 | red run: tsc 7 errors in drift.test.ts; green tsc clean, 27/27, port-cases 41/41 | fixed |

## Shipped text (f637aec6)

The only commit that changes `plugins/`. Branch (a), identical in the three step-1 tables:

```
   a. Asking which test to write next -- what test comes next, what a test should assert, how to
      name it, how to structure the new test (arrange-act-assert or given-when-then), whether this
      test will fail for the right reason, how to fit the way the codebase already writes its tests,
      whether this is a good test, or which tests to add to code that already works (each
      such test is a pin): that is the red step, and the red step is tddux-red.
```

The seam carries the same clauses in the same order. The first and last lines of branch (a) (the lead-in and the F4
anchor) and tddux-red's M12 line are byte-identical to 34f2d6bb. No frontmatter changed: description rows stay 1507 /
1073 / 1510.

## Token choice (IR-01)

Corpus case c12 and drift class `shape` match on `arrange-act-assert`, the description's own word for structuring a
test. It is not a substring of "restructure this test" or any tidy ask, and no other branch on any router surface
holds it. drift.test.ts proves both halves: a branch reading "Asking to restructure this test, or to restructure the
test file: that is tddux-refactor." satisfies neither the corpus case nor the drift class (the same test failed on the
old token). The c12 removal controls (three tables, the seam, the doing bullet) remove the new token and pin the exact
FAIL rows. The c12 request and its prompt files are unchanged, and port-cases.ts output does not depend on match tokens,
so no eval folder was regenerated.

## Notes

- IR-04 adapted: the reviewer's merge ("how to shape, structure or name it") would rewrite tddux-red's line 32, which
  is the M12 evasion anchor and had to stay byte-identical. The doing bullet keeps "how to shape or name it" as its
  one shape clause, drops the separate structure clause, and adds the gloss "Shape means arrange-act-assert or
  given-when-then." before "Run the decision". That gloss carries the c12 token the mode gate needs.
- IR-03 is a wording change to the doing procedure and no gate reads it. A routing eval cannot see it either, so it
  is marked for human verification.
- IR-06: "Reflow the inserted lines only" was applied to the edited lines plus the remainder of the one paragraph IR-03
  lengthened ("Doing the step"), so that paragraph ends on a natural last line.
- IR-07: the back-reference letter range widened from a-e to a-z, so "is (f)" is now a dangling reference instead of
  a quiet fall-back to the sentence's own branch.
- IR-08: without the verbatim pin, registry mutants are killed by the invariants (blank id, blank or missing token,
  a token the seam does not carry, an omission the seam does not carry) and by the real-tree row test.

## Local checks on 9bbe9a9e (main checkout)

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, 848 pass, 0 fail; RGR-ROUTING GREEN (13
  corpus cases), EVASIONS GREEN (38 CAUGHT, 0 OPEN, 7 CEILING, 0 unexplained), variants, routing selfcheck and
  RED-SAMPLES GREEN.
- tools/evals single files: port-cases, shipped-text, loop-text, leaf-read-text, shipped-contract, check-skills tests
  224/224; `node tools/evals/check-skills.ts`: OK - 4 skills, 9 example lines, 6 grader definitions.
- ASCII scan of `git diff 34f2d6bb..HEAD`: no non-ASCII byte. The only author and committer address is the approved
  public one; the diff holds no email-shaped token.

## CI

### Round 1 (9bbe9a9e)

| Run | Workflow | Event | Conclusion |
|-----|----------|-------|------------|
| 48906347291 | Workspace mutation | workflow_dispatch | failure: 14/15 rows 100; red src gate 99.80 |
| 48906351167 | Evals mutation | workflow_dispatch (force) | success |
| 48906348104 | Evals check | push | success |
| 48906354484 | Evals check | pull_request | success |

Survivors on the gate row, all in this round's new code: `context.ts:88` `at < 0` -> `at <= 0` and -> `at < 1` (no
test put the surface heading at index 0), and `drift.ts:100` `join(">")` -> `join("")` (no test back-referenced a
branch with two skills). Fixed by f29195eb (two tests, no source change).

### Round 2 (f29195eb, the last code commit)

| Run | Workflow | Event | Conclusion |
|-----|----------|-------|------------|
| 48912186383 | Workspace mutation | workflow_dispatch | success: 15/15 rows "Final mutation score of 100.00" |
| 48912189540 | Evals mutation | workflow_dispatch (force) | success: 10/10 rows "Final mutation score of 100.00" |
| 48912187393 | Evals check | push | success |
| 48912192057 | Evals check | pull_request | success |

Break is 100 in all three stryker.base.ts files (thresholds high, low and break 100); the workflows do not override
it. Both dispatches ran on head f29195eb492c895ab2dba7f6119ea30d15eab25b. No local Stryker run, no `claude` or
`claude -p` run, and no full tools/evals check.

# Round 2 (IR-17..IR-21)

Fixer: Claude (gsd-code-fixer brief from the orchestrator), main checkout on gsd/tddux-0.1.1, no worktree. The round
2 wording shares one shipped-text commit with code review WR-01, WR-02 and IN-03 (28-REVIEW-FIX.md), because they
edit the same lines; that commit carries the token, removal-control and pin updates with it.

| Id | Finding | Commit | Check | Status |
|----|---------|--------|-------|--------|
| IR-17 | "how to fit the way the codebase already writes its tests" has no new-test guard | d5dfbf04 | c11 rows PASS on all surfaces; token `already writes its tests` contiguous | fixed: requires human verification |
| IR-18 | "the new test" alone separates writing from restructuring | d5dfbf04 | the "restructure this test" leg still satisfies neither c12 nor `shape` | fixed |
| IR-19 | "will fail" in (a) vs "fails" in the ask and the Doing text | d5dfbf04 | c13 rows PASS; token `fail for the right reason` contiguous | fixed |
| IR-20 | "run that test and read its failure" assumes it fails | d5dfbf04 | wording only; no gate reads it; check-skills OK | fixed: requires human verification |
| IR-21 | tddux-red line 38 at 122 columns; early breaks in (a) and the seam | d5dfbf04 | every changed line is at most 100 columns; anchors unchanged (evasions: no verdict change) | fixed |

## Shipped text (d5dfbf04)

The only round 2 commit that changes `plugins/`. Branch (a), identical in the three step-1 tables (one md5 over the
three blocks):

```
   a. Asking which test to write next -- what test comes next, what a test should assert, how to
      name it, how to structure the test being written (arrange-act-assert or given-when-then),
      whether this test fails or will fail for the right reason, how to fit a new test to the way
      the codebase already writes its tests, whether this is a good test, or which tests to add to
      code that already works (each
      such test is a pin): that is the red step, and the red step is tddux-red.
```

The seam and the laws paragraph (WR-02) carry the same clauses in the same order. tddux-red's doing bullet lists
"how to structure the test being written (arrange-act-assert or given-when-then)", "whether this test fails or will
fail for the right reason" and "how to fit a new test to the way the codebase already writes its tests" after its
line-32 clauses, and its "Shape means ..." gloss sentence is gone (WR-01 needs the ask words in the bullet). The
Doing text reads: "Asked whether a test fails for the right reason, run that test alone and read its result against
step 5 rather than writing a new one: where a failure starts, or, when it passes, whether it is a pin or a false
green." The first and last lines of branch (a) (the lead-in and the F4 anchor) and tddux-red's lines 31 and 32 (the
M18a and M12 anchors) are byte-identical to 591df056. No frontmatter changed: description rows stay 1507 / 1073 /
1510.

## Notes

- IR-17: the ask now names the test as new, so "rewrite this test file to match how the codebase writes its tests"
  (a tidy) no longer reads as branch (a). No gate can show that misroute is gone: no branch-(d) ask in the corpus
  carries `already writes its tests`, so this is marked for human verification (and is a candidate for the RED-01
  eval's Arm A next to c5 and c9).
- IR-20 is a wording change to the doing procedure; no gate reads it, so it is marked for human verification.
- IR-21: "Reflow the changed lines only" was applied to the edited lines of branch (a) and the seam, and to the
  doing bullet from line 33 to its end, which takes in the 122-column line. Branch (a)'s line "code that already
  works (each" stays short: the next line is the F4 anchor and must not change. The Doing-the-step paragraph is
  wrapped at 97 so it does not end on a one-word line. The laws paragraph is reflowed from the edited line to its end.
- The doing bullet now names both "how to shape or name it" (the M12 anchor line, unchanged) and the structure
  clause. IR-04 had folded the structure ask into a gloss; WR-01 showed the gloss alone lets the ask go while the gate
  stays green, so the ask is back as a clause.
- Red run for the shipped text: with c12/`shape` on `["how to structure", "arrange-act-assert"]`, the laws omissions
  dropped and the laws floor widened, the gate on the pre-edit text gave 3 FAIL rows (laws floor MISSING [c11, c12,
  c13]; red-modes does not admit [c12]; laws drift MISSING stance, shape, right-reason); after the edit GREEN.
- Pins moved with the text: E1 removed 467 -> 506 and PIN1, PIN3, PIN4 82 -> 88 (wrapping only); gate rows 206;
  exhaustive non-step-1 PASS rows 37 -> 40.

## Local checks on d5dfbf04 (main checkout)

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, 858 pass, 0 fail; RGR-ROUTING GREEN (13
  corpus cases), EVASIONS GREEN (39 CAUGHT, 0 OPEN, 7 CEILING, 0 unexplained), RED-REFS, variants, routing selfcheck
  and RED-SAMPLES GREEN.
- tools/evals single files: port-cases, shipped-text, loop-text, leaf-read-text, shipped-contract, check-skills and
  copies tests 267/267; `node tools/evals/check-skills.ts`: OK - 4 skills, 9 example lines, 6 grader definitions.
- ASCII scan of `git diff 591df056..d5dfbf04`: no non-ASCII byte, no email-shaped token. The only author and committer
  address is the approved public one.

## CI (round 2)

One round, on d5dfbf04 (the last code commit), shared with 28-REVIEW-FIX.md.

| Run | Workflow | Event | Conclusion |
|-----|----------|-------|------------|
| 48920254775 | Workspace mutation | workflow_dispatch | success: 15/15 rows "Final mutation score of 100.00" |
| 48920257496 | Evals mutation | workflow_dispatch (force) | success: 10/10 rows "Final mutation score of 100.00" |
| 48920203934 | Evals check | push | success |
| 48920208567 | Evals check | pull_request | success |

Break stays 100 in all three stryker.base.ts files. No local Stryker run, no `claude` or `claude -p` run, and no full
tools/evals check.
