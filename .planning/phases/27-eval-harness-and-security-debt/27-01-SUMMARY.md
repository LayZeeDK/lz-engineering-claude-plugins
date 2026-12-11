---
phase: 27-eval-harness-and-security-debt
plan: 01
subsystem: testing
tags: [stryker, mutation-testing, github-actions, node-test, guard]

requires:
  - phase: 26-refactor-workspace-port
    provides: Evals mutation rows a-i and t at 100; the workspace guard's inShard rule to copy
provides:
  - tools/evals/mutation-rows.test.ts, the guard that keeps each Evals mutation row's mutate and seen lists in step with stryker.config.ts
  - check script that runs the guard (and so Stryker runs it too)
affects: [27-02, 27-03, 27-04, 27-05, 27-06, 27-07, 27-08, 27-09, 27-10, 27-11, 27-12]

actuals:
  tokens: 2200
  tasks: 2
  commits: 1
plan_head_before: 09d1d8e9b36a8eb7ce39b409a0c5fefa3820e69e
plan_head_after: b149ecba167185185cddf7f06f6ee5d766d1ce16

tech-stack:
  added: []
  patterns:
    - "Workflow matrix rows read as text: split on `- ` items, read bare, single-quoted and double-quoted values; a double-quoted value drops `\\` + newline + indent, as YAML does"

key-files:
  created:
    - tools/evals/mutation-rows.test.ts
  modified:
    - tools/evals/package.json

key-decisions:
  - "The guard's row reader handles row i's block style itself instead of converting row i to flow style, so no workflow file changes in this plan"
  - "A seen entry that is not a `:(exclude)tools/evals/<file>` pathspec is kept raw, so it shows up as a seen file the row does not mutate"
  - "The local test-code Stryker run used a temporary untracked config that names only mutation-rows.test.ts as its test file; the run was light (6 s), so no lock was taken"

patterns-established:
  - "Real-tree leg plus a row-count assertion: a reader that drops rows cannot pass by finding nothing"

requirements-completed: [HRN-01]

coverage:
  - id: D1
    description: "A test fails when Evals mutation src rows stop partitioning the files stryker.config.ts mutates, when a src row's seen differs from its mutate selection, or when the test-code row has a seen list; it reports nothing on the real tree"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "tools/evals/mutation-rows.test.ts (15 tests)"
        status: pass
      - kind: other
        ref: "Evals check run 48705133128 on b149ecba"
        status: pass
    human_judgment: false
  - id: D2
    description: "The guard's test-code mutants are killed (Evals mutation row t at 100, break 100)"
    requirement: HRN-01
    verification:
      - kind: other
        ref: "Evals mutation run 48705133148 on b149ecba, all ten rows 100.00"
        status: pass
    human_judgment: false

duration: 65min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 01: Evals mutation rows guard Summary

**`mutation-rows.test.ts` reads `stryker.config.ts` and `evals-mutation.yml` as text (block row i included) and fails on any file in no src row or in two, any row mutating a file outside the config, any `seen` that differs from the row's selection, and any non-empty test-code `seen`.**

## Performance

- **Duration:** about 65 min (most of it the CI round)
- **Start sha:** 09d1d8e9b36a8eb7ce39b409a0c5fefa3820e69e
- **Tasks:** 2 (Task 2 needed no code change)
- **Files:** 1 created, 1 modified

## Accomplishments

- `rowFindings(strykerConfig, workflow, files)` with the readers it needs, inside the test file: `configPatterns`
  (the `mutate:` line's single-quoted patterns), `matrixRows` (flow and block rows), `selects` (the `inShard` rule
  with `node:path` `matchesGlob`).
- Real-tree legs: ten rows `src a`..`src i`, `test-code t` read; `rowFindings` over the real `.ts` files of
  `tools/evals` is `[]`.
- Fixture legs: a full parse of a good workflow (two flow src rows, a block row with continued double-quoted
  `mutate` and `seen`, a test-code row); eight broken-workflow rows and two broken-config rows in `muirTestEach`
  tables; a new root file landing in the catch-all row and needing its `seen`.
- `scripts.check` names `mutation-rows.test.ts` after `stryker-base.test.ts`, and reads
  `guard-controls.test.ts && node check-cases.ts` again.

## Task Commits

1. **Task 1: guard the Evals mutation rows** - `b149ecba` (test)
2. **Task 2: kill test-code mutants, close the CI round** - no commit (local run and CI both 100 with no test change)

## TDD

RED: the 15 legs were written against stub `configPatterns`/`matrixRows`/`rowFindings` bodies returning `[]`;
13 of 15 failed (the two "no finding" legs passed, as expected). GREEN: all 15 pass after the bodies were written.

## Controls (recorded before committing)

1. Row a's `seen` changed to `:(exclude)tools/evals/stage.ts` in `.github/workflows/evals-mutation.yml`: the real-tree
   leg failed with `[ 'row a: seen lacks run-set.ts', 'row a: seen names stage.ts, which the row does not mutate' ]`.
   Restored with `git checkout -- .github/workflows/evals-mutation.yml`; `git status --short .github` printed nothing.
2. Empty `tools/evals/zz-probe.ts` created: the real-tree leg failed with `[ 'row i: seen lacks zz-probe.ts' ]`
   (1 failing test). Probe deleted; rerun 0 failing.

## Verification

- `node --test tools/evals/mutation-rows.test.ts`: 15 pass, 0 fail.
- `node --test tools/evals/stryker-base.test.ts tools/evals/identity.test.ts tools/evals/copies.test.ts`: 87 pass, 0 fail.
- `tsc -p tools/evals/tsconfig.json`: exit 0.
- `testFiles.includes("mutation-rows.test.ts")` from `stryker.base.ts`: `true`.
- `rg -c 'mutation-rows\.test\.ts' tools/evals/package.json`: 1; `rg -c 'guard-controls\.test\.ts && node check-cases' tools/evals/package.json`: 1.
- `git diff --stat 09d1d8e9..HEAD -- .github .claude plugins`: empty.
- `rg -n 'Stryker disable' tools/evals/mutation-rows.test.ts`: no hit (no disable comments).

## Mutation

- Local, targeted (test-code mutators, only `mutation-rows.test.ts` as test file and mutate target, concurrency 4):
  11 mutants, 11 killed, score 100.00, 6 s, exit 0. Light run, so no lock slot was used. The temporary config and
  its report were deleted afterwards.
- CI on b149ecba (all `success`):
  - Names check 48705133129: 1/1 jobs.
  - Evals check 48705133128: 8/8 jobs (six check cells, two workspace jobs).
  - Evals mutation 48705133148: src a, b, c, d, e, f, g, h, i and test-code t, each 100.00 (break 100).
  - Workspace mutation 48705133161: 15/15 rows, each 100.00 (tddux-red-workspace builders, evasions, gate, grading,
    references, rest, routing, shared, test-code all; tddux-refactor-workspace catalog, e2e, links, rest, shared,
    test-code all).

## Stryker disable comments

None.

## Lock slots

None (the one local run was light).

## Deviations from Plan

**1. [Rule 3 - Blocking] Local test-code run through a temporary config instead of `stryker.test-code.config.ts --mutate`**
- **Found during:** Task 2
- **Issue:** the stock test-code config runs every check test file in its dry run, which spawns processes and would
  be a heavy, locked run for one 175-line file.
- **Fix:** an untracked `tools/evals/stryker.scratch-27-01.config.ts` (same base, same mutators, `testFiles` and
  `mutate` both `mutation-rows.test.ts`), deleted after the run. CI's stock row t is the done-check and read 100.
- **Files modified:** none committed.

**Total deviations:** 1 (Rule 3). **Impact:** none on committed files; the done-check is CI.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-02. Any later plan that adds or moves a root `.ts` file in `tools/evals` must update the matching row's
`seen` (row i for a new file) or this guard fails the check.

## Self-Check: PASSED

- FOUND: tools/evals/mutation-rows.test.ts
- FOUND: b149ecba in HEAD history
