---
phase: 27-eval-harness-and-security-debt
plan: 04
subsystem: testing
tags: [refactor, evals, stryker, mutation-testing, runs-root-guard]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-03's green CI baseline (latest code commit 22c73896); 27-01's Evals mutation rows guard (no root file added or moved here, so no row's seen list changed)
provides:
  - templates.ts assertBelowRuns(slimRoot, cwd, verb), the one runs-root guard; copyTemplate calls it with 'fill', slim.ts freshCwd with 'delete'
affects: [27-06, 27-11]

actuals:
  tokens: 1250
  tasks: 2
  commits: 3
plan_head_before: 8ffbcbddbe1f76fd779c4e3d947e3760ab52cbdc
plan_head_after: e184af17b308945cbc6301398f2e5624b7de091b

tech-stack:
  added: []
  patterns:
    - "Test titles never hold a per-process temporary path: the node:test Stryker runner matches covering tests by title, so a random path in a title turns every mutant of that test into a survivor"

key-files:
  created: []
  modified:
    - tools/evals/templates.ts
    - tools/evals/templates.test.ts
    - tools/evals/slim.ts

key-decisions:
  - "The guard lives in templates.ts (slim.ts already imports from it); slim.ts no longer imports forwardSlashes"
  - "No local Stryker run: the guard's mutants are few and each is pinned by an exact-message or pass leg; CI's stock rows were the check"

patterns-established:
  - "assertBelowRuns from templates.ts is the only runs-root check; plans 06 and 11 edit freshCwd and copyTemplate around it"

requirements-completed: [HRN-01]

coverage:
  - id: D1
    description: "One exported assertBelowRuns in templates.ts; freshCwd and copyTemplate call it; both refusal messages byte-identical; the move commit edits no test file"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "node --test tools/evals/templates.test.ts tools/evals/slim.test.ts: 92/92 before and on 8f876c08, test files unchanged"
        status: pass
      - kind: other
        ref: "git show --stat --format= 8f876c08 lists tools/evals/slim.ts and tools/evals/templates.ts only"
        status: pass
    human_judgment: false
  - id: D2
    description: "The guard's own legs: below the runs root passes for each verb (forward and backslash spelling); outside, backslash outside and the runs-x sibling throw the exact message for each verb"
    requirement: HRN-01
    verification:
      - kind: unit
        ref: "tools/evals/templates.test.ts#assertBelowRuns lets %s go ahead / refuses to %s: 10 legs pass"
        status: pass
    human_judgment: false
  - id: D3
    description: "Evals mutation rows a-i and t at 100 (break 100) and every workflow run green on e184af17"
    requirement: HRN-01
    verification:
      - kind: other
        ref: "Evals mutation 48728456292, Evals check 48728456247 and 48728462929, Names check 48728456340 and 48728462787, all success"
        status: pass
    human_judgment: false

duration: 45min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 04: One runs-root guard (HRN-01 group d) Summary

**`assertBelowRuns(slimRoot, cwd, verb)` in templates.ts is now the only check that a folder lies below
`<slim root>/runs/`; `freshCwd` (slim.ts) calls it with `'delete'` and `copyTemplate` with `'fill'`, both refusal
lines unchanged. Ten table legs pin it, and CI read 100 on every mutation row in the second round.**

## Performance

- **Duration:** about 45 min (about 05:50Z to 06:33Z; 06:50 to 07:33 local), most of it two CI rounds
- **Tasks:** 2
- **Files:** 3 modified, 0 created

## Accomplishments

- Q7: `export function assertBelowRuns(slimRoot: string, cwd: string, verb: 'delete' | 'fill'): void` holds the check
  that was written twice: the forward-slash runs root with its trailing slash and `startsWith` on the forward-slash
  cwd, throwing `${cwd} is not below ${runsRoot}; refusing to ${verb} it`. A one-line comment says why it exists.
  `copyTemplate` calls it with `'fill'`; `freshCwd` imports it and calls it with `'delete'`, and slim.ts drops its
  now unused `forwardSlashes` import.
- Seam legs (`muirTestEach`, 10 tests): `<slim root>/runs/a` and `<slim root>\runs\a` pass for each verb;
  `<slim root>/elsewhere/a`, `<slim root>/runs-x/a` and `<slim root>\elsewhere\a` throw the exact message for each
  verb. The backslash legs keep the slim root forward-slashed and backslash only the tail, so they hold on Linux too
  (a leading backslashed root would be a relative path there).

## Task Commits

1. **Task 1 (tracer): one runs-root guard**
   - `8f876c08` refactor(evals): one runs-root guard for slim and templates (move; slim.ts and templates.ts only; no test file)
   - `12624492` test(evals): pin the runs-root guard (seam; templates.test.ts only)
2. **Task 2: push and CI round**
   - `e184af17` test(evals): keep the runs-root guard's test titles stable (kills the three test-code survivors of round 1)

## Verification

- Before the edit: templates.test.ts and slim.test.ts 92/92. On 8f876c08: 92/92 (the copyTemplate `is not below`
  legs and slim.test.ts's `refusing to delete it` exact-message leg unchanged). templates.test.ts 42/42 after
  12624492 and after e184af17. tsc exit 0 after each commit.
- Acceptance greps: `is not below ${runsRoot}` outside test files 1; `export function assertBelowRuns` 1;
  `assertBelowRuns` in slim.ts 2; `git show --stat --format= 8f876c08` lists no `*.test.ts`.
- Staged-diff allowlist scan before each of the three commits: no email-shaped token other than the public contact.
- No workspace file and no tools/evals/is-main.ts changed, so the workspace checks and the baseline capture were not
  needed.

## Mutation

- No local Stryker run (no lock slot used).
- CI round 1 on 12624492: Evals mutation 48724787438 failure, 9/10 rows success (src a-i at 100); test-code t failed
  with three survivors in templates.test.ts: `403:5` and `410:5` MuirProteusNodeTestAssertCall, `410:19`
  MuirProteusNodeTestAssertValidator. Evals check 48724786612 and 48724793023 and Names check 48724786705 and
  48724793352 success. Cause: the test titles held the `mkdtemp` slim root, which differs in every process, so the
  runner could not match a mutant's covering test by title (the log showed each leg `covered`, yet the mutants
  survived). Fixed in e184af17 by titles that name only the part below `<slim root>`.
- CI round 2 on e184af17 (all `success`):
  - Evals mutation 48728456292: every row 100.00 with break 100: src a, b, c, d, e, f, g, h, i and test-code t.
  - Evals check 48728456247 (push) and 48728462929 (pull_request): 8/8 jobs each.
  - Names check 48728456340 (push) and 48728462787 (pull_request): 1/1 each.
  - Workspace mutation: not triggered (no workspace path changed).

## Stryker disable comments

None added.

## Lock slots

None used.

## Deviations from Plan

**1. [Rule 1 - Bug] Stable test titles for the guard legs**
- **Found during:** Task 2 (CI round 1)
- **Issue:** The first seam legs put the full cwd, holding a fresh temporary folder, into each title, so the
  test-code row reported the legs' assertion mutants as survivors.
- **Fix:** Titles carry only the tail below `<slim root>`; the cwd is built inside the test. A one-line comment
  says why.
- **Files modified:** tools/evals/templates.test.ts
- **Verification:** CI round 2, test-code t 100.00.
- **Committed in:** e184af17

**Total deviations:** 1 (Rule 1). **Impact:** test code only; behaviour unchanged.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-05. Plans 06 (HRN-02) and 11 (SEC-02) edit `freshCwd` and `copyTemplate`; the runs-root check belongs
in `assertBelowRuns` only.

## Self-Check: PASSED

- FOUND: 8f876c08, 12624492, e184af17 in HEAD history
- FOUND: tools/evals/templates.ts contains `export function assertBelowRuns`; tools/evals/slim.ts calls it
