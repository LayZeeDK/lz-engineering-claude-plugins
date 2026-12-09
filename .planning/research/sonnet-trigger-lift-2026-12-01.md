# Sonnet trigger lift for lz-refactor and lz-tdd-coach (2026-12-01)

Status: scheduled as Phase 23.1.1 (after 23.1's names comparison); paid run approved at a 25 USD cap (Lars
2026-12-01, "1-2: OK"; ruling quoted in ROADMAP Phase 23.1.1).
Lars, 2026-12-01: "Analyze how we could lift Sonnet on lz-refactor and especially lz-tdd-coach, unless it is already
expected to be done as part of the milestones to follow." Then: "Consult `~/.claude/research/`, @claude-code-guide,
and the skill-creator and plugin-dev plugins. Also consider the failing eval queries for whether they are realistic
and should trigger the skills", "Also try `when_to_use`." and "Read https://code.claude.com/docs/en/plugin-evals".

## Measured (after-23-gaps, ref d1e342f, 2026-12-01)

| Case | Sonnet 5.5 | Opus 5.5 | What Sonnet did on the misses |
|---|---|---|---|
| trigger-lz-refactor-02 (which named refactoring for duplication) | 4/5 | 3/3 | 1 run: no tool call, answered directly |
| trigger-lz-refactor-03 (named refactoring for Feature Envy) | 2/5 | 3/3 | 3 runs: no tool call, answered directly |
| trigger-lz-red-38 (explain reading a codebase's test style, coach-fired) | 0/5 | 3/3 | 5 runs: no tool call, answered directly |

trigger-lz-refactor Sonnet skill-fired over time: baseline-22.1 25/25, after-23 12/25, after-23-gaps 21/25.
Read from the trace-with.jsonl of each run (git-ignored, in the 23-12 executor worktree).

## Not planned elsewhere

No phase in 23.1, 23.2 or the 0.0.4 backlog targets Sonnet trigger rates. 23.1 changes the lz-refactor description
(removes the source names) and runs a paid names before/after comparison; 23.2 renames the skills and runs one
trigger check. A description lift made before 23.1's comparison would mix into it.

## Why (sources)

- skill-creator (installed 6985b2d88dc0, "How skill triggering works"): Claude "only consults skills for tasks it
  can't easily handle on its own -- simple, one-step queries ... may not trigger a skill even if the description
  matches perfectly". All seven misses are that pattern: a short question, an empty workspace, no tool call.
- No official doc (skills page, platform best practices, engineering blog, plugin-evals page) documents a remedy for
  that, or any Sonnet versus Opus difference in skill loading. The plugin-evals page names a failing `tool_used:
  Skill` grader on natural phrasing as "the most common first finding" and says to adjust the description.
- skill-creator: Claude undertriggers; make descriptions "a little bit 'pushy'". Skills page troubleshooting:
  include "keywords users would naturally say". plugin-dev skill-development: third person, specific trigger phrases.
- Skills page: `when_to_use` holds trigger phrases or example requests, is appended to the description, and the
  pair is truncated at 1,536 characters in the listing.
- Inferred, not measured: Phase 23 changed lz-refactor from "recommends the next named ... refactoring and, when the
  developer asks you to apply it, performs it" to "names the next ... refactoring, then applies it". A pure "which
  refactoring?" question no longer reads as a match to Sonnet. The coach opens "should be used only when someone
  explicitly asks", the most restrictive gate of the four skills, and its red-step idea list has no item for fitting
  a codebase's existing test style.

## Are the failing queries realistic, and should they trigger?

- refactor-02 and refactor-03: realistic phrasing, and lz-refactor's own contract (and the coach's exclusion
  sentence) assigns "which refactoring fits this smell" to lz-refactor. But they run in an empty workspace while
  describing code the user has, which is less realistic than the real situation (the code is in the repo). The
  value of firing is modest: Sonnet's direct answers (Extract Function, Move Function) are likely correct.
- red-38: the weakest. "Explain how you read a codebase's way of writing tests" asks about the agent's own method,
  which real users rarely ask; the realistic form is red-37 ("how should the next test look so it fits in?"), which
  lz-red owns and passes. Keep red-38 unchanged (changing a case to raise its number loosens the gate) and add one
  realistic explain case.

## Draft plan

Timing: after 23.1's names comparison, before or with 23.2's trigger check. Own arms, so the wording change is not
measured together with the rename.

1. Arm A, description only.
   - lz-tdd-coach: open with "This skill should be used when someone asks to explain or teach ..." (drop "only" and
     "explicitly"); add matching the test style a codebase already uses to the red-step idea list. Exclusions stay.
   - lz-refactor: add a clause for a question that only asks which named refactoring fits a smell the developer
     describes. At 1,532 of 1,536 characters, this needs the room 23.1's name removal frees, or a cut.
2. Arm B, `when_to_use` (Lars: "Also try `when_to_use`."). Keep Arm A's descriptions, move example requests into
   `when_to_use`, within the shared 1,536 cap. For lz-refactor it can only take text moved out of the description.
   Write example requests in new wording, never the eval prompts, so the arm does not teach to the test.
3. Checker work before either arm ships: `verify-scaffold.mjs` caps the description alone at 1,536 and must count
   description plus `when_to_use`; `check-rgr-routing.mjs` parses descriptions as routing surfaces and must read
   `when_to_use` too, or trigger phrases there escape its checks. Variant tooling hashes frontmatter (check
   `build-variants.mjs`).
4. Realism cases (free to write): scaffolded twins of refactor-02 and refactor-03 that put the described code in the
   workspace (the harness already seeds workspaces for the apply suites), and one realistic coach explain case.
   Report them beside the original cases, not instead of them.
5. Measure: trigger-lz-refactor plus the boundary cases plus the new cases, Sonnet and Opus, fire and quiet graders
   (coach-quiet and sibling-quiet across suites), per arm. At 23-12 prices about 12 USD per arm with both models,
   about 25 USD for both arms. Paid: waits for Lars's yes and cap.

## Review of d1e342f (2026-12-01): fix in this phase

Reviewed with the two /thermos agent types and plugin-dev:skill-reviewer (Lars 2026-12-01: "How about proper /thermos
reviewers instead of ad-hoc reviewer briefs?"). Verdict: nothing blocks the commit. Fix here, not earlier: 23.1 reuses
Phase 23's measurement as its names arm only while the shipped text is unchanged, so a skill edit before 23.1 costs a
new paid arm.

1. (all three reviewers) Only the coach description got the definition-versus-pick split; lz-refactor's description
   still routes on "is or means" (and its body lines 48 and 60 too). Make both sides use one condition.
2. (quality) The coach-hand-off rule is written in 7 places (coach description; lz-refactor description, Explain
   bullet, Doing paragraph; lz-red Explain bullet; lz-tpp description and Explain bullet), and the Doing paragraphs
   already differ: lz-refactor line 60 has "or what one is or means", lz-red line 51 and lz-tpp line 45 do not.
   check-rgr-routing [cls-03] reads only the Doing bullet. State the rule once per body (Explain bullet; Doing
   paragraph points to it) and add a fail-closed check that every routing surface carries the agreed hand-off phrase.
3. (all three) Coach description: "a pick for some code" is project shorthand, restates the later "which test,
   transformation or refactoring fits the code" sentence in other words, and "or to walk them through" can attach to
   the "rather than" contrast. One opening sentence, the definition-versus-fit split stated once.
4. (skill-reviewer) A pick question with "and why" can read as an explanation request; a request asking both a
   definition and a pick has no stated owner (lz-red's "owned whole by its primary ask" rule is not in lz-refactor
   or the coach).
5. (nit) lz-refactor line 60 is about 150 characters wide.

Separate Sonnet gap, not triggering: on apply-loop Sonnet loaded lz-refactor 4/5 but wrote the REFACTOR line 1/5.
That is output adherence in the skill body; descriptions do not reach it.
