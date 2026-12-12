# Phase 28: One source for the step-ownership paragraph - Context

**Gathered:** 2026-12-11
**Status:** Ready for planning
**Mode:** `/gsd-discuss-phase 28 --analyze --auto` in an AFK run; every decision below is Claude's call, labelled as
such, except the quoted rulings of Lars's.

<domain>
## Phase Boundary

Two shipped-text items, the last phase of tddux@0.1.1:

- **SRC-02:** the step-ownership routing (which beat an ask belongs to and which skill owns it) is written in five
  places: the seam section of `plugins/tddux/references/red-green-refactor.md` and the step-1 tables (branches a-e)
  of the tddux-red, tddux-tpp and tddux-refactor `SKILL.md` files, plus tddux-coach's routing text. It gets one
  source or a drift guard (TD-07; 23.2-RULINGS.md 2026-12-08).
- **RED-01:** branch (a) of the three step-1 tables routes the stance, test-shape and right-reason asks the tddux-red
  description already promises, body text only (Lars, 2026-12-10, "1-2: OK"; Phase 25 D-11).

Not in scope: description changes, FUT-RED-PARA (splitting the long tddux-red paragraph), new skills, a paid eval
run without Lars's yes on its exact run.
</domain>

<decisions>
## Implementation Decisions

### Carried forward (apply unchanged)

- Instruction-file review for every shipped `SKILL.md` or reference change: the two thermos agent types plus
  `plugin-dev:skill-reviewer`, at least one with a neutral brief (Lars 2026-12-01; memory
  agent-skill-instruction-changes-need-review).
- Mutation 100 on every config at milestone end (Lars 2026-11-28); new guard code sits inside a mutation config and
  its row's `mutate`/`seen` lists stay in step (Phase 27 guard, mutation-rows.test.ts).
- Paid evals: Lars, 2026-12-11, "1-2: OK" -- the `-v2` grants smoke run runs at milestone close together with the
  RED-01 eval; RED-01's exact run (cases, models, session count) still needs his yes.
- Array methods over loops (Lars 2026-10-27); Zod for JSON narrowing (D-18 of Phase 27); erasable TypeScript, tests
  beside code, `node --test`.

### After research (Claude, 2026-12-11; 28-RESEARCH.md, Open Questions RESOLVED)

- **D-09 (Claude):** the five files are the seam in `red-green-refactor.md` (source), the three doing `SKILL.md`
  files (each with its step-1 table and its narrative section), and `tddux-red/references/three-laws-and-test-selection.md`
  (`Classify first:` paragraph). tddux-coach is a pointer, not a copy; it is out of the guard. This corrects the
  Phase Boundary above.
- **D-10 (Claude):** the guard is a new rule `tools/routing-gate/drift.ts` with its test, run inside the routing gate,
  holding an ask-class registry; each copy's class-to-owner map equals the source's minus that copy's pinned
  omissions. The seam gets one sentence split (`; an ask` to `. An ask`) so the tables match the source exactly.
- **D-11 (Claude):** RED-01 also edits tddux-red's `## Two modes` Doing-mode bullet (the mode-gate rule fails
  without it), using the research's measured tokens. Guard first, then RED-01.
- **D-12 (Claude):** the D-08 paid eval proposal is a forced-sibling arm (`/tddux:tddux-tpp` or
  `/tddux:tddux-refactor` followed by each ask, graded on tddux-red firing), since the natural trigger cases cannot
  show branch (a)'s effect; put to Lars, not run.

### SRC-02: drift guard, not one source

- **D-01 (Claude):** SRC-02 is met by a drift guard, not by deleting the copies. The step-1 tables are the text each
  skill acts on at run time; replacing them with a pointer to `red-green-refactor.md` changes what each skill reads
  before routing, which is a behaviour change SC3 rules out, and it is the placement question (variant C of the
  unrun D-08 placement A/B) that the 2026-08-04 quick plan 260804-hbv declined to settle by hand.
- **D-02 (Claude):** the copies are paraphrases, not byte copies, so the guard compares routing facts, not bytes:
  for each branch, the ask classes it names and the skill it routes to. `red-green-refactor.md`'s seam section is the
  source; each copy must carry the same ask-class-to-skill map. Research decides the extraction (reuse
  `parseRoutingBranches` and the routing gate in `.claude/skills/tddux-red-workspace/tools/routing-gate/` if it
  already reads all three tables) and whether tddux-coach's text is a fifth copy or only a pointer.
- **D-03 (Claude):** the guard runs in an existing workspace check (the red workspace's, which already runs the
  routing gate) and fails naming the file, the branch and the missing or extra ask class. Prove it with a mutation
  that removes one ask class from one copy.

### RED-01: three asks into branch (a)

- **D-04 (Claude):** add the three asks to branch (a) of all three step-1 tables and to the seam section of
  `red-green-refactor.md` (the source under D-02), worded as ask classes in the existing style: matching how the
  codebase already writes its tests (stance), how to structure a test (test shape), whether a test fails for the
  right reason. Smallest wording that routes them; no description change; FUT-RED-PARA stays deferred.
- **D-05 (Claude):** the three probe asks from 25-RESEARCH.md become routing-gate corpus cases expected at branch
  (a) / tddux-red, and the gate must go red when the new wording is removed (a removal control in the test). Each
  ask also gets a routing eval prompt in the matching `evals/` suite, committed but not run.
- **D-06 (Claude):** a description char check confirms no description changed (all three stay under 1536).

### Review and evals

- **D-07 (Claude):** one instruction-file review round over the combined shipped-text diff (D-01..D-04), after the
  guard and corpus cases are green, then fixes and a re-review until findings are cosmetic.
- **D-08 (Claude):** the RED-01 paid eval is prepared (suite, cases, models Opus 5.5 and Sonnet 5.5 per the
  eval-model rule, session count, cost estimate from the last comparable run) and put to Lars; it runs at milestone
  close with the `-v2` grants smoke run only after his yes.

### Claude's Discretion

Plan split, exact guard module name, corpus case ids, and whether the RED-01 wording lands before or after the guard
(prefer guard first so RED-01's edit is checked by it).
</decisions>

<canonical_refs>
## Canonical References

### Requirements and debt sources
- `.planning/REQUIREMENTS.md` -- SRC-02, RED-01, FUT-RED-PARA, Out of Scope table
- `.planning/ROADMAP.md` -- Phase 28 goal and success criteria
- `.planning/milestones/tddux@0.1.0-phases/23.2-tddux-identity/23.2-RULINGS.md` -- TD-07 deferral (2026-12-08)
- `.planning/quick/260804-hbv-close-phase-22-description-completeness-/260804-hbv-PLAN.md` -- router replicated,
  placement left to the D-08 A/B
- `.planning/AFK-LOG-2026-12-09.md` -- Lars's rulings of 2026-12-10 and 2026-12-11

### Prior phase decisions
- `.planning/phases/25-*/25-CONTEXT.md` D-11 and `25-RESEARCH.md` (the three probe asks, routing nowhere)
- `.planning/phases/27-eval-harness-and-security-debt/27-CONTEXT.md` D-18 (Zod), mutation-rows guard

### Shipped text
- `plugins/tddux/references/red-green-refactor.md` (seam section, lines 59-76)
- `plugins/tddux/skills/tddux-red/SKILL.md`, `tddux-tpp/SKILL.md`, `tddux-refactor/SKILL.md` (step 1, branches a-e)
- `plugins/tddux/skills/tddux-coach/SKILL.md`
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable assets
- `.claude/skills/tddux-red-workspace/tools/lib/routing/` -- `parseRoutingBranches`, routing corpus types
- `.claude/skills/tddux-red-workspace/tools/routing-gate/` -- the routing gate and its corpus
- `tools/evals` shipped-text and skill-contract checks (SC3)

### Integration points
- Workspace mutation workflow rows for the red workspace; Evals check and Workspace check CI jobs
</code_context>

<deferred>
## Deferred Ideas

- One source by placement (variant C, pointer-only step-1 tables): needs the D-08 placement A/B with a paid run.
- FUT-RED-PARA: split the long tddux-red paragraph, needs a paid eval rerun.
</deferred>
