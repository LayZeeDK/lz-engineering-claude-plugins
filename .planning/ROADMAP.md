# Roadmap: tddux

## Milestones

- [SHIPPED] **lz-tdd@0.0.1 First Release** -- Phases 1-5 (shipped 2026-07-04)
- [SHIPPED] **lz-tdd@0.0.2 lz-refactor Skill (Fowler + Kerievsky)** -- Phases 6-14 (shipped 2026-07-17)
- [SHIPPED] **tddux@0.1.0 tddux-red Skill (RED phase)** -- Phases 15-23.2.1 (shipped 2026-12-09)

## Phases

<details>
<summary>[SHIPPED] lz-tdd@0.0.1 First Release (Phases 1-5) -- 2026-07-04</summary>

- [x] Phase 1: Marketplace & Plugin Scaffold (1/1 plans) -- completed 2026-07-02
- [x] Phase 2: TPP Source Distillation (2/2 plans) -- completed 2026-07-02
- [x] Phase 3: lz-tpp Skill Authoring (3/3 plans) -- completed 2026-07-02
- [x] Phase 4: Distribution & Hygiene (1/1 plan) -- completed 2026-07-02
- [x] Phase 5: Skill Effectiveness Evals (4/4 plans) -- completed 2026-07-03

Full phase detail archived at `.planning/milestones/lz-tdd@0.0.1-ROADMAP.md`
(requirements at `.planning/milestones/lz-tdd@0.0.1-REQUIREMENTS.md`, audit at
`.planning/milestones/lz-tdd@0.0.1-MILESTONE-AUDIT.md`).

</details>

<details>
<summary>[SHIPPED] lz-tdd@0.0.2 lz-refactor Skill (Fowler + Kerievsky) (Phases 6-14) -- 2026-07-17</summary>

A single `/lz-tdd:lz-refactor` dual-mode coach + reference operationalizing Fowler's
*Refactoring* (2nd ed) and Kerievsky's *Refactoring to Patterns*, completing the
red-green-refactor seam alongside `lz-tpp`. Grew beyond the original "Phases 6-11"
line via two inserted catalog phases (8.1 GoF, 8.2 Functional) and three later
eval/comparison phases (12-14).

- [x] Phase 6: lz-refactor Skill Scaffold & Progressive Disclosure (1/1 plans) -- completed 2026-07-04
- [x] Phase 7: Fowler Catalog (Refactoring, 2nd ed) (10/10 plans) -- completed 2026-07-05
- [x] Phase 8: Kerievsky Catalog (Refactoring to Patterns) (6/6 plans) -- completed 2026-07-07
- [x] Phase 8.1: GoF Design Patterns Catalog (INSERTED) (7/7 plans) -- completed 2026-07-07
- [x] Phase 8.2: Functional Catalog (INSERTED) (6/6 plans) -- completed 2026-07-07
- [x] Phase 9: Coach Behavior & Principle-Backing (4/4 plans) -- completed 2026-07-09
- [x] Phase 10: Distribution & Hygiene (4/4 plans) -- completed 2026-07-09
- [x] Phase 11: Skill-Effectiveness Evals (4/4 plans) -- completed 2026-07-10
- [x] Phase 12: Autonomous multi-round refactoring for whole-package sweeps (3/3 plans) -- completed 2026-07-14
- [x] Phase 13: lz-refactor vs base Opus eval: book authenticity & correctness (5/5 plans) -- completed 2026-07-15
- [x] Phase 14: Compare lz-refactor to mattpocock-skills code-review skill (5/5 plans) -- completed 2026-07-15

Full phase detail archived at `.planning/milestones/lz-tdd@0.0.2-ROADMAP.md`
(requirements at `.planning/milestones/lz-tdd@0.0.2-REQUIREMENTS.md`, audit at
`.planning/milestones/lz-tdd@0.0.2-MILESTONE-AUDIT.md`).

</details>

<details>
<summary>[SHIPPED] tddux@0.1.0 tddux-red Skill (RED phase) (Phases 15-23.2.1) -- 2026-12-09</summary>

The `tddux-red` skill for the red step, then (from Phase 23) the change to skills that do their step: `tddux-red`,
`tddux-tpp` and `tddux-refactor` edit the code, run the tests and hand off to each other, and `tddux-coach` explains
and guides. Also the eval harness on `claude plugin eval` and slim `claude -p`, the rename from lz-tdd to TDDux, and
mutation score 100 in CI. Planned as Phases 15-20; grew by Phase 21 (applied eval), Phase 22 (classifier) and the
inserted 22.1-23.2.1 phases.

- [x] Phase 15: lz-red Skill Scaffold & Description Boundary -- completed 2026-07-18
- [x] Phase 16: Source Distillation & Core RED References -- completed 2026-07-19
- [x] Phase 17: Assertion Design, Stance Router & TS/Vitest Mechanics -- completed 2026-07-19
- [x] Phase 17.1: Perform Phase 16 Beck follow up (INSERTED) -- completed 2026-07-20
- [x] Phase 18: Coach Procedure & lz-tpp Seam Wiring -- completed 2026-07-20
- [x] Phase 19: Distribution & Hygiene -- completed 2026-07-20
- [x] Phase 20: Skill-Effectiveness Evals -- completed 2026-07-21
- [x] Phase 21: Applied RED Eval in Real OSS Repos (multi-dimensional, 3-arm) (INSERTED) -- completed 2026-07-23
- [x] Phase 22: Three-way classifier correctness (lz-refactor + lz-red) -- completed 2026-08-03
- [x] Phase 22.1: Eval harness on claude plugin eval and slim claude -p (INSERTED) -- completed 2026-11-28
- [x] Phase 23: Agent-as-developer conversion of lz-red, lz-tpp and lz-refactor, plus lz-tdd-coach -- completed 2026-12-01
- [x] Phase 23.1: Source-name sweep of lz-tdd (INSERTED) -- completed 2026-12-03
- [x] Phase 23.1.1: Sonnet trigger lift for lz-refactor and lz-tdd-coach (INSERTED) -- completed 2026-12-06
- [x] Phase 23.1.2: Reference-reading lift for lz-tdd skills (INSERTED) -- completed 2026-12-07
- [x] Phase 23.2: TDDux identity (INSERTED) -- completed 2026-12-08
- [x] Phase 23.2.1: Mutation score 100 for every milestone mutation config, measured in CI (INSERTED) -- completed 2026-12-08

Full phase detail archived at `.planning/milestones/tddux@0.1.0-ROADMAP.md`
(requirements at `.planning/milestones/tddux@0.1.0-REQUIREMENTS.md`, audit at
`.planning/milestones/tddux@0.1.0-MILESTONE-AUDIT.md`, review at
`.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md`).

</details>

## Backlog

Captured 2026-11-24 from `.planning/research/lz-tdd-field-triage-2026-11-24.md`; each item is a future milestone, not
sequenced. Standing ruling for any of them (Lars 2026-12-08, replacing his 2026-11-24 rule that named a pinned version
of lz-node-test's StrykerJS `node:test` runner): mutation testing of `node:test`-covered code uses the published
`@muirjs/*` packages (the `@muirjs/siryn-node-test` runner and the mutators and table-test packages that fit the code),
never Stryker's command runner. Lars, verbatim: "muirjs/muir has released npm packages that we should switch to" and
"All `@muirjs/*` packages relevant to our application (script) and test code should be applied".

### Phase 999.1: tddux@0.1.1 -- tddux-audit, tddux-review and explain-on-demand; agent-loop cost and speed (BACKLOG)

**Goal:** Add `/tddux:tddux-audit` and `/tddux:tddux-review` skills on the lz-oop pattern (read-only, route-only
SKILL.md plus auditor/reviewer agents used when the session wrote the code), carry explain-on-demand either inside them
or in a separate `tddux-coach` skill (Claude recommends the separate skill; decide at discuss), and cut agent-loop cost
and wall-clock time (triage theme A beyond A1/A2).
**Prior art to check (Lars 2026-11-25: "For the audit and review skills, consider whether any of the points in
https://github.com/LayZeeDK/thermos-claude-plugin/pull/1#pullrequestreview-5554687472 apply"; Claude's reading of
which apply, to confirm at discuss):**
- `disable-model-invocation: true` makes the Skill tool refuse the skill for the main agent and for subagents, so an
  agent that loads its rubric through Skill silently reviews without it. Preload the rubric into the auditor and
  reviewer agents with `skills:` (plugin-qualified name), and decide per skill whether Claude may invoke it on its own.
- `subagent_type` takes the plugin-qualified agent name; the bare name fails with "Agent type ... not found".
- A `tools` allowlist does not make an agent read-only (Bash still writes, commits and posts), and callers' briefs ask
  reviewers to write findings files and scratch scripts, so a list without Write breaks those uses.
- No fixed findings format in the agent body: it overrides a caller's own format (a review playbook's severity
  scale, a workflow `schema`); `ReportFindings` is missing in background subagents and has no severity field.
- Name the tool `Agent`, not `Task`; collect parallel results without `TaskOutput` (removed in Claude Code 2.1.277).
- PR lookup says "`gh` or `glab`" with no `origin` host check (Enterprise, self-hosted and fork setups).
- Let reviewers run `git diff` themselves; diff compression (such as `rtk`) is a user's own setup, not skill text.
- Prove behaviour with `claude -p --plugin-dir` probes on each supported model before claiming it.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd:review-backlog when ready)

### Phase 999.2: Bulk-step mode for red, green and refactor (BACKLOG)

**Goal:** Let one red, green or refactor step cover several similar changes across files (for example several failing
tests in one red step), alongside single-change steps. Prior art: Charted Coding (`marmicode/skills` `charted-*`
skills and `marmicode/charted-coding-workshop`). Motivation, Lars 2026-11-24: sessions take far more wall-clock time
since tddux was adopted; bulk mode is the first proposal to sample, so the milestone measures wall-clock time against
single-step mode before shipping.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd:review-backlog when ready)

### Phase 999.3: tddux-red depth (BACKLOG)

**Goal:** Name the kinds of red and test shapes tddux-red does not cover yet (triage theme B): test-after and mutant-kill
guard tests, `node:test` mechanics, table-driven tests, reds that hang or crash, environment-derived expected values,
wrong-reason reds from fixtures, old tests a new requirement contradicts, slow or gated reds, boundary examples, and the
hand-off to tddux-refactor when a seam is needed first.
**Test runners (Lars 2026-12-09, verbatim: "Defer recommendations 1 and 2 to a later milestone"):** for `node:test` and
Jest, the plan is one line in SKILL.md and at the head of `vitest-typescript-mechanics.md` saying the examples use
Vitest and the red step uses the project's own runner and assertion library, translating the names; then red-step
eval cases on a `node:test` repository and a Jest repository (paid, needs Lars's yes) to measure the translation. A
runner-specific reference is written only if those cases show misses, for facts that change by version (such as
`mock.module` behind `--experimental-test-module-mocks`). Claude's reasoning, 2026-12-09: the runner APIs are well
known to the model; the gap is steering, since nothing tells the skill to translate the Vitest names.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd:review-backlog when ready)

### Phase 999.4: tddux-refactor for test code (BACKLOG)

**Goal:** Extend tddux-refactor beyond production code (triage theme C): test-code smells and test refactorings, the
missing leaves (Replace Magic Literal, type assertions, Replace Loop with Recursion), a step-4 cost count that weighs
mutation cost and churn, a loop audit that respects house rules, survey and preparatory-refactoring routes, and not
trusting a green suite whose conditions are unpinned.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd:review-backlog when ready)

### Phase 999.5: tddux-green skill (BACKLOG)

**Goal:** A dedicated green-phase skill covering the greens TPP has no step for (triage theme D): error paths, editing
an existing condition, introducing a collaborator or seam, mechanism and timing changes, data and config greens, a first
green that must be whole, bounding I/O loops, tie-breaks, and test-after guards; a scope statement plus a few named
green kinds, not new TPP steps. Lars 2026-11-24: "All
ledger entries about the `lz-tpp` skill not being sufficient for the green phase goes into a separate `lz-green` skill
milestone".
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd:review-backlog when ready)

---
*Roadmap created: 2026-07-02 | lz-tdd@0.0.1 shipped: 2026-07-04 | lz-tdd@0.0.2 shipped: 2026-07-17 | lz-tdd@0.0.3 roadmap added: 2026-07-18 (Phases 15-20); Phase 21 (applied eval) inserted 2026-07-22. Per-milestone phase detail lives in `.planning/milestones/`. | Milestone label renamed to tddux@0.1.0: 2026-12-08 (Phase 23.2). | tddux@0.1.0 shipped: 2026-12-09.*
