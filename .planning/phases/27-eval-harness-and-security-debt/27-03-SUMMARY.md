---
phase: 27-eval-harness-and-security-debt
plan: 03
subsystem: testing
tags: [refactor, evals, stryker, mutation-testing, backend-table]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-02's shared utilities (errorMessage, isStubBinary in lockMode); 27-01's Evals mutation rows guard (no root file added or moved here, so no row's seen list changed)
provides:
  - cases.ts listSuites(repo), the one walk over the evals roots' suite folders, used by check-cases and check-skills
  - eval.ts backends table (satisfies Record<Backend, BackendEntry>) with backendOrder and runByBackend
affects: [27-04, 27-05, 27-06, 27-07, 27-08, 27-09, 27-10, 27-11, 27-12]

actuals:
  tokens: 4600
  tasks: 3
  commits: 3
plan_head_before: d11c1341d6342e1f9d4fee44cbed57f50bc640d2
plan_head_after: 22c73896c48fb101e985259616d0203ac432ea15

tech-stack:
  added: []
  patterns:
    - "Per-backend choices live in one `backends` table keyed by Backend; a new backend is one entry plus its place in backendOrder"
    - "runByBackend walks backendOrder with reduce over promises, one runAll per backend, and stops before the next backend after a usage limit"

key-files:
  created: []
  modified:
    - tools/evals/cases.ts
    - tools/evals/cases.test.ts
    - tools/evals/check-cases.ts
    - tools/evals/check-skills.ts
    - tools/evals/eval.ts

key-decisions:
  - "The backend entry also carries a `label` ('plugin eval', 'slim claude -p') so the heavy-lock task line is built from the table; the line stays byte-identical"
  - "The resume path runs through the same runByBackend walk as startRuns, with a pick that gives null for a backend whose resume is null; this avoids an unreachable fallback branch (and its equivalent mutant) that a per-run lookup would need"
  - "New iteration uses array methods (flatMap/filter/map in listSuites, reduce in runByBackend); the existing for...of loops in readSuites and readLineGraders were kept, not converted"
  - "The local Stryker run used a temporary untracked config narrowed to the changed eval.ts lines and the two test files that drive eval.ts; heavy (spawning tests), so it ran under the shared-machine lock"

patterns-established:
  - "listSuites from cases.ts is the only walk over evals/tddux* suite folders"

requirements-completed: [HRN-01]

coverage:
  - id: D1
    description: "listSuites in cases.ts walks the evals roots once; check-cases readSuites and check-skills readLineGraders iterate it; problem lines unchanged"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "node --test cases, check-cases, check-skills tests: 187/187 before and after b209088e, test files unchanged"
        status: pass
      - kind: unit
        ref: "tools/evals/cases.test.ts#listSuites gives the suite folders of each evals root that exists, the plain root first, names sorted"
        status: pass
      - kind: other
        ref: "node tools/evals/check-cases.ts (OK - 23 suites, 186 cases) and node tools/evals/check-skills.ts (OK - 4 skills)"
        status: pass
    human_judgment: false
  - id: D2
    description: "One backends table in eval.ts holds each backend's label, command, start, resume (null for plugin-eval) and worker sharing; lockMode, startRuns, the resume refusal, the died-run hint and the resume path read it; printed text and exit codes unchanged"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "node --test eval and dry-run tests: 29/29 before and after 22c73896, test files unchanged"
        status: pass
      - kind: other
        ref: "local Stryker on the changed eval.ts lines: 79 mutants, 51 killed, 28 compile errors, 0 survived"
        status: pass
    human_judgment: false
  - id: D3
    description: "Evals mutation rows a-i and t at 100 (break 100) and every workflow run green on 22c73896"
    requirement: HRN-01
    verification:
      - kind: other
        ref: "Evals mutation 48719806647, Evals check 48719806535 and 48719810764, Names check 48719806650 and 48719810761, all success"
        status: pass
    human_judgment: false

duration: 51min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 03: listSuites and the backend table (HRN-01 group b) Summary

**One `listSuites(repo)` in cases.ts gives both checkers their suite folders, and one `backends` table in eval.ts,
checked with `satisfies Record<Backend, BackendEntry>`, holds each backend's command, start, resume and worker
sharing. Behaviour and printed output are unchanged; CI read 100 on every mutation row in the first round.**

## Performance

- **Duration:** about 51 min (04:57Z to 05:48Z), about 25 min of it the CI round and 9 min the local Stryker slot
- **Tasks:** 3
- **Files:** 5 modified, 0 created

## Accomplishments

- Q4: `export function listSuites(repo: string): string[]` in cases.ts gives `<root>/<name>` for every folder holding
  a suite.json under each existing root of `evalsRoots(repo)`, roots in that order and names sorted within a root.
  The sort carries the same reasoned `MethodExpression` disable as check-skills' `children()`. `readSuites`
  (check-cases.ts) and `readLineGraders` (check-skills.ts) iterate `listSuites(repo)` and keep their own `readSuite`
  call, try/catch and problem lines. check-skills keeps its `kinds.length === 0` shortcut and `children()` for case
  folders; check-cases keeps `subfolders` for case folders. Neither imports `evalsRoots` any more.
- Q2: eval.ts has `backends` (`label`, `command`, `start`, `resume`, `sharesWorkers` per backend) and
  `backendOrder: readonly Backend[] = ['plugin-eval', 'slim']`, so the start order does not come from object key
  order. `runByBackend(runs, pick)` runs each backend's group in that order with the start and worker count `pick`
  gives, skips a backend `pick` gives null for, and starts no later backend after a usage-limit stop.
  - `lockMode` takes each run's command from the table.
  - `startRuns` builds the task line from the table (`<n> <label> runs, <pace>` joined by `, then `) and runs
    `runByBackend` with `entry.start` and `concurrency` or 1 by `sharesWorkers`.
  - The resume refusal filters runs whose entry's `resume` is null; the died-run hint tests the same.
  - The resume path runs `runByBackend` with a pick that gives the entry's `resume` (null skips the backend).
- `isSlim` is left in eval.ts at 5 places (was 10), all about slim-only inputs:
  - the `isSlim` definition itself;
  - `stageRuns`: the staged-case check applies to plugin-eval cases only (slim cases are not staged as plugin-eval cases);
  - `lockMode`'s stub-run branch: `heavy` is a slim-suite flag;
  - `readCaseInputs`: only slim runs are graded by the harness, so only their graders and scaffold are read up front;
  - template targets: `target` is a slim-suite field.

## Task Commits

1. **Task 1 (tracer): listSuites**
   - `b209088e` refactor(evals): one listSuites for both checkers (move; cases.ts, check-cases.ts, check-skills.ts; no test file)
   - `d25020e0` test(evals): pin listSuites (seam; cases.test.ts only)
2. **Task 2: the backend table**
   - `22c73896` refactor(evals): one table of per-backend commands and starts (move; eval.ts only; no test file)
3. **Task 3: push and CI round.** No commit: no survivors locally or in CI.

## Verification

- Task 1: cases, check-cases, check-skills tests 187 pass before the edit and 187 on b209088e; cases.test.ts 18 pass
  after d25020e0. `node tools/evals/check-cases.ts`: `check-cases: OK - 23 suites, 186 cases, 115 grader definitions,
  115 fixtures`; `node tools/evals/check-skills.ts`: `check-skills: OK - 4 skills, 9 example lines, 6 grader
  definitions`. tsc exit 0.
- Task 2: eval and dry-run tests 29 pass before and 29 on 22c73896 (the task line, the died-run hint, the resume
  refusal and the resume task line are pinned there). tsc exit 0.
- Acceptance greps: `export function listSuites` 1; `listSuites(repo)` 1 in check-cases.ts and 1 in check-skills.ts;
  `satisfies Record<Backend` 1; `isSlim` 5; `git show --stat` of b209088e and 22c73896 lists no `*.test.ts`;
  `rg -n 'Stryker disable' tools/evals -g '*.ts' | rg -v ': \S'` prints nothing.
- Staged-diff allowlist scan before each of the three commits: no email-shaped token other than the public contact.
- No workspace file and no tools/evals/is-main.ts changed, so the workspace checks and the baseline capture were not
  needed.

## Mutation

- Local, targeted, heavy (eval.test.ts spawns processes per test), under the lock: a temporary untracked config with
  the stock base and mutators, mutating `eval.ts:93-136, 183, 215, 239-256, 382-387, 420-424` (the changed lines)
  with test files eval.test.ts and dry-run.test.ts, concurrency 4. Result: 79 mutants, 51 killed, 28 compile errors,
  0 survived, 0 no coverage, about 7 min. The config and its report were deleted afterwards.
- CI on 22c73896 (all `success`):
  - Evals mutation 48719806647: every row scored 100.00 with break 100: src a, b, c, d, e, f, g, h, i and test-code t.
  - Evals check 48719806535 (push) and 48719810764 (pull_request): 8/8 jobs each.
  - Names check 48719806650 (push) and 48719810761 (pull_request): 1/1 each.
  - Workspace mutation: not triggered (no workspace path changed).

## Stryker disable comments

One added, with the line it guards: `// Stryker disable next-line MethodExpression: on Linux Node.js lists a folder
through libuv's scandir, which sorts the names (folders made out of name order still came back sorted in CI), and NTFS
lists them in name order, so the sort changes nothing a test can see` above `readdirSync(root).sort()` in
`listSuites` (cases.ts). It is the same reason, word for word, as the existing disable on check-skills' `children()`.

## Lock slots

- tddux-27-03, "tddux evals Stryker eval.ts changed lines (eval.test, dry-run.test), part 1 of 1", 15 min booked,
  acquired 05:10Z, released 05:19Z (06:10 to 06:19 local), logged in the session's lock-slots.log. A background guard
  watched the slot and exited once it was released.

## Deviations from Plan

**1. [Rule 3 - Blocking] Local run through a temporary config instead of `stryker.config.ts --mutate eval.ts`**
- **Found during:** Task 2
- **Issue:** The stock config's dry run runs every check test file, several of which spawn processes, for a change
  to a few dozen lines of one file.
- **Fix:** An untracked `tools/evals/stryker.scratch-27-03.config.ts` (same base and mutators, `mutate` narrowed to
  the changed eval.ts lines, `testFiles` narrowed to eval.test.ts and dry-run.test.ts), deleted after the run. CI's
  stock rows stay the done-check, and they read 100. Same approach as 27-02.
- **Files modified:** none committed.

**2. [Rule 2 - Completeness] A `label` field in the backend entry**
- **Found during:** Task 2
- **Issue:** The plan lists command, start, resume and worker sharing; with only those, the task line would still
  name the two backends in hard-coded text, so a new backend would need a second edit there.
- **Fix:** Each entry names how the task line calls its runs; the line is built from the table and stays
  byte-identical (pinned by eval.test.ts).
- **Files modified:** tools/evals/eval.ts (in 22c73896).

**Total deviations:** 2 (one Rule 3, one Rule 2). **Impact:** none on behaviour; printed output unchanged.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-04. Code that needs the suite folders should call `listSuites` from cases.ts; per-backend behaviour in
eval.ts belongs in the `backends` table.

## Self-Check: PASSED

- FOUND: b209088e, d25020e0, 22c73896 in HEAD history
- FOUND: tools/evals/cases.ts contains `export function listSuites`; tools/evals/eval.ts contains `satisfies Record<Backend`
