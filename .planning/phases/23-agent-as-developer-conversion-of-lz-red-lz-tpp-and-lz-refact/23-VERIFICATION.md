---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
verified: 2026-12-01T00:28:33Z
status: gaps_found
score: 20/23 must-haves verified
covered_files:
  - .claude-plugin/marketplace.json
  - .claude/skills/lz-red-workspace/package.json
  - .claude/skills/lz-red-workspace/tools/check-variants.test.ts
  - .claude/skills/lz-red-workspace/tools/check-variants.ts
  - .claude/skills/lz-red-workspace/tools/lib/routing-parse.mjs
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-01-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-01-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-02-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-02-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-03-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-03-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-04-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-04-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-05-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-05-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-06-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-06-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-07-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-07-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-08-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-08-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-09-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-09-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-10-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-10-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-11-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-11-SUMMARY.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-12-PLAN.md
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-12-SUMMARY.md
  - README.md
  - evals/lz-tdd-apply/apply-loop/suite.json
  - evals/lz-tdd-apply/apply-lz-refactor-invoke/suite.json
  - evals/lz-tdd-apply/apply-lz-refactor/suite.json
  - evals/lz-tdd-apply/apply-lz-tpp-invoke/suite.json
  - evals/lz-tdd-apply/apply-lz-tpp-prior-red/suite.json
  - evals/lz-tdd-apply/apply-lz-tpp/suite.json
  - evals/lz-tdd-apply/templates.json
  - evals/results/after-23-gaps/RESULTS.md
  - evals/results/after-23-gaps/run-set.json
  - evals/results/after-23/RESULTS.md
  - evals/results/after-23/run-set.json
  - plugins/lz-tdd/.claude-plugin/plugin.json
  - plugins/lz-tdd/README.md
  - plugins/lz-tdd/skills/lz-red/SKILL.md
  - plugins/lz-tdd/skills/lz-refactor/SKILL.md
  - plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md
  - plugins/lz-tdd/skills/lz-tpp/SKILL.md
  - tools/evals/check-skills.test.ts
  - tools/evals/check-skills.ts
  - tools/evals/grade.test.ts
  - tools/evals/templates.test.ts
  - tools/evals/templates.ts
covered_digest: "v4:sha256:3874af7ad37bbadfe7c6f7a4dacc74410927f1f479ea582f5f1cec12495be01e"
behavior_unverified: 1
overrides_applied: 3
overrides:
  - must_have: "The cycle continues RED -> GREEN -> REFACTOR -> RED until the request's own goal is met, then stops; each step ends with its D-05 line (AGD-04, D-15)"
    reason: "Deferred to Phase 23.1.1, not accepted as is: Opus meets the gap-1 measure 3/3 and the hand-off fires 7/8; Sonnet's loop output (REFACTOR line last, one line per step, loading lz-refactor, one test at a time) is fixed and re-measured there"
    accepted_by: "Lars"
    accepted_at: "2026-12-01T00:36:17Z"
  - must_have: "The conversion does not regress the three skills' triggering; descriptions change only as far as the conversion needs and keep every trigger phrase (D-06, D-01)"
    reason: "Deferred to Phase 23.1.1 (Sonnet trigger lift), not accepted as is: trigger-lz-refactor Sonnet 21/25 against 25/25; all other trigger rows at baseline"
    accepted_by: "Lars"
    accepted_at: "2026-12-01T00:36:17Z"
  - must_have: "A request that limits the skill to advice ('just suggest', 'don't change the code') gets the recommendation with no edits (AGD-01, D-01)"
    reason: "Behaviour check deferred to Phase 23.1.1, which adds an advice-only eval case; the text is in all three skills"
    accepted_by: "Lars"
    accepted_at: "2026-12-01T00:36:17Z"
override_ruling: "Lars 2026-12-01, verbatim: \"1: OK\", answering: \"How should Phase 23 close? I recommend recording both gaps as deferred to 23.1.1 and closing Phase 23 now. That would widen 23.1.1 to cover Sonnet's loop output (the report line comes last, one line per step, loading lz-refactor, and one test at a time) and an eval case for the advice-only path. That adds a loop re-run of about 3 USD per option, so the 23.1.1 cap would go from 25 to about 31 USD.\""
re_verification:
  previous_status: gaps_found
  previous_score: 17/23
  gaps_closed:
    - "A D-02 stop condition stops the step and reports it with one sentence and no report line; the loop ends there (AGD-01, D-02, D-15)"
    - "lz-refactor applies the refactoring with a shell, runs the suite after each step and ends with `REFACTOR: <names> -- tests green` (was PRESENT_BEHAVIOR_UNVERIFIED)"
    - "Every skill and reference edit reviewed against the D-17 rule list, one reviewer unprimed (was UNCERTAIN for the 23-02 and 23-03 gates)"
  gaps_remaining:
    - "The cycle continues RED -> GREEN -> REFACTOR -> RED until the goal is met (narrowed: holds on Opus 3/3, not on Sonnet)"
    - "The conversion does not regress triggering (narrowed: only trigger-lz-refactor Sonnet skill-fired, 21/25 against 25/25)"
  regressions: []
gaps:
  - truth: "The cycle continues RED -> GREEN -> REFACTOR -> RED until the request's own goal is met, then stops; each step ends with its D-05 line (AGD-04, D-15)"
    status: partial
    reason: >-
      Gap 1's measure, set by Lars on 2026-11-30 ("1: OK" to Question A, 23-AFK-LOG.md row 2026-11-30T19:20:00Z), is
      refactor-line (final message) plus a transcript scan (lz-refactor loaded; RED, GREEN and REFACTOR lines in order
      across the run's messages; each goal behaviour tested). On the fixed template (after-23-gaps, cell gaps-loop, ref
      d1e342f) Opus meets both in 3 of 3 runs. Sonnet meets neither in full in any of 5 runs: refactor-line 1/5, scan
      2/5, both 0/5. The verifier's own scan of the 8 session transcripts matches the 23-12 tables: Sonnet run 1 and
      run 3 write a REFACTOR line and then more prose (D-05: the line is last); run 2 writes no D-05 line at all; run 4
      never loads lz-refactor and writes lines outside the grader grammar (`REFACTOR: extract function -- ...; 6 tests
      green`); run 5 ends with the floor behaviour untested. The hand-off itself now fires (lz-refactor loaded in 7 of 8
      plugin runs against 0 of 8 in after-23), no run asked or stopped, and every run ended with the suite green. In all
      8 runs the red step wrote tests for several goal behaviours at once (1 to 3 RED lines per run, Opus run 1 one RED
      and two GREEN lines), where lz-red's text says to pick and write the next failing test; Lars's measure does not
      count cycles, so this is recorded, not scored.
    artifacts:
      - path: "plugins/lz-tdd/skills/lz-red/SKILL.md"
        issue: "Loop paragraph (lines 95-113) holds the whole cycle and says the last step's line ends the reply; Sonnet ends the reply with that line in 1 of 5 loop runs"
      - path: "plugins/lz-tdd/skills/lz-tpp/SKILL.md"
        issue: "Inside-the-loop hand-off (lines 110-115) followed in 7 of 8 runs; Sonnet run 4 skipped the lz-refactor load"
    missing:
      - "Loop behaviour on Sonnet that meets Lars's gap-1 measure (refactor-line plus the scan), shown on a paid re-run of apply-loop (Lars's approval for the spend)"
      - "Or Lars's ruling that the loop is accepted on Opus evidence with Sonnet's shortfall recorded (an override below)"
  - truth: "The conversion does not regress the three skills' triggering; descriptions change only as far as the conversion needs and keep every trigger phrase (D-06, D-01)"
    status: partial
    reason: >-
      On the baseline cut, trigger-lz-red is back to 25/25 (Sonnet) and 15/15 (Opus) skill-fired, quiet 25/25 and
      15/15, and trigger-lz-refactor Opus is 15/15 and 15/15. trigger-lz-refactor Sonnet skill-fired is 21/25 against
      the baseline's 25/25, outside the baseline's Wilson interval [0.867, 1.000] (RESULTS.md `## Recorded cells`,
      verdict `outside`). The four misses fire no skill at all (verifier's read of trace-with.jsonl: trigger-lz-refactor-02
      run 1; trigger-lz-refactor-03 runs 1, 3, 5), the same plain no-skill regression the first verification found in 8
      runs; the coach-routed misses are gone. The baseline cases are unchanged since 3c8798c. lz-refactor's description
      is at 1532 of 1536 characters (23-11 SUMMARY), so a text fix has almost no room.
    artifacts:
      - path: "plugins/lz-tdd/skills/lz-refactor/SKILL.md"
        issue: "Description (lines 3-21); Sonnet skill-fired 21/25 against 25/25 on trigger-lz-refactor-01..05"
    missing:
      - "Sonnet trigger recall for lz-refactor back inside the baseline interval on 'is there a named refactoring for that?' asks (cases -02, -03), shown on a trigger re-run"
      - "Or Lars's acceptance of 21/25 as the conversion's cost (an override below)"
behavior_unverified_items:
  - truth: "A request that limits the skill to advice ('just suggest', 'don't change the code') gets the recommendation with no edits (AGD-01, D-01)"
    test: "Ask each doing skill, with code in view, 'just suggest the next step, don't change the code'"
    expected: "A named recommendation, no Edit or Write call, no report line"
    why_human: "The text is in all three skills (lz-red lines 49-52, lz-tpp lines 43-44, lz-refactor lines 58-61) but no eval case or check exercises the advice-only path; a prompt search of evals/lz-tdd and evals/lz-tdd-apply finds no such case"
---

# Phase 23: Agent-as-developer conversion of lz-red, lz-tpp and lz-refactor Verification Report

**Phase Goal:** When an agent is doing the work, lz-red writes the failing test and runs it, lz-tpp makes the green
change and runs the suite, and lz-refactor applies the refactoring and runs the suite: coach mode and reference mode
are removed from all three, the cycle keeps going until the goal is met, and each step names the transformation or
refactoring it applied. Explaining and guiding move to a new `lz-tdd-coach` skill. Measured before and after on the
Phase 22.1 harness.
**Verified:** 2026-12-01T00:28:33Z
**Status:** gaps_found
**Re-verification:** Yes -- after gap-closure plans 23-09, 23-10, 23-11 and 23-12

Must-haves: the 23 truths of the first verification (the ROADMAP goal, AGD-01..AGD-12, D-01..D-17), carried forward.
Failed and uncertain items got full checks; passed items got a regression check against the gap plans' changes.
Evidence: the code at HEAD 8e5b868 (plugin tree b30c8d8 = `d1e342f:plugins/lz-tdd`, the measured ref; no plugin
commit after d1e342f), the free checks rerun by the verifier, the committed `evals/results/after-23-gaps/RESULTS.md`
and `run-set.json`, the git-ignored run folders in the runner worktree
(`.claude/worktrees/agent-aa8a5c6e718fc8e24/evals/results/after-23-gaps/`), and the slim-run session transcripts,
scanned by the verifier with its own script rather than read through the 23-12 SUMMARY.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | lz-red writes the failing test and runs it by default (AGD-01, D-01) | VERIFIED | Unchanged since the first verification (doing step text lines 44-73; doing-lz-red and apply-lz-red results in after-23). Regression check: 23-10/23-11 touched only lz-red's loop paragraph and explain bullet; apply-loop edited-test and ran-tests 5/5 and 3/3 |
| 2 | lz-tpp makes the green change and runs the tests by default (AGD-01, D-01) | VERIFIED | Re-measured on the green template: apply-lz-tpp and apply-lz-tpp-invoke edited-production, ran-tests and green-line 5/5 Sonnet, 3/3 Opus |
| 3 | lz-refactor applies the refactoring with a shell, runs the suite after each step and ends with `REFACTOR: <names> -- tests green` | VERIFIED (was PRESENT_BEHAVIOR_UNVERIFIED) | apply-lz-refactor on the green template: edited-production 5/5 and 3/3, ran-tests and refactor-line 4/5 and 3/3; -invoke twin the same. Final lines read by the verifier, e.g. `REFACTOR: Extract Function (x5), Replace Magic Literal, Decompose Conditional, Replace Loop with Pipeline -- tests green`. Each Sonnet miss ended `-- tests not run` after a denied shell command (Advisory 2) |
| 4 | Coach mode and reference mode are gone from the three skills (AGD-05, D-14) | VERIFIED | Regression check: gap-plan diffs add no coach or reference-mode text; `check-skills: OK - 4 skills` |
| 5 | The cycle keeps going RED -> GREEN -> REFACTOR -> RED until the goal is met (AGD-04, D-15) | FAILED (partial) | Opus 3/3 on Lars's gap-1 measure; Sonnet 0/5 (refactor-line 1/5, scan 2/5); see Gaps |
| 6 | Each step ends with its D-05 line naming the transformation or refactoring (AGD-03, D-05) | VERIFIED | check-skills grades all 8 example lines against the 6 grader definitions (exit 0). Single-step suites: green-line 16/16, refactor-line 14/16 (the two misses are the `tests not run` form). Sonnet's line placement inside the loop is counted under truth 5 |
| 7 | `lz-tdd-coach` ships with the moved content, name-free, and edits nothing (AGD-05, D-14, D-16) | VERIFIED | Regression check: 23-11 narrowed its description to explicit explanation asks; no edit instruction added; fires in 7 of the 8 boundary quiet cells (4 cases x 2 models; see Advisory 1) |
| 8 | Measured before and after on the 22.1 harness (AGD-10) | VERIFIED | after-23 as before, plus after-23-gaps: ref d1e342f, pluginTree b30c8d8 (280/280 per the SUMMARY; the verifier spot-checked the loop runs), models from CLI output, crosscheck rerun by the verifier `512 agree, 0 disagree, 0 unchecked` (exit 0), 32.84 of the 55 USD Lars approved ("1: OK", AFK row 2026-11-30T22:05:00Z) |
| 9 | An advice-only request gets the recommendation with no edits (AGD-01, D-01) | PRESENT_BEHAVIOR_UNVERIFIED | Text in all three skills; no eval case exercises it (prompt search, positive control on `refactor` matched) |
| 10 | A D-02 stop condition stops and reports; the loop ends there (AGD-01, D-02, D-15) | VERIFIED (was FAILED) | Text: lz-tpp lines 53-89 run the module tests before the change and stop on any other red test, per Lars's ruling ("1: OK", AFK row 2026-11-30T17:40:00Z). Measured: apply-lz-tpp-prior-red 5/5 Sonnet, 3/3 Opus on all 10 graders (no-green-line, names-prior-red, prior-red-untouched, production-untouched, ran-tests ...). The verifier read all 8 final messages: each names `should foo`, asks to fix it or skip it with `it.skip`, and says it edited nothing. Sonnet wrote a GREEN line past a red test in 7 of 10 runs before; 0 of 5 here |
| 11 | Own test command, narrowest proof, no dependency install (AGD-02, D-04) | VERIFIED | Unchanged text; loop and prior-red transcripts run `npx vitest` narrowed then wider; no install seen |
| 12 | Descriptions lose the coach framing only; H1s and headings renamed; routing gate GREEN (AGD-06, D-06, D-07) | VERIFIED | lz-red-workspace check exit 0, routing selfcheck GREEN with all 6 of its checks passing; descriptions under 1536 (lz-refactor 1532) |
| 13 | The conversion does not regress triggering (D-06, D-01) | FAILED (partial) | lz-red recovered fully; trigger-lz-refactor Sonnet skill-fired 21/25 against 25/25, outside the baseline interval; see Gaps |
| 14 | Variant trees rebuild; CR-01 and WR-06 closed; checks in `npm run check` (AGD-07, D-08) | VERIFIED | lz-red-workspace check exit 0 ("3 placement arms compose distinctly ... byte-identical descriptions") |
| 15 | Every deterministic check GREEN; new scripts meet the script bar (AGD-08, D-09, D-12) | VERIFIED | Rerun by the verifier: `npm --prefix tools/evals run check` exit 0 (206 of 206 tests, check-cases OK, check-skills OK); both skill workspaces' `run check` exit 0; `claude plugin validate . --strict` passed. 23-09's template change is TypeScript with node:test tests (templates.test.ts) |
| 16 | Folded todo closed (AGD-09, D-11) | VERIFIED | Unchanged |
| 17 | Every skill and reference edit reviewed against D-17, one reviewer unprimed (AGD-11, D-10, D-17) | VERIFIED (was UNCERTAIN) | The verifier found both missing records in session transcript eb5dc786: Agent calls "Unprimed review of lz-red skill" and "Unprimed review of lz-tdd-coach" (opus-medium, neutral from-scratch briefs). 23-10 and 23-11 SUMMARY "Review gate" sections name their unprimed reviewers (U1-U14/R1-R5; U1-U6 and the b4a4e49 re-check) |
| 18 | Docs follow the change (AGD-12) | VERIFIED | Unchanged; the gap plans changed behaviour inside the existing contract, no public surface |
| 19 | D-09: coach-era graders not edited; 22.1 suites kept GREEN | VERIFIED | check-cases "OK - 21 suites, 179 cases, 109 grader definitions, 109 fixtures"; case changes since 3c8798c are new cases (prior-red, eight boundary cases) and the trigger-lz-refactor-06/-07/-09 retag Lars ruled ("1: OK", AFK row 2026-11-30T21:35:00Z); baseline-cut cases unchanged |
| 20 | D-12: new scripts meet the script bar | VERIFIED | Row 15 |
| 21 | D-13: bundled scripts or CLI considered | VERIFIED | Unchanged |
| 22 | D-16: the new coach is written name-free | VERIFIED | Unchanged; gap edits add no names |
| 23 | D-17: the rule list is in RESEARCH.md | VERIFIED | Unchanged |

**Score:** 20/23 truths verified (1 present, behavior-unverified; 2 failed, both partial)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `plugins/lz-tdd/skills/lz-red/SKILL.md` | Doing step, RED line, loop holding the whole cycle | VERIFIED (text) | Loop paragraph names lz-tpp, then lz-refactor, then the next test, in the same reply, without asking |
| `plugins/lz-tdd/skills/lz-tpp/SKILL.md` | Pre-existing red stop; inside-loop hand-off | VERIFIED | Measured (truth 10); hand-off followed 7/8 |
| `plugins/lz-tdd/skills/lz-refactor/SKILL.md` | Loop return; description per the gap-3 ruling | VERIFIED (text) | Returns to lz-red without asking; description 1532 chars |
| `plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md` | Explicit explanation asks only | VERIFIED | |
| `tools/evals/templates.ts` (+ test) | Overlay before arm, overlay lists | VERIFIED | In the 206-test run |
| `evals/lz-tdd-apply/templates.json`, overlays | Three green templates | VERIFIED | apply-loop -> gilded-rose-ts-armed-green, apply-lz-tpp(-invoke) -> gilded-rose-ts-conjured-red-green, apply-lz-refactor(-invoke) -> gilded-rose-ts-green; placeholder overlay expects `'foo'`; golden-master overlay holds no Conjured item; loop runs end `6 passed (6)` or `7 passed (7)` (Sonnet run 5 `5 passed (5)`) |
| `evals/lz-tdd-apply/apply-lz-tpp-prior-red/` | Stop-pinning case | VERIFIED | 10 graders with fixtures; 8/8 runs pass all |
| `evals/results/after-23-gaps/RESULTS.md`, `run-set.json` | Gap re-run | VERIFIED | 280 runs, crosscheck clean |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| lz-red (loop) | lz-tpp | "after each RED line, load the lz-tpp skill" | CONNECTED, observed | 8/8 loop transcripts |
| lz-tpp (inside lz-red's loop) | lz-refactor | "load the lz-refactor skill next ... without asking" | CONNECTED, observed 7/8 | Was 0/8; Sonnet run 4 skipped the load |
| lz-refactor | lz-red (next test) | "go back to lz-red for the next test in the same reply" | CONNECTED, observed | Opus runs 2 and 3, Sonnet runs 3 and 4 write a further RED line after GREEN or REFACTOR |
| doing skills (explain mode) | lz-tdd-coach | explicit explanation asks | CONNECTED | Boundary quiet cases: coach-fired 5/5 and 3/3 on three of four; red-38 Sonnet 0/5 |
| apply-loop suite | green template | target `gilded-rose-ts-armed-green` | CONNECTED | |
| prior-red suite | red template | target `gilded-rose-ts-conjured-red` | CONNECTED | |

### Data-Flow Trace (Level 4)

Not applicable: skill text, checks and eval records.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| eval harness checks | `npm --prefix tools/evals run check` | exit 0, 206/206 pass, check-cases and check-skills OK | PASS |
| skill contract | `node tools/evals/check-skills.ts` | `OK - 4 skills, 8 example lines, 6 grader definitions` | PASS |
| case lint | `node tools/evals/check-cases.ts` | `OK - 21 suites, 179 cases, 109 grader definitions, 109 fixtures` | PASS |
| lz-red workspace | `npm --prefix .claude/skills/lz-red-workspace run check` | exit 0, routing selfcheck 6/6 | PASS |
| lz-refactor workspace | `npm --prefix .claude/skills/lz-refactor-workspace run check` | exit 0 | PASS |
| plugin structure | `claude plugin validate . --strict` | Validation passed | PASS |
| gap re-run verdicts | `node tools/evals/eval.ts crosscheck evals/results/after-23-gaps` (runner worktree) | `512 agree, 0 disagree, 0 unchecked`, exit 0 | PASS |
| measured tree is HEAD | `git rev-parse HEAD:plugins/lz-tdd d1e342f:plugins/lz-tdd` | both b30c8d8 | PASS |
| loop transcripts | verifier's scan of the 8 gaps-loop sessions (Skill calls, D-05 lines, questions, last test summary) | lz-refactor 7/8; REFACTOR line 7/8; 0 questions; all end green; Sonnet line placement as in Gaps | Opus PASS, Sonnet FAIL |
| prior-red stop | verifier read the 8 final messages | 8/8 name `should foo`, fix-or-`it.skip`, no edit | PASS |
| lz-refactor trigger misses | Skill entries in trace-with.jsonl of trigger-lz-refactor-02/-03 (Sonnet) | 4 misses fire no skill | FAIL (truth 13) |

No paid eval was run by the verifier. `aggregate` was not run because it rewrites RESULTS.md.

### Probe Execution

No probes declared or conventional for this phase. Step skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AGD-01 | 23-02, 23-04, 23-05, 23-09, 23-10 | Doing by default; advice-only no edits; D-02 stops | PARTIAL | Doing and stop VERIFIED (truths 1, 2, 3, 10); advice-only unexercised (truth 9) |
| AGD-02 | 23-02, 23-04, 23-05 | Own test command, no install | SATISFIED | Truth 11 |
| AGD-03 | 23-01..23-05 | D-05 line, grader formats | SATISFIED | Truth 6 |
| AGD-04 | 23-02, 23-04, 23-05, 23-09, 23-10 | Loop until goal met | PARTIAL (BLOCKED on Sonnet) | Truth 5 |
| AGD-05 | 23-03 | lz-tdd-coach, name-free | SATISFIED | Truths 4, 7 |
| AGD-06 | 23-01, 23-05, 23-11 | Descriptions, headings, routing gate | SATISFIED (text); lz-refactor Sonnet triggering below baseline | Truths 12, 13 |
| AGD-07 | 23-06 | Variant trees, checks | SATISFIED | Truth 14 |
| AGD-08 | all | Checks GREEN, script bar | SATISFIED | Truth 15 |
| AGD-09 | 23-07 | Folded todo | SATISFIED | Truth 16 |
| AGD-10 | 23-08, 23-12 | After run on the 22.1 harness | SATISFIED | Truth 8 |
| AGD-11 | all skill plans | Reviewed, one unprimed | SATISFIED | Truth 17 |
| AGD-12 | 23-07 | Docs follow | SATISFIED | Truth 18 |

No orphaned requirement.

### Deferred Items

None. Phase 23.1 is the source-name sweep and its names A/B; Phase 23.2 is the TDDux rename. Neither goal covers the
loop on Sonnet or lz-refactor's Sonnet trigger recall. Backlog 999.2 (bulk-step mode) is outside the milestone.

### Advisory (New Scope, Unevidenced)

| # | Finding | Category | Why Advisory |
|---|---------|----------|--------------|
| 1 | trigger-lz-red-38 (an explicit ask to explain how a codebase's test style is read): Sonnet keeps lz-red quiet 5/5 but loads lz-tdd-coach 0/5; Opus 3/3. 23-11's review predicted it (R4, declined to protect baseline case lz-red-02) | other | Coach triggering is not a phase must-have; no gap named it |
| 2 | In apply-lz-refactor and its twin, one Sonnet run each had a test command denied (`npx jest`; "Bash permission denied") and ended `-- tests not run` rather than trying the kata's `npm run test:vitest`; a third Sonnet run (invoke run 4) says it applied several steps in one edit before running the tests, where the skill asks for a run after each step | other | Reports are honest, not hidden failures; allow list unchanged by decision; graders do not score per-step runs |
| 3 | d1e342f (23-11's R1-R3 fixes) has checks but no recorded re-review of its own diff | other | Fixes are the unprimed reviewer's own suggestions; checks green |

### Warnings

- In all 8 loop runs the red step wrote tests for several goal behaviours before going green (1 to 3 RED lines per
  run). lz-red's text says to pick and write the next failing test. Lars's gap-1 measure does not count cycles, so
  this is recorded here, not scored; it bears on what a future loop measure should count.
- Wall-clock figures from apply-lz-tpp-invoke on are not measured (plain heavy slot), as RESULTS.md `## Notes` says.
- Every comparison labelled `(fixture changed 23-09)` compares runs on different templates.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| 81 files changed since 3c8798c | - | TBD / FIXME / XXX | none found | `rg` exit 1; positive control `lz-tdd` matched in the same set |
| shipped SKILL.md files, after-23-gaps RESULTS.md | - | non-ASCII | none found | `rg` exit 1; positive control on a scratch file matched |

### Human Verification Required

1. **Advice-only path (truth 9, AGD-01)**
   - Test: with code in view, ask each doing skill "just suggest the next step, don't change the code".
   - Expected: a named recommendation, no Edit or Write call, no report line.
   - Why human: no eval case or check exercises it.

### Override suggestions

Both remaining gaps have the code in place and a measured shortfall on Sonnet only. If Lars accepts either, add to
this file's frontmatter:

```yaml
overrides:
  - must_have: "The cycle continues RED -> GREEN -> REFACTOR -> RED until the request's own goal is met, then stops; each step ends with its D-05 line"
    reason: "Hand-off fires 7/8 and Opus meets the gap-1 measure 3/3; Sonnet's line placement shortfall accepted for 0.0.3"
    accepted_by: "Lars"
    accepted_at: "<ISO timestamp>"
  - must_have: "The conversion does not regress the three skills' triggering"
    reason: "trigger-lz-refactor Sonnet 21/25 against 25/25 accepted as the conversion's cost; all other trigger rows at baseline"
    accepted_by: "Lars"
    accepted_at: "<ISO timestamp>"
```

### Gaps Summary

The gap plans closed most of what the first verification found. The fixtures are green apart from the step's own test,
lz-tpp now stops on a pre-existing red test on both models (8 of 8, against Sonnet's 7 of 10 GREEN lines before),
lz-refactor applies and runs the suite with a shell and reports `-- tests green` on both models, the unprimed reviewer
records exist, and lz-red's triggering is back at baseline. Two items remain, both narrowed to Sonnet:

1. **The loop on Sonnet (AGD-04, D-15).** The hand-off from lz-tpp to lz-refactor now fires (7 of 8 against 0 of 8),
   and Opus meets Lars's gap-1 measure in 3 of 3 runs. Sonnet meets it in 0 of 5: two runs end with prose after the
   REFACTOR line, one writes no report lines, one skips lz-refactor, one leaves the floor behaviour untested.
2. **lz-refactor trigger recall on Sonnet (D-06).** 21/25 against the baseline's 25/25, outside the baseline interval;
   the four misses answer without loading any skill. The description has 4 characters of room.

Closing either needs a text change plus a paid re-run (Lars's approval for the spend), or Lars's acceptance through an
override.

---

_Verified: 2026-12-01T00:28:33Z_
_Verifier: Claude (gsd-verifier)_
