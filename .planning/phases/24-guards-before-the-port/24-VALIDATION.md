---
phase: "24"
slug: "guards-before-the-port"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase section 6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-09"
---

# Phase 24 - Validation Strategy

> Per-phase validation contract. Source: 24-RESEARCH.md, Validation Architecture. Gaps filled by the
> gsd-nyquist-auditor agent on 2026-12-09 (GAPS FILLED, 3/3; mutation stays a CI row).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test (built in), `@muirjs/madrox-node-test` for tables; TypeScript type check |
| **Config file** | `tools/evals/package.json` `scripts.check` (hand list); `tools/evals/tsconfig.json` |
| **Quick run command** | `node --test tools/evals/copies.test.ts tools/evals/identity.test.ts tools/evals/guard-controls.test.ts` |
| **Full suite command** | `npm --prefix tools/evals run check` (heavy lock), then `npm --prefix .claude/skills/tddux-red-workspace run check` and `npm --prefix .claude/skills/tddux-refactor-workspace run check` |
| **Estimated runtime** | about 10 seconds quick (guard-controls about 7 s); full suite minutes |

---

## Sampling Rate

- **After every task commit:** the quick command for the touched requirement
- **After every plan wave:** both workspace `npm run check` runs and `npm --prefix tools/evals run check`
- **Before `/gsd-verify-work`:** full suite green locally, Evals check CI green on push
- **Max feedback latency:** 10 seconds for the quick command

---

## Per-Task Verification Map

| Task | Requirement | Behaviour | Test Type | Automated Command | File Exists | Status |
|------|-------------|-----------|-----------|-------------------|-------------|--------|
| 24-01 T1 | GATE-01 | suite green at HEAD with recorded verdicts | script | `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` | yes | green |
| 24-01 T2 | GATE-01 | recorded verdict differs from measured fails and names the entry (C1, C2) | integration | `node --test tools/evals/guard-controls.test.ts` | yes | green |
| 24-01 T2 | GATE-01 | entry without a verdict fails (C4) | integration | same | yes | green |
| 24-01 T1+T2 | GATE-01 | net-zero swap fails (C3) | integration | same | yes | green |
| REVIEW-FIX WR-02 | GATE-01 | `--only <unknown id>` exits 1 | integration | same | yes | green |
| 24-03 T1+T2 | PORT-06 | every copy agrees on its shared part; one-copy edit, renamed or missing copy fails | unit | `node --test tools/evals/copies.test.ts` | yes | green |
| 24-02 T1+T2 | PORT-08 | sweep runs in each workspace check | script | `npm.cmd --prefix .claude/skills/<ws> run check` | yes | green |
| 24-02 T1+T2 | PORT-08 | non-ASCII byte or non-approved email in an e2e prompt fails, per workspace (D-07) | integration | `node --test tools/evals/guard-controls.test.ts` | yes | green |
| REVIEW-FIX WR-01 | PORT-08 | no e2e-* folder fails; an empty e2e-* folder fails, per workspace | integration | same | yes | green |
| 24-03 T3 | SRC-01 | every listing place equals the skill folder set; CHANGELOG names every folder; a one-place rename fails | unit | `node --test tools/evals/identity.test.ts` | yes | green |
| phase gate | all | new tests keep mutation at 100 | CI | Evals mutation workflow, test-code row, PR #5 | CI | pending CI |

`guard-controls.test.ts` runs edited copies of the scripts in an OS temp folder, so the tracked tree is never
touched. Its GATE-01 controls anchor on the text of entries M14 and M14b; a renamed entry fails with "anchor
missing" rather than passing.

---

## Wave 0 Requirements

- [x] `tools/evals/copies.test.ts` - PORT-06 and the shared check-evals regions
- [x] `tools/evals/package.json` `check` list - `copies.test.ts` and `guard-controls.test.ts` added by name
- [x] `.github/workflows/evals-mutation.yml` - push paths and cache key cover the files the tests read, including
  `.claude/skills/tddux-red-workspace/tools/**` for guard-controls

---

## Manual-Only Verifications

None. The GATE-01 and D-07 controls that were manual are now in `guard-controls.test.ts`.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-12-09 (mutation 100 for the new test rows confirmed by CI on PR #5)

## Validation Audit

| Audit Date | Gaps found | Resolved | Escalated | Run By |
|------------|------------|----------|-----------|--------|
| 2026-12-09 | 3 | 3 | 0 | gsd-nyquist-auditor |
