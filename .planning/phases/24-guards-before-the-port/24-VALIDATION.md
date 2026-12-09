---
phase: "24"
slug: "guards-before-the-port"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase section 6)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-09"
---

# Phase 24 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Source: 24-RESEARCH.md, Validation
> Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test (built in), `@muirjs/madrox-node-test` for tables; TypeScript type check |
| **Config file** | `tools/evals/package.json` `scripts.check` (hand list); `tools/evals/tsconfig.json` |
| **Quick run command** | `node --test tools/evals/copies.test.ts tools/evals/identity.test.ts` |
| **Full suite command** | `npm --prefix tools/evals run check` (heavy lock), then `npm --prefix .claude/skills/tddux-red-workspace run check` and `npm --prefix .claude/skills/tddux-refactor-workspace run check` |
| **Estimated runtime** | ~5 seconds quick; full suite minutes |

---

## Sampling Rate

- **After every task commit:** the quick command for the touched requirement (each under 5 s)
- **After every plan wave:** both workspace `npm run check` runs and `npm --prefix tools/evals run check`
- **Before `/gsd-verify-work`:** full suite green locally, Evals check CI green on push
- **Max feedback latency:** 10 seconds for the quick command

---

## Per-Task Verification Map

Task ids are filled by the planner; the rows below map each requirement behaviour to its command.

| Task | Requirement | Behaviour | Test Type | Automated Command | File Exists | Status |
|------|-------------|-----------|-----------|-------------------|-------------|--------|
| 24-01 T1 | GATE-01 | suite green at HEAD with recorded verdicts | script | `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` | yes (edited) | pending |
| 24-01 T2 | GATE-01 | recorded verdict differs from measured: fails, names entry (C1 closure, C2 flip) | control | flip one entry's verdict, run, expect exit 1; revert | - | pending |
| 24-01 T2 | GATE-01 | entry without verdict fails (C4) | control | delete one verdict, run, expect exit 1; revert | - | pending |
| 24-01 T1+T2 | GATE-01 | net-zero swap fails (C3; old suite exit 0 measured in T1 step 0) | control | caught -> open plus open -> ceiling, run, expect exit 1; revert | - | pending |
| 24-03 T1+T2 | PORT-06 | every copy agrees on its shared part | unit | `node --test tools/evals/copies.test.ts` | no - created by 24-03 T1 | pending |
| 24-03 T1+T2 | PORT-06 | one-copy edit flagged; renamed or missing copy fails | unit + control | same command | no - created by 24-03 T1 | pending |
| 24-02 T1+T2 | PORT-08 | sweep runs in each workspace check | script | `npm.cmd --prefix .claude/skills/<ws> run check` | yes (edited) | pending |
| 24-02 T1+T2 | PORT-08 | non-ASCII or non-approved email in an e2e prompt fails | control (D-07) | temporary prompt in each workspace, `node check-evals.mjs` exits 1; remove | - | pending |
| 24-03 T3 | SRC-01 | every listing place equals the skill folder set; CHANGELOG names every folder | unit | `node --test tools/evals/identity.test.ts` | yes (edited) | pending |
| 24-03 T3 | SRC-01 | renaming a skill in one place fails | unit + control | same command | partly | pending |
| phase gate | all | new tests keep mutation at 100 | CI | Evals mutation workflow, test-code row | CI | pending |

---

## Wave 0 Requirements

- [ ] `tools/evals/copies.test.ts` - PORT-06 (and the check-evals sweep region once PORT-08 lands)
- [ ] `tools/evals/package.json` `check` list - add the new test file name
- [ ] `.github/workflows/evals-mutation.yml` - paths filter and cache key cover the files the new tests read

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| GATE-01 controls | GATE-01 | the evasion suite has no self-test; a control edits the real entry list | run the three GATE-01 controls above, record exit codes and output lines in the SUMMARY |
| D-07 prompt controls | PORT-08 | the sample must not be committed | add, run, remove; record in the SUMMARY |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
