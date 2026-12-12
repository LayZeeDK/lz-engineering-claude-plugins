---
phase: 24-guards-before-the-port
fixed_at: 2026-12-09T19:19:24Z
review_path: .planning/phases/24-guards-before-the-port/24-REVIEW.md
iteration: 1
findings_in_scope: 5
fixed: 5
skipped: 0
status: all_fixed
---

# Phase 24: Code Review Fix Report

**Fixed at:** 2026-12-09T19:19:24Z
**Source review:** .planning/phases/24-guards-before-the-port/24-REVIEW.md
**Iteration:** 1

**Summary:**

- Findings in scope: 5 (WR-01..WR-05; fix scope critical_warning)
- Fixed: 5
- Skipped: 0
- Out of scope, left open in REVIEW.md: IN-01..IN-05

## Fixed Issues

### WR-01: The e2e sweep passes when no e2e-* folder exists, and an empty folder is hidden by the others

**Files modified:** `.claude/skills/tddux-red-workspace/check-evals.mjs`, `.claude/skills/tddux-refactor-workspace/check-evals.mjs`
**Commit:** 92f234a5
**Applied fix:** Inside the shared e2e sweep region, in both copies (byte-identical): fail when no `e2e-*` folder
exists, and fail per folder when that folder holds no authored `.json` or `.md` file. The old summed-count guard
(`suiteDirs.length > 0 && suiteFileCount === 0`) is gone; the per-folder check covers it.

**Controls (not committed):**

- Empty folder: created `e2e-zz-control-empty` in each workspace in turn, ran `node check-evals.mjs`: exit 1,
  `check-evals: FAIL - e2e-zz-control-empty holds no authored .json or .md file; ...` (both workspaces). Folder removed.
- No folder: changed `isSweptSuiteDir` to `startsWith('e2e-CONTROL-')` in the refactor copy: exit 1,
  `check-evals: FAIL - found no e2e-* suite dir; the hygiene sweep has nothing to cover (a SKIP is not a pass)`.
  Reverted; check back to exit 0.

### WR-02: `--only` with an id that matches no entry reads GREEN

**Files modified:** `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs`
**Commit:** 6e863941
**Applied fix:** After argument parsing, when `--only` is present and its value names no `EVASIONS` or
`STAY_GREEN` entry (a typo, a renamed id, or a bare `--only` with no id), the suite prints
`SUMMARY: EVASIONS RED -- --only <id> names no entry; nothing was run` and exits 1.

**Controls:** `--only NOPE`: exit 1 (the review measured exit 0 and GREEN before the fix). Bare `--only`:
exit 1, `--only (no id) names no entry` (before: a full run). `--only E1`: exit 0,
`SUMMARY: EVASIONS GREEN -- 1 CAUGHT, ...`, so a valid id still runs.

### WR-03: Two near-copy guards compare less than the code the copies share

**Files modified:** `tools/evals/copies.test.ts`, `.claude/skills/tddux-red-workspace/check-evals.mjs`, `.claude/skills/tddux-refactor-workspace/check-evals.mjs`
**Commit:** 1cb7cee5
**Applied fix:**

- `extract-samples.mjs` group: the shared part is now the `const isDir` .. `let extracted = 0;` region plus the tail
  from ``console.log(`extract-samples:`` to the end of the file, with comment lines dropped and the per-workspace
  labels (`RED-SAMPLES`/`FWL-04`, `empty-refs`/`empty-catalog`) normalized. A new `from()` throws when the tail
  marker is missing, like `region()` does.
- `check-evals.mjs`: a second marked region, `// shared eval checks: begin` .. `end`, holds `fail()`, `readJson()`,
  the trigger-eval read and clauses (1), (2) and (4), byte-identical in both copies. To make that region contiguous,
  the refactor copy now reads `trigger-eval.json` through the same `readJson()` the red copy uses (its read-error
  messages now read `cannot read trigger-eval.json (<path>): ...` instead of `cannot read <path>: ...`), and clause
  (4) moved up beside (2) in both copies (the checks and their messages are unchanged; only the order in which a
  failing file reports (3) vs (4) changes). The guard compares both regions.
- `probe` became `probes` (one per shared part); every probe has its own one-copy-edit row
  (`result.status === 0` for the tail, `process.exit(1);` for the new region). New fixture tests: a tail without its
  start marker throws, and a tail runs from its marker to the end of the text.

**Controls (not committed):** dropped `process.exit(1);` from `fail()` in the refactor `check-evals.mjs` and changed
`result.status === 0` to `result.status !== 1` in the refactor `extract-samples.mjs`, then ran
`node --test copies.test.ts`: exit 1, `the copies of extract-samples.mjs agree on their shared part` and
`the copies of check-evals.mjs agree on their shared part` both failed with `... drifted from ...`. Both edits
reverted; 29/29 pass.

### WR-04: The mutation filter and key leave out the workflow files that identity.test.ts reads

**Files modified:** `.github/workflows/evals-mutation.yml`
**Commit:** aa5e9dee
**Applied fix:** The push `paths` entry `.github/workflows/evals-mutation.yml` became `'.github/workflows/*.yml'`
(a superset), and the key step's `git ls-files -s --` list gained `'.github/workflows/*.yml'`, quoted like the other
glob entries. The key comment now names the workflow files that identity.test.ts checks. Changing any workflow file
now also changes the key, `evals-mutation.yml` included.

**Check:** `git ls-files -s -- '.github/workflows/*.yml'` lists `evals-check.yml`, `evals-mutation.yml`,
`names-check.yml` and `workspace-mutation.yml`. The file parses as YAML (`yaml.safe_load`), and identity.test.ts
(which checks every workflow) passes 32/32. This is a CI trigger and cache key, not a check that can fail locally, so
the control is the pathspec listing; the first push run is where it is seen working.

### WR-05: JSON parsed into a declared type without a runtime check (lars-type-safety)

**Files modified:** `tools/evals/identity.test.ts`
**Commit:** 3a8460e0
**Applied fix:** Both manifests now parse into `unknown` and are read through a local `field()` (the same three
lines as in `copies.test.ts`). The test asserts `Array.isArray(plugins)` before mapping and that `renames` is an
object before `Object.values(renames)` is compared with `['tddux']` (this one assertion replaces the old length and
value pair). The `PluginEntry` and `Marketplace` interfaces are removed. Runtime change: a non-array `plugins` or
missing `renames` now fails on a named assertion instead of a later mismatch.

**Control (not committed):** read `field(marketplace, 'name')` in place of `'plugins'`: exit 1,
`the marketplace carries the TDDux identity and migrates the old plugin name` failed. Reverted; 32/32 pass.

**Left as is:** `field()` now exists in two test files. Moving it into a shared module, as the review suggests, would
add a production `.ts` file to mutation shard i (and to that row's `seen` list) for three lines, so it stays out of
this fix.

## Verification

All checks ran in the **main checkout** (`D:\projects\github\LayZeeDK\lz-engineering-claude-plugins`), not in an
isolated worktree. `workflow.use_worktrees` is unset (default true), but a hand-rolled worktree has no `node_modules`,
so it could not run the gates the orchestrator required. The orchestrator also told the fixer to leave the main
checkout's uncommitted files alone. The results below are reproducible from the main checkout at `3a8460e0`.

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0 (includes the evasion suite:
  `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained`; check-evals: 31 files
  across 5 suite dirs).
- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0 (check-evals: 79 files across 4 suite
  dirs).
- `node --test copies.test.ts identity.test.ts` (from `tools/evals`): 61 pass, 0 fail.
- `npx.cmd tsc --noEmit -p tools/evals/tsconfig.json`: exit 0 (after WR-03 and after WR-05).
- Not run, per the brief: Stryker and the full `tools/evals` `npm run check`. Mutation score for the new
  copies.test.ts and identity.test.ts rows is unmeasured until CI.

## Notes

- `.claude/skills/tddux-refactor-workspace/tools/check-hygiene.mjs:213-214` quotes the old sweep failure message
  ("found N dirs but scanned 0 authored files ... a SKIP is not a pass") in a comment. WR-01 changed that message. The
  comment is outside the WR-01 file list and was not edited.

---

_Fixed: 2026-12-09T19:19:24Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
