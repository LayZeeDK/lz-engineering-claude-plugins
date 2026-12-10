---
phase: 25-red-workspace-port-and-routing-gate
verified: 2026-12-10T00:02:17Z
status: gaps_found
score: 6/7 must-haves verified
covered_files: [".claude/skills/tddux-red-workspace/check-evals.test.ts",".claude/skills/tddux-red-workspace/check-evals.ts",".claude/skills/tddux-red-workspace/e2e-rgr-routing/RUN-GATE.md",".claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c10-tests-for-working-code.md",".claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json",".claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json",".claude/skills/tddux-red-workspace/extract-samples.test.ts",".claude/skills/tddux-red-workspace/extract-samples.ts",".claude/skills/tddux-red-workspace/fixtures-routing/fixtures.json",".claude/skills/tddux-red-workspace/grade-routing.test.ts",".claude/skills/tddux-red-workspace/grade-routing.ts",".claude/skills/tddux-red-workspace/package.json",".claude/skills/tddux-red-workspace/provenance/principle-backing-sources.md",".claude/skills/tddux-red-workspace/selfcheck-routing.test.ts",".claude/skills/tddux-red-workspace/selfcheck-routing.ts",".claude/skills/tddux-red-workspace/stryker.config.ts",".claude/skills/tddux-red-workspace/tools/check-red-references.test.ts",".claude/skills/tddux-red-workspace/tools/check-red-references.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.test.ts",".claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts",".claude/skills/tddux-red-workspace/tools/check-variants.test.ts",".claude/skills/tddux-red-workspace/tools/check-variants.ts",".claude/skills/tddux-red-workspace/tools/evasions/attack-entries.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/attack-entries.ts",".claude/skills/tddux-red-workspace/tools/evasions/run.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/run.ts",".claude/skills/tddux-red-workspace/tools/evasions/shape.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/shape.ts",".claude/skills/tddux-red-workspace/tools/evasions/surface-entries.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/surface-entries.ts",".claude/skills/tddux-red-workspace/tools/evasions/targets.test.ts",".claude/skills/tddux-red-workspace/tools/evasions/targets.ts",".claude/skills/tddux-red-workspace/tools/grading/artifact.test.ts",".claude/skills/tddux-red-workspace/tools/grading/artifact.ts",".claude/skills/tddux-red-workspace/tools/grading/extract.test.ts",".claude/skills/tddux-red-workspace/tools/grading/extract.ts",".claude/skills/tddux-red-workspace/tools/grading/grade.test.ts",".claude/skills/tddux-red-workspace/tools/grading/grade.ts",".claude/skills/tddux-red-workspace/tools/grading/judge-blinding.test.ts",".claude/skills/tddux-red-workspace/tools/grading/judge-blinding.ts",".claude/skills/tddux-red-workspace/tools/lib/is-main.test.ts",".claude/skills/tddux-red-workspace/tools/lib/is-main.ts",".claude/skills/tddux-red-workspace/tools/lib/package-links.test.ts",".claude/skills/tddux-red-workspace/tools/lib/package-links.ts",".claude/skills/tddux-red-workspace/tools/lib/pipe-table.test.ts",".claude/skills/tddux-red-workspace/tools/lib/pipe-table.ts",".claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.test.ts",".claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.ts",".claude/skills/tddux-red-workspace/tools/lib/report.test.ts",".claude/skills/tddux-red-workspace/tools/lib/report.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/branches.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/branches.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/case-routing.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/case-routing.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/destinations.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/regions.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/regions.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/surfaces.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/surfaces.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.test.ts",".claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.ts",".claude/skills/tddux-red-workspace/tools/lib/row-guards.test.ts",".claude/skills/tddux-red-workspace/tools/lib/row-guards.ts",".claude/skills/tddux-red-workspace/tools/lib/scaffold-phrases.test.ts",".claude/skills/tddux-red-workspace/tools/lib/scaffold-phrases.ts",".claude/skills/tddux-red-workspace/tools/lib/section-body.test.ts",".claude/skills/tddux-red-workspace/tools/lib/section-body.ts",".claude/skills/tddux-red-workspace/tools/red-references/cross-skill.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/cross-skill.ts",".claude/skills/tddux-red-workspace/tools/red-references/files.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/files.ts",".claude/skills/tddux-red-workspace/tools/red-references/per-file.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/per-file.ts",".claude/skills/tddux-red-workspace/tools/red-references/provenance.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/provenance.ts",".claude/skills/tddux-red-workspace/tools/red-references/roster.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/roster.ts",".claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.test.ts",".claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.ts",".claude/skills/tddux-red-workspace/tools/rgr-cases.json",".claude/skills/tddux-red-workspace/tools/routing-gate/bindings.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/bindings.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/citations.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/citations.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/claims.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/claims.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/context.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/descriptions.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/descriptions.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/floors.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/intro.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/intro.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/tie-break.test.ts",".claude/skills/tddux-red-workspace/tools/routing-gate/tie-break.ts",".claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts",".claude/skills/tddux-red-workspace/treatment/build-treatment.test.ts",".claude/skills/tddux-red-workspace/treatment/build-treatment.ts",".claude/skills/tddux-red-workspace/tsconfig.tools.json",".claude/skills/tddux-red-workspace/variants/build-variants.test.ts",".claude/skills/tddux-red-workspace/variants/build-variants.ts",".claude/skills/tddux-refactor-workspace/check-evals.test.ts",".claude/skills/tddux-refactor-workspace/check-evals.ts",".claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.mjs",".claude/skills/tddux-refactor-workspace/extract-samples.test.ts",".claude/skills/tddux-refactor-workspace/extract-samples.ts",".claude/skills/tddux-refactor-workspace/package.json",".claude/skills/tddux-refactor-workspace/stryker.config.ts",".claude/skills/tddux-refactor-workspace/tools/check-backing.mjs",".claude/skills/tddux-refactor-workspace/tools/check-catalog.mjs",".claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.mjs",".claude/skills/tddux-refactor-workspace/tools/check-functional.mjs",".claude/skills/tddux-refactor-workspace/tools/check-gof.mjs",".claude/skills/tddux-refactor-workspace/tools/check-hygiene.mjs",".claude/skills/tddux-refactor-workspace/tools/check-kerievsky.mjs",".claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt",".claude/skills/tddux-refactor-workspace/tools/lib/scaffold-phrases.test.ts",".claude/skills/tddux-refactor-workspace/tools/lib/scaffold-phrases.ts",".claude/skills/tddux-refactor-workspace/tools/lib/section-body.test.ts",".claude/skills/tddux-refactor-workspace/tools/lib/section-body.ts",".claude/skills/tddux-refactor-workspace/tsconfig.tools.json",".github/workflows/evals-mutation.yml",".github/workflows/workspace-mutation.yml",".planning/phases/25-red-workspace-port-and-routing-gate/25-01-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-01-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-02-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-02-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-03-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-03-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-04-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-04-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-05-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-05-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-06-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-06-SUMMARY.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-07-PLAN.md",".planning/phases/25-red-workspace-port-and-routing-gate/25-07-SUMMARY.md","evals/tddux/routing/routing-c10/graders/owner-fired.md","evals/tddux/routing/routing-c10/graders/quiet-tddux-refactor.md","evals/tddux/routing/routing-c10/graders/quiet-tddux-tpp.md","evals/tddux/routing/routing-c10/prompt.md","tools/evals/copies.test.ts","tools/evals/guard-controls.test.ts","tools/evals/port-cases.test.ts"]
covered_digest: "v4:sha256:1f9259542bfb43785f425147455964eef7c132568100f56b750a8090a2f842ae"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "The Workspace mutation CI workflow reports the tddux-red workspace's score (success criterion 1; D-06 lets the score sit below 100 but requires a reported score)"
    status: partial
    reason: >-
      At HEAD 2f6d3cdb (Workspace mutation run 48434726167) the `src evasions` shard never reaches mutation: Stryker's
      initial test run fails on the layout guard's real-tree leg ("the red workspace has a test beside every source and
      no split-checker finding") with `tools/evasions/run.ts: 511 lines, a split checker file stays under 500`. run.ts
      is 232 lines on disk; inside the Stryker sandbox the guard reads the instrumented copy. The guard runs in the
      sandbox by design (25-01), and review fix WR-05 (fd6f1a65) added `tools/evasions` to `splitCheckers`, so the
      evasions shard now dies before it can report a score. The run before the review fixes (48428319729, c242498b)
      reported a score for every shard, evasions included (47.85).
    artifacts:
      - path: ".claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts"
        issue: "The 500-line rule counts lines of whatever file is on disk, which under Stryker is the instrumented source; any split-checker file whose instrumented copy reaches 500 lines fails the dry run of the shard that mutates it"
      - path: ".github/workflows/workspace-mutation.yml"
        issue: "The `evasions` shard row is correct, but its run exits in the dry run with no score"
    missing:
      - "Make the layout guard's line-count leg read the source as written, not Stryker's instrumented copy (for example skip the size and planning-id legs when the file carries Stryker's instrumentation marker, or run the size rule outside the Stryker test list), so every red src shard reaches mutation"
      - "A Workspace mutation run on the fixed commit in which every red src shard prints a `Final mutation score` line"
human_verification:
  - test: "Lars decides whether reviewer-B finding 1 (tddux-red branch (a) does not route the stance, test-shape and right-reason asks its description promises) stays a recorded ceiling for 0.1.1, deferred as FUT-RED-ASKS, or is closed in this milestone by a later plan that changes shipped skill text"
    expected: "Lars confirms the D-11 default (ceiling plus FUT-RED-ASKS, no SKILL.md change) or asks for a closing plan"
    why_human: "D-11 applied a default to a product question that 25-CONTEXT.md puts to Lars in the AFK morning report; no ruling from Lars is recorded yet, and closing it changes shipped skill behaviour, which the milestone excludes"
---

# Phase 25: Red workspace port and routing gate Verification Report

**Phase Goal:** The tddux-red workspace runs only erasable TypeScript with a test beside each script, its routing
checkers are split by concern, and every open routing-gate evasion is caught or recorded as a ceiling with its reason.
**Verified:** 2026-12-10T00:02:17Z (HEAD 2f6d3cdb)
**Status:** gaps_found
**Re-verification:** No -- initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | No `.mjs` file is left in `.claude/skills/tddux-red-workspace/`; every script is erasable TypeScript that Node.js runs directly, with a `.test.ts` beside it (SC1, red half of PORT-01) | VERIFIED | `git ls-files .claude/skills/tddux-red-workspace \| rg '\.(mjs\|js\|cjs)$'` exit 1 (positive control: 125 tracked `.ts`); `rg --files -uu -g '*.mjs'` on disk outside node_modules exit 1. `tsconfig.tools.json` sets `erasableSyntaxOnly` and `noUncheckedIndexedAccess`; the check chain runs every script as `node <file>.ts`. A per-file loop found a `.test.ts` beside every tracked non-test `.ts` except kata fixtures and the three Stryker configs, which are not scripts. The layout guard's real-tree leg enforces this and passes in the red check |
| 2 | Each ported script sits inside the workspace's Stryker `mutate` scope (SC1, red half of PORT-02) | VERIFIED | `stryker.config.ts` mutate: `*.ts`, `tools/*.ts`, `tools/lib/*.ts`, `tools/lib/routing/*.ts`, `tools/routing-gate/*.ts`, `tools/evasions/*.ts`, `tools/red-references/*.ts`, `tools/grading/*.ts`, `variants/*.ts`, `treatment/*.ts`, minus tests and configs. `mutateScopeFindings` (read from that line) and `shardFindings` (one CI shard per source, WR-08) pass in the red check |
| 3 | The Workspace mutation CI workflow reports the workspace's score (SC1; D-06 accepts below 100) | FAILED (partial) | Run 48428319729 (c242498b, all seven plans in) reported every shard. Run 48434726167 (HEAD): `src evasions` dies in Stryker's initial test run on `tools/evasions/run.ts: 511 lines, a split checker file stays under 500` (the instrumented copy), so no score for `tools/evasions/` and the evasion entry file. See Gaps |
| 4 | `check-rgr-routing`, `check-red-references`, `routing-parse` and `grade-routing` are split by concern into files under 500 lines each, with no planning ids in their comments (SC2, PORT-04) | VERIFIED | Entries: check-rgr-routing.ts 84, check-red-references.ts 151, grade-routing.ts 103 (evasion entry 93). Every non-test `.ts` in `tools/routing-gate`, `tools/red-references`, `tools/lib/routing`, `tools/grading`, `tools/evasions` is under 500 (largest attack-entries.ts 362). An independent `rg` for OPEN-n, `XX-NN` ids, `Phase N`, `NN-NN` plan ids and `.planning` on comment lines of those files exits 1 (positive control: 15 comment lines in floors.ts). The layout guard checks size and ids and passes |
| 5 | The routing gate and its self-test pass on the same corpus as before the split (SC2) | VERIFIED | Independently re-run: `git archive` of 850c9cba (pre-port `.mjs`) and 74e9ac22 (end of port, before evasion work) into scratch folders; `check-rgr-routing.mjs` and `check-rgr-routing.ts` both exit 0 and their 190-line stdout is byte-identical (`9 corpus cases`). The pre-port `check-rgr-routing.selftest.mjs` exits 0; its legs now live in `tools/routing-gate/*.test.ts` and `tools/lib/routing/*.test.ts`, which pass (636/636 in the red check). Committed captures `baseline/before` and `baseline/ported` are identical on all 7 compared outputs |
| 6 | Each open evasion (F2/OPEN-10, F4/OPEN-12, F5 with M14b, OPEN-8b, 8c, 8e, 8f, reviewer-B finding 1) is caught or recorded as a ceiling with its reason, and the suite's recorded open count matches what it measures (SC3, GATE-02) | VERIFIED | `--list`: `45 entries -- 38 caught, 0 open, 7 ceiling.`; full run `SUMMARY: EVASIONS GREEN -- 38 CAUGHT, 0 OPEN, 7 unclosable CEILING, 0 unexplained`, exit 0. F2, F4, F5, M14b, M6, M10, M11 caught; ceilings F4b (OPEN-12), M10b (OPEN-8b), M11c (OPEN-8c) carry written reasons; the shape check rejects an empty `ceiling` reason and an empty `expect` label (D-08, guard-controls C5 passes). OPEN-8e: tests import `corpusFloorOk`, `scanFloorOk`, `hopsOrderedOk`, `flatten` from the gate and no test restates them; `numberedItem(..., 2)` legs at regions.test.ts 103/111. OPEN-8f: `rg 'MEASURED live sites\|parse to zero' tools` exit 1. Reviewer-B finding 1: ceiling comment beside `coverageFloor` in floors.ts plus FUT-RED-ASKS in REQUIREMENTS.md; this is the D-11 default, routed to Lars below |
| 7 | A routing eval case pins the "pins" clause of branch (a): prompt and graders, the port test's case count includes it, and removing the clause from `tddux-tpp`'s SKILL.md in a scratch copy turns the gate red (SC4, GATE-03) | VERIFIED | c10 in `tools/rgr-cases.json`, `e2e-rgr-routing/prompts/c10-tests-for-working-code.md`, and `evals/tddux/routing/routing-c10/` (prompt plus owner-fired, quiet-tddux-tpp, quiet-tddux-refactor graders). `tools/evals/port-cases.test.ts` asserts `length: 10`; 31/31 pass. Independent control (scratch copy of `plugins/` plus the corpus, gate pointed there by `RGR_ROUTING_ROOT`): unedited copy exit 0, 0 FAIL; with the 82-char clause removed from tddux-tpp SKILL.md exit 1, `[FAIL] [cls-01] exhaustive -- tpp-step1 routes c10 -- no branch on this surface routes it to tddux-red`. PIN1-PIN4 make the same removal permanent for all four copies, all `[CAUGHT  ]` |

**Score:** 6/7 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `tools/check-rgr-routing.ts` + `tools/routing-gate/*.ts` (13 modules) | thin gate entry over rule families | VERIFIED | 84-line entry; each module has a test; gate GREEN, 180 PASS rows |
| `tools/lib/routing/*.ts` (6 modules) | split routing parser | VERIFIED | each with a test; imported by the gate, check-variants and the grader |
| `tools/check-red-references.ts` + `tools/red-references/*.ts` (6) | split reference checker | VERIFIED | `SUMMARY: RED-REFS GREEN` in the red check |
| `grade-routing.ts` + `tools/grading/*.ts` (4) | split grader, self-check flag removed (D-13) | VERIFIED | `node grade-routing.ts --selfcheck` prints only the usage line |
| `tools/check-rgr-routing.evasions.ts` + `tools/evasions/*.ts` (5) | evasion suite | VERIFIED | GREEN 38/0/7 |
| `tools/workspace-layout.test.ts` | test-beside, size, planning-id, mutate-scope and shard guards | VERIFIED (with gap 1) | substantive; its size leg is what breaks the evasions shard under Stryker |
| `.github/workflows/workspace-mutation.yml` | sharded red mutation | VERIFIED | shards rest, references, routing, gate, evasions, grading, test-code |
| `evals/tddux/routing/routing-c10/` | GATE-03 eval case | VERIFIED | 4 tracked files |
| `.planning/phases/25-.../baseline/{before,ported}/` | D-14 captures | VERIFIED | 7 compared outputs identical |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| red `package.json` `check` | every `.test.ts`, the gate, the evasion suite | `&&` chain | CONNECTED | chain lists 54 test files; red check exit 0 |
| evasion suite | gate | spawn with `RGR_ROUTING_ROOT` on a temp copy | CONNECTED | suite GREEN; my own `RGR_ROUTING_ROOT` control reproduces a FAIL |
| `tools/evals/guard-controls.test.ts` | `.ts` evasion suite and entry tables | file edits on temp copies | CONNECTED | 17/17 pass |
| `tools/evals/copies.test.ts` | shared files in both workspaces | byte and region compare | CONNECTED | 37/37 pass |
| `stryker.config.ts` mutate | every red source | folder patterns | CONNECTED | mutate-scope leg passes |
| Workspace mutation shard `evasions` | `tools/evasions/*.ts` score | Stryker run | NOT CONNECTED at HEAD | dry run fails on the layout guard (gap 1) |

### Data-Flow Trace (Level 4)

Not applicable: the phase ships check scripts, not rendered data. The equivalent trace is truth 5 (pre and post split
gate output byte-identical) and truth 7 (a real clause removal flows through to a FAIL row).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Red workspace check | `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | exit 0; node:test 636 pass, 0 fail; `check-no-new-js: 0 new, 0 stale`; RED-REFS, RGR-ROUTING (10 cases), EVASIONS, variants, routing selfcheck, RED-SAMPLES GREEN; check-evals OK | PASS |
| Refactor workspace check | `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` | exit 0; node:test 123 pass, 0 fail; catalog checkers GREEN | PASS |
| Routing gate | `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts` | exit 0; 180 PASS, 0 FAIL; `RGR-ROUTING GREEN -- 10 corpus cases` | PASS |
| Evasion suite | `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts` | exit 0; `EVASIONS GREEN -- 38 CAUGHT, 0 OPEN, 7 unclosable CEILING, 0 unexplained` | PASS |
| Pre/post split gate output | gate at 850c9cba (`.mjs`) vs 74e9ac22 (`.ts`) from `git archive` | both exit 0; stdout byte-identical | PASS |
| Pins clause control | scratch copy, clause removed from tddux-tpp SKILL.md, gate via `RGR_ROUTING_ROOT` | exit 0 unedited, exit 1 edited with `tpp-step1 routes c10` FAIL | PASS |
| Single test files | `node --test tools/evals/port-cases.test.ts`, `copies.test.ts`, `guard-controls.test.ts` | 31/31, 37/37, 17/17 | PASS |
| No shipped change | `git diff --stat 850c9cba -- plugins` | empty | PASS |

### Mutation (Workspace mutation CI, branch gsd/tddux-0.1.1)

Read with `gh run list` / `gh run view` / job logs; Stryker was not run locally. Every shard runs with
`thresholds.break: 100`, so a reported score below 100 shows as a failed job (allowed by D-06).

| Shard | Run 48428319729 (c242498b, completed) | Run 48434726167 (HEAD 2f6d3cdb, in progress at 00:04Z) |
|-------|------|------|
| red src rest | 73.35 | in progress (dry run passed) |
| red src references | 72.69 | 72.69 |
| red src routing | 82.94 | in progress (dry run passed) |
| red src gate | 93.67 | in progress (dry run passed) |
| red src evasions | 47.85 | NO SCORE: initial test run failed (layout guard, `tools/evasions/run.ts: 511 lines`) |
| red src grading | 87.37 | 87.37 |
| red test-code all | 99.88 | 99.88 |
| refactor src all | 86.34 | 86.34 |
| refactor test-code all | 100.00 | 100.00 |

### Probe Execution

No `scripts/*/tests/probe-*.sh` exists and no plan declares one. Step 7c: SKIPPED. The phase's own behaviour-equality
tool (`baseline/capture.ts`) was not re-run against `baseline/ported` because the gate and suite output changed by
design after plan 05 (c10, new rules); truth 5 was proven by the archive re-run instead.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PORT-04 | 25-01, 02, 03, 05 | four red checkers split by concern, files under 500 lines, no planning ids in comments | SATISFIED | truth 4 |
| GATE-02 | 25-03, 25-06 | each open evasion caught or recorded as a ceiling with its reason | SATISFIED (Lars to confirm D-11) | truth 6 |
| GATE-03 | 25-07 | pins clause case with prompt, graders, port-test count, gate red on clause removal | SATISFIED | truth 7 |
| PORT-01 (red half) | 25-01..05 | no `.mjs`, erasable TS with tests | red half delivered; closes in Phase 26 | truth 1 |
| PORT-02 (red half) | 25-01..05 | mutate scope, score 100 in CI | scope delivered; score reported except the evasions shard at HEAD; 100 is Phase 26 | truths 2, 3 |

No orphaned requirement: REQUIREMENTS.md maps PORT-04, GATE-02 and GATE-03 to Phase 25, and plans claim all three.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `tools/workspace-layout.test.ts` | 74-76 | size rule reads the instrumented file under Stryker | BLOCKER | evasions shard reports no score (gap 1) |
| `selfcheck-routing.ts`, `variants/build-variants.ts` | - | 620 and 590 lines | INFO | outside the four checkers PORT-04 names; not a requirement here |
| scaffold-phrases tests, per-file.test.ts | - | `TODO`/`TBD` strings | INFO | detector test data, not debt markers |

The allowlist-inversion email scan over every file changed since 850c9cba found no email-shaped token other than the
public contact (the only hits were `<name>@<version>` milestone file names); commit author and committer of all 46
phase commits are the public contact.

### Human Verification Required

### 1. Reviewer-B finding 1 stays a ceiling

**Test:** Lars reads the D-11 record (floors.ts comment beside `coverageFloor`, FUT-RED-ASKS in REQUIREMENTS.md,
25-06-SUMMARY GATE-02 table) and decides.
**Expected:** Lars confirms the ceiling and FUT-RED-ASKS deferral for 0.1.1, or asks for a plan that adds the routing
wording, corpus cases and eval prompts.
**Why human:** a product decision 25-CONTEXT.md D-11 left to Lars; no ruling is recorded.

### Gaps Summary

One gap, from one root cause introduced after execution: review fix WR-05 split the evasion suite into
`tools/evasions/` and added that folder to the layout guard's split list. The layout guard runs inside Stryker's
sandbox, where it counts lines of the instrumented source; `tools/evasions/run.ts` (232 lines) becomes 511 lines
there, so the `src evasions` shard fails its initial test run and reports no score. Before the review fixes every red
shard reported a score. Phase 26's 100-in-CI criterion cannot be met while this holds, but the gap is a regression of
this phase and Phase 26 does not name it, so it is not deferred. The rest of the goal holds in the codebase: no `.mjs`
left, a test beside every script, the four checkers split under 500 lines with clean comments and unchanged gate
output, every open evasion caught or recorded with a reason (one decision pending with Lars), and the pins clause
pinned by c10 with a measured red control.

---

_Verified: 2026-12-10T00:02:17Z_
_Verifier: Claude (gsd-verifier)_
