---
phase: "25"
slug: "red-workspace-port-and-routing-gate"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase section 6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-09"
audited: "2026-12-10"
---

# Phase 25 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Source: 25-RESEARCH.md, Validation
> Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test (built in), `node:assert/strict`; Stryker 10.1.1 with `@muirjs/siryn-node-test` in CI |
| **Config file** | `.claude/skills/tddux-red-workspace/package.json` (check chain), `stryker.base.ts`, `tsconfig.tools.json` |
| **Quick run command** | `node --test <file>.test.ts` from the red workspace |
| **Full suite command** | `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`; cross-tree: `node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts tools/evals/port-cases.test.ts`; full `tools/evals` check only under the heavy lock |
| **Estimated runtime** | seconds per test file; workspace check about 14 s; cross-tree guards about 40 s |

---

## Sampling Rate

- **After every task commit:** the touched module's test file(s) and the red workspace `npm run check`
- **After every plan:** the three cross-tree `tools/evals` test files; the refactor workspace check when D-09 files move
- **Before `/gsd-verify-work`:** both workspace checks and the tools/evals check green; Workspace mutation and Evals
  mutation CI finished and reporting
- **Max feedback latency:** about 15 seconds for the workspace check

---

## Per-Task Verification Map

Task ids are `<plan>-T<n>` (25-01-T1 is plan 25-01, task 1). Paths in commands are relative to the repo root unless
they start inside the red workspace (`.claude/skills/tddux-red-workspace`). Status is from the audit run on
2026-12-10 at b56dfbf9; counts that grew after the review fixes are given as measured then.

| Task | Requirement | Behaviour | Test Type | Automated Command | File Exists | Status |
|------|-------------|-----------|-----------|-------------------|-------------|--------|
| 25-01-T1..T3, 25-02-T1..T3, 25-03-T1..T2, 25-04-T1, 25-05-T1..T2 | PORT-01 (red) | no `.mjs` left; each script has a `.test.ts` | guard | `node .claude/skills/tddux-refactor-workspace/tools/check-no-new-js.ts` (`0 new, 0 stale`); `tools/workspace-layout.test.ts` test-beside rule; final: `git ls-files .claude/skills/tddux-red-workspace \| rg -c '\.mjs$'` exits 1 (25-05-T2) | yes | green |
| every task; include widened in 25-01-T3 | PORT-01 (red) | ported scripts type-check | type | `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` (first step `tsc -p tsconfig.tools.json`) | yes | green |
| 25-01-T1, 25-01-T3, 25-02-T3, 25-03-T1, 25-03-T2, 25-04-T2, 25-05-T1, 25-05-T3 | PORT-02 (red) | ported files in `mutate`; CI reports a score per shard | guard + CI | mutation-scope and shard rules in `tools/workspace-layout.test.ts` (in the red check, green); the score itself is manual-only (below) | yes | green (guard); CI manual |
| 25-01-T3 (guard), 25-02-T3, 25-03-T1, 25-03-T2, 25-05-T1 | PORT-04 | each split file under 500 lines; no planning ids in comments | guard | `node --test .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts` (`splitCheckers` lists each split) | yes | green |
| 25-01-T1 (tool + `before/`), every port task, 25-05-T3 (`ported/`) | PORT-04 / SC2 | same results before and after the port and split (D-01, D-14) | diff | `node --test .planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.test.ts`; standing check `diff -r -x record .planning/phases/25-red-workspace-port-and-routing-gate/baseline/before .planning/phases/25-red-workspace-port-and-routing-gate/baseline/ported` exits 0 (the 7 compared outputs). `capture.ts --check baseline/before` against the live tree now prints `2 same, 5 differ` by design (25-06/25-07 changed gate and suite output) | yes | green |
| 25-03-T1, 25-03-T2 | GATE-02 (OPEN-8e, OPEN-8f) | tests import the gate's own floor and hop-order predicates; `numberedItem(body, 2)` leg; stale parser comments gone | unit | `node --test .claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts .claude/skills/tddux-red-workspace/tools/lib/routing/regions.test.ts` | yes | green |
| 25-06-T1, 25-06-T2, 25-06-T3 | GATE-02 | each open entry caught or a ceiling with reason; record matches measurement | integration | `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts` prints `0 OPEN ... 0 unexplained` (audit: `38 CAUGHT, 0 OPEN, 7 unclosable CEILING, 0 unexplained`) | yes | green |
| 25-06-T1, 25-06-T2, 25-06-T3 | GATE-02 | each new rule clean on the shipped tree and fires on its evasion | unit + integration | `node --test` on `tools/routing-gate/{handoffs,bindings,single-axis,claims,citations}.test.ts`; `node tools/check-rgr-routing.ts` exit 0, `RGR-ROUTING GREEN` | yes | green |
| 25-06-T3 | D-08 | empty or blank `expect` (and `ceiling`) fails the shape check | unit + control | `node --test .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts`; `tools/evals/guard-controls.test.ts` control C5 (empty `expect` fails before anything runs) | yes | green |
| 25-06-T3 | GATE-02 (reviewer-B finding 1, D-11) | recorded as a ceiling with a future requirement; no SKILL.md change | record | `rg -c 'FUT-RED-ASKS' .planning/REQUIREMENTS.md` prints 1; `git diff --stat 850c9cba -- plugins` prints nothing | yes | green |
| 25-07-T1, 25-07-T2 | GATE-03 | c10 routed with prompt and graders; port test counts ten; clause removal turns the gate red on all four copies | unit + integration | `node --test tools/evals/port-cases.test.ts` (`routingCases gives the ten corpus prompts`); evasions run shows PIN1-PIN4 `CAUGHT` | yes | green |

---

## Wave 0 Requirements

- [x] Baseline capture script and committed outputs (D-14), before any `git mv` (25-01-T1)
- [x] `.test.ts` beside every ported script (each port task, enforced from 25-01-T3 by the layout guard)
- [x] Line-count and planning-id comment guards for the split folders (25-01-T3; folders added in 25-02-T3, 25-03, 25-05-T1)
- [x] `tsconfig.tools.json` include widened in both workspaces (25-01-T3)
- [x] Workspace mutation shard rows sized for the ported scripts (rest in 25-01-T3; one row per split folder as it lands)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Workspace mutation score | PORT-02 (red) | Stryker is heavy; runs in CI only | read the Workspace mutation run on the pushed commit; at audit no run on b56dfbf9 (the evasions-shard fix) was checked, so the evasions shard score stays to be confirmed |

---

## Validation Audit 2026-12-10

| Metric | Count |
|--------|-------|
| Gaps found | 0 missing tests; 3 stale expectations in the map (capture command, evasion counts, PASS count) |
| Resolved | 3 (map updated to the standing commands and current counts) |
| Escalated | 0 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-10
