---
phase: "23"
slug: "agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase section 6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-26"
audited: "2026-12-01"
---

# Phase 23 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Seeded from 23-RESEARCH.md "Validation
> Architecture".

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` + `tsc` (tools/evals); Node `.mjs` selftests and gates (workspaces); `claude plugin validate` |
| **Config file** | `tools/evals/package.json` (`check`), `tools/evals/tsconfig.json`; workspace `package.json` `check` scripts |
| **Quick run command** | `npm --prefix .claude/skills/lz-red-workspace run check` and `npm --prefix .claude/skills/lz-refactor-workspace run check` |
| **Full suite command** | both workspace checks, `npm --prefix tools/evals run check`, `node --test tools/evals/shipped-contract.test.ts`, `claude plugin validate . --strict` |
| **Estimated runtime** | ~180 seconds (tools/evals check about 103 s measured 2026-12-01) |

---

## Sampling Rate

- **After every task commit:** the workspace check the commit touches, plus the skill-contract check once it exists
- **After every plan wave:** the full suite command
- **Before `/gsd-verify-work`:** full suite must be green; the paid after run only if Lars approves its cost
- **Max feedback latency:** 180 seconds

---

## Per-Task Verification Map

Filled by the planner per task (requirement ids AGD-01 to AGD-12 from 23-RESEARCH.md). "W0" in File Exists means
the task's own Wave 0 step creates the file.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 23-01-T1 | 01 | 1 | AGD-03, AGD-08 | T-23-01, T-23-02 | grader walk fails closed on unreadable input; asserted RED at HEAD | unit + CLI | `npm --prefix tools/evals run check`; `node tools/evals/check-skills.ts` | yes | green |
| 23-01-T2 | 01 | 1 | AGD-01, AGD-05, AGD-06 | T-23-02, T-23-03 | coach hygiene (ASCII, approved-gmail allowlist, quotes, names) | unit + CLI | `npm --prefix tools/evals run check`; `node tools/evals/check-skills.ts lz-tdd-coach` | yes | green |
| 23-01-T3 | 01 | 1 | AGD-06, AGD-11 | T-23-03 | routing gate keeps reading the renamed headings | gate | `npm --prefix .claude/skills/lz-red-workspace run check`; refactor workspace check; `claude plugin validate . --strict` | yes | green |
| 23-02-T1 | 02 | 2 | AGD-01, AGD-02, AGD-03, AGD-04, AGD-05 | T-23-04, T-23-05 | own test command only, no install | contract + gate | `node tools/evals/check-skills.ts lz-red`; lz-red workspace check; `node --test tools/evals/shipped-contract.test.ts` (no-install rule) | yes | green |
| 23-02-T2 | 02 | 2 | AGD-05, AGD-11 | T-23-06 | none beyond hygiene | gate | lz-red workspace check; `node tools/evals/check-skills.ts lz-red` | yes | green |
| 23-02-T3 | 02 | 2 | AGD-06 | T-23-06 | none beyond hygiene | contract + gate | `node tools/evals/check-skills.ts lz-red`; both workspace checks | yes | green |
| 23-03-T1 | 03 | 2 | AGD-05 | T-23-07, T-23-08 | coach never edits or runs | contract + gate | `node tools/evals/check-skills.ts lz-tdd-coach`; `claude plugin validate . --strict`; lz-red workspace check | yes | green |
| 23-03-T2 | 03 | 2 | AGD-05, AGD-11 | T-23-08, T-23-09 | every link resolves | contract + gate | `node tools/evals/check-skills.ts lz-tdd-coach`; lz-red workspace check | yes | green |
| 23-04-T1 | 04 | 3 | AGD-01, AGD-02, AGD-03, AGD-04, AGD-05 | T-23-10, T-23-11 | own test command only, no install; no-shell line says unverified | contract + gate | `node tools/evals/check-skills.ts lz-tpp`; lz-red workspace check; `node --test tools/evals/shipped-contract.test.ts` | yes | green |
| 23-04-T2 | 04 | 3 | AGD-06 | T-23-12 | none beyond hygiene | contract + gate | `node tools/evals/check-skills.ts lz-tpp`; `npm --prefix tools/evals run check` | yes | green |
| 23-05-T1 | 05 | 4 | AGD-01, AGD-02, AGD-03, AGD-04, AGD-05 | T-23-13, T-23-14 | blast-radius stop, red-before-refactor stop, revert on red | contract + gate | `node tools/evals/check-skills.ts lz-refactor`; both workspace checks; `node --test tools/evals/shipped-contract.test.ts` | yes | green |
| 23-05-T2 | 05 | 4 | AGD-05, AGD-11 | T-23-16 | none beyond hygiene | gate | refactor workspace check | yes | green |
| 23-05-T3 | 05 | 4 | AGD-06, AGD-08 | T-23-15 | old label makes the gate fail (mutation proof) | contract + gate | `npm --prefix tools/evals run check` (runs check-skills); both workspace checks | yes | green |
| 23-06-T1 | 06 | 5 | AGD-07, AGD-08 | T-23-17, T-23-18, T-23-19 | builder run without a shell; stale stamp and test-state line fail | unit + CLI | `npm --prefix .claude/skills/lz-red-workspace run check` (runs check-variants test, build and verify) | yes | green |
| 23-06-T2 | 06 | 5 | AGD-07, AGD-08 | T-23-18 | standard check always rebuilds before verifying | gate | `npm --prefix .claude/skills/lz-red-workspace run check` | yes | green |
| 23-07-T1 | 07 | 5 | AGD-12 | T-23-20, T-23-21 | approved-gmail allowlist over docs and manifests; docs name lz-tdd-coach | gate + unit | `claude plugin validate . --strict`; refactor workspace check (check-hygiene); `node --test tools/evals/shipped-contract.test.ts` | yes | green |
| 23-07-T2 | 07 | 5 | AGD-09, AGD-12 | T-23-20 | PROJECT.md line superseded | unit | `node --test tools/evals/shipped-contract.test.ts` | yes | green |
| 23-07-T3 | 07 | 5 | AGD-09, AGD-11 | T-23-22 | seven leaves linked from the smell route | gate + unit | refactor workspace check (check-smells, check-crossrefs); `node --test tools/evals/shipped-contract.test.ts` | yes | green |
| 23-08-T1 | 08 | 6 | AGD-10 | T-23-26 | stub dry run only, no paid call | dry run | `npm --prefix tools/evals run check` (dry-run, stage tests) | yes | green |
| 23-08-T2 | 08 | 6 | AGD-10 | T-23-23 | blocking human cost approval | checkpoint | manual (see Manual-Only) | n/a | manual-only |
| 23-08-T3 | 08 | 6 | AGD-10 | T-23-24, T-23-25, T-23-27 | budget check per stage; results scanned; heavy lock | paid eval | manual (see Manual-Only); case schema by `node tools/evals/check-cases.ts` | yes | manual-only |
| 23-09 | 09 | gap | AGD-01, AGD-10 | - | placeholder overlays and template fixes | unit | `npm --prefix tools/evals run check` (templates, grade tests); `node tools/evals/check-cases.ts` | yes | green |
| 23-10 | 10 | gap | AGD-01 | - | prior-red stop case and graders | unit + gate | `node tools/evals/check-cases.ts`; `node tools/evals/check-skills.ts` | yes | green |
| 23-11 | 11 | gap | AGD-05, AGD-06 | - | trigger cases, coach graders, routing evasions | unit + gate | `node tools/evals/check-cases.ts`; lz-red workspace check | yes | green |
| 23-12 | 12 | gap | AGD-10 | - | paid gap run | paid eval | manual (see Manual-Only) | yes | manual-only |

*Status: pending / green / red / flaky / manual-only*

---

## Wave 0 Requirements

- [x] `tools/evals/check-skills.ts` + `.test.ts`: banned coach phrases, line formats against committed graders, coach skill present, description caps (AGD-01, 03, 05)
- [x] Hygiene coverage for `skills/lz-tdd-coach/` (AGD-05)
- [x] Variant single-axis and staleness checks (AGD-07) -- `check-variants.ts` + test
- [x] Leaf-reachability check for the seven named leaves (AGD-09) -- now a permanent test in `tools/evals/shipped-contract.test.ts` (was a one-time `rg -l` gate)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Reviewer gates on every skill-text change | AGD-11 | Agent review, not a script | Orchestrator spawns the D-10 reviewer agents after each skill change |
| Before/after behaviour numbers (23-08, 23-12) | AGD-10 | Paid; needs Lars's yes on cost | `node tools/evals/eval.ts run evals/results/<after>` then aggregate and crosscheck |
| Agent edits then runs tests by default; advice-only request gets no edits | AGD-01 | Model behaviour, only a paid eval observes it; advice-only case deferred to Phase 23.1.1 | paid apply suites |
| Loop continues RED -> GREEN -> REFACTOR until the goal is met | AGD-04 | Model behaviour; Sonnet loop output deferred to Phase 23.1.1 | apply-loop suite |
| Narrowest proof per step | AGD-02 | Model behaviour; only the no-install rule text is checked automatically | paid apply suites |

---

## Validation Audit 2026-12-01

| Metric | Count |
|--------|-------|
| Gaps found | 4 (AGD-02 no-install rule, AGD-09 leaf links, AGD-12 docs, PROJECT.md line: one-time gates only) |
| Resolved | 4 (`tools/evals/shipped-contract.test.ts`, 5 tests) |
| Escalated | 0 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-01
