---
phase: 27-eval-harness-and-security-debt
fixed_at: 2026-12-11
review_path: .planning/phases/27-eval-harness-and-security-debt/27-REVIEW.md
iteration: 1
findings_in_scope: 9
fixed: 9
skipped: 0
status: all_fixed
---

# Phase 27: Code Review Fix Report

**Source review:** 27-REVIEW.md (merged; evidence in 27-REVIEW-A.md and 27-REVIEW-B.md)
**Iteration:** 1
**Fix scope:** CR-01, WR-01, WR-03, WR-04, WR-05, WR-06, WR-07, WR-08, WR-09. WR-02 and IN-01 .. IN-14 stay open
with the reasons in 27-REVIEW.md.
**Where verification ran:** locally in the main checkout (no worktree, single writer): each touched test file with
`node --test` and `tsc -p tools/evals/tsconfig.json`; the full check and Stryker ran only in CI on
gsd/tddux-0.1.1.

**Summary:** 9 in scope, 9 fixed, 0 skipped.

## CI

| Round | Head | Evals mutation (forced dispatch) | Evals check | Names check |
|-------|------|----------------------------------|-------------|-------------|
| 1 | d5292cfd | 48846611178 failure: row i 99.96 (1 survivor, CR-01 join separator) | 48846588174 push, 48846599621 PR: success | success |
| 2 | 64b032ea | 48855138111 failure: row i 99.96 (1 survivor, CR-01 `length > 1`) | 48855139093 push, 48855157063 PR: success | success |
| 3 | e6e657a3 | 48860994421 success: every row 100.00 (break 100), 0 survived, 0 no coverage | 48860995617 push, 48861005611 PR: success | success |

Row t (test-code) in round 3: 1371 killed, 37 errors (unchanged from 37 before the fixes). Workspace mutation did not
trigger: none of its paths changed.

## Fixed Issues

| Finding | Commit | Test that proves it | Status |
|---------|--------|---------------------|--------|
| CR-01 | 1ab2320a, 64b032ea, e6e657a3 | aggregate.test.ts `aggregate refuses the recorded results its plan leaves out and names them in order, but not a died run or a file beside a result` (failed before the fix: no exception; 64b032ea sorts the names and records eight outside results after CI round 1 left the `', '` separator mutant alive; e6e657a3 adds a one-result leg after round 2 left `length > 1` alive) | fixed |
| WR-01 | 2e1f9886 | templates.test.ts `copyTemplate refuses a link to $what, which the copy would follow without end, and copies nothing` (3 legs; failed before the fix with ELOOP) and `copyTemplate copies a link to a folder beside its own whose name starts with that folder name` | fixed |
| WR-03 | d20852b0 | slim.test.ts `resumeSlimRun refuses a raw/started.json its schema refuses, ...`; stage.test.ts `stageRef names a committed suite.json its schema refuses by its HEAD path, ...` (both failed before the fix) | fixed |
| WR-04 | b0a6806c | apply-suites.test.ts `every file in the byte-compared suite trees checks out with LF line endings whatever core.autocrlf says` (failed before `.gitattributes`) | fixed |
| WR-05 | 04ad0e30 | spawn.test.ts `spawnLogged stops the timed-out child together with the processes it started` (test-only finding; checked by hand that it now fails when the grandchild never starts) | fixed |
| WR-06 | 96885851 | mutation-rows.test.ts: four new negative legs (a test-code row mutating part of the test files, two overlapping test-code rows, a test-code row mutating a file its config leaves out, a test-code config mutating stubs.ts); all four fail with the test-code placement check removed | fixed |
| WR-07 | 385d6347 | identity.test.ts `a workflow that runs %s is flagged with the install line` (10 legs; all failed before the fix) and `an npm command that installs nothing is not flagged` | fixed |
| WR-08 | eb8e6268 | stubs.test.ts, eval.test.ts, slim.test.ts (two tests), plugin-eval.test.ts: the written verdicts are read through a `z.json()` leaf and compared whole; the stub's `weight: 1` is now pinned | fixed |
| WR-09 | d5292cfd | templates.test.ts `readTemplates names the field and the file in each refusal` (six exact legs; two failed on first write because the partial regexes had hidden the real text) | fixed |

### CR-01: re-aggregating a pre-rename run set silently drops recorded results

`aggregate` lists every `result.json` at `<arm>/<model>/<case>/run-<k>` (depth 5 below the run set; a died run's
`raw/result.json` and `set-aside-<n>/...` sit deeper) and refuses, naming each, when the plan does not cover it.
Measured read-only over the local run sets with a scratch probe: `repro-22.1` is refused (names
`refactor-2daaf40/claude-opus-4-8/trigger-lz-refactor-06/run-1/result.json` and the rest); baseline-22.1,
pilot-22.1, rename-23.2-isolate, trace-graders-22.1 and the run sets without results aggregate as before. Nothing in
`evals/results` was written. The more complete fix the review names (select cases from the recorded `casesTree`) is
not done: the refusal is what the brief asks for.

### WR-01: copyTemplate recursion through a link to a folder that holds it

`assertLinkInside` now refuses a link whose real target is the link's own folder or one above it (the template root
included). `assertLinksInside` is no longer exported; the old walk-only test is replaced by `copyTemplate` legs.

### WR-03: silent fallbacks on started.json and suite.json

`readStarted` and `committedPluginEvalSuites` parse strictly where the file exists; a missing `started.json` still
falls back to the computed folder. The staging test no longer pins a `null` suite.json as silently skipped.

### WR-04: byte-exact tests under core.autocrlf=true

Root `.gitattributes`: `evals/** text=auto eol=lf`. `git ls-files --eol evals` showed `i/lf w/lf` for all 1176
files before and `i/lf w/lf attr/text=auto eol=lf` after; `git add --renormalize evals` staged nothing. Evals check
now also triggers on `.gitattributes`. The CI step that turns `core.autocrlf` off is left in place (other byte
comparisons outside `evals/` may still rely on it).

### WR-05: grandchild-kill test without a positive control

The grandchild writes a start marker at once; the test asserts `[started, ran]` is `[true, false]`, with the stop at
2.5 s and the check 5.5 s after it.

### WR-06: mutation-rows guard ignored stryker.test-code.config.ts

The placement check runs per config (`placementFindings`): every file a config mutates is in exactly one of its rows,
and no row mutates a file its config leaves out. The real-tree leg now reads both configs.

### WR-07: install-scripts guard caught only `npm ci`

The rule matches npm or pnpm with any flags before an install verb (`add`, `ci`, `cit`, `i`, `install`,
`install-ci-test`, `install-test`, `it`, `rebuild`) and refuses `--ignore-scripts=false`. The finding text is now
`an npm install runs install scripts: <line>`.

### WR-08: writer tests read through lenient reader schemas

Each test file holds a module-level schema with a `z.json()` leaf (`writtenArmsSchema`, `writtenGradersSchema`), and
the assertion compares the written value whole. Reader schemas stay for fields without a fallback.

### WR-09: six partial-regex pins

Moved into the exact table. Text the regexes had hidden: `npm must be true or absent`, and
`overlay must be a relative path of plain names, not ["overlays/a",1]` for a list with a non-string entry (pinned as
the code writes it; whether that message should name `overlay.1` instead is not part of this fix).

## Skipped Issues

None.

---

_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
