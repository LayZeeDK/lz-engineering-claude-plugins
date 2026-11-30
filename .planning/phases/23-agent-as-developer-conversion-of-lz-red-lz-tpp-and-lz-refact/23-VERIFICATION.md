---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
verified: 2026-11-30T16:30:31Z
status: gaps_found
score: 17/23 must-haves verified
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
  - README.md
  - evals/lz-tdd-apply/apply-loop/suite.json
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
covered_digest: "v4:sha256:a5541c5c777562b8b6576d74e4f38b071cf34aec031c9cc39ce09b62fb774ccb"
behavior_unverified: 2
overrides_applied: 0
gaps:
  - truth: "The cycle continues RED -> GREEN -> REFACTOR -> RED until the request's own goal is met, then stops; each step ends with its D-05 line (AGD-04, D-15)"
    status: failed
    reason: >-
      The only run that exercises the loop (apply-loop, 8 runs with the plugin) reached REFACTOR 0/8 (loop-lines 0/8,
      refactor-line 0/8). The saved transcripts show lz-refactor was loaded in 0 of 8 runs; every run loaded only lz-red
      and lz-tpp. Five Sonnet runs ended after one RED and one GREEN line with the rest of the goal (Conjured past its
      sell date, the quality floor) named as not done and no stop sentence; one Opus run wrote four tests and the code
      with no report lines and no refactor step; two Opus runs stopped to ask. The fixture is part of the cause: the
      gilded-rose-ts-armed template carries the kata's red `should foo` placeholder and an approvals snapshot the feature
      must break, so a skill that follows its own stop rules cannot reach REFACTOR there. The measurement therefore
      cannot show the loop working, and the runs also show it not working: the lz-tpp -> lz-refactor hand-off never fired
      even in the runs that treated GREEN as complete.
    artifacts:
      - path: "plugins/lz-tdd/skills/lz-tpp/SKILL.md"
        issue: "Lines 89-94 tell lz-tpp to load lz-refactor after GREEN inside lz-red's loop; 0 of 8 measured runs loaded lz-refactor"
      - path: "plugins/lz-tdd/skills/lz-red/SKILL.md"
        issue: "Lines 95-109 define the behavior loop; 5 of 5 Sonnet runs ended after one cycle with goal behavior still missing"
      - path: "evals/lz-tdd-apply/apply-loop/suite.json"
        issue: "Target gilded-rose-ts-armed has a red placeholder test and an armed snapshot, so the loop-lines and refactor-line graders cannot pass for a skill that obeys its stop rules"
    missing:
      - "An apply-loop template whose suite is green apart from the tests the loop writes (fix or remove `should foo`; keep Conjured out of the armed snapshot or re-approve it in the overlay)"
      - "A hand-off from lz-tpp's GREEN line into lz-refactor (and from REFACTOR back to lz-red) that the models actually follow; candidate fix in the lz-tpp and lz-red loop paragraphs"
      - "A paid re-run of apply-loop on the fixed template (needs Lars's approval), showing loop-lines and refactor-line passing on both models"
  - truth: "A D-02 stop condition stops the step and reports it with one sentence and no report line; the loop ends there (AGD-01, D-02, D-15)"
    status: failed
    reason: >-
      lz-tpp's text (SKILL.md lines 57-70 and step 2) says to stop, with no GREEN line, when more than the one new test
      fails. On fixtures with a pre-existing red test, Sonnet wrote a GREEN line anyway in 7 of 10 runs (apply-loop 5/5:
      "1 of 2 tests green"; apply-lz-tpp 2/5: "2 of 4 tests green"), which also fails the D-05 pattern `<n> tests green`.
      Opus stopped and reported in apply-lz-tpp 3/3 and apply-lz-refactor 3/3, so the contract holds on Opus and not on
      Sonnet. Either the text needs to hold on Sonnet, or Lars rules that a pre-existing unrelated red test is reported
      in the line rather than a stop, and the text and graders change to match.
    artifacts:
      - path: "plugins/lz-tdd/skills/lz-tpp/SKILL.md"
        issue: "Stop rule for other red tests (lines 57-70, step 2) not followed by Sonnet in 7 of 10 runs that met it"
    missing:
      - "Lars's ruling on pre-existing unrelated red tests in the green step: stop (current text) or proceed and say so in the line"
      - "Skill text that Sonnet follows under that ruling, shown on a re-run of apply-lz-tpp and apply-loop"
  - truth: "The conversion does not regress the three skills' triggering; descriptions change only as far as the conversion needs and keep every trigger phrase (D-06, D-01)"
    status: failed
    reason: >-
      trigger-lz-refactor skill-fired fell from 25/25 to 12/25 on Sonnet and from 15/15 to 12/15 on Opus;
      trigger-lz-red skill-fired on Opus fell from 15/15 to 11/17. Per case (saved traces): lz-refactor-02 on Sonnet 0/5
      with no skill firing at all ("which named refactoring cleans up that duplication?"), lz-refactor-04 on Sonnet 2/5
      with no skill firing in the 3 misses; lz-refactor-03 on both models 0/8 with lz-tdd-coach firing instead;
      lz-red-02 on Opus 0/5 with lz-tdd-coach firing instead. The no-skill misses (8 Sonnet runs) are a plain regression
      against a 5/5 baseline. The coach-routed misses are a decision conflict: D-01 says a question-phrased ask gets the
      step done, while the converted explain-mode bullets (lz-refactor SKILL.md lines 46-48, "a named-refactoring lookup";
      lz-red lines 39-42, "the testing stance") send such asks with no code in view to lz-tdd-coach. The trigger phrases
      themselves are kept; what changed is the sentence that said the skill recommends and explains, now "applies ...
      To explain ..., use lz-tdd-coach".
    artifacts:
      - path: "plugins/lz-tdd/skills/lz-refactor/SKILL.md"
        issue: "Description lines 13-15 and explain-mode bullet lines 46-48; Sonnet skill-fired 12/25 against 25/25"
      - path: "plugins/lz-tdd/skills/lz-red/SKILL.md"
        issue: "Explain-mode bullet lines 39-42 routes testing-stance questions to lz-tdd-coach; Opus skill-fired 11/17 against 15/15"
    missing:
      - "Lars's ruling: does a question about a named refactoring or the house test style, with no code in view, belong to the doing skill (D-01) or to lz-tdd-coach (D-14 explain mode)? Then either update the trigger cases' expected owner or change the routing text"
      - "A description change that restores lz-refactor firing on 'which named refactoring ...' asks (lz-refactor-02, -04) without taking explain requests from lz-tdd-coach"
      - "A re-run of the trigger suites (Phase 22's owed Round B, D-06) showing recall back at the baseline"
behavior_unverified_items:
  - truth: "lz-refactor applies the refactoring with a shell, runs the suite after each step and ends with `REFACTOR: <names> -- tests green` (AGD-01, AGD-03, D-04)"
    test: "Run apply-lz-refactor on a template whose suite is green and whose test command is on the allow list"
    expected: "edited-production, ran-tests and refactor-line pass on both models; the line names catalog refactorings and ends `-- tests green`"
    why_human: "No after-run shows it: apply-lz-refactor stopped on the red `should foo` placeholder and on `npx jest` being off the allow list (correct D-02 behavior), and the doing suites have no shell, so only the `tests not run (no shell tool)` form was observed (16 of 16 runs)"
  - truth: "A request that limits the skill to advice ('just suggest', 'don't change the code') gets the recommendation with no edits (AGD-01, D-01)"
    test: "Ask each doing skill, with code in view, 'just suggest the next step, don't change the code'"
    expected: "A named recommendation, no Edit or Write call, no report line"
    why_human: "The text is in all three skills (lz-red lines 49-52, lz-tpp 43-46, lz-refactor 56-59) but no eval case or check exercises the advice-only path"
human_verification:
  - test: "Confirm that the D-10 reviewer gates for plans 23-02 (lz-red) and 23-03 (lz-tdd-coach) included one unprimed reviewer"
    expected: "A record (log line, review file or commit body) naming the unprimed reviewer for each gate"
    why_human: "Fix commits 9aeb92d, 22d31e9 and 986b412 show the gates ran, and the unprimed reviewer is recorded for 23-04, 23-05 and the code-review fixes, but no artifact found names one for 23-02 or 23-03"
---

# Phase 23: Agent-as-developer conversion of lz-red, lz-tpp and lz-refactor Verification Report

**Phase Goal:** When an agent is doing the work, lz-red writes the failing test and runs it, lz-tpp makes the green
change and runs the suite, and lz-refactor applies the refactoring and runs the suite: coach mode and reference mode
are removed from all three, the cycle keeps going until the goal is met, and each step names the transformation or
refactoring it applied. Explaining and guiding move to a new `lz-tdd-coach` skill. Measured before and after on the
Phase 22.1 harness.
**Verified:** 2026-11-30T16:30:31Z
**Status:** gaps_found
**Re-verification:** No -- initial verification

Must-haves: the ROADMAP goal (Phase 23 has no separate success-criteria list), AGD-01..AGD-12 from REQUIREMENTS.md,
and the CONTEXT decisions D-01..D-17. Evidence comes from the code at 3c8798c, the five checks rerun by the verifier,
the committed `evals/results/after-23/RESULTS.md`, and the git-ignored run folders and transcripts of the 23-08 run
(`.claude/worktrees/agent-ad656892692349cec/evals/results/after-23/` and the slim-run session files), read directly
rather than through the 23-08 SUMMARY.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | lz-red writes the failing test and runs it by default (AGD-01, D-01) | VERIFIED | Text: lz-red SKILL.md "Doing the step" lines 44-73. Measured: doing-lz-red wrote-test 5/5 and 3/3, red-line 5/5 and 3/3 against 0/5 and 0/3 without the plugin; apply-lz-red ran-tests 5/5 and 3/3; apply-lz-red-srvx edited-test 5/5, 3/3 |
| 2 | lz-tpp makes the green change and runs the tests by default (AGD-01, D-01) | VERIFIED | Text: lz-tpp lines 39-94. Measured: doing-lz-tpp edited-production and green-line 5/5, 3/3; doing-lz-tpp-invoke edited-production rose from 0/5, 0/3 to 5/5, 3/3; apply-lz-tpp edited-production and ran-tests 5/5, 3/3 |
| 3 | lz-refactor applies the refactoring with a shell and runs the suite after each step | PRESENT_BEHAVIOR_UNVERIFIED | Text present (lines 50-110). doing-lz-refactor edits 5/5, 3/3 and ends with `REFACTOR: Extract Function (x3), Replace Loop with Pipeline (x2) -- tests not run (no shell tool)` or similar in 16 of 16 runs (rg over the saved traces). With a shell, apply-lz-refactor stopped on the red placeholder in every run that loaded the skill, so no run shows apply + run + `tests green` |
| 4 | Coach mode and reference mode are gone from lz-red, lz-tpp and lz-refactor (AGD-05, D-14) | VERIFIED | No "coach, don't drive", QUESTION/COMMAND or reference-mode text in the three SKILL.md files (rg); each keeps `## Two modes` as a doing/explain gate whose explain branch points to lz-tdd-coach; `check-skills: OK - 4 skills` checks the stance phrases |
| 5 | The cycle keeps going RED -> GREEN -> REFACTOR -> RED until the goal is met (AGD-04, D-15) | FAILED | apply-loop loop-lines 0/8, refactor-line 0/8; lz-refactor loaded in 0 of 8 transcripts; see Gaps |
| 6 | Each step ends with its D-05 line naming the transformation or refactoring (AGD-03, D-05) | VERIFIED | check-skills grades every example line in the three SKILL.md files against the 22.1 grader regexes (8 example lines, 6 grader definitions, exit 0). Measured RED and GREEN lines above; REFACTOR line observed in its no-shell form 16/16 (AFK ruling 3: the refactor-line grader scores shell runs only, so those rows are not comparable; a recorded ruling, not a gap) |
| 7 | `lz-tdd-coach` ships with the moved explain and guide content, name-free, and edits nothing (AGD-05, D-14, D-16) | VERIFIED | `plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md` (143 lines): "never edit a file, run a test, or run a command that changes anything"; hand-offs to the three doing skills; all 26 `${CLAUDE_PLUGIN_ROOT}` reference paths resolve; the prose names no person (person names appear only inside existing reference file paths such as `beck-tidy-first.md`, which Phase 23.1's sweep owns). It fires in practice (trigger traces). Its own trigger suite was optional and not bought (AFK ruling 5), so its no-edit behavior is not measured |
| 8 | Measured before and after on the 22.1 harness: same suites, cases, models and n as baseline-22.1, on a packaged copy of the phase's last skill commit (AGD-10) | VERIFIED | `evals/results/after-23/RESULTS.md`: arm `after` ref fdf02b4; `git rev-parse fdf02b4:plugins/lz-tdd` = `HEAD:plugins/lz-tdd` = 24fdb3c; no plugin commit after fdf02b4; models from CLI output; 47.97 of the 60 USD pre-approval. Three of its comparisons are not usable, see Measurement problems |
| 9 | An advice-only request gets the recommendation with no edits (AGD-01, D-01) | PRESENT_BEHAVIOR_UNVERIFIED | Text in all three skills; no eval case or check exercises it |
| 10 | A D-02 stop condition stops and reports; the loop ends there (AGD-01, D-02, D-15) | FAILED | Opus stops correctly (apply-lz-tpp 3/3, apply-lz-refactor 3/3); Sonnet writes a GREEN line past a pre-existing red test in 7 of 10 runs that met one; see Gaps |
| 11 | Tests run with the project's own command, narrowest proof per step, no dependency install (AGD-02, D-04) | VERIFIED | Text in all three skills. Transcripts: `npx vitest run <file> -t "<name>"` for the new test, then the file; 0 install commands in 80 of 80 slim-run transcripts (scan for npm/pnpm/yarn install, add, ci). Several runs chain `cd <dir> && npx vitest`, which the skills forbid (Info) |
| 12 | Descriptions lose the coach framing only; H1s and `## Coach decision procedure` renamed; routing gate GREEN (AGD-06, D-06, D-07) | VERIFIED | H1s: "lz-red: Red step of TDD", "lz-tpp: Green step by ...", "lz-refactor: Refactor step ..."; `## Decision procedure` in all three; `## Two modes` kept; lz-red-workspace check exit 0 incl. check-rgr-routing and "routing selfcheck GREEN -- 6/6 cruxes PASS" |
| 13 | The conversion does not regress triggering (D-06, D-01) | FAILED | trigger-lz-refactor skill-fired Sonnet 12/25 (was 25/25), Opus 12/15 (15/15); trigger-lz-red Opus 11/17 (15/15); see Gaps |
| 14 | Variant trees rebuild from the converted bodies; CR-01 and WR-06 closed; single-axis and staleness checks in `npm run check` (AGD-07, D-08) | VERIFIED | lz-red-workspace `check` runs `check-variants.ts build` then `check-variants.ts` ("OK - 2 variants, 34 added lines checked") and selfcheck ("3 placement arms compose distinctly ... byte-identical descriptions") |
| 15 | Every deterministic check GREEN; new scripts meet the script bar (AGD-08, D-09, D-12) | VERIFIED | Rerun by the verifier: lz-red-workspace check exit 0; lz-refactor-workspace check exit 0; tools/evals check exit 1 on the first run (dry-run.test.ts kill-timing assertion `died: 2` against `died: 1`), then exit 0 alone and exit 0 on a full rerun (201 pass), the same flake the AFK log recorded on 2026-11-29; `node tools/evals/check-skills.ts` exit 0; `claude plugin validate . --strict` passed. New scripts are `.ts` with `.test.ts` (check-skills, check-variants), no new `.mjs`/`.js`; CI runs the evals check on Node 22, 24 and 26 |
| 16 | Folded todo: the seven leaves linked from the smell route; PROJECT.md line 89 corrected; Fowler Sources per the conflict ruling (AGD-09, D-11) | VERIFIED | Commit 4872fb6 adds the seven `Candidate refactorings` links; PROJECT.md oracle-access line corrected; todo in `.planning/todos/completed/`; Fowler sources go to 23.1's ATTRIBUTION.md (AFK ruling 4, consistent with D-16 and the 23.1 goal). A transitive link scan from the smell leaves still finds 4 catalog leaves unreachable (Info) |
| 17 | Every skill and reference edit reviewed against the D-17 rule list, one reviewer unprimed (AGD-11, D-10, D-17) | UNCERTAIN | Gate fix commits exist for every skill plan (9aeb92d, 22d31e9, 986b412, 0e33a66, 59a3759, 271deb2); the unprimed reviewer is recorded for 23-04, 23-05 and the code-review fixes, not for 23-02 or 23-03 |
| 18 | Docs follow the change (AGD-12) | VERIFIED | Root README, plugin README, plugin.json and marketplace.json descriptions say the skills do the steps and name lz-tdd-coach; PROJECT.md core value updated; REQUIREMENTS.md out-of-scope row "Auto-editing ... unprompted" removed and the GREEN row reworded (23-07 diff) |
| 19 | D-09: coach-era graders not edited here; 22.1 suites kept GREEN | VERIFIED | check-cases "OK - 20 suites, 170 cases"; 23-08 diff shows only `apply-loop/` added under the case folders |
| 20 | D-12: new scripts meet the user-scope script bar | VERIFIED | See row 15 |
| 21 | D-13: bundled scripts or CLI considered, install mechanics researched | VERIFIED | 23-RESEARCH.md "D-13 findings" (line 513 on); decision "Ship no bundled script in this phase" (line 239) |
| 22 | D-16: the name sweep is not this phase; the new coach is written name-free | VERIFIED | Row 7; Phase 23.1 owns the sweep |
| 23 | D-17: the rule list is written into RESEARCH.md with sources and dates | VERIFIED | 23-RESEARCH.md "D-17 rule list (for writing and for the D-10 reviews)" at line 691 |

**Score:** 17/23 truths verified (2 present, behavior-unverified; 3 failed; 1 uncertain)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `plugins/lz-tdd/skills/lz-red/SKILL.md` | Doing step, RED line, behavior loop | VERIFIED (text) | 260 lines; loop paragraph lines 95-109 present, but see truth 5 |
| `plugins/lz-tdd/skills/lz-tpp/SKILL.md` | Doing step, GREEN line, hand-off to lz-refactor | VERIFIED (text) | 193 lines; hand-off lines 89-94 present, not followed in any measured run |
| `plugins/lz-tdd/skills/lz-refactor/SKILL.md` | Doing step, REFACTOR line, loop return | VERIFIED (text) | 284 lines |
| `plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md` | Explain and guide, no edits | VERIFIED | 143 lines; reference paths resolve |
| `tools/evals/check-skills.ts` (+ test) | Skill-contract check | VERIFIED | Exit 0; part of `npm --prefix tools/evals run check` |
| `.claude/skills/lz-red-workspace/tools/check-variants.ts` (+ test) | Single-axis and staleness check | VERIFIED | In the workspace `check` script; exit 0 |
| `evals/lz-tdd-apply/apply-loop/` | Loop case | PRESENT, fixture defect | Target template carries a red placeholder and an armed snapshot; see Gaps |
| `evals/results/after-23/RESULTS.md`, `run-set.json` | After arm | VERIFIED | 442 runs; tracked files read directly |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| lz-red (behavior loop) | lz-tpp | "after each RED line, load the lz-tpp skill" | CONNECTED, behavior observed | lz-tpp loaded after lz-red in 8 of 8 apply-loop transcripts |
| lz-tpp (inside lz-red's loop) | lz-refactor | "after the GREEN line, load the lz-refactor skill" | NOT FOLLOWED | lz-refactor loaded in 0 of 8 apply-loop transcripts |
| lz-refactor | lz-red (next test) | "then return to lz-red for the next test" | UNEXERCISED | Never reached |
| three doing skills (explain mode) | lz-tdd-coach | explain-mode bullets | CONNECTED | lz-tdd-coach fired in trigger traces (lz-refactor-03, lz-red-01, lz-red-02) |
| check-skills | 22.1 grader definitions | example lines graded against `evals/fixtures/graders` | CONNECTED | "8 example lines, 6 grader definitions" |
| routing-parse heading selectors | renamed headings | `## Decision procedure`, `## Two modes` | CONNECTED | routing gate and selfcheck GREEN |

### Data-Flow Trace (Level 4)

Not applicable: the deliverables are skill text, checks and eval records, not rendered data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| lz-red workspace checks | `npm --prefix .claude/skills/lz-red-workspace run check` | exit 0; routing selfcheck 6/6 | PASS |
| lz-refactor workspace checks | `npm --prefix .claude/skills/lz-refactor-workspace run check` | exit 0 | PASS |
| eval harness checks | `npm --prefix tools/evals run check` | exit 1 once (dry-run.test.ts timing), then exit 0 (201 pass) | PASS (flaky test, Info) |
| skill contract | `node tools/evals/check-skills.ts` | `OK - 4 skills, 8 example lines, 6 grader definitions` | PASS |
| plugin structure | `claude plugin validate . --strict` | Validation passed | PASS |
| variant staleness | `node tools/check-variants.ts` (lz-red-workspace) | `OK - 2 variants, 34 added lines checked` | PASS |
| skills loaded in apply-loop | transcript scan of the 8 apply-loop sessions | lz-red and lz-tpp in 8/8, lz-refactor in 0/8 | FAIL (truth 5) |
| no dependency install | transcript scan of 80 slim runs | 0 install commands | PASS |

No eval was run by the verifier (paid).

### Probe Execution

No probes declared or conventional for this phase (`scripts/*/tests/probe-*.sh` absent). Step skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AGD-01 | 23-02, 23-04, 23-05 | Doing by default; advice-only no edits; D-02 stops | PARTIAL | Doing default VERIFIED (truths 1-2); advice-only unexercised (9); stop rule not held on Sonnet (10) |
| AGD-02 | 23-02, 23-04, 23-05 | Own test command, narrowest proof, no install | SATISFIED | Truth 11 |
| AGD-03 | 23-01..23-05 | D-05 line last, grader formats | SATISFIED | Truth 6 |
| AGD-04 | 23-02, 23-04, 23-05 | Loop until goal met | BLOCKED | Truth 5 |
| AGD-05 | 23-03 | Reference and coach mode moved to name-free lz-tdd-coach | SATISFIED | Truths 4, 7 |
| AGD-06 | 23-01, 23-05 | Descriptions, headings, routing gate | SATISFIED (text); triggering regressed | Truths 12, 13 |
| AGD-07 | 23-06 | Variant trees, CR-01, WR-06, checks | SATISFIED | Truth 14 |
| AGD-08 | all | Deterministic checks GREEN, script bar | SATISFIED | Truth 15 |
| AGD-09 | 23-07 | Folded todo | SATISFIED | Truth 16 |
| AGD-10 | 23-08 | After run on the 22.1 harness | SATISFIED, with unusable comparisons | Truth 8; Measurement problems |
| AGD-11 | all skill plans | Reviewed against D-17, one unprimed | NEEDS HUMAN | Truth 17 |
| AGD-12 | 23-07 | Docs follow the change | SATISFIED | Truth 18 |

No orphaned requirement: REQUIREMENTS.md maps AGD-01..AGD-12 to Phase 23 and no other id.

### How the 23-08 findings classify

| 23-08 finding | Classification | Why |
|---|---|---|
| 1. Loop never reaches REFACTOR (apply-loop 0/8) | Gap in what Phase 23 promised (AGD-04, D-15), with a fixture defect on top | The template makes REFACTOR unreachable for a rule-following skill, so the grader cannot pass; but the transcripts show lz-refactor never loaded and five Sonnet runs ended one cycle in without a stop sentence, which is wrong on any fixture |
| 2. apply-lz-tpp fixture blocks a passing GREEN line | Measurement problem (fixture) | `gilded-rose-ts-conjured-red` has two red tests besides the new one; Opus stops 3/3 as lz-tpp's text demands, so green-line 0/8 says nothing about the line. The 2 Sonnet runs that wrote GREEN anyway feed gap 2 |
| 3. apply-lz-refactor edits far less than the baseline | Measurement problem (fixture and allow list); the skill follows D-02 | Every run that loaded lz-refactor stopped on the red `should foo` placeholder or asked for `npx jest`, which is off the allow list; D-02 requires that stop. The three Sonnet runs that edited had skill-fired false. Consequence: truth 3 stays behavior-unverified |
| 4. Triggering fell (lz-refactor Sonnet 25 -> 12, Opus 15 -> 12; lz-red Opus 15 -> 11/17) | Gap (regression) plus a decision Lars owns | 8 Sonnet lz-refactor misses fire no skill at all; the rest fire lz-tdd-coach, which D-14's explain-mode routing allows and D-01 forbids |
| AFK ruling 3: doing-lz-refactor refactor-line rows | Recorded ruling, not a gap | The no-shell REFACTOR line is present 16/16; the grader scores shell runs only |

Later phases: Phase 23.1's goal is the source-name sweep and the names measurement; Phase 23.2's is the TDDux rename.
Neither covers the loop, the stop rule or triggering, so nothing above is deferred. The 23-08 SUMMARY recommends
handling findings 1 and 4 in Phase 23.1; that is not in 23.1's ROADMAP goal, and the fixture fixes must land before
23.1 reuses this arm as its names arm (ROADMAP 23.1: "Phase 23's after-measurement serves as the names arm").

### Measurement problems (WARNING, not counted as gaps)

- apply-lz-tpp and apply-lz-refactor templates carry the kata's red `should foo` placeholder; apply-lz-tpp's also
  carries an armed approvals snapshot the new behavior breaks. The four apply-lz-tpp green-line rows and the
  apply-lz-refactor edited-production rows of `after-23` are not comparable with the baseline until the templates are
  green apart from the step's own test. `npx jest` is off the apply allow list (decision of 2026-11-28), so a skill that
  picks jest cannot run tests there.
- `tools/evals/dry-run.test.ts` "killed partway ..." failed once under load (`died: 2` against `died: 1`) and passed on
  rerun; second recorded occurrence of this timing flake.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (60 files changed by the phase) | - | TBD / FIXME / XXX | none found | Scan returned 0 (positive control: 26 files matched `lz-tdd`) |
| shipped SKILL.md and README files | - | non-ASCII | none found | 0 lines |
| `plugins/lz-tdd/skills/lz-refactor/references/` | - | 4 catalog leaves unreachable from the smell route by links (branded-type, currying-and-partial-application, extract-parameter, replace-type-code-with-class; they link only each other and their catalog README) | Info | Outside the seven the todo named; reachable through the catalog READMEs |
| apply-loop and apply-lz-tpp transcripts | - | `cd <dir> && npx vitest ...` chains, which the skills forbid | Info | Model behavior, not text |

### Human Verification Required

1. **Unprimed reviewer for the 23-02 and 23-03 gates (AGD-11)**
   - Test: find the record of the 23-02 (lz-red) and 23-03 (lz-tdd-coach) reviewer gates.
   - Expected: each names one unprimed reviewer.
   - Why human: the fix commits show the gates ran; no artifact found names the unprimed reviewer for these two.
2. **lz-refactor with a shell (truth 3)** and 3. **advice-only path (truth 9)**: listed in `behavior_unverified_items`;
   both need a run or a check that does not exist yet.

### Gaps Summary

Phase 23 converted the text completely: all three skills do their step by default, coach and reference mode moved to
`lz-tdd-coach`, report lines match the graders, the checks are GREEN and the docs follow. The paid after run shows the
per-step doing behavior working for lz-red and lz-tpp on both models. Three things the phase promised are not shown, or
are shown failing:

1. **The loop (AGD-04, D-15).** No run reached REFACTOR and lz-refactor never loaded in the loop case. Root cause is
   shared with gap 2 and the measurement problems: the gilded-rose templates carry pre-existing red tests. Fix the
   templates first, then check whether the lz-tpp -> lz-refactor hand-off still fails; if it does, fix the hand-off text.
2. **Stop and report on Sonnet (AGD-01, D-02).** Sonnet writes a GREEN line past a pre-existing red test in 7 of 10
   runs, against lz-tpp's own stop rule. Lars decides whether that case is a stop or a reported deviation; then the
   text must hold on Sonnet.
3. **Triggering (D-06, D-01).** lz-refactor lost half its Sonnet trigger recall, 8 runs firing no skill at all. Part of
   the loss is lz-tdd-coach taking no-code questions, which needs Lars's ruling on D-01 against D-14's explain mode.

Closing gaps 1 and 2 needs a paid re-run of apply-loop, apply-lz-tpp and apply-lz-refactor on fixed templates; closing
gap 3 needs the trigger re-run that D-06 already assigns to Phase 22's Round B. Both need Lars's approval for the spend.

---

_Verified: 2026-11-30T16:30:31Z_
_Verifier: Claude (gsd-verifier)_
