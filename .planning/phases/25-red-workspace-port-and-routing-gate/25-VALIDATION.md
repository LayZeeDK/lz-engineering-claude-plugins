---
phase: "25"
slug: "red-workspace-port-and-routing-gate"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase section 6)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-09"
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

Task ids are filled by the planner; rows map each requirement behaviour to its command.

| Task | Requirement | Behaviour | Test Type | Automated Command | File Exists | Status |
|------|-------------|-----------|-----------|-------------------|-------------|--------|
| tbd | PORT-01 (red) | no `.mjs` left; each script has a `.test.ts` | guard | `node ../tddux-refactor-workspace/tools/check-no-new-js.ts`; `git ls-files` shows no `.mjs` in the red workspace | partly | pending |
| tbd | PORT-01 (red) | ported scripts type-check | type | `tsc -p tsconfig.tools.json` (include widened) | config edit | pending |
| tbd | PORT-02 (red) | ported files in `mutate`; CI reports a score | CI | Workspace mutation run on the pushed commit | config edit | pending |
| tbd | PORT-04 | each split file under 500 lines; no planning ids in comments | guard | line-count and comment-scan test | Wave 0 | pending |
| tbd | PORT-04 / SC2 | same results before and after the port and split | diff | capture script plus `diff` against the committed captures (D-14) | Wave 0 | pending |
| tbd | GATE-02 | each open entry caught or a ceiling with reason; record matches measurement | integration | `node tools/check-rgr-routing.evasions.ts` prints `0 OPEN`, `0 unexplained` | suite exists | pending |
| tbd | GATE-02 | each new rule clean on the shipped tree and fires on its evasion | unit + integration | rule `.test.ts`; `node tools/check-rgr-routing.ts` exit 0 | Wave 0 | pending |
| tbd | D-08 | empty `expect` fails the shape check | unit + control | evasion suite test leg | Wave 0 | pending |
| tbd | GATE-03 | c10 routed; port test counts it; clause removal turns the gate red (all four surfaces) | unit + integration | `node --test tools/evals/port-cases.test.ts`; pins-clause evasion entry caught | partly | pending |

---

## Wave 0 Requirements

- [ ] Baseline capture script and committed outputs (D-14), before any `git mv`
- [ ] `.test.ts` beside every ported script
- [ ] Line-count and planning-id comment guards for the split folders
- [ ] `tsconfig.tools.json` include widened in both workspaces
- [ ] Workspace mutation shard rows sized for the ported scripts

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Workspace mutation score | PORT-02 (red) | Stryker is heavy; runs in CI only | read the Workspace mutation run on the pushed commit |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
