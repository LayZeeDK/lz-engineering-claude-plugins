---
phase: 27-eval-harness-and-security-debt
plan: 08
subsystem: testing
tags: [evals, rename, aliases, run-sets, graders, stryker, mutation-testing]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-07's green CI baseline (latest code commit de813841); 27-01's Evals mutation rows guard (row i's seen must name a new root file)
provides:
  - tools/evals/names.ts, a module with no imports holding the old-to-new skill table, currentName and its inverse oldName
  - planRuns reading run sets recorded under the pre-rename names, keeping the recorded spelling of every suite, invoke twin and case
  - readRecordedGraders reading the recorded <suite>/<case> path and refusing a path the recorded tree lacks
affects: [27-09, 27-10, 27-11, 27-12]

actuals:
  tokens: 7991
  tasks: 3
  commits: 4
plan_head_before: fb181f317b05a5532ee18be52237865e424b090a
plan_head_after: 4a23ca6f2d16a769b478a5ccc37e5f1418ef914a

tech-stack:
  added: []
  patterns:
    - "A run set recorded before the rename is detected by any old name in any cell, suite or case list; every planned name then takes the old spelling (oldName), while case folders and prompts stay current"

key-files:
  created:
    - tools/evals/names.ts
  modified:
    - tools/evals/check-names.ts
    - tools/evals/check-names.test.ts
    - .github/workflows/evals-mutation.yml
    - tools/evals/run-set.ts
    - tools/evals/run-set.test.ts
    - tools/evals/grade.ts
    - tools/evals/grade.test.ts
    - tools/evals/aggregate.ts
    - tools/evals/aggregate.test.ts
    - tools/evals/eval.ts

key-decisions:
  - "Recorded spelling per run set, not per suite: a run set with any old name plans every suite's cases under oldName, so a suite of no one skill whose cases carry skill names (advice-only) also gets its recorded case names"
  - "names.ts exports oldName, the inverse of currentName, alongside the table; both are one token-swap function over the table"
  - "The case-folder check in readRecordedGraders is a git ls-tree of the recorded path; an empty listing throws"

patterns-established:
  - "Tests build old names from the names.ts table (oldSkill in run-set.test.ts and aggregate.test.ts); only names.ts, check-names.ts and check-names.test.ts spell them"

requirements-completed: [HRN-05]

duration: 50min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 08: Pre-rename run sets (HRN-05) Summary

**The eval CLI now plans and aggregates run sets recorded under the pre-rename suite and skill names. It finds each
suite through an alias table in a leaf module, names.ts, and keeps the recorded spelling for run folders, recheck
keys, case selection and invoke twins. Recorded graders are read at the recorded case path, and a path the recorded
tree lacks now throws instead of reading as no graders. CI read 100 on every Evals mutation row in the first round.**

## Performance

- **Duration:** about 50 min (09:09Z to 09:58Z; 10:09 to 10:58 local), about 25 min of it the CI round
- **Tasks:** 3
- **Files:** 1 created, 10 modified

## Accomplishments

- names.ts imports nothing. It exports `renamedSkills` (the three step skills and the coach, old token -> tddux
  name), `currentName` and its inverse `oldName`. Both replace only whole tokens bounded by the name's start or a
  hyphen and by a hyphen or the name's end.
- check-names.ts: `isOwnFile` also allows `tools/evals/names.ts` by exact path. The own-files reason names the alias
  table, and the header now says the exceptions list declares every allowed place and that code takes old names from
  names.ts. A sibling path (`tools/evals/names.test.ts`, `tools/evals/names.tsx`, `tools/names.ts`) holding the same
  text is still flagged.
- Evals mutation row i lists `:(exclude)tools/evals/names.ts` in `seen`, in alphabetical order.
- run-set.ts `planRuns`: looks each suite up with `findSuite(roots, currentName(select.suite))`. A run set with an old
  name in any cell, suite or case list counts as recorded under the old names. Every planned suite then takes its
  recorded name, its invoke twin and each case take `oldName` of the current name, and `dir`, `tags` and `body` stay
  current. Case selection, the unknown-case refusal, the recheck key, the run folder and the duplicate-folder check
  all use those spellings. A current-name run set plans exactly as before.
- grade.ts `readRecordedGraders(caseDir, recorded, casesTree)` reads `<recorded>/graders/` in the recorded tree. It
  throws `<suite>/<case> is not in the recorded cases tree <tree>` when `git ls-tree` lists nothing for the recorded
  path. A `none` root still gives no graders, and a case with no graders folder gives an empty list.
- aggregate.ts `skillGraders` keys and reads by the planned run's `${run.suite.name}/${run.caseInfo.name}`.
- The eval.ts header says aggregate writes RESULTS.md and recheck.json into the run set, so a recorded run set is
  copied first, and that old names are read through names.ts. The printed usage did not change (D-05).
- No test outside check-names.test.ts spells an old name. run-set.test.ts and aggregate.test.ts build them with
  `oldSkill`, which reads the names.ts table.

## Task Commits

1. **Task 1 (tracer): alias table and recorded-name planning** - `e2e485ff` feat(evals): read run sets recorded under the pre-rename names
2. **Task 2: recorded grader path** - `31f04553` fix(evals): read recorded graders by the recorded case path and refuse a missing one
3. **Task 3: hand mutant pass before the push** - `4a23ca6f` test(evals): pin that an old name in any cell or case marks a run set old

The plan's measured commit count (4) includes `c6e21ff8` docs(27): add HRN-07, which the orchestrator committed
while this plan ran.

## Verification

- Task 1 RED: check-names.test.ts failed to load (no names.ts); after names.ts, the own-files leg failed until
  `isOwnFile` changed. run-set.test.ts: the four planning legs failed with `suite doing-<old>: expected one folder
  ... found 0`, and the real-tree leg listed nine run sets failing instead of one.
- `mutation-rows.test.ts` before the workflow edit: 14 pass, 1 fail, `[ 'row i: seen lacks names.ts' ]`; after:
  58/58 with identity.test.ts.
- Task 1 green: check-names, run-set, eval and dry-run tests 164/164; aggregate, plugin-eval, slim, stage and grade
  tests 178/178; `node tools/evals/check-names.ts` printed `check-names: OK (3180 files)`; `rg -n '^import '
  tools/evals/names.ts` printed nothing (exit 1); tsc exit 0.
- Task 2 RED: the old-run-set aggregate leg listed `skill-fired` rows; the two readRecordedGraders legs failed on the
  new parameter. Green: grade, aggregate and run-set tests 153/153; eval, dry-run and check-names tests 91/91;
  check-names OK; tsc exit 0.
- Before the push: run-set, check-names, grade, aggregate, eval, dry-run, mutation-rows and identity tests 302/302;
  check-names OK; tsc exit 0.
- Acceptance greps: `export function currentName` in names.ts 1; `tools/evals/names\.ts` in check-names.ts 1 and in
  evals-mutation.yml 1; `from './names.ts'` in run-set.ts 1; `currentName` in run-set.ts 3; `tpp-turns-22\.1` in
  run-set.test.ts 2; `is not in the recorded cases tree` in grade.ts 1; `git status --porcelain -- evals/results`
  empty after every task.
- Staged-diff allowlist scan before each commit: no email-shaped token other than the public contact; no non-ASCII
  byte.
- No workspace file and no tools/evals/is-main.ts changed and no workspace output could change, so the workspace
  checks and the baseline capture were not needed.

## Local read check (scratch copies, not committed)

Each committed run set except tpp-turns-22.1 was copied with its local (git-ignored) run folders into
`<session scratchpad>/exec-27-08/agg/<name>` and aggregated there with `node tools/evals/eval.ts aggregate <copy>`.
Every one exited 0 and printed `wrote <copy>/RESULTS.md`. `evals/results` stayed unchanged.

| Run set | Exit | Local result.json files | Fresh RESULTS.md vs committed |
|---------|------|-------------------------|-------------------------------|
| after-23-gaps | 0 | 0 | differs (no local runs) |
| after-23 | 0 | 0 | differs (no local runs) |
| baseline-22.1 | 0 | 552 | differs: today's tags plan 464 runs, 456 have results; today's verdict table layout |
| leaf-read-23.1.2 | 0 | 0 | differs (no local runs) |
| names-ab-23.1 | 0 | 0 | differs (no local runs) |
| pilot-22.1 | 0 | 68 | differs: today's verdict table layout |
| rename-23.2-isolate | 0 | 25 | same |
| rename-23.2 | 0 | 0 | differs (no local runs) |
| repro-22.1 | 0 | 99 | differs: refactor `fire` relabels drop runs (refactor-recall 8/10 -> 6/7), as research predicted |
| trace-graders-22.1 | 0 | 3 | same (an old-named run set reproduced byte for byte) |
| trigger-lift-23.1.1 | 0 | 0 | differs (no local runs) |

## Mutation

- Local targeted run: not run. The lock was acquired at 10:23 local for one 15-minute part (names.ts plus the changed
  lines of run-set.ts, grade.ts, aggregate.ts and check-names.ts). At acquire the machine had 1.3 GB of 31.6 GB free,
  so rule 3's memory budget was below zero. The lock was released unused at 10:24 and the run went to CI. In its
  place a hand mutant pass found one equivalent mutant before the push: the `cases = []` default in the old-run-set
  predicate, where any filler array without an old token changes nothing. The predicate was rewritten as
  `isOld(suite) || cases?.some(isOld) === true`, and two legs were added: a two-cell run set with its old name only in
  the second cell, and a case list mixing both spellings (`4a23ca6f`).
- CI round 1 on 4a23ca6f (all `success`):
  - Evals mutation 48754529299: every row 100.00 with break 100. a 306 killed, 11 timeout (run-set.ts); b 245; c 412,
    3 timeout; d 228, 2; e 342; f 552; g 492, 13; h 703 (grade.ts 298); i 2238, 10 (aggregate.ts 446, check-names.ts
    198, names.ts 9 killed, 6 errors); test-code t 1281 killed, 59 compile errors.
  - Row t: killed went from 1256 to 1281 and compile errors stayed at 59, as on de813841. None of the new test lines
    added a CompileError: the new tests do no narrowing in a test body, and `oldSkill` and `planError` are functions
    outside the tests.
  - Evals check 48754529280 (push) and 48754541237 (pull_request): 8/8 jobs each.
  - Names check 48754530269 (push) and 48754541345 (pull_request): 1/1 each.
  - Workspace mutation: not triggered (no workspace path changed).

## Stryker disable comments

None added.

## Lock slots

- acquired: tddux-27-08, "tddux evals Stryker names.ts and changed lines of run-set.ts, grade.ts, aggregate.ts,
  check-names.ts, part 1 of 1", 15 min, 10:23 local
- released: same slot, 10:24 local, unused (1.3 GB free at acquire)

Both events are in the session's lock-slots.log.

## Deviations from Plan

**1. [Rule 1 - Bug] Recorded case spelling per run set, not "recorded suite + case minus current suite"**
- **Found during:** Task 1 (real-tree leg)
- **Issue:** The plan's formula keeps current case names in a suite whose own name has no skill token. trigger-lift-23.1.1
  selects `advice-only` cases by their old names, so it would have been refused as an unknown case and the real-tree
  leg would list two failing run sets. Its unselected advice-only cells (chosen-advice, gap-advice-opus) would also
  have planned run folders under current names, which do not match what it recorded.
- **Fix:** A run set with an old name in any cell, suite or case list is a pre-rename run set. Each planned twin and
  case then takes `oldName` of its current name, and the suite takes its recorded name as written. For suites with a
  skill token this gives exactly the plan's formula. names.ts exports `oldName` beside `currentName`.
- **Files modified:** tools/evals/names.ts, tools/evals/run-set.ts
- **Verification:** real-tree leg lists only tpp-turns-22.1; the advice-only legs in run-set.test.ts.
- **Committed in:** e2e485ff, 4a23ca6f

**2. [Process] No local Stryker run before the first push**
- **Found during:** Task 3
- **Issue:** The plan asks for targeted local runs on run-set.ts and names.ts under the lock before the first push.
  The machine had 1.3 GB free at acquire, below the 4 GB floor.
- **Fix:** Released the slot unused, did a hand mutant pass (deviation 1's predicate rewrite came from it), and let
  CI's stock rows decide. They read 100 in the first round.

**3. [Rule 3 - Blocking] check-names header names names.ts without its full path**
- **Found during:** Task 1
- **Issue:** The acceptance grep expects `tools/evals/names\.ts` exactly once in check-names.ts (the `isOwnFile` path).
  A header that spelled the full path would make it 2.
- **Fix:** The header says "the alias table in names.ts beside this file".

**Total deviations:** 3 (1 Rule 1, 1 Rule 3, 1 process). **Impact:** one more export in names.ts; behaviour as the
plan's truths require, for every committed run set.

## Stated limits

- tpp-turns-22.1 cannot be planned: its suite no longer exists (pinned by the real-tree leg).
- Aggregate reads an old run set. Crosscheck needs the stage of the recorded cases tree. Run, rerun and resume of an
  old run set are not promised.
- Tag selections use today's tags, so a fresh aggregate need not reproduce the committed RESULTS.md (repro-22.1
  above). Aggregating writes RESULTS.md, so a person copies a recorded run set first (eval.ts header).
- A pre-rename run set that names only suites of no one skill, with no case list, has no old name to detect. It would
  plan advice-only cases under current names. No committed run set has this shape.

## Known Stubs

None.

## Threat Flags

None. No new network, auth or file-access surface; readRecordedGraders now fails loudly where it returned an empty
list (T-27-25).

## Self-Check: PASSED

- FOUND: tools/evals/names.ts and the ten modified files
- FOUND: e2e485ff, 31f04553, 4a23ca6f in HEAD history
