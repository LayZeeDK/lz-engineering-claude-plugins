---
phase: 25-red-workspace-port-and-routing-gate
verified: 2026-12-10T00:33:44Z
status: human_needed
score: 7/7 must-haves verified
covered_files: [".claude/skills/tddux-red-workspace/check-evals.test.ts",".claude/skills/tddux-red-workspace/check-evals.ts",".claude/skills/tddux-red-workspace/e2e-rgr-routing/RUN-GATE.md",".claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c10-tests-for-working-code.md",".claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json",".claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json",".claude/skills/tddux-red-workspace/extract-samples.test.ts",".claude/skills/tddux-red-workspace/extract-samples.ts",".claude/skills/tddux-red-workspace/fixtures-routing/fixtures.json",".claude/skills/tddux-red-workspace/grade-routing.test.ts",".claude/skills/tddux-red-workspace/grade-routing.ts",".claude/skills/tddux-red-workspace/package.json",".claude/skills/tddux-red-workspace/provenance/principle-backing-sources.md",".claude/skills/tddux-red-workspace/selfcheck-routing.test.ts",".claude/skills/tddux-red-workspace/selfcheck-routing.ts",".claude/skills/tddux-red-workspace/stryker.config.ts",".claude/skills/tddux-red-workspace/tools/check-red-references.test.ts",".claude/skills/tddux-red-workspace/tools/check-red-references.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.test.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts",".claude/skills/tddux-red-workspace/tools/check-variants.test.ts",".claude/skills/tddux-red-workspace/tools/check-variants.ts",".claude/skills/tddux-red-workspace/tools/evasions/attack-entries.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/attack-entries.ts",".claude/skills/tddux-red-workspace/tools/evasions/run.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/run.ts",".claude/skills/tddux-red-workspace/tools/evasions/shape.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/shape.ts",".claude/skills/tddux-red-workspace/tools/evasions/surface-entries.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/surface-entries.ts",".claude/skills/tddux-red-workspace/tools/evasions/targets.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/targets.ts",".claude/skills/tddux-red-workspace/tools/grading/artifact.test.ts",".claude/skills/tddux-red-workspace/tools/grading/artifact.ts",".claude/skills/tddux-red-workspace/tools/grading/extract.test.ts",".claude/skills/tddux-red-workspace/tools/grading/extract.ts",".claude/skills/tddux-red-workspace/tools/grading/grade.test.ts",".claude/skills/tddux-red-workspace/tools/grading/grade.ts",".claude/skills/tddux-red-workspace/tools/grading/judge-blinding.test.ts",".claude/skills/tddux-red-workspace/tools/grading/judge-blinding.ts",".claude/skills/tddux-red-workspace/tools/lib/is-main.test.ts",".claude/skills/tddux-red-workspace/tools/lib/is-main.ts",".claude/skills/tddux-red-workspace/tools/lib/package-links.test.ts",".claude/skills/tddux-red-workspace/tools/lib/package-links.ts",".claude/skills/tddux-red-workspace/tools/lib/pipe-table.test.ts",".claude/skills/tddux-red-workspace/tools/lib/pipe-table.ts",".claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.test.ts",".claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.ts",".claude/skills/tddux-red-workspace/tools/lib/report.test.ts",".claude/skills/tddux-red-workspace/tools/lib/report.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/branches.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/branches.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/case-routing.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/case-routing.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/destinations.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/regions.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/regions.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/surfaces.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/surfaces.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.ts",".claude/skills/tddux-red-workspace/tools/lib/row-guards.test.ts",".claude/skills/tddux-red-workspace/tools/lib/row-guards.ts",".claude/skills/tddux-red-workspace/tools/lib/scaffold-phrases.test.ts",".claude/skills/tddux-red-workspace/tools/lib/scaffold-phrases.ts",".claude/skills/tddux-red-workspace/tools/lib/section-body.test.ts",".claude/skills/tddux-red-workspace/tools/lib/section-body.ts",".claude/skills/tddux-red-workspace/tools/red-references/cross-skill.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/cross-skill.ts",".claude/skills/tddux-red-workspace/tools/red-references/files.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/files.ts",".claude/skills/tddux-red-workspace/tools/red-references/per-file.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/per-file.ts",".claude/skills/tddux-red-workspace/tools/red-references/provenance.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/provenance.ts",".claude/skills/tddux-red-workspace/tools/red-references/roster.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/roster.ts",".claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.ts",".claude/skills/tddux-red-workspace/tools/rgr-cases.json",".claude/skills/tddux-red-workspace/tools/routing-gate/bindings.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/bindings.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/citations.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/citations.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/claims.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/claims.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/context.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/descriptions.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/descriptions.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/floors.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/intro.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/intro.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/tie-break.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/tie-break.ts",".claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts",".claude/skills/tddux-red-workspace/treatment/build-treatment.test.ts",".claude/skills/tddux-red-workspace/treatment/build-treatment.ts",".claude/skills/tddux-red-workspace/tsconfig.tools.json",".claude/skills/tddux-red-workspace/variants/build-variants.test.ts",".claude/skills/tddux-red-workspace/variants/build-variants.ts",".claude/skills/tddux-refactor-workspace/check-evals.test.ts",".claude/skills/tddux-refactor-workspace/check-evals.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.mjs",".claude/skills/tddux-refactor-workspace/extract-samples.test.ts",".claude/skills/tddux-refactor-workspace/extract-samples.ts",".claude/skills/tddux-refactor-workspace/package.json",".claude/skills/tddux-refactor-workspace/stryker.config.ts",".claude/skills/tddux-refactor-workspace/tools/check-backing.mjs",".claude/skills/tddux-refactor-workspace/tools/check-catalog.mjs",".claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.mjs",".claude/skills/tddux-refactor-workspace/tools/check-functional.mjs",".claude/skills/tddux-refactor-workspace/tools/check-gof.mjs",".claude/skills/tddux-refactor-workspace/tools/check-hygiene.mjs",".claude/skills/tddux-refactor-workspace/tools/check-kerievsky.mjs",".claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt",".claude/skills/tddux-refactor-workspace/tools/lib/scaffold-phrases.test.ts",".claude/skills/tddux-refactor-workspace/tools/lib/scaffold-phrases.ts",".claude/skills/tddux-refactor-workspace/tools/lib/section-body.test.ts",".claude/skills/tddux-refactor-workspace/tools/lib/section-body.ts",".claude/skills/tddux-refactor-workspace/tsconfig.tools.json",".github/workflows/evals-mutation.yml",".github/workflows/workspace-mutation.yml",".planning/phases/25-red-workspace-port-and-routing-gate/25-01-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-01-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-02-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-02-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-03-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-03-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-04-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-04-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-05-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-05-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-06-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-06-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-07-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-07-SUMMARY.md","evals/tddux/routing/routing-c10/graders/owner-fired.md","evals/tddux/routing/routing-c10/graders/quiet-tddux-refactor.md","evals/tddux/routing/routing-c10/graders/quiet-tddux-tpp.md","evals/tddux/routing/routing-c10/prompt.md","tools/evals/copies.test.ts","tools/evals/guard-controls.test.ts","tools/evals/port-cases.test.ts"]
covered_digest: "v4:sha256:38efdba7ac29a9475445843913666f55d6d03c18b3dd8214032431e633e9c3b4"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 6/7
  gaps_closed:
    - "The Workspace mutation CI workflow reports the tddux-red workspace's score (success criterion 1; D-06 lets the score sit below 100 but requires a reported score)"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Lars decides whether reviewer-B finding 1 (tddux-red branch (a) does not route the stance, test-shape and right-reason asks its description promises) stays a recorded ceiling for 0.1.1, deferred as FUT-RED-ASKS, or is closed in this milestone by a later plan that changes shipped skill text"
    expected: "Lars confirms the D-11 default (ceiling plus FUT-RED-ASKS, no SKILL.md change) or asks for a closing plan"
    why_human: "D-11 applied a default to a product question that 25-CONTEXT.md puts to Lars in the AFK morning report; no ruling from Lars is recorded yet, and closing it changes shipped skill behaviour, which the milestone excludes"
---

# Phase 25: Red workspace port and routing gate Verification Report

**Phase Goal:** The tddux-red workspace runs only erasable TypeScript with a test beside each script, its routing
checkers are split by concern, and every open routing-gate evasion is caught or recorded as a ceiling with its reason.
**Verified:** 2026-12-10T00:33:44Z (HEAD 3cee0625; last code commit b56dfbf9)
**Status:** human_needed
**Re-verification:** Yes -- after gap closure (previous: gaps_found, 6/7, at 2f6d3cdb on 2026-12-10T00:02:17Z)

## Re-verification scope

The previous report named one gap: the red `src evasions` Workspace mutation shard reported no score, because the
layout guard counted lines of Stryker's instrumented copy of `tools/evasions/run.ts` (511 lines; 232 on disk).

- `git diff --name-only 2f6d3cdb HEAD -- plugins .claude .github tools evals` lists only
  `.claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts` (commit b56dfbf9). Every other commit since
  2f6d3cdb touches `.planning/` only (LEARNINGS, ROADMAP, 25-VALIDATION, 25-VERIFICATION, 26-CONTEXT,
  26-DISCUSSION-LOG).
- The failed truth (3) got a full check: code, path arithmetic and CI. The passed truths got a regression check: the
  red check, the gate, the evasion suite and the port-case test re-run at HEAD.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | No `.mjs` file is left in `.claude/skills/tddux-red-workspace/`; every script is erasable TypeScript that Node.js runs directly, with a `.test.ts` beside it (SC1, red half of PORT-01) | VERIFIED (regression check) | At HEAD `git ls-files .claude/skills/tddux-red-workspace \| rg '\.(mjs\|js\|cjs)$'` exit 1 (positive control: 125 tracked `.ts`). No source file changed since the initial verification. The layout guard's real-tree leg, now pointed at the checked-out workspace, passes in the red check (637/637) |
| 2 | Each ported script sits inside the workspace's Stryker `mutate` scope (SC1, red half of PORT-02) | VERIFIED (regression check) | `stryker.config.ts` unchanged since 2f6d3cdb. The mutate-scope and shard legs of `workspace-layout.test.ts` read the same tree as before (see truth 3 for the path) and pass: 13/13 in `node --test tools/workspace-layout.test.ts` |
| 3 | The Workspace mutation CI workflow reports the workspace's score (SC1; D-06 accepts below 100) | VERIFIED (gap closed) | Code: b56dfbf9 makes the guard's two real-tree legs walk `sourceRoot = join(import.meta.dirname, '..', '..', '..', '..', '.claude', 'skills', 'tddux-red-workspace')` instead of `join(import.meta.dirname, '..')`. `stryker.base.ts` sets `tempDirName: '../../../.stryker-tmp/tddux-red-workspace'`, so the sandbox's `tools` folder is `<repo>/.stryker-tmp/tddux-red-workspace/sandbox-X/tools`, and four levels up is `<repo>`; the walk reads the unmodified checkout, not the instrumented copy. Checked with `path.resolve`: outside the sandbox the new root equals the old one (true), and from a sandbox path it resolves to `<repo>/.claude/skills/tddux-red-workspace`. CI: Workspace mutation run 48436827544 on b56dfbf9 (completed 00:30:16Z): the `src evasions` job logs `Initial test run succeeded. Ran 637 tests` and then `Final mutation score 52.77`. Each of the seven red shards and the refactor src shard prints a `Final mutation score` line; refactor test-code succeeds (100). D-06 accepts scores below 100 |
| 4 | `check-rgr-routing`, `check-red-references`, `routing-parse` and `grade-routing` are split by concern into files under 500 lines each, with no planning ids in their comments (SC2, PORT-04) | VERIFIED (regression check) | No checker source changed since 2f6d3cdb. The size and planning-id legs of the layout guard pass against the checked-out tree in the red check |
| 5 | The routing gate and its self-test pass on the same corpus as before the split (SC2) | VERIFIED (regression check) | The `git archive` byte-identity proof from the initial verification still holds (no gate source changed). At HEAD: `node tools/check-rgr-routing.ts` exit 0, 180 PASS, 0 FAIL, `RGR-ROUTING GREEN -- 10 corpus cases`; the gate's unit tests pass inside the red check's 637/637 |
| 6 | Each open evasion (F2/OPEN-10, F4/OPEN-12, F5 with M14b, OPEN-8b, 8c, 8e, 8f, reviewer-B finding 1) is caught or recorded as a ceiling with its reason, and the suite's recorded open count matches what it measures (SC3, GATE-02) | VERIFIED (regression check) | At HEAD: `--list` prints `45 entries -- 38 caught, 0 open, 7 ceiling.`; full run exit 0, `SUMMARY: EVASIONS GREEN -- 38 CAUGHT, 0 OPEN, 7 unclosable CEILING, 0 unexplained`. Reviewer-B finding 1 stays the D-11 default (ceiling comment in floors.ts plus FUT-RED-ASKS); no ruling from Lars is recorded in `.planning/`, so it stays with Lars below |
| 7 | A routing eval case pins the "pins" clause of branch (a): prompt and graders, the port test's case count includes it, and removing the clause from `tddux-tpp`'s SKILL.md in a scratch copy turns the gate red (SC4, GATE-03) | VERIFIED (regression check) | No corpus, eval or `plugins/` file changed since 2f6d3cdb. `node --test tools/evals/port-cases.test.ts` 31/31 at HEAD. The clause-removal control from the initial verification was not re-run (inputs unchanged) |

**Score:** 7/7 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `tools/check-rgr-routing.ts` + `tools/routing-gate/*.ts` (13 modules) | thin gate entry over rule families | VERIFIED | unchanged; gate GREEN, 180 PASS rows |
| `tools/lib/routing/*.ts` (6 modules) | split routing parser | VERIFIED | unchanged |
| `tools/check-red-references.ts` + `tools/red-references/*.ts` (6) | split reference checker | VERIFIED | `SUMMARY: RED-REFS GREEN` in the red check |
| `grade-routing.ts` + `tools/grading/*.ts` (4) | split grader, self-check flag removed (D-13) | VERIFIED | unchanged |
| `tools/check-rgr-routing.evasions.ts` + `tools/evasions/*.ts` (5) | evasion suite | VERIFIED | GREEN 38/0/7; the CI shard now scores it (52.77) |
| `tools/workspace-layout.test.ts` | test-beside, size, planning-id, mutate-scope and shard guards | VERIFIED | real-tree legs read the checked-out workspace (b56dfbf9); a new test asserts the root holds this file; 13/13 |
| `.github/workflows/workspace-mutation.yml` | sharded red mutation | VERIFIED | all seven red shards report a score in run 48436827544 |
| `evals/tddux/routing/routing-c10/` | GATE-03 eval case | VERIFIED | unchanged |
| `.planning/phases/25-.../baseline/{before,ported}/` | D-14 captures | VERIFIED | unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| red `package.json` `check` | every `.test.ts`, the gate, the evasion suite | `&&` chain | CONNECTED | red check exit 0 at HEAD |
| evasion suite | gate | spawn with `RGR_ROUTING_ROOT` on a temp copy | CONNECTED | suite GREEN at HEAD |
| `tools/evals/guard-controls.test.ts` | `.ts` evasion suite and entry tables | file edits on temp copies | CONNECTED | unchanged since the initial verification (17/17 there); not re-run |
| `tools/evals/copies.test.ts` | shared files in both workspaces | byte and region compare | CONNECTED | unchanged since the initial verification (37/37 there); not re-run |
| `stryker.config.ts` mutate | every red source | folder patterns | CONNECTED | mutate-scope leg passes |
| Workspace mutation shard `evasions` | `tools/evasions/*.ts` score | Stryker run | CONNECTED (was NOT CONNECTED) | run 48436827544: initial test run succeeds (637 tests), `Final mutation score 52.77` |

### Data-Flow Trace (Level 4)

Not applicable: the phase ships check scripts, not rendered data. The equivalent trace is truth 5 (pre and post split
gate output byte-identical) and truth 7 (a real clause removal flows through to a FAIL row).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Red workspace check | `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | exit 0; node:test 637 pass, 0 fail; `check-no-new-js: 0 new, 0 stale`; RED-REFS, RGR-ROUTING (10 cases), EVASIONS, routing selfcheck (6/6), RED-SAMPLES GREEN; check-evals OK | PASS |
| Layout guard alone | `node --test .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts` | exit 0; 13 pass, 0 fail | PASS |
| Routing gate | `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts` | exit 0; 180 PASS, 0 FAIL; `RGR-ROUTING GREEN -- 10 corpus cases` | PASS |
| Evasion suite | `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts` (and `--list`) | exit 0; `EVASIONS GREEN -- 38 CAUGHT, 0 OPEN, 7 unclosable CEILING, 0 unexplained`; `45 entries -- 38 caught, 0 open, 7 ceiling.` | PASS |
| Guard root path | `path.resolve` of the new root from the real `tools` folder and from a sandbox-shaped path | equals the old root in the checkout; resolves to `<repo>/.claude/skills/tddux-red-workspace` from the sandbox | PASS |
| Port-case count | `node --test tools/evals/port-cases.test.ts` | 31 pass, 0 fail | PASS |

Not re-run (inputs unchanged since the initial verification): the refactor workspace check, `copies.test.ts`,
`guard-controls.test.ts`, the pre/post split archive comparison and the pins-clause control. Per the brief, Stryker,
the full tools/evals check and `port-cases.ts` were not run.

### Mutation (Workspace mutation CI, branch gsd/tddux-0.1.1)

Read with `gh run view 48436827544 -R tddux/tddux --json ...` and `--log-failed | rg -a 'Final mutation score'`;
Stryker was not run locally. Every shard runs with `thresholds.break: 100`, so a reported score below 100 shows as a
failed job (allowed by D-06).

| Shard | Run 48428319729 (c242498b) | Run 48434726167 (2f6d3cdb) | Run 48436827544 (b56dfbf9, completed) |
|-------|------|------|------|
| red src rest | 73.35 | in progress at the initial verification | 73.35 |
| red src references | 72.69 | 72.69 | 72.69 |
| red src routing | 82.94 | in progress at the initial verification | 83.04 |
| red src gate | 93.67 | in progress at the initial verification | 93.90 |
| red src evasions | 47.85 | NO SCORE (initial test run failed on the layout guard) | 52.77 |
| red src grading | 87.37 | 87.37 | 87.37 |
| red test-code all | 99.88 | 99.88 | 99.88 |
| refactor src all | 86.34 | 86.34 | 86.34 |
| refactor test-code all | 100.00 | 100.00 | job succeeded (100) |

### Probe Execution

No `scripts/*/tests/probe-*.sh` exists and no plan declares one. Step 7c: SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PORT-04 | 25-01, 02, 03, 05 | four red checkers split by concern, files under 500 lines, no planning ids in comments | SATISFIED | truth 4 |
| GATE-02 | 25-03, 25-06 | each open evasion caught or recorded as a ceiling with its reason | SATISFIED (Lars to confirm D-11) | truth 6 |
| GATE-03 | 25-07 | pins clause case with prompt, graders, port-test count, gate red on clause removal | SATISFIED | truth 7 |
| PORT-01 (red half) | 25-01..05 | no `.mjs`, erasable TS with tests | red half delivered; closes in Phase 26 | truth 1 |
| PORT-02 (red half) | 25-01..05 | mutate scope, score 100 in CI | scope delivered and every red shard reports a score; 100 is Phase 26 | truths 2, 3 |

No orphaned requirement: REQUIREMENTS.md maps PORT-04, GATE-02 and GATE-03 to Phase 25, and plans claim all three.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `tools/workspace-layout.test.ts` | 175-177 | the guard climbs four folders to the repository root, which holds only while the workspace sits at `.claude/skills/<name>` and the sandbox at `.stryker-tmp/<name>/sandbox-X` | INFO | a copy at another depth makes `readFileSync` in the new root test throw, so the failure is loud, not a silent pass; `stryker.base.ts` documents the same depth assumption |
| `tools/workspace-layout.test.ts` | 179-181 | the new root test checks that the root holds this file, which a sandbox copy would also satisfy | INFO | it guards a missing root, not a wrong one; CI run 48436827544 is the evidence that the root is the checkout |
| `selfcheck-routing.ts`, `variants/build-variants.ts` | - | 620 and 590 lines | INFO | outside the four checkers PORT-04 names; not a requirement here |
| scaffold-phrases tests, per-file.test.ts | - | `TODO`/`TBD` strings | INFO | detector test data, not debt markers |

The earlier BLOCKER (size rule reading the instrumented file) is resolved. `rg -n 'TBD|FIXME|XXX|TODO|HACK'` on
`workspace-layout.test.ts` exits 1. The allowlist-inversion scan of `git diff 2f6d3cdb HEAD` found no email-shaped
token other than the public contact. The only hit is the milestone file name `tddux@0.1.0-MILESTONE-REVIEW.md`.
Author and committer of every commit since 2f6d3cdb are the public contact.

### Human Verification Required

### 1. Reviewer-B finding 1 stays a ceiling

**Test:** Lars reads the D-11 record (floors.ts comment beside `coverageFloor`, FUT-RED-ASKS in REQUIREMENTS.md,
25-06-SUMMARY GATE-02 table) and decides.
**Expected:** Lars confirms the ceiling and FUT-RED-ASKS deferral for 0.1.1, or asks for a plan that adds the routing
wording, corpus cases and eval prompts.
**Why human:** a product decision 25-CONTEXT.md D-11 left to Lars; no ruling is recorded in `.planning/` as of this
re-verification.

### Gaps Summary

No gaps remain. b56dfbf9 points the layout guard's real-tree legs at the checked-out workspace. Stryker's sandbox sits
as deep below the repository root as the workspace does, so the guard now reads the original sources there, not the
instrumented copies. Workspace mutation run 48436827544 on that commit reports a score for every red shard, evasions
included (52.77), which meets success criterion 1 under D-06. The other six truths did not regress: only that test file
changed in code, and the red check, gate, evasion suite and port-case test pass at HEAD. The status is human_needed
only because the D-11 product decision on reviewer-B finding 1 still waits for Lars.

---

_Verified: 2026-12-10T00:33:44Z_
_Verifier: Claude (gsd-verifier)_
