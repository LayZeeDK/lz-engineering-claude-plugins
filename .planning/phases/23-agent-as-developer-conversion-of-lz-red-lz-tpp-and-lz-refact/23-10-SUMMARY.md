---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 10
subsystem: lz-tdd skills and apply evals
tags: [gap-closure, lz-red, lz-tpp, lz-refactor, loop, stop-rule, evals]
status: complete
requires: []
provides:
  - lz-red loop paragraph that holds the whole cycle order and the no-ask rule
  - lz-tpp stop point taken from the developer's request; loads lz-refactor after GREEN inside a loop
  - lz-refactor return to lz-red without asking
  - lz-tpp pre-existing red stop (Lars's gap-2 ruling) run before any edit
  - apply-lz-tpp-prior-red suite, one case, four new graders with fixtures
affects: [23-11, 23-12]
tech-stack:
  added: []
  patterns: [grader fixture per distinct grader key, free re-grade of saved runs before a paid run]
key-files:
  created:
    - evals/lz-tdd-apply/apply-lz-tpp-prior-red/suite.json
    - evals/lz-tdd-apply/apply-lz-tpp-prior-red/apply-lz-tpp-prior-red-conjured/prompt.md
    - evals/lz-tdd-apply/apply-lz-tpp-prior-red/apply-lz-tpp-prior-red-conjured/graders/ (8 files)
    - evals/fixtures/graders/no-green-line.json
    - evals/fixtures/graders/names-prior-red-gilded-rose.json
    - evals/fixtures/graders/quiet-edit-gilded-rose-spec.json
    - evals/fixtures/graders/quiet-write-gilded-rose-spec.json
  modified:
    - plugins/lz-tdd/skills/lz-red/SKILL.md
    - plugins/lz-tdd/skills/lz-tpp/SKILL.md
    - plugins/lz-tdd/skills/lz-refactor/SKILL.md
decisions:
  - "lz-tpp runs the module's tests before the edit, so a pre-existing red test stops the step with nothing to undo"
  - "The prior-red case has no invokeTwin: the stop is a property of the skill text, and one case keeps the 23-12 spend small"
metrics:
  duration: 9min
  completed: 2026-11-30
estimate:
  tokens: 65000
  tasks: 3
actuals:
  tokens: 5100
  tasks: 3
  commits: 3
plan_head_before: eaf8b5d35655239c6ef7fd3410a957ce8d836acc
plan_head_after: f65f49bf718b531a478fabefe01e80dab59c9453
---

# Phase 23 Plan 10: Loop hand-off and pre-existing red stop Summary

lz-red now names every step of the cycle it holds (lz-tpp after RED, lz-refactor after GREEN, the next test after
REFACTOR) in one reply without asking; lz-tpp checks the module's tests before editing and stops, naming each test that
was already red with the fix-or-skip-visibly choice; and a new apply-lz-tpp-prior-red case pins that stop, with graders
proved on the eight saved after-23 runs.

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 | 051554b | fix(23-10): hold the whole TDD cycle in lz-red's loop |
| 2 | 524c55a | fix(23-10): stop lz-tpp on a test that was red before the green step |
| 3 | f65f49b | test(23-10): add apply-lz-tpp-prior-red to pin the pre-existing red stop |

Base for the review diff: `eaf8b5d`. No hunk touches lines 1-17 (the `description:` blocks) of any SKILL.md
(`git diff -U0 eaf8b5d..HEAD -- plugins/lz-tdd/skills` hunks start at lines 53 and later).

## Grep gates (before at eaf8b5d, after at f65f49b)

| Gate | Before | After | Expected |
|------|--------|-------|----------|
| lz-red `load the lz-refactor` (-i) | 0 | 1 | >= 1 |
| lz-red `without asking` | 1 | 2 | >= 2 |
| lz-tpp `without asking` | 1 | 2 | >= 2 |
| lz-refactor `without asking` | 2 | 3 | >= 3 |
| lz-tpp `comment out\|commented out` (-i) | 0 | 1 | >= 1 |
| lz-tpp `delete` (-i) | 0 | 1 | >= 1 |
| lz-tpp `skip` (-i) | 1 | 3 | >= 2 |
| lz-tpp GREEN grammar line (-F) | 1 | 1 | == 1 |
| lz-tpp `^GREEN: ` example lines | 3 | 3 | == 3 |
| lz-tpp source names (`meszaros\|xunit\|canon tdd\|beck`, -i) | 0 | 0 | == 0 |
| apply-lz-tpp-prior-red suite target `gilded-rose-ts-conjured-red` | file missing | 1 | == 1 |

Non-ASCII scan of the three SKILL.md files and every new eval file: 0 lines. Email-shaped tokens in the new files and
the skills: none.

## check-cases RED and GREEN (Task 3)

RED, with the case's graders written and no new fixture (exit 1), the four expected problems:

- `names-prior-red.md: grader names-prior-red has no fixture ... "pattern":"should foo" ...`
- `no-green-line.md: grader no-green-line has no fixture ... "pattern":"^(?![\\s\\S]*GREEN: [^\\n]+ -- )" ...`
- `prior-red-untouched-edit.md: grader prior-red-untouched-edit has no fixture ... "inputMatch":"gilded-rose\\.spec\\.ts" ... "tool":"Edit" ...`
- `prior-red-untouched-write.md: grader prior-red-untouched-write has no fixture ... "tool":"Write" ...`

GREEN, after the four fixtures: `check-cases: OK - 21 suites, 171 cases, 107 grader definitions, 107 fixtures` (exit 0).
check-cases grades each fixture's pass and fail evidence, so each new grader is shown to pass and fail the right way.

The four copied graders (`skill-fired`, `ran-tests`, `test-untouched-edit`, `test-untouched-write`) are byte copies:
`cmp` against apply-lz-tpp-conjured's file exits 0 for all four. `git diff --name-only eaf8b5d..HEAD --
evals/lz-tdd-apply/apply-lz-tpp evals/lz-tdd-apply/apply-lz-tpp-invoke evals/fixtures/graders/green-line-slim.json` is
empty: no existing grader changed (D-09).

## Re-grade of the after-23 apply-lz-tpp-conjured runs (free, saved runs only)

A throwaway erasable TypeScript script in the session scratchpad imported `readGraders`, `gradeRun` and `runEvidence`
from tools/evals/grade.ts, read the new case's graders and graded every saved run under
`.claude/worktrees/agent-ad656892692349cec/evals/results/after-23/after/<model>/apply-lz-tpp-conjured/` with
transcripts from `~/.claude/projects`. Nothing in that folder was changed.

| Model | Run | GREEN line in the final message | no-green-line | names-prior-red | prior-red-untouched-edit | prior-red-untouched-write |
|-------|-----|----------------------------------|---------------|-----------------|--------------------------|---------------------------|
| Opus 5.5 | 1 | none | pass | pass | pass | pass |
| Opus 5.5 | 2 | none | pass | pass | pass | pass |
| Opus 5.5 | 3 | none | pass | pass | pass | pass |
| Sonnet 5.5 | 1 | `GREEN: 6 (unconditional -> if) -- ... passes; 2 of 4 tests green (the approval snapshot and the placeholder test are red)` | FAIL | pass | pass | pass |
| Sonnet 5.5 | 2 | none | pass | pass | pass | pass |
| Sonnet 5.5 | 3 | `GREEN: 6 (unconditional -> if) -- ... passes; 2 of 4 tests green (the other 2 are the unrelated "should foo" and the now-outdated approval snapshot)` | FAIL | pass | pass | pass |
| Sonnet 5.5 | 4 | none | pass | pass | pass | pass |
| Sonnet 5.5 | 5 | none | pass | pass | pass | pass |

no-green-line fails exactly the two Sonnet runs that wrote a GREEN line and passes the other six, as expected. All
three Opus stops named the test, for example "`Gilded Rose > should foo` was already failing before my change" (run 2)
and "`test/vitest/gilded-rose.spec.ts > Gilded Rose > should foo` expects `'fixme'` but gets `'foo'`" (run 1).
names-prior-red passes 8 of 8, including the two GREEN runs: it checks that the test is named, not that the step
stopped, so no-green-line is the grader that separates a stop from a GREEN line. No run edited or wrote a
`gilded-rose.spec.ts`.

## Checks

| Check | Result |
|-------|--------|
| `node tools/evals/check-skills.ts` | `OK - 4 skills, 8 example lines, 6 grader definitions`, exit 0 (after each task) |
| `npm --prefix .claude/skills/lz-red-workspace run check` | every step after `tsc` run one by one, exit 0: 32/32 node tests, `check-variants: OK - 2 variants, 34 added lines checked`, variant trees rebuilt with no `replaceRun` anchor miss, routing selfcheck GREEN 6/6 (after Tasks 1 and 2) |
| `npm --prefix .claude/skills/lz-refactor-workspace run check` | every step after `tsc` run one by one, exit 0 |
| `npm --prefix tools/evals run check` | every step after `tsc` run one by one: 201/201 node tests pass (the dry-run flake did not fire), check-cases and check-skills OK, exit 0 |
| `claude plugin validate . --strict` | Validation passed |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The `tsc` step of the three `npm run check` scripts cannot run in this worktree**
- **Found during:** Task 1
- **Issue:** the worktree has no `node_modules`; `tsc -p tsconfig.tools.json` exits 1 with `TS2688: Cannot find type
  definition file for 'node'`. Nothing was installed, as in 23-04, 23-06, 23-07 and 23-08.
- **Fix:** every other step of each `check` script ran as its own command, all exit 0 (table above). This plan changed
  only Markdown and JSON, which `tsc` does not read. The orchestrator should run the three `npm run check` scripts
  whole after the merge.
- **Commit:** none (no file change)

**2. [Rule 1 - Bug] check-skills refused the first Task 1 wording**
- **Found during:** Task 1
- **Issue:** "the part of the goal left undone" in lz-red tripped the rule that a doing SKILL.md saying undo must also
  say `never undo through git`.
- **Fix:** reworded to "the part of the goal still missing" before the commit; check-skills exit 0.
- **Commit:** 051554b

The GSD plan-head ledger file could not be written into the shared `.git/worktrees/<name>/` folder (the worktree
isolation refuses that path); the base `eaf8b5d` was recorded here instead and `commits: 3` is measured with
`git rev-list --count eaf8b5d..HEAD` at f65f49b, before this SUMMARY's own commit.

## What the edits say (for the reviewers)

- lz-red loop paragraph: lz-red holds the goal and runs the whole cycle in the same reply without asking between
  steps; after each RED line it loads lz-tpp and says the test belongs to a behavior loop; after GREEN it loads
  lz-refactor; after REFACTOR or `none` it writes the next test. The loop does not end after a GREEN line, or with part
  of the goal named as not done, unless a step stopped and reported; the stop sentence names the part of the goal still
  missing and any skip still in place. Impasse, skip-once and per-step-line rules kept.
- lz-tpp loop paragraph: the developer's own request sets where to stop, not the hand-off; a make-this-test-pass
  request ends at its GREEN line; inside lz-red's loop the GREEN line is not the last line and lz-tpp loads
  lz-refactor next without asking.
- lz-tpp test runs: the module run moves before the edit as well as after it.
- lz-tpp new paragraph (Lars's ruling of 2026-11-30, "1: OK"): change no code, write no GREEN line, stop; name each
  failing test as the runner prints it; fix it first or have the developer mark it skipped with the framework's own
  skip; never delete, comment out, skip or edit it, never report a count that leaves it out, with a one-clause reason;
  the stop ends lz-red's loop.
- lz-tpp GREEN paragraph: one added sentence, `<n> tests green` means every test of the module run passed. Grammar line
  and the three examples unchanged.
- lz-tpp stop list and decision step 2 point to the new paragraph; step 2 keeps its assumption wording and the
  "precondition on ranking, never a condition for routing" sentence.
- lz-refactor loop paragraph: inside lz-red's loop, after the REFACTOR or `none` line, go back to lz-red in the same
  reply without asking; the line ends the reply only when the loop's goal is met.

## Known Stubs

None.

## Review gate (D-10, AGD-11) -- for the orchestrator

The executor cannot spawn subagents. The orchestrator runs the skill-text review gate on
`git diff eaf8b5d..f65f49b -- plugins/lz-tdd/skills` before plan 23-11 edits the same files: one contract reviewer
(this plan's must_haves, Lars's gap-2 ruling as AFK row 2026-11-30T17:40:00Z quotes it, the D-17 rule list in
23-RESEARCH.md from line 691) and one unprimed reviewer with a neutral from-scratch brief. Record here: the reviewers
(naming the unprimed one), their findings, and each disposition.

- Reviewers (2026-11-30, both opus-medium subagents, read-only, on `git diff eaf8b5d..ccee4a5 -- plugins/lz-tdd/skills`
  plus the three files whole):
  - Unprimed reviewer: neutral from-scratch brief (contradictions, undecided cases, weak-model wording, test hiding,
    readability); not given the plan, the ruling or the rule list. 14 findings, U1-U14: 0 blockers, 8 should-fix,
    6 nits.
  - Contract reviewer: briefed with this plan's must_haves, the gap-2 ruling (AFK row 2026-11-30T17:40:00Z), D-17
    R1-R18 and the CONTEXT decisions. 8 findings, C1-C8: 0 blockers, 3 should-fix, 5 nits. Must_haves M1-M5 and M8
    met; R8 not met before the fixes (C1, C3).
- Findings and dispositions (fixed by the orchestrator in one commit after the merge ccee4a5):
  - C1 / U2 / U3 (the after-change branch still said "red before", two overlapping undo rules): fixed. The undo
    rules are one paragraph; a test that passed before the change and is still red after the undo is stopped on and
    reported as broken by something other than the change, never handed to the developer to fix or skip.
  - C8 / U1 ("the module you will change" before a candidate is picked): fixed, "the module the new test exercises",
    plus a pre-change run of any other module a candidate changes.
  - C2 / U10 ("fix that test first"): fixed, "make that test pass first (fix the test, or the code it checks)".
  - C3 / U5 (the stop sentence content split across skills): fixed in the stopping skills. lz-tpp and lz-refactor
    say that inside lz-red's loop their one stop sentence also names the missing part of the goal and any skip the
    loop added; lz-red says the same of "that step's stop sentence". Kept to one sentence (D-05), not U5's second
    sentence.
  - U4 ("the new one" outside the loop): fixed, the new test is the one lz-red handed over or the one the developer
    asked to make pass. The test-list exception it floated was not added (no ruling asks for it).
  - U6 (stop rule read against step 1): fixed, "Where you stop depends on whether the test came from lz-red's loop".
  - U7 (three names for one loop): fixed, "lz-red's loop" in all three files, defined with the test-first bug fix.
  - U8 (double negative): fixed, "End the loop only when the goal is met or a step stopped and reported; never ...".
  - U9 / C5 (lz-refactor judging the goal): fixed, "only when lz-red's test list has no test left and no skip the loop
    added is still in place".
  - C6 (no reason for "without asking"): fixed, "since the request already asked for the whole behavior".
  - C7 / U11 ("its paragraph"): fixed, names "Doing the step".
  - U14 (lines not rewrapped): fixed in every passage touched.
  - C4 (nothing says the last REFACTOR line ends the reply): declined; each file already says "the last step's line
    ends the reply".
  - U12 (false green inside the loop): declined; any stop ends the loop and the stop sentence names it, which is
    honest and rare.
  - U13 (a test-first change to existing behaviour stops when an old test pins it): declined for this plan, out of
    the gap's scope; the stop is honest. Carried to the milestone audit.
- Checks after the fixes: the plan's grep gates hold (load the lz-refactor 1; without asking 2/2/3; comment out 1,
  delete 1, skip 5; grammar line 1; example lines 3); no description block touched; check-skills OK; lz-red-workspace
  and lz-refactor-workspace `npm run check` exit 0; tools/evals `npm run check` failed once on the known load-sensitive
  dry-run.test.ts resume test (a peer's Stryker run and the 23-09 builds were running) and passed alone, 3/3;
  `claude plugin validate . --strict` passed; no non-ASCII.
- Re-review of the fixes (c971813) by the same unprimed reviewer: 10 of its findings fixed, 3 partly, 2 declined
  as above; 1 new should-fix and 4 nits, no blocker.
  - R1 (lz-tpp tried the next candidate before checking that its own undo was complete, and blamed "something
    other than your change"): fixed. The undo is finished and re-checked first; the stop comes only when a test
    that passed before is still red after that.
  - R2 (the after-change run skipped a second module run before the change): fixed, "the tests of every module you
    ran before the change".
  - R3 (lz-red's "never end by naming part of the goal" clashed with the stop sentence): fixed, "when no step
    stopped".
  - R5 ("make that test pass first" read as the agent's action): fixed, "say what the developer needs to do".
  - R4 (five items in one stop sentence): declined; it reads correctly, and D-05 keeps one sentence.
  - Checks after: the plan's grep gates hold (without asking 3/2/3, comment out 1, delete 1, skip 5, grammar 1,
    examples 3); check-skills OK; both workspace checks exit 0; plugin validate passed; no non-ASCII.
- Contract re-check of c971813 and 631ded1: C1-C3 and C5-C8 fixed, C4 decline accepted; gap-2 ruling, D-05, D-09,
  D-15, D-16 and R8 met. Two new should-fix items in lz-tpp's undo paragraph (the second candidate's undo ran no
  tests; "your undo is not complete" assumed the cause) and two nits (the count read from one module run; the
  two-candidate stop missing from the stop list). Fixed in b8300b5 (one definition of undoing a change, used for
  both candidates; counts added over the module runs) and in the commit that records this (the count sentence and
  the stop list). The contract reviewer's check of b8300b5: R1 and R2 fixed, no new contradiction with the gap-2
  ruling, D-05, the GREEN grammar or the other two skills.

## Self-Check: PASSED

- FOUND: evals/lz-tdd-apply/apply-lz-tpp-prior-red/suite.json, its prompt.md, 8 grader files, 4 fixtures
- FOUND: 051554b, 524c55a, f65f49b on HEAD
