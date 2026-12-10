---
phase: 26-refactor-workspace-port
plan: 04
subsystem: refactor-workspace-checkers
status: complete
tags: [refactor, typescript, checkers, catalog-walk]
requires: [26-03]
provides:
  - "tools/lib/catalog-walk.ts: the one catalog walk (isDir, markdownFiles, leafFiles, readLeaves, readmeRowsBySlug + plainLink/anchoredLink/relativeOrAnchoredLink, headingAnchors, cached anchorsOf, slugFor, githubSlug, collectH1Lines, referencesDir, catalogFolders)"
  - "refactor layout guard: 'tools' in splitCheckers (every non-test .ts directly in tools/ under 500 lines)"
affects: [26-05]
tech-stack:
  added: []
  patterns:
    - "readLeaves returns h1Count; each checker builds its own one-heading row right after the call, so line order stays fixed"
    - "README link forms are named regex exports passed to readmeRowsBySlug, not per-checker copies"
key-files:
  created: []
  modified:
    - .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-catalog.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-gof.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-kerievsky.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-smells.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-functional.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-crossrefs.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-principles.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.ts
    - .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.ts
    - .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts
decisions:
  - "leafFiles walks subfolders for every catalog (markdownFiles), so check-smells, check-crossrefs and the OO-leaf walk in check-functional, which listed one folder level, now walk like the rest; no catalog folder has a subfolder, so output is byte-identical"
  - "readLeaves returns { name, file, base, text, h1Count } without the `tag` field the plan context listed: no checker reads a tag"
  - "anchorsOf caches per path for the life of the process (was per checker run); checker tests use a fresh mkdtemp copy per run, so no test sees a stale entry"
  - "check-functional came to 356 lines after the walk moved out, so no functional-idioms.ts split and no workspace-mutation.yml change"
metrics:
  duration: "~10 min"
  completed: 2026-12-10
  tasks: 3
  files: 14
estimate:
  tokens: 80000
actuals:
  tokens: 15700
  tasks: 3
  commits: 6
plan_head_before: 7787d9234caa054e73334f9c2b5260293eac631d
plan_head_after: 5be9c51b04303de6703485c404fbfb151bc7ec49
---

# Phase 26 Plan 04: Shared catalog walk Summary

The ten refactor checkers that read the catalog or walk Markdown now get it from `tools/lib/catalog-walk.ts`: one
file walk, one leaf reader that returns the H1 count, one README row reader with three named link patterns, one
heading-anchor function with a process-wide cache. No local copy is left, and every checker prints byte-identical
output (`capture: 40 same, 0 differ` after each commit).

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 (tracer) | Walk API + check-catalog end to end | 4701d959 | lib/catalog-walk.ts, lib/catalog-walk.test.ts, check-catalog.ts |
| 2 | check-gof + check-extra-patterns | cfa958c2 | check-gof.ts, check-extra-patterns.ts |
| 2 | check-kerievsky + check-smells | 503368d4 | check-kerievsky.ts, check-smells.ts |
| 2 | check-functional | f9f380fa | check-functional.ts |
| 2 | check-crossrefs + check-principles | 69f75b79 | check-crossrefs.ts, check-principles.ts |
| 3 | markdown walk for hygiene/verify-scaffold; 'tools' in splitCheckers | 5be9c51b | check-hygiene.ts, verify-scaffold.ts, verify-scaffold.test.ts, workspace-layout.test.ts |

## What changed

- `catalog-walk.ts` gained `slugFor`, `referencesDir`, `catalogFolders`, `isDir`, `markdownFiles`, `leafFiles`
  (`skipWalkthrough` option), `readLeaves`, `plainLink`, `anchoredLink`, `relativeOrAnchoredLink`,
  `readmeRowsBySlug`, `headingAnchors` and `anchorsOf`, beside the existing `collectH1Lines` and `githubSlug`.
- Each checker's variant became a parameter: kerievsky passes `skipWalkthrough: true` and `relativeOrAnchoredLink`;
  functional passes `anchoredLink` and reads its OO leaves with `leafFiles(dir, { skipWalkthrough: true })`; smells
  keeps its own `smell leaf ...` row label; gof, catalog and extra-patterns pass `plainLink`.
- 22 fixture tests in `catalog-walk.test.ts` (12 new legs): README skip in any case, walkthrough skip on and off,
  readdirSync order kept, subfolders walked, `h1Count` 0/1/2 with no console output, each link pattern against all
  four link forms, README rows per slug with CRLF, GitHub anchors for punctuation and repeats, `anchorsOf` answering
  after its file is deleted.
- Line counts after the plan (non-test `.ts` directly in `tools/`): largest is check-functional at 356; all under 500.
  14 files changed, 427 insertions, 652 deletions.

## Verification

- `node .planning/phases/26-refactor-workspace-port/baseline/capture.ts --check .../baseline/before`:
  `capture: 40 same, 0 differ` after every commit.
- Task 1 tests: 35 pass, 0 fail. Task 2 tests (walk + seven checkers): 102 pass, 0 fail. Task 3 tests (layout,
  hygiene, verify-scaffold): 62 pass, 0 fail.
- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0 (after Task 1 and after Task 3).
  `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, run after the refactor check, not at once.
- Acceptance: the export count in catalog-walk.ts is 11; check-catalog defines no walk function (rg exit 1); 8
  `check-*.ts` files import `lib/catalog-walk.ts`; `rg -c "^  'tools',$"` on workspace-layout.test.ts prints 1.
- Duplicate-walk gate: exit 1 with the corrected glob (see Deviations); the same search without the lib exclusion
  exits 0 and finds `tools/lib/catalog-walk.ts`, so the pattern does match.
- Commit author and committer of all six commits: larsbrinknielsen@gmail.com; the allowlist scan of each staged diff
  printed nothing.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] verify-scaffold test stages the walk module**
- **Found during:** Task 3
- **Issue:** `verify-scaffold.test.ts` copies `verify-scaffold.ts` alone into a scratch repository and runs it; once
  the script imported `./lib/catalog-walk.ts`, 34 tests failed with a missing module.
- **Fix:** `stageScript` also copies `lib/catalog-walk.ts` beside the copied script.
- **Files modified:** .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.test.ts
- **Commit:** 5be9c51b

**2. [Rule 3 - Blocking] Duplicate-walk gate glob**
- **Found during:** Task 3
- **Issue:** The plan's gate `rg -c ... .claude/skills/tddux-refactor-workspace/tools -g '!lib/**' -g '!*.test.ts'`
  exits 0 on this machine because `!lib/**` does not exclude `tools/lib/catalog-walk.ts`, the module that is meant
  to define these functions. As written it would fail forever.
- **Fix:** Ran the gate with `-g '!**/lib/**'`; it exits 1. A control run without the lib exclusion exits 0 and
  lists only `tools/lib/catalog-walk.ts`, so the zero is not a broken search.
- **Files modified:** none (verify command only)

### Plan-context items not built

- `tag` in the `readLeaves` result: no checker reads it, so it was left out.
- `tools/lib/functional-idioms.ts` and the workspace-mutation.yml change: conditional on check-functional being 500
  lines or more; it is 356.

## Threat Flags

None. T-26-11 (a walk change hiding leaves from every checker) is covered by byte-identical captures after each
switch and the fixture legs for skip rules, order and H1 counts.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.ts
- FOUND: .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.test.ts
- FOUND commits: 4701d959, cfa958c2, 503368d4, f9f380fa, 69f75b79, 5be9c51b (all ancestors of HEAD)
