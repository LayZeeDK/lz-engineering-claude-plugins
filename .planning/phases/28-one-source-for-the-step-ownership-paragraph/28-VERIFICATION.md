---
phase: 28-one-source-for-the-step-ownership-paragraph
verified: 2026-12-12T06:17:30Z
status: human_needed
score: 8/8 must-haves verified
covered_files:
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c11-match-existing-test-style.md
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c12-structure-this-test.md
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c13-fail-for-right-reason.md
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json
  - .claude/skills/tddux-red-workspace/package.json
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts
  - .claude/skills/tddux-red-workspace/tools/evasions/attack-entries.test.ts
  - .claude/skills/tddux-red-workspace/tools/evasions/attack-entries.ts
  - .claude/skills/tddux-red-workspace/tools/grading/grade.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/regions.ts
  - .claude/skills/tddux-red-workspace/tools/rgr-cases.json
  - .claude/skills/tddux-red-workspace/tools/routing-gate/context-edits.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/context-edits.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/context.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.test.ts
  - .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-01-PLAN.md
  - .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-01-SUMMARY.md
  - .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-02-PLAN.md
  - .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-02-SUMMARY.md
  - .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-03-PLAN.md
  - .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-03-SUMMARY.md
  - evals/tddux/routing/routing-c11/graders/owner-fired.md
  - evals/tddux/routing/routing-c11/graders/quiet-tddux-refactor.md
  - evals/tddux/routing/routing-c11/graders/quiet-tddux-tpp.md
  - evals/tddux/routing/routing-c11/prompt.md
  - evals/tddux/routing/routing-c12/graders/owner-fired.md
  - evals/tddux/routing/routing-c12/graders/quiet-tddux-refactor.md
  - evals/tddux/routing/routing-c12/graders/quiet-tddux-tpp.md
  - evals/tddux/routing/routing-c12/prompt.md
  - evals/tddux/routing/routing-c13/graders/owner-fired.md
  - evals/tddux/routing/routing-c13/graders/quiet-tddux-refactor.md
  - evals/tddux/routing/routing-c13/graders/quiet-tddux-tpp.md
  - evals/tddux/routing/routing-c13/prompt.md
  - plugins/tddux/references/red-green-refactor.md
  - plugins/tddux/skills/tddux-red/SKILL.md
  - plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md
  - plugins/tddux/skills/tddux-refactor/SKILL.md
  - plugins/tddux/skills/tddux-tpp/SKILL.md
  - tools/evals/port-cases.test.ts
covered_digest: "v4:sha256:e9fe8d85f2949d64cafd4013cea17a438599c749b598f5420dde539b06ee509b"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 7/8
  gaps_closed:
    - "SC2: any shipped SKILL.md the change touches passes the instruction-file review: the thermos bug and quality reviewers and the plugin-dev skill-reviewer"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Run the 28-EVAL-PROPOSAL.md run set (Arm A natural routing-c11..c13 plus c5/c9, Arm B forced-sibling; 88 sessions) on Opus 5.5 and Sonnet 5.5, after Lars's yes on that exact run"
    expected: "By the proposal's fixed reading rule, tddux-red fires on the stance, test-shape and right-reason asks, also when a sibling skill loads first, and no quiet grader fires"
    why_human: "Model routing on the new branch (a) wording is runtime behaviour the gate cannot see, and the run is metered: it waits for Lars's yes (only \"1-2: OK\" of 2026-12-11 exists, covering the v2 grants smoke run, not this run)"
---

# Phase 28: One source for the step-ownership paragraph Verification Report

**Phase Goal:** The step-ownership paragraph repeated in five files has one source or a drift guard. It is a phase of
its own because it may change shipped `SKILL.md` text, which gets the instruction-file review with nothing else mixed
in. It also carries RED-01, the one other shipped-text change (Lars, 2026-12-10).
**Verified:** 2026-12-12T06:17:30Z (local 07:17)
**Status:** human_needed
**Re-verification:** Yes - after gap closure (previous: gaps_found, 7/8)
**Checked at:** HEAD 8980742c (pushed; origin/gsd/tddux-0.1.1 equals HEAD). 2c4388a0 is the last commit that changes
code or shipped text. 2c4388a0..8980742c changes only planning docs: 28-INSTRUCTION-REVIEW.md (4cdc1849), then
28-SECURITY.md, 28-EVAL-PROPOSAL.md and 28-03-SUMMARY.md (10b4f1db, 8980742c).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / SRC-02: a test fails when any copy differs from the source (drift guard) | VERIFIED (regression check) | `askClassDrift` still imported and spread into `runGate` (check-rgr-routing.ts:21, :60). `node --test tools/routing-gate/drift.test.ts`: 25/25 pass (one more than before: the IR-37 registry-omission test). Gate output at HEAD: 7 `[cls-05] ask-class drift` PASS rows (3 step-1 tables with 19 classes and omits [], 3 narratives and laws-classify with pinned omissions). drift.test.ts and the new context-edits.test.ts are in the `check` script |
| 2 | SC2: any shipped SKILL.md the change touches passes the instruction-file review (thermos bug + quality reviewers + plugin-dev skill-reviewer) | VERIFIED (gap closed) | Round 5 ran the thermos pair over f3796b70..ca0dd04e, the whole shipped diff of the five files (raw reports p28-thermos-bug-final.md and p28-thermos-quality-final.md; nothing above Low/minor). The fixes it set off changed only tddux-red's right-reason paragraph and the report-line rule, and rounds 6-8 reviewed those edits again: round 6 the skill-reviewer on 0df2b310 and the thermos pair on 1e30fd03 (Medium findings, fixed in 4469eed4); round 7 the skill-reviewer and thermos bug on 4469eed4 (Low, fixed in 57612ea4); round 8 thermos quality on 57612ea4 ("nothing above minor": one minor, two cosmetic). 2c4388a0 applies round 8's own suggested alternative wording ("call it a stopped step") and its cosmetic "(a false green)"; IR-51 stays as cosmetic. 28-INSTRUCTION-REVIEW.md frontmatter reads round 8, all three reviewers, status closed. I read the final paragraph (SKILL.md:58-66) against the stop rule (:84-87), the report-line rule (:89) and the no-line list (:105-108): they agree. See the note under Gaps Summary |
| 3 | SC3: no skill description changed; routing gate and tools/evals shipped-text and skill-contract checks pass; no paid eval ran | VERIFIED | Frontmatter block of all four SKILL.md files byte-identical f3796b70 vs HEAD (sha256 equal per file); no `description:` line in `git diff f3796b70 HEAD -- plugins`. `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, 861/861; RED-REFS, RGR-ROUTING (descriptions within the 1536 cap), EVASIONS (39 CAUGHT, 0 OPEN, 7 CEILING), variants, routing selfcheck and RED-SAMPLES all GREEN. tools/evals single files shipped-contract, shipped-text, check-skills, loop-text, port-cases, mutation-rows: 220/220; `check-skills.ts` OK; `check-cases.ts` OK (33 suites, 199 cases). `git log f3796b70..HEAD -- evals/results` empty; `git status -- evals plugins .claude` clean; no RED-01 results folder |
| 4 | SC4 / RED-01: branch (a) of the three step-1 tables routes the three asks; c11-c13 corpus cases with removal controls; each has a routing eval prompt | VERIFIED (regression check) | Gate rows `exhaustive -- {red,tpp,refactor}-step1 routes c11/c12/c13 -- tddux-red via #1a` PASS (9), at-most-one PASS (3), seam and laws non-step-1 routers PASS (6). Removal controls pass at HEAD: 9 exhaustive, 6 floors, 3 red-modes, plus the IR-33 leg "a tidy ask to restructure an existing test satisfies neither the c12 case nor the shape class". routing-c11..c13 prompt and grader files unchanged since 0812ccb5 |
| 5 | SC5: guard code inside a mutation config; every mutation config reads 100 in CI on the phase's last commit | VERIFIED | `tools/routing-gate/*.ts` (now including context-edits.ts) is in the red stryker.config.ts mutate list and the workflow `gate` row; all three stryker.base.ts keep `thresholds: { high: 100, low: 100, break: 100 }`. Workspace mutation 48936499921 (workflow_dispatch, headSha 4cdc1849): completed/success, 15/15 jobs success (red and refactor workspaces, src and test-code). Evals mutation 48936502378 (workflow_dispatch, headSha 4cdc1849): completed/success, 10/10 jobs success (src a-i, test-code t). 4cdc1849 is the docs-only child of 2c4388a0, the last code commit; the commits after it change planning docs only |
| 6 | D-11: tddux-red's Doing-mode bullet admits the three asks | VERIFIED (regression check) | SKILL.md:31-36 lists the three asks; `[cls-03] mode gate admission -- red-modes admits [c2, c3, c4, c8, c10, c11, c12, c13]` PASS; the three "stops admitting" removal controls pass |
| 7 | Fail-closed rows (unknown omission, unparsed source or copy, dangling back-reference, registry class missing from the seam) | VERIFIED (regression check) | drift.test.ts legs pass, including the new "an omission that names no registered class fails the registry row"; evasion CLS5 CAUGHT |
| 8 | 28-03: RED-01 paid eval proposal written and not run | VERIFIED | 28-EVAL-PROPOSAL.md (reconciled in 10b4f1db and 8980742c) keeps Arm A natural (routing-c11..c13 plus c5 and c9), Arm B forced-sibling ("not created until Lars says yes"), Opus 5.5 and Sonnet 5.5, 88 sessions, about $11 to $19, two parts of at most 30 min, the reading rule, and a `Blocked on Lars` item. No forced-sibling case files and no results folder exist |

**Score:** 8/8 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `tools/routing-gate/drift.ts` | askClasses, omits, registryProblems, askClassDrift | VERIFIED | Called from check-rgr-routing.ts; 5b33e585 dropped exports used only inside |
| `tools/routing-gate/drift.test.ts` | real-tree legs, removal controls, fixture legs | VERIFIED | 25 tests, in the check script |
| `tools/routing-gate/context-edits.ts` (new) | test-only removal-control edits and `realGateContext` | VERIFIED | In the gate mutation row; context-edits.test.ts in the check script |
| `tools/rgr-cases.json` | c11-c13 owned by tddux-red | VERIFIED | c12 tokens now include `the test being written` (IR-33) |
| `plugins/tddux/skills/tddux-red/SKILL.md` | branch (a), Doing bullet, right-reason paragraph | VERIFIED | Right-reason paragraph at :58-66 |
| `28-INSTRUCTION-REVIEW.md` | review record, final round | VERIFIED | round 8, three reviewers, status closed (body heading still says "round 1": cosmetic) |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| check-rgr-routing.ts | drift.ts | `...askClassDrift(context)` in runGate | CONNECTED |
| drift.ts | red-green-refactor.md | beck-seam source surface | CONNECTED (registry row PASS) |
| package.json check | drift.test.ts, context-edits.test.ts | node --test list | CONNECTED |
| rgr-cases.json | three step-1 tables | exhaustive rule by matchTokens | CONNECTED (9 PASS rows) |
| rgr-cases.json | evals/tddux/routing/routing-c11..13 | port-cases.ts | CONNECTED (port-cases tests pass; check-cases OK) |
| red stryker.config.ts / workspace-mutation.yml | tools/routing-gate/*.ts | mutate globs | CONNECTED |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data. The gate reads the real shipped tree.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Drift guard tests | `node --test tools/routing-gate/drift.test.ts` (red workspace, Node v26.13.0) | 25 pass, 0 fail | PASS |
| Red workspace check | `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | exit 0, 861/861, every SUMMARY GREEN | PASS |
| tools/evals shipped-text and contract | `node --test` shipped-contract, shipped-text, check-skills, loop-text, port-cases, mutation-rows | 220 pass | PASS |
| check-skills / check-cases | `node tools/evals/check-skills.ts`, `node tools/evals/check-cases.ts` | OK / OK | PASS |
| Description unchanged since f3796b70 | frontmatter sha256 per SKILL.md, f3796b70 vs HEAD | 4/4 equal | PASS |
| ASCII and maintainer identity, f3796b70..8980742c | allowlist-inversion scan of added lines, commit messages, author and committer | 0 non-ASCII lines, 0 email-shaped tokens other than the approved address, 0 other identities (positive control passed) | PASS |
| Workspace mutation (forced) | `gh run view 48936499921 -R tddux/tddux` | headSha 4cdc1849, completed/success, 15/15 jobs success | PASS |
| Evals mutation (forced) | `gh run view 48936502378 -R tddux/tddux` | headSha 4cdc1849, completed/success, 10/10 jobs success | PASS |

Not run, by the brief's rules: Stryker, the full tools/evals check, any `claude` call.

### Probe Execution

No probes are declared for this phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SRC-02 | 28-01, 28-02 | One source or a drift guard; changed SKILL.md passes the instruction-file review | SATISFIED | Truths 1, 2, 5 |
| RED-01 | 28-02, 28-03 | Branch (a) routes the three asks; body text only; corpus cases and eval prompts; review; paid eval waits for Lars | SATISFIED (the paid eval is a human item) | Truths 2, 3, 4, 6, 8 |

No orphaned requirements: REQUIREMENTS.md maps only SRC-02 and RED-01 to Phase 28.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| 41 changed non-planning files | - | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | none found | - |
| 28-INSTRUCTION-REVIEW.md | 13 | Body heading still says "round 1"; rounds 6-8 rows sit in the round 5 table | Info | Record still readable; frontmatter is right |

### Human Verification Required

### 1. RED-01 paid routing eval

**Test:** Run the 28-EVAL-PROPOSAL.md run set (Arm A natural routing-c11..c13 plus c5/c9, Arm B forced-sibling; 88
sessions) on Opus 5.5 and Sonnet 5.5, after Lars's yes on that exact run.
**Expected:** By the proposal's fixed reading rule, tddux-red fires on the three asks, also when a sibling skill loads
first, and no quiet grader fires.
**Why human:** Model routing on the new wording is runtime behaviour; the gate proves text structure only. The run is
metered and waits for Lars's yes; only "1-2: OK" of 2026-12-11 exists, and it covers the v2 grants smoke run. Not a gap.

### Gaps Summary

The previous gap is closed: the thermos bug and quality reviewers ran over the whole shipped diff (round 5), and each
later edit to the right-reason paragraph went through at least one more reviewer round until round 8 found nothing
above minor. No gap remains, and both forced mutation runs on 4cdc1849 read 100 on every row.

One note, not a gap: 2c4388a0 (the last shipped-text commit) got no further review round of its own. It applies the
round 8 quality reviewer's own suggested alternative ("call it a stopped step ...") and the cosmetic "(a false green)",
and I found it consistent with the stop rule and the report-line rules. The thermos bug reviewer and the skill-reviewer
last saw the paragraph at 4469eed4; the 57612ea4 edits use their round 7 fix wording and were reviewed by the thermos
quality reviewer in round 8. If Lars reads his every-edit review rule as needing a reviewer pass on 2c4388a0 as well,
that is one short skill-reviewer pass over `git diff 57612ea4 2c4388a0 -- plugins`.

---

_Verified: 2026-12-12T06:17:30Z_
_Verifier: Claude (gsd-verifier)_
