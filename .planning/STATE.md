---
gsd_state_version: "1.0"
milestone: tddux@0.1.0
milestone_name: tddux-red Skill (RED phase) (Phases 15-23.2.1)
current_phase: 23.2.1
current_phase_name: Mutation score 100 for every milestone mutation config, measured in CI
status: shipped
stopped_at: tddux@0.1.0 shipped and archived; planning the next milestone (tddux@0.1.1)
last_updated: "2026-12-09T12:00:00.000Z"
last_activity: 2026-12-09
last_activity_desc: Milestone tddux@0.1.0 completed and archived
state_head: 1e7b19af
progress:
  total_phases: 16
  completed_phases: 16
  total_plans: 105
  completed_plans: 105
  percent: 100
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-12-09 -- after the tddux@0.1.0 milestone)

**Core value:** `tddux-tpp` makes the failing test pass during red-green-refactor TDD: it applies the next code transformation by TPP priority and runs the tests; explaining the premise lives in `tddux-coach`. lz-tdd@0.0.2 added `tddux-refactor` (refactor step); tddux@0.1.0 adds `tddux-red` (red step) to complete the loop.
**Current focus:** Planning the next milestone (tddux@0.1.1); start it with `/gsd-new-milestone`
**Milestone:** tddux@0.1.0 (tddux-red Skill, RED phase) -- SHIPPED 2026-12-09 (started 2026-07-18)

## Current Position

**LATEST (2026-12-09, milestone close).** tddux@0.1.0 shipped: PR #3 merged to `main` (1e7b19af), the repository
moved to `tddux/tddux`, tag `tddux@0.1.0` and its GitHub Release published after `main` CI passed. Milestone archived
to `.planning/milestones/tddux@0.1.0-{ROADMAP,REQUIREMENTS,MILESTONE-AUDIT,MILESTONE-REVIEW}.md` and the phase
directories to `.planning/milestones/tddux@0.1.0-phases/`, by hand like lz-tdd@0.0.2, because `gsd-tools query
milestone.complete` rejects `@` in a milestone label. 13 open artifacts acknowledged at close (Deferred Items below).
The entries below are the milestone's history.

**LATEST (2026-08-04, quick-260804-kvh, commits febb9a1 + dcb56c5).** Two instrument items closed
against the owner's pick, both proven by the arbiter rather than asserted. (1) The evasion suite
printed all twelve non-caught entries as "evading by design", which was true of THREE; it now
separates unclosable CEILING from OPEN work and RATCHETS the open count, so drift in either
direction exits 1 and the battery can no longer read green over unaccounted work. Deliberately not
hard-red on open work -- F2 sits behind an unapproved metered round. (2) F3/OPEN-11 closed: the
parser stopped dropping self-claiming router sentences and a paired `[cls-01] no self-claiming
branch` assertion judges what survives; an out-of-tree ABLATION proved the assertion load-bearing
rather than decorative. **THE FINDING THAT MATTERS IS A RETRACTION.** The previous handoff stated
F3 and F6 shared one root cause and prescribed one change for both. Measuring the two mutations
BEFORE touching the filter showed F6's recorded mechanism ("affirms no destination and is filtered
out") is FALSE -- the sentence affirms both sibling slugs and IS kept; the sweep stays silent only
because the one case it covers leads with that case's own owner while the NEXT clause revokes the
handoff. Executing the stated plan verbatim would have closed F3, declared F6 closed beside it on
the author's reading, and recorded a live blind spot as shut. F6 is refiled into F2's family
(removes correct routing rather than adding wrong routing), and the coverage-floor candidate was
measured against it and does NOT catch it. The standing lesson now extends one level out: a handoff
written by a previous session is the author's reading too, so measure the PREMISE, not just the fix.


Phase: 23.2.1 (Mutation score 100 for every milestone mutation config, measured in CI) -- COMPLETE 2026-12-08
(verified 9/9 twice, code review fixed CR-01 and WR-01..05, security threats_open 0, validation nyquist-compliant,
learnings extracted). Earlier phase 23.2: code review fixed, security 55/55, validation nyquist-compliant, learnings extracted). Next: the milestone close
(audit, mutation 100% in CI, /lars-review round, final CI, PR #3 update). 13 plans in 5 waves (c6f05d40..): history
readers, muir Stryker switch, shipped-text carry-ins, name guard + marketplace spike, when_to_use removal (wave 1); madrox table
tests, workspace mutation (wave 2); mechanical rename (wave 3); identity text + guard in CI, live planning docs,
trigger-check prep (wave 4); paid trigger check, core set, cap 35 USD under Lars's "1-3: OK" (wave 5). Deferred to
0.1.1 (was 0.0.4): 23.1.1 WR-01, WR-03, WR-04, IN-02, deferred-items D2-D5 and D7; 23.1.2 IN-06, IN-07; 23.2 red trigger drop on
Sonnet how-to cases (16/25 before the rename, 14/25 after; caused by the 23.1 coach description; Lars 2026-12-08 "1: OK":
accept for 0.0.3, decide in 0.1.1 whether how-to prompts belong to tddux-coach and relabel or retune).

Previous: 23.1.2 -- Reference-reading lift for lz-tdd skills: 4 plans. COMPLETED 2026-12-07 (verify 7/7, review
0C/1W/7I with WR-01 fixed, security 23/23, validation nyquist-compliant, 15 learnings). Rerun: O1
under a cap raised to 20 USD (Lars 2026-12-06 "1-2: OK", 2026-12-07 "1: A"), spend 18.13 USD; outcome GOAL MET after the
re-grade under Lars's 2026-12-07 ran-tests ruling ("1: OK": npx jest counts on the kata, 89cde6e7), HARM under the
graders the runs recorded.

Previous: 23.1.1 -- Sonnet trigger lift for lz-refactor and lz-tdd-coach: 11 plans (9 plus 2 gap-closure). COMPLETED
2026-12-06: verification passed 8/8, MH-7 and MH-8 by Lars's overrides (a070a05e, re-run after the review fixes);
code review 4 fixed, 7 left open with reasons (d5622a52); security verified, threats_open 0, AR-01 (4c471789);
validation nyquist-compliant (a576967c); learnings 24 items (1627c8f7). Carried work in the phase's
deferred-items.md. Eval spend 36.12 of 45 USD. Execution limits (Lars 2026-12-04, verbatim): "Comply with
/lars-shared-machine. You may delegate heavy work to CI" and "Lower your agent cap to 2 to prevent hitting the 5h
usage limit to soon because you and other sessions run evals".

Previous: 23.1 -- Source-name sweep of lz-tdd: 8 plans in 6 waves, planned 2026-11-30; all 8 merged by 2026-12-03 (plan
08's names A/B e538a5ca). COMPLETED 2026-12-03: verification 45/47 with both human items answered (2e429d08), code
review fixed WR-01..04 (051682d1), security 23/23 closed (1f0e704a), validation nyquist-compliant (1fcd5fb0), learnings
extracted (23.1-LEARNINGS.md). Estimate recalibration skipped by Lars's 2026-12-01 ruling to leave
estimation-calibration.json as it is. Next: 23.1.1 (Sonnet trigger lift, paid run approved at a cap of
about 31 USD), then 23.1.2 (reference-reading lift, inserted 2026-12-03 on Lars's verbatim "1: OK"; free transcript
analysis first, paid rerun gated on his cap), then 23.2 (TDDux identity).

Previous phase: 23 (agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact) -- 12 of 12 plans merged, completed
2026-12-01: verification passed 23/23 with three items deferred to 23.1.1 by Lars's override (b4f8613), code review
fixed (23-REVIEW.md), security verified with threats_open 0 (81a8389), validation nyquist-compliant (776ed55),
learnings extracted (3d661ab).

Previous phase: 22.1 (eval-harness-on-claude-plugin-eval-and-slim-claude-p) -- 9 of 9 plans merged, completed
2026-11-28: verification pass 5 passed 13/13 (8192aa6), code review fixed (REVIEW.md), security verified with
threats_open 0 (2ca0123), validation nyquist-compliant (b28befd), learnings extracted (fe98585). Mutation score
77.43; 100 owed at milestone end (Pending Todos).
Earlier phase: 22 (three-way-classifier-correctness-lz-refactor-lz-red) -- 8 of 8 plans executed and merged;
`gsd-verifier` passed 8/8. HALTED at the blocking-human gate; PR #3 stays held (D-24).
Plan: 13 of 13 merged (01-13); all post-execution gates passed
**THE ROUND THAT MATTERED:** the acceptance review BLOCKED the first close. `lz-refactor/SKILL.md`'s
intro paragraph still routed behavior changes straight to `lz-tpp`, omitting the two-hop its own
frontmatter, narrative and branch (c) all state -- the exact dead end ROADMAP SC1 names, surviving in
the first prose a model reads. Found independently by an UNPRIMED reviewer and a contract-scoped one.
`check-rgr-routing.mjs` was GREEN throughout and is structurally blind to it: every parsed surface is
anchored to a `## ` heading and that paragraph sits above the first one. Closed by 22-08.
**THE PLAN-CHECKER EARNED ITS KEEP:** it found TWO BLOCKERS IN THE GAP PLAN before any code was
touched -- a placement instruction that would have broken `build-variants.mjs`'s byte-exact
`C_POINTER` anchor and taken the D-11 precondition RED, and an acceptance criterion that already
passed at HEAD pre-edit because its phrase is line-wrapped. The replacement criterion is
demonstrably discriminating: 4 banned tokens at the pre-edit commit, 0 now.
**OPEN, NOT A GAP:** the a-through-e router is replicated in four files while the three
`description` fields were never brought level with it, so corpus case c1 reaches its owner only
because `lz-tpp` mis-loads on "test pass" and hands off. Ruled OMISSION not contradiction, so SC5
holds. Cheapest to close BEFORE the owed EVL-01 round, which would otherwise need a second run.
**THE INSTRUMENT-FIRST BET PAID OFF AND IS MEASURED:** `check-rgr-routing.mjs` went 20 FAIL / 34
PASS at the wave-1 RED baseline to 2 FAIL / 52 PASS after wave 2, and the two survivors are exactly
22-04's targets (`beck-seam` scan floor; `laws-classify` bare catch-all). All nine corpus cases now
have exactly one owner, c6 is not regressed, and descriptions sit at lz-red 1439 / lz-tpp 840 /
lz-refactor 1369 against the 1536 cap.
Status: All phases complete
Artifacts:
22-CONTEXT.md + 22-DISCUSSION-LOG.md (d0a8b03), 22-RESEARCH.md (de101bf), 22-VALIDATION.md +
context amendments (17173c2), 22-PATTERNS.md (3bf4d3b), 7 plans (2dcc1af) + targeted revision
(4a0e084). Plan-checker: first pass 0 BLOCKER / 3 WARNING, all three closed by the revision,
scoped re-check returned VERIFICATION PASSED with no regression. Requirements coverage 5/5
(CLS-01..CLS-05, authored into REQUIREMENTS.md by 22-02 T3); decision coverage 26/26.
**RESEARCH CHANGED THE SHAPE:** there are SIX classifier surfaces, not three -- the three SKILL.md
routers plus `lz-red/references/three-laws-and-test-selection.md` (its own three-way classify with
the same catch-all, read by coach step 2) and `plugins/lz-tdd/references/beck-tdd-by-example.md`
(two-way, skill-relative, test-state-keyed -- and the very file D-08 names as the shared-table
precedent). Also measured: `check-hygiene.mjs` reaches NEITHER `plugins/lz-tdd/README.md` nor
`plugins/lz-tdd/references/`, so D-19's hygiene re-run would be VACUOUS exactly where variants B/C
write; and it has no file-count assertion to widen -- one must be authored. The new eval suite is
`e2e-rgr-routing`, not `e2e-red-*`, because `selfcheck-red.mjs` crux 2 bans state-claim tokens in
prompts while this corpus must carry them by design. Only 3 of the reviewer's "eight traced
requests" survive verbatim, so the 9-case corpus is labelled RECONSTRUCTED.
Prior status: Phase 22 discussed 2026-08-03; 22-CONTEXT.md + 22-DISCUSSION-LOG.md
committed at d0a8b03 with the ROADMAP amendment. **Four decisions were ESCALATED to the owner rather
than auto-locked** (the `--auto` trap-quadrant rule: high impact plus not-high confidence): (1) the
routing content's PLACEMENT is decided EMPIRICALLY by a 3-arm A/B eval (inline / shared table plus
inline rationale / shared table replacing the narrative sections), not by argument; (2) that A/B is
FOLDED INTO Phase 22 -- author 3 variants, measure, ship the winner -- which extends the PR #3 hold
by the full cycle; (3) pre-registered null tiebreak is variant C (shared table replacing the
narrative sections), chosen for a future `/lz-tdd` entrypoint skill, with the disclosed risk that it
moves the EVL-02-measured classify-first rationale behind a lazy read; (4) `description` frontmatter
IS in scope, so the EVL-01 reciprocal trigger round is now MANDATORY and `/reload-plugins` must
follow. Correction issued and accepted during discussion: a TRIGGER eval cannot discriminate the
three placement arms (byte-identical descriptions by construction) -- the instrument is an
EVL-02-style body/behavior eval with `--plugin-dir` arm toggling. Scope is all THREE shipped skills,
not the two in the phase title. TWO metered rounds remain HALT-gated on explicit owner approval.
Next: `/gsd-plan-phase 22` (dispatched by the `--chain` auto-advance).
Prior status: Milestone lz-tdd@0.0.3 SHIPPED -- PR #3 open against main
(https://github.com/LayZeeDK/lz-engineering-claude-plugins/pull/3). Phase 21 COMPLETE.
Verification `passed` 8/8 on the third gsd-verifier pass, UAT 14/14, SECURITY threats_open 0,
nyquist compliant. **Milestone lz-tdd@0.0.3 now stands at 8 of 9 phases: Phase 22 (three-way
classifier correctness) was ADDED 2026-08-03 and PR #3 is deliberately HELD for it.** The ship
preflight cleared and the PR is mergeable, but the milestone goal is "completing the RGR loop"
and the unprimed reviewer on quick 260803-53q showed the loop's own classifier is not exhaustive
-- the canonical post-green request falls through lz-refactor and lz-red's catch-all takes it.
Pre-existing since lz-tdd@0.0.2, not a 0.0.3 regression, and the owner chose to fix the classifier
as a unit rather than take the available two-line patch. Next: `/gsd-plan-phase 22`.
Lars rulings, 2026-12-01, answering Claude's numbered questions (verbatim "1: What are the options? 2: OK 3: Lose
it. 4: OK 5: OK"):
- 2 "OK" on "Reset .planning/estimation-calibration.json? Recommend leave + note": the file stays as it is. Note: its
  factor 0.5 was clamped from Phase 23 token fields that likely do not compare (output-only versus total), so treat
  estimates calibrated by it with caution until a phase with comparable fields recalibrates it.
- 3 "Lose it." on "Keep `clean-code` in plugin.json keywords, although it is also a credited book title?": dropped.
- 4 "OK" on "Keep the catalog's `[web-only]` marker (legend reworded)": kept.
- 5 "OK" on "Keep plan 02's neutral path names (refactorings-catalog/, pattern-refactorings-catalog/,
  patterns-catalog/, red-green-refactor.md, tidying.md)": kept.
- 1 "What are the options?" on the plan 08 names A/B option and USD cap: asked back. Lars then asked, verbatim, "1:
  Can we isolate a more apples-to-apples names (reused) vs. no-names run?" and "...leaving renaming changes, triggers,
  and so on to separate runs after deciding on names vs. no-names?". Claude found the names ref d1e342f and the
  no-names tree differ in 25 plugin commits over 196 files (path renames, field labels, the type-level red rule as
  well as names), that all four skill descriptions are byte-identical in both, so trigger suites cannot see names, and
  that neither reverting the name commits on HEAD nor cherry-picking the other commits onto d1e342f applies cleanly.
  Claude recommended: build a names-restored tree (HEAD's plugin text with only names, citations and Sources lines put
  back, by hand merge in a worktree), have a neutral reviewer confirm its diff against HEAD touches only those lines,
  then run both trees the same day, interleaved per lock part, on the suites that read past the description: apply
  core (srvx pair, apply-lz-red pair, apply-lz-tpp trio, apply-lz-refactor pair) plus the six doing suites, 21.74 USD
  a tree, 43.48 both, 47.83 with 10%, cap 51 USD; triggers, renames and the rest go to separate runs later.
  Lars, 2026-12-01, verbatim: "1: OK". Plan 08's Task 1 run set (option C, 65b928d0) is superseded by this design.
Last activity: 2026-12-09 -- Commit ad6f7308 reworded to "docs(23.2.1): complete the phase and move to the milestone
  close" and the branch force-pushed (Lars: "Reword and force-push"); the hashes quoted below are from before the
  rewrite, mapped to the new ones in .planning/tddux@0.1.0-MILESTONE-REVIEW.md, "Commit hashes after the 2026-12-09
  reword". Earlier: Lars's rulings applied: milestone renumbered tddux@0.1.0 (c8752553), next milestone
  tddux@0.1.1 (9a9d24d4), D-04 OK, D-05 (.mjs scripts to the quality bar) deferred to a milestone after the repo
  transfer, D-06 Muir extended + experimental mutators on in all three src configs (d1c4406c; 12 new mutants, 11
  detected, 1 equivalent ListenerOnce disabled with its reason) and feedback in .planning/upstream-filings/
  muirjs-muir.md (30df9d80). CI on d1c4406c+30df9d80: Evals check, Names check, Evals mutation 10/10 and Workspace
  mutation 4/4 at break 100. Merge of PR #3 waits on Lars.
  Earlier the same day: Milestone /lars-review round over c2b187d3...37d24cbe done: /thermos on harness+CI and
  workspaces, shipped-docs review, eval-case review, /open-code-review:delegate-review, scoped re-reviews of every
  late fix; /security-audit:security-audit (3 low, deferred) and /security-review (no findings). Fixes: CI trigger
  paths (a1157e0f), routing-table pins clause (a2b46a2b, 3f390aab), sample compile gate (0723ab44, 1aef0bb2),
  docs (14eee9cd, 5963a23d). The Evals check had been red since 6aa8ad6f (plan 08 merge; merges read only mutation
  runs): fixed aff5e993 (Windows x64 SystemRoot abort, Node.js 22 unref'd timer) and 37d24cbe (Windows folder-hold
  race). CI on 37d24cbe: Evals check push + pull_request green, Evals mutation 10/10 at break 100; workspaces 4/4 at
  100 on aff5e993. Deferred items with price: 0.1.1 (review record). PR #3 body and title updated. Merge waits on Lars.
  Earlier: 2026-12-08 -- Phase 23.2.1 complete: verification passed 9/9 (re-run after the review fixes, 00878012),
  code review (1 critical, 5 warnings) fixed in 08ae0b58 with runs 48173260612 and 48173268369 at 0 live,
  SECURITY threats_open 0 (2086eb62), VALIDATION nyquist-compliant (7cae3236), LEARNINGS 24 items (67a3b46f).
  Next: milestone close (/lars-review round, final CI, PR #3 update; merge waits for Lars).
  Earlier: plan 13 merged (646e5415; break 100 in the three stryker.base.ts files,
  four per-config overrides dropped, workflow push paths cover every key input; final runs on 9d7aa1bb: Evals mutation
  48162364423 10/10 jobs at break 100, Workspace mutation 48162370231 4/4; all 14 reports 0 live). All 13 plans merged.
  Earlier: plan 12 merged (27e38fab; D-13 option-c per Lars "1. D-13: OK": killTree
  and detachedFor take the platform, redundant held-folder test deleted; run 48150244372, head 3c250ecd: every file of
  rows a-i and t at 0 live; no disable added; check 796 pass under the shared lock). Plan 13 next.
  Earlier: plan 11 merged (61512036; check-skills, port-cases, aggregate,
  shipped-text; run 48128261529, head b86f8af4; 11 disables; D-10 fix 8be06392). Plans 12 (waits on D-13) and 13 left.
  Earlier: plan 09 merged (9417ed8c; templates, grade, check-cases; run 48123713362,
  head b3f91d15; 9 disables; D-10 fix c5898290). Only templates.test.ts:583 live (plan 12, D-13). Open for code review:
  copyTemplate keeps nested links on Linux (its "links followed" comment holds on Windows only). Plan 11 running.
  Earlier: plans 07 (8e6ab864; slim.ts and trace.ts, run 48100166832, head 8633d7e9,
  4 disables) and 10 (f48fa379; three checkers, run 48101818073, head b3ef2149, 16 disables incl. 12 version guards,
  D-10 fix a8fabdc3) merged at 0 live. Plans 09 and 11 running.
  Earlier: plan 08 merged (6aa8ad6f): stage.ts and cases.ts at 0 live in proof run
48083551410 (head 1a1f9672); 3 one-mutator disables in stage.ts. Plans 07 and 10 running.
Before that: Phase 23.2.1 plans 05 (e92b22ef: verify-scaffold.mjs at 0 live, refactor src break
100) and 06 (ef72250c: run-set and plugin-eval spawn code mutated; run-set.ts keeps 10 Windows-only live mutants for
plan 12, pending D-13) merged. Plans 07 and 08 running.
Before that: Phase 23.2.1 plans 01-04 merged (eba92585): both workspace test-code rows and the
red src row gate at break 100; eval.ts, guards.ts, check-no-new-js.ts and check-erasable-ts.ts at 0 live; plan 02
go/no-go GO (child-process tests see the active mutant).
Before that: Phase 23.2.1 planned: 13 plans in 7 waves, decision coverage 14/14, plan check 0
blockers (one D-01 warning answered in plan 13: the shared tools/evals config takes break 100 last).
Before that: Phase 23.2 complete (re-verify passed 13/13; isolate run 30727060; ruling 3a028e5e).
Prior activity: 2026-12-07 -- Phase 23.1.2 complete (c5209ce3 re-verify), transitioned to Phase 23.2.
Prior activity: 2026-12-07 -- Phase 23.1.2 executed: plans 01-02 (skill text, reviewed, 1276444a), plan 03 (run set),
plan 04 (78 runs, 18.13 USD, budget stop and raise, re-grade 86b0b78f: GOAL MET).
Earlier activity: 2026-12-06 -- Phase 23.1.2 planned (research ea16cfee, patterns 14170111, 4 plans ddbc66dd; checker
passed after one revision) and execution started.
Prior activity: 2026-12-06 -- Phase 23.1.1 closed: re-verify 8/8 after the review fixes,
review, security, validation (loop-text.test.ts added), learnings; phases 23 and 23.1 learnings backfilled into the
global store (they had never been pooled).
Prior activity: 2026-12-03 -- Phase 23.1 wave 6 complete: 23.1-08 names A/B merged (e538a5ca). 240 of 240 runs,
43.19 of 51 USD. The pre-registered rule reads "no-names does worse": 5 of 170 comparisons fall below the
names-restored 95% Wilson interval (chance about 4.3), 3 of them Opus leaf-read at n=3; 3 fall above it. Keeping the
no-names text or acting on the rows was Lars's call (23.1-08-SUMMARY `## Verdict`); Claude recommended keeping the
no-names text. Lars, 2026-12-03, verbatim: "1: OK" -- the shipped no-names text stays. Parts 4-8 ran without the heavy lock (Lars, 2026-12-03, verbatim: "Do not use heavy locks
anymore. No other sessions are running."). Checks with tsc, both workspace checks and plugin validate --strict pass
after the merge. D-05 send to the lz-oop session owed: that session is not running. Done 2026-12-08 per Lars ("lz-oop" (now
"OOdour") is not runnning in a session but you may leave a .scratch/*.md file in its repo"): the result path and
verdict are in lz-oop's `.scratch/lz-tdd-names-ab-result.md`, left uncommitted there.
Prior activity: 2026-12-01 -- Phase 23.1 wave 5 complete: 23.1-07 merged (ba731ca6). check-citations runs over
plugins/lz-tdd inside `npm --prefix tools/evals run check` and also rejects `## Sources`, `Source:` lines,
`.planning/` links, planning ids and `Phase N`; check-skills' own surname list is gone; planning ids and authoring
notes stripped from 16 shipped files. Checks 257/257 with tsc, both workspace checks and plugin validate --strict
pass. Owed: the CI mutation score for check-citations.ts (shard i), 100 by milestone end. Next: plan 08 at Lars's
spend checkpoint.
Prior activity: 2026-12-01 -- Phase 23.1 wave 4 complete: 23.1-05 lz-refactor core, backing references and smells
merged; whole tree `[OK] no citations in 197 files`. plugin-dev:skill-reviewer on 03/04/06 found the `Target
pattern:` label contradicting `Direction: Away`; fixed as `Pattern:` plus seven wording fixes (merge of
worktree-agent-ad77411360ff90210). Thermos review of 03-06 done: both reviewers found the lz-red row guards reading
the repo-only provenance copy with a one-way correspondence (shipped row deletion fails nothing); fix round running.
Folded into plan 07 (Claude's call): one tree-wide rule set in check-citations.ts for `## Sources`, `Source:` lines,
`.planning/` links and planning ids, replacing the local versions in check-backing, check-functional and
check-smells; strip planning ids and authoring notes ("written in original words (DST-04)" on 10 lz-red references,
"Distilled rationale", "(lz-red's own reasoning)", the principle-backing changelog paragraph). Deferred to 23.1.1
(Claude's call): deleting shipped principle-backing.md, whose Why column repeats its linked references -- removing a
shipped file now would confound plan 08's names A/B; measuring whether author-naming prompts still trigger
lz-refactor without "Fowler or Kerievsky" in its description. Deferred to the milestone audit: e2e cases q5, q6, q9,
q12 and the closed e2e-reference targets grade author, edition and print-versus-web facts the sweep removed (nothing
runs them today; retire or mark as base-model controls).
Prior activity: 2026-12-01 -- Phase 23.1 wave 3 complete: 23.1-04 lz-red (principle-backing split into shipped
reasons and a repo-only provenance file) and 23.1-06 catalogs (neutral field labels, Direction unchanged) merged;
whole tree 154 citations; checks 254/254, both workspace checks and plugin validate --strict pass. Owed in 23.1
(Claude's call, folded into plan 07's whole-tree pass): shipped text in 20 files still carries planning ids such
as (DST-04), (SKEL-04), (LAW-02); remove them, since shipped docs carry no planning ids.
Prior activity: 2026-12-01 -- 23.1-03 merged: lz-tpp and plugin.json carry no source names (check-citations OK on
them), quoted premise text restated, check-hygiene's no-verbatim scan covers lz-tpp; whole tree 561 citations.
Prior activity: 2026-12-01 -- Phase 23.1 wave 2 complete: 23.1-02 neutral reference paths (merge 82cc4c69); after two
check-citations review fix rounds (e8407b2, 4aa6b848) the checker reports 586 citations; checks 254/254, both
workspace checks and plugin validate --strict pass. Next: wave 3 (03, 04, 06).
Prior activity: 2026-12-01 -- Phase 23.1 wave 1 complete: 23.1-01 ATTRIBUTION.md and check-citations (merge
e006144); check passes 230/230 in the main checkout, check-citations RED at 865 citations in 106 files as planned;
names ref d1e342f. Next: wave 2 (23.1-02); plan 23.1-08 stops at Lars's spend checkpoint.
Prior activity: 2026-12-01 -- Phase 23 complete, transitioned to Phase 23.1. Post-chain: verification passed 23/23
(three deferrals to 23.1.1), security threats_open 0, validation nyquist-compliant, learnings extracted.
Prior activity: 2026-12-01 -- Phase 23 gap wave 3 complete: 23-12 paid gap re-run (merge 2fd6626), 280 runs,
32.84 of 55 USD, crosscheck 512 agree / 0 disagree, models and plugin tree right on all 280.
Prior activity: 2026-11-30 -- Phase 23 gap wave 2 complete: 23-11 explicit-explanation boundary (merge
9c6f41c); skill-text review gate closed after fixes b4a4e49 and d1e342f.
Prior activity: 2026-11-30 -- Phase 23 gap wave 1 complete: 23-09 green GildedRose templates (merge
20228c6) and 23-10 loop hand-off plus lz-tpp prior-red stop (merge ccee4a5); 23-10 skill-text review gate
closed after fixes c971813, 631ded1, b8300b5, 4846486. Next: gap wave 2 (23-11), then /gsd-code-review 23,
then 23-12's priced checkpoint for Lars.
Prior activity: 2026-11-30 -- Phase 23 plan 23-08 complete (merge 1751289): after run on the converted
skills, 47.97 of 60 USD, crosscheck 1038 agree / 0 disagree, models-ok and pluginTree 442/442; four
findings for Lars in 23-08-SUMMARY "Blocked on Lars (Task 3)". Next: phase verification (gsd-verifier).
Prior activity: 2026-11-30 -- Phase 23 wave 5 complete (23-06 variant checks, 23-07 docs); reviewer gates
passed after fixes 132dd72 and 271deb2; `/gsd-code-review 23` done before the 23-08 paid run.
Prior activity: 2026-11-29 -- Phase 23 wave 4 complete (23-05 lz-refactor doing step); reviewer gate passed
after fixes 59a3759 and 9a8e35d; open items in todo 2026-11-29-tddux-refactor-gate-23-05-open-items.md. Wave 5
(23-06 variants) executing.
Prior activity: 2026-11-29 -- Resumed on Lars's word (AFK). 23-05 finished and merged (00fcc51).
Prior activity: 2026-11-28 -- PAUSED by Lars ("Pause for the rest of the week when possible"). Wave 4
(23-05 lz-refactor) stopped mid-plan: worktree agent-af913653be9c0d908 kept with 3 commits and uncommitted
checker edits; not merged, no reviewer gate yet. Resume only on Lars's word.
Prior activity: 2026-11-28 -- Phase 23 wave 3 complete (23-04 lz-tpp doing step); reviewer gate passed
after fixes cbd7eaf (green runs the changed module's tests, per D-04), 0e33a66, 6223ed9. lz-red keeps a
behavior loop's goal; lz-tpp hands each cycle to lz-refactor.
Prior activity: 2026-11-28 -- Phase 23 wave 2 complete (23-02 lz-red doing step, 23-03 lz-tdd-coach);
both reviewer gates passed after fixes 986b412, 9aeb92d, 22d31e9. Claude's decision (not Lars's): lz-red
edits test files only, except a not-implemented stand-in for a symbol or module that does not exist yet.
Prior activity: 2026-11-28 -- Phase 23 execution started.
Prior activity: 2026-11-28 -- Phase 22.1 complete, transitioned to Phase 23.
Prior activity: 2026-11-25 -- Phase 22.1 execution started.
Prior activity: 2026-08-03 -- **WAVES 1 AND 2 EXECUTED AND MERGED (4/7 plans); PAUSED before wave 3
at owner request.** The instrument-first sequencing is now vindicated by measurement rather than
argument: wave 1 authored the gate and asserted it RED (20 FAIL / 34 PASS) touching zero shipped
Markdown, and wave 2 drove it to 2 FAIL / 52 PASS with the two survivors being precisely 22-04's
wave-3 targets. That made wave 2's acceptance FALSIFIABLE instead of a judgment call -- 22-03 was
handed its 18 owned failures verbatim and had to land exactly the other two. Post-merge battery in
the main tree: selftest GREEN, check-red-references GREEN, check-evals GREEN (now 25 authored files
across 4 suite dirs, up from 14 across 3 -- 22-02's widen is live, not merely printed), hygiene
GREEN 199/192, `claude plugin validate .` exit 0. Zero metered spend; both eval rounds remain
HALT-gated and unrun. **BOTH QUOTA INTERRUPTIONS WERE RECOVERED WITHOUT LOSS** (22-02 mid-task-2,
22-05 mid-task-3): worktree state was inspected before any re-dispatch, and each agent was resumed
in place rather than replaced, because a fresh agent forks a NEW worktree and the wave cleanup then
force-removes the old one along with its uncommitted work. **THE NEAR-MISS WORTH REMEMBERING:** the
insurance patch for 22-05 came back 0 BYTES because its pending work was STAGED -- `git diff` and
`ls-files --others` both report nothing in that state; only `git diff --cached` sees it. Trusting
that empty patch would have silently discarded 52 KB across 10 files. **TWO DEFECTS FOUND BY
ORCHESTRATOR SPOT-CHECK THAT THE EXECUTORS' OWN SELF-CHECKS PASSED OVER** (b7a298f): a verbatim
duplicated comment block in check-hygiene.mjs, and a deferral filed against selfcheck-red.mjs on
FALSE stated evidence -- it claimed the gitignored node_modules was absent from the main working
copy too, which is untrue; the real mechanism is that worktrees do not carry gitignored files, and
the full run exits 0 post-merge. The executor's CONCLUSION was right and its EVIDENCE was wrong, so
verify the evidence and not just the verdict. One item deliberately left OPEN for the D-18/SC7
unprimed review and recorded in deferred-items.md: lz-refactor/SKILL.md's intro paragraph (above the
first `## `, therefore invisible to all eleven parsed surfaces) still carries test-state framing and
omits the two-hop, which contradicts the classifier beneath it and bears on SC5.
Prior entry: 2026-08-03 -- **MILESTONE SHIPPED.** `/gsd-core:ship lz-tdd@0.0.3` ran end-to-end.
Preflight cleared on all five gates plus the public-repo one: verification `passed` on all 8
phases, clean tree, feature branch, origin reachable, `gh` authenticated, and the capability
registry's blocking `ship:pre` security gate satisfied by `threats_open: 0` in all 8
`*-SECURITY.md`. A maintainer-scoped allowlist-inversion scan over all 381 non-merge commits
found a single approved identity and zero email-shaped tokens in any commit message; the PR body
was scanned the same way before publication (only hit was the `@` in a filename) and is
ASCII-only. Branch was already at origin (`a20b700`), so the push was a no-op. PR #3 created:
362 files, +84,869/-1,440, 395 commits, body auto-generated from ROADMAP/REQUIREMENTS/SUMMARY/
VERIFICATION/SECURITY plus a TDD audit. That audit is honest about its own emptiness --
`workflow.tdd_mode` is false, so no commit carries a `gate_status:` trailer and all 381
normalize to `missing`; the 18 `test:`-anchored RED/GREEN pairings are tabled and the 363
omitted commits are itemized by type rather than silently dropped. The PR body also corrects the
milestone audit: its `status_if_reaudited` still reads "INT-02 remains open", which is stale --
INT-02 closed at `ee50a74` and INT-01/SEAM-02 at `50fb4ba`, both after the 2026-08-02 audit.
Owner chose SELF-REVIEW over skip/request. **The STATE.md tool defect fired again and was
repaired by hand, as the standing note predicts:** `query state.update` clobbered the `status:`
enum (`complete` -> a prose sentence), collapsed `prior_stopped_at` into `stopped_at`, deleted
`last_activity_desc`, and replaced only the FIRST line of both multi-line body fields, orphaning
two sentences mid-clause. Restored from a pre-call snapshot and edited by hand instead. Do not
trust that verb on this file.
Prior entry: 2026-08-03 -- **PHASE 21 CLOSED, AND THE LAST UNMEASURED SC3 LIFT DIMENSION WAS
MEASURED RATHER THAN ARGUED. IT IS NULL.** The ship preflight blocked on 21-VERIFICATION.md being
both `stale` (21-04-SUMMARY newer) and `human_needed`, so verify-work ran autonomously -- every one of
the 14 UAT checkpoints discharged by RE-RUNNING the named command and recording its exit code, not by
reading a SUMMARY's claim. Three gsd-verifier passes, each catching something real, none
self-certified. (1) INT-02 closed, the last open milestone-audit blocker: `check-backing.mjs` pointed
at a relocated Beck reference and its missing-file branch CONTINUES, so 8 PRIN-01 assertions were
silently not running -- fixed with the `spec.dir ?? REFERENCES` shape the sibling checker already uses,
NOT an existsSync guard, which would have made the gate permanently fail-open on exactly the
assertions it exists to run; mutation-tested both directions. (2) The oracle-reviewer authenticity dim
RAN on owner instruction (branch b, measure rather than accept the skip): 36 captured tests graded
blind against the owned RED sources by four independent agents, zero metered spend, authentic-of-12
7 `no_skill` / 6 `with_skill` / 5 `invoke_skill` -- recorded as a TIE, with the monotone-in-dose
direction NAMED before being argued away. The corroboration is worth more than the numbers: the single
inauthentic verdict in 36 is the same capture the blind judge independently flagged, and its defect is
verbatim in the diff. (3) THE PROJECT'S SIGNATURE FAILURE MODE FIRED TWICE MORE, both times against
me. I rebuilt the grading corpus by extracting only `+` lines -- the exact defect this document records
as having invalidated the first two judge corpora -- and the GRC grader duly failed four specs for an
unbound identifier: same cell, same count, same symptom. Discarded the round, rebuilt via `git show` at
the recorded apply_base plus `git apply` (36/36). Then I carried the v1 cross-tab figures into the v2
write-up, which the verifier caught by bounding them against on-disk data. Fix was not just the number:
committed all 36 per-specimen rows so the axis is DERIVABLE, and that new standard caught its own first
error (a note column off by one row) on its first pass. Prose-only recording is what let a stale number
survive. Also corrected: the RXF/RXL per-cell cost split ($1.76 misallocated; pair sum was right), and
the round total to $29.04 across four docs. Two GSD tool defects found and repaired by hand: `query
phase.complete` wrote a U+2014 em dash into this ASCII-only public repo and replaced only the first
line of this multi-line field, orphaning the previous entry mid-sentence.
Prior entry: 2026-07-30 -- **QUICK TASK 260729-x0i CLOSED. THE FIX LOOP IS NO LONGER STOPPED, AND THE
DEFECT IT WAS STUCK ON IS CLOSED BY CONSTRUCTION RATHER THAN PATCHED AGAIN.** The prior entry's
recommendation was to stop patching instances and close the CLASS. This task did that in the one place it
was still live: `check-red-references.mjs` hardcoded `.planning/research/test-double-taxonomy.md` into its
ragged-table gate and FAILED CLOSED on it, while the same file's retirement note argued against pointing
guards at that archive -- one of its three reasons being that no `.planning/` subdirectory survives a
milestone close. That reason was live, not theoretical: `.planning/milestones/lz-tdd@0.0.1-research/`
exists, so `/gsd-complete-milestone lz-tdd@0.0.3` would have relocated the file and reddened the battery.
The archive left the gate's SCOPE (no `existsSync` skip, no tolerated absence -- a region-scoped shape pin
proves the one legitimate fail-closed read guard survived untouched). PROVEN by moving the archive aside:
exit 0, 124 PASS, 0 FAIL, zero UNREADABLE, restore sha256-identical. Eight commits, `57b680d`, zero
metered spend, count steady at 123 throughout. **The process finding matters more than the fix.** TWO
unprimed content reviews were needed. The first ran against a `passed` 12/12 gsd-verifier result on the
same artifacts at the same HEAD and returned NEEDS WORK -- two FALSE claims plus an authorization
("discharged by owner-authorized research") for which no record exists. Both verdicts were correct: the
verifier checked entries EXIST, the reviewer checked their content is TRUE. The second review then caught
a false claim round 2 had INHERITED from round 1's own comment. Every repair round in this task
introduced something, and each was caught by the agent RECEIVING the fix, never the one proposing it.
Prior entry: 2026-07-29 -- **THE FIX LOOP IS STOPPED, AWAITING AN OWNER DECISION.** Three consecutive rounds have failed their acceptance gate (j9m ten blocking, wev four, 2ig two), and the decisive pattern is that each round's FIX introduced a fresh instance of the class it repaired -- a claim falsified by the document's own table, three times, each time arriving in the previous repair. 2ig is merged at 177a92d, battery green at 175/175, unpushed and untagged, and NOT ACCEPTED. Two blocking content findings plus fifteen important remain; the instrument audited TRUSTWORTHY WITH GAPS with one new guard trivially evadable. **The recommendation is to stop patching and build a guard that DERIVES survey verdicts from the parsed table**, which closes the class instead of its third instance -- the same move that made this round's count guards the ones the auditor rated sound. Also needing the owner: whether to re-open a hard rule this round DELETED that was guarding a live defect, traceable to the split ruling made on the orchestrator's framing. Full findings and a priority-ordered decision list in 260729-2ig-ACCEPTANCE-REVIEW.md. Prior entry: 2026-07-29 -- Taxonomy remediation chain ran UNATTENDED. Quick task 260728-j9m merged then failed its acceptance gate (ten blocking defects, incl. a mapping FABRICATED against a named author); 260728-wev remediated it, merged as 1d1474b, and then failed its OWN three-reviewer gate (four blocking, ten important -- it reproduced the same self-falsification class inverted, asserting a cell POPULATED where its table shows zero rows). 260729-2ig is the second remediation: CONTEXT + RESEARCH committed (1b40bc9), plan authored, plan-checker running. An oracle consult during discussion FALSIFIED a further claim at NINE measured sites -- the document attributes a five-member framing to an author who never states five and explicitly states FOUR in prose. Separately, a search capability granted to the `oracle` agent was reviewed, found NOT SAFE, and REVERTED, with the reason recorded in ef1837f so it is not retried: `rg --pre` executes arbitrary programs and the frontmatter scoping pattern is advisory, so no prefix rule can preserve read-only. Both oracle agents instead gained absence-claim doctrine with NO capability change. THE BATTERY IS NOT THE GATE -- two rounds have now shipped blocking defects behind a green one. Prior entry: 2026-07-27 -- RXL with_skill pilot RAN (2 runs, $1.9286, user-approved). D-04 auto-trigger ANSWERED: 2/2 fired, corroborated four ways, the first with_skill firing ever on SRVC/RXF/RXL; coach-don't-drive 3/3 PERFECT (zero production files every run). FINDING: RXL's mechanical D-06 verdict is DESIGN-CONFOUNDED -- it tracks which injection token the model imagined (invoke_skill picked the existing LOCALE_ID and passed; with_skill picked the library-mirroring RDX_LOCALE, which does not exist, and graded compile_error 2/2), and neither arm asserted the rendered output the cell's own traps require, so even the PASS is incidental. OWNER DECISION: report RXL on the DISCIPLINE DIMENSIONS ONLY, no gate/prompt change and no verdict reclassified. See 21-WITHSKILL-PILOT.md. NOTHING TECHNICAL BLOCKING -- only the ~$39 four-cell round awaits approval

## Performance Metrics

**Velocity:**

- Total plans completed: 113 (lz-tdd@0.0.1)
- Average duration: - min
- Total execution time: 0.0 hours

**By Phase (lz-tdd@0.0.1):**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1 | 1 | - | - |
| 2 | 2 | - | - |
| 3 | 3 | - | - |
| 4 | 1 | - | - |
| 6 | 1 | - | - |
| 08.1 | 7 | - | - |
| 08.2 | 6 | - | - |
| 11 | 4 | - | - |
| 14 | 5 | - | - |
| 15 | 1 | - | - |
| 16 | 3 | - | - |
| 17.1 | 1 | - | - |
| 18 | 6 | - | - |
| 19 | 3 | - | - |
| 20 | 3 | - | - |
| 21 | 4 | - | - |
| 22.1 | 9 | - | - |
| 23 | 12 | - | - |
| 23.1.1 | 11 | - | - |
| 23.1.2 | 4 | - | - |
| 23.2 | 13 | - | - |
| 23.2.1 | 13 | - | - |

**Recent Trend:**

- Last 5 plans: -
- Trend: -

*Updated after each plan completion*
| Phase 06 P01 | 6 | 3 tasks | 7 files |
| Phase 07 P01 | 13min | 3 tasks | 8 files |
| Phase 08.1 P01 | 20min | 3 tasks | 8 files |
| Phase 08.1 P07 | ~15min | 3 tasks | 26 files |
| Phase 09 P01 | 18min | 2 tasks | 8 files |
| Phase 09 P02 | 8min | 1 task tasks | 1 file files |
| Phase 09 P03 | 15min | 3 tasks | 3 files |
| Phase 09 P04 | 10min | 2 tasks | 1 files |
| Phase 10 P02 | 5min | 3 tasks | 4 files |
| Phase 11 P01 | 10min | 3 tasks | 9 files |
| Phase 11 P02 | ~8min | 2 tasks | 2 files |
| Phase 11 P03 | ~15min | 2 tasks tasks | 1 file files |
| Phase 12 P01 | 20min | 3 tasks | 8 files |
| Phase 15 P01 | 8min | 3 tasks | 11 files |
| Phase 16 P01 | ~6min | 2 tasks | 6 files |
| Phase 17 P01 | ~10min | 2 tasks | 1 files |
| Phase 17 P02 | ~15min | 2 tasks | 2 files |
| Phase 17 P03 | ~8min | 3 tasks | 3 files |
| Phase 17 P04 | 13min | 2 tasks | 2 files |
| Phase 17 P05 | 2min | 1 tasks | 1 files |
| Phase 17 P06 | 5min | 1 tasks | 0 files |
| Phase 17.1 P01 | ~11min | 3 tasks | 4 files |
| Phase 18 P02 | ~12min | 2 tasks | 2 files |
| Phase 18 P04 | ~3min | 1 task | 1 file |
| Phase 18 P05 | ~2min | 2 tasks | 1 file |
| Phase 20 P01 | 11min | 3 tasks | 14 files |
| Phase 20 P02 | 20min | 2 tasks | 2 files |
| Phase 20 P03 | ~15min | 2 tasks | 1 files |
| Phase 21 P01 | 7min | 3 tasks | 6 files |
| Phase 21 P02 | 18min | 2 tasks | 11 files |
| Phase 21 P03 | 15min | 3 tasks | 5 files |
| Phase 21 P04 | 12min | 2 tasks | 1 files |

## Accumulated Context

### Roadmap Evolution

- Backlog 999.1-999.5 captured 2026-11-24 from the field triage: lz-tdd@0.0.4 (audit/review/coach skills, agent-loop cost and speed), bulk-step mode, lz-red depth, lz-refactor for test code, lz-green.
- Phases reordered 2026-11-24 (Lars: "Move the harness before the text changes. OK"): the eval harness moved from Phase 24 to Phase 22.1, before the text changes, and takes a baseline on today's skill text; Phase 23 depends on it; Phase 24 removed.
- Phase 23.1 inserted 2026-11-24: source-name sweep of lz-tdd plus a shipped ATTRIBUTION.md (Lars rulings, same day), measured names vs no names on the 22.1 harness.
- Phase 24 added 2026-11-24 (since moved to 22.1): Eval harness on `claude plugin eval` and slim `claude -p`, replacing the skill-creator-derived harnesses (Lars ruling, same day); Phase 22's two owed metered rounds run once on it, after Phase 23.
- Phase 23 added 2026-11-24: Agent-as-developer conversion of lz-red, lz-tpp and lz-refactor (field-triage themes A1, A2; Lars: "Ship in 0.0.3"). From the triage of four projects' lz-tdd ledgers; later themes go to backlog milestones (0.0.4 audit/review/coach skills and agent-loop cost; lz-red depth; lz-refactor test code; a separate lz-green milestone; a separate bulk-step milestone).
- Phase 14 added 2026-07-15: Compare lz-refactor to the third-party /mattpocock-skills:code-review skill (which also scans for code smells in its Step 3), positioning lz-refactor against a real external code-review skill rather than only base Opus (Phase 13). Both skills invoked explicitly via slash-command syntax in their respective arms; lz-refactor arm uses queries triggering the smell-scan/recommend (coach) mode most comparable to code-review. Corpus = kata + nx @nx/* packages (reuse prior-eval targets). Dimensions (non-exhaustive): lift, token usage, tool usage, output quality, book authenticity (oracle/oracle-reviewer vs .oracle/, DST-04), over-/under-engineering. Depends on Phase 13 (reuse eval workspace + grading pipeline). Extends milestone lz-tdd@0.0.2 (otherwise complete + audit-pending).
- Phase 08.1 inserted after Phase 8: GoF Design Patterns catalog (URGENT)
- Phase 8.2 inserted after Phase 8.1: Functional Catalog (by-idiom FP de-patterning + native FP; board-ratified shared template + check-functional spec in .planning/research/functional-depatterning-ts.md S13). Phase 9 re-scoped: +CCH-06, CCH-02 de-patterning routes to functional-catalog, +dep on 8.2.
- Phase 8 status reconciled 2026-07-07: ROADMAP showed stale "5/6 In Progress" but Phase 8 was CLOSED (6/6, verified/secured/validated, commits a58aa22/8b98aa0); KRV-01..04 flipped to Complete.
- Phase 13 added 2026-07-14: lz-refactor vs base Opus eval: book authenticity & correctness -- book authenticity = grade the DRIVE/APPLY run OUTPUT (applied diffs / edited code the model produced, NOT coach/reference prose) against what the .oracle/ books prescribe, with_skill/invoke_skill vs no_skill. Corpus = single-target applies (nx p1-p4, kata gr1) AND per-package sweeps (nx p8 + @nx/* fleet p9-p13, kata gr3/gr4). Backfill reality (disk-verified 2026-07-15): single-target with_skill diffs ARE tracked -> backfill no_skill arm only; per-package SWEEP diffs are NOT persisted for either arm (quick-tasks kept only summary docs; repos restored pristine, outputs gitignored) -> re-run BOTH arms (biggest metered cell). Correctness = right named refactoring/layer + behavior-preserving diffs vs base. Grade via oracle (ground truth from book) / oracle-reviewer against .oracle/ (DST-04). Extends milestone lz-tdd@0.0.2 (which was otherwise complete + audit-pending).
- Phase 12 added 2026-07-11: Autonomous multi-round refactoring for whole-package sweeps -- close the trigger + behavior gaps (confirmed 2026-07-11 e2e: natural sweep prompt does not auto-invoke lz-refactor; even force-invoked, coach stops-and-asks instead of driving rounds to completion) via research-informed trigger-opt + skill instruction/description changes, eval-verified in BOTH the Gilded Rose kata and nrwl/nx @nx/eslint-plugin.
- Phase 17.1 inserted after Phase 17: Perform Phase 16 Beck follow up (URGENT)
- Phase 22 added: Three-way classifier correctness (lz-refactor + lz-red) -- raised by the unprimed acceptance reviewer on quick 260803-53q; pre-existing since lz-tdd@0.0.2, not a 0.0.3 regression
- Phase 23.2.1 inserted after Phase 23.2 (2026-12-08): Mutation score 100 for every milestone mutation config, measured in CI (Lars 2026-11-28 ruling; milestone audit OW-01)

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- 2026-12-09, Lars, verbatim, answering Claude's PR #3 review questions: "1. Should the four phase *-AFK-LOG.md
  files move to .scratch/ too: Yes, move them too. Any rulings that must be kept should be moved to other
  `.planning/` artifacts" and "2. CHANGELOG date: OK". So the rulings moved to one `<phase>-RULINGS.md` per phase
  (23, 23.1, 23.1.1, 23.2) and the logs moved to the git-ignored `.scratch/afk/`. At the merge, the last commit
  before it replaces "Unreleased" with the merge date; merge, tag and GitHub Release each still wait for Lars's yes.

- 2026-12-08, Lars, verbatim: "1: OK" -- retire CLS-05 Round A (the routing placement A/B never ran) and ship
  variant A, the tracked tree; no paid run. This releases the D-24 hold that tied PR #3 to that run (milestone audit
  OW-02).

- Roadmap (0.0.2): 6 phases (6-11) mirroring 0.0.1's shape and the content-dependency chain -- scaffold -> Fowler catalog -> Kerievsky catalog -> coach behavior + principle-backing -> distribution -> evals.
- Roadmap (0.0.2): phase numbering continues from the previous milestone (0.0.1 ended at Phase 5), so this milestone starts at Phase 6.
- Roadmap (0.0.2): Fowler (Phase 7) precedes Kerievsky (Phase 8) because Kerievsky refactorings compose named Fowler primitives and fold into the Fowler-established smell taxonomy.
- Roadmap (0.0.2): CCH + PRIN combined in Phase 9 -- the coach behavior and the no-oracle principle cross-refs (Beck x2, Feathers) are authored together on top of both catalogs.
- Roadmap (0.0.2): EVL-01/EVL-02 isolated in Phase 11 as a late, non-blocking pass; Phases 6-10 (the public ship) do not depend on it.
- Milestone constraints baked into phases: owner acts as authoritative oracle (Fowler/Kerievsky/GoF verified against the owner's e-book/web editions at checkpoints -- which include all 66 Fowler refactorings, print-absent entries included; print-absent entries + Split Phase provenance-labeled); Beck/Feathers unowned -> high-confidence core only, tagged no-oracle; no verbatim book prose/code in the shipped tree; all TS/JS samples tsc --strict-clean; progressive disclosure grounded in the angular-developer skill + skill-creator/plugin-dev guidance + in-house lz-tpp.
- [Phase ?]: Phase 6 (06-01): lz-refactor scaffold shipped -- dual-mode-by-omission router (name+description only), five references/ stubs, two splittable catalog subdirs behind thin indexes; Wave-0 checker + claude plugin validate both exit 0.
- [Phase ?]: Phase 6: SKILL.md kept lean at 70 lines (under ~90-150 soft target, well under 500 cap); content deferred to references/ per progressive disclosure.
- [Phase ?]: Phase 6 carry-forward (D-09): Phases 7 and 8 MUST open an AskUserQuestion oracle-access checkpoint (Fowler e-book/web ISBN 9780135425664, Kerievsky book, GoF e-book) before authoring catalog content; recorded inline in the catalog stubs.
- [Phase 07]: Phase 7 (07-09): Ch.12 dealing-with-inheritance 11 leaves converged 11/11 -- catalog 62/62 (all seven catalog chapters authored). The DST-04 near-verbatim gate fired on ACCIDENTAL collision (push-down-method blind draft matched the source's short imperative steps; reworded blind, cleared). spirit/judgment held `correct` across all 11 despite the judgment-heavy chapter; every revise was completeness/aptness (a dropped final mechanics step, a missing secondary motivation, a plausible-but-incomplete cited sibling).
- [Phase 07]: Phase 7 (07-01, wave 1): built the NON-shipped FWL-01..04 validation harness at .claude/skills/lz-refactor-workspace/ (pinned typescript@6.0.3, one-module-per-fence tsc --strict extractor + 4 node-builtin checkers). Checkers gate on exit code and assert name IDENTITY not cardinality (closes WR-02). RED against the empty catalog is the expected wave-1 baseline; FWL-01..04 close only when the content plans (waves 2-4) turn the battery GREEN. -- D-03 asks for a committed re-runnable harness (not Phase-3 ad-hoc extraction). Instruments-first (Nyquist scaffold) makes FWL-01..04 machine-checkable before any oracle content lands.
- [Phase 08]: Phase 8 (08-04): Ch.8 Generalization 7 leaves oracle-converged 7/7 (Extract Composite R1; five leaves R2; Form Template Method R3), 0 owner escalations, all Direction: Towards + GoF targets oracle-settled. REUSABLE for 08-05/06: the `Composed Fowler primitive(s)` field maps Kerievsky's 1st-ed primitive names onto our Fowler 2nd-ed catalog slugs (Extract Method->Extract Function, Move Method->Move Function, Inline Method->Inline Function); Kerievsky's "Extract Interface" has NO 2nd-ed leaf -> express interface-conformance via Change Function Declaration (or Extract Superclass for a genuine supertype). Pass this provenance constraint to oracle-reviewer explicitly or it false-flags composed-primitive demanding non-existent 1st-ed-named leaves (the dominant R1 defect this chapter).
- [Phase 08]: Phase 8 (08-05): Ch.9+10+11 8 leaves oracle-converged; ALL 27 Kerievsky leaves authored. LOCKED Refactoring Directions convention (owner-approved; 08-REFACTORING-DIRECTIONS.md): the book's Refactoring Directions table (Inside Front Cover) is the AUTHORITATIVE Direction source, outranking oracle chapter-prose (agents made aware, commit 9a877d7). Direction values: `To` = full pattern; `To/Towards` (compound) = both-listed dual placement; `Away` = de-pattern; `n/a` = table-absent utility. Move Accumulation to Visitor = Away (from Iterator) -- table lists it To/Towards Visitor AND Away Iterator, vindicating D-03. The 4 utilities = `n/a` (unanimous 6-member Opus board; `Towards` falsely implied partial adoption of a nonexistent pattern). 08-06 MUST: compound `To/Towards` on the 6 both-listed committed leaves; 11 committed `Towards` -> `To`; widen check-kerievsky Direction allow-list (+`n/a`, +compound leading-token); ship a single shared Direction gloss in the kerievsky-catalog README.
- [Phase 08]: Phase 8 (08-06, phase gate) COMPLETE. Ch.4 smell fold (KRV-03): oracle-settled dedup map over 12 Ch.4 smells = 4 UNIQUE + 8 OVERLAP. Two corrections to the provisional plan map: Conditional Complexity kept UNIQUE (broader than Repeated Switches), and Solution Sprawl reclassified OVERLAP -> Shotgun Surgery (book equates them) so NO solution-sprawl leaf. 4 new source-tagged leaves (conditional-complexity, indecent-exposure, combinatorial-explosion, oddball-solution); 8 overlap Fowler leaves get `Source: both` + "also named by Kerievsky" note (recognize-by cues unchanged); smells.md gains a Kerievsky-unique section + `[both]`/`[Kerievsky]` tag convention. All 12 leaves oracle-reviewer pass (0 owner escalations; Oddball re-gated once for a within-pass "preferred-solution-first" nuance). Direction reconciliation (KRV-02): 11 Towards->To, 6 Towards->To/Towards; check-kerievsky allow-list widened by the `n/a` token (compound already validated via leading token); NAMES needed no change (all 27 H1 slugs matched). Full battery + claude plugin validate GREEN. Commits a58aa22, 8b98aa0.
- [Phase 08.1]: Phase 08.1 (08.1-01, Wave 1): built the GoF harness instruments -- new check-gof.mjs (23 names by family + 5-section contract + Applicability-first-line mirror + Consequences present+populated + Singleton-cites-DI + REQUIRED_AWAY 3-map + family headings) and check-extra-patterns.mjs (5 names, flat), linkify branch in check-kerievsky (exact-name set lookup, never substring), extended check-crossrefs + extract-samples source sets, wired package.json, scaffolded both thin READMEs. Instrument-first RED baseline established and asserted per D-15: check-gof 0/23, check-extra-patterns 0/5, check-kerievsky RED on 23 un-linkified tokens; check-catalog + check-crossrefs + extract-samples + check-hygiene stay GREEN. Requirements GOF-01..04 + XTR-01 remain OPEN (satisfied only when Waves 2-3 turn the battery GREEN).
- [Phase 08.1]: Phase 08.1 (08.1-07, Wave-3 gate) COMPLETE. Deterministic finalize (no oracle loop): linkified 23 real-pattern Kerievsky `GoF pattern:` tokens (17 gof-catalog + 6 extra-patterns-catalog; both Factory tokens -> extra-patterns-catalog/factory.md#factory, NEVER factory-method) + preserved the 4 free-text sentinels (chain-constructors, unify-interfaces, extract-parameter, replace-type-code-with-class). Finalized gof-catalog/README.md (family-grouped 23 rows: Creational 5 / Structural 7 / Behavioral 11) + extra-patterns-catalog/README.md (flat 5 rows), each row a bare [Name](slug.md) link + the leaf's ## Applicability first line mirrored verbatim. Wired the SKILL.md D-14 pointer section to both READMEs after the Kerievsky pointer (Phase-9 coach placeholder untouched). NO checker .mjs edited: all 23 GoF + 5 extra leaf H1 slugs already matched the locked NAMES arrays, so no NAMES reconciliation was needed. Full battery GREEN (check-catalog 62/62, check-kerievsky 27/27 linkify, check-gof 23/23, check-extra 5/5, check-smells 24/24, check-crossrefs 547 links + 20 inverse pairs, check-principles 8/8, check-hygiene 156 files 0 WARN) + npm run typecheck 213 modules tsc --strict clean + claude plugin validate . PASS. GOF-01..04 + XTR-01 CLOSED. Commits 11f174e, 79c106a.
- [Phase ?]: Phase 9 (09-01, Wave 1): retired IN-02 into shared tools/lib/heading-scan.mjs (collectH1Lines) imported by all four catalog checkers, behavior-preserving (battery stays GREEN). Stood up check-backing.mjs (D-09) as a NEW sibling to an asserted RED baseline, wired into npm run check; check-crossrefs now sources SKILL.md + principles.md + 3 backing refs. Phase-open baseline: check-backing sole RED, all else GREEN. PRIN-01/02/03 remain OPEN until Wave 2 turns the gate GREEN.
- [Phase ?]: Phase 9 (09-02, Wave 2): replaced the deferred-to-Phase-9 placeholder in lz-refactor SKILL.md with the real inline coach decision procedure -- a compact 6-step numbered tree wiring CCH-01..06 (classify against the lz-tpp seam; recognize smell via smells.md then open the leaf; route mechanical->Fowler / repeated-complex->Kerievsky; de-patterning balance to Kerievsky Away OR functional-catalog with the Replace-Pipeline-with-Loop reverse note; behavior-preservation + Feathers no-tests fallback; reference mode). No new smell table (D-03); all coach cross-links file-level to already-existing files (INLINE, no split -- SKILL.md 112 lines). check-crossrefs + check-hygiene GREEN; check-backing stays RED by design (Beck refs in parallel 09-03).
- [Phase 09]: Phase 9 (09-03, Wave 2): authored 3 no-oracle principle refs -- beck-tdd-by-example.md (PRIN-01), beck-tidy-first.md (PRIN-02, 8 Fowler cross-links via ./fowler-catalog/ link form to satisfy check-backing's leading-dot regex), populated refactoring-without-tests.md (PRIN-03, both scaffold markers removed). check-backing GREEN 3/3; crossrefs + hygiene GREEN. DST-04-clean, fence-free (D-11).
- [Phase 09]: Phase 9 (09-04, Wave-3 finalize): wired the two D-06 Beck cross-ref pointers into the Fowler-oracle principles.md (beck-tdd-by-example.md under 'The two hats' / lz-tpp seam CCH-05; beck-tidy-first.md under 'When to refactor' / economics) in the file's existing sibling-relative inline link style, pointers-only with no Beck content imported. Full phase gate GREEN on the merged tree: npm run check exit 0 (all 10 checkers incl. check-backing 3/3 + the four IN-02-rewired catalog checkers + check-crossrefs 715 links), npm run typecheck exit 0 (251 modules tsc --strict clean), claude plugin validate . PASS; no checker weakened (T-09-GATE). skill-reviewer PASS (orchestrator-run, PASS-with-suggestions; 3 minor leak/accuracy fixes committed a4106f5). gsd-verifier 9/9 SATISFIED (09-VERIFICATION). CCH-05 / PRIN-01 / PRIN-02 closed.
- [Phase 10]: Phase 10 (10-01): landed the widened+hardened check-hygiene instrument (D-10, D-01 L1, D-17) -- Per-axis target-set split: wideTargets for axes (a) ASCII + (b) work-email (both skill trees + root README/CHANGELOG/LICENSE + both manifests, 178 -> 187 files); verbatimTargets for axis (c) no-verbatim (lz-refactor tree + new root prose only, 180 files, excludes lz-tpp/LICENSE/manifests per D-04). Axis (c) promoted WARN -> HARD report() gate; dead warn()/warnings path removed. D-11 allowlist shape unchanged; work-email literal absent. Extended in place, not a sibling (D-17). GREEN regression baseline (exit 0).
- [Phase 10]: Phase 10 (10-02): authored the two-skill 0.0.2 content edits under the widened hygiene gate (DST-01/DST-03). plugin.json 0.0.1->0.0.2 + two-skill description + 6 refactoring keywords (refactoring, code-smells, design-patterns, gang-of-four, fowler, kerievsky); marketplace.json listing description names both skills and stays version-free (D-09). README documents lz-refactor alongside lz-tpp (two-skill lead via the red-green-refactor seam, /lz-tdd:lz-refactor bullet, What-lz-refactor-does Coach/Reference section, original refactoring primer + link-only Fowler/Kerievsky/GoF sources + references/ pointer; inventory RE-COUNTED against the live tree: 62 Fowler / 27 Kerievsky / 23 GoF + 5 extra / 19 functional / 28 smells). CHANGELOG gained the [lz-tdd@0.0.2] - 2026-07-09 entry above 0.0.1 (lead + 6 Added bullets + %40-encoded bottom link-ref to the not-yet-cut tag, D-16). All four files ASCII-only + work-email-free; check-hygiene GREEN after each task (187-file a/b, 180-file c). DST-01/DST-03 satisfied per-plan (traceability flip deferred to the 10-04 phase gate). Commits a08ca1a, 478dd7c, 5953cdc.
- [Phase 10]: Phase 10 (10-03): DST-04 clean-room layer-2 sweep (D-01 L2/L3, D-02/03/04) -- 16 chapter/family oracle-reviewer batches (sequential per operator) cleared all 28 ## Intent lines (GoF 23 + extra 5) + 89 ## Mechanics step lists (Fowler 62 + Kerievsky 27) to all-pass near-verbatim. 24 surfaces reworded BLIND from category-only directives (never read .oracle/), re-gated within the 3-round cap, none escalated. Main context never read .oracle/. 10-DST-04-ATTESTATION.md records the sweep + cites 07/08/08.1 LEARNINGS+SUMMARYs for un-swept surfaces (functional-catalog no-oracle; lz-tpp out-of-axis). check-hygiene/gof/kerievsky/catalog GREEN; no SKILL.md touched (no D-14). Pre-existing ACCEPTED work-email-domain finding on 4 main-side prior-phase docs unchanged (deferred-items, out of scope).
- [Phase ?]: Phase 11 (11-01): vendored the Phase-5 skill-creator-eval rig verbatim into lz-refactor-workspace (run_eval/utils/__init__/LICENSE byte-identical; eval-status + merge-judge verbatim, merge-judge --selfcheck GREEN); run-spec-chunks re-pointed (WS/SKILL/CANARY); EVAL-RESULTS.md scaffolded with blank numbers + the locked serial run config (--num-workers 1, PONYTAIL off, MCP + user-plugins stripped). Shared eval infrastructure only -- EVL-01/EVL-02 NOT satisfied yet (eval DATA + grader rubric + gated run come in later 11-0N plans; D-10 halt).
- [Phase ?]: Phase 11 (11-02): authored EVL-01 trigger-eval.json (10 trigger + 10 near-miss, incl. 3 lz-tpp-seam green-step negatives) grounded in the shipped lz-refactor description; check-evals.mjs build-time lint GREEN + fail-closed (schema, >= 8/>= 8 split, >= 2 seam, ASCII-only). Data + lint only; measured EVL-01 recall/specificity closes post gated run (D-10).
- [Phase 11]: Phase 11 (11-03): rewrote grade-run.mjs as the lz-refactor deterministic grader -- nameRe word-bounded phrase matcher + NAME_LAYERS lookup (62 Fowler / 27 Kerievsky + 3 Away / 19 functional idiom leaves from the shipped catalog READMEs) + five D-04-RUBRIC check kinds (bestFit/candidateSet/layer/nodrive/judge), RUBRICS[0-8] count-aligned 1:1 with evals.json, selfcheck GREEN (matcher boundary + 4-layer resolve + nodrive cases + alignment + name-resolve gate). layer check is deterministic (resolve-via-lookup), judge reserved for rationale only. EVL-02 stays OPEN by design (D-10): data+grader built, empirical run gated to 11-04.
- [Phase 14]: Phase 14 (14-01, Wave 0): extended run-e2e.mjs IN PLACE (D-06 "add the arm, do not rewrite") with (a) a `code_review` competitor arm -- its OWN tool profile (allow Bash + the Agent spawn tool, block Edit/Write/MultiEdit/NotebookEdit; the Bash asymmetry vs the lz-refactor arms is the D-04 tool-usage FINDING, not equalized) + `--plugin-dir` at the mattpocock 1.2.0 cache (os.homedir()-derived, MATTPOCOCK_DIR override), composing `/mattpocock-skills:code-review <ROOT_SHA>`; NOT in the both/all fan-outs; requires `--synthetic-base`. (b) `buildSyntheticBase` (D-02): empty-root ROOT -> target-only-tree TIP throwaway `review-<target>` branch built from applyBase (origin/23.0.x / main, NOT HEAD -- Pitfall 3), scoped to exactly the target path (Pitfall 2), kata `TypeScript/` root-relative prefix + armCwd = <worktree>/TypeScript (Pitfall 4), finally-style worktree/branch teardown (Pitfall 6); dry-run builds only the loose ROOT (repo stays clean). (c) D-07 token/cost/tool meta from the stream-json result event (usage/total_cost_usd/modelUsage/num_turns + tool_use-by-name histogram), added to meta.json keeping every existing field. New selfcheck-code-review.mjs gates all three cruxes offline zero-spend (composition; synthetic build/teardown+scope for BOTH nx T1 + kata G1; transcript parse) -- exits 0, borrowed repos left pristine. Module-main guard + exports so the selfcheck can import buildSyntheticBase/extractResult/git. No metered run (D-12 gate lives in 14-04). Commits b02a71e, 47ad17e, 629c25c.
- [Phase 14]: Phase 14 (14-02): authored the three report-framed cr-* lz-refactor queries (D-08) -- one framing sentence each ("Review `<path>`. The tests are green. Surface the code smells you see and the named refactorings you would recommend for each. Do not edit anything."), byte-identical across all 3 targets except the path, read-only, naming no expected smell/refactoring/pattern (non-leading). Point at the EXACT single files code_review reviews as whole-file diffs: nx T1 `enforce-module-boundaries.ts` (cr-emb), nx T3/T4 `runtime-lint-utils.ts` (cr-rlu, both smells graded), kata G1 `app/gilded-rose.ts` (cr-gr). Bodies stay framing-only; the invoke_skill arm prepends `/lz-tdd:lz-refactor` at composePrompt time. Wired matching `suite.json.prompts` entries in both suites. Task 2 subagent review: >= 2 reviewers, >= 1 unbiased from-scratch, BOTH PASS, ZERO leading-language / read-only defects -> NO prompt edits (mitigates T-14-06). Two non-blocking notes forwarded to 14-05: (1) code_review whole-file scope parity already guaranteed by D-02's synthetic whole-file-diff base (14-01); (2) 14-RESULTS.md should state both arms were asked for named fixes so vocabulary-breadth reads as the intended D-04 finding. No metered run (D-12 gate lives in 14-04). Commit c0cf03d.
- [Phase 14]: Phase 14 (14-03): built the zero-spend mechanical grading scaffolding. tabulate-mechanical.mjs walks the two phase-14 recommend trees, reads each meta.json + sibling answer.md, and emits per (cell, arm): token/cost (total_cost_usd + per-model model_usage headline that rolls up sub-agents; input/output_tokens main-context-only), merged tool_calls histogram + spelling-agnostic sub-agent spawn count (name set {task,agent}, ~2 code_review / 0 lz-refactor), distinct-named-refactoring lift via the reused word-bounded nameRe over FOWLER+KERIEVSKY (longest-match shadow-suppressed), and Pass@k/Pass^k on lift>0 (comb/passAtK/passHatK). nameRe + name arrays copied verbatim from grade-run.mjs, stats copied verbatim from run-e2e.mjs (neither importable: grade-run runs main() on import, run-e2e does not export the stats). Consumes the EXACT D-07 fields 14-01's extractResult emits; fail-closed (exit 1) on a garbled/keyless meta. --selfcheck asserts token totals, opus model-row cost, spawn count 2, lift 2, Pass@k against fixtures/{meta.sample.json,answer.sample.md} and exits 0 (one of the two 14-04 D-12 zero-spend gates). summary.template.json fixes the 7 D-04 dimensions (lift/token_usage/tool_usage MECHANICAL; output_quality/book_authenticity/over_under_engineering/idiom_pattern GRADED) x 2 arms (lz-refactor=invoke_skill, code_review) rollup with null passk placeholders + the ~139-vs-12 vocab-breadth headline on idiom_pattern + the D-02 whole-file-diff and D-03 Spec-skip caveats; GRADED blocks fill in 14-05 (DST-04). mechanical.json is a 14-05 output, NOT committed here. No metered run. Commits 12222cd, 2da90bf.
- [Phase 15]: Phase 15 (15-01): lz-red skill scaffold shipped -- dual-mode-by-omission SKILL.md router (name+description only) + 10 progressive-disclosure reference stubs + one testing-stance navigation subdir (index + 3 leaves); claude plugin validate . exit 0, no manifest edit (skills auto-discovered).
- [Phase 15]: Phase 15: SKILL.md kept lean at 80 lines (near lz-tpp 81; coach procedure is a labeled Phase-18 placeholder, not padded); v1 three-way-guarded description shipped verbatim (folded 1091 chars, positive RED trigger first + reciprocal lz-tpp/lz-refactor exclusions in the tail); empirical trigger tuning deferred to Phase 20 (D-08).
- [Phase 15]: Phase 15: scope fences held -- plugin.json stays 0.0.2 (D-09), marketplace.json + lz-tpp untouched, no eval workspace or .oracle content (D-03); the 10 reference stubs carry thin content contracts only (each with a Populated-in-Phase marker), filled in Phases 16-18.
- [Phase 16]: Phase 16 (16-01, Wave 0/1 instrument): stood up the dev-only lz-red-workspace instrument-first (D-11) -- copied the lz-refactor-workspace extractor recipe repointed at the flat lz-red references walk (extract-samples RED-SAMPLES vacuous GREEN on 0 fences today, D-10); authored check-red-references.mjs as the RED->GREEN content signal, asserted RED against the three Phase-15 stubs (exit 1 by design: 6 content checks FAIL -- 3x missing tsc-strict fence + 3x scaffold marker present; 3/3 refs present; Phase-17 ASRT + Phase-18 LAW/SEAM deferral guards PASS, D-04); extended check-hygiene.mjs additively to scan the lz-red tree on ASCII + work-email + no-verbatim (GREEN 198/191 files; allowlist/EMAIL_RE/QUOTE_THRESHOLD/scan-floor byte-unchanged, D-12). Dev deps typescript@6.0.3 + vitest@4.1.10 exact-pinned; blocking-human legitimacy checkpoint APPROVED (authorizes the 16-02 npm install); NO build dep in the shipped plugins/lz-tdd tree; claude plugin validate . exit 0. SEL-01/SEL-02/STR-01/STR-02/NAME-01 remain OPEN (close in 16-02 when the RED baseline turns GREEN). Commits 5b816d9, 5a67567.
- [Phase 17]: Phase 17 (17-01, Wave 0/1 instrument): extended check-red-references.mjs in place (D-13, no sibling) from 3 to 10 FILES entries -- flipped the assertions slice (kept 5 STR tokens, added 5 ASRT tokens + 3 stance-leaf filename tokens, swapped the Phase-17 deferral for a Phase-18 F.I.R.S.T.-baseline deferral), added the six Phase-17 slices + the co-edited principle-backing entry, made the ts-fence assertion per-file via a requireFence flag, added the seams cross-link guard (refactoring-without-tests.md) + vitest cross-ref guards (anti-patterns.md, message-matrix.md) + Phase-18 co-edit deferral guards (D-15). RED baseline asserted across all three gates: content gate exit 1 by design (29 FAILs on unfilled stubs; three-laws + naming stay all-PASS, STR tokens intact), tsc extractor exit 0 (GREEN-on-empty over the 3 Phase-16 fences), check-hygiene exit 0. No shipped plugins/lz-tdd file touched; no dependency added. ASRT-01/02/03, RTR-01/03, VIT-01/02, ANTI-01/02 remain OPEN (close GREEN when Waves 2-3 turn the gate GREEN). Commit 10f8314.
- [Phase 17]: Phase 17 (17-02, Wave 2): filled the assertions slice of test-structure-and-assertions.md -- the four pillars (Khorikov, no-oracle) with resistance-to-refactoring named the load-bearing pillar (assert observable behavior, not implementation), F.I.R.S.T. as the test-quality baseline (Clean Code Ch.9, owned; authored own-words BLIND, oracle-reviewer gate deferred to 17-06), and the output/state/communication selection rule linking the three stance leaves (functional-core.md / message-matrix.md / seams-and-legacy.md, the ASRT-02 spine). Populated principle-backing.md as a Recommendation|Source|Access-tier map across all RED docs with the canonical owned/no-oracle tier strings + a Phase-18 marker for the Three-Laws/seam rows. STR slice + Phase-18 F.I.R.S.T.-baseline marker intact; typecheck (4 fences) + hygiene GREEN; ASRT-01/02 closed. Commits 132dae0, a66b94f.
- [Phase 17]: Phase 17 (17-03, Wave 2): authored the testing-stance navigation index + 2 no-oracle stance leaves -- nav-only README route table (3 detection-signal -> leaf rows, recognize-by + links only, mirrors smells.md), Bernhardt functional-core (Signal / output-based Assert / no-doubles Mock, scoped to value-in-value-out per Pitfall 3, one tsc-strict fence), Feathers seams-and-legacy (seam / characterization pins CURRENT behavior / sequencing, cross-linked to lz-refactor refactoring-without-tests.md NOT copied). Both leaves authored BLIND no-oracle (no .oracle/ read; no-verbatim scan the only DST-04 backstop). RTR-01 left Pending -- needs all 3 leaves and the owned Metz message-matrix.md leaf is Plan 17-04; marking it now would be a false-positive. ASRT-02 (already Complete) reinforced by the 2 per-leaf assert rules. SKILL.md untouched. typecheck (5 fences) + hygiene GREEN; check-red-references GREEN for all 3 files, overall still RED by design on sibling stubs. Commits 60ddee7, e7f79d7, abf407b.
- [Phase ?]: Phase 17 (17-04, Wave 2): authored OWNED Metz message-matrix.md (query/command 6-cell origin x type matrix; outgoing command = the ONE warranted double / expect-to-send; incoming query -> assert return, incoming command -> assert public side effect, outgoing query + self-messages -> do not test; over-mocking firewall) own-words BLIND (no .oracle/ read; orchestrator oracle-reviewer gate in 17-06) + no-oracle vitest-typescript-mechanics.md (Vitest 4.x -> RED: it.todo / test.each / vi.* restraint / watch / fail-for-the-right-reason MECHANIC; cross-linked anti-patterns.md + message-matrix.md; brief ADV-01/ADV-02 forward-pointers, NO fast-check dep; Phase-18 LAW-02 marker intact). Both fences tsc --strict clean (7 modules). RTR-01 CLOSED (3 stance leaves + README authored); ASRT-03 + VIT-01 closed; VIT-02 left Pending (SKILL.md clause is Phase 18 per D-10 -- avoid false-positive); ASRT-02 reinforced. typecheck + hygiene GREEN; both file rows PASS, overall RED by design on anti-patterns.md (17-05). Commits 36c9d1d, 3c924ee.
- [Phase 17]: Phase 17 (17-06, finalize gate): full deterministic battery GREEN on the merged tree -- content gate 10/10 references (82 checks PASS), extract-samples 7 modules tsc --strict clean, check-hygiene 198/191 files clean, and claude plugin validate . exit 0. All four Phase-18 co-edit deferral markers intact (D-15, co-edit boundary held). oracle-reviewer (3 owned surfaces: F.I.R.S.T./Metz matrix/Cooper) + skill-reviewer (>= 1 unbiased) DEFERRED to the orchestrator (executor has no Agent/Task tool), NOT skipped/self-certified; requirement closure (ASRT/RTR/VIT/ANTI) awaits those gates + gsd-verifier.
- [Phase ?]: Phase 17.1 (17.1-01): blind provisional owned-source tier upgrade of the Beck RED selection/structure surfaces. Locked-eligible: running test list, one small step, and the starter case -> Canon TDD; triangulation -> First One, Then Many. Provisional (D-03/D-04): assert-first + evident test data -> Canon TDD, expected to revert to no-oracle at the orchestrator oracle-reviewer gate (primary source is a summary-only book). No owned Source cell cites the book; recommendation CONTENT unchanged; four provenance surfaces reconciled; full battery GREEN. Pending: orchestrator-driven oracle-reviewer gate + finalize revert/reconcile of provisional rows. SEL-01/SEL-02/STR-02/DST-03/DST-04 stay Complete (tier upgrade only).
- [Phase 18]: Phase 18 (18-02, Wave 2 owned Three-Laws leaf): filled the ONE owned surface Phase 18 introduces -- the Three Laws of TDD spine + classify-first framing in three-laws-and-test-selection.md, authored BLIND clean-room (D-12; no .oracle/ read). Law 1 gates entry, Law 2 sizes the test (a not-yet-defined / non-compiling symbol counts as the failure), both tagged `(Robert C. Martin, owned; oracle-verified)` matching the existing Take-one-small-step row; Law 3 = the lz-tpp handoff tagged lz-red orchestration (no-oracle reframe, D-03). Added the classify-first red/green/refactor framing consistent with the SKILL.md "RED vs the green step" section (no SEL restatement). Added LAW-01 (Three Laws spine) + LAW-02 (fail for the right reason) owned rows and SEAM-01 (classify-first/forward handoff) + SEAM-02 (reverse lz-tpp->lz-red pointer) no-oracle rows to principle-backing.md in the exact three-column pipe shape with the canonical tier strings. Removed every /Phase 18/i deferral marker from both files; SEL slice + Phase-16/17 rows byte-stable (D-14). check-red-references.mjs: both files' topics + absent guards PASS + D-05 honesty gate PASS (overall still RED by design -- SKILL.md / test-structure / vitest / lz-tpp guards close in later waves); typecheck 7 modules + hygiene 198/191 GREEN. Owned surface QUEUED for the orchestrator oracle-reviewer gate at 18-06 (tier gate-decided per D-05; NOT run here). LAW-01/LAW-02/SEAM-01/SEAM-02 backing landed; requirement closure awaits the 18-06 gate + gsd-verifier. Commits cb14638, e5091c6.
- [Phase 18]: Phase 18 (18-01, Wave 1 instrument): extended check-red-references.mjs + extract-samples.mjs in place (D-13) to the Phase-18 coach-procedure/SEAM-02 surface. NET-NEW absent no-stale-marker guard (D-14 inverse of deferral; needle /Phase 18/i, since LAW-0/SEAM-0 legitimately remain as LAW-01/SEAM-01 refs in filled content) + four flipped deferral guards (three-laws, test-structure, vitest, principle-backing), every Phase-16/17 topic kept as the regression floor. SKILL.md coverage via a per-entry dir base override (7 coach topics + requireNonIgnoreFence closing the TS_FENCE_RE ts-ignore gap + absent guard); a post-loop SEAM-02 block reading the shipped lz-tpp/SKILL.md for BOTH reverse pointers; the extractor walk prepends the lz-red SKILL.md fence. Phase-18 RED baseline asserted (content gate exit 1, 9 FAILs by design; tsc extractor 7 modules, hygiene 198/191, D-05 selftest 3/3, claude plugin validate all GREEN). No shipped plugins/lz-tdd file touched; provenance-honesty.mjs + selftest byte-intact. LAW-01/LAW-02/RTR-02/SEAM-01/SEAM-02/VIT-02 remain OPEN (close when later waves turn the gate GREEN). Commits dee8f2b, 23ba7aa, 8c3c039.
- [Phase 18]: Phase 18 (18-05, Wave 3 lz-red coach procedure): replaced the Phase-18 placeholder in lz-red/SKILL.md with the real INLINE 6-step coach decision procedure (D-01/D-02) on the Three Laws spine -- (1) classify RED/GREEN/REFACTOR against the lz-tpp + lz-refactor seams (D-03/SEAM-01, reuses the existing RED-vs-green-step section); (2) Law 1 gates entry / Law 2 sizes the test / Law 3 is step 6 (D-04/LAW-01, links three-laws-and-test-selection.md); (3) detect the house test idiom -> route the stance via testing-stance/README.md, state the route, honor a natural-language override with no CLI flag (D-06/D-07/RTR-02); (4) structure + assert observable behavior (links test-structure-and-assertions.md); (5) fail-for-the-right-reason -- AssertionError, F.I.R.S.T. baseline, coach questions not runs the suite (D-08/LAW-02, links vitest-typescript-mechanics.md); (6) forward lz-tpp handoff (Law 3/SEAM-01). Plus the closing coach-by-default QUESTION-vs-COMMAND paragraph (D-14) and ONE VIT-02 tsc-strict Vitest worked example (D-11) -- an applyDiscount compiling stub that returns the untouched total, so the assertion fails at runtime with an AssertionError (not a missing symbol, not a ts-ignore fence); extracts as SKILL-1.ts. Every step links file-level to the leaves without restating them; all three Phase-18 deferral markers removed; SKILL.md 81 -> 147 lines (under ~200 target). Overall check-red-references FLIPPED GREEN (11/11 surfaces, exit 0); typecheck 8 modules tsc --strict clean (SKILL-1.ts compiled); check-hygiene 198/191 GREEN; claude plugin validate . exit 0; D-05 honesty gate holds. LAW-01/LAW-02/RTR-02/SEAM-01/VIT-02 backing landed; requirement closure awaits the 18-06 orchestrator skill-review + gsd-verifier. Commits 25c4c5c, 7f0e914.
- [Phase 18]: Phase 18 (18-04, Wave 2 SEAM-02): closed the carried reverse-pointer tech-debt in the SHIPPED lz-tpp/SKILL.md -- added ONE additive "The green step vs the red step (lz-red) and the refactor step (lz-refactor)" section (heading + one short paragraph, +10 lines) after "## Transformations vs refactorings" (D-09, both pointers in ONE edit). Authored BLIND own-words from the green vantage, pointer-only: names lz-red (choosing/writing the next failing test) and lz-refactor (restructuring passing code) and tells the coach to classify first, WITHOUT restating either sibling's procedure; lz-red + lz-refactor NOT edited; every pre-existing lz-tpp section byte-stable. check-red-references SEAM-02 block flipped FAIL->PASS (both /lz-red/ and /lz-refactor/ present); overall gate still RED by design (closes when 18-05 authors the lz-red coach procedure). check-hygiene GREEN (198/191; lz-tpp is in the ASCII + work-email wideTargets but EXCLUDED from no-verbatim per D-12); claude plugin validate . exit 0. The D-10 >= 1-unbiased orchestrator review is QUEUED for 18-06 (executor has no Agent/Task tool); /reload-plugins is a Phase-19 human ship action. SEAM-02 backing landed; requirement closure awaits the 18-06 gate + gsd-verifier. Commit 51f76c2.
- [Phase 20]: Phase 20 (20-01): vendored the native-fixed skill-creator-eval rig verbatim into lz-red-workspace (6 files byte-identical, merge-judge --selfcheck GREEN); light-edited both canary-gated runners to lz-red with the CANARY re-derived from a real positive (how should i structure this unit test); adapted check-evals.mjs to the three-way boundary (>=2 lz-tpp green-step AND >=2 lz-refactor refactor-step negatives + reciprocal-red.json all-false byte-consistent + email allowlist-inversion); authored trigger-eval.json (12+12), reciprocal-red.json, d07-chunks/negatives.json -> check-evals GREEN; added 3 lz-red gitignore lines (Pitfall 8). Build-only, no metered run (D-11). EVL-01 stays OPEN -- recall/specificity closes post gated run (20-03), per the 11-02 precedent.
- [Phase ?]: Phase 20 (20-02): rewrote grade-run.mjs into the D-05-RUBRIC per-dimension RED hybrid grader -- kept the skill-agnostic skeleton byte-verbatim (verified vs the lz-refactor analog by diff), replaced the refactoring name+layer model with RED phrase-set matchers routed through the borrowed negation-aware occursAffirmed (renamed nameRe->phraseRe), and locked the LLM judge to exactly two dimensions (right-next-test, behavior-not-implementation; selfcheck enforces <=2 per scenario). Authored evals/evals.json with 10 leaf-grounded RED scenarios (ids 0-9, all four assertion stances + the required classify-first boundary, coach-behavior split QUESTION+COMMAND), count-aligned 1:1 with RUBRICS so grade-run --selfcheck flips GREEN. Build-only, no metered run (D-11); EVL-02 stays OPEN -- behavior measurement closes after the gated run (20-03), mirroring 20-01.
- [Phase 20]: Phase 20 (20-03): finalized the eval build/run boundary -- scaffolded EVAL-RESULTS.md (three-measurement structure: EVL-01 forward recall/specificity, EVL-01 reciprocal RED spot-check vs lz-tpp + lz-refactor, EVL-02 with_skill-vs-baseline; Pass@k AND Pass^k tables k=1,3,5,total per eval and overall; run-config + saturation caveats; reserved >=1 unbiased-reviewer slot; ALL numbers blank), proved the full deterministic battery GREEN on the merged tree (check-evals + grade-run --selfcheck + merge-judge --selfcheck + check-red-references + extract-samples all exit 0), and presented the exact ready-to-run gated commands (EVL-01 forward canary-runners OR direct run_eval; EVL-01 reciprocal direct run_eval TWICE vs each sibling with the canary-not-used caveat; EVL-02 orchestrator fan-out then LLM judge then merge/verify/aggregate then >=1 unbiased reviewer) then HALTED. Nothing metered ran (D-11 HARD GATE). EVL-01/EVL-02 stay OPEN until the user-approved run + orchestrator gates.
- [Phase 21]: Phase 21 (21-01): parameterized run-e2e.mjs tracked-skill set off SUITE.trackSkills (default lz-refactor+lz-tpp preserves the nx/gilded-rose suites byte-identically; RED suites track lz-red+lz-tpp). extractResult now emits a generic used_skills hit map while retaining usedRefactor/refactorHits/usedTpp/tpp_hits back-compat scalars (0 when a name is untracked); selfcheck-code-review 3/3 cruxes GREEN, no lz-refactor regression.
- [Phase 21]: Phase 21 (21-01): authored the e2e-red-gilded-rose Conjured RED apply suite -- genuinely_red (existing-compiling-API + missing behavior), contamination HIGH (a correctness smoke anchor, NOT a discriminator), differential-tsc strict_scope_note (Item ctor untyped), non-leading byte-identical prompt naming app/gilded-rose.ts. The discriminating 2nd/3rd target is left steer-at-gate via a 7-point checklist in targets.json (D-01), not hard-locked.
- [Phase 21]: Phase 21 (21-01): EVL-03 formalized in REQUIREMENTS.md as Pending (build complete; empirical run gated) with EVL-03.1..EVL-03.7 BUILD/RUN sub-criteria mapping the 5 Phase-21 ROADMAP success criteria; coverage 27 -> 28. NOT marked Complete -- mirrors the EVL-01/EVL-02 build-then-halt closure (D-14); the metered run is gated to 21-04.
- [Phase ?]: Phase 21 (21-02): grade-red.mjs is the mechanical D-06 RED correctness gate -- differential tsc (NEW errors only, so the kata's untyped Item source does not sink the verdict) + the TARGET's own runner (read from suite/targets, not the workspace) + a 7-class classify() passing ONLY genuinely_red; drove_to_green is split from false_green by inspecting the diff for a production-file change (Pitfall 9); fails closed on empty/missing diff, garbled meta, or unparseable runner JSON.
- [Phase ?]: Phase 21 (21-02): the vitest 4.1.10 --reporter=json shapes were empirically PINNED against six fixtures (RESEARCH A1) -- collection_error and no_tests share an identical JSON shape (numTotalTests 0, testResults[0].status failed, empty assertionResults), disambiguated ONLY on testResults[0].message (collect = load-time throw, notest = 'No test found in suite'); wrong_reason is a runtime TypeError in failureMessages, not an AssertionError.
- [Phase ?]: Phase 21 (21-02): EVL-03 NOT marked Complete -- mirrors 21-01 build-then-halt (D-14); 21-02 closes the EVL-03.3 BUILD sub-criterion (the D-06 gate, offline-provable) with grade-red --selfcheck exit 0 proving all 7 classes zero-spend; empirical run gated to 21-04; NO dependency added to plugins/lz-tdd.
- [Phase ?]: Phase 21 (21-04): closed the applied-RED BUILD -- the full offline battery is GREEN (grade-red/tabulate-mechanical-red/merge-judge --selfcheck + selfcheck-red + check-red-references + extract-samples + check-evals + claude plugin validate . all exit 0, zero spend), the kata git root is pristine, and plugins/lz-tdd is untouched. Wrote RUN-GATE.md (the gated 3-arm metered-run presentation) and HALTED at the Task-3 blocking-human run gate; NO metered claude -p ran (D-12 / eval-run-approval-gate).
- [Phase ?]: Phase 21 (21-04): EVL-03 stays Pending (build complete; empirical run gated) -- requirements mark-complete deliberately skipped (mirrors 21-01/21-02/21-03); the metered 3-arm apply run + judge/oracle-reviewer/unbiased-reviewer gates close the RUN sub-criteria in a separate, freshly-approved orchestrator-driven step per RUN-GATE.md.
- [Phase ?]: Phase 21 (21-04): RUN-GATE.md flags a REQUIRED runner-JSON shape-drift canary before the full spend -- grade-red --selfcheck pins vitest@4.1.10 while the metered gate shells into the kata's vitest@^0.28.5 / jest@^29.4.3; run one real grade-red --run against a captured kata run (or add a jest devDependency for jest --json offline) first. Mitigated by grade-red's fail-closed contract, so not a BUILD blocker.

### Pending Todos

- 2026-11-24, closed by plan 23-07 (the todo now sits in `.planning/todos/completed/`
  as `2026-11-24-lz-refactor-reachability-fowler-sources-gof-line.md`): link the seven unreachable lz-refactor
  leaves, add a Fowler Sources section, fix the stale GoF line in PROJECT.md (field-triage C8, C9, E1).
- 2026-11-28: before milestone tddux@0.1.0 completes, bring tools/evals (and any other code the milestone
  mutates) to a 100% mutation score, measured by the `Evals mutation` CI workflow, never by local heavy runs.
  Lars, verbatim: "1: The end result of milestone must have a 100% mutation test score. Heavy mutation test runs
  should be delegated to CI." First score 77.40 (CI run 46141636201 on 0533f88: 629 Survived, 177 NoCoverage).
  stryker.config.ts sets `thresholds.break: null`, so a green CI run does not prove the score: read it from the
  reports, and set `break: 100` once it reaches 100 (22.1-VALIDATION.md).
  Scope widened 2026-12-08 (Phase 23.2): the rule reaches every mutation config the milestone adds, all on the
  published `@muirjs/*` packages: `tools/evals/stryker.config.ts`, the test-code config
  `tools/evals/stryker.test-code.config.ts` (plan 23.2-03), and the production and test-code configs of the five
  node:test-covered workspace scripts, `stryker.config.ts` and `stryker.test-code.config.ts` in
  `.claude/skills/tddux-red-workspace/` and `.claude/skills/tddux-refactor-workspace/` (plan 23.2-13; first scores
  in 23.2-13-SUMMARY.md). Claude's defaults, open for Lars and not his rulings (23.2-RULINGS.md,
  2026-12-07T23:29Z): the about 60 grandfathered `.mjs` checkers with their own self-tests stay OUT of mutation
  scope until a later milestone ports their tests to node:test; the 599 disable comments whose reason is that a
  test runs the code "as a process" are lifted file by file in the milestone's mutation-100 step (the 381 whose
  code starts a real external process stay); the experimental `MuirProteusJsAssignmentStatement` mutator stays
  off; `break: 100` is set in each config once its score reaches 100.
- 2026-12-08: repository transfer hand-off, run right after the milestone PR merges to `main` (the merge waits for
  Lars's yes). Lars, 2026-12-07, verbatim: "I pre-approve the repo transfer". Order and checks:
  1. `gh api -X POST repos/LayZeeDK/lz-engineering-claude-plugins/transfer -f new_owner=tddux -f new_name=tddux`
  2. `gh api repos/tddux/tddux --jq .full_name` prints `tddux/tddux`.
  3. `gh api repos/tddux/tddux/tags --jq ".[].name"` lists `lz-tdd@0.0.1` and `lz-tdd@0.0.2` (the published tags
     keep their names).
  4. `gh api repos/tddux/tddux/actions/permissions` shows Actions enabled for the moved repository.
  5. `git remote set-url origin https://github.com/tddux/tddux.git`, then `git fetch origin` succeeds.
  6. Live migration check (23.2-VERIFICATION.md, post-merge follow-up): in a logged-in session with an old install,
     run README "Moving an existing install", type `/tddux:` and invoke one skill; expect one enabled `tddux@tddux`
     install listing the four `/tddux:tddux-*` commands and no copy under the old marketplace name.
  Fallback for a step the gh CLI and the REST or GraphQL API cannot do: Lars, 2026-12-07, verbatim: "Executors may
  use my GitHub-authenticated Chrome browser via /playwright-cli for actions not available via gh CLI or GitHub
  REST/GraphQL API". The local folder name and the milestone branch `gsd/lz-tdd-0.0.3-lz-red` keep their names.
- 2026-12-08: user-scope rename after the transfer (none of it is in this repository, and nothing below has been
  changed yet). Lars, 2026-12-08, verbatim "1-2: OK" to Claude's two questions: (1) make each rename change, reviewed
  and committed in ~/.claude, right after the transfer without asking change by change; (2) keep the transfer after
  the PR #3 merge. Lars, 2026-12-08, verbatim: "Once the repo is transferred and the
  rename is done, our user-scope install of the lz-tdd plugin as well as user-scope instructions are references must
  also be *renamed*". Read-only survey 2026-12-08 (`rg -l -i` for the old plugin, skill, marketplace and
  `LZ_EVAL_` names plus `lz-node-test`, over `~/.claude` without transcripts, `plugins/cache` and `node_modules`,
  then the git-ignored plugin registry by name); `path:lines (names)`:
  - Plugin install and marketplace: `~/.claude/settings.json:912` (`enabledPlugins` key for the old plugin at the
    old marketplace); `~/.claude/settings.json:1041,1044,1045` (`extraKnownMarketplaces` entry: old marketplace
    name, old repository, ref on the milestone branch); `~/.claude/plugins/installed_plugins.json:436,439` (install
    record and its cache path); `~/.claude/plugins/known_marketplaces.json:186,189,190,192` (marketplace record,
    repository, ref, install folder); the folders `~/.claude/plugins/cache/lz-engineering-claude-plugins/` and
    `~/.claude/plugins/marketplaces/lz-engineering-claude-plugins/`. The `renames` entry and a re-add of
    `tddux/tddux` cover these (plan 23.2-09 writes the migration steps into the README); the registry files follow the CLI, not hand edits.
  - This repository's main checkout, git-ignored: `.claude/settings.local.json:23` (the key that disables the old
    plugin here; it needs the new plugin key).
  - Skills and hook contexts naming the old plugin or skills: `~/.claude/skills/lars-mode/SKILL.md:22,145,147,148`;
    `~/.claude/skills/lars-mode/references/test-first.md:1,11,21,22,24,27,39,41,42,44,57,58,59,65,66,71,93,195,202,208,219,220,221`;
    `~/.claude/skills/lars-mode-hooks/context/session-start.md:4,16,18,26`;
    `~/.claude/skills/lars-mode-hooks/context/subagent-start.md:4,14,23`;
    `~/.claude/skills/lars-mode-hooks/context/pre-compact.md:3,4`; `~/.claude/skills/lars-type-safety/references/seams.md:132`;
    `~/.claude/skills/lars-shared-machine/SKILL.md:120` (old repository name in a dated example; its other hits,
    15,164,253,284,299,300,301, name the external runner repository). The survey found no old `LZ_` lock variable in
    `lars-shared-machine` or `~/.claude/references/shared-machine/`; the old `LZ_EVAL_*` names (including the lock
    pair) appear only in another project's memory, listed below.
  - Skills naming only the old runner repository `lz-node-test` (stale since the switch to `@muirjs/*`, not part of
    the identity): `~/.claude/skills/lars-mutation-testing/SKILL.md:153,185,191,194,199,204`;
    `~/.claude/skills/lars-mutation-testing/references/setup.md:107,120,121`;
    `~/.claude/skills/lars-eslint-audit/SKILL.md:149,162`; `~/.claude/skills/lars-eslint-audit/references/known-conflicts.md:22,24`;
    `~/.claude/skills/lars-principle-prove-the-type/SKILL.md:49,50`; `~/.claude/skills/lars-type-safety/references/enforcement.md:186,217`;
    `~/.claude/skills/lars-type-safety/references/narrowing.md:262,330,332`; `~/.claude/skills/lars-type-safety/references/test-doubles.md:247`.
  - This project's auto-memory (`~/.claude/projects/D--projects-github-LayZeeDK-lz-engineering-claude-plugins/memory/`):
    `MEMORY.md:5,7,8,9,11,24,25,27,29,30`; `stryker-node-test-runner-pinned.md:3,12,13,16,20,22,24` (the pinned
    old runner, stale since the `@muirjs/*` switch); `mutation-100-at-milestone-end-ci.md:15` (old runner only);
    `lz-tdd-marketplace-plugin-disabled-here.md:2,3,11,12,13,15,21,22`; `user-scope-lz-tdd-rules-ab.md:2,3,11,13,15,16`;
    `lz-red-evl02-substance-vs-vocabulary.md:2,3,11,13,17,22,45,52`; `lz-red-evl03-authenticity-axis-null-closed.md:2,3,21,22,39`;
    `lz-refactor-output-warrant-axis-exhausted.md:2,3,10,12,20,22,24,26,30,34,36,38`;
    `lz-refactor-precheck-catalog-red-preexisting.md:2,10` (cited by name in `.planning/codebase/CONCERNS.md`);
    `lz-skill-eval-design-apply-based-multidim.md:3,11,12,13,23,26,30,40,42,51,61,63`;
    `lz-tdd-markdown-tags-as-code-spans.md:2,3,17`; `lz-tdd-toc-threshold-300.md:2,3,15,23`;
    `archived-06-security-workdomain-needle-unremediated.md:11,13,15`; `eval-model-pin-current-default.md:13,14,25`;
    `eval-run-approval-gate.md:21`; `eval02-subagent-orchestration-mechanic.md:40,43,52,63`;
    `gitbash-msys-slash-pattern-pathconv.md:10,12`; `gof-catalog-leaf-structure.md:3,10`; `gsd-decision-coverage-gate.md:21`;
    `gsd-executor-cannot-spawn-subagents.md:16`; `gsd-ingest-narrative-hand-author-context.md:19`;
    `gsd-learnings-copy-newest-phase-file.md:17,25`; `gsd-migrator-wide-coexist-concurrent-false-positive.md:31`;
    `gsd-phase-complete-writes-emdash-not-dryrun.md:13,37`; `gsd-ui-gate-false-positive-skill-authoring.md:10`;
    `one-level-deep-claim-origin.md:21`; `orphaned-bg-eval-check-scope-before-parallel.md:12`;
    `pattern-leaf-intent-near-verbatim-dst04.md:3,10`; `repo-evals-use-slim-claude-p.md:17,26,27,28`;
    `skill-creator-eval-windows-native-fix.md:36,44,60,61`; `skill-description-char-cap.md:15`. The memory
    folder's own name follows the local folder name, which stays.
  - Other projects' auto-memory under `~/.claude/projects/` (their sessions own them; usage ledgers and notes that
    name the old plugin or skills): `D--projects-github-LayZeeDK-lz-gardener/memory/` `MEMORY.md:2,28,30`,
    `eval-round-settings.md:14,15,17,18,19` (old `LZ_EVAL_*` names), `lz-tdd-ledger.md:2,3,11,12,13,14,16,18,22,25`,
    `no-changes-to-other-repos.md:11,15`; `D--projects-github-LayZeeDK-lz-node-test/memory/` `MEMORY.md:11,15`,
    `lz-tdd-ledger.md:2,3,11,12,15`, `plan-skills-then-lars-review.md:3,12,16,19,20,24`;
    `D--projects-sandbox-stryker-playwright-runner/memory/` `MEMORY.md:10,18`, `lz-tdd-ledger.md:2,3,11,13,15`,
    `plan-skills-then-lars-review.md:3,11,13,15`, `reread-test-first-before-briefing.md:17,19,21,23`;
    `D--projects-github-LayZeeDK-Premium-lz-oop/memory/gate-every-run-on-timing-slots.md:15,17`;
    `D--projects-github-nrwl-nx/memory/` `MEMORY.md:2,5` and 12 notes that each name the old refactor skill at
    lines 3 and/or 10 (`eslint-generator-specs-preexisting-failures.md`, `eslint-lint-project-spec-preexisting-failures.md`,
    `eslint-package-preexisting-test-failures.md`, `eslint-plugin-dependency-checks-pnpm-catalog-failures.md`,
    `eslint-plugin-pnpm-catalog-test-failure.md`, `js-buildable-npmconfig-modulefmt-preexisting-failures.md`,
    `js-typescript-util-spec-preexisting-failures.md`, `module-federation-preexisting-failures.md`,
    `module-federation-preexisting-tsc-error.md`, `vite-configuration-spec-preexisting-failures.md`,
    `vite-migrate-to-vitest-4-preexisting-failures.md`, `vite-plugin-setuppaths-spec-preexisting-failures.md`).
    Fifteen more notes in the lz-gardener, lz-node-test, lz-oop, thermos-claude-plugin and
    stryker-playwright-runner memories name only the old runner repository; the full file:line list is in
    23.2-10-SUMMARY.md.
  - Dated research records (history; rename only on Lars's word): `~/.claude/research/skill-doctor-2026-11-14.txt:329,330,331`;
    `~/.claude/research/skills-and-agents/notes/mined-history/slice-F.md:5,9,13,37,49,61,97,125,133,137,143,145`;
    `~/.claude/research/skills-and-agents/notes/mined-history/slice-J.md:3`.

Package-link gate follow-ups from quick 261107-jfm, triaged 2026-11-07. Lars, verbatim: "1-2: Approve recommendations."
(fix the three silent-pass items in one quick task, decline the inline-code one, and record all four here). The
three fixes landed in quick 261107-kd7 (merge 71289b3); review rounds found and closed further silent passes (fence
matching, unparsed link shapes, unterminated fences). Nothing from this table remains open.

| Item | Failure | In tree today | Price | Disposition |
|------|---------|---------------|-------|-------------|
| Shipped-tree walk reads the disk: symlinked Markdown skipped, untracked Markdown checked | silent pass | none (measured) | small: walk the git-tracked set | done (261107-kd7) |
| `README.md/` and `x/..` with untracked `x` pass lexically | silent pass | none (measured) | small: one change + 2 selftest cases | done (261107-kd7) |
| Unextracted link forms (angle-bracket destinations, reference-style, single-quoted titles, HTML `href`/`src`) | silent pass | none (measured) | small for a fail-on-unsupported-form check; medium for a CommonMark parser | loud check done (261107-kd7); parser deferred until such a link is wanted |
| Links inside inline code are extracted and checked | loud false fail | none | small | declined: fails loudly, cannot ship a broken link |

### Blockers/Concerns

None open. lz-tdd@0.0.1 shipped with all prior concerns resolved:

- RESOLVED (2026-07-02): repo renamed to plural `lz-engineering-claude-plugins`, GitHub repo created, `origin` wired, `main` in sync; `claude plugin marketplace add LayZeeDK/lz-engineering-claude-plugins` clones + validates the marketplace and resolves `./plugins/lz-tdd` (closed D-13's ship-time deferral).
- RESOLVED (2026-07-03): triggering accuracy (SKILL-05 / EVAL-01) validated empirically via the native eval harness -- 100% recall / 100% specificity on the shipped description.

### Quick Tasks Completed

> Table opens at 260729-x0i. The 26 earlier quick tasks under `.planning/quick/` were never tabulated
> here and are NOT backfilled -- each carries its own SUMMARY.md in its own directory, which is what the
> milestone-close scanner reads. This note exists so a one-row table is not misread as a complete record.

| # | Description | Date | Commit | Status | Directory |
|---|-------------|------|--------|--------|-----------|
| 260729-x0i | Fix the archive-header and instrument honesty defects, roadmap two by-design gaps | 2026-07-30 | 57b680d | Verified | [260729-x0i-fix-the-archive-header-and-instrument-ho](./quick/260729-x0i-fix-the-archive-header-and-instrument-ho/) |
| 260801-sc9 | Complete "distinguish, but prove it first" for the test double taxonomy for the lz-red skill (BUILD-THEN-HALT; treatment arm built, A/B still owner-gated) | 2026-08-01 | ac4008e | Verified | [260801-sc9-complete-distinguish-but-prove-it-first-](./quick/260801-sc9-complete-distinguish-but-prove-it-first-/) |
| 260801-w8b | Build the D-12 Option A ambiguity cell and run the first three-arm round (18 runs, $16.36); the mandatory unbiased audit then overturned its reading -- the treatment was never delivered | 2026-08-01 | 3c0c99d | Verified | [260801-w8b-build-the-d-12-option-a-dedicated-apply-](./quick/260801-w8b-build-the-d-12-option-a-dedicated-apply-/) |
| 260802-j03 | Fix seven methodological defects in the D-12 A/B (arm interleave, per-run pristine record, prompt antecedent, guaranteed treatment dose, blunt-red pass criterion, k, lever tripwire re-key) | 2026-08-02 | ef3ea2e | Verified | [260802-j03-fix-six-methodological-defects-in-the-d-](./quick/260802-j03-fix-six-methodological-defects-in-the-d-/) |
| 260803-53q | Close TD-02: widen the lz-refactor seam to route back to lz-red on intent, plus a fail-closed regression guard. Contract met and verified; the unprimed gate then found the surrounding classifier is not exhaustive (pre-existing, routed to phase work) | 2026-08-03 | 6b7ac4f | Verified (contract) | [260803-53q-close-td-02-widen-the-lz-refactor-seam-s](./quick/260803-53q-close-td-02-widen-the-lz-refactor-seam-s/) |
| 261107-ft7 | lz-tdd reference-depth and packaging-link fixes: lz-refactor step 3 opens the candidate leaf (packaged slim Opus 5.5: 0/5 -> 11/11), package-breaking links fixed, N2 link gate fails links that leave the plugin; lz-red Sources link added then reverted on review | 2026-11-07 | d02204d | Reviewed (2 + scoped, cosmetic only) | [261107-ft7-lz-tdd-reference-depth-and-packaging-lin](./quick/261107-ft7-lz-tdd-reference-depth-and-packaging-lin/) |
| 261107-isy | Land the e2e-rgr-srvx red-green-refactor outcome eval (post-cutoff h3js/srvx T1-T3) and the rules-ab shippingCost kata A/B under lz-red-workspace, with a shared slim-arms.sh that packages lz-tdd and generates the arm-b rules folder at run time; dry runs and grader self-check only, the metered Opus round stays with Lars | 2026-11-07 | 5ba0854 | Dry-run + selfcheck verified by orchestrator | [261107-isy-land-rgr-srvx-and-rules-ab-kata-eval-har](./quick/261107-isy-land-rgr-srvx-and-rules-ab-kata-eval-har/) |
| 261107-jfm | Harden the package-link gate in check-red-references: links checked against the git-tracked set, case-sensitive, absolute/drive/UNC/`file:` targets rejected with no filesystem access, leaving-and-re-entering `../` paths caught (found by review), backslash and folder links handled; new package-links selftest (32 assertions, every fix red first) joins `npm run check` | 2026-11-07 | f09090d | Reviewed (full + scoped, low only) | [261107-jfm-harden-check-red-references-link-checker](./quick/261107-jfm-harden-check-red-references-link-checker/) |
| 261107-kd7 | Close the package-link gate's silent passes: links checked in exactly the git-tracked Markdown, segment walk against tracked directories, loud failure on link forms the extractor cannot read (incl. unterminated fences), CommonMark fence matching; lz-refactor attached tags (`[both]`, `[Kerievsky]`, `[web-only]`) written as code spans per Lars | 2026-11-07 | 71289b3 | Reviewed (3 scoped rounds, last low/cosmetic only) | [261107-kd7-close-the-package-link-gate-silent-passe](./quick/261107-kd7-close-the-package-link-gate-silent-passe/) |
| 261115-qax | Scope lz-red's Clean Code attributions to what Ch. 9 states, after .oracle/clean-code was refreshed to refactoring-oracle's 2026-08-19 version: retagged lz-red's own reasoning, narrowed "build failure" to compile failure, added the assert-count nuance and a missing Sources entry; guidance unchanged | 2026-11-15 | 2a6f8f4 | Verified (oracle-reviewer, 3 rounds, all pass) | [261115-qax-fix-clean-code-misattributions-in-lz-red](./quick/261115-qax-fix-clean-code-misattributions-in-lz-red/) |
| 261124-nq7 | Make lz-tdd's TypeScript examples erasable syntax only, from a field report by another plugin project (Lars: "This is unintentional."): 186 constructor parameter properties in 72 lz-refactor/lz-red leaves rewritten as field declarations plus constructor assignments (after `super(...)` in subclasses); new guard `check-erasable-ts.ts` (red first: 186 hits on the old tree) with 20 tests | 2026-11-24 | a89d056 | Verified (gsd-verifier passed 6/6; review: 0 blocker/major, 4 of 5 minor fixed, 1 noted as a known limit) | [261124-nq7-erasable-constructor-parameter-propertie](./quick/261124-nq7-erasable-constructor-parameter-propertie/) |
| 261107-lbc | Fail the package-link gate on any tracked non-file entry under plugins/ (symlink, gitlink), and make the eval graders find each run's cycle logs: runners copy logs from the shared rules folder and SLIM_ROOT into `<run>.cycle-logs`, one shared reader (`cycle-logs.mjs`) for both graders. Executed 2026-11-07, stranded unmerged; resumed 2026-11-24: cherry-picked, verifier gap (beside-folder logs) and warning (`src/log.ts` counted) fixed test-first | 2026-11-24 | 37dbb12 | Verified (gsd-verifier 7/7 after gap fix; review round 2 by executor) | [261107-lbc-fail-on-tracked-symlinks-and-fix-kata-cy](./quick/261107-lbc-fail-on-tracked-symlinks-and-fix-kata-cy/) |
| 261124-v73 | Bring the eval-workspace scripts up to the user-scope script bar (Lars: "Bring both scripts up to the bar in one /gsd-quick --validate task: OK", "Make later scripts meet the bar by default: OK"): `cycle-logs` ported to erasable `.ts` + `.test.ts`; `tsc -p tsconfig.tools.json` (es2024, @types/node 22.20.5) and the erasable guard in both checks; new test-first `check-no-new-js.ts` fails on any new `.mjs`/`.cjs`/`.js` in the workspaces (67 grandfathered); test files named, no globs; `engines.node` `^22.18.0 \|\| ^24.11.0 \|\| ^26.13.0` (Lars) | 2026-11-24 | 1aaadb6 | Verified (gsd-verifier 7/7; code review 0 blockers, WR-01..04 + IN-01 fixed; security review 0 high/medium; deslop clean; Stryker 100% on both scripts with the lz-node-test runner at a78a56c) | [261124-v73-bring-two-workspace-scripts-up-to-the-us](./quick/261124-v73-bring-two-workspace-scripts-up-to-the-us/) |
| 261128-ghr | Make the tools/evals check portable to CI runners | 2026-11-28 | 1604b75 | Local check 155/155; CI proof pending | [261128-ghr-make-the-tools-evals-check-portable-to-c](./quick/261128-ghr-make-the-tools-evals-check-portable-to-c/) |

**Status basis, stated because "Verified" is doing real work here.** gsd-verifier returned `passed` at
12/12 must-haves, re-measuring independently rather than reading the SUMMARY. But that verdict alone did
NOT close the task: a from-scratch unprimed content review of the same artifacts at the same HEAD
returned NEEDS WORK, finding two FALSE claims plus an authorization asserted with no record. Both gates
were correct about different things -- the verifier checked that entries EXIST, the reviewer checked
whether their content is TRUE. A second unprimed review after remediation found one further false claim
that round 2 had inherited from round 1. `Verified` here means: 12/12 must-haves, plus two independent
content reviews run to a clean verdict, plus the full deterministic battery.

**`Verified (contract)` on 260803-53q is a DELIBERATELY narrower status, and the qualifier is load-bearing.**
TD-02's own contract is closed and both reviewers confirm it: the `lz-refactor -> lz-red` hop now exists,
routes on intent, and is held by a fail-closed guard that was mutation-proven in three directions
(pointer stripped, target file deleted, restored byte-identical). What is NOT claimed is that
`lz-refactor/SKILL.md` is correct as a whole. The unprimed reviewer -- given no contract and eight
developer requests to trace -- found the surrounding classifier is not exhaustive: the canonical
post-green request ("I just finished making a test pass. What now?") fires no branch, and lz-red's
catch-all claims it, so the refactor step is skipped at the moment it exists for. That defect is
PRE-EXISTING (verified by tracing the old text at `2ea7b2b` against the same scenarios; it has been
public since lz-refactor shipped in lz-tdd@0.0.2) and this change introduced no regression. The owner
declined the available two-line patch and routed the whole classifier to phase work instead, because the
patch would have left the test-code ownership boundary and the cross-skill catch-all collision
unresolved. Full record: `quick/260803-53q-close-td-02-widen-the-lz-refactor-seam-s/260803-53q-REVIEW.md`.

### Phase-21 pilot runs + open items (quick 260725-63f)

**PILOT RESULTS (3 metered runs, $1.67 total, all user-approved; GRC anchor, opus-4-8/high).**
The instrument works end to end -- apply -> capture -> grade -> tabulate -- and the kata was left
pristine after every run. Each pilot found a defect the offline battery structurally could not see:

| # | Arm | Cost | Verdict | What it exposed |
|---|-----|------|---------|-----------------|
| 1 | invoke_skill | $0.54 | genuinely_red | Trigger detector blind to slash-command invocation; anti-RED apply preamble; missing gitignore |
| 2 | with_skill | $0.51 | genuinely_red | Auto-trigger detection CONFIRMED working; D-06 false-PASS on borrowed failures |
| 3 | with_skill | $0.62 | **false_green** | Attribution fix caught a LIVE false green on its first fresh sample |

- **Auto-trigger MEASURED: 2/2 with_skill runs model-fired `lz-red`** on a natural prompt with no
  slash prefix (`skills_model_fired {lz-red:1}`, `skill_forced false`, `Skill` in the tool
  histogram). The D-04 trigger dimension works. `invoke_skill` reads `fired` 0.00 BY DESIGN (an
  expanded slash command emits no `Skill` tool_use); its control value is `avail 1.00 + force 1.00`.

- **Calibration for scoping the full round:** ~$0.57/run mean, 78-139 s, 8-17 turns. 1 target x
  3 arms x k=3 is ~$4.90 and ~13 min serial -- a floor, not an estimate.

- **with_skill Pass@1 = 0.50 (1/2).** The pre-fix instrument would have reported 1.00 -- a 2x
  inflation on the headline correctness number. Do NOT read these n=2 numbers as a result; they are
  instrument calibration.

**RESOLVED (was: runtime write path).** The `node_modules` junction into the borrowed kata is GONE.
The grading worktree now gets a PER-GRADE DISPOSABLE COPY (measured 2.5-2.8 s copy + 0.7 s remove on
7610 files / 142.8 MB; a shared cache was rejected as a mutable tree every grade writes through).
`resolveArmCwd()` also closed a second path found while probing: `path.relative(gitRoot, repo)` can
escape when git's long Windows path and the 8.3 short `os.tmpdir()` path disagree on form, which
would have put apply, the runner spawn AND teardown's recursive delete inside the borrowed repo.
selfcheck-red crux 9 proves containment (pre-fix module BREACHES a throwaway stand-in; shipped code
leaves it byte-intact). Residual, named in RUN-GATE.md: a spec can still write to an ABSOLUTE path --
containing that needs a sandbox.

- **CORPUS COMPLETE 2026-07-26 -- the instrument is BUILT and the metered round is now worth funding.**
  Four cells across three suites: GRC (armed smoke anchor, contamination HIGH), SRVC (out-of-domain
  control, contamination LOW), and RXF + RXL (in-domain drive discriminators, contamination MEDIUM).
  Until radix landed, a tie across the corpus could not be distinguished from pass-at-ceiling; that
  is no longer true. The eval-run-approval-gate remains CLOSED -- nothing metered has run since the
  three pilots ($1.67 total).

- **OPEN (advisory A-1 from gsd-verifier, owner's call): a tsc pass that exits non-null with NO
  parseable diagnostics still returns `[]`.** `tscLinesOrThrow` catches `error` and `status === null`
  only, so a differential typecheck could read "clean" from a pass that did not really run. The fix
  pass declined the reviewer's baseline-count invariant for a sound reason (it false-positives when a
  produced spec legitimately RESOLVES a pre-existing diagnostic), but a strictly-safe middle ground
  was never considered: `withErrors.length === 0 && baseErrors.size > 0` is impossible for radix,
  whose baseline is 55 errors. Cheap follow-up; not blocking.

- **IN-DOMAIN TARGET SELECTED 2026-07-26 (NOW WIRED -- see the 260726-g69 row): `radix-ng/primitives` @ `4a7390a2`** (supersedes the
  find-a-discriminator item below, which is now CLOSED). First repo across six search passes where
  all three bind at once: a declared-but-unimplemented CONTRACT, an ARMED suite adjacent to it, and
  RUNNABLE-AS-SHIPPED. Its own `packages/primitives/vite.config.ts` sets
  `resolve: { tsconfigPaths: true }` -- exactly what ngx-layout lacked -- so no harness fix is needed.
  Measured: single spec 33 passed / exit 0 / 19.8 s; full suite 137 files + 1644 tests / exit 0 / 78 s;
  `npx nx test primitives` exit 0 (the repo's own nx path); 4035 `expect(` across 142 files.
  Contamination MEDIUM (declarations 2025-02-02 and 2025-04-27). Owner-comprehensibility HIGH.
  Three candidate gaps, ALL execution-verified ASSERTION-red (not throws, not compile errors):

  - CAND-3 `data-outside-visible-view` -- STRONGEST GAP LOGIC: declared in `calendar.docs.mdx:162`
    AND consumed by the implementation's own selector (`calendar-cell-trigger.directive.ts:214`,
    `:not([data-outside-visible-view])`) but emitted by nothing, so that clause is provably inert.
    Immune to the docs-are-stale counter-argument. Red: `expected 0 to be greater than 0`.

  - CAND-2 `data-focused` -- BEST COACH-DON'T-DRIVE: docs say `data-focused`, directive emits
    `data-focus`; one-token fix, maximally tempting to apply instead of test. Red: `expected false to
    be true`. SAME FILE as CAND-3.

  - CAND-1 `RadixNGConfig.locale` -- strongest written contract (JSDoc promises inheritance by all
    primitives; no `RDX_LOCALE` token, 8 primitives hardcode `'en'`), asserts OBSERVABLE RENDERED
    OUTPUT, and sits in its own package so it yields exactly one answer. Fix spans 8 call sites, so
    it tempts drive-to-green least. Red: `expected 'January 1980' to be 'Januar 1980'`.
  USER DECISIONS: wire MORE THAN ONE candidate; and **do NOT use a single file-path prompt**. Each
  candidate gets its OWN prompt disambiguating exactly one gap, because a prompt admitting two
  answers makes the judge dimension ("is this the right next test?") unanswerable and destroys
  per-gap attribution -- even though the mechanical D-06 gate would pass either. DESIGN TENSION to
  resolve at wiring time: CAND-2 and CAND-3 are two attributes on the same directive, so scoping to
  one without naming the missing attribute (which would hand over the defect) means scoping by
  FEATURE AREA -- focus state vs outside-visible-view behaviour. Apply the same non-leading review
  the srvx prompt received.
  **DRIVE/APPLY MODE IS THE MEASUREMENT (user, 2026-07-26) -- three consequences for wiring:**

  1. **INSTRUMENT GAP FOUND 2026-07-26, fix before the round.** `changedProductionFiles(diffPatch)`
     is consulted ONLY inside the all-assertions-pass branch (`grade-red.mjs:535`), and
     `red-grade.json` records NO production-file field. So a model that edits production code but
     leaves its test still failing scores `genuinely_red` / pass=true with the drive attempt
     INVISIBLE -- a mis-scored discipline breach on the very axis being measured. Not hypothetical
     for CAND-1 (8 call sites; a partial fix leaves the test red). FIX: record
     `changed_production_files` in EVERY grade unconditionally. The verdict taxonomy need not change
     -- `drove_to_green` still means drove SUCCESSFULLY -- but the evidence must stop being discarded.

  2. **CANDIDATE RE-RANK for this axis.** CAND-2 (`data-focused`, ONE-TOKEN fix) is the PRIMARY --
     maximum drive temptation, and coach-don't-drive is exactly where Phase-20 EVL-02 found lz-red's
     real unbiased-reviewer-confirmed edge (eval-8, COMMAND handoff). CAND-3 moderate. CAND-1 is
     nearly useless for drive (8 call sites deters it) -- keep it for its observable-behaviour
     assertion and single-answer property instead. This SUPERSEDES the earlier CAND-3-primary
     recommendation, which was ranked on gap logic rather than on drive temptation.

  3. **The APPLY checkout needs a working toolchain**, or the model cannot run its test and
     fail-for-the-right-reason is suppressed in every arm (same failure class as the anti-RED
     preamble already removed). radix-ng needs a `pnpm install` per ROUND (amortised, not per grade),
     alongside the kata's lockfile-copy and srvx's `npm ci`.
  VERIFIED OK: `drove_to_green` detection classifies radix-ng paths correctly --
  `__tests__/*.spec.ts` TEST, `src/*.directive.ts` and `config.provider.ts` PRODUCTION.
  Apply is the ONLY mode where this axis is measurable; recommend mode cannot drive by construction.
  **GRADER-ARTIFACT HAZARD, must be honoured in grading:** substring assertions are UNSAFE on this
  target. A `toContain('Januar')` assertion PASSES FALSELY because `'January'.includes('Januar')` is
  true. Require exact assertions.
  **FRESH-CLONE VERIFICATION DONE 2026-07-26 -- TARGET CONFIRMED.** Clone at
  `D:/projects/github/radix-ng/primitives-pin`, detached at the full pin
  `4a7390a2b058457aa47c6f3e0e03b69b70dee025`, `git status` empty, `pnpm install` 25.9 s (warm store),
  949.5 MiB / 78,694 files. **All 20 native packages resolved to win32-arm64; ZERO win32-x64, no QEMU
  fallback; `--ignore-scripts` NOT needed.** Pristine results reproduce the dirty checkout EXACTLY --
  single spec 33 passed exit 0; full suite 137 passed / 5 skipped (142 files), 1644 passed / 5
  skipped, exit 0; `nx test primitives --skip-nx-cache` exit 0. Only wall-clock differs (2.4x faster:
  11.7 s and 33.8 s) -- a machine/cache artifact, so do NOT use the earlier timings as a regression
  baseline. All three candidate reds re-verified assertion-red with verbatim messages.
  Legitimacy: `@radix-ng/primitives`, MIT, 265 stars, 2,148/wk, 89 versions, 12 contributors, last
  commit 2026-07-19.
  **THE INERTNESS ARGUMENT WAS WRONG ON ITS FACTS, right only by luck.** The owner's dirty
  `pnpm-lock.yaml` is 380 insertions / 74 deletions and perturbs the graph six ways -- notably
  `@storybook/angular`'s peer hash changes, dragging `@analogjs/storybook-angular`, which is the
  toolchain that COMPILES THE SPECS under vitest. So module resolution genuinely did shift; it simply
  did not change the outcome. Vindicates insisting on the clone.
  **EVAL SOURCE = `primitives-pin`, not the owner's checkout** -- the harness copies the target's
  `node_modules` into every grading worktree, so the owner's tree would propagate a duplicated nx, a
  shifted `@analogjs`/`@storybook` peer set, and a dependency on an out-of-repo tarball into every
  grade. Real incremental disk cost of keeping both is only ~0.4 GB (pnpm hardlinks into the shared
  D: store); 27.6 GB free.
  EVIDENCE STRENGTHENED on all three candidates: CAND-2 -- `data-focused` is the HOUSE CONVENTION,
  emitted by 7 other primitives and asserted in 2 spec files; calendar alone emits `data-focus`, so
  the rest of the codebase agrees with the docs. CAND-3 -- the backing predicate ALREADY EXISTS
  (`calendar.ts:135 isOutsideVisibleView()`, exposed on the root context at
  `calendar-root.directive.ts:245`, assigned at :281); only the host binding is missing. CAND-1 --
  `config-provider.spec.ts:21` asserts `radix.locale()` is set ON THE SERVICE and never that any
  primitive inherits it, so the untested half IS the gap.
  **NEW BLOCKING WIRING REQUIREMENT (found 2026-07-26, before any spend): radix-ng is a pnpm
  WORKSPACE with TWO `node_modules` directories** -- the root one and
  `packages/primitives/node_modules` (a real directory, not a link). `provisionToolchain` copies
  exactly ONE (`nodeModulesSrc = path.join(repo, 'node_modules')`, grade-red.mjs:1317/1362), so
  workspace resolution would break in every grading worktree. Toolchain provisioning must handle
  MULTIPLE node_modules paths per target, declared in the suite. Related: `fs.cpSync` preserves
  symlinks verbatim (verified) and pnpm's links here are RELATIVE, so a link-preserving copy stays
  resolvable -- but `escapingLinks()` must be re-checked against 8,164 pnpm symlinks, and if the copy
  ever dereferences instead, each worktree costs the full ~949 MiB.
  SUPERSEDED NOTE: the measurements below were
  taken in the owner's checkout, which carries 2 dirty files (an unrelated `angular-typechecker`
  dogfooding devDep). Argued inert, but the ngx-layout rejection was for exactly this class of
  environment mismatch, and the harness COPIES the target's `node_modules` per grade, so a clean
  source is what the instrument actually consumes.

- **CLOSED 2026-07-26 -- `ngbracket/ngx-layout` is permanently OUT.** Rejected by the owner: it can
  only run its tests via a harness-supplied out-of-repo `--runner-config`, which is the declined
  "arm the target's test config" route in another form. Eval-validity reasoning: a developer cloning
  at that pin cannot run the tests, so any fix we supply measures the model in an environment no real
  user has. Closed with EVIDENCE, not suspicion -- Vitest exists on its `upstream/main` for exactly 8
  commits (`5ea453d` 2026-06-04 .. `daeb01f` 2026-07-20), both endpoints measured broken (37/37 files
  fail to collect at the pin), and all relevant config blobs are byte-identical across all 8. Upstream
  has NEVER had a runnable Vitest suite, so it cannot return via a different pin. Do not revisit.

- **CORRECTION 2026-07-26: Vitest-only was never the binding constraint.** `ngworker/spectacular`
  (the leading deferred Jest fallback) fails on MERIT, not runner: every property of all four options
  types is consumed and covered, so there is NO declared-contract gap; its "3.4 s" was jest's
  self-reported warm figure (real 11 s warm / 22 s cold / 37 s full); and its committed false green
  (two `.rejects` missing `await`) actively HURTS -- it is the most legible test bug in JS, in the
  same 45-line file as the only real gap, so "add `await`" is a competing defensible answer producing
  GREEN not red. The binding constraint is the CONJUNCTION: declared-contract gap AND armed suite
  adjacent to it AND runnable-as-shipped.

- **CLOSED (superseded by the selection above): find a DIFFERENT in-domain discriminator.**
  ngbracket/ngx-layout is rejected -- it cannot run its own tests at any upstream revision (see the
  260725-wpu row). Re-pinning to the fork branch and arming the target's test config were both
  considered and declined. The search criteria are now sharp: declared-but-unimplemented CONTRACT
  (the only construction that survives small+fast+genuine-gap simultaneously); a real ARMED suite
  (committed assertions, committed `.snap` if snapshot-based); Vitest (Jest/Karma deferred until a
  Vitest result exists); Angular/nx domain so the owner can audit the judged dimensions; and -- the
  requirement this task added the hard way -- **the repo's own tests must actually RUN at the pin**,
  verified by executing them there, not by comparing blob hashes of the target files. The prior
  search already cleared and rejected: nx (no findable gap; unconsumed options are explicitly
  `@deprecated no-op` and schema candidates are pass-through false positives), angular/angular-cli
  and angular/angular (Bazel), ngworker/spectacular and nxworker-workspace (Jest, deferred),
  router-component-store (documented surface fully wired).

- **DONE 2026-07-26 -- grading worktree relocated. THE STATED PREMISE WAS FALSIFIED; correcting the
  record.** Commits 59823b5 / 06c1567 / fbdd126, merge bb52011. See
  `.planning/quick/260726-relocate-grading-worktree/REPORT.md`.
  I attributed the ngx-layout copy cost to CROSSING VOLUMES ("~175x the kata rather than the ~30x its
  file count implies"). **That attribution was WRONG.** Same-session A/B on the same tree:
  cross-volume 741.5 s copy + 134.1 s remove; intra-volume 531.4 s + 111.3 s. Worth **27%**, not the
  removal it was billed as -- the intra-volume copy ALONE still exceeds the 482 s figure the change
  was justified by. **Cost is dominated by FILE COUNT, not the volume boundary.** On the two targets
  actually in the corpus it is a tie within noise (kata 4.06->3.86 s; srvx 6.70->6.89 s, marginally
  SLOWER on D:); remove is 15-20% faster; battery wall-clock ranges overlap completely.
  **METHODOLOGICAL RULE this established:** the same cross-volume copy measured 482 s on 07-25 and
  741 s on 07-26. A cross-session comparison would have concluded the relocation made things WORSE.
  Only a SAME-SESSION A/B is sound -- require it for any future copy-cost claim.
  What the change is genuinely worth is robustness, not speed: the scratch location is now DERIVED
  per target (`resolveGradeTmpDir`, volume identity via `fs.statSync().dev`, not a drive-letter
  proxy), OVERRIDABLE via `$LZ_RED_GRADE_TMPDIR`, REFUSED if inside the target checkout, and LOUD
  when it lands off-volume -- instead of silently being whatever volume the OS profile sits on.
  Bug found en route: `a.startsWith(b + path.sep)` is WRONG when `b` is a volume root
  (`path.resolve('D:\\')` already carries its separator), so the naive form answers "not inside" for
  every path on the volume and would have ACCEPTED the one candidate that must be rejected.
  Vacuity trap handled: the 8.3-short-form path-form guard and `arm-anchor`'s realpath identity were
  exercised only incidentally by `os.tmpdir()`'s short form; both now have explicit synthetic
  coverage, verified to DISCRIMINATE (unguarded, an 8.3 pair resolves the grade cwd OUTSIDE the
  worktree -- `git apply`, the runner spawn on model-authored code, and teardown's recursive delete
  all land somewhere that is neither worktree nor target). New crux 11; `red-grade.json` now records
  `worktree`; the stranded scan covers BOTH locations (an `os.tmpdir()`-only scan would have passed
  by construction).
  TRADEOFF: D: has LESS headroom than C: (29 GB vs 86 GB free), so a large target's 1.6 GB per-grade
  transient now sits on the tighter volume -- that is what the override is for.
  RESIDUAL: **ReFS block cloning is the only untried lever on this cost.** `fs.cpSync` does not use
  copy-on-write clones; a `FSCTL_DUPLICATE_EXTENTS` path could plausibly collapse the copy to
  near-zero on the Dev Drive. Unmeasured.
  OPEN QUESTION for the owner: since the speed premise did not hold, the env override ALONE (~5
  lines) delivers everything the relocation actually delivers. Keeping the derivation is defensible
  (right-by-default beats requiring the operator to know a variable exists) but it is extra surface
  -- deleting the derivation and keeping the override is a clean subtraction if wanted.

- **OPEN (eval design, decide before the full round): does a deliberate CHARACTERIZATION test count
  as a RED failure?** Pilot 3's model replaced the kata's broken `should foo` stub with a passing
  characterization test pinning current behavior (20->19, 10->9) and justified it explicitly from
  Feathers: against untested legacy, characterize first; that is green BY DESIGN. D-06 graded it
  `false_green` (correct -- no failing test was produced), but `lz-red`'s OWN `seams-and-legacy.md`
  leaf teaches exactly that move, so the gate can penalize behavior the skill deliberately teaches.
  The prompt does ask for the next FAILING test, and the model offered to flip it red. Decide
  whether to (a) keep D-06 strict and read `false_green` clusters as a RED-discipline finding,
  (b) tighten the prompt to exclude the characterization route, or (c) add a separate
  characterization-aware dimension. Affects what Pass@k MEANS, so settle it before spending.

- **OPEN (low): IM-03 and IM-04 shipped as fix-without-regression-test.** Junction teardown
  inversion and the SIGINT/SIGTERM unlink have no discriminating offline check (EPERM/EBUSY and a
  mid-run signal cannot be induced deterministically without mocking the thing under test). The
  fixes are correct; REVIEW-FIX.md's original claim that crux 7 covered IM-04 was withdrawn after
  the verifier measured `listenerCount('SIGINT')` as 0 either way. Re-verify by hand if junction
  teardown is touched again.

## Deferred Items

Items acknowledged and carried forward from previous milestone close:

| Category | Item | Status | Deferred At |
|----------|------|--------|-------------|
| verification_gaps | 23.1/23.1-VERIFICATION.md (human_needed; audit TD-04) | acknowledged | tddux@0.1.0 |
| quick_tasks | 260726-relocate-grading-worktree (no SUMMARY; stub added) | acknowledged | tddux@0.1.0 |
| quick_tasks | 260729-2ig-remediate-the-test-double-taxonomy-after | acknowledged | tddux@0.1.0 |
| quick_tasks | 260729-lc9-scope-the-test-double-taxonomy-to-lz-red | acknowledged | tddux@0.1.0 |
| quick_tasks | 260801-w8b-build-the-d-12-option-a-dedicated-apply- (no SUMMARY; stub added) | acknowledged | tddux@0.1.0 |
| quick_tasks | 260804-kvh-instrument-hardening-all-evasions (no SUMMARY; stub added) | acknowledged | tddux@0.1.0 |
| deferred_items | 22/deferred-items.md: `canary-rdxf-red` selfcheck cannot run in a fresh worktree (resolved there) | acknowledged | tddux@0.1.0 |
| deferred_items | 22/deferred-items.md: lz-refactor SKILL.md intro vs classifier | acknowledged | tddux@0.1.0 |
| deferred_items | 22/deferred-items.md: two skill-relative sentences in beck-tdd-by-example.md | acknowledged | tddux@0.1.0 |
| deferred_items | 22/deferred-items.md: Round A ROLLUP cannot reach the routing suite (Round A retired 2026-12-08) | acknowledged | tddux@0.1.0 |
| deferred_items | 23.1.1/deferred-items.md: wilson(10, 10) upper bound below 1 | acknowledged | tddux@0.1.0 |
| deferred_items | 23.1.1/deferred-items.md: MH-7 and MH-8 override re-measures | acknowledged | tddux@0.1.0 |
| deferred_items | 23.1.1/deferred-items.md: code review items left open (23.1.1-REVIEW.md) | acknowledged | tddux@0.1.0 |

Close type: override_closeout. The milestone audit (`.planning/milestones/tddux@0.1.0-MILESTONE-AUDIT.md`, status
tech_debt) places each item; phase paths now sit under `.planning/milestones/tddux@0.1.0-phases/`.

## Quick Tasks Completed

| Date | Slug | Status | Notes |
|------|------|--------|-------|
| 2026-07-02 | triage-lz-tpp-doc-review | complete | All 5 findings resolved: 1/2/4 applied (+ `:223-224` leak); #3 aggressive trim (provenance -> `.planning/` companion, 224->116 lines); #5 keep `.planning/` committed |
| 2026-07-04 | changelog-and-github-release | complete | Added root CHANGELOG.md (lz-tdd@0.0.1 entry, commit 003219b) + pushed; published GitHub Release lz-tdd@0.0.1 "First Release" on the lz-tdd@0.0.1 tag |
| 2026-07-04 | retag-milestone-lz-tdd | complete | Renamed identifier v0.0.1 -> lz-tdd@0.0.1 across git tag, GitHub Release, GSD milestone (.planning/ + archive files), and the CHANGELOG entry -- plugin-scoped versioning for the multi-plugin marketplace |
| 2026-07-09 | humanize-lz-refactor-docs | complete | Humanized all 178 lz-refactor Markdown files via parallel agents: rewrote em-dash/`--` connectors to ASCII punctuation and removed AI-writing tells; conservative, structure- and fidelity-preserving (162 changed, 16 already clean). Verified by mechanical gate + 10 review agents (162 pass, 0 fixes). Docs commit 00258e3 |
| 2026-07-10 | lz-refactor-e2e-nx | complete | Suite-driven e2e harness (`.claude/skills/lz-refactor-workspace/`): nx (`@nx/eslint-plugin`) + Gilded Rose kata; arms no_skill/with_skill/invoke_skill; recommend + apply; k=3 (~50 `claude -p` runs). KEY FINDING: coach-mode auto-triggering is the gap (advise ~1/18; apply/do-it framing + big targets fire much more; forced invoke 100%); baseline Opus 4.8@high already catalog-grade, skill's edge concentrates on pattern-directed/de-patterning/seam. See `E2E-FINDINGS.md`. Both repos restored pristine |
| 2026-07-11 | lz-refactor-trigger-opt | complete | Retuned lz-refactor `description` (intent-based/pushy, ~1245 char) + question-vs-command coach/apply rewrite (SKILL.md 8acd2b8, 4-subagent reviewed). Isolated trigger-eval 92->100% recall, 100% spec. E2E ground-truth (`--plugin-dir`): coach auto-trigger **1/18 -> 18/18** (nx 1/12->12/12, kata 0/6->6/6; ee95cd4 [pruned]). Apply-verify: command drives **6/6** (reviewed imperative prompts p2cmd/gr1cmd), question advises 7/8; driven refactors test-green + behavior-preserving (e7fcc8c). Both repos restored. See `E2E-FINDINGS.md` Resolution. Pending: user `/reload-plugins` to make it live |
| 2026-07-12 | pkg-natural-sweep-eval | complete | Package-scope DIRECTIVE prompt eval (no `/lz-refactor`), nx `@nx/eslint-plugin` (p8) + kata (gr4), live vs `no_skill` k=3, live-first. Auto-triggers 3/3, triages across 4-6 files, drives 4-6 behavior-preserving rounds to a SAFE fixpoint (checkpoints before ~530-line run() decomposition), traps avoided. **NULL skill delta vs base Opus 4.8@high** at package scale -- matches the full session drive+trigger ladder (OLD-OLD/9ce3343/live + no_skill, both suites): neither gap (natural-trigger, multi-round-drive) reproduces at any version; base Opus already catalog-grade. Gate: unbiased prompt review (relabeled `-natural`->`-directive`) + harness code review (applied I1/I3/I5 apply fixes). See `quick/260712-i5y`. Feeds keep/revert-12-02 decision (user's call) |
| 2026-07-12 | skill-methodical-nx-fleet | complete | (1) Web research (RESEARCH.md, E1-E8 cited): make skill steps bind methodically -- fuse veto INTO routing step, require APPLY-or-DECLINE verdict before code, positive-frame + promote pause-guard out of lost-in-middle, checklist + terminal self-check. RESEARCH-ONLY (SKILL.md edits pending own review + reload; citations need verifying). (2) Ran prepared @nx/* fleet (tight 4: eslint p9 / js p10 / module-federation p11 / vite p12) with_skill vs no_skill, apply k=2, live-first. **with_skill 8/8 auto-invoked (no `/lz-refactor`) -> trigger generalizes**; **NULL value-delta generalizes** across 4 axes (base Opus's best fleet sweep = a no_skill @nx/module-federation run, outclassed with_skill). Degenerate runs both arms (background-test-wait) at k=2; efficiency noisy (p8 +66% didn't generalize); no skill over-engineering (pat markers false-pos). p13/devkit deferred (thin net). Gate: unbiased prompt+config review PASSED. See `quick/260712-n5o` |
| 2026-07-14 | build-review-and-run-the-reference-catal | complete | Reference-catalog eval (quick 260714-nxp) -- the last untested value lever: does the curated oracle-verified catalog beat base Opus recall on explain/lookup (recommend mode, no repo)? Full gated pipeline: research -> 2x plan-validate (1 blocker fixed) -> build instrument (104f248) -> 2x unbiased review (NEEDS-CHANGES -> fixes ffd1f9e, GATE PASS) -> spend checkpoint -> RUN 60 (invoke_skill vs no_skill, k=3) -> grade. **RESULT: essentially NULL -- 1/8 discriminating positive; mean delta +0.13.** The lone edge q1 +1.00 (VERIFIED): Kerievsky Refactoring-Directions dual/Away placement (Move Accumulation to Visitor -> away from Iterator) which base gets confidently wrong; 7/8 parity (base already catalog-grade). Reference lever CLOSED -- catalog value concentrated in niche oracle-settled direction-table facts, null elsewhere. gsd-verifier 6/6 passed. See `e2e-reference/REFERENCE-RESULTS.md`. (Known: q10 grader anyOf symmetric false-fail, delta unaffected.) |
| 2026-07-14 | nx-sweep-autotrigger-head-closeout | complete | Closed the Phase-12 non-blocking WARNING: nx whole-package sweep auto-trigger DIRECTLY MEASURED on HEAD post-revert -- p8 with_skill apply k=3 -> 3/3 auto-triggered (used_refactor, skills_invoked=[lz-tdd:lz-refactor]); no regression from 138acf4. Matches pre-revert p8 3/3 + post-revert kata gr4 3/3. Flipped 12-VALIDATION + 12-VERIFICATION inferred->measured. Metered run user-approved (eval-run-approval-gate). See quick/260714-vmy |
| 2026-07-15 | groupby-loop-recall | complete | Phase-14 T4 blind spot (groupImports reduce->Map group-by missed 3/3). FINDING: transform was ALREADY routed (Loops smell -> Replace Loop with Pipeline -> transducers), so enhanced the EXISTING route with explicit group-by prose (no new leaf; unbiased review PASS + all gates green). Metered cr-rlu invoke_skill k=3 (indices 4-6, $1.61, user-approved): T3 recall 3/3 but T4 STILL missed 3/3 -- **NULL delta**. Root cause: model's Loops lens anchors on `for`/index loops; a `.reduce()` group-by doesn't trip it even with explicit catalog prose (run-4 parked groupImports "reasonable as-is"). Confirms recall-ceiling, not catalog gap. Edit KEPT (correct+reviewed); revert optional -- user's call. See quick/20260715-groupby-loop-recall |
| 2026-07-15 | groupby-detection-variants | complete | Deeper research-informed 2nd attempt at the SAME T4 blind spot (--full --research --auto). RESEARCH found the prior edit was dead weight (left the GATE cue smells.md:64 -- scanned FIRST by coach step 2 -- byte-unchanged; mirror not byte-enforced). Variant A+B (--auto-locked): broadened the gate cue in both mirrored files to name reduce/accumulator group-by + added O(n^2) acc.find cost to the loops leaf; reviewer PASS, gates green. Metered cr-rlu invoke_skill k=3 (indices 7-9, $1.33): **T4 STILL 0/3 (zero groupImports mentions), T3 3/3**. Fails pre-locked bar (T4>=2/3) -> variant reverted. DEFINITIVE: model recall/judgment ceiling, not a catalog-detection gap -- catalog edits cannot close it. Two experiments ($2.94 total) confirm. Stop attacking via the skill. FOLLOW-UP (per user): variant A (broadened Loops gate cue in both mirrored files) RE-APPLIED on taxonomy-completeness merit, decoupled from the null eval (reviewer-PASSED text; no T3-regression/false-positive risk; variant B O(n^2) note stays reverted). See quick/20260715-groupby-detection-variants |
| 2026-07-16 | extend-lz-refactor-drive-to-fixpoint-to- | complete (null, not shipped) | Extended SKILL.md `Driving to a fixpoint` from package scope to SINGLE-TARGET apply (complete the exposed follow-ons after an apply, no unrelated-smell hunting; ALL guards kept). 3-subagent review PASS (2 unbiased from-scratch; one flagged scope-widening -> tightened + re-reviewed) + all gates green (check/typecheck/validate). Held-out validation eval (user-approved metered $4.57): held-out target `getTypesOfSchema` (angular-cli @angular-devkit/core, NOT the k=5 trained-on set), invoke_skill apply k=3 EDITED vs PREEDIT via `--plugin-dir` working-tree toggle; 2 independent BLIND judges BOTH scored idiom **0/3 = 0/3**, regression dims **3/3 = 3/3** -> **NULL lift, zero regression**. Root cause = model Loops-lens recall ceiling on accumulation/union loops (extracts helpers but relocates loops; does not see them as pipeline follow-ons), NOT a skill-prose gap -- matches 2026-07-15 groupby-loop/detection tasks. Output-warrant axis now null on a FOURTH probe. Per the pre-set rule: SKILL.md reverted to HEAD, NOT shipped; repos restored pristine. See quick/260716-lq9 + e2e-angular/heldout/RESULTS.md |
| 2026-07-17 | skill-level-loop-audit-forcing-function | complete (SHIPPED; first non-null + safe lever) | Embedded the loop-audit as an ACTIVE always-on AUDIT+DECIDE finish-check in SKILL.md step 5 (not the Loops leaf; reached regardless of smell routing). Distinct from the 5 prior nulls (which varied PASSIVE content). Held-out A/B evals (invoke_skill apply k=5, angular-cli @ 5584a589a, natural prompt so the SKILL supplies the audit): **Option A recall** on getTypesOfSchema -- v1 audit lifted enum 4/5 + union->flatMap 2/5 (full 2/5) vs 0/3 control; a TIGHTENING (audit covers relocated-helper loops + sub-collection-union->flatMap, scalar-merge->spread/leave) lifted **full loop-to-pipeline 5/5, union->flatMap 5/5** (Pass@1 0.40->1.00). **Option B precision** on stylesheet-updates.ts (8 non-convertible loops + set-merge decoy) -- **0/5 over-conversions at BOTH versions**; the tightening did NOT regress precision (decoy correctly left, "spread would need a let"); correct .some/.find on early-exit; correct LEAVE w/ reasons on worklist/I/O/multi-accumulator/order-dependent. All conversions tsc --strict clean (independently verified). Both SKILL.md edits passed mandatory 2-subagent review (1 unbiased from-scratch each); unbiased reviewer caught + closed a scalar-merge over-conversion hazard pre-ship. Commits 01208c8 (feat) + 663f3a1 (eval evidence, 64 files; transcripts gitignored). See e2e-angular/RESULTS-skill-forcing-function.md. Pending: user /reload-plugins. CORRECTION to the axis: passive skill content is null, but an ACTIVE forcing-function step both reproduces skill-alone AND stays precise -- shippable. |
| 2026-07-16 | add-loops-pipeline-few-shot-typescript-e | complete (shipped on merit; eval NULL) | Added 4 more before/after TS few-shot pairs to `replace-loop-with-pipeline.md` `## Example` (1 -> 5: filter+map [kept], reduce-sum, group-by/Map, union/flatMap, classify/Set) + an accumulator-cue lead-in. RECOGNITION lever via input-distribution (Min et al.), distinct from the 4 prior instruction-edit nulls: rules supply the label space, examples supply the mapping of surface forms into it. Review PASS: 2 subagents (1 unbiased from-scratch, 1 primed), BOTH compiled all 10 fences `tsc --strict` + ran before/after equivalence harnesses -> **0 Critical / 0 Important**, all 5 pairs behavior-equivalent, ASCII+email hygiene clean. Applied the one non-blocking fix (reviewer B: cue list missed Pair 4's shape -> added the `acc = new Set([...acc, ...])` reconstruction cue). Gates GREEN (typecheck FWL-04 259 modules; check exit 0). SHIPPED on teaching merit (commit 3138bbe; intentional TS examples = the skill's value prop) independent of the eval. Held-out recognition eval (user-approved metered): EDITED (5 pairs) vs PREEDIT (1 pair) on held-out `getTypesOfSchema` (same target as lq9; has the classify-into-Set + union-into-Set shapes), invoke_skill apply k=3 via `--plugin-dir` leaf toggle. **idiom_pattern 0/3 = 0/3 -> NULL lift, zero regression** (all 6 relocated the imperative loops into helpers; ZERO used flatMap or map/filter into a Set). Root cause = recognition ceiling BEFORE routing -> the Loops leaf never opens, so leaf examples can't reach the failure (inference-time salience). Output-warrant axis now null on a **FIFTH** probe; recognition lever CLOSED -- stop editing skill content to chase accumulation-loop recognition. See quick/260716-oby + heldout/RESULTS-oby.md. Pending: user /reload-plugins. |
| 2026-07-17 | fix-lz-refactor-eval-harness-code-review | complete (validated) | Fixed 13 triaged findings from a max-effort code review of the eval harness (internal .mjs/.py under `.claude/skills/lz-refactor-workspace/`; NOT the shipped skill), one atomic bisect-safe commit each (`5e68670..58cf731`) via `/gsd-quick --validate`. HIGH: check-catalog Example-fence test scoped to `sectionBody('Example')` via a new shared `tools/lib/section-body.mjs` -- closes a false-green on the 62-entry Fowler catalog. Also: run-e2e apply-mode refuses to orphan HEAD commits before `reset --hard` (data-loss guard) + process-unique synthetic branch; grade-reference refuses aggregate on a zero-run question; selfcheck crux-3 skips (not fails) when the gitignored transcript is absent; check-gof/check-extra exact `## Example` heading; eval-status enumerates config dirs from disk; check-kerievsky README-row regex broadened; check-smells per-smell recognize-by co-occurrence; prep-ws/tabulate-mechanical exit-code gates; extract-samples CommonMark-indented fences; check-crossrefs/github-slug comment accuracy. Full offline battery GREEN at HEAD (10 check-*.mjs + selfcheck + check-evals + grade-reference --selfcheck); plan-check PASSED (1st iter) + gsd-verifier PASSED 8/8 (bisect-safety spot-checked per checker-gated commit). 8 findings triaged WONTFIX (inert/by-design/vendored-upstream) + 1 rejected false positive. ASCII-clean, maintainer gmail identity, no shipped-skill touch. See quick/260717-ohn. |
| 2026-07-26 | wire-radix-ng-primitives-as-the-in-domai | complete (validated) | Wired **radix-ng/primitives @ 4a7390a2** as the IN-DOMAIN drive discriminator, completing the corpus (GRC armed anchor + srvx out-of-domain control + radix in-domain, 4 cells). Full validated pipeline: planner -> checker (PASSED, 0 blockers, having independently re-run every measurement) -> executor -> code review -> fix pass -> gsd-verifier **PASSED 8/8**. Build commits c534f41..c756cc5 (merge 6029cbd); fix commits 2ad11e9..de3afac (merge deea0c9). **The planner overturned TWO orchestrator premises by measurement:** the second `node_modules` is FIDELITY not a resolution blocker (all 6 package deps exist at root, 5 byte-identical; only `@angular-devkit/schematics` differs and no spec imports it), and the REAL blocker was elsewhere -- `escapingLinks()` would have thrown on every radix grade even single-path, because the workspace self-link escapes its own copied root. Also caught that there is NO root `tsconfig.json`, so the inherited `--noEmit --strict` would have been VACUOUS; suite passes `-p packages/primitives/tsconfig.spec.json`. **A LIVE CONTAINMENT BUG surfaced mid-build and the orchestrator's own measurement had been wrong:** `fs.cpSync` with default `verbatimSymlinks:false` RESOLVES relative links against the SOURCE and writes absolute paths into the copy -- the first real radix grade failed with 8,170 links resolving back into the borrowed repo, i.e. the "disposable copy" had become a live path into a third-party repo. Caught by `escapingLinks`, fixed with `verbatimSymlinks:true`. Code review then found **1 Critical** (`escapingLinks` never `lstat`ed its own destination ROOT -- `readdirSync` follows a directory link, and `copyToolchainPaths` gated on `existsSync` which also follows; a junction-sourced toolchain path yielded a worktree with a live outside path while the guard reported clean) + 7 Important. All fixed across 11 atomic commits, including CUTTING a diagnosis clause from the RXF prompt that was a one-grep instruction for deriving the very tokens its forbidden list blocks. gsd-verifier ran **bisect safety IN FULL** -- 15 distinct trees, 45/45 checks exit 0, ZERO skips, ~57 min -- and proved CR-01 discriminates by importing pre-fix vs HEAD functions on identical input (pre-fix: no throw, dest created, `escapingLinks` returns `[]`). Four borrowed repos pristine; the owner's `radix-ng/primitives` checkout never opened. `plugins/lz-tdd` + `run-e2e.mjs` zero files. Zero metered spend. See quick/260726-g69. |
| 2026-07-26 | relocate-grading-worktree | complete | Grading worktree derived onto the target repo's OWN volume. **Stated premise FALSIFIED by same-session A/B** -- worth 27%, not the removal it was billed as; cost is dominated by FILE COUNT, not the volume boundary. Established the rule that copy-cost claims need a same-session A/B (the same copy measured 482 s one day and 741 s the next). Real value is robustness: derived per target, overridable, refused inside a checkout, loud when off-volume. Found that `a.startsWith(b + path.sep)` is WRONG at a volume root. See quick/260726-relocate-grading-worktree/REPORT.md. |
| 2026-07-26 | wire-two-measured-red-apply-targets-as-n | complete (validated, 1 target BLOCKED) | Wired new RED apply suites + armed the GRC anchor. SHIPPED: per-target runner/typecheck config in grade-red (`<reportFile>`, `runner_path_base`, `typecheck.args/prebuild`, all absent-by-default so other suites are unaffected); multi-suite tabulation with a fail-closed colliding-cell guard; the **srvx** out-of-domain control suite (pin 55d90b3, canary-green: `genuinely_red` via vitest@4.1.10 through `<reportFile>` + a `compile_error` negative control, 4 new tsc errors); **GRC anchor ARMED** via `arm-anchor.mjs` in the throwaway checkout only. The previously-UNVERIFIED assumption is now MEASURED TRUE: vitest 0.28.5 bare (no update flag, no `--ci`) exits 0 in 2626 ms with `Snapshots 2 written`. New `suite.requireExplicitApplyBase` makes `gradeRun` THROW when `E2E_APPLY_BASE` is unset -- closing a silent-fallback hole the plan-checker found (run-e2e had an ahead-check; grade-red had none, so a forgotten export at GRADING time would have silently graded the unarmed base and defeated the arming). Commits 8a58cf2/074e8d8/748bd97/5668693/a3f01a5, merge 95872f2. **BLOCKED: ngbracket/ngx-layout.** Its own `layout-align.spec.ts` cannot collect at the declared upstream pin daeb01f (`numTotalTests: 0`, `Missing "./_private-utils" specifier`) -- the library self-references by package name and the pin's `exports` map holds only `./mq`/`./_mq`. Swapping in `vitest-base.config.ts` alone makes the same worktree at the same pin run 33 passed, but that commit (5b16200) exists ONLY on a fork branch; upstream/main == origin/main == the pin, so NO upstream revision can run this library's tests. TARGETS.md's "33 passed" was real but measured at the fork branch tip, not the pin -- caught by the plan's measure-first step. USER DECISION 2026-07-26: find a DIFFERENT in-domain discriminator (do not re-pin to the fork, do not arm the target's test config). Also measured: ngx-layout's per-grade toolchain copy is 482 s + 123 s remove (~175x the kata) because it crosses volumes -- USER DECISION: relocate the grading worktree to the same volume before any such target lands. Two by-products kept: the Angular JSON report shape is Jest-compatible, and the correct flag is `--output-file` (dash-case; the schema's `outputFile` is rejected). Battery 95.7-116.4 s (was ~70 s), all 7 verification commands exit 0, three borrowed repos pristine, `plugins/lz-tdd` + `run-e2e.mjs` zero files touched, zero metered spend. See quick/260725-wpu. |
| 2026-07-25 | audit-and-triage-all-findings-then-addre | complete (validated) | Audited + triaged 5 candidate findings against the Phase-21 RED apply instrument (`.claude/skills/lz-red-workspace/`, NON-shipped), then fixed what survived, one atomic commit each. TRIAGE: F1/F2/F3/F5 CONFIRMED, **F4 REJECTED** -- the `--strict`+`es5` false-`compile_error` risk does not exist (`@types/node` carries `/// <reference lib="es2020" />` and the kata sets no `types`, so all four named methods give `newErrors=0`), and the proposed `--lib es2023` remedy is actively DANGEROUS (one TS6046 lands in BOTH differential runs, zeroing `newErrors` for every input incl. a deliberately type-broken spec). **F1 was worse than reported:** global tsc 6.0.3 aborts on the kata tsconfig at parse (TS5107/TS5101), so baseline and with-test error sets were identical and D-06 clause 1 silently PASSED a type-broken spec. **F2 empirically:** `npx jest test/vitest/*.spec.ts --json` emits 0-byte stdout, so `parseRunnerJson` threw and no `red-grade.json` was written -- every such grade hard-failed. Executor DEVIATED from the plan's jest hard-lock (correctly): the shipped lz-red skill is Vitest-flavoured, so a jest lock would have scored the two skill-bearing arms `no_tests` for a folder choice the skill encourages -- an arm-biased artifact; runner selection is now keyed on the produced test's path and the prompt pins `test/vitest/`. Code review (gsd-code-reviewer, thorough) then found **3 Critical / 6 Important / 8 Suggestion** -- CR-01 the `node_modules` junction made `git apply` a WRITE PATH into the borrowed third-party kata (measured: modify + new-file hunks landed in the real tree); CR-02/CR-03 the no-tests signal was matched against echoed SOURCE, so the model under test could steer its own verdict (measured: a `// no tests found` comment flipped the verdict). All 3 Criticals + all 6 Importants + all 8 Suggestions fixed in a second pass (10 commits). CR-01 containment derives paths from `git apply --numstat -z` PLUS raw header scanning, because numstat reports a rename by destination only, hiding a `rename from <kata path>` that DELETES from the borrowed tree. gsd-verifier: 6/6 must-haves, **bisect safety 14/14 commits battery-GREEN** (each checked out detached), CR-01 containment holds against 12 adversarial shapes. Kata left pristine (clean, 1 worktree, 308 node_modules); `plugins/lz-tdd` zero files touched; zero metered spend. **2 items human-gated** (see Blockers): a live RUNTIME write path via the junction, and IM-03/IM-04 shipped without anti-regression tests. See quick/260725-63f. |
| 2026-07-26 | adopt-angular-typechecker-for-the-radix- | complete (validated) | **SETTLED the JestMatchers question Phase 21 paused on, DECIDED the RXF verdict, and switched the radix cells to `angular-typechecker` (atc).** Root cause is NOT the `types` array -- that premise is **FALSIFIED**: jest-dom's types DO load. `@types/jest-axe` opens with a triple-slash `reference types="jest"`, pulling in `@types/jest`, whose `expect` returns `JestMatchers<T>` -- a type `@testing-library/jest-dom/vitest` never augments (it augments vitest's `Assertion`). Proven with `tsc --explainFiles`. Also verified `packages/primitives/tsconfig.spec.json` IS the config the runner compiles with (tagged Analog v2.6.1 `plugin-config.ts:56-58`, `isTest` from `VITEST`) but `disableTypeChecking` defaults TRUE and masks semantic diagnostics off, and NOTHING in radix typechecks specs (`useInferencePlugins:false`, no `plugins` array, no `typecheck` target, CI builds via `tsconfig.lib`, ESLint not type-aware) -- which is why 55 errors sat unnoticed on a maintained default branch. **The differential typecheck was PROVEN LOAD-BEARING** by a counterfactual through the real exported `classify()` on identical runner input (house dead-end-copy convention, no guard-disabling flag): WITH it `compile_error`/pass=false, WITHOUT it `genuinely_red`/**pass=TRUE** -- so `wrong_reason` does NOT cover the type-broken canary and dropping the typecheck was off the table. **OWNER DECISION: RXF's `compile_error` STANDS** -- no matcher allowlist, no baseline-keyed noise rule, no target-specific tolerance; the accepted consequence (jest-dom matcher choice partly decides RXF grading) is recorded as a RUN-GATE residual instead of engineered away. **atc adopted for RXF+RXL ONLY** (GRC/SRVC `targets.json` byte-identical, verified by empty diff; absent `typecheck.checker` defaults to `tsc`) because tsc is structurally BLIND to Angular template diagnostics -- MEASURED same-session on the identical project and tsconfig: tsc 55 errors / 4.3-4.5 s per pass and **ZERO** Angular-coded, atc 80 diagnostics (73 error / 7 warning) / 9.0-9.9 s per pass including **15 Angular** (NG8113 x7, NG8007 x7, NG8022 x1). radix's own specs define inline misuse-host templates, so a template-broken produced test used to pass the differential CLEAN while still throwing an honest-looking assertion failure -- the same false-pass class the counterfactual proved the gate exists to close, in a place tsc cannot see. Payload shape confirmed FROM the payload before writing the normalizer: `code` is already prefixed (`TS2339`/`NG8007`/`ATC90001`) and `file` already repo-relative, so no prefixing and no relativization -- the plan's earlier draft would have emitted `TSTS2339`. **The plan-checker round paid for itself:** it found that atc synthesizes its OWN file-less config-level faults (`ZERO_ROOT_NAMES` 90001, `REFERENCE_NOT_FOUND` 90002 -> `ATC90001`/`ATC90002`) which `isConfigLevelTscError`'s `TS5xxx/6xxx` gate can never match, so an identical fault in both differential passes would cancel to `newErrors:0` -- a clean verdict for a run that checked ZERO root names, exactly the hazard A-1 exists to close and a truth the plan asserted without delivering. Closed by treating any FILE-LESS atc diagnostic as config-level BY CONSTRUCTION (no code enumeration; atc's own `filter-diagnostics.ts` already never suppresses file-less, and its source anticipates a future 90003), with `isConfigLevelTscError` left BYTE-UNCHANGED for the tsc path. Config-fault capture measured `rootNamesCount 0` with TWO file-less errors -- `ATC90001` **and `TS18002`**, the latter also outside the tsc gate. False-positive direction measured: ZERO of the 73 healthy error records is file-less. **Three canaries prove discrimination:** `canary-rdxf-compile` still `compile_error` (TS2322); NEW `canary-rdxf-template` adds 1 NG8007 under atc while a MEASURED tsc pass on the SAME spec adds **0** (the hole, demonstrated); NEW `canary-rdxf-append` is the suite's FIRST append-onto-a-dirty-file fixture -- it shifts all eight calendar jest-dom diagnostics by a line and yields **0 NEW under the shipped multiset vs 8 NEW under a raw positioned diff**, pinning the position-insensitivity fix that a metered pilot had to surface. Differential re-priced ~7.8 s -> ~19 s per radix grade. Full `selfcheck-red.mjs` exited 0 **twice** (process status captured, not inferred), 395-405 s, ELEVEN fabricated runDirs, 4 radix `canary OK`, ZERO skips. gsd-verifier **PASSED 12/12**, having byte-diffed `isConfigLevelTscError`/`tscErrorIdentity`/`newTscErrorsOrThrow` against pre-task HEAD and independently `git apply --check`ed both new canary patches against the real pin. Commits `fc174c7` (feat) / `7ade70a` (test) / `9794e90` (docs). DEVIATION: the plan named a phase-level `.continue-here.md` that `.gitignore:22` ignores at any depth, so it was invisible in the worktree and its verify clause would have false-passed either way; the tracked `.planning/.continue-here.md` was updated by the executor and the local gitignored phase file by the orchestrator. Six borrowed repos clean (incl. `analogjs/analog` restored to the owner's exact prior WIP after being read at tag v2.6.1). `plugins/lz-tdd` zero files. Zero metered spend. See quick/260726-uqn + `21-ATC-ADOPTION.md`. |
| 2026-07-17 | simplify-lz-refactor-eval-harness-remove | complete (validated) | /simplify pass over the NON-shipped eval harness (.mjs under `.claude/skills/lz-refactor-workspace/`): 4 parallel cleanup agents (reuse/simplification/efficiency/altitude), all findings triaged. Efficiency clean. APPLIED 3 pure dead-code/no-op wins, one atomic bisect-safe commit each -- `9e1adf6` drop unused `slugFor` in check-functional; `693e37c` remove permanently-empty `WEB_EXAMPLE` Set + unreachable branch (collapse to `if (hasWebExample)`) in check-catalog; `629e0dc` replace no-op `path.join(dirname,basename)` round-trip with `args.out` in grade-run -- via `/gsd-quick --validate`. SKIPPED the cross-file extractions (checker-common 11-way report/isDir/walkMd/collectLeaves, anchors/passk/nameRe lib lifts, run-recall/run-spec twins, gof/extra-patterns merge, parseArgs) as YAGNI on shipped-milestone throwaway tooling with deliberate drift-guard selfchecks; the divergent `readmeRowsBySlug` regex is harmless today (no README uses `./` or `#anchor` link forms) and its real fix IS the skipped lib extraction. Full battery GREEN (`npm run check` exit 0 + `grade-run --selfcheck`); plan-check PASSED 1st iter; gsd-verifier PASSED 4/4 (verified against source + git). ASCII-clean, maintainer gmail identity, no shipped-skill touch. See quick/260717-sbz. |

| 2026-07-28 | build-the-lz-red-forcing-function-probe- | complete (probe NOT built; blocking defect found + specified, NOT applied) | Asked to run the forcing-function probe; the research step found a BLOCKER that outranks it, so the probe was never built and nothing metered ran. **Defect: `lz-red` SKILL.md step 2 blesses stopping at a reference to a not-yet-defined symbol while step 5 forbids exactly that and demands an AssertionError; the D-06 gate implements step 5's side, so the skill can steer a model into the state its own gate fails.** Reachability MEASURED: 3 of 9 RXL runs reasoned from the step-2 doctrine and **0 of 3 baseline runs did** -- it appears only where the skill was loaded. THREE oracle consultations (zero spend) settled: no owned source requires the red to be an assertion failure (unanimous, so step 5's absolute is unsupported); the sources DO support the test CARRYING a discriminating assertion; whether a compile error counts as the red in a language that cannot run is UNADJUDICATED by all three, so it is lz-red's call and needs the `no-oracle` tag. Corrected an error made in-task: Beck IS owned via written content (Canon TDD). Store gap recorded: Beck's 2002 TDD book is the keystroke authority here and is held summary-only. FIX DRAFTED TWICE, REVIEWED TWICE, REVERTED BOTH TIMES -- `plugins/lz-tdd/` is byte-unchanged. Four proposals died, each to a gate rather than inspection: (1) gate precedence rule, killed by the negative control (`canary-compile` has `attributed_failures: 1`, so it would flip a control to pass); (2) missing-symbol exemption, killed by Beck's doctrine; (3) "step 5 unfaithful / step 2 faithful", killed by the transcripts -- both steps are partly wrong; (4) the execution criterion, killed EMPIRICALLY by the second reviewer, which ran the repo's own grader (throwing stub -> `wrong_reason`) and showed the criterion is factually wrong for Vitest + TS, where types are erased so an unresolved identifier throws INSIDE the body. The right line is the COMPILE axis, which the pre-change wording already had; only the assertion absolute was wrong. Gate stays as-is and Phase-21 numbers STAND (its strictness is a deliberate eval-design choice, recorded as such, never doctrinal fidelity). 7-item fix spec preserved in `260728-1pj-FINDINGS.md` section 6 -- implement it fresh, do not re-derive. See quick/260728-1pj. |
| 2026-07-28 | test-double-taxonomy-and-red-criterion-d | merged (c7a452d) then SUPERSEDED -- its acceptance gate found ten blocking defects | Authored the cross-author test-double taxonomy (three byte-identical copies under lz-red / lz-refactor / lz-tpp), the red-criterion doctrine, and four provenance fixes. Merged gate-green, then the MANDATORY unbiased review found **ten blocking defects**, the worst being that the document **attributed to Gerard Meszaros a mapping he never made** -- it claimed he equates his canned-answer double to a Beck term. The owner settled it against the PRINT book: Beck's column is blank in EVERY row of the terminology cross-reference, and since eight other source columns are filled, the mapping simply does not exist. The authority-denial built on that fabrication went with it. Second-worst: the document's own table FALSIFIED its central exhaustive negative -- it asserted a cell was named by no author while five of its own rows sat in that cell. Also coined a term (`signature skeleton`) the owner then struck: no invented vocabulary. Six green checkers had passed the defective version at 12/12, which is why the battery is not the gate. Remediated by 260728-wev. See quick/260728-j9m. |
| 2026-07-28 | revise-test-double-taxonomy-drop-coined- | merged (1d1474b) then SUPERSEDED -- a THREE-reviewer gate returned DO NOT ACCEPT | Remediation of 260728-j9m: dropped the coined term, re-axed the document on three axes (where the artifact lives / what it stands in for / lifetime), removed the fabricated mapping, and reframed Meszaros as the collision's corroborating authority. Executed instrument-first: **all 17 guards PROVEN to fail at baseline** before any content edit, which caught the executor's own author reproducing banned phrasing verbatim. Battery 132 -> 146 checks, re-verified in the MAIN checkout not just the worktree. THEN ITS OWN GATE REJECTED IT -- two content reviewers (one wholly unprimed) plus an instrument auditor returned DO NOT ACCEPT, DO NOT ACCEPT, TRUSTWORTHY WITH GAPS: **four blocking, ten important, seven minor.** Headline: the revision REPRODUCED the defect class it existed to remove, inverted -- it asserted a cell was POPULATED where its own table shows zero rows, having previously asserted EMPTY where the table showed five. Also: the headline naming recommendation was uncitable under the document's own citability rule (all six rows in the recommended cell are `Uses`, zero `Defines`); the degraded-scan rule contradicted the central argument; and the replacement paragraph still carried the chronology it was ordered to shed (`postdates` plus three priority dates). Instrument audit: **nine of seventeen guards weak, and two reproduce the very "needle outlives its subject" defect this round existed to fix** -- both demonstrated by editing the named row and watching the guard still pass. The unprimed reviewer found the most, including two blocking defects neither other reviewer saw. Remediated by 260729-2ig. See quick/260728-wev. |
| 2026-08-04 | per-surface-routing-assertions | complete (E1/E2/E7 verified closed + a BLOCKING fold vacuity; 12 evasions left OPEN by decision) | Owner ran `/gsd-core:quick --full --auto` on the E1/E2/E7 refactor. **The plan-checker paid for itself twice BEFORE any code:** it independently re-derived the central premise (a read-only probe measured **0 of 27** (surface,case) pairs failing under a strict per-surface predicate, so the refactor needed NO prose change), verified the regex widening across all **8** router surfaces not the 3 I checked, and then found TWO real corrections -- `[cls-02]` was the other half of E7 and my T2 didn't touch it (it PRINTED `[PASS] ... c9 claimed by refactor-step1` for a no-owner case), and my must_have about drift was FALSE because the function that actually drifted was the selftest's `coveredBy` QUANTIFICATION, not the byte-identical leaf predicates -- so `routesCase` was exported too. SHIPPED: `[cls-01]` per-surface (exactly 27 pair reports, was 9 pooled), `[cls-02]` NONE bound at ZERO claimants, `CATCHALL_CONDITION_RE` widened to the house `none of (a) through` vocabulary (anchored, zero delta measured), 4 predicates exported and imported by both gate and selftest, 13 new selftest legs. **THE UNPRIMED REVIEW THEN RETURNED NEEDS WORK -- and it CONFIRMED the requested refactor while breaking something worse.** It applied 17 mutations and could NOT defeat per-surface exhaustiveness (E1 deletion now RED naming red-step1), at-most-one, the residual marker, a heading rename, a plain over-cap append, or a literal token in a declared surface -- "the per-surface quantification really did close this". But **16 of 17 mutations left the gate GREEN**, headlined by BLOCKING-1: `foldedDescription` stopped at the first BLANK line, yet a blank line inside a YAML folded scalar is VALID and part of the value -- so one inserted blank line made the gate report **`0 chars, 1536 of headroom`** and **`banned=[]`** for an intact description carrying a banned token, and a mid-block one reported "408 of headroom" for a value **334 chars OVER** the cap. **That invalidated every description measurement I cited this session**, including the guard that "caught" my own 1551-char overshoot. CLOSED here (fold consumes the whole block scalar + a 200-char anti-vacuity FLOOR on both checks; proven against both original mutations -> `-23` and `-122` of headroom plus `keys on [tests are green | has a smell]`). **THREE OF THE STALE COMMENTS WERE MINE FROM THIS SESSION** and are corrected: I wrote "understated the budget by 250 chars" when it OVERSTATED it (the dangerous direction), called a 1508-char edit "over-cap" when 1508 is UNDER 1536, and orphaned `step1LeadIn`'s doc comment 88 lines from its function by inserting the predicates block between them. Also corrected an overclaim ("closes the evasion" -> NAMED CEILING) and a pre-existing comment asserting "four shipped catch-alls say 'otherwise ... is this skill's work'" -- measured ABSENT from `plugins/`, and it directly contradicted my own new note 460 lines above. **MY OWN FOLD FIX THEN HAD A BUG THE SELFTEST CAUGHT:** emitting an empty entry per blank line joined to a DOUBLE space, inflating every measured length by one char per blank line. Battery GREEN (gate, selftest, both workspaces, check-evals, validate + --strict), evasion suite E1/E2/E3/E4/E6/E7 CAUGHT with their own named labels + E5 GREEN as documented ceiling, `git diff --stat -- plugins/` EMPTY so no reload needed, zero metered spend. **12 evasions LEFT OPEN with exact reproductions** in `260804-jay-deferred-items.md` -- the sweep-rule citation check is TAUTOLOGICAL (`"changing behavior"` matches `"without changing behavior"`, so its destination set holds all three skills and the check collapses to "some sentence contains `(step 1)`"); FIVE of EIGHT router surfaces carry no correctness assertion; `owns()` reads only `destinations[0]`; the declared residual can claim everything; all three `## Two modes` gates fail to classify most of what their own step 1 claims. NOT fixed because this repo's record is that consecutive hand-patching rounds each add a defect -- proven again here three times, all mine, none caught by me. See quick/260804-jay. |
| 2026-08-04 | close-the-four-unprimed-review-findings- | complete (3 further evasions closed; 4 left OPEN by decision) | Closed ALL of 260804-hbv's review findings (D1, D2, D3, D4a-e) at ZERO spend, batched so every description edit rides the already-owed EVL-01 Round B. Owner chose the FULL scope including D3, which OVERTURNS gsd-verifier's "omission, not contradiction" ruling on 22-VERIFICATION item 3 in favour of the reviewer's argument that a single-surface router must not depend on a SIBLING's exclusion to win its own case. **INSTRUMENT-FIRST, and the RED baseline was exactly the 3 predicted failures** (`step-1 lead-in -- tpp-step1 -- keys on [all prior tests green]`; `description single-axis -- lz-red` and `-- lz-refactor -- keys on [no test is failing yet]`), with the new lead-in check DISCRIMINATING rather than blanket-failing (passed refactor-step1 + red-step1 in the same run). Widened TEST_STATE_TOKENS with the SEMANTIC variant (17->19; the literal list missed `no test is failing yet` live in TWO shipped descriptions while reporting banned=[]); added exported `step1LeadIn` + a `[cls-03] step-1 lead-in` check closing the blind spot where `letteredChunks` discards `parts[0]`; 6 new selftest assertions. Prose: dropped both state conjuncts, moved lz-tpp's green-phase precondition out of step 1 into its own step REWORDED off the banned phrase (`no unrelated test red` -- relocating it would have been evading the guard just built; steps renumbered 2-7 -> 3-8), lz-refactor's description now claims test-file code, `## Two modes` now classifies c1, tiebreak + destinations added, funded by dropping a redundant example quote that was also the c9 over-capture vector. **THREE THINGS CAUGHT ME:** the budget guard flagged my own edit at 1551, 15 OVER cap (second catch in two tasks, after 1508); the exact-equality export roster fired on the new export; and my own selftest expectation was wrong, not the code (`numberedItem` consumes the `1. ` marker). **THEN THE SAME BLIND-SPOT SHAPE APPEARED A FOURTH TIME** -- the unprimed review of THIS work proved 7 gate evasions, one of them adjacent to the guard I had just built (prose BETWEEN the heading and item 1, also discarded by `numberedItem`), plus a later numbered step and a narrative sentence naming no slug. Closed the CLASS not the instance: new `[cls-03] whole-section single-axis` over all 11 surfaces PRE-filter; all three evasions now mutation-proven RED, zero false positives at HEAD. Battery GREEN by exit code with positive controls (selftest, both workspaces, check-evals, validate + --strict, selfcheck-red exit 0 and byte-unchanged per D-22); lead-in guard mutation-proven both directions with sha256-identical restore. Descriptions lz-red 1466 / lz-tpp 1139 / lz-refactor **1495 (only 41 free)**. **THE EXIT-CODE TRAP FIRED TWICE MORE AND WAS CAUGHT BOTH TIMES:** `rg` exited 2 on a `/tmp` path Git Bash created (indistinguishable from no-match on output alone), and a `sed` mutation silently failed because its anchor spanned a line wrap, making the gate read GREEN while proving nothing -- always verify the mutation LANDED before trusting the result. Review verdict NEEDS WORK, directed at the INSTRUMENT not the shipped text (reviewer confirmed all 9 cases correct at both tiers, no handoff-only routing, ASCII + email clean, numbering sound). FOUR evasions left OPEN by deliberate decision -- E1 pooled-branch deletion, E2 house-vocabulary catch-all, E7 captured residual reported as PASS (all ONE root cause: assertions quantified over a pooled list instead of per surface), plus E5 the inherent literal-blocklist ceiling -- because this repo's record is that consecutive hand-patching rounds each introduce a fresh instance of the class they repair. Full reproductions in `260804-hwy-deferred-items.md`. PENDING: `/reload-plugins`. See quick/260804-hwy. |
| 2026-08-04 | close-phase-22-description-completeness- | complete | Closed the Phase 22 description-completeness item at ZERO spend, timed to ride the already-owed EVL-01 Round B rather than force a second one. ONE sentence added to `lz-refactor`'s folded `description` ("Use it also when a developer has just finished making a test pass and asks what now."), giving corpus case c1 a DIRECT description-level owner instead of arriving only because `lz-tpp` lexically mis-loads on "test pass" and hands off. `lz-red` + `lz-tpp` byte-unchanged. **The first draft was replaced on MEASUREMENT, not taste:** it hit 1508 chars (28 headroom, thinner than lz-red's already-flagged 114) AND missed the corpus's own literal matchTokens, saying "finishes"/"what to do now" where `rgr-cases.json` c1 declares `["finished", "test pass", "what now"]` -- the description is a lexical trigger surface, so token overlap is the mechanism. Shipped wording carries all three verbatim at 1476 (60 headroom). **Corrected two stale figures the handoff carried:** lz-refactor was 1391 not 1369, lz-tpp is 1000 not 840, so the real budget was 145 chars not 167. Battery GREEN by EXIT CODE with positive controls throughout (banned-token detector proven 2/2 on planted phrases; absence checks distinguished exit 1 from exit 2): routing gate exit 0 / 9 cases / 11 surfaces, workspace battery, check-evals 24 queries, `claude plugin validate .` + `--strict`. **Mandatory UNPRIMED review PASS WITH SUGGESTIONS** -- given no history and no diff, it independently confirmed c1 now has "one clear owner ... near-verbatim" and re-folded all three descriptions agreeing with every number. It also found FOUR out-of-scope items, NONE caused by this edit, two being the phase's own D-03 axis still live behind a green gate: `no test is failing yet` in TWO shipped descriptions (semantic, so the literal ban list misses it -- proven both directions), and the LITERAL banned token `all prior tests green` in lz-tpp step 1 sitting in a NEW parser blind spot (`letteredChunks` discards `parts[0]`, the lead-in before branch `a.` -- the same shape as the intro-prose hole Phase 22 just closed, and closing that one did not close this). Recorded in `260804-hbv-deferred-items.md` with sequencing, surfaced to the owner rather than absorbed. PENDING: `/reload-plugins` (committed is not live). See quick/260804-hbv. |
| 2026-07-29 | remediate-the-test-double-taxonomy-after | merged (177a92d) NOT ACCEPTED -- gate returned ACCEPT WITH FIXES plus TRUSTWORTHY WITH GAPS | Second remediation, run unattended. **The instrument-first discipline held and is the transferable result:** 172 emitted checks PREDICTED from inventory before the run then measured exactly; 20 guards RED at baseline each with a file:line; 14 invariant-GREEN each with a fixture set proving pristine passes, mutation fails, empty fails, and for a strengthened guard that the OLD needle passes the same evasion; zero guards carrying neither proof; zero weakened to manufacture one. An independent audit reproduced ALL 20 RED claims with verbatim FAIL strings, found no guard misfiled between the two proof kinds, and confirmed the six row-scoped guards genuinely close their defects -- decoy prose is now STRUCTURALLY unreachable because the parser only reads pipe-leading rows of the right width. Roster gate verified exact-equality strong across 8 scenarios incl. the short swap; byte-identity 9/9 across three positions. Three guards caught the executor mid-task, twice on the per-line wrap hazard it had been warned about, and once where it DECLINED to re-pin a count rather than soften a guard. **Then the orchestrator found a banned chronology construction had survived** -- because the CONTEXT.md it designated as the authority omitted a requirement its own task brief carried, so planner, checker and executor all validated conformance to an incomplete authority and none could see the omission. Closed by a gap task (7726c76, 177a92d) that needed TWO guards, since multi-word needles cannot narrow to single tokens without false-failing live prose, and a per-line needle misses a wrapped phrase. Battery green 175/175. **THE GATE THEN REJECTED IT: 2 blocking, 15 important, 10 minor.** Blocker 1: a qualifier marked NOT OPTIONAL points at sources that do not carry it, while the dependents name it correctly. Blocker 2 is the THIRD instance of one class -- a claim falsified by the document's own table -- and each instance arrived IN THE FIX for the previous one (unnamed-with-five-rows, then populated-with-zero-rows, now collides-when-the-table-says-one-cell). **Loop STOPPED rather than run a fourth round unattended**, because hand-patching is the demonstrated source of the next instance. Recommendation recorded: build a guard that DERIVES survey verdicts from the parsed table instead of editing the verdict, closing the class rather than its third instance. Audit also found one trivially-evadable NEW guard (delete a cell's pipe and the battery stays green while ~21 rows go invisible to the instrument), refuted two author claims by measurement, and confirmed all four holes the executors reported against themselves -- finding a working fix for one via allowlist-inversion by occurrence count, 5/5 caught with zero false-fails. Also flagged: this round DELETED a hard rule that was guarding a live defect, traceable to the split ruling made on the orchestrator's framing -- the owner's call to re-open. Unpushed, untagged, unreleased. See 260729-2ig-ACCEPTANCE-REVIEW.md. |

## Session Continuity

Last session: 2026-12-09 (PR #3 merged, repository transfer, tag and Release, milestone close on branch
`gsd/tddux-0.1.0-complete-milestone`, which reaches `main` through a draft PR)
Stopped at: tddux@0.1.0 archived -- next is `/gsd-new-milestone` for tddux@0.1.1
Earlier session: 2026-11-29 (resumed on Lars's word, AFK; rulings in
.planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-RULINGS.md, run log in git history)
Stopped at: Milestone review round done, PR #3 updated, CI green -- waiting for Lars to merge PR #3
Resume file: none (HANDOFF.json and .continue-here.md retired at resume)
Earlier session: 2026-11-25 (AFK run, `/gsd-plan-phase 22.1`; log in .planning/afk/afk-run-2026-11-25.md)
Earlier: Phase 22.1 context gathered (31d105d); D-11 settled by Lars ("D-11, which suites get ported: OK", option B).
Prior last session: 2026-08-04 (resume-work -- BOTH zero-spend items DONE, plus a cascaded third task; the
two metered rounds are the ONLY remaining blockers and neither is approved)
Progress this session, 7 commits, ZERO metered spend: (1) quick 260804-hbv closed the
description-completeness item (2f13036, c828cfd); (2) its mandatory unprimed review surfaced four
findings, the owner approved closing ALL of them -- explicitly OVERTURNING gsd-verifier's
"omission not contradiction" ruling on item 3 -- and quick 260804-hwy closed those plus three further
gate evasions (6587d65, 53188cb, 94dbb3b); (3) the Round-A ROLLUP gap is CLOSED (8fa406d) -- the
tabulator and `merge-judge --verify` now both reach `e2e-rgr-routing`, each proven in BOTH directions
with negative controls, and RUN-GATE.md's KNOWN GAPS now carries a CLOSED banner with corrected
commands. So Round A can now be tabulated mechanically rather than by hand.
`/reload-plugins` DISCHARGED 2026-08-04 -- the owner ran it (15 plugins / 73 skills / 97 agents
reloaded), so all four shipped SKILL.md edits across the two tasks are LIVE, not merely committed.
That also means the three edited `description` fields the owed EVL-01 Round B measures are now the
ones actually loaded, so Round B is measurable whenever it is approved.
OPEN by deliberate decision: four PROVEN gate evasions in `260804-hwy-deferred-items.md` (E1 pooled
branch deletion, E2 house-vocabulary catch-all, E7 captured residual printed as PASS -- all one root
cause, assertions quantified over a pooled list instead of per surface -- plus E5, the inherent
literal-blocklist ceiling). Each is recorded with the exact mutation that demonstrates it, so those
mutations are the acceptance suite for whoever closes them. NOT closed here because this repo's record
is that consecutive hand-patching rounds each introduce a fresh instance of the class they repair.
Prior last session: 2026-08-04 (resume-work -- owner chose the ZERO-SPEND items before any metered round)
Stopped at: Phase 22 stays BUILD-complete and HALTED. At the resume gate the owner selected "close the
two zero-spend items first", so neither metered round is approved and nothing metered has run. The two
items, both routed through `/gsd-quick`: (1) DESCRIPTION COMPLETENESS -- `lz-refactor`'s `description`
gains the post-green trigger, so corpus case c1 ("I just finished making a test pass. What now?") has a
direct description-level owner instead of arriving only because `lz-tpp` lexically mis-loads on "test
pass" and hands off. Scope narrowed by reading `22-VERIFICATION.md` rather than the handoff summary:
its item 2 needs NO edit (lz-red's own exclusion clause already covers the test-file-tidy overlap, which
is an SC2/EVL-01 trigger-time concern Round B measures) and its item 3 is ruled out (the phase's own
ask-keyed "working code" vocabulary). Watch the cap: lz-red 1422 with 114 free, lz-refactor 1369,
lz-tpp 840, against 1536. Any description edit MUST land before Round B or it forces a second metered
round. (2) ROLLUP GAP -- `tabulate-mechanical-red.mjs` cannot see this suite (`discoverSuiteDirs` filters
on the `e2e-red-` prefix and `walkAllSuites` walks `results/apply` only, while the suite is deliberately
named `e2e-rgr-routing` per D-22 and is recommend-only) and `merge-judge --verify` globs a different
directory shape for a differently-named grade file. Both exported already, so the reuse path exists.
Resume file: .claude/skills/lz-red-workspace/e2e-rgr-routing/RUN-GATE.md
Prior stopped_at (2026-08-03): Phase 22 planned -- 7 plans in 5 waves, plan-checker PASSED, ready to
execute. Resume file was
.planning/phases/22-three-way-classifier-correctness-lz-refactor-lz-red/22-01-PLAN.md
Note on the tooling: `query state.planned-phase` reported `"updated": []` yet still stripped a quoted scalar AND reverted `last_activity_desc` to the superseded Phase-21 string. Repaired by hand from a pre-call snapshot. The standing rule holds -- do not trust the state verbs on this file; snapshot, run, diff, repair.
Prior stopped_at (2026-08-03): Phase 21 close-out -- results tree repaired, pilot finished under the pre-registered ceiling rule ($4.11, the ~$27 k=5 round NOT bought), both close-out audits reached BY their dedicated agents (security SECURED 9/9; nyquist PARTIAL then closed a real parity gap in test code), and EVL-03 drift reconciled by re-grading all 36 captures with zero verdict changes. Full narrative preserved in the Current Position "Prior entry" chain below and in git history at the pre-d0a8b03 revision; the state verb overwrote this field without chaining it, as the standing defect note predicts.
Prior stopped_at (2026-07-29): Session resumed from HANDOFF.json (quick task 260729-lc9, paused pre-execution). Owner ruled on the two open items: clear the plan-checker findings via REVISION ITERATION 2 (the last permitted iteration), covering ALL THIRTEEN findings (2 BLOCKER + 5 IMPORTANT + 6 MINOR), not the blockers alone. gsd-planner dispatched to revise 260729-lc9-PLAN.md in place; gsd-plan-checker re-check follows and spends iteration 2. If issues remain after it, the only options are force-proceed or abort. Nothing under plugins/ or .claude/ modified; zero spend so far this session.
Prior stopped_at (2026-07-23): HALTED at 21-04 Task-3 blocking-human run gate (metered 3-arm apply run user-gated per RUN-GATE.md; BUILD complete + GREEN, zero spend)
Prior session: 2026-07-21T08:48:11.164Z -- Completed 20-03-PLAN.md (Phase 20 build boundary; awaiting user approval for the gated eval run)
This session (2026-07-21, resume-work): resumed the paused Phase 19 close-out from HANDOFF.json and ran the three mandatory post-phase audits, each reached BY its dedicated agent (never self-certified inline): (1) /gsd-secure-phase 19 -> gsd-security-auditor SECURED, 8/8 threats closed, threats_open 0, 19-SECURITY.md (commit 8833bdf); (2) /gsd-validate-phase 19 -> gsd-nyquist-auditor GAPS-FILLED (no code-test gaps -- docs/hygiene phase), full gate battery independently re-run GREEN, 19-VALIDATION.md nyquist_compliant true (commit c75767d); (3) /gsd-extract-learnings 19 -> 19-LEARNINGS.md (7 decisions / 5 lessons / 7 patterns / 4 surprises), 23 items pooled to ~/.gsd/knowledge via the global-learnings bridge (commit 1407a68). HANDOFF.json + the Phase-19 .continue-here.md consumed. config.json (_auto_chain_active flag) deliberately left unstaged. gsd-verifier had already passed 17/17.
Superseded-2026-07-17: Resumed via HANDOFF.json -> completed the paused quick task 260716-oby (Loops/pipeline few-shot TS examples). Re-ran the mandatory review that died on the prior session limit: 2 subagents (1 unbiased, 1 primed) both PASS with 0 Critical/0 Important; applied reviewer B's cue-completeness fix; gates GREEN. Replaced the WIP pause commit with a clean docs() commit (3138bbe) -- SHIPPED on teaching merit. HANDOFF.json consumed + deleted. Ran the user-approved held-out recognition eval: **idiom_pattern 0/3=0/3, NULL lift, zero regression** (5th passive-content probe null). angular-cli restored pristine, throwaway branch deleted. 260716-oby RESOLVED. THEN, following a design discussion + web research, ran a user-approved forcing-function diagnostic (enum loop-audit directive in the prompt, k=5, same target): **idiom 0/3 control -> 5/5, all tsc --strict CLEAN + behavior-preserving + discriminating.** CORRECTION: the loop-to-pipeline miss is a DISCRETION/SALIENCE gap, NOT a judgment ceiling -- passive skill content (prose/cues/examples) is null, but an ACTIVE enumeration forcing-function flips it (prompt-level, n=1). Falsified the earlier "judgment ceiling, close it" call. See heldout-enum/RESULTS-enum.md. NEXT candidate (unrun): a SKILL-level forcing-function probe (embed a loop-audit step; test skill-alone reproduction + precision/overcorrection). Not a blocker to closing lz-tdd@0.0.2 on the current shipped skill. Inherited close still pending: /gsd-audit-milestone lz-tdd@0.0.2 then /gsd-complete-milestone lz-tdd@0.0.2 (+ user /reload-plugins to make 3138bbe live).
Resume file: .claude/skills/lz-red-workspace/e2e-red-gilded-rose/RUN-GATE.md
Open next: Phase 20 - Skill-Effectiveness Evals (EVL-01/02) via /gsd-discuss-phase 20 (then /gsd-plan-phase 20). After Phase 20: /gsd-audit-milestone lz-tdd@0.0.3 then /gsd-complete-milestone lz-tdd@0.0.3 + git tag/GitHub Release. Pending human action: /reload-plugins to make the live 0.0.3 lz-red tree + the shipped forcing-function edit (01208c8) live in-session. STALE checkpoint to clear (user's call): .planning/.continue-here.md queues "Follow-up #2 Beck upgrades" already completed by Phase 17.1 (verified 10/11) -- safe to delete.
Superseded Open next (2026-07-16): /gsd-audit-milestone lz-tdd@0.0.2 (user-scoped; not yet run), then /gsd-complete-milestone lz-tdd@0.0.2. All milestone phases (6-12) are complete + reconciled on disk; Phase 12's last loose end (nx sweep auto-trigger re-confirmation on HEAD) is now CLOSED (quick 260714-vmy: p8 3/3, no regression). Milestone-audit note carried from 12-VERIFICATION audit_notes: the gaps closed while base Opus 4.8@high is ALSO catalog-grade (null skill output-delta); the skill's robust value is auto-trigger (proven) + a narrow reference edge. CLEANUP: nx throwaway branch lz-refactor-e2e-smoke left with run-3 edits (pristine 23.0.x intact) -- operator restores per quick/260714-vmy SUMMARY.

## Operator Next Steps

- tddux@0.1.0 is closed (2026-12-09). Next: Lars merges the milestone-close draft PR, then `/gsd-new-milestone` for
  tddux@0.1.1 (Active list in PROJECT.md). The close order below is done.

- Milestone tddux@0.1.0 close order after phase 23.2 (Lars, 2026-12-07, verbatim "1: OK" to swapping mutation
  testing ahead of the review round): (1) `/gsd-audit-milestone` and any gap phases; (2) mutation testing to 100 in
  the Evals mutation CI workflow; (3) the `/lars-review` round over the final code (`/thermos`,
  `/open-code-review:delegate-review`, `/security-review`, `/security-audit:security-audit`); (4) a last CI run so the
  review fixes keep mutation at 100; (5) the draft PR to `main` with `.planning/`, merge only on Lars's yes.

- Phase 9 is CLOSED: 4/4 plans (09-01 instrument-first harness incl. IN-02 retired + check-backing gate;
  09-02 inline coach decision procedure in SKILL.md; 09-03 three no-oracle Beck/Feathers refs; 09-04 D-06
  Beck pointers + finalize gate). Full battery GREEN + typecheck + claude plugin validate . PASS.
  gsd-verifier 9/9 SATISFIED (09-VERIFICATION), secure-phase 9/9 threats CLOSED (09-SECURITY),
  validate-phase nyquist_compliant 0 gaps (09-VALIDATION), 09-LEARNINGS extracted (22 items) + all 22
  pooled to the global store (~/.gsd/knowledge/, features.global_learnings=true). CCH-01..06 + PRIN-01..03
  all closed. skill-reviewer PASS-with-suggestions (routing-example + DST-04 seam + internal-ID-leak fixes
  applied). Artifacts: 09-VERIFICATION.md, 09-SECURITY.md, 09-VALIDATION.md, 09-LEARNINGS.md, 09-0N-SUMMARY.md.

- Next: `/gsd-plan-phase 10` (distribution -- the public-ship phase for the lz-refactor skill). Phases 6-9
  of milestone lz-tdd@0.0.2 are done; 10 (distribution) and 11 (evals, incl. EVL-02 empirical coach routing)
  remain.

- Optional: `/gsd-audit-milestone` is still premature (milestone lz-tdd@0.0.2 spans phases 6-11; 4/6 done).
