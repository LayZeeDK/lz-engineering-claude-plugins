---
phase: 27-eval-harness-and-security-debt
plan: 11
subsystem: testing
tags: [evals, templates, symlinks, junctions, sec-02, stryker]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-10's green CI baseline (latest code commit b70379a1)
provides:
  - assertLinksInside(dir) in tools/evals/templates.ts, run by copyTemplate before cpSync
  - eight link legs in tools/evals/templates.test.ts, running on both Windows and ubuntu check cells
affects: [27-12, 27-13]

actuals:
  tokens: 9000
  tasks: 2
  commits: 1
plan_head_before: 0fe38176f862cc2e168675f415fbeee394f4c879
plan_head_after: f2c72bfe9471e2e333bf5bdfa9502d3d8df4856d

tech-stack:
  added: []
  patterns:
    - "A link containment check resolves both the link and the root with realpathSync.native and compares against the root plus path.sep"
    - "A link test creates its link through linkOrSkip, which skips the test with a reason only on EPERM and rethrows anything else"

key-files:
  created: []
  modified:
    - tools/evals/templates.ts
    - tools/evals/templates.test.ts

key-decisions:
  - "The walk is exported as assertLinksInside, because the link-to-root leg cannot go through copyTemplate (see Deviations)"
  - "A link that does not resolve, including a link loop (ELOOP), is refused as not resolving"
  - "The existing nested linked folder test links to a folder inside the template now; its outside target would be refused"

requirements-completed: [SEC-02]

coverage:
  - deliverable: "an outside, sibling-prefix, depth-two or dangling link stops the copy with its name and target, and nothing is copied"
    human_judgment: false
    verification:
      - kind: test
        ref: "tools/evals/templates.test.ts#copyTemplate refuses a link to a folder outside the template and copies nothing"
        status: pass
      - kind: test
        ref: "tools/evals/templates.test.ts#copyTemplate refuses a link that does not resolve and copies nothing"
        status: pass
  - deliverable: "inside links copy as real files; a link to the root and a link loop pass the walk"
    human_judgment: false
    verification:
      - kind: test
        ref: "tools/evals/templates.test.ts#copyTemplate copies a nested linked folder as real files"
        status: pass
      - kind: test
        ref: "tools/evals/templates.test.ts#the link walk accepts a link to the template folder itself and never enters a link, so a loop ends"
        status: pass
  - deliverable: "every workflow on f2c72bfe green, Evals mutation rows at 100"
    human_judgment: false
    verification:
      - kind: command
        ref: "gh run view 48790714427 -R tddux/tddux (Evals mutation, success, 10/10 jobs)"
        status: pass

duration: 35min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 11: template link refusal (SEC-02) Summary

**`copyTemplate` now walks the template by hand before `cpSync`, entering only real folders, and refuses any symbolic
link or junction whose `realpathSync.native` target is not the template root or below it (root plus `path.sep`), or
that does not resolve, naming the link and its target before anything is copied. Inside links copy as before. One CI
round, all green, rows f and t at 100.**

## Performance

- **Duration:** about 35 min (13:10Z to 13:45Z; 14:10 to 14:45 local)
- **Tasks:** 2
- **Files:** 2 modified

## Accomplishments

- `assertLinksInside(dir)` (exported) resolves the root once with `realpathSync.native`, then recurses with
  `readdirSync(..., { withFileTypes: true })`: an `isSymbolicLink()` entry is checked, an `isDirectory()` entry is
  entered, so a link is never entered and a link loop cannot hold the walk up. `copyTemplate` calls it after the
  marker and empty-folder checks, before `cpSync` (which keeps `dereference: true` and its filter comment).
- The doc comment above `copyTemplate` now says inside links are followed and an outside or dangling link is refused
  before anything is copied.
- D-05, the two new printed refusal lines (`link` is relative to the template in forward slashes, `target` is
  `readlinkSync`'s value, `dir` the template folder as passed):
  - `<link> links to <target>, outside the template <dir>; refusing to copy it`
  - `<link> links to <target>, which does not resolve; refusing to copy it`
- Local read check (not committed): a scratchpad script importing `assertLinksInside` walked all ten built templates
  under `D:/tmp/slim-claude-p/templates` (nine gilded-rose-ts variants and srvx) in 3.4 s; none was refused.

## Red and green runs

Red, with `assertLinksInside` exported as a no-op so the file loads
(`node --test --test-reporter=tap --test-name-pattern="link|linked" tools/evals/templates.test.ts`): tests 8, pass 2,
fail 6, skipped 0.

| Leg | Red | Green (local Windows) |
|-----|-----|-----------------------|
| copies a nested linked folder as real files (target moved inside) | ok | ok |
| refuses a link to a folder outside the template and copies nothing | not ok, Missing expected exception | ok |
| refuses a link to a file outside the template | not ok, Missing expected exception | ok |
| refuses a link that does not resolve and copies nothing | not ok, cpSync's own ENOENT instead of the refusal | ok |
| refuses a link to a sibling folder whose name starts with the template folder name | not ok, Missing expected exception | ok |
| refuses an outside link two real folders deep | not ok, Missing expected exception | ok |
| names an outside link by its real path, not through an inside link to its folder | not ok, Missing expected exception | ok |
| the link walk accepts a link to the template folder itself and never enters a link, so a loop ends | ok (the no-op accepts everything) | ok |

Green: `node --test tools/evals/templates.test.ts tools/evals/slim.test.ts` 113 tests, 0 fail, 0 skipped;
`eval.test.ts` and `dry-run.test.ts` 29 tests, 0 fail; `tsc -p tools/evals/tsconfig.json` exit 0.

Skips per system: 0 on this Windows box, 0 on `Check (windows-latest, Node.js 26)` (job 150002725232), 0 on
`Check (ubuntu-latest, Node.js 26)` (job 150002725368). All eight legs printed a pass line on both CI cells.

## Task Commits

1. **Task 1: refuse an outside link end to end** - `f2c72bfe` (fix)
2. **Task 2: push and close the CI round** - no commit; no survivor needed a leg

## CI (commit f2c72bfe)

| Run | Workflow | Conclusion |
|-----|----------|------------|
| 48790714427 | Evals mutation | success, 10/10 jobs |
| 48790714484 | Evals check | success, 8/8 jobs |
| 48790721190 | Evals check (pull_request) | success, 8/8 jobs |
| 48790714433 | Names check | success |
| 48790721251 | Names check | success |

Workspace mutation did not run (no workspace path changed).

Evals mutation, each with break 100 (killed / timeout / errors): src a 100.00 (306/11/277), b 100.00 (245/0/29),
c 100.00 (415/0/179), d 100.00 (228/2/154), e 100.00 (342/0/171), f 100.00 (577/0/187, templates.ts), g 100.00
(492/13/323), h 100.00 (703/0/328), i 100.00 (2312/10/664); test-code t 100.00 (1310 killed, 0 survived, 59 errors,
unchanged from b70379a1; templates.test.ts 171 killed, 7 errors).

## Disable comments

None.

## Local Stryker and lock slots

None. The orchestrator relayed that a peer session holds the shared heavy lock for an eval round and asked for CI
instead of a local Stryker slot; the CI round was the mutation check.

## Deviations from Plan

**1. [Rule 1 - Bug in the plan's expectation] The link-to-root leg runs against the walk, not the copy**
- **Found during:** Task 1, before writing the legs
- **Issue:** measured on this box (Node.js v26.13.0): a junction to the template root copied with `cpSync`
  (`dereference: true`, the filter) recurses into itself until `ELOOP: too many symbolic links encountered`. So "a
  link to the template root itself counts as inside and copies" cannot hold through `copyTemplate`; the copy throws.
  The walk does accept it as inside (no outside file is reachable through it).
- **Fix:** the walk is exported as `assertLinksInside`, and the root case is a leg on the walk (`assert.doesNotThrow`),
  combined with a link loop (`src/again -> src`) that proves the walk never enters a link. The copy of a template
  holding an ancestor link still fails loudly with ELOOP, as it did before this plan.
- **Files modified:** tools/evals/templates.ts, tools/evals/templates.test.ts
- **Commit:** f2c72bfe

**2. [Rule 1 - Existing test] The nested linked folder test links inside the template**
- **Found during:** Task 1
- **Issue:** `copyTemplate copies a nested linked folder as real files` linked `node_modules/linked` to a folder
  outside the template, which the new walk refuses.
- **Fix:** the target moved to `<template>/vendor/shared`; the leg still kills the missing-filter mutant (the copy
  must hold real files, not a link).
- **Files modified:** tools/evals/templates.test.ts
- **Commit:** f2c72bfe

**Total deviations:** 2. **Impact:** none on scope; plugins/ untouched.

## Verification

- Acceptance: `rg -c 'refusing to copy it' tools/evals/templates.ts` prints 2; `rg -c 'realpathSync\.native'
  tools/evals/templates.ts` prints 3; `rg -c 'links followed, so' tools/evals/templates.ts` exits 1.
- Allowlist scan of the staged diff: no email-shaped token other than the approved one; ASCII scan clean.

## Threat Flags

None. The change narrows what a copy can reach.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-12.

## Self-Check: PASSED

- tools/evals/templates.ts and tools/evals/templates.test.ts: FOUND
- f2c72bfe: FOUND in HEAD history
- Every workflow run on f2c72bfe concluded success
