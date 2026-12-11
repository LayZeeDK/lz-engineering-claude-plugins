---
phase: 27-eval-harness-and-security-debt
verified: 2026-12-11T17:44:00Z
status: gaps_found
score: 6/7 must-haves verified
covered_files: [".github/workflows/evals-check.yml", ".github/workflows/evals-mutation.yml", ".github/workflows/names-check.yml", ".github/workflows/workspace-mutation.yml", ".planning/phases/27-eval-harness-and-security-debt/27-01-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-01-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-02-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-02-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-03-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-03-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-04-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-04-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-05-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-05-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-06-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-06-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-07-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-07-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-08-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-08-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-09-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-09-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-10-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-10-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-11-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-11-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-12-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-12-SUMMARY.md", ".planning/phases/27-eval-harness-and-security-debt/27-13-PLAN.md", ".planning/phases/27-eval-harness-and-security-debt/27-13-SUMMARY.md", "evals/tddux-apply/apply-loop-v2/suite.json", "evals/tddux-apply/apply-tddux-red-srvx-v2-invoke/suite.json", "evals/tddux-apply/apply-tddux-red-srvx-v2/suite.json", "evals/tddux-apply/apply-tddux-red-v2-invoke/suite.json", "evals/tddux-apply/apply-tddux-red-v2/suite.json", "evals/tddux-apply/apply-tddux-refactor-v2-invoke/suite.json", "evals/tddux-apply/apply-tddux-refactor-v2/suite.json", "evals/tddux-apply/apply-tddux-tpp-prior-red-v2/suite.json", "evals/tddux-apply/apply-tddux-tpp-v2-invoke/suite.json", "evals/tddux-apply/apply-tddux-tpp-v2/suite.json", "tools/evals/aggregate.test.ts", "tools/evals/aggregate.ts", "tools/evals/apply-suites.test.ts", "tools/evals/cases.test.ts", "tools/evals/cases.ts", "tools/evals/check-cases.test.ts", "tools/evals/check-cases.ts", "tools/evals/check-names.test.ts", "tools/evals/check-names.ts", "tools/evals/check-skills.test.ts", "tools/evals/check-skills.ts", "tools/evals/copies.test.ts", "tools/evals/dry-run.test.ts", "tools/evals/eval.test.ts", "tools/evals/eval.ts", "tools/evals/grade.test.ts", "tools/evals/grade.ts", "tools/evals/guards.test.ts", "tools/evals/guards.ts", "tools/evals/identity.test.ts", "tools/evals/mutation-rows.test.ts", "tools/evals/names.ts", "tools/evals/package-lock.json", "tools/evals/package.json", "tools/evals/plugin-eval.test.ts", "tools/evals/plugin-eval.ts", "tools/evals/port-cases.test.ts", "tools/evals/port-cases.ts", "tools/evals/run-set.test.ts", "tools/evals/run-set.ts", "tools/evals/shipped-contract.test.ts", "tools/evals/slim.test.ts", "tools/evals/slim.ts", "tools/evals/spawn.test.ts", "tools/evals/spawn.ts", "tools/evals/stage.test.ts", "tools/evals/stage.ts", "tools/evals/stryker.base.ts", "tools/evals/stubs.test.ts", "tools/evals/stubs.ts", "tools/evals/templates.test.ts", "tools/evals/templates.ts", "tools/evals/trace.test.ts", "tools/evals/trace.ts"]
covered_digest: "v4:sha256:458cf4c1ac26b7bb14503eb6bffe0d37ce9db65c5d7aed949ef270b7c538b0ee"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "SC1 / HRN-01: tools/evals has the deferred maintainability changes, including `for...of` style (Q10)"
    status: partial
    reason: >-
      Every HRN-01 item is in the code except Q10. 0f37d2aa turned the forEach callbacks into for...of loops and
      d11c1341 reverted it; Claude declined Q10 on Lars's behalf under his 2026-10-27 Array-methods rule
      (AFK-LOG-2026-12-09.md). Lars has not ruled on this item. ROADMAP SC1 and REQUIREMENTS HRN-01 still list
      `for...of` style, and 27-02-SUMMARY.md still says the loops are for...of and never mentions the revert.
      The code has 12 forEach calls in harness source (run-set.ts 6, check-skills.ts 2, templates.ts, port-cases.ts,
      check-cases.ts, cases.ts 1 each).
    artifacts:
      - path: "tools/evals/run-set.ts"
        issue: "setAside and five other callbacks still use forEach (Q10 asked for for...of)"
      - path: ".planning/phases/27-eval-harness-and-security-debt/27-02-SUMMARY.md"
        issue: "Claims Q10 is delivered as for...of loops; d11c1341 reverted that and the summary does not record it"
    missing:
      - "Lars's decision: accept the decline (add the override below to this file and drop `for...of` style from SC1 and HRN-01), or have the for...of change applied"
      - "27-02-SUMMARY.md corrected to record the d11c1341 revert"
human_verification:
  - test: "On the next measured run of a v2 apply suite (for example apply-tddux-tpp-v2), check the transcript for refused or classifier-routed tool calls"
    expected: "The session finishes its task with the scoped grant (Edit(<task path>), Read({plugin}/**), Bash(npx vitest *), Bash(npx tsc *)) and no call it needed was refused"
    why_human: "Whether the narrower grant is enough (no npm test, no bare npx vitest, no cd or grep) shows only in a paid claude -p session, which D-14 rules out for this phase; 27-10-SUMMARY names this residual"
---

# Phase 27: Eval harness and security debt Verification Report

**Phase Goal:** `tools/evals` takes the deferred maintainability and bug fixes, the apply suites and the template copy
close two low security findings, and workspace CI installs without running install scripts, with mutation score 100
kept.
**Verified:** 2026-12-11T17:44:00Z
**Status:** gaps_found
**Re-verification:** No -- initial verification

The one gap is a scope decision, not missing code. Lars closes it either by accepting the Q10 decline as an override
or by asking for the for...of change. Everything else is in the code, tested, and green in CI.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: deferred maintainability changes in `tools/evals`, and Evals mutation reports 100 for both configs | FAILED (partial: Q10 only) | Present: `spawn.ts` holds all spawn code (run-set.ts has no spawn call); `backends` table with `satisfies Record<Backend, BackendEntry>` in eval.ts:100-136; one `errorMessage` (guards.ts:18; the `instanceof Error ?` pattern appears nowhere else); `listSuites` (cases.ts:232) used by check-cases.ts:177 and check-skills.ts:236; check-names.ts reuses `gitIn` from stage.ts; eval.ts:220 uses `isStubBinary`; one `assertBelowRuns` guard (templates.ts:447) for delete, fill and resume; stubs.ts:234 `isMain(...)` from is-main.ts; mutation-rows.test.ts (15/15) keeps `mutate` and `seen` in step. Forced Evals mutation 48828474530 on 0027ed58: all 10 rows success, every row `FORCE: --force`, every "All files" line 100.00, test-code row 100.00. Missing: `for...of` style (Q10) -- reverted in d11c1341, 12 forEach calls remain |
| 2 | SC2: two checkouts get different slim run folders; a lost stage race keeps the first copy; test JSON is parsed through a runtime check | VERIFIED | `slimCwd` hashes checkout + run key (slim.ts:130-133); slim.test.ts leg 6 "slimCwd gives two checkouts running the same run two folders", leg 5 same folder for same checkout; resume uses the folder raw/started.json recorded (slim.ts:456-459). stage.ts `buildCaseTarget` and `buildPlugin` keep an existing target after a failed rename and remove their temp copy; stage.test.ts legs 19-22 drive both the kept-first-copy and the rethrow paths. No `as T` cast, `as unknown as`, or declared-type JSON parse in tools/evals; every parse goes through guards.ts `parseJson`/`readJson`/`jsonLines` with a Zod schema |
| 3 | SC3: the eval CLI reads a run set recorded under the pre-rename lz-tdd names | VERIFIED | names.ts alias table (`renamedSkills`, `currentName`, `oldName`) used by run-set.ts:229-234; run-set.test.ts legs 5-8 (old suite, twin, case, run folder, recheck key, tag selection, mixed old/current refusal); leg 9 plans every committed run set under evals/results through the table, the only exception tpp-turns-22.1 (its `trigger-lz-tpp-turns10` suite was folded away in b9423127 before the rename, so not a rename failure); aggregate.test.ts leg 23 aggregates an old run set with its invoke twin |
| 4 | SC4: apply suites grant only what the task needs in a new suite version; earlier versions keep their recorded inputs | VERIFIED | Ten `-v2` suites in evals/tddux-apply; e.g. apply-tddux-tpp-v2 `allow` is `Edit(app/gilded-rose.ts) Read({plugin}/**) Bash(npx vitest *) Bash(npx tsc *)` against the earlier `Edit Write ... Bash(npm test:*) Bash(npm run:*) Bash(cd:*) Bash(grep:*)`; case prompts and graders byte-equal to the earlier suite (diff -r clean). apply-suites.test.ts 21/21: ten sha256 pins of the earlier suites, a forbidden-rule leg, ten v2 legs. Whether the narrower grant is enough at run time is a human item (below) |
| 5 | SC5: copying a kata template refuses a link outside it; workspace CI installs with `--ignore-scripts` and still passes | VERIFIED | templates.ts `assertLinksInside`/`assertLinkInside` resolve each link with `realpathSync.native` and refuse targets outside the template (and links that do not resolve) before `cpSync`; templates.test.ts 50/50, legs 43-48 (folder, file, dangling, prefix-sibling, two-deep, named by real path), 0 skipped on this Windows host so the junction legs ran. All five `npm ci` lines in .github/workflows carry `--ignore-scripts`; identity.test.ts leg 11 flags a workflow without it. Evals check 48828476470 on 0027ed58 success including both Workspace check jobs; Workspace mutation 48819007050 on e339fa4f success, 15/15 rows; `git diff --name-only e339fa4f HEAD` touches none of its trigger paths |
| 6 | SC6: `port-cases.ts` regenerates the committed trigger and routing suites byte for byte, 23-11 cases and coach flips included, with a drift test | VERIFIED | port-cases.ts carries `coachFlips` and the boundary cases (lines 173-247); port-cases.test.ts 41/41: legs 36-39 generator output equals the committed trigger-tddux-red/-tpp/-refactor and routing suites byte for byte, leg 35 the comparator names the first differing file/line, legs 32-34 pin the 41/28/34 case counts |
| 7 | HRN-07: every JSON parse site narrows through Zod; the hand-written checks are deleted; two stated exceptions | VERIFIED | `JSON.parse` appears only in guards.ts (behind a schema), stryker.base.ts and check-skills.test.ts:767 (the two exceptions); `zod` 4.6.7 in devDependencies; 20 modules import zod; no `isRecord`/`requireRecord` left. Remaining `Array.isArray` checks are YAML/frontmatter values (cases.ts, check-cases.ts), an error-message branch after a Zod failure (grade.ts:295), and tool_result content typed `unknown` inside a Zod-parsed transcript (trace.ts:231) -- see Info row |

**Score:** 6/7 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `tools/evals/spawn.ts` (+ test) | spawn code out of run-set.ts | VERIFIED | spawn.test.ts 14/14 |
| `tools/evals/names.ts` | pre-rename alias table | VERIFIED | imported by run-set.ts and tests |
| `tools/evals/guards.ts` | one errorMessage; Zod parse utilities | VERIFIED | used by templates, slim, run-set, grade, check-cases, cases, plugin-eval |
| `tools/evals/mutation-rows.test.ts` | mutate/seen guard | VERIFIED | 15/15; registered in `scripts.check` |
| `tools/evals/apply-suites.test.ts` | v1 pins, v2 grants | VERIFIED | 21/21; registered in `scripts.check` |
| `evals/tddux-apply/*-v2*` | ten scoped suites | VERIFIED | ten suite.json files with scoped `allow` |
| `.github/workflows/*.yml` | `--ignore-scripts` on every `npm ci` | VERIFIED | 5/5 lines |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| run-set.ts planner | names.ts | `currentName`/`oldName` in suite lookup | CONNECTED | run-set.ts:11, 229-234 |
| slim.ts delete/fill/resume | templates.ts `assertBelowRuns` | direct calls | CONNECTED | slim.ts:137, 459; templates.ts:501 |
| copyTemplate | assertLinksInside | called before cpSync | CONNECTED | templates.ts:500-518 |
| check-cases.ts, check-skills.ts | cases.ts `listSuites` | import | CONNECTED | check-cases.ts:177, check-skills.ts:236 |
| eval.ts lock mode | aggregate.ts `isStubBinary` | import | CONNECTED | eval.ts:45, 220 |
| stubs.ts | is-main.ts | `isMain(import.meta.main, import.meta.filename)` | CONNECTED | stubs.ts:17, 234 |
| port-cases.test.ts | committed suites | byte compare | CONNECTED | legs 36-39 |

### Data-Flow Trace (Level 4)

Not applicable: no rendered UI data. The eval harness data paths (run set -> planner -> run folder) are covered by the
behavioural tests above.

### Behavioral Spot-Checks

All run from tools/evals on Node.js v26.13.0, one file at a time (no full check, no Stryker, no `claude`).

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| mutate/seen guard | `node --test mutation-rows.test.ts` | 15 pass, 0 fail | PASS |
| link refusal, runs-root guard | `node --test templates.test.ts` | 50 pass, 0 fail, 0 skipped | PASS |
| per-checkout slim folder | `node --test slim.test.ts` | 64 pass | PASS |
| stage race | `node --test stage.test.ts` | 22 pass | PASS |
| port-cases drift | `node --test port-cases.test.ts` | 41 pass | PASS |
| v1 pins, v2 grants | `node --test apply-suites.test.ts` | 21 pass | PASS |
| ignore-scripts guard | `node --test identity.test.ts` | 44 pass | PASS |
| pre-rename run sets | `node --test run-set.test.ts` / `aggregate.test.ts` | 81 / 43 pass | PASS |
| other touched modules | eval, spawn, stubs, cases, check-names, check-cases, copies, stryker-base tests | all pass, 0 fail | PASS |
| checkers | `node check-cases.ts`, `check-skills.ts`, `check-citations.ts`, `check-provenance.ts`, `check-names.ts` | exit 0 each | PASS |
| type check | `node node_modules/typescript/bin/tsc -p tsconfig.json` | exit 0 | PASS |

CI read with `gh run view` (no watch):

| Run | Workflow | Head | Result |
|-----|----------|------|--------|
| 48828474530 | Evals mutation (workflow_dispatch, force) | 0027ed58 | success, 10/10 rows, all 100.00 |
| 48828476470 | Evals check | 0027ed58 | success, 8/8 jobs incl. both Workspace checks |
| 48819007050 | Workspace mutation | e339fa4f | success, 15/15 rows |
| 48836757941 | Evals check | f2902dc0 (HEAD) | success |

HEAD f2902dc0 differs from 0027ed58 only in 27-13-SUMMARY.md, so the mutation and check results stand for HEAD. The
push-triggered Evals mutation run 48828476387 on 0027ed58 shows cancelled; the forced dispatch run is the gate.

### Probe Execution

Step 7c: SKIPPED (no `scripts/*/tests/probe-*.sh` in the repository and no probe declared in the phase plans).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| HRN-01 | 27-01..27-05 | deferred maintainability changes, mutation 100 kept | BLOCKED (partial) | All items in except Q10 `for...of` (reverted d11c1341, no Lars ruling); mutation 100 confirmed |
| HRN-02 | 27-06 | two checkouts, different slim run folders | SATISFIED | slimCwd + slim.test.ts legs 5-6 |
| HRN-03 | 27-06 | lost stage race keeps the first copy | SATISFIED | stage.ts + stage.test.ts legs 19-22 |
| HRN-04 | 27-07 (then 27-13) | test JSON through a runtime check | SATISFIED | no casts; Zod schemas at every test parse |
| HRN-05 | 27-08 | CLI reads pre-rename run sets | SATISFIED | names.ts + run-set.test.ts legs 5-9, aggregate leg 23 |
| HRN-06 | 27-09 | port-cases regenerates suites exactly, drift test | SATISFIED | port-cases.test.ts legs 32-39 |
| HRN-07 | 27-13 | JSON parse sites through Zod, hand checks deleted | SATISFIED | see truth 7 |
| SEC-01 | 27-10 | scoped grants in a new suite version | SATISFIED (run-time sufficiency: human item) | ten -v2 suites, apply-suites.test.ts |
| SEC-02 | 27-11 | template copy refuses outside links | SATISFIED | templates.test.ts legs 43-48 |
| SEC-03 | 27-12 | CI `npm ci --ignore-scripts` | SATISFIED | 5/5 lines, identity leg 11, CI green |

No orphaned requirements: REQUIREMENTS.md maps exactly HRN-01..07 and SEC-01..03 to Phase 27, and every one is
claimed by a plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all 47 phase-changed files) | - | TBD / FIXME / XXX / TODO / HACK | none found | Debt-marker gate clear (positive control: the same file list returns matches for "Stryker") |
| (all phase-changed files) | - | email allowlist scan | none found | only the approved gmail appears |
| 27-02-SUMMARY.md | 95, 116-117, 139 | stale claim | Warning | Says Q10 is delivered as for...of; d11c1341 reverted it |
| tools/evals/templates.ts | 447-452 | `assertBelowRuns` is a string prefix check with no normalization | Info | A recorded cwd such as `<slim root>/runs/../x` in raw/started.json would pass the resume guard; the file is harness-written and local, so low risk; worth a look in /gsd-secure-phase |
| tools/evals/trace.ts | 231 | `Array.isArray` on tool_result content | Info | Content is `unknown` inside a Zod-parsed transcript, then narrowed by hand plus `textPartSchema`; the parse site itself is Zod, so HRN-07 holds |
| tools/evals/stryker.base.ts | 8 | HRN-07 calls it "byte-identical" to the workspace copies | Info | It is not (comments, tsconfigFile, tempDirName already differ, and this line adds one more); stryker-base.test.ts passes, so the drift guard tolerates the known differences. The requirement wording is inaccurate, not the code |

### Human Verification Required

### 1. v2 apply-suite grants are enough at run time

**Test:** On the next measured run of a v2 apply suite (for example apply-tddux-tpp-v2), read the transcript for
refused or classifier-routed tool calls.
**Expected:** The session finishes its task with `Edit(<task path>) Read({plugin}/**) Bash(npx vitest *) Bash(npx tsc *)`
and nothing it needed was refused.
**Why human:** It only shows in a paid `claude -p` session, which D-14 rules out for this phase. 27-10-SUMMARY names
the residual: a session that runs `npm test` or a bare `npx vitest` is outside the v2 list.

### Gaps Summary

There is one gap, and it is a decision. ROADMAP SC1 and HRN-01 list "`for...of` style" (review item Q10). The executor
applied it in 0f37d2aa. Claude then reverted it in d11c1341, citing Lars's standing rule (lars-type-safety,
2026-10-27): "I prefer (always use) functional JavaScript APIs like the Array extension methods over loops". The AFK
log records that as Claude's call. Lars has not ruled on it, and the roadmap, the requirement and 27-02-SUMMARY.md
were never updated to match. The decline looks right, because it follows Lars's own rule, but only Lars can accept
it. To accept it, add this to the frontmatter and drop `for...of` style from SC1 and HRN-01:

```yaml
overrides:
  - must_have: "tools/evals has the deferred maintainability changes, including for...of style (Q10)"
    reason: "Q10 declined under Lars's 2026-10-27 rule preferring Array methods over loops; 0f37d2aa reverted in d11c1341"
    accepted_by: "Lars"
    accepted_at: "<ISO timestamp>"
```

Correct 27-02-SUMMARY.md to record the revert as well. All other must-haves are met in the code, pass their named
tests on this machine, and are green in CI: mutation score 100 on every row of both `tools/evals` configs (forced) and
on every Workspace mutation row.

---

_Verified: 2026-12-11T17:44:00Z_
_Verifier: Claude (gsd-verifier)_
