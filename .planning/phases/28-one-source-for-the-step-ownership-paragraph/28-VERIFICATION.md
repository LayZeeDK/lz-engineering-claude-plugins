---
phase: 28-one-source-for-the-step-ownership-paragraph
verified: 2026-12-12T04:15:00Z
status: gaps_found
score: 7/8 must-haves verified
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
covered_digest: "v4:sha256:e0d1c36a2adf42818958d6ce944c6e70f9761e957797763afece8faf40550ec2"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "SC2: any shipped SKILL.md the change touches passes the instruction-file review: the thermos bug and quality reviewers and the plugin-dev skill-reviewer"
    status: partial
    reason: >-
      The two thermos reviewers saw only round 1 (range f3796b70..1776d1ed). The shipped text was then changed
      substantively in f637aec6, d5dfbf04, c1c59008 and 16836b4b (IR-01..IR-06, IR-17..IR-23, IR-28, WR-01, WR-02,
      IN-03): new branch (a) wording in five copies, the laws-classify routing of the three asks, and a new tddux-red
      instruction (a right-reason ask writes no new test, runs the named test alone, reads it against step 5, and ends
      with its RED or PIN line from its last run). Rounds 2-4 used plugin-dev:skill-reviewer only. Lars's rule
      (2026-12-01, memory agent-skill-instruction-changes-need-review) and SC2 name all three reviewers for every edit,
      so the text at HEAD has not passed the review SC2 names. D-07 also says re-review until findings are cosmetic;
      round 4 closed with two minor findings recorded (IR-29, IR-30). 28-INSTRUCTION-REVIEW.md frontmatter still
      reads round 1, status fixes_pending.
    artifacts:
      - path: "plugins/tddux/skills/tddux-red/SKILL.md"
        issue: "Doing-mode bullet, right-reason paragraph and report-line rule changed after round 1; never seen by the thermos reviewers"
      - path: "plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md"
        issue: "Laws-classify paragraph rewritten in d5dfbf04 (WR-02); never seen by the thermos reviewers"
      - path: "plugins/tddux/skills/tddux-tpp/SKILL.md"
        issue: "Branch (a) rewritten after round 1"
      - path: "plugins/tddux/skills/tddux-refactor/SKILL.md"
        issue: "Branch (a) rewritten after round 1"
      - path: "plugins/tddux/references/red-green-refactor.md"
        issue: "Seam sentence rewritten after round 1"
      - path: ".planning/phases/28-one-source-for-the-step-ownership-paragraph/28-INSTRUCTION-REVIEW.md"
        issue: "Frontmatter says round 1, status fixes_pending, reviewers listed for round 1 only"
    missing:
      - "One thermos bug-reviewer plus code-quality-reviewer round (neutral brief) over the shipped diff f3796b70..HEAD of the five files, with findings triaged; or Lars's explicit acceptance of skill-reviewer-only re-review rounds recorded as an override"
      - "Update 28-INSTRUCTION-REVIEW.md frontmatter to the final round, reviewers and status"
---

# Phase 28: One source for the step-ownership paragraph Verification Report

**Phase Goal:** The step-ownership paragraph repeated in five files has one source or a drift guard. It is a phase of
its own because it may change shipped `SKILL.md` text, which gets the instruction-file review with nothing else mixed
in. It also carries RED-01, the one other shipped-text change (Lars, 2026-12-10).
**Verified:** 2026-12-12T04:15:00Z (local 05:15)
**Status:** gaps_found
**Re-verification:** No - initial verification
**Checked at:** HEAD 0812ccb5 (local; origin at 4e22b85a). 4e22b85a..0812ccb5 changes only 28-EVAL-PROPOSAL.md, and
16836b4b..4e22b85a only 28-INSTRUCTION-REVIEW.md, so the CI runs on 4e22b85a cover the code and shipped text at HEAD.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / SRC-02: a test fails when any copy differs from the source (drift guard, D-01/D-02/D-09/D-10) | VERIFIED | `drift.ts` `askClassDrift` spread into `runGate` (check-rgr-routing.ts:21,60). Gate output at HEAD: 7 `[cls-05] ask-class drift` PASS rows (3 step-1 tables 19 classes omits [], 3 narratives and laws-classify with pinned omissions) plus the registry row. `node --test tools/routing-gate/drift.test.ts` 24/24 pass, including "removing one carried ask class from each guarded copy fails only that copy with MISSING" (all 7 copies, exact FAIL row asserted), the de-duplicate removal control on tpp-step1, EXTRA and OWNER fixtures, and the seam-sentence rejoin control |
| 2 | SC2: shipped text passes the instruction-file review (thermos bug + quality reviewers + plugin-dev skill-reviewer) | FAILED (partial) | Thermos reviewers ran in round 1 only (f3796b70..1776d1ed). Shipped text changed in four later commits, including a new tddux-red instruction; rounds 2-4 were skill-reviewer only. See gaps |
| 3 | SC3: no skill description changed; routing gate and tools/evals shipped-text and skill-contract checks pass; no paid eval ran | VERIFIED | Frontmatter block of all four SKILL.md files byte-identical f3796b70 vs HEAD (sha256 prefixes equal); no `description:` line in the diff. Cap rows 1507 / 1073 / 1510 of 1536. Red workspace `npm.cmd run check` exit 0 (858/858 tests, RGR-ROUTING GREEN, EVASIONS GREEN 39 CAUGHT 0 OPEN). tools/evals `shipped-contract`, `shipped-text`, `check-skills`, `loop-text`, `mutation-rows` tests 179/179; `check-skills.ts` OK; `check-cases.ts` OK (33 suites, 199 cases). `git log f3796b70..HEAD -- evals/results` empty; no untracked files under evals/ |
| 4 | SC4 / RED-01: branch (a) of the three step-1 tables routes stance, test-shape and right-reason asks; c11-c13 corpus cases with removal controls; each has a routing eval prompt | VERIFIED | Diff shows identical branch (a) text in red, tpp, refactor step 1 plus the seam. Gate rows `exhaustive -- {red,tpp,refactor}-step1 routes c11/c12/c13 -- tddux-red via #1a` PASS. Removal controls pass: 9 exhaustive (3 cases x 3 tables), 6 floors (seam, laws), 3 red-modes gate. `rgr-cases.json` c11-c13 use RED-01's verbatim requests. `evals/tddux/routing/routing-c1{1,2,3}/prompt.md` carry the three requests with owner/quiet graders; `port-cases.test.ts` 41/41 |
| 5 | SC5: guard code inside a mutation config; every mutation config reads 100 in CI on the phase's last commit | VERIFIED | `tools/routing-gate/*.ts` in red `stryker.config.ts` mutate list and the `gate` workflow row; `drift.test.ts` in the check script (test-code row). All three stryker.base.ts set `break: 100`, and the workflows guard the empty-mutate NaN case. Workspace mutation 48925077065 (workflow_dispatch, headSha 4e22b85a): completed/success, 15/15 jobs success (red and refactor workspaces, src and test-code). Evals mutation 48925079737 (workflow_dispatch, headSha 4e22b85a): completed/success, 10/10 jobs success (src a-i, test-code t). Note: the brief said these runs were on 16836b4b; GitHub reports headSha 4e22b85a, which differs from 16836b4b by one planning doc only |
| 6 | D-11: tddux-red's Doing-mode bullet admits the three asks so the mode gate does not drop them | VERIFIED | Doing bullet in tddux-red SKILL.md lists the three asks; tests "the red-modes gate stops admitting c11/c12/c13 when the doing bullet loses that ask" pass |
| 7 | Fail-closed: unknown omission surface, router surface without omissions, absent or unparsed source, unparsed copy, dangling back-reference, registry class missing from the seam are FAIL rows | VERIFIED | drift.test.ts legs for each pass; evasion CLS5 CAUGHT in the evasions run |
| 8 | 28-03 / D-08 / D-12: RED-01 paid eval proposal written (forced-sibling arm, models, sessions, cost, reading rule) and not run | VERIFIED | 28-EVAL-PROPOSAL.md has Arm A natural (routing-c11..c13 plus c5/c9 neighbours), Arm B forced-sibling, Opus 5.5 and Sonnet 5.5, 88 sessions, about $11-$18 from rename-23.2 per-run costs, a reading rule fixed in advance, and a `Blocked on Lars` question; no forced-sibling case files and no results folder exist |

**Score:** 7/8 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `.claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts` | askClasses, omits, classOwner, askClassDrift | VERIFIED | 214 lines, exported and called from check-rgr-routing.ts |
| `.claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts` | real-tree legs, removal controls, fixture legs | VERIFIED | 499 lines, 24 tests, in the check script |
| `.claude/skills/tddux-red-workspace/tools/rgr-cases.json` | c11-c13 owned by tddux-red | VERIFIED | 13 cases; selfcheck maps 13 cases to 13 prompts |
| `plugins/tddux/skills/tddux-red/SKILL.md` | branch (a) and Doing bullet route the three asks | VERIFIED | Wording present; the plan's `contains` text was later reworded to "how to fit a new test to the way the codebase already writes its tests" (IR-05/IR-17) |
| `evals/tddux/routing/routing-c13/prompt.md` | right-reason routing prompt | VERIFIED | "Does this test fail for the right reason?" |
| `.planning/.../28-EVAL-PROPOSAL.md` | paid eval proposal | VERIFIED | see truth 8 |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| check-rgr-routing.ts | drift.ts | `...askClassDrift(context)` in runGate | CONNECTED |
| drift.ts | red-green-refactor.md | `sourceSurface = "beck-seam"` parsed into GateContext | CONNECTED (registry row: beck-seam carries 19 classes) |
| package.json check script | drift.test.ts | node --test list | CONNECTED |
| rgr-cases.json | tpp/red/refactor step-1 | exhaustive rule by matchTokens | CONNECTED (9 PASS rows) |
| rgr-cases.json | evals/tddux/routing/routing-c11..13 | port-cases.ts | CONNECTED (port-cases.test.ts 41/41; check-cases OK) |
| 28-EVAL-PROPOSAL.md | rename-23.2 RESULTS.md | cost basis | PRESENT |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data. The gate reads the real shipped tree (realContext) in its tests, and the gate
output above came from the real files.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Drift guard tests | `node --test tools/routing-gate/drift.test.ts` (red workspace) | 24 pass, 0 fail | PASS |
| Red workspace check | `npm.cmd run check` (Node v26.13.0) | exit 0, 858/858, all SUMMARY lines GREEN | PASS |
| tools/evals shipped-text and contract | `node --test shipped-contract.test.ts shipped-text.test.ts check-skills.test.ts loop-text.test.ts mutation-rows.test.ts` | 179 pass | PASS |
| port-cases | `node --test tools/evals/port-cases.test.ts` | 41 pass | PASS |
| check-skills / check-cases | `node check-skills.ts`, `node check-cases.ts` | OK / OK | PASS |
| Workspace mutation | `gh run view 48925077065` | success, 15/15 jobs | PASS |
| Evals mutation | `gh run view 48925079737` | success, 10/10 jobs | PASS |

Not run, by the brief's rules: Stryker, the full tools/evals check, any `claude` call.

### Probe Execution

No probes are declared for this phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SRC-02 | 28-01, 28-02 | One source or a drift guard; any changed SKILL.md passes the instruction-file review (thermos bug + quality, skill-reviewer) | BLOCKED (partial) | Drift guard present and proven (truth 1); review clause not met at HEAD (truth 2) |
| RED-01 | 28-02, 28-03 | Branch (a) routes the three asks; body text only; corpus cases and eval prompts; instruction-file review; paid eval waits for Lars | SATISFIED for routing, corpus, prompts, no description change, no paid run; the review clause shares the truth 2 gap | Truths 3, 4, 6, 8 |

No orphaned requirements: REQUIREMENTS.md maps only SRC-02 and RED-01 to Phase 28.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (changed non-planning files) | - | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | none found | - |
| 28-INSTRUCTION-REVIEW.md | 1-11 | Frontmatter stale (round 1, fixes_pending) after four rounds | Info | Record misreports the review state |
| plugins/tddux/skills/tddux-red/SKILL.md | 53-60 | New instruction text beyond routing (right-reason handling and report-line rule) | Info | Inside RED-01's intent (the routed ask needs a defined action), but it is the part the thermos reviewers never saw |

ASCII scan of the five shipped files: no non-ASCII characters.

### Human Verification Required

### 1. RED-01 paid routing eval

**Test:** Run the 28-EVAL-PROPOSAL.md run set (Arm A natural routing-c11..c13 plus c5/c9, Arm B forced-sibling) on
Opus 5.5 and Sonnet 5.5, after Lars's yes on that exact run.
**Expected:** By the proposal's fixed reading rule, tddux-red fires on the three asks, including when a sibling skill
loads first, and no quiet grader fires.
**Why human:** Whether a model routes by the new branch (a) wording is runtime model behaviour; the gate proves the
text structure only. The run is metered and waits for Lars's yes (approved so far only as "1-2: OK" on 2026-12-11
for the v2 grants smoke run; RED-01's exact run is not approved). Not a gap.

### Gaps Summary

One gap, from one cause: the instruction-file review SC2 names (thermos bug reviewer, thermos code-quality reviewer,
plugin-dev skill-reviewer) covered the shipped text only as of 1776d1ed. Four later commits changed the shipped
routing text in five files and added a new tddux-red instruction for the right-reason ask, and those changes were
re-reviewed by the skill-reviewer alone. Everything else holds at HEAD: the drift guard fails on a removed class in
each of the seven copies, the RED-01 asks route to tddux-red in all copies with removal controls, no description
changed, no paid run happened, and both forced mutation runs concluded success at break 100.

Closing it takes one thermos pair round over the five shipped files (f3796b70..HEAD) with triage, plus updating
28-INSTRUCTION-REVIEW.md's frontmatter. If Lars accepts the skill-reviewer-only re-review as sufficient, record it as
an override:

```yaml
overrides:
  - must_have: "SC2: any shipped SKILL.md the change touches passes the instruction-file review: the thermos bug and quality reviewers and the plugin-dev skill-reviewer"
    reason: "Thermos reviewers covered round 1; later rounds were skill-reviewer only and closed at nothing above minor"
    accepted_by: "Lars"
    accepted_at: "<ISO timestamp>"
```

No gap is deferred: Phase 28 is the last phase of tddux@0.1.1.

---

_Verified: 2026-12-12T04:15:00Z_
_Verifier: Claude (gsd-verifier)_
