---
phase: 27-eval-harness-and-security-debt
plan: 05
subsystem: testing
tags: [refactor, evals, spawn, stryker, mutation-testing]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-04's green CI baseline (latest code commit e184af17); 27-01's Evals mutation rows guard (row i's seen must name a new root file)
provides:
  - tools/evals/spawn.ts, the process code both backends share (Command, scriptOrBinary, killTree, detachedFor, Spawned, spawnLogged)
  - tools/evals/spawn.test.ts, the spawn tests moved from run-set.test.ts
affects: [27-06, 27-07, 27-08, 27-09, 27-10, 27-11, 27-12]

actuals:
  tokens: 2800
  tasks: 3
  commits: 2
plan_head_before: ddf2b0d61f04933da633ea010ab1b3efec173e50
plan_head_after: 1bd314f3ac481bb7d317b20319d1cc6a2c5a994e

tech-stack:
  added: []
  patterns:
    - "A move in two commits: the code with a re-export so tests pass unchanged, then the tests and the re-export's removal"

key-files:
  created:
    - tools/evals/spawn.ts
    - tools/evals/spawn.test.ts
  modified:
    - tools/evals/run-set.ts
    - tools/evals/run-set.test.ts
    - tools/evals/plugin-eval.ts
    - tools/evals/slim.ts
    - tools/evals/eval.ts
    - tools/evals/package.json
    - .github/workflows/evals-mutation.yml

key-decisions:
  - "eval.ts imports type Command from spawn.ts in the move commit, so run-set.ts's interim re-export carries only the three names run-set.test.ts read (detachedFor, killTree, spawnLogged)"
  - "No local Stryker run: the code moved byte for byte from a file at 100 and the moved test titles are static; CI's stock rows were the check"

patterns-established:
  - "Process start, logging, timeout and tree kill live in spawn.ts; run-set.ts holds run-set logic only"

requirements-completed: [HRN-01]

coverage:
  - id: D1
    description: "spawn.ts holds Command, scriptOrBinary, RunSync, killTree, detachedFor, Spawned and spawnLogged, byte for byte with the three Stryker disable comments; the move commit edits no test file and every test passes unchanged"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "node --test run-set, plugin-eval, slim, eval, dry-run tests: 186/186 before and on ab778c39"
        status: pass
      - kind: other
        ref: "git show --stat --format= ab778c39 lists no *.test.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "Evals mutation row i names spawn.ts in seen; mutation-rows.test.ts fails before the workflow edit and passes after"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "tools/evals/mutation-rows.test.ts: before 14 pass 1 fail ('row i: seen lacks spawn.ts'); after 58/58 with identity.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "Spawn tests sit in spawn.test.ts, registered in the check script; the test count is kept (82 = 68 + 14)"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "node --test tools/evals/spawn.test.ts tools/evals/run-set.test.ts: 82/82"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every workflow run on 1bd314f3 succeeds; every Evals mutation row 100 with break 100, spawn.ts in row i"
    requirement: HRN-01
    verification:
      - kind: other
        ref: "Evals mutation 48730619654, Workspace mutation 48730619646, Evals check 48730619683 and 48730625031, Names check 48730619745 and 48730625004, all success"
        status: pass
    human_judgment: false

duration: 54min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 05: spawn.ts (HRN-01 group c) Summary

**The process code both backends share (start, file logging, timeout and process-tree kill) moved byte for byte
from run-set.ts into tools/evals/spawn.ts, with its three Stryker disable comments, and its tests moved into
spawn.test.ts. CI read 100 on every mutation row in the first round, spawn.ts in row i.**

## Performance

- **Duration:** about 54 min (06:35Z to 07:29Z; 07:35 to 08:29 local), about 45 min of it the CI round
- **Tasks:** 3
- **Files:** 2 created, 7 modified

## Accomplishments

- Q1: `spawn.ts` holds `Command`, `scriptOrBinary`, the `RunSync` type, `killTree`, `detachedFor`, `Spawned` and
  `spawnLogged` with the `node:child_process` and `node:fs` imports they need, under a two-line header comment.
  `defaultLockMinutes`, `runAll` and the rest stay in run-set.ts, which dropped `spawn`, `spawnSync`,
  `SpawnSyncOptions`, `closeSync` and `openSync` from its imports. run-set.ts went from 611 to 526 lines.
- plugin-eval.ts and slim.ts import `scriptOrBinary`, `spawnLogged` and `type Command` from `./spawn.ts`; eval.ts
  imports `type Command` from it.
- Row i of `.github/workflows/evals-mutation.yml` lists `:(exclude)tools/evals/spawn.ts` last in `seen`.
- spawn.test.ts holds the 10 spawn tests (14 with the detachedFor table's legs) with its own `mkdtempSync` root and
  `after` cleanup; run-set.test.ts keeps 68. Every leg keeps `process.execPath` or the never-created
  `no-such-program` path; no test starts `claude`. Test titles are static strings.
- `scripts.check` runs `spawn.test.ts` right after `run-set.test.ts`.

## Task Commits

1. **Task 1 (tracer): move the spawn code** - `ab778c39` refactor(evals): move process spawning out of run-set.ts into spawn.ts (no test file)
2. **Task 2: move the spawn tests** - `1bd314f3` test(evals): move the spawn tests beside spawn.ts
3. **Task 3: push and CI round** - no commit (no survivors)

## Verification

- Task 1: run-set, plugin-eval, slim, eval and dry-run tests 186/186 before the edit and on ab778c39.
  `mutation-rows.test.ts` before the workflow edit: 14 pass, 1 fail, `[ 'row i: seen lacks spawn.ts' ]`; after:
  with identity.test.ts 58/58. stryker-base, copies, check-names, is-main and guard-controls tests 106/106;
  `node tools/evals/check-names.ts` OK. tsc exit 0.
- Task 2: run-set.test.ts had 82 tests before; after, spawn.test.ts 14 and run-set.test.ts 68 (82 together, all
  pass). mutation-rows and stryker-base tests 16/16. tsc exit 0 (after dropping the now-unused `readdirSync`
  import in run-set.test.ts).
- Acceptance greps: `export function spawnLogged` in spawn.ts 1, in run-set.ts none (exit 1); `Stryker disable
  next-line` in spawn.ts 3; `tools/evals/spawn\.ts` in evals-mutation.yml 1; `git show --stat --format= ab778c39`
  lists six files and no `*.test.ts`; `spawnLogged|killTree|detachedFor|scriptOrBinary` in run-set.test.ts none
  (exit 1); `spawn\.test\.ts` in package.json 1; `from './spawn.ts'` in run-set.ts none (exit 1).
- Staged-diff allowlist scan before both commits: no email-shaped token other than the public contact.
- No workspace file and no tools/evals/is-main.ts changed and no workspace output could change, so the workspace
  checks and the baseline capture were not needed.

## Mutation

- No local Stryker run.
- CI round 1 on 1bd314f3 (all `success`):
  - Evals mutation 48730619654: src a, b, c, d, e, f, g, h, i and test-code t, each 100.00 with break 100. Row i's
    report line for spawn.ts: 100.00, 51 killed, 9 timeout, 0 survived, 0 no coverage, 14 errors.
  - Workspace mutation 48730619646: 15/15 rows success.
  - Evals check 48730619683 (push) and 48730625031 (pull_request): 8/8 jobs each.
  - Names check 48730619745 (push) and 48730625004 (pull_request): 1/1 each.

## Stryker disable comments

None added. The three existing ones moved with their lines into spawn.ts, unchanged:
- `BooleanLiteral` above `windowsHide: true` in `spawnLogged`
- `MuirProteusNodeListenerOnce` above `child.on('error', ...)`
- `MuirProteusNodeEventName` above `child.on('close', ...)`

## Lock slots

None used.

## Deviations from Plan

**1. [Rule 3 - Blocking] eval.ts imports `type Command` from spawn.ts**
- **Found during:** Task 1
- **Issue:** eval.ts also read `type Command` from run-set.ts, and the plan's files list did not name it; Task 2's
  removal of the re-export would have broken it.
- **Fix:** eval.ts imports `type Command` from `./spawn.ts` in the move commit, so the interim re-export carries
  only the names some importer still read from run-set.ts (`detachedFor`, `killTree`, `spawnLogged`), as the plan's
  parenthetical asks, instead of the six-name line it quotes.
- **Files modified:** tools/evals/eval.ts
- **Verification:** tsc exit 0; eval and dry-run tests unchanged and green.
- **Committed in:** ab778c39

**Total deviations:** 1 (Rule 3). **Impact:** one import line moved; behaviour unchanged.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-06. Process start, timeout and kill code lives in spawn.ts; run-set.ts no longer exports it.

## Self-Check: PASSED

- FOUND: tools/evals/spawn.ts, tools/evals/spawn.test.ts
- FOUND: ab778c39, 1bd314f3 in HEAD history
