---
phase: 27-eval-harness-and-security-debt
verified: 2026-12-11T20:45:00Z
status: human_needed
score: 7/7 must-haves verified
covered_files: [".gitattributes", ".github/workflows/evals-check.yml", ".github/workflows/evals-mutation.yml", ".github/workflows/names-check.yml", ".github/workflows/workspace-mutation.yml", ".planning/phases/27-eval-harness-and-security-debt/27-01-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-01-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-02-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-02-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-03-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-03-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-04-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-04-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-05-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-05-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-06-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-06-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-07-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-07-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-08-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-08-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-09-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-09-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-10-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-10-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-11-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-11-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-12-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-12-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-13-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-13-SUMMARY.md", "evals/tddux-apply/apply-loop-v2/suite.json", "evals/tddux-apply/apply-tddux-red-srvx-v2-invoke/suite.json", "evals/tddux-apply/apply-tddux-red-srvx-v2/suite.json", "evals/tddux-apply/apply-tddux-red-v2-invoke/suite.json", "evals/tddux-apply/apply-tddux-red-v2/suite.json", "evals/tddux-apply/apply-tddux-refactor-v2-invoke/suite.json", "evals/tddux-apply/apply-tddux-refactor-v2/suite.json", "evals/tddux-apply/apply-tddux-tpp-prior-red-v2/suite.json", "evals/tddux-apply/apply-tddux-tpp-v2-invoke/suite.json", "evals/tddux-apply/apply-tddux-tpp-v2/suite.json", "tools/evals/aggregate.test.ts", "tools/evals/aggregate.ts", "tools/evals/apply-suites.test.ts", "tools/evals/cases.test.ts", "tools/evals/cases.ts", "tools/evals/check-cases.test.ts", "tools/evals/check-cases.ts", "tools/evals/check-names.test.ts", "tools/evals/check-names.ts", "tools/evals/check-skills.test.ts", "tools/evals/check-skills.ts", "tools/evals/copies.test.ts", "tools/evals/dry-run.test.ts", "tools/evals/eval.test.ts", "tools/evals/eval.ts", "tools/evals/grade.test.ts", "tools/evals/grade.ts", "tools/evals/guards.test.ts", "tools/evals/guards.ts", "tools/evals/identity.test.ts", "tools/evals/mutation-rows.test.ts", "tools/evals/names.ts", "tools/evals/package-lock.json", "tools/evals/package.json", "tools/evals/plugin-eval.test.ts", "tools/evals/plugin-eval.ts", "tools/evals/port-cases.test.ts", "tools/evals/port-cases.ts", "tools/evals/run-set.test.ts", "tools/evals/run-set.ts", "tools/evals/shipped-contract.test.ts", "tools/evals/slim.test.ts", "tools/evals/slim.ts", "tools/evals/spawn.test.ts", "tools/evals/spawn.ts", "tools/evals/stage.test.ts", "tools/evals/stage.ts", "tools/evals/stryker.base.ts", "tools/evals/stubs.test.ts", "tools/evals/stubs.ts", "tools/evals/templates.test.ts", "tools/evals/templates.ts", "tools/evals/trace.test.ts", "tools/evals/trace.ts"]
covered_digest: "v4:sha256:bb5c338dc4ab17801fcee7fba31aaa096761a187ebd72efbf3bb9b7e04076bd5"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 6/7
  gaps_closed:
    - "SC1 / HRN-01: Q10 `for...of` style -- ROADMAP SC1 and REQUIREMENTS HRN-01 now record Q10 as declined under Lars's 2026-10-27 Array-methods rule (Claude's call, AFK-LOG-2026-12-09.md); the amended criterion is met by the code, and 27-02-SUMMARY.md records the d11c1341 revert"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "On the next measured run of a v2 apply suite (for example apply-tddux-tpp-v2), check the transcript for refused or classifier-routed tool calls"
    expected: "The session finishes its task with the scoped grant (Edit(<task path>), Read({plugin}/**), Bash(npx vitest *), Bash(npx tsc *)) and no call it needed was refused"
    why_human: "Whether the narrower grant is enough (no npm test, no bare npx vitest, no cd or grep) shows only in a paid claude -p session, which D-14 rules out for this phase; 27-10-SUMMARY names this residual"
---

# Phase 27: Eval harness and security debt Verification Report

**Phase Goal:** `tools/evals` takes the deferred maintainability and bug fixes, the apply suites and the template copy
close two low security findings, and workspace CI installs without running install scripts, with mutation score 100
kept.
**Verified:** 2026-12-11T20:45:00Z
**Status:** human_needed
**Re-verification:** Yes -- after the Q10 scope amendment and the code review fixes (1ab2320a..e6e657a3)

Every must-have holds at HEAD 4733cb69. The one item left is the run-time sufficiency of the v2 apply-suite grants,
which only a paid `claude -p` run can show; it was a human item in the first verification too.

## History

| Round | Date (UTC) | Head | Status | Score | Note |
|-------|------------|------|--------|-------|------|
| 1 | 2026-12-11T17:44:00Z | f2902dc0 | gaps_found | 6/7 | One gap: SC1 / HRN-01 still listed Q10 `for...of` style; 0f37d2aa had been reverted in d11c1341 with no update to the roadmap, the requirement or 27-02-SUMMARY.md |
| 2 | 2026-12-11T20:45:00Z | 4733cb69 | human_needed | 7/7 | SC1 and HRN-01 amended (99d584a0); code review fixes CR-01, WR-01, WR-03..WR-09 re-checked; one human item carried |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: deferred maintainability changes in `tools/evals` (`for...of` style declined under Lars's Array-methods rule), and Evals mutation reports 100 for both configs | VERIFIED | Amended criterion (ROADMAP.md:247, REQUIREMENTS.md HRN-01) is met: `spawn.ts` holds the spawn code; `backends` table in eval.ts; one `errorMessage` (guards.ts); `listSuites` used by check-cases.ts and check-skills.ts; check-names.ts reuses `gitIn`; eval.ts uses `isStubBinary`; one `assertBelowRuns` guard (templates.ts:447) for delete, fill and resume; `isMain` in stubs.ts; mutation-rows.test.ts 19/19 (WR-06 added per-config placement legs). Q10: 12 `forEach` calls remain in harness source, which is what the decline keeps. Forced Evals mutation 48860994421 (workflow_dispatch) on e6e657a3: 10/10 rows success, `FORCE: --force` on all 10, every "All files" line 100.00 (src a..i and test-code t). HEAD differs from e6e657a3 only in 27-REVIEW-FIX.md |
| 2 | SC2: two checkouts get different slim run folders; a lost stage race keeps the first copy; test JSON is parsed through a runtime check | VERIFIED | slim.ts `slimCwd` keys on checkout + run (slim.ts:130-133); stage.ts race handling unchanged by the fixes; WR-03 made `readStarted` (slim.ts:93) and `committedPluginEvalSuites` (stage.ts:122) parse strictly, removing two `.nullable().catch(null)` fallbacks. slim.test.ts 65/65, stage.test.ts 23/23. WR-08 changed the writer tests to read written verdicts through `z.json()` schemas, still no declared-type parse |
| 3 | SC3: the eval CLI reads a run set recorded under the pre-rename lz-tdd names | VERIFIED | names.ts alias table used by run-set.ts; run-set.test.ts 81/81 (old-name legs and the plan-every-committed-run-set leg); aggregate.test.ts 44/44 including the old run set with its invoke twin. CR-01 adds a loud refusal when recorded results fall outside the plan (aggregate.ts:400-410); per 27-REVIEW-FIX.md that refuses `repro-22.1`, whose case tags changed since it ran -- a refusal by name, not a failure to find its suite, so SC3 holds (see Info) |
| 4 | SC4: apply suites grant only what the task needs in a new suite version; earlier versions keep their recorded inputs | VERIFIED | Ten `-v2` suites; apply-tddux-tpp-v2 `allow` is `Edit(app/gilded-rose.ts) Read({plugin}/**) Bash(npx vitest *) Bash(npx tsc *)`. apply-suites.test.ts 22/22 (WR-04 added the LF line-ending leg; root `.gitattributes` `evals/** text=auto eol=lf`). Run-time sufficiency stays a human item |
| 5 | SC5: copying a kata template refuses a link outside it; workspace CI installs with `--ignore-scripts` and still passes | VERIFIED | templates.ts `assertLinkInside` refuses outside targets and, since WR-01 (2e1f9886), a target that holds the link (templates.ts:477-480); templates.test.ts 53/53, 0 skipped. All five install lines in .github/workflows are `npm ci --ignore-scripts`; identity.test.ts 54/54, WR-07 widened the guard to every npm/pnpm install verb and `--ignore-scripts=false`. Evals check 48860995617 on e6e657a3 success, 8/8 jobs including both Workspace check jobs. Workspace mutation 48819007050 on e339fa4f success, 15/15 rows; `git diff --name-only e339fa4f HEAD` touches none of its trigger paths (workspace skill folders, `plugins/**`, `tools/evals/is-main.ts`, `tools/evals/package.json`, its own workflow) |
| 6 | SC6: `port-cases.ts` regenerates the committed trigger and routing suites byte for byte, 23-11 cases and coach flips included, with a drift test | VERIFIED | port-cases.ts and the committed suites unchanged since round 1; port-cases.test.ts 41/41 at HEAD |
| 7 | HRN-07: every JSON parse site narrows through Zod; the hand-written checks are deleted; two stated exceptions | VERIFIED | The fixes add no `JSON.parse` and remove two lenient fallbacks; tsc exit 0; the rest as in round 1 |

**Score:** 7/7 truths verified (0 present, behavior-unverified)

**On the Q10 amendment.** The brief asked for a judgment, so: the amended SC1 is met, and the decline is sound. The
rule Claude applied is Lars's own, quoted verbatim in HRN-01 ("I prefer (always use) functional JavaScript APIs like
the Array extension methods over loops"), and these `forEach` callbacks are not performance-critical. The record is
consistent: ROADMAP SC1, REQUIREMENTS HRN-01, AFK-LOG-2026-12-09.md and the update note in 27-02-SUMMARY.md (line 97)
all name the decline and d11c1341. The criterion was amended by Claude, not ruled by Lars; that is recorded as
Claude's call, and Lars can still overturn it.

### Code review fixes re-checked

| Finding | Code at HEAD | Test (run here) | Result |
|---------|--------------|-----------------|--------|
| CR-01 | aggregate.ts:400-410 lists depth-5 `result.json` files and throws, sorted, for any the plan leaves out | aggregate.test.ts 44/44 | holds |
| WR-01 | templates.ts:477-480 refuses a link whose real target holds it | templates.test.ts 53/53 | holds |
| WR-03 | slim.ts:93 and stage.ts:122 parse strictly | slim.test.ts 65/65, stage.test.ts 23/23 | holds |
| WR-04 | `.gitattributes` forces LF under `evals/**` | apply-suites.test.ts 22/22 | holds |
| WR-05 | spawn.test.ts grandchild start marker | spawn.test.ts 14/14 | holds |
| WR-06 | per-config placement check | mutation-rows.test.ts 19/19 | holds |
| WR-07 | install-verb rule | identity.test.ts 54/54 | holds |
| WR-08 | `z.json()` reads in writer tests | eval 25/25, plugin-eval 18/18, stubs 4/4, slim 65/65 | holds |
| WR-09 | exact refusal pins | templates.test.ts 53/53 | holds |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `tools/evals/spawn.ts` (+ test) | spawn code out of run-set.ts | VERIFIED | spawn.test.ts 14/14 |
| `tools/evals/names.ts` | pre-rename alias table | VERIFIED | imported by run-set.ts and tests |
| `tools/evals/guards.ts` | one errorMessage; Zod parse utilities | VERIFIED | unchanged since round 1 |
| `tools/evals/mutation-rows.test.ts` | mutate/seen guard, both configs | VERIFIED | 19/19 |
| `tools/evals/apply-suites.test.ts` | v1 pins, v2 grants, LF | VERIFIED | 22/22 |
| `evals/tddux-apply/*-v2*` | ten scoped suites | VERIFIED | ten suite.json files |
| `.github/workflows/*.yml` | `--ignore-scripts` on every `npm ci` | VERIFIED | 5/5 lines |
| `.gitattributes` | LF for the byte-compared trees | VERIFIED | `evals/** text=auto eol=lf` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| run-set.ts planner | names.ts | `currentName`/`oldName` | CONNECTED | unchanged |
| slim.ts delete/resume, copyTemplate fill | templates.ts `assertBelowRuns` | direct calls | CONNECTED | slim.ts:137, 459; templates.ts:506 |
| copyTemplate | assertLinksInside | called before cpSync | CONNECTED | now module-private (WR-01), still called |
| aggregate | plan | outside-results refusal before counting | CONNECTED | aggregate.ts:400-410 |
| check-cases.ts, check-skills.ts | cases.ts `listSuites` | import | CONNECTED | unchanged |
| stubs.ts | is-main.ts | `isMain(...)` | CONNECTED | unchanged |

### Data-Flow Trace (Level 4)

Not applicable: no rendered UI data.

### Behavioral Spot-Checks

Run from tools/evals on Node.js v26.13.0, one file at a time with `node --test --test-reporter=tap` (no full check,
no Stryker, no `claude`).

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| changed and covering test files | `node --test <f>.test.ts` for aggregate, apply-suites, eval, identity, mutation-rows, plugin-eval, slim, spawn, stage, stubs, templates, check-cases, run-set, port-cases | 44, 22, 25, 54, 19, 18, 65, 14, 23, 4, 53, 58, 81, 41 pass; 0 fail, 0 skipped each | PASS |
| checkers | `node check-cases.ts`, `check-skills.ts`, `check-citations.ts`, `check-provenance.ts`, `check-names.ts` | exit 0 each | PASS |
| type check | `node node_modules/typescript/bin/tsc -p tsconfig.json` | exit 0 | PASS |
| `assertBelowRuns` with `..` | scratch probe calling the exported function | `runs/a` accepted; `runs/../x`, `runs/a/../../x`, `runs/`, `runs`, `runsx/a` refused | PASS |

CI read with `gh run view` (no watch):

| Run | Workflow | Head | Result |
|-----|----------|------|--------|
| 48860994421 | Evals mutation (workflow_dispatch, forced) | e6e657a3 | success, 10/10 rows, all "All files" 100.00 |
| 48860995617 | Evals check (push) | e6e657a3 | success, 8/8 jobs incl. both Workspace checks |
| 48860995482 | Names check (push) | e6e657a3 | success |
| 48819007050 | Workspace mutation (push) | e339fa4f | success, 15/15 rows; no trigger path changed since |

### Probe Execution

Step 7c: SKIPPED (no `scripts/*/tests/probe-*.sh` in the repository and no probe declared in the phase plans).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| HRN-01 | 27-01..27-05 | deferred maintainability changes, mutation 100 kept, Q10 declined | SATISFIED | truth 1; forced mutation 100 on e6e657a3 |
| HRN-02 | 27-06 | two checkouts, different slim run folders | SATISFIED | slimCwd; slim.test.ts 65/65 |
| HRN-03 | 27-06 | lost stage race keeps the first copy | SATISFIED | stage.test.ts 23/23 |
| HRN-04 | 27-07, 27-13 | test JSON through a runtime check | SATISFIED | Zod at every test parse; WR-08 tightened writer tests |
| HRN-05 | 27-08 | CLI reads pre-rename run sets | SATISFIED | run-set.test.ts 81/81, aggregate.test.ts 44/44 |
| HRN-06 | 27-09 | port-cases regenerates suites exactly, drift test | SATISFIED | port-cases.test.ts 41/41 |
| HRN-07 | 27-13 | JSON parse sites through Zod, hand checks deleted | SATISFIED | truth 7 |
| SEC-01 | 27-10 | scoped grants in a new suite version | SATISFIED (run-time sufficiency: human item) | ten -v2 suites, apply-suites.test.ts 22/22 |
| SEC-02 | 27-11 | template copy refuses outside links | SATISFIED | templates.test.ts 53/53, WR-01 closes the self-holding link case |
| SEC-03 | 27-12 | CI `npm ci --ignore-scripts` | SATISFIED | 5/5 lines, identity.test.ts 54/54, Evals check green |

No orphaned requirements: REQUIREMENTS.md maps exactly HRN-01..07 and SEC-01..03 to Phase 27.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (files changed since round 1) | - | TBD / FIXME / XXX / TODO / HACK | none found | positive control: "Stryker" matches in aggregate.ts and templates.ts |
| (files changed since round 1) | - | email-shaped tokens other than the approved gmail | none found | |
| 27-02-SUMMARY.md | 95, 120-121 | still describes the loops as `for...of` | Info | The update note at line 97 records the d11c1341 revert, so the file is no longer misleading; downgraded from round 1's Warning |
| tools/evals/templates.ts | 447-452 | round 1 Info item: "`runs/../x` would pass `assertBelowRuns`" | Withdrawn | Wrong in round 1. `forwardSlashes` (run-set.ts:138) calls `resolve`, which removes `..` segments before the prefix check, so `<root>/runs/../x` becomes `<root>/x` and is refused. Measured with a probe (above), and templates.test.ts:413 already asserts `copyTemplate(dir, '<root>/runs/../escape', ...)` throws "is not below". `resolve` does not follow links, so a link below `runs/` pointing elsewhere would pass; the harness makes those folders itself, so that is not a finding here |
| tools/evals/aggregate.ts | 400-410 | CR-01 refusal makes `repro-22.1` refuse to aggregate | Info | Intended: the fix report measured it and names the fuller fix (select cases from the recorded `casesTree`) as not done. The refusal names the results, so nothing is miscounted silently |
| tools/evals/trace.ts | 231 | `Array.isArray` on tool_result content | Info | unchanged from round 1 |
| tools/evals/stryker.base.ts | 8 | HRN-07 calls it "byte-identical" to the workspace copies | Info | unchanged from round 1 |

WR-02 and IN-01..IN-14 remain open in 27-REVIEW.md with their reasons; none maps to a Phase 27 must-have.

### Human Verification Required

### 1. v2 apply-suite grants are enough at run time

**Test:** On the next measured run of a v2 apply suite (for example apply-tddux-tpp-v2), read the transcript for
refused or classifier-routed tool calls.
**Expected:** The session finishes its task with `Edit(<task path>) Read({plugin}/**) Bash(npx vitest *) Bash(npx tsc *)`
and nothing it needed was refused.
**Why human:** It only shows in a paid `claude -p` session, which D-14 rules out for this phase. 27-10-SUMMARY names
the residual: a session that runs `npm test` or a bare `npx vitest` is outside the v2 list.

### Gaps Summary

No gaps. Round 1's only gap (Q10) is closed by the amended SC1 and HRN-01, which the code meets. The code review
fixes hold at HEAD and the forced Evals mutation run on e6e657a3 reports 100.00 on all ten rows. The phase waits only
on the human item above.

---

_Verified: 2026-12-11T20:45:00Z_
_Verifier: Claude (gsd-verifier)_
