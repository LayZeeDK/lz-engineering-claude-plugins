---
phase: 27-eval-harness-and-security-debt
plan: 02
subsystem: testing
tags: [refactor, evals, stryker, mutation-testing, shared-utilities]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-01's Evals mutation rows guard (no root file added or moved here, so no row's seen list changed)
provides:
  - guards.ts errorMessage(error unknown) string, the one Error-message formatter of the harness
  - check-names listing through stage.ts gitIn; eval.ts lockMode through aggregate.ts isStubBinary; stubs.ts entry under is-main.ts isMain
  - no forEach in the harness sources
affects: [27-03, 27-04, 27-05, 27-06, 27-07, 27-08, 27-09, 27-10, 27-11, 27-12]

actuals:
  tokens: 5400
  tasks: 3
  commits: 6
plan_head_before: a03ae686894213b117b7ed7ff784a0c88eaf7ca3
plan_head_after: 0f37d2aa97b4af4ad75906117d0f7aa68f3eef38

tech-stack:
  added: []
  patterns:
    - "Line loops read the index through `for (const [index, line] of lines.entries())`; a skip inside is `continue`"

key-files:
  created: []
  modified:
    - tools/evals/guards.ts
    - tools/evals/guards.test.ts
    - tools/evals/cases.ts
    - tools/evals/check-cases.ts
    - tools/evals/check-skills.ts
    - tools/evals/check-names.ts
    - tools/evals/eval.ts
    - tools/evals/grade.ts
    - tools/evals/port-cases.ts
    - tools/evals/run-set.ts
    - tools/evals/slim.ts
    - tools/evals/stubs.ts
    - tools/evals/templates.ts

key-decisions:
  - "One move commit per item for Task 2 (gitIn, isStubBinary, isMain, for...of), each with no test file"
  - "The local targeted Stryker run used a temporary untracked config over guards.ts and the rewritten loops in cases.ts and check-skills.ts with their three fast test files; light (about 1 min), so no lock was taken"

patterns-established:
  - "errorMessage from guards.ts is the only way a harness module turns a caught value into text"

requirements-completed: [HRN-01]

coverage:
  - id: D1
    description: "One errorMessage in guards.ts replaces the twelve inline Error-message ternaries and the two private message functions; thrown and printed text unchanged"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "node --test of guards, cases, run-set, grade, templates, check-cases, check-skills, slim tests: 401/401 before and after be3042c0"
        status: pass
      - kind: unit
        ref: "tools/evals/guards.test.ts#errorMessage gives an Error its message and anything else thrown its String form"
        status: pass
    human_judgment: false
  - id: D2
    description: "check-names lists through gitIn with its refusal line unchanged; lockMode uses isStubBinary; stubs.ts runs under isMain; no forEach left"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "node --test of check-names, eval, dry-run, stubs, is-main, run-set, port-cases, check-skills, check-cases, cases tests: 378/378 before and after the four move commits"
        status: pass
      - kind: other
        ref: "node tools/evals/check-names.ts -> check-names: OK (3171 files)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Evals mutation rows a-i and t at 100 (break 100) and every workflow run green on 0f37d2aa"
    requirement: HRN-01
    verification:
      - kind: other
        ref: "Evals mutation 48713982489, Evals check 48713982514 and 48713990083, Names check 48713982496 and 48713990055, all success"
        status: pass
    human_judgment: false

duration: 41min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 02: Shared utilities (HRN-01 group a) Summary

**`errorMessage` in guards.ts now formats every caught value in the harness. check-names lists its files through
`gitIn`, `lockMode` asks `isStubBinary`, stubs.ts runs its entry under `isMain`, and the six `forEach` callbacks are
`for...of` loops. Behaviour is the same apart from two stated edge cases.**

**Update (orchestrator, 2026-12-11):** the `for...of` commit 0f37d2aa was reverted in d11c1341. Lars's standing rule
(2026-10-27) prefers the Array methods over loops outside performance-critical code, so review item Q10 is declined
and the six `forEach` calls stay. The rest of this summary describes the plan as executed before the revert.

## Performance

- **Duration:** about 41 min (04:17Z to 04:58Z), roughly 25 min of it the CI round
- **Tasks:** 3
- **Files:** 13 modified, 0 created

## Accomplishments

- Q3: `export function errorMessage(error: unknown): string` in guards.ts, used by `readJson` and by cases.ts
  (`listCases`), check-cases.ts (5 calls), check-skills.ts (1 call), grade.ts (`readGrader` regex compile,
  `crosscheckRunSet`), run-set.ts (`inFile`, `runAll`), slim.ts (settle and scaffold paths), templates.ts (both cleanup
  lines). The private `message` functions of check-cases.ts and check-skills.ts are deleted.
- Q5: `listed` in check-names.ts calls `gitIn(repo, ['ls-files', '-z', '--cached', '--others', '--exclude-standard'])`.
  Its own `spawnSync` and the two Stryker disables on it are gone (gitIn has the same buffer limit and window flag,
  each with its own reasoned disable). The refusal `git ls-files failed in ${repo}: ${result.stderr}` is unchanged.
- Q6: `lockMode` in eval.ts counts a run as paid when `!isStubBinary(command.prefix[0] ?? command.file)`. The
  `basename` import is gone.
- Q9: stubs.ts imports `isMain` and runs `if (isMain(import.meta.main, import.meta.filename)) { ... }`. Its own version
  check and that check's comment are deleted; `Stryker disable all` / `Stryker restore all` stay.
- Q10: `setAside` (run-set.ts), the baseline picks of `triggerCases` (port-cases.ts), the two line loops in
  check-skills.ts, the line loop in check-cases.ts and the one in `readCaseYaml` (cases.ts) are now `for...of` loops.
  The line loops read their index through `.entries()`, and `readCaseYaml`'s blank-line `return` is now `continue`.

## Stated behaviour changes (D-05)

1. **isStubBinary widening:** `isStubBinary` turns backslashes into forward slashes before it takes the basename. On
   Linux, a backend path spelled with backslashes that ends in `stubs.ts` now counts as a stub run, so `lockMode`
   books no paid slot for it. This is the rule aggregate already applies to results. A real `claude` path still
   counts as paid.
2. **stubs.ts version error:** on a Node.js below 22.18.0 the error now reads
   `<full path of stubs.ts> needs Node.js >= 22.18.0 (import.meta.main)` instead of `stubs.ts needs Node.js >= 22.18.0
   (import.meta.main)`. It prints only under a Node.js that the engines field refuses.

## Task Commits

1. **Task 1 (tracer): one errorMessage**
   - `be3042c0` refactor(evals): one errorMessage for every harness module (move; 8 source files, no test file)
   - `f98184de` test(evals): pin errorMessage (seam; guards.test.ts only)
2. **Task 2: reuse and for...of** (move commits, no test file in any of them)
   - `badcc6a8` refactor(evals): list check-names files through gitIn (check-names.ts)
   - `b740ad7d` refactor(evals): detect stub runs with isStubBinary (eval.ts)
   - `13df2e7c` refactor(evals): run the stubs entry under isMain (stubs.ts)
   - `0f37d2aa` refactor(evals): for...of in place of forEach (cases, check-cases, check-skills, port-cases, run-set)
3. **Task 3: local mutation read and CI round.** No commit: no survivors locally or in CI.

## Verification

- Task 1 tests (guards, cases, run-set, grade, templates, check-cases, check-skills, slim): 401 pass before the edit,
  401 pass on be3042c0, test files unchanged. guards.test.ts: 5 pass after f98184de.
- Task 2 tests (check-names, eval, dry-run, stubs, is-main, run-set, port-cases, check-skills, check-cases, cases):
  378 pass before, 378 pass after, test files unchanged.
- `node tools/evals/check-names.ts`: `check-names: OK (3171 files)`, exit 0.
- `tsc -p tools/evals/tsconfig.json`: exit 0 after each task.
- Acceptance greps: inline ternary count 1 (the errorMessage body); `export function errorMessage` 1; `function
  message` in check-cases/check-skills: exit 1; `spawnSync` in check-names.ts: exit 1; `git ls-files failed in` 1;
  `isStubBinary` in eval.ts 2; `from './is-main.ts'` in stubs.ts 1; `.forEach(` in harness sources: exit 1;
  `rg -n 'Stryker disable' tools/evals -g '*.ts' | rg -v ': \S'`: nothing.
- `git show --stat` of be3042c0, badcc6a8, b740ad7d, 13df2e7c, 0f37d2aa: no `*.test.ts` file.
- Staged-diff allowlist scan before each of the six commits: no email-shaped token other than the public contact.

## Mutation

- Local, targeted, light, no lock: a temporary untracked config with the same base and mutators, mutating
  `guards.ts`, `cases.ts:115-135`, `check-skills.ts:360-364` and `check-skills.ts:459-480`, with test files guards,
  cases and check-skills. Result: 195 mutants, 139 killed, 56 compile errors, 0 survived, 0 no coverage, about 1 min.
  The config and its report were deleted afterwards.
- CI on 0f37d2aa (all `success`):
  - Evals mutation 48713982489: every row scored 100.00 with break 100: src a, b, c, d, e, f, g, h, i and test-code t.
  - Evals check 48713982514 (push) and 48713990083 (pull_request): 8/8 jobs each.
  - Names check 48713982496 (push) and 48713990055 (pull_request): 1/1 each.
  - Workspace mutation: not triggered (no workspace path changed).

## Stryker disable comments

None added. Two removed together with the `spawnSync` call they sat on in check-names.ts (MuirProteusJsNumericLiteral
on the buffer limit, BooleanLiteral on `windowsHide`); gitIn in stage.ts carries the same two disables with reasons.

## Lock slots

None. The one local run was light.

## Deviations from Plan

**1. [Rule 3 - Blocking] Local run through a temporary config instead of `stryker.config.ts --mutate <file>`**
- **Found during:** Task 3
- **Issue:** The stock config's dry run runs every check test file, and several of them spawn processes. For a few
  touched functions that would be a heavy run needing the lock.
- **Fix:** I used an untracked `tools/evals/stryker.scratch-27-02.config.ts` (same base and mutators, narrowed
  `mutate` and `testFiles`) and deleted it after the run. CI's stock rows remain the done-check, and they read 100.
- **Files modified:** none committed.

**Total deviations:** 1 (Rule 3). **Impact:** none on committed files.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-03. New harness code should take caught-value text from `errorMessage` in guards.ts.

## Self-Check: PASSED

- FOUND: be3042c0, f98184de, badcc6a8, b740ad7d, 13df2e7c, 0f37d2aa in HEAD history
- FOUND: tools/evals/guards.ts contains `export function errorMessage`
