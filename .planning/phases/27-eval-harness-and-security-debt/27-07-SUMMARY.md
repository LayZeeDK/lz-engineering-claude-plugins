---
phase: 27-eval-harness-and-security-debt
plan: 07
subsystem: testing
tags: [evals, json, narrowing, type-safety, stryker, mutation-testing]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-06's green CI baseline (latest code commit 7d22a8f5)
provides:
  - every JSON.parse in tools/evals test code assigned to unknown, typed unknown in a map callback, passed into requireRecord, or parsed only for its error text
  - shipped-contract reads manifest descriptions through requireRecord, isRecord and a typeof check
affects: [27-11]

actuals:
  tokens: 2000
  tasks: 2
  commits: 2
plan_head_before: c45d21518accc6843acf1f5edee6ead41f2d4b23
plan_head_after: de81384124d6f7fe7896336ab05571e0390f57ce

tech-stack:
  added: []
  patterns:
    - "In a test file mutated by the proteus test-code mutators, narrowing (assert.ok(Array.isArray(x)), assert.ok(isRecord(x))) does not go in the test body before code that relies on it: the AssertCall mutant throws right after the assertion, the rest of the body becomes unreachable, TypeScript drops the narrowing there, and the mutant comes out as a CompileError instead of Killed. Narrow inside a function that returns the narrowed value, or inside the one assertion that uses it"

key-files:
  created: []
  modified:
    - tools/evals/shipped-contract.test.ts
    - tools/evals/templates.test.ts
    - tools/evals/copies.test.ts
    - tools/evals/run-set.test.ts

key-decisions:
  - "The tddux marketplace entry is found in a small test-file function (tdduxEntry) that returns unknown, and requireRecord checks it, so no narrowing assertion sits in the test body"
  - "The description check is one assertion, typeof === 'string' && includes('tddux-coach'), whose message names the file"
  - "Negative controls were restored with the Edit tool, not git checkout, because the rewrites were not committed yet; the tools/evals diff hash matched before and after the controls"

patterns-established:
  - "Read a test-code mutation report for CompileError on rewritten lines, not just the score: a compile error is left out of the score, so 100 can hide an assertion that is no longer proven"

requirements-completed: [HRN-04]

coverage:
  - id: D1
    description: "No tools/evals test reads a property of a JSON.parse result or gives it a declared type"
    requirement: HRN-04
    verification:
      - kind: other
        ref: "rg parse-form gate exits 1 (no line outside the allowed forms); rg 'plugin: { name: string }' in shipped-contract.test.ts exits 1"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each rewritten assertion fails on a wrong value"
    requirement: HRN-04
    verification:
      - kind: unit
        ref: "five negative controls, listed under Negative controls"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every workflow run on de813841 succeeds; every Evals mutation row 100 with break 100; the new assertions are Killed, not CompileError"
    requirement: HRN-04
    verification:
      - kind: other
        ref: "Evals mutation 48749907862, Evals check 48749907796 and 48749918708, Names check 48749907785 and 48749918802, all success"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 07: Narrow parsed JSON in test code (HRN-04) Summary

**Every `JSON.parse` in the tools/evals tests now goes through a runtime check or into an `unknown` const. The manifest
contract test fails with a message that names the file when the tddux entry or its description is missing. CI read
100 on every row in both rounds; round 2 fixed five test-code mutants that had become compile errors.**

## Performance

- **Duration:** about 20 min (08:45Z to 09:05Z; 09:45 to 10:05 local), two CI rounds
- **Tasks:** 2
- **Files:** 4 modified, 0 created

## Accomplishments

- shipped-contract.test.ts: plugin.json and marketplace.json parse through `requireRecord(JSON.parse(...), '<file>')`.
  `tdduxEntry` finds the entry with `Array.isArray` and `isRecord(item) && item['name'] === 'tddux'`, and
  `requireRecord(..., '<marketplace> tddux plugin')` checks the result. Each description is checked by one assertion,
  `typeof description === 'string' && description.includes('tddux-coach')`, with the file named in the message. The
  declared parameter type `(plugin: { name: string })` is gone.
- templates.test.ts: the kept package.json `scripts` read and the marker `recipe` read go through `requireRecord`;
  the two whole-value `deepEqual` sites take `const npmManifest: unknown` and `const kata: unknown`.
- copies.test.ts: the manifest map callback assigns `const json: unknown` and returns a `Manifest`.
- run-set.test.ts: the two result.json comparisons take `const written: unknown` and `const kept: unknown`.
- The already-compliant sites stay as they were (eval, slim, identity, dry-run, check-skills).
- No printed output changed (D-05); no test starts a paid session (D-04); no file under plugins/ changed.

## Task Commits

1. **Task 1 (tracer): narrow every parsed JSON value** - `02eeecc2` test(evals): narrow parsed JSON in test code instead of trusting its shape
2. **Task 2: CI round** - `de813841` test(evals): keep manifest narrowing out of the coach test body (turns five CompileError mutants into kills)

## Negative controls

Each one edited one expected value with the Edit tool, ran the file, and restored the edit.

| File | Change | Failure seen |
|------|--------|--------------|
| shipped-contract.test.ts (on 02eeecc2's form) | `includes('tddux-coach')` -> `'tddux-coaches'` | `plugins/tddux/.claude-plugin/plugin.json description does not name tddux-coach` |
| shipped-contract.test.ts (on de813841's form) | same change | `plugins/tddux/.claude-plugin/plugin.json description is not a string naming tddux-coach` |
| shipped-contract.test.ts (on de813841's form) | entry name `'tddux'` -> `'tddux-x'` | `.claude-plugin/marketplace.json tddux plugin is not a JSON object` |
| templates.test.ts | kept scripts expected `{ ...scripts, lint: 'oxlint src' }` | deepEqual diff `+ lint: 'oxlint .'` / `- lint: 'oxlint src'` |
| copies.test.ts | expected findings `['tools/evals engines.node matches no other tree']` | deepEqual diff `+ []` / `- [ 'tools/evals engines.node ...' ]` |
| run-set.test.ts | expected `{ ...result, turns: 2 }` | deepEqual diff `+ turns: 1` / `- turns: 2` |

## Verification

- Task 1: shipped-contract, templates, copies and run-set tests 171/171; tsc exit 0. Parse-form gate exits 1 (prints
  no line); `plugin: { name: string }` gate exits 1.
- Task 2 fix: shipped-contract tests 18/18; tsc exit 0; parse-form gate exits 1.
- Staged-diff allowlist scan before both commits: no email-shaped token other than the public contact; no non-ASCII
  byte.
- No workspace file and no tools/evals/is-main.ts changed and no workspace output could change, so the workspace
  checks and the baseline capture were not needed.

## Mutation

- CI round 1 on 02eeecc2 (all `success`): Evals mutation 48748749082 every row 100.00; Evals check 48748749156 and
  48748758813 8/8; Names check 48748749219 and 48748758780 1/1. The test-code t report showed the problem the score
  hides: shipped-contract.test.ts lines 49, 50, 57, 61 and 69 were `CompileError`, not `Killed` (Killed 1254, was
  1256 on 7d22a8f5). The AssertCall mutant adds `throw` after the assertion. The rest of the test body becomes
  unreachable, TypeScript drops the `Array.isArray`/`isRecord`/`typeof` narrowing there, and the checker rejects the
  mutant. Lines 49 and 50 (the README counts) had been killed before.
- Local targeted run (light, no lock: a temporary untracked config limited to shipped-contract.test.ts as both the
  mutate and test file, concurrency 2, deleted afterwards along with its reports): 9/9 Killed, no CompileError.
- CI round 2 on de813841 (all `success`):
  - Evals mutation 48749907862: every row 100.00 with break 100. a (292 killed, 11 timeout), b (245), c (411, 4
    timeout, 1 runtime error), d (228, 2), e (342), f (552), g (492, 13), h (696), i (2232, 10), test-code t 100.00
    (1256 killed, 59 compile errors; shipped-contract's 9 mutants all Killed).
  - Evals check 48749907796 (push) and 48749918708 (pull_request): 8/8 jobs each.
  - Names check 48749907785 (push) and 48749918802 (pull_request): 1/1 each.
  - Workspace mutation: not triggered (no workspace path changed).

## Stryker disable comments

None added.

## Lock slots

None used. The one local Stryker run was a light run over a single fast spec.

## Deviations from Plan

**1. [Rule 1 - Bug] Narrowing assertions in the test body made five test-code mutants compile errors**
- **Found during:** Task 2 (CI round 1)
- **Issue:** The plan's shape (`check Array.isArray`, find, then check the description) put narrowing `assert.ok`
  calls in the test body. Row t still read 100, but five mutants, two of them killed before, came out as
  CompileError.
- **Fix:** `tdduxEntry` returns the entry as `unknown` for `requireRecord`; the description type check and the
  substring check are one assertion. The plan's checks are all kept; they now fail through `requireRecord` and the
  one assertion.
- **Files modified:** tools/evals/shipped-contract.test.ts
- **Verification:** local targeted run 9/9 Killed; CI round 2 row t 1256 Killed, shipped-contract all Killed.
- **Committed in:** de813841

**2. [Process] Negative controls restored with Edit, not `git checkout -- <file>`**
- **Found during:** Task 1
- **Issue:** The plan runs the controls before committing and restores with `git checkout`, which would have thrown
  away the uncommitted rewrites.
- **Fix:** Each control edit was reverted with the Edit tool; `git diff -- tools/evals | sha256sum` matched before and
  after.

**Total deviations:** 2 (1 Rule 1, 1 process). **Impact:** one test function added; behaviour as planned.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: the four modified test files; commits 02eeecc2 and de813841 are ancestors of HEAD.
