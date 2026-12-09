---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
verified: 2026-12-01T00:40:51Z
status: passed
score: 23/23 must-haves verified (20 verified, 3 passed by override)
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
covered_digest: "v4:sha256:32844202309bbfcc4b80bf0ba9d31aad719cabc3b9114ce1e8384dd6f12a6a05"
behavior_unverified: 0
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
  previous_score: 20/23
  gaps_closed: []
  gaps_remaining: []
  regressions: []
deferred:
  - truth: "The cycle continues RED -> GREEN -> REFACTOR -> RED until the request's own goal is met, then stops; each step ends with its D-05 line (AGD-04, D-15)"
    addressed_in: "Phase 23.1.1"
    evidence: "ROADMAP Phase 23.1.1 'Widened' block: Sonnet's loop output on apply-loop (the REFACTOR line comes last, one report line per step, lz-refactor loaded, one test at a time in the red step), measured by the gap-1 measure"
  - truth: "The conversion does not regress the three skills' triggering; descriptions change only as far as the conversion needs and keep every trigger phrase (D-06, D-01)"
    addressed_in: "Phase 23.1.1"
    evidence: "ROADMAP Phase 23.1.1 goal: trigger-lz-refactor Sonnet skill-fired back inside the baseline-22.1 interval (25/25)"
  - truth: "A request that limits the skill to advice ('just suggest', 'don't change the code') gets the recommendation with no edits (AGD-01, D-01)"
    addressed_in: "Phase 23.1.1"
    evidence: "ROADMAP Phase 23.1.1 'Widened' block: an advice-only eval case (a named recommendation, no Edit or Write, no report line) for each doing skill"
---

# Phase 23: Agent-as-developer conversion of lz-red, lz-tpp and lz-refactor Verification Report

**Phase Goal:** When an agent is doing the work, lz-red writes the failing test and runs it, lz-tpp makes the green
change and runs the suite, and lz-refactor applies the refactoring and runs the suite: coach mode and reference mode
are removed from all three, the cycle keeps going until the goal is met, and each step names the transformation or
refactoring it applied. Explaining and guiding move to a new `lz-tdd-coach` skill. Measured before and after on the
Phase 22.1 harness.
**Verified:** 2026-12-01T00:40:51Z
**Status:** passed (3 must-haves passed by override, all three deferred to Phase 23.1.1)
**Re-verification:** Yes -- override application after the 2026-12-01T00:28:33Z re-verification (gaps_found 20/23)

Must-haves: the 23 truths of the first verification (the ROADMAP goal, AGD-01..AGD-12, D-01..D-17), carried forward.
This run applies the three overrides Lars accepted after the previous run. No skill, tool, eval or plugin file changed
since that run: `git diff 8e5b868 HEAD` over `plugins`, `tools`, `evals`, `.claude`, `.claude-plugin` and `README.md`
is empty, the working tree has no change there, and `HEAD:plugins/lz-tdd` is still tree b30c8d8, the measured ref
d1e342f. HEAD is now 5699e40, one commit past the 2b5dacb named in the brief: it adds a review record to 23-11-SUMMARY.md
and the 23.1.1 research note (docs only; see Advisory 3). The evidence for the 20 verified truths is the previous run's
and still applies.

## Override check

| # | Override `must_have` | Matches | Accepted | Applied as |
|---|----------------------|---------|----------|------------|
| 1 | "The cycle continues RED -> GREEN -> REFACTOR -> RED ..." | Truth 5, word for word the previous `gaps[0].truth` (100% token overlap) | Yes | PASSED (override) |
| 2 | "The conversion does not regress the three skills' triggering ..." | Truth 13, word for word the previous `gaps[1].truth` (100%) | Yes | PASSED (override) |
| 3 | "A request that limits the skill to advice ..." | Truth 9, word for word the previous `behavior_unverified_items[0].truth` (100%) | Yes | PASSED (override) |

Acceptance, checked against the session transcript rather than the frontmatter alone: the closure question ("How
should Phase 23 close? I recommend recording both gaps as deferred to 23.1.1 and closing Phase 23 now ...") is an
assistant message at 2026-12-01T00:34:46Z, and Lars's own message at 00:35:31Z answers it with "1: OK" (beside a
separate remark about /thermos reviewers). The question names all three items: both gaps, and "an eval case for the
advice-only path". `accepted_by` is Lars, `accepted_at` (00:36:17Z) is just after his reply, and `override_ruling`
quotes it verbatim. Each `reason` is specific and matches the measured facts of the previous run (Opus 3/3 and hand-off
7/8; trigger-lz-refactor Sonnet 21/25 with the other trigger rows at baseline; advice-only text present, no case).

Fit with the override rules: each reason is a deferral to a later phase with explicit tracking, the case the rules name
as appropriate, and ROADMAP Phase 23.1.1 carries all three (its goal for the trigger recall, its "Widened" block for the
loop output and the advice-only eval case, cap about 31 USD). Three overrides is the upper edge of the rules' "more
than 2-3 items, revisit the plan" warning; all three are Sonnet-side or measurement-side, the code and text are present
and connected, so this is recorded, not a reason to refuse.

Truth 9 was PRESENT_BEHAVIOR_UNVERIFIED, not FAILED. The verifier's Step 3 carries an accepted override on such a truth
as PASSED (override); the overrides reference also says overrides do not suppress human-needed items. The only human
item came from truth 9, and Lars's ruling replaces that human check with an automated advice-only eval case in 23.1.1,
so no human item is left here. The check is listed under Deferred Items so it is not lost.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | lz-red writes the failing test and runs it by default (AGD-01, D-01) | VERIFIED | Unchanged since the first verification (doing step text lines 44-73; doing-lz-red and apply-lz-red results in after-23). Regression check: 23-10/23-11 touched only lz-red's loop paragraph and explain bullet; apply-loop edited-test and ran-tests 5/5 and 3/3 |
| 2 | lz-tpp makes the green change and runs the tests by default (AGD-01, D-01) | VERIFIED | Re-measured on the green template: apply-lz-tpp and apply-lz-tpp-invoke edited-production, ran-tests and green-line 5/5 Sonnet, 3/3 Opus |
| 3 | lz-refactor applies the refactoring with a shell, runs the suite after each step and ends with `REFACTOR: <names> -- tests green` | VERIFIED | apply-lz-refactor on the green template: edited-production 5/5 and 3/3, ran-tests and refactor-line 4/5 and 3/3; -invoke twin the same. Each Sonnet miss ended `-- tests not run` after a denied shell command (Advisory 2) |
| 4 | Coach mode and reference mode are gone from the three skills (AGD-05, D-14) | VERIFIED | Gap-plan diffs add no coach or reference-mode text; `check-skills: OK - 4 skills` |
| 5 | The cycle keeps going RED -> GREEN -> REFACTOR -> RED until the goal is met (AGD-04, D-15) | PASSED (override) | Override: deferred to Phase 23.1.1, not accepted as is -- accepted by Lars on 2026-12-01T00:36:17Z. Measured state: Opus 3/3 on Lars's gap-1 measure; Sonnet 0/5 (refactor-line 1/5, scan 2/5); hand-off 7/8 |
| 6 | Each step ends with its D-05 line naming the transformation or refactoring (AGD-03, D-05) | VERIFIED | check-skills grades all 8 example lines against the 6 grader definitions (exit 0). Single-step suites: green-line 16/16, refactor-line 14/16 (the two misses are the `tests not run` form) |
| 7 | `lz-tdd-coach` ships with the moved content, name-free, and edits nothing (AGD-05, D-14, D-16) | VERIFIED | 23-11 narrowed its description to explicit explanation asks; no edit instruction; fires in 7 of the 8 boundary quiet cells (Advisory 1) |
| 8 | Measured before and after on the 22.1 harness (AGD-10) | VERIFIED | after-23 and after-23-gaps: ref d1e342f, pluginTree b30c8d8, models from CLI output, crosscheck `512 agree, 0 disagree, 0 unchecked`, 32.84 of the 55 USD Lars approved |
| 9 | An advice-only request gets the recommendation with no edits (AGD-01, D-01) | PASSED (override) | Override: behaviour check deferred to Phase 23.1.1, which adds an advice-only eval case -- accepted by Lars on 2026-12-01T00:36:17Z. Text in all three skills (lz-red lines 49-52, lz-tpp lines 43-44, lz-refactor lines 58-61); no case exercises it yet |
| 10 | A D-02 stop condition stops and reports; the loop ends there (AGD-01, D-02, D-15) | VERIFIED | apply-lz-tpp-prior-red 5/5 Sonnet, 3/3 Opus on all 10 graders; all 8 final messages name `should foo`, ask to fix or `it.skip`, edit nothing |
| 11 | Own test command, narrowest proof, no dependency install (AGD-02, D-04) | VERIFIED | Loop and prior-red transcripts run `npx vitest` narrowed then wider; no install seen |
| 12 | Descriptions lose the coach framing only; H1s and headings renamed; routing gate GREEN (AGD-06, D-06, D-07) | VERIFIED | lz-red-workspace check exit 0, routing selfcheck 6/6; descriptions under 1536 (lz-refactor 1532). The d1e342f review (Advisory 3) found lz-refactor's routing wording inconsistent with the coach's; the checks still pass, finding carried to 23.1.1 |
| 13 | The conversion does not regress triggering (D-06, D-01) | PASSED (override) | Override: deferred to Phase 23.1.1 (Sonnet trigger lift), not accepted as is -- accepted by Lars on 2026-12-01T00:36:17Z. Measured state: lz-red back at baseline; trigger-lz-refactor Sonnet skill-fired 21/25 against 25/25, outside the baseline interval |
| 14 | Variant trees rebuild; CR-01 and WR-06 closed; checks in `npm run check` (AGD-07, D-08) | VERIFIED | lz-red-workspace check exit 0 |
| 15 | Every deterministic check GREEN; new scripts meet the script bar (AGD-08, D-09, D-12) | VERIFIED | Previous run: `npm --prefix tools/evals run check` exit 0 (206/206), both skill workspaces' `run check` exit 0, `claude plugin validate . --strict` passed; no checked file changed since |
| 16 | Folded todo closed (AGD-09, D-11) | VERIFIED | Unchanged |
| 17 | Every skill and reference edit reviewed against D-17, one reviewer unprimed (AGD-11, D-10, D-17) | VERIFIED | Unprimed review records found in transcript eb5dc786; 23-10/23-11 SUMMARY review sections; d1e342f now has its own review record (5699e40) |
| 18 | Docs follow the change (AGD-12) | VERIFIED | Unchanged |
| 19 | D-09: coach-era graders not edited; 22.1 suites kept GREEN | VERIFIED | check-cases "OK - 21 suites, 179 cases, 109 grader definitions, 109 fixtures" |
| 20 | D-12: new scripts meet the script bar | VERIFIED | Row 15 |
| 21 | D-13: bundled scripts or CLI considered | VERIFIED | Unchanged |
| 22 | D-16: the new coach is written name-free | VERIFIED | Unchanged |
| 23 | D-17: the rule list is in RESEARCH.md | VERIFIED | Unchanged |

**Score:** 23/23 truths verified (20 verified, 3 passed by override; 0 present, behavior-unverified)

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Loop on Sonnet meets the gap-1 measure (truth 5) | Phase 23.1.1 | ROADMAP 23.1.1 "Widened" block: Sonnet's loop output on apply-loop, measured by refactor-line plus the transcript scan |
| 2 | trigger-lz-refactor Sonnet recall back at baseline (truth 13) | Phase 23.1.1 | ROADMAP 23.1.1 goal: Sonnet skill-fired back inside the baseline-22.1 interval (25/25) |
| 3 | Advice-only path exercised (truth 9) | Phase 23.1.1 | ROADMAP 23.1.1 "Widened" block: an advice-only eval case for each doing skill |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `plugins/lz-tdd/skills/lz-red/SKILL.md` | Doing step, RED line, loop holding the whole cycle | VERIFIED (text) | Loop paragraph names lz-tpp, then lz-refactor, then the next test, in the same reply, without asking |
| `plugins/lz-tdd/skills/lz-tpp/SKILL.md` | Pre-existing red stop; inside-loop hand-off | VERIFIED | Measured (truth 10); hand-off followed 7/8 |
| `plugins/lz-tdd/skills/lz-refactor/SKILL.md` | Loop return; description per the gap-3 ruling | VERIFIED (text) | Returns to lz-red without asking; description 1532 chars |
| `plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md` | Explicit explanation asks only | VERIFIED | |
| `tools/evals/templates.ts` (+ test) | Overlay before arm, overlay lists | VERIFIED | In the 206-test run |
| `evals/lz-tdd-apply/templates.json`, overlays | Three green templates | VERIFIED | |
| `evals/lz-tdd-apply/apply-lz-tpp-prior-red/` | Stop-pinning case | VERIFIED | 10 graders with fixtures; 8/8 runs pass all |
| `evals/results/after-23-gaps/RESULTS.md`, `run-set.json` | Gap re-run | VERIFIED | 280 runs, crosscheck clean |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| lz-red (loop) | lz-tpp | "after each RED line, load the lz-tpp skill" | CONNECTED, observed | 8/8 loop transcripts |
| lz-tpp (inside lz-red's loop) | lz-refactor | "load the lz-refactor skill next ... without asking" | CONNECTED, observed 7/8 | Sonnet run 4 skipped the load (deferred item 1) |
| lz-refactor | lz-red (next test) | "go back to lz-red for the next test in the same reply" | CONNECTED, observed | |
| doing skills (explain mode) | lz-tdd-coach | explicit explanation asks | CONNECTED | red-38 Sonnet 0/5 (Advisory 1) |
| apply-loop suite | green template | target `gilded-rose-ts-armed-green` | CONNECTED | |
| prior-red suite | red template | target `gilded-rose-ts-conjured-red` | CONNECTED | |

### Data-Flow Trace (Level 4)

Not applicable: skill text, checks and eval records.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| no implementation change since the previous run | `git diff 8e5b868 HEAD --stat -- plugins tools evals .claude README.md .claude-plugin` and `git diff --stat HEAD` on the same paths | empty | PASS |
| measured tree is HEAD | `git rev-parse HEAD:plugins/lz-tdd d1e342f:plugins/lz-tdd` | both b30c8d8 | PASS |
| ruling is Lars's own | verifier's scan of session transcript eb5dc786 for user messages after 00:28Z | 00:35:31Z "... 1: OK" after the 00:34:46Z closure question | PASS |
| harvested human checks | `<human-check>` blocks in the phase's PLAN files | none | PASS |

The previous run's checks (206/206 eval tests, check-skills, check-cases, both workspace checks, plugin validate,
crosscheck) were not rerun: none of the files they read changed. No paid eval was run.

### Probe Execution

No probes declared or conventional for this phase. Step skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AGD-01 | 23-02, 23-04, 23-05, 23-09, 23-10 | Doing by default; advice-only no edits; D-02 stops | SATISFIED (advice-only by override) | Truths 1, 2, 3, 10 verified; truth 9 passed by override, check in 23.1.1 |
| AGD-02 | 23-02, 23-04, 23-05 | Own test command, no install | SATISFIED | Truth 11 |
| AGD-03 | 23-01..23-05 | D-05 line, grader formats | SATISFIED | Truth 6 |
| AGD-04 | 23-02, 23-04, 23-05, 23-09, 23-10 | Loop until goal met | SATISFIED by override (Opus measured; Sonnet in 23.1.1) | Truth 5 |
| AGD-05 | 23-03 | lz-tdd-coach, name-free | SATISFIED | Truths 4, 7 |
| AGD-06 | 23-01, 23-05, 23-11 | Descriptions, headings, routing gate | SATISFIED (lz-refactor Sonnet recall by override) | Truths 12, 13 |
| AGD-07 | 23-06 | Variant trees, checks | SATISFIED | Truth 14 |
| AGD-08 | all | Checks GREEN, script bar | SATISFIED | Truth 15 |
| AGD-09 | 23-07 | Folded todo | SATISFIED | Truth 16 |
| AGD-10 | 23-08, 23-12 | After run on the 22.1 harness | SATISFIED | Truth 8 |
| AGD-11 | all skill plans | Reviewed, one unprimed | SATISFIED | Truth 17 |
| AGD-12 | 23-07 | Docs follow | SATISFIED | Truth 18 |

No orphaned requirement.

### Advisory (New Scope, Unevidenced)

| # | Finding | Category | Why Advisory |
|---|---------|----------|--------------|
| 1 | trigger-lz-red-38 (an explicit ask to explain how a codebase's test style is read): Sonnet keeps lz-red quiet 5/5 but loads lz-tdd-coach 0/5; Opus 3/3. ROADMAP 23.1.1 keeps case 38 unchanged and adds a realistic coach case | other | Coach triggering is not a phase must-have |
| 2 | In apply-lz-refactor and its twin, one Sonnet run each had a test command denied and ended `-- tests not run`; a third Sonnet run applied several steps in one edit before running the tests | other | Reports are honest; graders do not score per-step runs |
| 3 | d1e342f review: now done (5699e40, two /thermos agent types and plugin-dev:skill-reviewer, "nothing blocks the commit"). Five findings carried to 23.1.1 in `.planning/research/sonnet-trigger-lift-2026-12-01.md`, among them 23-11's R2 reopened (lz-refactor's description and body still route on "is or means") and the coach hand-off rule written in 7 places. The carry is Claude's call, reasoned in that note (a skill edit before 23.1 costs a new paid arm); no Lars quote covers it | other | Maintainability and routing-wording findings; no must-have reads on them; the code-review gate owns them |

### Warnings

- In all 8 loop runs the red step wrote tests for several goal behaviours before going green (1 to 3 RED lines per
  run). ROADMAP 23.1.1's widened scope now includes "one test at a time in the red step".
- Wall-clock figures from apply-lz-tpp-invoke on are not measured (plain heavy slot), as RESULTS.md `## Notes` says.
- Every comparison labelled `(fixture changed 23-09)` compares runs on different templates.
- Three overrides is at the edge of the override rules' bulk warning; Phase 23.1.1 now carries three items from this
  phase plus its own trigger lift, and its gate decides whether Sonnet's loop and recall are actually met.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| 81 files changed since 3c8798c | - | TBD / FIXME / XXX | none found | previous run; no implementation file changed since |
| shipped SKILL.md files, after-23-gaps RESULTS.md | - | non-ASCII | none found | previous run; unchanged |

### Human Verification Required

None. The one item of the previous run (advice-only path, truth 9) is replaced by an advice-only eval case in Phase
23.1.1 under Lars's ruling; see Deferred Items.

### Gaps Summary

No open gap. The previous run's two partial gaps and its one behaviour-unverified truth are carried by three overrides
that match their must-haves word for word, cite Lars's verbatim "1: OK" (confirmed as his own message in the session
transcript), and defer each item to Phase 23.1.1, whose ROADMAP entry now holds all three. What Phase 23 delivers is
measured: the doing step on all three skills, the D-02 stop, the D-05 lines, the coach split, and the loop on Opus. What
it does not yet show is on Sonnet (loop output 0/5 on the gap-1 measure, lz-refactor recall 21/25) and the advice-only
path (no case). Those are 23.1.1's to meet, and the overrides say "not accepted as is", so 23.1.1's verification must
measure them rather than inherit this verdict.

---

_Verified: 2026-12-01T00:40:51Z_
_Verifier: Claude (gsd-verifier)_
