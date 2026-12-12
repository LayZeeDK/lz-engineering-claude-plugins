# Roadmap: tddux

## Milestones

- [SHIPPED] **lz-tdd@0.0.1 First Release** -- Phases 1-5 (shipped 2026-07-04)
- [SHIPPED] **lz-tdd@0.0.2 lz-refactor Skill (Fowler + Kerievsky)** -- Phases 6-14 (shipped 2026-07-17)
- [SHIPPED] **tddux@0.1.0 tddux-red Skill (RED phase)** -- Phases 15-23.2.1 (shipped 2026-12-09)
- [IN PROGRESS] **tddux@0.1.1 Debt paydown** -- Phases 24-28 (started 2026-12-09)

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

### [IN PROGRESS] tddux@0.1.1 Debt paydown (Phases 24-28)

**Milestone Goal:** Pay down the debt tddux@0.1.0 deferred to 0.1.1, so the `tddux-green` milestone (backlog 999.5)
starts on checkers and an eval harness that are safe to change. No new skill behaviour. Requirements are in
`.planning/REQUIREMENTS.md`; the finding ids in brackets there come from
`.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md` and the milestone audit.

**Order:** guards first (Phase 24), so the port and the evasion fixes run against checks that fail when something goes
stale; the script port split by workspace (Phase 25 for tddux-red, Phase 26 for tddux-refactor, where both halves
close); the eval harness and security fixes (Phase 27); last and on its own, the one change that may touch shipped
`SKILL.md` text (Phase 28).

**Every phase** closes with verify -> `/gsd-code-review` -> secure -> validate -> extract learnings (AGENTS.md). Heavy
mutation runs go to CI, never to local runs. A phase may close below mutation score 100; the milestone may not, so it
ends with every mutation config at 100 in CI. No paid eval run without Lars's yes.

- [x] **Phase 24: Guards before the port** - Checks that fail when the evasion record, a copied file, an e2e prompt or the skill list goes stale
- [x] **Phase 25: Red workspace port and routing gate** - Port the tddux-red workspace scripts, split its routing checkers, close or record every open evasion, pin the "pins" clause
- [x] **Phase 26: Refactor workspace port** - Port the tddux-refactor workspace scripts with one arm table, one catalog walk and compiler-judged samples; mutation 100 in both workspaces
- [x] **Phase 27: Eval harness and security debt** - The deferred `tools/evals` maintainability and bug fixes plus the three low security findings, mutation 100 kept
- [x] **Phase 28: One source for the step-ownership paragraph** - One source or a drift guard for the paragraph repeated in five files, with any shipped `SKILL.md` change reviewed
- [ ] **Phase 28.1: Dependency and code scanning alerts** - Resolve the open Dependabot and CodeQL alerts in the development tooling; record the eval-input alerts for dismissal

## Phase Details

### Phase 24: Guards before the port

**Goal**: Before any script is ported or any evasion closed, every recorded count and every copy the port touches has a check that fails when it goes stale.
**Depends on**: Nothing (first phase of the milestone; builds on the shipped tddux@0.1.0)
**Requirements**: GATE-01, PORT-06, PORT-08, SRC-01
**Success Criteria** (what must be TRUE):

  1. The routing-gate evasion suite exits non-zero when a recorded open evasion becomes caught, as it already does when a new evasion opens, so its recorded open count cannot go stale.
  2. Every file copied between the two workspaces, or between a workspace and `tools/evals`, has one source or a test that fails when the copies differ; editing one copy alone turns `npm run check` red.
  3. `npm run check` in each workspace runs the e2e prompt sweep (today `check-evals.mjs`), and an e2e prompt holding a non-ASCII character or an email address other than the public contact fails it.
  4. The plugin's skill list is written once; the other places (eight on 2026-12-08: the README twice, both manifests, the plugin README, the CHANGELOG) are generated from it or checked against it, and renaming a skill in only one place fails a test.

**Plans:** 3 plans

Plans:
**Wave 1**
- [x] 24-01-PLAN.md -- GATE-01: per-entry recorded verdict in the evasion suite, ratchet removed, D-02 controls (wave 1)
- [x] 24-02-PLAN.md -- PORT-08: shared e2e sweep in both check-evals.mjs, appended to both workspace checks, D-07 controls (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 24-03-PLAN.md -- PORT-06 + SRC-01: tools/evals copies.test.ts drift guards and the skill-list guard in identity.test.ts (wave 2)

### Phase 25: Red workspace port and routing gate

**Goal**: The tddux-red workspace runs only erasable TypeScript with a test beside each script, its routing checkers are split by concern, and every open routing-gate evasion is caught or recorded as a ceiling with its reason.
**Depends on**: Phase 24 (the evasion suite fails both ways, and the copy guards hold the files the two workspaces share)
**Requirements**: PORT-04, GATE-02, GATE-03
**Also delivers**: the tddux-red half of the script port; the port's two requirements close in Phase 26, once both workspaces are done.
**Success Criteria** (what must be TRUE):

  1. No `.mjs` file is left in `.claude/skills/tddux-red-workspace/`; each script there is erasable TypeScript that Node.js runs directly, with a `.test.ts` beside it, inside the workspace's Stryker `mutate` scope, and the Workspace mutation CI workflow reports the workspace's score.
  2. `check-rgr-routing`, `check-red-references`, `routing-parse` and `grade-routing` are split by concern into files under 500 lines each, with no planning ids in their comments, and the routing gate and its self-test pass on the same corpus as before the split.
  3. Each open evasion (F2/OPEN-10 description ownership, F4/OPEN-12, F5 with M14b, OPEN-8b, 8c, 8e and 8f, reviewer-B finding 1) is caught by the gate or recorded as a ceiling the gate cannot reach, with the reason, and the evasion suite's recorded open count matches what it measures.
  4. A routing eval case pins the "pins" clause of routing branch (a): it has a prompt and graders, the port test's case count includes it, and removing the clause from the `tddux-tpp` `SKILL.md` in a scratch copy turns the gate red.

**Plans:** 7 plans

Plans:
**Wave 1**
- [x] 25-01-PLAN.md -- before-port captures (D-01, D-14); shared files ported in both workspaces; layout guard; sharded Workspace mutation matrix (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 25-02-PLAN.md -- PORT-04: reference-checker libraries and selftests to TypeScript; check-red-references split into tools/red-references/ (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 25-03-PLAN.md -- PORT-04: routing-parse split into tools/lib/routing/, gate split into tools/routing-gate/; closes OPEN-8e, OPEN-8f (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 25-04-PLAN.md -- evasion suite to TypeScript with an injected gate runner and tests (wave 4)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 25-05-PLAN.md -- PORT-04: grade-routing split into tools/grading/ (self-check flag removed); selfcheck and builders ported; after-port captures (wave 5)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 25-06-PLAN.md -- GATE-02: one rule per open evasion, paraphrase ceilings, empty-label shape rule, reviewer-B record (wave 6)

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 25-07-PLAN.md -- GATE-03: routing case c10, coverage floors, pins-clause removal entries (wave 7)

### Phase 26: Refactor workspace port

**Goal**: No `.mjs` script is left in either workspace, every ported script scores mutation 100 in CI, and the tddux-refactor checkers and e2e runner define each catalog walk and eval arm once.
**Depends on**: Phase 25 (the red half of the port lands first; both halves close here)
**Requirements**: PORT-01, PORT-02, PORT-03, PORT-05, PORT-07, PORT-09, SRC-03
**Success Criteria** (what must be TRUE):

  1. No `.mjs` file is left in either workspace; every script is erasable TypeScript with a `.test.ts` beside it, inside its workspace's `mutate` scope, and the Workspace mutation CI workflow reports score 100 for both workspaces with `thresholds.break: 100`, using the `@muirjs/*` packages for `node:test` code.
  2. The e2e runner defines each eval arm in one place, and naming an arm its command builder does not know fails before any session starts, so no paid run goes out without its plugin.
  3. The catalog checkers read the catalog through one shared walk module, and the sample-fence check relies on `erasableSyntaxOnly` in the samples `tsconfig`: the `check-erasable-ts` tokenizer is gone, and a fence with a nested-paren decorator or a `.tsx` apostrophe is judged by the compiler.
  4. The scripts share one `isMain` source and resolve `node` the same way, the hygiene check's file-count floor matches the current tree, and no stale `selfcheck-red` name remains.
  5. The plugin README carries the install lines, and no `.gitignore` comment names a retired script or a planning id.

**Plans:** 18 plans

Plans:
**Wave 1**
- [x] 26-01-PLAN.md -- before-port captures (D-01, D-23); one isMain in tools/evals (D-14, D-22); verify-scaffold port; refactor layout guard and rest row; catalog-walk and report libraries (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 26-02-PLAN.md -- PORT-01: catalog checkers (catalog, gof, extra-patterns, kerievsky) to TypeScript; `catalog` row (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 26-03-PLAN.md -- PORT-01: principles, backing, crossrefs, smells, hygiene and functional checkers to TypeScript; `links` row (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 26-04-PLAN.md -- PORT-05: one catalog walk module for every checker; every checker under 500 lines (wave 4)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 26-05-PLAN.md -- PORT-01: e2e runner ported and split by concern with dry runs byte-identical, test stubs; code-review self-check as tests; doc renames; no `.mjs` left (wave 5)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 26-06-PLAN.md -- PORT-03: one arm table read by parser and builder; argument errors exit 2; empty grandfather list proven; `e2e` row (wave 6)

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 26-07-PLAN.md -- PORT-07, PORT-09, SRC-03: compiler-judged sample fences, check-erasable-ts removed, process.execPath, hygiene floor, README and .gitignore; after-port captures (wave 7)

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 26-08-PLAN.md -- PORT-02: first CI push of the port; every row finishes with a score; Evals workflows green (wave 8)

**Wave 9** *(blocked on Wave 8 completion)*
- [x] 26-09-PLAN.md -- PORT-02: red `evasions` row to 100 (wave 9)

**Wave 10** *(blocked on Wave 9 completion)*
- [x] 26-10-PLAN.md -- PORT-02: red `builders` row (variants, treatment, check-variants) to 100 (wave 10)

**Wave 11** *(blocked on Wave 10 completion)*
- [x] 26-11-PLAN.md -- PORT-02: `shared` rows (check-evals, extract-samples) in both workspaces to 100, shared tests guarded as copies (wave 11)

**Wave 12** *(blocked on Wave 11 completion)*
- [x] 26-12-PLAN.md -- PORT-02: red `rest` row and the red test-code survivor (wave 12)

**Wave 13** *(blocked on Wave 12 completion)*
- [x] 26-13-PLAN.md -- PORT-02: red `references` and `grading` rows to 100 (wave 13)

**Wave 14** *(blocked on Wave 13 completion)*
- [x] 26-14-PLAN.md -- PORT-02: red `routing` and `gate` rows to 100 (wave 14)

**Wave 15** *(blocked on Wave 14 completion)*
- [x] 26-15-PLAN.md -- PORT-02: refactor `catalog` row to 100 (wave 15)

**Wave 16** *(blocked on Wave 15 completion)*
- [x] 26-16-PLAN.md -- PORT-02: refactor `links` row to 100 (wave 16)

**Wave 17** *(blocked on Wave 16 completion)*
- [x] 26-17-PLAN.md -- PORT-02: refactor `e2e` row to 100 with no test able to start a session (wave 17)

**Wave 18** *(blocked on Wave 17 completion)*
- [x] 26-18-PLAN.md -- PORT-02: refactor `rest` and both `test-code` rows to 100; every row green on one final commit (wave 18)

### Phase 27: Eval harness and security debt

**Goal**: `tools/evals` takes the deferred maintainability and bug fixes, the apply suites and the template copy close two low security findings, and workspace CI installs without running install scripts, with mutation score 100 kept.
**Depends on**: Phase 26 (the shared `isMain` source settles there before `stubs.ts` takes it; the rest needs only Phase 24)
**Requirements**: HRN-01, HRN-02, HRN-03, HRN-04, HRN-05, HRN-06, HRN-07, SEC-01, SEC-02, SEC-03
**Success Criteria** (what must be TRUE):

  1. `tools/evals` has the deferred maintainability changes (spawn code out of `run-set.ts`, a backend table, one `errorMessage`, `listSuites`, reuse of `git()` and `isStubBinary`, the `slimRoot` guard, `isMain` in `stubs.ts`, `mutate` and `seen` kept in step; `for...of` style declined under Lars's Array-methods rule), and the Evals mutation CI workflow still reports 100 for both `tools/evals` configs.
  2. Two checkouts running the same run set at once write to different slim run folders, two stages racing on the same ref keep the first copy instead of failing, and test code parses JSON through a runtime check, never by declaring its type.
  3. The eval CLI reads a run set recorded under the pre-rename lz-tdd suite and skill names instead of failing to find its suite.
  4. Apply suites grant the session under test only the edits and commands its task needs, in a new suite version, and the suite versions behind runs already measured keep their recorded inputs.
  5. Copying a kata template refuses a link that points outside the kata, and the workspace CI jobs install dependencies with `--ignore-scripts` and still pass.
  6. `port-cases.ts` regenerates the committed trigger and routing suites byte for byte, Phase 23-11's boundary cases and coach flips included, and a test fails when its output and the committed suites differ.

**Plans:** 13 plans

Plans:
**Wave 1**
- [x] 27-01-PLAN.md -- HRN-01: a test keeps every Evals mutation row's `mutate` and `seen` in step with the workflow; check-script spacing (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 27-02-PLAN.md -- HRN-01: one `errorMessage`, check-names reuses `gitIn`, `isStubBinary` in the lock mode, `isMain` in `stubs.ts` (wave 2; its `for...of` commit reverted in d11c1341)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 27-03-PLAN.md -- HRN-01: one `listSuites` for both checkers; a backend table in `eval.ts` (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 27-04-PLAN.md -- HRN-01: one runs-root guard for the slim folder delete and the template fill (wave 4)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 27-05-PLAN.md -- HRN-01: spawn code out of `run-set.ts` into `spawn.ts`, its tests beside it, mutation row updated (wave 5)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 27-06-PLAN.md -- HRN-02, HRN-03: the slim run folder keyed by checkout with resume in the recorded folder; a lost stage race keeps the first copy (wave 6)

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 27-07-PLAN.md -- HRN-04: test code narrows parsed JSON through runtime checks (wave 7)

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 27-08-PLAN.md -- HRN-05: run sets recorded under the pre-rename names plan and aggregate through one alias table (wave 8)

**Wave 9** *(blocked on Wave 8 completion)*
- [x] 27-09-PLAN.md -- HRN-06: `port-cases.ts` regenerates the committed suites byte for byte, with a drift test (wave 9)

**Wave 10** *(blocked on Wave 9 completion)*
- [x] 27-10-PLAN.md -- SEC-01: scoped session grants in new `-v2` apply suites; earlier versions pinned by hash (wave 10)

**Wave 11** *(blocked on Wave 10 completion)*
- [x] 27-11-PLAN.md -- SEC-02: copying a kata template refuses a link that points outside it (wave 11)

**Wave 12** *(blocked on Wave 11 completion)*
- [x] 27-12-PLAN.md -- SEC-03: every CI `npm ci` runs with `--ignore-scripts`, guarded by the identity test (wave 12)

**Wave 13** *(blocked on Wave 12 completion)*
- [x] 27-13-PLAN.md -- HRN-07: every JSON parse site in tools/evals narrows through Zod schemas (wave 13)

### Phase 28: One source for the step-ownership paragraph

**Goal**: The step-ownership paragraph repeated in five files has one source or a drift guard. It is a phase of its own because it may change shipped `SKILL.md` text, which gets the instruction-file review with nothing else mixed in. It also carries RED-01, the one other shipped-text change (Lars, 2026-12-10).
**Depends on**: Phase 27 (shipped text changes come after the code phases)
**Requirements**: SRC-02, RED-01
**Success Criteria** (what must be TRUE):

  1. The step-ownership paragraph lives in one source (`red-green-refactor.md`), or a test fails when any of its copies in the five files differs from it.
  2. Any shipped `SKILL.md` the change touches passes the instruction-file review: the thermos bug and quality reviewers and the plugin-dev skill-reviewer.
  3. Skill behaviour is unchanged apart from RED-01: no skill description changes, the routing gate and the `tools/evals` shipped-text and skill-contract checks pass, and no paid eval runs without Lars's yes.
  4. Branch (a) of the three tddux-red step-1 tables routes the stance, test-shape and right-reason asks; the three probe asks are routing-gate corpus cases that turn the gate red when the new wording is removed, and each has a routing eval prompt (RED-01, Lars 2026-12-10).
  5. Any new guard code sits inside a mutation config, and every mutation config (`tools/evals` and both workspaces, production and test code) reads 100 in CI on the phase's last commit, so the milestone ends at 100.

**Plans:** 3 plans

Plans:
**Wave 1**
- [x] 28-01-PLAN.md -- SRC-02: an ask-class drift rule in the routing gate checks the seven routing copies against the seam source; the seam's one semicolon sentence split (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 28-02-PLAN.md -- RED-01: the three asks in branch (a) of the three step-1 tables, the seam and red's Doing bullet; corpus cases c11-c13 with removal controls; generated routing eval prompts; forced CI at 100 (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 28-03-PLAN.md -- RED-01: the paid eval proposal for Lars (not run) and the phase's no-description-change, no-paid-run evidence (wave 3)

## Progress

**Execution Order:** Phases execute in numeric order: 24 -> 25 -> 26 -> 27 -> 28 -> 28.1.

| Phase | Milestone | Plans Complete | Status | Completed |
| ----- | --------- | -------------- | ------ | --------- |
| 24. Guards before the port | tddux@0.1.1 | 3/3 | Complete | 2026-12-09 |
| 25. Red workspace port and routing gate | tddux@0.1.1 | 7/7 | Complete | 2026-12-10 |
| 26. Refactor workspace port | tddux@0.1.1 | 18/18 | Complete | 2026-12-11 |
| 27. Eval harness and security debt | tddux@0.1.1 | 13/13 | Complete | 2026-12-11 |
| 28. One source for the step-ownership paragraph | tddux@0.1.1 | 3/3 | Complete | 2026-12-12 |
| 28.1. Dependency and code scanning alerts (INSERTED) | tddux@0.1.1 | 0/4 | Planned | - |

## Backlog

Captured 2026-11-24 from `.planning/research/lz-tdd-field-triage-2026-11-24.md`; each item is a future milestone, not
sequenced. Standing ruling for any of them (Lars 2026-12-08, replacing his 2026-11-24 rule that named a pinned version
of lz-node-test's StrykerJS `node:test` runner): mutation testing of `node:test`-covered code uses the published
`@muirjs/*` packages (the `@muirjs/siryn-node-test` runner and the mutators and table-test packages that fit the code),
never Stryker's command runner. Lars, verbatim: "muirjs/muir has released npm packages that we should switch to" and
"All `@muirjs/*` packages relevant to our application (script) and test code should be applied".

### Phase 28.1: Dependency and code scanning alerts (INSERTED)

**Goal:** Every open Dependabot and code scanning alert on tddux/tddux is fixed in the development tooling or recorded
for dismissal with its reason, before PR #5 merges. Lars, 2026-12-12: "Audit and triage all Dependabot and Code
scanning alerts and vulnerabilities then plan when and how to resolve all surviving alerts and findings using GSD
Core". The audit (77 Dependabot alerts, 2 CodeQL alerts, each with a verdict) is in `28.1-ALERTS-AUDIT.md`.
**Requirements**: SEC-04, SEC-05, SEC-06, SEC-07
**Depends on:** Phase 28
**Plans:** 4 plans

**Success Criteria** (what must be TRUE):
  1. `npm ls` in `tools/evals` and both workspaces shows no minimatch or qs version an open alert names, through
     `overrides`, and the copies guard compares the `overrides` blocks (SEC-04).
  2. The red workspace resolves nx, axios, follow-redirects, smol-toml, brace-expansion, vitest, vite, postcss,
     source-map-js and @angular/compiler at patched versions within their parents' ranges, and RUN-GATE records the
     compiler change (SEC-05).
  3. CodeQL `js/bad-code-sanitization` no longer fires on the spawn test: the scripts are fixed strings and the path
     is an argument (SEC-06).
  4. The 25 srvx and 6 kata eval-input alerts have a recorded dismissal reason for Lars to apply in GitHub, the srvx
     template sha256 and the apply-suite pins are unchanged, and backlog 999.6 holds the srvx re-target (SEC-07).
  5. Every workspace `npm run check`, the tools/evals tests and both mutation workflows at 100 pass; no skill text
     changes; no paid eval runs.

Plans:
- [ ] 28.1-01-PLAN.md -- SEC-04 in tools/evals (overrides, Stryker proof under minimatch 11) and SEC-06 (fixed-script spawn test) (wave 1)
- [ ] 28.1-02-PLAN.md -- SEC-04 in both workspaces and the copies guard's overrides comparison (wave 2)
- [ ] 28.1-03-PLAN.md -- SEC-05: scoped red workspace updates (nx, Angular compiler, vitest, vite), RUN-GATE line, files.ts comment (wave 3)
- [ ] 28.1-04-PLAN.md -- SEC-07: the eval-input dismissal record for Lars (wave 4)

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

### Phase 999.6: Re-target the srvx apply suites to a patched srvx (BACKLOG)

**Goal:** The srvx apply-eval input no longer carries the 25 open Dependabot alerts (undici 8.4.0, cross-spawn,
minimatch): a new srvx template at an upstream commit whose own `package.json` allows patched versions (upstream
a961c16 has `undici ^8.12.3`), new suite versions under SEC-01's rule so recorded runs keep their inputs, and the
GitHub alerts on the old lockfile closed. Today's pinned srvx commit 55d90b3 pins `undici` at exactly 8.4.0, so the
old lockfile cannot be patched in place (Phase 28.1 audit, `28.1-ALERTS-AUDIT.md`). A baseline paid run on the new
suites waits for Lars's yes.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd:review-backlog when ready)

---
*Roadmap created: 2026-07-02 | lz-tdd@0.0.1 shipped: 2026-07-04 | lz-tdd@0.0.2 shipped: 2026-07-17 | lz-tdd@0.0.3 roadmap added: 2026-07-18 (Phases 15-20); Phase 21 (applied eval) inserted 2026-07-22. Per-milestone phase detail lives in `.planning/milestones/`. | Milestone label renamed to tddux@0.1.0: 2026-12-08 (Phase 23.2). | tddux@0.1.0 shipped: 2026-12-09.*
