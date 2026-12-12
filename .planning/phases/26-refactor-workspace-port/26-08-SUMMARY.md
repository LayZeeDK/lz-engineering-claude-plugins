---
phase: 26-refactor-workspace-port
plan: 08
subsystem: workspace-mutation-ci
status: complete
tags: [ci, stryker, mutation-baseline, github-actions]
requires: [26-07]
provides:
  - "the per-row Workspace mutation baseline on e4a8b4ea (run 48468767426) that plans 09-18 start from"
  - "Evals check, Evals mutation and Names check green on the ported tree"
affects: [26-09, 26-10, 26-11, 26-12, 26-13, 26-14, 26-15, 26-16, 26-17, 26-18]
requirements-completed: [PORT-02]
tech-stack:
  added: []
  patterns:
    - "per-row baseline read from each row's json artifact with one jq program: totals by status, score, and survived / no-coverage counts per file"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-08-SUMMARY.md
  modified: []
decisions:
  - "no second push: the orchestrator's push of e4a8b4ea already started every workflow, and every Workspace mutation row on it finished with a score, so Task 2 had nothing to fix"
  - "no row split: the longest row (refactor src rest) took 52m15s, 38 minutes under the 90-minute limit and outside the 15-minute margin"
metrics:
  duration: "~55 min (mostly CI wait)"
  started: 2026-12-10T04:01:49Z
  completed: 2026-12-10T04:57:00Z
  tasks: 2
  files: 1
actuals:
  tokens: 4000
  tasks: 2
  commits: 0
plan_head_before: e4a8b4ea09949185609916228d0ed457ea1e3466
plan_head_after: e4a8b4ea09949185609916228d0ed457ea1e3466
coverage:
  - deliverable: "every Workspace mutation row on the pushed commit finishes with a score"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48468767426 --log-failed | rg -a -c 'Final mutation score' (11 lines for 11 failed jobs; the 12th job succeeded)", status: pass }
  - deliverable: "Evals check, Evals mutation and Names check green on the last pushed commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run list -b gsd/tddux-0.1.1 filtered to headSha e4a8b4ea: Evals check x2, Names check x2, Evals mutation all success", status: pass }
  - deliverable: "thresholds untouched"
    human_judgment: false
    verification:
      - { kind: command, ref: "git diff 9ba378ad -- both stryker.base.ts (0 lines)", status: pass }
  - deliverable: "per-row baseline table"
    human_judgment: false
    verification:
      - { kind: command, ref: "jq over the 12 mutation-report artifacts of run 48468767426", status: pass }
---

# Phase 26 Plan 08: first CI round and per-row mutation baseline Summary

The ported tree at e4a8b4ea ran through CI once: all 12 Workspace mutation rows finished and printed a
`Final mutation score` (11 below 100, refactor test-code at 100), no row failed for any other reason, and Evals check,
Evals mutation and Names check all concluded `success`. The table below is the baseline plans 09 to 18 work from.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Push the ported tree and record the per-row baseline | none (no code change) | local gates green; CI run read row by row |
| 2 | Fix every non-score failure until each row finishes with a score | none (no code change) | no non-score failure existed |

## Local gates (before reading CI)

- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0; then
  `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0 (one after the other). Both print
  `check-no-new-js: 0 new, 0 stale`.
- `capture.ts --check baseline/ported`: `capture: 40 same, 0 differ`.
- `git ls-files .claude/skills | rg -c '\.(mjs|js)$'`: exit 1.
- `rg -c '&&node'` exits 1 in both workspace package.json files; no `.ts` followed directly by another name in any of
  the three check scripts.

## CI runs on e4a8b4ea (the orchestrator's push; this plan pushed nothing)

| Workflow | Run id | Event | Conclusion |
|----------|--------|-------|------------|
| Workspace mutation | 48468767426 | push | failure (score-only, see below) |
| Evals mutation | 48468767475 | push | success (10 rows; longest src a, 22m03s) |
| Evals check | 48468767435 | push | success |
| Evals check | 48468772983 | pull_request | success |
| Names check | 48468767649 | push | success |
| Names check | 48468773128 | pull_request | success |

## Workspace mutation baseline (run 48468767426)

Score is Stryker's printed `Final mutation score`. Scored = killed + timeout + survived + no coverage; Total also counts
CompileError, RuntimeError and Ignored. Every failed row's class is `score` (finished below 100 with mutants).

| Row | Conclusion | Class | Score | Total | Scored | Killed | Timeout | Survived | No cov | Other | Duration |
|-----|------------|-------|-------|-------|--------|--------|---------|----------|--------|-------|----------|
| red src rest | failure | score | 73.54 | 3323 | 2680 | 1969 | 2 | 460 | 249 | CE 642, Ign 1 | 27m24s |
| red src references | failure | score | 72.69 | 653 | 487 | 354 | 0 | 133 | 0 | CE 166 | 4m37s |
| red src routing | failure | score | 83.04 | 854 | 678 | 553 | 10 | 112 | 3 | CE 176 | 13m22s |
| red src gate | failure | score | 93.90 | 1586 | 1344 | 1262 | 0 | 75 | 7 | CE 242 | 12m36s |
| red src evasions | failure | score | 52.77 | 1051 | 904 | 469 | 8 | 423 | 4 | CE 147 | 8m57s |
| red src grading | failure | score | 87.37 | 666 | 491 | 425 | 4 | 62 | 0 | CE 171, RE 4 | 4m24s |
| red test-code all | failure | score | 99.88 | 861 | 837 | 836 | 0 | 1 | 0 | CE 20, RE 4 | 5m59s |
| refactor src rest | failure | score | 83.89 | 1335 | 1049 | 828 | 52 | 105 | 64 | CE 285, Ign 1 | 52m15s |
| refactor src catalog | failure | score | 73.90 | 1271 | 1069 | 790 | 0 | 189 | 90 | CE 202 | 10m02s |
| refactor src links | failure | score | 77.61 | 1257 | 1014 | 787 | 0 | 146 | 81 | CE 243 | 7m19s |
| refactor src e2e | failure | score | 78.77 | 1605 | 1201 | 937 | 9 | 184 | 71 | CE 404 | 9m16s |
| refactor test-code all | success | - | 100 | 586 | 585 | 585 | 0 | 0 | 0 | CE 1 | 3m45s |

Total survived + no coverage across rows: 2151 + 570 = 2721.

### Survivors per file (survived S / no coverage NC)

Artifacts are `mutation-report-<workspace>-<config>-<shard>` on run 48468767426; the list per mutant comes from the
jq command in the plan's CI loop step 5.

**red src rest:** check-evals.ts 89 S / 43 NC; extract-samples.ts 29 / 11; grade-routing.ts 2 / 0;
selfcheck-routing.ts 64 / 80; tools/check-red-references.ts 11 / 8; tools/lib/package-links.ts 20 / 2;
tools/lib/pipe-table.ts 35 / 3; tools/lib/provenance-honesty.ts 12 / 3; tools/lib/row-guards.ts 19 / 3;
tools/lib/section-body.ts 1 / 0; treatment/build-treatment.ts 57 / 32; variants/build-variants.ts 121 / 64.

**red src references:** tools/red-references/files.ts 105 / 0; per-file.ts 4 / 0; provenance.ts 9 / 0;
roster.ts 2 / 0; shipped-tree.ts 13 / 0.

**red src routing:** tools/lib/routing/branches.ts 1 / 0; case-routing.ts 12 / 0; destinations.ts 38 / 0;
regions.ts 26 / 3; vocabulary.ts 35 / 0.

**red src gate:** tools/routing-gate/bindings.ts 1 / 2; citations.ts 14 / 0; claims.ts 2 / 0; context.ts 2 / 0;
contradictions.ts 9 / 1; descriptions.ts 1 / 0; exhaustive.ts 3 / 1; floors.ts 6 / 0; handoffs.ts 5 / 1;
intro.ts 9 / 0; mode-gates.ts 11 / 1; single-axis.ts 12 / 1.

**red src evasions:** tools/check-rgr-routing.evasions.ts 12 / 0; tools/evasions/attack-entries.ts 285 / 0;
run.ts 13 / 4; shape.ts 4 / 0; surface-entries.ts 109 / 0.

**red src grading:** tools/grading/artifact.ts 6 / 0; extract.ts 45 / 0; grade.ts 4 / 0; judge-blinding.ts 7 / 0.

**red test-code all:** tools/lib/package-links.test.ts 1 / 0.

**refactor src rest:** check-evals.ts 59 / 33; extract-samples.ts 25 / 10; tools/check-hygiene.ts 10 / 15;
tools/lib/erasable-fences.ts 6 / 5; tools/lib/section-body.ts 1 / 0; tools/verify-scaffold.ts 4 / 1.

**refactor src catalog:** tools/check-catalog.ts 31 / 20; tools/check-extra-patterns.ts 45 / 23;
tools/check-gof.ts 49 / 23; tools/check-kerievsky.ts 49 / 23; tools/lib/catalog-walk.ts 15 / 1.

**refactor src links:** tools/check-backing.ts 24 / 14; tools/check-crossrefs.ts 13 / 17;
tools/check-functional.ts 81 / 19; tools/check-principles.ts 3 / 14; tools/check-smells.ts 25 / 17.

**refactor src e2e:** e2e-nx/args.ts 1 / 0; arms.ts 1 / 0; command.ts 12 / 0; output.ts 20 / 0; run-e2e.ts 16 / 10;
run-loop.ts 75 / 46; suite.ts 6 / 0; synthetic-base.ts 35 / 8; transcript.ts 18 / 7.

**refactor test-code all:** none.

## Verification

- Task 1 verify: the run list filtered to `headSha` e4a8b4ea shows a `Workspace mutation` line and every run
  `completed`.
- Task 2 verify: `--log-failed` of run 48468767426 holds 11 `Final mutation score` lines for the 11 failed jobs; the
  non-Workspace-mutation runs on e4a8b4ea are all `success`; both workspace checks exit 0.
- Acceptance: `git diff 9ba378ad -- .claude/skills/tddux-red-workspace/stryker.base.ts .claude/skills/tddux-refactor-workspace/stryker.base.ts`
  prints nothing; both files keep `thresholds: { high: 100, low: 100, break: 100 }`.
- The same score lines appeared in the cancelled run 48466142524 on 546220a4 for every row that finished there, so the
  scores are stable across plan 07's changes except refactor e2e (72.69 there, 78.77 here) and the two rest rows, which
  did not finish there.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Plan wording] No push from this plan**
- **Issue:** the plan's CI loop starts with a commit and a push, but Task 1 changes no file and the orchestrator had
  already pushed e4a8b4ea, which started all four workflows. A push of an empty commit would have cancelled the running
  Workspace mutation round.
- **Fix:** read the runs on e4a8b4ea instead. **Commit:** none.

**2. [Plan wording] Task 2 made no change**
- **Issue:** Task 2 lists files to change for non-score failures; there were none (no sandbox test failure,
  type-check error, zero-mutant row or timeout), and Evals check and Evals mutation were already green.
- **Fix:** none needed; the table above is the final run. **Commit:** none.

**Total deviations:** 2 (both plan wording). **Impact:** none on the gate; the baseline is the orchestrator's push.

## Deferred

- `tools/evals/package.json` `check` has `copies.test.ts guard-controls.test.ts &&node check-cases.ts` (no space
  after `&&`, from eea723b7). The shell runs it correctly and the `&&node` rule names the workspace package.json files
  only, so it stays; a later edit of that script can add the space.
- refactor src rest is the slowest row at 52m15s; a plan that adds many mutants to it should watch the 75-minute mark.

## Known Stubs

None.

## Threat Flags

None. T-26-20: nothing was committed except this SUMMARY (allowlist scan run on its staged diff); T-26-21: thresholds
and mutate patterns unchanged; T-26-22: artifacts went to the session scratchpad and were read with jq only.

## Self-Check: PASSED

- FOUND: .planning/phases/26-refactor-workspace-port/26-08-SUMMARY.md (contains `Final mutation score`, ASCII only)
- Runs 48468767426, 48468767475, 48468767435, 48468772983, 48468767649, 48468773128 all on headSha e4a8b4ea and
  `completed`.
- No task commit to check: the plan changed no code (ledger e4a8b4ea..HEAD = 0 before this SUMMARY's commit).
