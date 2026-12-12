---
phase: 26-refactor-workspace-port
verified: 2026-12-11T09:30:00Z
status: passed
score: 5/5 must-haves verified
covered_files: [".claude/skills/tddux-red-workspace/check-evals.test.ts",".claude/skills/tddux-red-workspace/check-evals.ts",".claude/skills/tddux-red-workspace/e2e-red-gilded-rose/RUN-GATE.md",".claude/skills/tddux-red-workspace/e2e-red-gilded-rose/suite.json",".claude/skills/tddux-red-workspace/e2e-red-gilded-rose/targets.json",".claude/skills/tddux-red-workspace/e2e-red-radix-ng/suite.json",".claude/skills/tddux-red-workspace/e2e-red-radix-ng/targets.json",".claude/skills/tddux-red-workspace/e2e-red-srvx/suite.json",".claude/skills/tddux-red-workspace/e2e-red-srvx/targets.json",".claude/skills/tddux-red-workspace/e2e-rgr-routing/RUN-GATE.md",".claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json",".claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json",".claude/skills/tddux-red-workspace/extract-samples.test.ts",".claude/skills/tddux-red-workspace/extract-samples.ts",".claude/skills/tddux-red-workspace/fixtures-routing/fixtures.json",".claude/skills/tddux-red-workspace/fixtures/transcripts/README.md",".claude/skills/tddux-red-workspace/grade-routing.ts",".claude/skills/tddux-red-workspace/package.json",".claude/skills/tddux-red-workspace/selfcheck-routing.test.ts",".claude/skills/tddux-red-workspace/selfcheck-routing.ts",".claude/skills/tddux-red-workspace/tools/check-red-references.test.ts",".claude/skills/tddux-red-workspace/tools/check-red-references.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts",".claude/skills/tddux-red-workspace/tools/check-variants.test.ts",".claude/skills/tddux-red-workspace/tools/check-variants.ts",".claude/skills/tddux-red-workspace/tools/evasions/attack-entries.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/attack-entries.ts",".claude/skills/tddux-red-workspace/tools/evasions/run.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/run.ts",".claude/skills/tddux-red-workspace/tools/evasions/shape.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/surface-entries.test.ts",".claude/skills/tddux-red-workspace/tools/grading/artifact.test.ts",".claude/skills/tddux-red-workspace/tools/grading/artifact.ts",".claude/skills/tddux-red-workspace/tools/grading/extract.test.ts",".claude/skills/tddux-red-workspace/tools/grading/extract.ts",".claude/skills/tddux-red-workspace/tools/grading/grade.test.ts",".claude/skills/tddux-red-workspace/tools/grading/grade.ts",".claude/skills/tddux-red-workspace/tools/grading/judge-blinding.test.ts",".claude/skills/tddux-red-workspace/tools/lib/package-links.test.ts",".claude/skills/tddux-red-workspace/tools/lib/pipe-table.test.ts",".claude/skills/tddux-red-workspace/tools/lib/pipe-table.ts",".claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.test.ts",".claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/branches.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/case-routing.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/destinations.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/regions.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/regions.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.ts",".claude/skills/tddux-red-workspace/tools/lib/row-guards.test.ts",".claude/skills/tddux-red-workspace/tools/lib/row-guards.ts",".claude/skills/tddux-red-workspace/tools/lib/section-body.ts",".claude/skills/tddux-red-workspace/tools/red-references/files.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/files.ts",".claude/skills/tddux-red-workspace/tools/red-references/per-file.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/provenance.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/provenance.ts",".claude/skills/tddux-red-workspace/tools/red-references/roster.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/bindings.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/citations.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/citations.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/claims.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/descriptions.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/intro.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/intro.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.ts",".claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts",".claude/skills/tddux-red-workspace/treatment/build-treatment.test.ts",".claude/skills/tddux-red-workspace/treatment/build-treatment.ts",".claude/skills/tddux-red-workspace/tsconfig.json",".claude/skills/tddux-red-workspace/tsconfig.tools.json",".claude/skills/tddux-red-workspace/variants/build-variants.test.ts",".claude/skills/tddux-red-workspace/variants/build-variants.ts",".claude/skills/tddux-refactor-workspace/check-evals.test.ts",".claude/skills/tddux-refactor-workspace/check-evals.ts",".claude/skills/tddux-refactor-workspace/e2e-gilded-rose/README.md",".claude/skills/tddux-refactor-workspace/e2e-nx/README.md",".claude/skills/tddux-refactor-workspace/e2e-nx/args.test.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/args.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/arms.test.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/arms.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/command.test.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/command.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/output.test.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/output.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.test.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/run-loop.test.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/run-loop.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/suite.test.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/suite.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/synthetic-base.test.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/synthetic-base.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/transcript.test.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/transcript.ts",".claude/skills/tddux-refactor-workspace/e2e-reference/README.md",".claude/skills/tddux-refactor-workspace/extract-samples.test.ts",".claude/skills/tddux-refactor-workspace/extract-samples.ts",".claude/skills/tddux-refactor-workspace/grading/head-to-head/summary.template.json",".claude/skills/tddux-refactor-workspace/package.json",".claude/skills/tddux-refactor-workspace/stryker.config.ts",".claude/skills/tddux-refactor-workspace/tools/check-backing.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-backing.ts",".claude/skills/tddux-refactor-workspace/tools/check-catalog.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-catalog.ts",".claude/skills/tddux-refactor-workspace/tools/check-crossrefs.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-crossrefs.ts",".claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.ts",".claude/skills/tddux-refactor-workspace/tools/check-functional.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-functional.ts",".claude/skills/tddux-refactor-workspace/tools/check-gof.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-gof.ts",".claude/skills/tddux-refactor-workspace/tools/check-hygiene.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-hygiene.ts",".claude/skills/tddux-refactor-workspace/tools/check-kerievsky.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-kerievsky.ts",".claude/skills/tddux-refactor-workspace/tools/check-no-new-js.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-no-new-js.ts",".claude/skills/tddux-refactor-workspace/tools/check-principles.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-principles.ts",".claude/skills/tddux-refactor-workspace/tools/check-smells.test.ts",".claude/skills/tddux-refactor-workspace/tools/check-smells.ts",".claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt",".claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.test.ts",".claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.ts",".claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.test.ts",".claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.ts",".claude/skills/tddux-refactor-workspace/tools/lib/report.test.ts",".claude/skills/tddux-refactor-workspace/tools/lib/report.ts",".claude/skills/tddux-refactor-workspace/tools/lib/section-body.ts",".claude/skills/tddux-refactor-workspace/tools/verify-scaffold.test.ts",".claude/skills/tddux-refactor-workspace/tools/verify-scaffold.ts",".claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts",".claude/skills/tddux-refactor-workspace/tsconfig.json",".claude/skills/tddux-refactor-workspace/tsconfig.tools.json",".github/workflows/evals-mutation.yml",".github/workflows/workspace-mutation.yml",".gitignore",".planning/phases/26-refactor-workspace-port/26-01-PLAN.md",".planning/phases/26-refactor-workspace-port/26-01-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-02-PLAN.md",".planning/phases/26-refactor-workspace-port/26-02-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-03-PLAN.md",".planning/phases/26-refactor-workspace-port/26-03-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-04-PLAN.md",".planning/phases/26-refactor-workspace-port/26-04-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-05-PLAN.md",".planning/phases/26-refactor-workspace-port/26-05-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-06-PLAN.md",".planning/phases/26-refactor-workspace-port/26-06-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-07-PLAN.md",".planning/phases/26-refactor-workspace-port/26-07-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-08-PLAN.md",".planning/phases/26-refactor-workspace-port/26-08-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-09-PLAN.md",".planning/phases/26-refactor-workspace-port/26-09-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-10-PLAN.md",".planning/phases/26-refactor-workspace-port/26-10-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-11-PLAN.md",".planning/phases/26-refactor-workspace-port/26-11-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-12-PLAN.md",".planning/phases/26-refactor-workspace-port/26-12-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-13-PLAN.md",".planning/phases/26-refactor-workspace-port/26-13-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-14-PLAN.md",".planning/phases/26-refactor-workspace-port/26-14-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-15-PLAN.md",".planning/phases/26-refactor-workspace-port/26-15-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-16-PLAN.md",".planning/phases/26-refactor-workspace-port/26-16-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-17-PLAN.md",".planning/phases/26-refactor-workspace-port/26-17-SUMMARY.md",".planning/phases/26-refactor-workspace-port/26-18-PLAN.md",".planning/phases/26-refactor-workspace-port/26-18-SUMMARY.md","plugins/tddux/README.md","tools/evals/check-cases.ts","tools/evals/check-citations.ts","tools/evals/check-names.ts","tools/evals/check-provenance.ts","tools/evals/check-skills.ts","tools/evals/copies.test.ts","tools/evals/eval.ts","tools/evals/guard-controls.test.ts","tools/evals/guards.test.ts","tools/evals/guards.ts","tools/evals/identity.test.ts","tools/evals/is-main.test.ts","tools/evals/is-main.ts","tools/evals/package.json","tools/evals/port-cases.ts"]
covered_digest: "v4:sha256:34c92603d056c84814ffec1284338871e6cb468d64b12d6185be9caf4501ea54"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 26: Refactor workspace port Verification Report

**Phase Goal:** No `.mjs` script is left in either workspace, every ported script scores mutation 100 in CI, and the
tddux-refactor checkers and e2e runner define each catalog walk and eval arm once.
**Verified:** 2026-12-11T09:30:00Z (HEAD 385990c6; last code commit 6b9b6dcd)
**Status:** passed
**Re-verification:** No -- initial verification

Commits after 6b9b6dcd touch only `.planning/` (`git diff --name-only 6b9b6dcd HEAD`: the AFK log and 26-18-SUMMARY),
so the CI evidence read on 6b9b6dcd describes the code at HEAD.

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | No `.mjs` file in either workspace; every script is erasable TypeScript with a `.test.ts` beside it, inside its workspace's `mutate` scope; Workspace mutation CI reports 100 for both workspaces with `thresholds.break: 100`, using `@muirjs/*` packages | VERIFIED | `git ls-files .claude/skills \| rg -c '\.(mjs\|js)$'` exits 1; an untracked scan is also empty. 15 `.mjs` at 8ec24bc2, 0 now. Every non-test `.ts` in both workspaces has a sibling `.test.ts` (only fixtures and the `stryker*.ts` configs lack one, by design). Both `tsconfig.tools.json` set `erasableSyntaxOnly: true` and `tsc -p` runs first in each `check`. `stryker.base.ts` in both workspaces: `thresholds: { high: 100, low: 100, break: 100 }`, `testRunner: 'muir-siryn-node-test'`, `@muirjs/proteus-*` mutators. Refactor `mutate` widened from 8 named files to `*.ts, tools/*.ts, tools/lib/*.ts, e2e-nx/*.ts`. Run 48675271298 (Workspace mutation): headSha 6b9b6dcd, conclusion success, 15/15 jobs success; every job log carries `Final mutation score of 100.00`. The layout guards ("every ... source is mutated by exactly one src shard") pass in both checks. |
| 2 | The e2e runner defines each eval arm in one place, and an arm the command builder does not know fails before any session starts | VERIFIED | `e2e-nx/arms.ts` holds the one `arms` table (9 arms: pluginDir, prompt kind, bashAllowed) and `groups`; `args.ts` validates with `isArm`/`isGroup` from it; `command.ts` reads `arms[arm]`. `run-e2e.ts` `main()` returns `usageError(...)` = exit 2 before `runLoop`. Named test `each argument error exits 2 with its message and the usage line before any session starts`, run on its own: pass. The tests point `CLAUDE_BIN` at a never-created path and empty `PATH`, so any spawn surfaces as ENOENT and fails the exact assertions. |
| 3 | Catalog checkers read the catalog through one shared walk module; the sample-fence check relies on `erasableSyntaxOnly`; `check-erasable-ts` is gone; a nested-paren decorator and a `.tsx` apostrophe are judged by the compiler | VERIFIED | `tools/lib/catalog-walk.ts` is imported by check-catalog, check-gof, check-extra-patterns, check-kerievsky, check-smells, check-functional, check-crossrefs, check-principles (and check-hygiene); no checker calls `readdirSync` any more; `heading-scan.mjs` and `github-slug.mjs` folded in and deleted. `check-erasable-ts.ts` and its test deleted (no tracked file). `tools/lib/erasable-fences.ts` compiles every ts/tsx/mts/cts fence under `plugins/` with `erasableSyntaxOnly: true` and keeps only TS1294 (287 fences, 0 findings, including the 18 tddux-tpp fences of D-18). Named tests `a parameter property after a decorator with nested parentheses is reported` and `a parameter property in a tsx fence after JSX text with an apostrophe is reported`: pass. |
| 4 | One `isMain` source; `node` resolved the same way; hygiene file-count floor matches the tree; no stale `selfcheck-red` name | VERIFIED | The only definition is `tools/evals/is-main.ts` (with `is-main.test.ts`); both workspaces import it by relative path; the red and refactor copies are deleted and `copies.test.ts` no longer names them. Every Node.js child process in the workspaces uses `process.execPath` (selfcheck-routing, both extract-samples, check-variants, evasions/run, tests); no bare `'node'` spawn. `scopeFloor = { wide: 199, verbatim: 196 }`; a live run prints `wide 199 / verbatim 196`. `rg selfcheck-red` outside `.planning/` finds only a dated record (EVAL-RESULTS.md), which D-19 keeps. (`isMain` in `tools/evals/stubs.ts` belongs to Phase 27 HRN-01 by roadmap.) |
| 5 | The plugin README carries the install lines; no `.gitignore` comment names a retired script or a planning id | VERIFIED | `plugins/tddux/README.md` gained an Install section with `/plugin marketplace add tddux/tddux` and `/plugin install tddux@tddux`, identical to root README lines 37-38. `tools/evals/identity.test.ts` tests `the plugin README carries the install lines exactly as the root README states them` and `no .gitignore comment names a .mjs script or a planning id` pass (89/89 across identity, is-main and copies tests). The `.gitignore` diff replaces every `.mjs` name and Phase/D-/EVL-/quick id in comments. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `.claude/skills/tddux-refactor-workspace/e2e-nx/{args,arms,command,output,run-e2e,run-loop,suite,synthetic-base,transcript}.ts` | run-e2e split by concern, each under 500 lines | VERIFIED | largest is run-loop.ts at 335 lines; each has a `.test.ts`; `run-e2e.mjs` and `selfcheck-code-review.mjs` deleted |
| `.claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.ts` | one catalog walk | VERIFIED | imported by 9 checkers |
| `.claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.ts` | compiler-judged fences | VERIFIED | called by extract-samples.ts; prints the fence count in the check |
| `.claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts` | layout, 500-line, planning-id and shard guards | VERIFIED | runs in the refactor check; passes |
| `tools/evals/is-main.ts` + test | one isMain | VERIFIED | in Evals mutation row i (catch-all `*.ts` minus the listed files) |
| 11 refactor checkers `tools/check-*.ts` + `verify-scaffold.ts` | ported from `.mjs` | VERIFIED | largest is check-functional.ts at 358 lines; each runs in `npm run check` |
| `.github/workflows/workspace-mutation.yml` | rows covering both workspaces | VERIFIED | 9 red rows, 6 refactor rows; each fails on an empty report |
| `.claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt` | empty list (D-21) | VERIFIED | comment line only; `check-no-new-js: 0 new, 0 stale` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| args.ts | arms.ts | `isArm`, `isGroup`, `expandArms`, `arms` | CONNECTED | an unknown token returns `{ error }` |
| command.ts | arms.ts | `arms[arm].prompt`, `arms[arm]` spec | CONNECTED | the builder reads the same table |
| run-e2e.ts | args.ts / run-loop.ts | `parseArgs`, then `usageError` (exit 2) before `runLoop` | CONNECTED | tested end to end through a child process |
| 9 checkers | tools/lib/catalog-walk.ts | named imports | CONNECTED | see truth 3 |
| extract-samples.ts | tools/lib/erasable-fences.ts | `erasableFences(repoRoot)` | CONNECTED | RED summary and exit on any TS1294 |
| workspace scripts | tools/evals/is-main.ts | relative import `../../../../tools/evals/is-main.ts` (and siblings) | CONNECTED | resolves in the Stryker sandbox (`tempDirName` three folders below the root), shown by 15/15 CI rows |
| identity.test.ts | plugins/tddux/README.md, README.md, .gitignore | line comparison | CONNECTED | tests pass |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data; the outputs are checker reports, covered by the baseline captures below.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Red workspace check | `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | exit 0 | PASS |
| Refactor workspace check | `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` (run after the red one) | exit 0; ends `check-evals: OK` | PASS |
| Printed output unchanged by the port | `node .planning/phases/26-refactor-workspace-port/baseline/capture.ts --check .planning/phases/26-refactor-workspace-port/baseline/ported` | `capture: 40 same, 0 differ` | PASS |
| `ported/` vs `before/` captures | `diff -rq before ported` | only extract-samples (new erasable-fences line) and hygiene (planning id dropped from a printed line) differ, plus the retired check-erasable-ts record; all three intended | PASS |
| Unknown arm and other argument errors exit 2 before any session; compiler fixtures | `node --test --test-name-pattern=... e2e-nx/run-e2e.test.ts tools/lib/erasable-fences.test.ts` | 3 pass, 0 fail | PASS |
| isMain, copy guards, README/.gitignore tests | `node --test identity.test.ts is-main.test.ts copies.test.ts` (in tools/evals) | 89 pass | PASS |
| No new .js/.mjs | `node tools/check-no-new-js.ts` | `0 new, 0 stale` | PASS |
| Workspace mutation on the final code commit | `gh run view 48675271298 -R tddux/tddux --json headSha,conclusion,jobs` and `--log` | headSha 6b9b6dcd, success, 15/15 jobs success, 15 lines `Final mutation score of 100.00` | PASS |
| Evals mutation stands for 6b9b6dcd | `gh run view 48597112531` + `git diff --name-only 4ff19060 6b9b6dcd` against `on.push.paths` | the run on 4ff19060 succeeded, 10/10 jobs; the 42 changed paths are refactor `e2e-nx/*`, `tools/check-*.ts`, `tools/lib/catalog-walk*`, `tools/lib/erasable-fences*`, `tools/verify-scaffold*` and `.planning/phases/26-*`; none matches an `on.push.paths` entry (refactor `tools/**` is not listed; only the named shared libraries are) | PASS |

### Probe Execution

No probes declared by the phase; `scripts/*/tests/probe-*.sh` does not apply. SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PORT-01 | 26-01..05, 26-18 and others | No `.mjs` in either workspace; erasable TS with a test beside each | SATISFIED | truth 1 |
| PORT-02 | 26-08..26-18 | Ported scripts in `mutate` scope, score 100, break 100, in CI, `@muirjs/*` | SATISFIED | truth 1; run 48675271298 |
| PORT-03 | 26-05, 26-06 | One arm table; an unknown arm fails before any session | SATISFIED | truth 2 |
| PORT-05 | 26-04 | One shared catalog walk | SATISFIED | truth 3 |
| PORT-07 | 26-07 | `erasableSyntaxOnly` replaces the tokenizer; decorator and `.tsx` fixtures | SATISFIED | truth 3 |
| PORT-09 | 26-01, 26-07 and others | One isMain, `node` resolved one way, hygiene floor current, no stale `selfcheck-red` | SATISFIED | truth 4 |
| SRC-03 | 26-07 and others | Plugin README install lines; clean `.gitignore` comments | SATISFIED | truth 5 |

No orphaned requirements: REQUIREMENTS.md maps exactly these seven ids to Phase 26, and the plans claim all seven.
Their checkboxes in REQUIREMENTS.md and the plan list in ROADMAP.md are still unticked; phase completion updates them.

### CONTEXT decisions D-01..D-23

| Decision | Status | Evidence |
|----------|--------|----------|
| D-01 before-port captures, compared after | HELD | `baseline/before` and `baseline/ported`; `--check` 40 same |
| D-02 git mv, erasable, no casts but `as const` | HELD | `tsc` with `erasableSyntaxOnly` green; the cast scan of the refactor workspace finds only comment text |
| D-03 test beside each script | HELD | sibling scan; layout guard |
| D-04 guards move with renames | HELD | copies.test.ts, guard-controls.test.ts, both workflows and the grandfather list are current; tests pass |
| D-05 plans one at a time | HELD (process) | SUMMARY chain; not re-measurable |
| D-06 port first, then raise the score shard by shard | HELD | plans 08-18 read CI per shard |
| D-07 reasoned disable comments only; no lowered break, no narrowed `mutate` | HELD | 24 red + 10 refactor `Stryker disable` comments, each with `: <reason>`; no `disable all`; thresholds unchanged; refactor `mutate` widened |
| D-08 Stryker in CI | HELD | the done-check is run 48675271298 |
| D-09 real-tree tests read the repository | HELD | CI rows green with the sandbox three folders below the root |
| D-10 run-e2e split under 500 lines, arm table, exit 2, dry runs byte-identical | HELD | truth 2; the 13 nx dry-run captures, 8 other suite captures and the code-review capture are all `same` |
| D-11 selfcheck-code-review as tests; docs follow | HELD | file deleted; no live name remains |
| D-12 one walk module under `tools/lib/` | HELD | truth 3 |
| D-13 samples `tsconfig` `erasableSyntaxOnly`; tokenizer deleted; two fixtures | HELD | truth 3 |
| D-14 / D-22 one isMain in `tools/evals/is-main.ts` | HELD | truth 4; in Evals mutation row i |
| D-15 `process.execPath` | HELD | truth 4 |
| D-16 hygiene floor measured; `selfcheck-red` removed | HELD | truth 4 |
| D-17 README install lines with a comparing test; `.gitignore` comments cleaned | HELD | truth 5 |
| D-18 18 tddux-tpp fences keep a TS1294-only compile | HELD | erasable-fences scans all of `plugins/`; the tpp references hold 11 + 7 fences |
| D-19 live notes renamed, dated records kept | HELD | live READMEs, RUN-GATE.md and suite notes renamed; RESULTS/EVAL-RESULTS and grading JSON kept |
| D-20 every argument error exits 2 | HELD | 8-case test plus the apply-mode test |
| D-21 empty grandfather list; a new `.js`/`.mjs` still fails | HELD | `the checked-in grandfather list holds its comment line and no entry`, `with the checked-in list, a new .mjs fails the command line ...` |
| D-23 runner tests cannot start a session; code_review capture pinned | HELD (equivalent form) | tests point `CLAUDE_BIN` at a never-created path with an empty `PATH`, so any start attempt surfaces as ENOENT and fails exact assertions; the code-review capture is stable (`same code-review-scratch`) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (phase-changed files) | - | TBD/FIXME/XXX | none | the only hit is a test fixture string (`check-backing.test.ts:181`, scaffold-phrase input); no debt marker |
| `.claude/skills/tddux-red-workspace/e2e-red-gilded-rose/EVAL-RESULTS.md` | 11, 47, 692 | names `selfcheck-red.mjs`, `run-e2e.mjs` and other retired scripts, including a "Reproducing" block | Info | dated result record; D-19 keeps it as written |
| `.claude/skills/tddux-red-workspace/e2e-red-*/suite.json` notes | - | still name `grade-red.mjs`, `arm-anchor.mjs` | Info | outside PORT-09, which names only `selfcheck-red`; a later sweep could rename them |
| `.claude/skills/tddux-refactor-workspace/tools/check-functional.test.ts` | - | 504 lines | Info | the 500-line bar applies to split checker sources, not test files (layout guard, by design) |

Public-repo hygiene: the allowlist-inversion scan of `git diff 8ec24bc2..HEAD` finds no email-shaped token other than
the approved gmail (one false hit, the filename `tddux@0.1.0-REQUIREMENTS.md`); every commit author and committer in
the range is the approved gmail.

### Human Verification Required

None.

### Gaps Summary

None. All five success criteria, all seven requirements and all 23 CONTEXT decisions hold in the codebase. The
mutation gate rests on CI run 48675271298 (15/15 rows at 100.00 on 6b9b6dcd) and on Evals mutation run 48597112531
on 4ff19060, which stands for 6b9b6dcd because no path in its `on.push.paths` changed between the two commits. Only
`.planning/` changed after 6b9b6dcd.

---

_Verified: 2026-12-11T09:30:00Z_
_Verifier: Claude (gsd-verifier)_
