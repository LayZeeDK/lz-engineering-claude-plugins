---
phase: 27-eval-harness-and-security-debt
plan: 09
subsystem: testing
tags: [evals, port-cases, drift, trigger-suites, stryker, mutation-testing]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-08's green CI baseline (latest code commit 4a23ca6f)
provides:
  - portedTriggerCases in tools/evals/port-cases.ts, the trigger cases the command line writes (triggerCases, then the coach flips by query, then the boundary cases)
  - const tables boundaryCases (tddux-red 37-41, tddux-refactor 31-34) and coachFlips (tddux-refactor 06, 07, 09)
  - an in-process drift test comparing the generated four suites with evals/tddux byte for byte
affects: [27-10, 27-11, 27-12, 27-13]

actuals:
  tokens: 3540
  tasks: 3
  commits: 2
plan_head_before: 242d6cde45b38f3f63d302cc62ccc26c277cac30
plan_head_after: 1c7c74868891648ac7b5b83d60547fe9c0e10d90

tech-stack:
  added: []
  patterns:
    - "A generated tree is checked against its committed copy by a test that writes it into a temp folder and reports the first file only one side holds, else the first differing line, through one unconditional assert.equal(difference, '')"

key-files:
  created: []
  modified:
    - tools/evals/port-cases.ts
    - tools/evals/port-cases.test.ts

key-decisions:
  - "The boundary and flip data live as const tables in port-cases.ts, not in the workspace JSON sets, which stay read-only records"
  - "triggerCases keeps its behaviour and fixture tests; its fire-grader list moved into fireGraders, which the boundary fire cases reuse"
  - "The drift comparison returns a string and the test asserts it is empty, so no assertion sits in a branch that never runs (row t would score it NoCoverage)"

patterns-established:
  - "writeAsCommandLine in port-cases.test.ts writes one suite as the command line does; the command line test and the drift legs both use it"

requirements-completed: [HRN-06]

coverage:
  - deliverable: "port-cases.ts regenerates the four committed suites byte for byte"
    human_judgment: false
    verification:
      - kind: test
        ref: "tools/evals/port-cases.test.ts#the generator writes the committed %s suite byte for byte"
        status: pass
  - deliverable: "a flip whose query is missing throws naming it"
    human_judgment: false
    verification:
      - kind: test
        ref: "tools/evals/port-cases.test.ts#a coach flip whose query the sets no longer hold throws naming the query"
        status: pass
  - deliverable: "Evals mutation rows i and t at 100 on the last commit"
    human_judgment: false
    verification:
      - kind: command
        ref: "gh run view 48760389031 -R tddux/tddux (Evals mutation, success, 10/10 jobs)"
        status: pass

duration: 38min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 09: port-cases as the source of the trigger suites (HRN-06) Summary

**port-cases.ts again writes the four committed suites. The tddux-red and tddux-refactor boundary cases and the three
tddux-refactor coach flips are const tables in the generator, a new `portedTriggerCases` applies them, and a drift
test writes each suite into a temp folder and compares it with evals/tddux byte for byte. The first CI round read
100 on every Evals mutation row.**

## Performance

- **Duration:** about 38 min (10:01Z to 10:39Z; 11:01 to 11:39 local), about 32 min of it the CI round
- **Tasks:** 3
- **Files:** 2 modified

## Accomplishments

- `boundaryCases` holds each boundary query with `fire` true or false, in the committed order: tddux-red 37-41 and
  tddux-refactor 31-34. Case 41's body comes from a6e35ad9, the other eight from 3a88e3fe.
- `coachFlips` holds the tddux-refactor queries of cases 06, 07 and 09 (flipped in 4e9b39dc).
- `portedTriggerCases(repo, skill)` returns `triggerCases`, flips the matching cases (tag `fire` becomes `quiet`, the
  `skill-fired` grader becomes `quiet`, siblings kept, `coach-fired` added), then appends the boundary cases as
  `trigger-<skill>-NN` with tags `[trigger, <skill>, fire|quiet, boundary]`. A fire boundary case grades skill-fired,
  both siblings quiet and coach-quiet; a quiet one grades coach-fired and quiet. A flip query not among the cases
  throws `the <skill> sets have no query "<query>" to flip`.
- The command line calls `portedTriggerCases`. The header now says the generator writes the committed suites and a
  test compares its output with them byte for byte; the warning about losing hand edits is gone.
- Tests: four drift legs, a leg for the comparison itself (CRLF-only line difference, identical folders, a file on
  either side only), the missing-flip throw on a records copy, a counts table for `portedTriggerCases`
  (red 41/20 fire, tpp 28/14, refactor 34/15, baseline picks equal to `triggerCases`'), and the command line test
  now builds its expected tree with `writeAsCommandLine` and pins the two changed count lines. `realSets` still pins
  `triggerCases` at 36/30.

## Red run (Task 1, before the table existed)

`node --test --test-name-pattern 'byte for byte' tools/evals/port-cases.test.ts` against the old generator:

```
x the generator writes the committed trigger-tddux-red suite byte for byte
    actual: 'trigger-tddux-red-37/graders/coach-quiet.md is only in the committed suite'
ok the generator writes the committed trigger-tddux-tpp suite byte for byte
x the generator writes the committed trigger-tddux-refactor suite byte for byte
    actual: 'trigger-tddux-refactor-06/graders/coach-fired.md is only in the committed suite'
ok the generator writes the committed routing suite byte for byte
pass 2, fail 2
```

The red state was not committed; Task 2 turned it green in the same commit.

## Command line counts (D-05)

From the records-fixture run in the command line test:

```
trigger-tddux-red: 41 cases        (36 before)
trigger-tddux-tpp: 28 cases
trigger-tddux-refactor: 34 cases   (30 before)
routing: 10 cases
```

## Task Commits

1. **Tasks 1 and 2: drift test, tables and combined function** - `1c7c7486` (feat)
2. **Task 3: CI round** - no commit; first round green

`1b52661a` (docs(27): plan 27-13) sits between the ledger base and the code commit; it is the orchestrator's, not
this plan's, and is counted in `commits: 2` because that number is measured from the ledger.

## CI (commit 1c7c7486)

| Run | Workflow | Conclusion |
|-----|----------|------------|
| 48760389031 | Evals mutation | success, 10/10 jobs |
| 48760389001 | Evals check | success, 8/8 jobs |
| 48760400650 | Evals check | success, 8/8 jobs |
| 48760389057 | Names check | success |
| 48760400642 | Names check | success |

Workspace mutation did not run (no workspace file changed).

Evals mutation scores, each with break 100: src a 100.00, b 100.00, c 100.00, d 100.00, e 100.00, f 100.00,
g 100.00, h 100.00, i 100.00 (port-cases.ts 354 killed, 0 survived, 110 compile errors), test-code t 100.00
(port-cases.test.ts 63 killed, 0 compile errors; row total 59 compile errors, unchanged from 4a23ca6f).

## Disable comments

None.

## Local Stryker and lock slots

None. No local Stryker run; the CI round was the mutation check, so no lock was taken.

## Deviations from Plan

**1. [Prediction only] The refactor red leg named a flip file, not a case-31 file**
- **Found during:** Task 1
- **Issue:** the plan expected the trigger-tddux-refactor leg to name a case-31 file first. The comparison reports the
  first differing path in sorted order, and `trigger-tddux-refactor-06/graders/coach-fired.md` sorts before every
  case-31 file.
- **Fix:** none needed; the leg failed for the expected reason (drift in the hand-edited cases). Recorded above.

**2. [Rule 2 - Test of the check] Added a leg for the comparison function**
- **Found during:** Task 2
- **Issue:** the drift legs only pass after Task 2, so nothing showed that a byte difference is reported with its
  file and line.
- **Fix:** a leg compares two small folders: a CRLF-only difference on line 2, identical folders, and a file on each
  side only.
- **Files modified:** tools/evals/port-cases.test.ts
- **Commit:** 1c7c7486

**Total deviations:** 2 (1 prediction mismatch, 1 added test). **Impact:** none on scope; evals/tddux untouched.

## Verification

- `node --test tools/evals/port-cases.test.ts`: 40 tests, 0 fail.
- `node tools/evals/node_modules/typescript/bin/tsc -p tools/evals/tsconfig.json`: exit 0.
- `git status --porcelain -- evals/tddux`: empty.
- Acceptance greps: the `join(import.meta.dirname, '..', '..', 'evals', 'tddux'` count is 1; `deletes that work` in
  port-cases.ts exits 1; `'boundary'` count is 1.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-10.

## Self-Check: PASSED

- tools/evals/port-cases.ts, tools/evals/port-cases.test.ts: FOUND
- 1c7c7486: FOUND in HEAD history
- Every workflow run on 1c7c7486 concluded success
