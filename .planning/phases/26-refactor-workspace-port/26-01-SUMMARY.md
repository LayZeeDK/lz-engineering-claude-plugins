---
phase: 26-refactor-workspace-port
plan: 01
subsystem: testing
tags: [node-test, stryker, typescript, eval-workspace, github-actions]

requires:
  - phase: 25-red-workspace-port-and-routing-gate
    provides: the capture tool shape, the red layout guard and tools/lib/report.ts
provides:
  - before-port captures of the refactor workspace (40 compared outputs, 26 run-e2e dry runs among them)
  - one isMain in tools/evals/is-main.ts, imported by both workspaces, tools/evals and both capture tools
  - verify-scaffold.ts with an isMain entry and in-process tests
  - folder-pattern mutate scope and a refactor src rest row in CI
  - a refactor layout guard sharing one compared region with the red guard
  - tools/lib/catalog-walk.ts (collectH1Lines, githubSlug) and a copy of the red report library
affects: [26-02, 26-03, 26-04, 26-05, phase-27 HRN-01]

actuals:
  tokens: 175962
  tasks: 3
  commits: 4
plan_head_before: 8ec24bc25b8fc0ca291337efb16c42f0854edbfe
plan_head_after: 0478d229af8fd53935c1cf59e8c3542ad21d6769

tech-stack:
  added: []
  patterns:
    - "shared layout rules region compared across workspaces by copies.test.ts"
    - "temp-copy tests copy tools/evals/is-main.ts plus a {\"type\":\"module\"} package.json into the temp repository"
    - "every run-e2e capture runs with CLAUDE_BIN at a never-created path and fails on spawn error or ENOENT"

key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/baseline/capture.ts
    - .planning/phases/26-refactor-workspace-port/baseline/capture.test.ts
    - .planning/phases/26-refactor-workspace-port/baseline/before/ (40 captures + record/)
    - tools/evals/is-main.ts
    - tools/evals/is-main.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.ts
    - .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/report.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/report.test.ts
  modified:
    - tools/evals/guards.ts
    - tools/evals/copies.test.ts
    - tools/evals/guard-controls.test.ts
    - .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-red-workspace/tools/check-variants.test.ts
    - .claude/skills/tddux-refactor-workspace/stryker.config.ts
    - .github/workflows/evals-mutation.yml
    - .github/workflows/workspace-mutation.yml

key-decisions:
  - "capture.ts gives every compared run its own mkdtemp scratch folder (CLAUDE_BIN stub path, and the scratch suite for code_review) and normalizes scratch before repo before home"
  - "srcShards matches the parsed workspace name exactly, so a workspace whose name extends another's is not picked up"
  - "isSource stays outside the shared layout region (per workspace); the region references it by name"

patterns-established:
  - "Shared layout region: both workspace layout guards keep their common rules between `// shared layout rules: begin` and `// shared layout rules: end`"

requirements-completed: [PORT-01, PORT-02, PORT-09]

coverage:
  - id: D1
    description: "Before-port captures committed before the first rename and reproducible"
    requirement: PORT-01
    verification:
      - kind: other
        ref: "node .planning/phases/26-refactor-workspace-port/baseline/capture.ts --check .planning/phases/26-refactor-workspace-port/baseline/before -> capture: 40 same, 0 differ"
        status: pass
      - kind: unit
        ref: ".planning/phases/26-refactor-workspace-port/baseline/capture.test.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "One isMain in tools/evals/is-main.ts imported everywhere by relative path"
    requirement: PORT-09
    verification:
      - kind: unit
        ref: "node --test tools/evals/is-main.test.ts tools/evals/guards.test.ts tools/evals/copies.test.ts tools/evals/guard-controls.test.ts"
        status: pass
      - kind: unit
        ref: "node --test the seven importer test files (368 pass, 0 fail)"
        status: pass
    human_judgment: false
  - id: D3
    description: "verify-scaffold.ts, the refactor layout guard, folder mutate scope and the refactor src rest row"
    requirement: PORT-02
    verification:
      - kind: unit
        ref: "npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check"
        status: pass
      - kind: unit
        ref: "npm.cmd --prefix .claude/skills/tddux-red-workspace run check"
        status: pass
    human_judgment: false
  - id: D4
    description: "catalog-walk.ts replaces heading-scan.mjs and github-slug.mjs; report.ts copied and guarded"
    requirement: PORT-01
    verification:
      - kind: unit
        ref: ".claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.test.ts"
        status: pass
      - kind: other
        ref: "node .claude/skills/tddux-refactor-workspace/tools/check-no-new-js.ts -> check-no-new-js: 0 new, 0 stale"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-10
status: complete
---

# Phase 26 Plan 01: Refactor baseline, shared isMain, verify-scaffold port and catalog-walk Summary

**Before-port captures of 40 refactor outputs (26 run-e2e dry runs with a never-created CLAUDE_BIN), one isMain in tools/evals/is-main.ts, verify-scaffold.ts under a new refactor layout guard sharing its rules with the red guard, and tools/lib/catalog-walk.ts plus a copy of the red report library**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-10T01:54:26Z
- **Completed:** 2026-12-10T02:14:30Z
- **Tasks:** 3
- **Files modified:** 102 (59 of them the new captures and their tool)

## Accomplishments

- `baseline/capture.ts --write/--check` over the refactor workspace: 14 checker outputs and 26 run-e2e `--dry-run`
  runs, each with `CLAUDE_BIN=<scratch>/claude-capture-stub` (never created), `E2E_*` removed, `MATTPOCOCK_DIR`
  pinned, and the code_review run on a scratch suite and git repo with pinned git identity and dates.
- isMain lives once, in `tools/evals/is-main.ts` with three tests; both workspace copies and their copies.test.ts
  groups are gone; Evals mutation row i names it in `seen`; Workspace mutation runs on a change to it.
- `verify-scaffold.ts` with an isMain entry and exported `parseFrontmatter` and `scanNonAscii`; refactor mutate scope
  is folder patterns; refactor src `rest` row in CI; refactor `tools/workspace-layout.test.ts` in the check chain.
- `tools/lib/catalog-walk.ts` holds `collectH1Lines` and `githubSlug`; the refactor workspace has 12 tracked `.mjs`
  files left, matching 12 grandfather lines.

## Task Commits

1. **Task 1 step 1: before-port capture** - `86025f7b` (test)
2. **Task 1 step 2: isMain move** - `9ec8b439` (refactor)
3. **Task 2: verify-scaffold port, layout guard, rest row** - `7ad1017c` (refactor)
4. **Task 3: catalog-walk and report copy** - `0478d229` (refactor)

The baseline commit `86025f7b` precedes the first rename (`9ec8b439`).

## Controls

- Determinism control: `--check before` right after `--write` printed `capture: 40 same, 0 differ`, exit 0.
- Negative control: `before/` copied to the session scratchpad, line 4 of the copied `nx-placement.txt` edited with the
  Edit tool; `--check <copy>` printed `DIFFERS nx-placement at line 4: ...` and `capture: 39 same, 1 differ`, exit 1.
- Every capture read: no email-shaped token other than the approved gmail, no path under the home folder, no
  `spawn error` or `ENOENT` (`rg -l` exits 1); 26 files hold `<scratch>/claude-capture-stub`.
- Layout guard scratch control (Task 2): with refactor `tools/check-no-new-js.test.ts` moved aside,
  `node --test tools/workspace-layout.test.ts` failed with `tools/check-no-new-js.ts: no check-no-new-js.test.ts
  beside it`; the file was restored with `git checkout`, nothing committed.
- Phase 25 capture with the repointed import: `--check ported` ran (no exit 2, no module error) and printed 5 DIFFERS
  (gate, evasions, evasions-list, selfcheck-routing, check-evals): case counts and evasion verdicts that Phase 25's
  later plans changed after `ported/` was written, as the plan expects.
- After every task: `capture: 40 same, 0 differ`; red check exit 0 (636 pass), refactor check exit 0 (122, 140, 156
  pass after Tasks 1, 2, 3); touched tools/evals test files pass.

## Decisions Made

- Each compared run gets its own `mkdtemp` scratch folder, removed after the run; `normalize` replaces scratch, then
  the repository root, then the home folder, so a scratch folder under the home folder still becomes `<scratch>`.
- `srcShards(workflow, workspace)` compares the parsed `workspace:` value exactly instead of a word-boundary regex, so
  a name that extends another (tested with `tddux-red-workspace-copy`) is not picked up.
- `isSource` stays outside the shared region in each guard; the region calls it by name.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Two more temp-copy tests needed the new is-main path**
- **Found during:** Task 1 step 2
- **Issue:** red `tools/check-variants.test.ts` (copies `tools/lib` into a temp repo) and
  `tools/evals/guard-controls.test.ts` (copies the red `tools/` tree) ran a copied script whose isMain import no
  longer resolved: 6 failures each. The plan's file list did not name them.
- **Fix:** both copy `tools/evals/is-main.ts` and a `{"type":"module"}` `tools/evals/package.json` into the temp
  repository, as the four named temp-copy tests do.
- **Files modified:** .claude/skills/tddux-red-workspace/tools/check-variants.test.ts, tools/evals/guard-controls.test.ts
- **Verification:** red check 636 pass, 0 fail; guard-controls.test.ts passes.
- **Committed in:** 9ec8b439

**2. [Rule 1 - Cosmetic] A missing space in the refactor mutate list, fixed one commit later**
- **Found during:** Task 2
- **Issue:** removing `'tools/is-main.ts'` in `9ec8b439` left `'tools/check-no-new-js.ts','tools/verify-scaffold.mjs'`
  without a space.
- **Fix:** Task 2 replaced the whole `mutate:` line with the folder patterns.
- **Committed in:** 7ad1017c

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 cosmetic). **Impact:** none on output; every guard still fails
loudly.

Other notes:
- `verify-scaffold.ts`: typing under `noUncheckedIndexedAccess` restructured the key loop, the block fold, the pointer
  collection and the file walk into array methods; printed text and exit codes are byte-identical (the capture
  compares `verify-scaffold` and stays `same`). Its one planning-id comment and the shebang are gone; the
  `StringLiteral` disable comment on `descLc` went with the conditional it covered (the description now defaults to
  `""` once).
- `is-main.test.ts` splits the old single test with three assertions into three tests.
- `tools/evals/package.json` still has the pre-existing `&&node check-cases.ts` (no space); left as it was.

## Issues Encountered

None beyond the deviations.

## Not run here

- The full `npm --prefix tools/evals run check` is left to the Evals check CI run (shared machine); the single
  tools/evals test files the plan names and `tsc -p tools/evals/tsconfig.json` (exit 0) ran.
- No Stryker run (D-08); mutation scores for the moved and new files come from CI after the orchestrator pushes.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plans 02 and 03 can move the refactor checkers onto `tools/lib/report.ts` and `tools/lib/catalog-walk.ts`, check
against `baseline/before`, and land under the refactor layout guard.

## Self-Check: PASSED

Seven key files exist; commits 86025f7b, 9ec8b439, 7ad1017c and 0478d229 are ancestors of HEAD.

---
*Phase: 26-refactor-workspace-port*
*Completed: 2026-12-10*
