# Phase 28: One source for the step-ownership paragraph - Research

**Researched:** 2026-12-11
**Domain:** shipped skill Markdown routing text + the red workspace routing gate (erasable TypeScript, node:test)
**Confidence:** HIGH (every routing claim below was measured this session with the real gate code on the real tree or
on a scratch copy of it; nothing was edited in the repository)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

Carried forward (apply unchanged):

- Instruction-file review for every shipped `SKILL.md` or reference change: the two thermos agent types plus
  `plugin-dev:skill-reviewer`, at least one with a neutral brief (Lars 2026-12-01; memory
  agent-skill-instruction-changes-need-review).
- Mutation 100 on every config at milestone end (Lars 2026-11-28); new guard code sits inside a mutation config and
  its row's `mutate`/`seen` lists stay in step (Phase 27 guard, mutation-rows.test.ts).
- Paid evals: Lars, 2026-12-11, "1-2: OK" -- the `-v2` grants smoke run runs at milestone close together with the
  RED-01 eval; RED-01's exact run (cases, models, session count) still needs his yes.
- Array methods over loops (Lars 2026-10-27); Zod for JSON narrowing (D-18 of Phase 27); erasable TypeScript, tests
  beside code, `node --test`.

SRC-02: drift guard, not one source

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

RED-01: three asks into branch (a)

- **D-04 (Claude):** add the three asks to branch (a) of all three step-1 tables and to the seam section of
  `red-green-refactor.md` (the source under D-02), worded as ask classes in the existing style: matching how the
  codebase already writes its tests (stance), how to structure a test (test shape), whether a test fails for the
  right reason. Smallest wording that routes them; no description change; FUT-RED-PARA stays deferred.
- **D-05 (Claude):** the three probe asks from 25-RESEARCH.md become routing-gate corpus cases expected at branch
  (a) / tddux-red, and the gate must go red when the new wording is removed (a removal control in the test). Each
  ask also gets a routing eval prompt in the matching `evals/` suite, committed but not run.
- **D-06 (Claude):** a description char check confirms no description changed (all three stay under 1536).

Review and evals

- **D-07 (Claude):** one instruction-file review round over the combined shipped-text diff (D-01..D-04), after the
  guard and corpus cases are green, then fixes and a re-review until findings are cosmetic.
- **D-08 (Claude):** the RED-01 paid eval is prepared (suite, cases, models Opus 5.5 and Sonnet 5.5 per the
  eval-model rule, session count, cost estimate from the last comparable run) and put to Lars; it runs at milestone
  close with the `-v2` grants smoke run only after his yes.

### Claude's Discretion

Plan split, exact guard module name, corpus case ids, and whether the RED-01 wording lands before or after the guard
(prefer guard first so RED-01's edit is checked by it).

### Deferred Ideas (OUT OF SCOPE)

- One source by placement (variant C, pointer-only step-1 tables): needs the D-08 placement A/B with a paid run.
- FUT-RED-PARA: split the long tddux-red paragraph, needs a paid eval rerun.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| SRC-02 | The step-ownership paragraph repeated in five files has one source or a drift guard; any shipped `SKILL.md` it changes passes the instruction-file review (thermos bug and quality reviewers, plugin-dev skill-reviewer) [TD-07] | Five files identified with line ranges (Q1); the gate already parses all eight routing restatements in them; a new `routing-gate/drift.ts` rule compares an ask-class map per copy against the seam source; measured: five of six single-class removals evade today's gate and are what the guard adds (Pattern 1, Q2) |
| RED-01 | Branch (a) of the three tddux-red step-1 tables routes the stance, test-shape and right-reason asks the tddux-red description already promises; body text only; corpus cases and routing eval prompts; instruction-file review | Exact wording measured green on a scratch copy (gate exit 0, evasions exit 0); the red Doing-mode bullet must change too (mode-gate rule); removal controls measured red; corpus/prompt/eval pipeline from the c10 precedent (Q3) |
</phase_requirements>

## Project Constraints (from CLAUDE.md and AGENTS.md)

- Public repo: the only email-shaped token allowed is the approved public contact; never write the forbidden value or
  its domain, even as a search needle; detect by allowlist inversion only (AGENTS.md "Public-repo hygiene").
- ASCII only in committed artifacts (CLAUDE.md "Local system").
- Every executed GSD phase gets `/gsd-code-review <phase>` before it closes; run order after execute: verify -> code
  review -> secure -> validate -> extract learnings (AGENTS.md "GSD phases: code review is required").
- Milestone merges to `main` through one PR; this is the milestone's last phase, so the `/lars-review` round
  (`/thermos`, `/open-code-review:delegate-review`, `/security-review`, `/security-audit:security-audit`) follows the
  phase (AGENTS.md "Milestones merge to main through a PR").
- Paid eval runs (`claude -p`, `claude plugin eval`) need Lars's yes on the exact run (memory eval-run-approval-gate;
  CONTEXT carried-forward decision).
- Heavy local runs (Stryker, the full evals check) go under `/lars-shared-machine`; mutation 100 is read in CI.
- The tddux plugin is disabled in this repo: agents read the working-copy `SKILL.md` files, never call `tddux:*`.
- Workspace sources: a `.test.ts` beside every source, under 500 lines per split-checker file, no planning id
  (`D-02`, `RED-01`, `SRC-02`, `Phase 28` ...) in any source comment
  [VERIFIED: .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts:9-19, 36-37, 70].
- Prose, comments and commit messages follow the banned-word table in the global CLAUDE.md.

## Summary

The "step-ownership paragraph" is not one paragraph but eight restatements of the red/green/refactor ask router in
five files: the seam section of `plugins/tddux/references/red-green-refactor.md` (the source), the step-1 branch list
AND the `X vs Y` narrative section of each of the three doing `SKILL.md` files, and the `Classify first:` paragraph of
`tddux-red/references/three-laws-and-test-selection.md`. This matches the original Phase 22 finding ("Q-3: the router
is restated in five places"). tddux-coach is NOT a fifth copy: its `## When to hand off` section is a three-bullet
pointer list with no first-match rule, no two-hop branch and no residual branch.

The red workspace routing gate already reads all eight restatements (11 declared surfaces) with
`parseRoutingBranches`, and checks each step-1 table against a 10-case corpus. What it cannot see is drift in an ask
class the corpus does not sample: measured this session, dropping "de-duplicate this module", "how to name it" or
"or to change what working code does" from tddux-tpp's step-1 table, "how it reads as a test" from the seam, or
"clean up this function" from the laws paragraph each leaves the gate at 0 failures. The drift guard (D-02) is a new
rule family `tools/routing-gate/drift.ts` inside the same gate: an ask-class registry (19 classes, tokens drawn from
the source's own words), a per-surface class-to-destination map computed with the gate's own `covers` and
`destinationsIn`, and the rule "each copy's map equals the source's map minus that copy's declared omissions". With
one sentence split in the seam source (`; an ask` -> `. An ask`), the three step-1 tables match the source exactly on
all 16 classes today, and the four narrative/laws copies differ only by omission (measured).

RED-01 needs one more shipped-text region than D-04 lists: the tddux-red `## Two modes` Doing-mode bullet, because
the gate's mode-gate rule requires it to admit every case tddux-red owns. The anchor-preserving wording in Code
Examples turns all 13 cases green, keeps the evasion suite green (45 entries, 38 caught), and leaves every
description unchanged (1507 / 1073 / 1510 / 1364 chars).

**Primary recommendation:** land the drift guard first (plus the one-sentence split of the seam source), then RED-01's
wording + corpus cases c11-c13 + removal-control tests + routing prompts in one plan, then one instruction-file review
round over the combined shipped-text diff.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Ask routing at run time (which skill owns a request) | Shipped Markdown (step-1 tables in each `SKILL.md`) | Plugin-wide reference (`red-green-refactor.md`) | The model acts on the step-1 table of the skill it loaded; the reference is the normative source the guard reads (D-01) |
| Drift detection between copies | Repository-only red workspace gate (`tools/routing-gate/`) | `tools/lib/routing/` parser | The gate already parses every surface; a new rule family reuses its context |
| Corpus of routed asks | `tools/rgr-cases.json` | `e2e-rgr-routing/prompts`, `evals/tddux/routing` (derived) | One source, two consumers; derived files are regenerated, never hand-edited |
| Mutation scoring | Workspace mutation workflow, `gate` and `routing` rows | test-code row | New files land in existing glob rows |
| Paid confirmation of RED-01 | Lars-gated eval run | -- | Never run by an agent without his yes |

## Q1: The five files, their ask-class maps, and every difference

Measured with the gate's own parser (probes `probe-classes.ts`, `probe-drift.ts` in the scratchpad; reads only).

| # | File | Routing text (lines) | Gate surface id(s) |
|---|------|----------------------|--------------------|
| 1 | `plugins/tddux/references/red-green-refactor.md` | `## The seam across the three steps`, 59-76 (router prose 61-76) | `beck-seam` (source) |
| 2 | `plugins/tddux/skills/tddux-red/SKILL.md` | step 1, 162-185 (lead-in 162-169, a 170-172, b 173-174, c 175-177, d 178-183, e 184-185); narrative 135-148; Doing bullet 31-39 | `red-step1`, `red-narrative`, `red-modes` |
| 3 | `plugins/tddux/skills/tddux-tpp/SKILL.md` | step 1, 156-180 (lead-in 156-164, a 165-167, b 168-169, c 170-172, d 173-178, e 179-180); narrative 132-146 | `tpp-step1`, `tpp-narrative`, `tpp-modes` |
| 4 | `plugins/tddux/skills/tddux-refactor/SKILL.md` | step 1, 154-178 (lead-in 154-162, a 163-165, b 166-167, c 168-170, d 171-176, e 177-178); narrative 137-150 | `refactor-step1`, `refactor-narrative`, `refactor-modes` |
| 5 | `plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md` | `Classify first:` paragraph, 115-134, inside `## The Three Laws spine and classify-first` (88-) | `laws-classify` |
| -- | `plugins/tddux/skills/tddux-coach/SKILL.md` | `## When to hand off`, 29-46: three bullets (next failing test -> tddux-red, make it pass -> tddux-tpp, improve structure -> tddux-refactor) | none (pointer, not a copy) |

[VERIFIED: files read this session at the line ranges given; surface ids quoted from
.claude/skills/tddux-red-workspace/tools/lib/routing/surfaces.ts:32-132: `"refactor-step1"`, `"refactor-modes"`,
`"refactor-narrative"`, `"red-step1"`, `"red-modes"`, `"red-narrative"`, `"tpp-step1"`, `"tpp-modes"`,
`"tpp-narrative"`, `"laws-classify"`, `"beck-seam"`]. Origin of "five places":
`.planning/milestones/tddux@0.1.0-phases/22-three-way-classifier-correctness-lz-refactor-lz-red/deferred-items.md:228-240`
names the three step-1 lists, the laws `Classify first:` paragraph and the seam section [VERIFIED: read]. CONTEXT's
guess that tddux-coach is the fifth copy is corrected here: the fifth file is `three-laws-and-test-selection.md`.

### Ask-class map per surface (measured, today's text)

Owner shown as the destination list of the smallest sentence holding the class (`>` = ordered two-hop). `-` = class
absent.

| Class (token) | beck-seam (source) | red/tpp/refactor step-1 | red/refactor narrative | tpp narrative | laws-classify |
|---------------|--------------------|-------------------------|------------------------|---------------|---------------|
| next-test ("test comes next") | red | red (1a) | red | red | red |
| assert ("what a test should assert") | red | red (1a) | red | red | red |
| name ("how to name it") | red | red (1a) | red | red | red |
| good-test ("good test") | red | red (1a) | red | red | red |
| pins ("code that already works") | red | red (1a) | - | - | red |
| make-pass ("make a failing test pass") | tpp | tpp (1b) | tpp | tpp | tpp |
| add-behavior ("add a new behavior") | red>tpp | red>tpp (1c) | red>tpp | red>tpp | red>tpp |
| change-behavior ("change what working code does") | red>tpp | red>tpp (1c) | red>tpp | red>tpp | red>tpp |
| improve-structure ("improve structure or readability without changing behavior") | refactor | refactor (1d) | refactor | refactor | refactor |
| clean-up / tidy-test-file / dedupe | refactor | refactor (1d) | - | - | refactor |
| just-finished ("just finished making a test pass") | refactor | refactor (1d) | - | - | refactor |
| test-file-code ("happens to live in a test file") | refactor>red (*) | refactor (1d) | refactor | refactor | - |
| no-tests ("no tests") | refactor>red (*) | refactor (1d) | refactor | - | - |
| test-itself ("how it reads as a test") | refactor>red (*) | red (1d "is (a)") | - | - | red |
| stance / shape / right-reason (RED-01) | - | - | - | - | - |

(*) one source sentence joins two classes with a semicolon (lines 72-75: "...(characterization tests pin its behavior
first); an ask about the test itself ... that step is tddux-red."), so the parser reads both destinations for all
three classes. Splitting it at the semicolon into two sentences makes the source read refactor / refactor / red, and
then the three step-1 tables match the source on all 16 classes [VERIFIED: probe-drift.ts, "split" run: "refactor-step1:
same map", "red-step1: same map", "tpp-step1: same map"].

### Every difference between the copies today (beyond the ask classes above)

- **Branch (a) lead phrase:** tables "Asking which test to write next -- what test comes next, ..."; source and
  laws "An ask about which test comes next -- what a test should assert, ...".
- **Branch (b):** tables "which minimal change turns this red test green"; tpp narrative the same; source "by picking
  and applying the next transformation by priority"; laws "hand it off and stop".
- **Branch (c):** red "the red step starts here in tddux-red"; tpp/refactor "hand off to tddux-red first"; source
  "starts in tddux-red, because production code waits for a failing test, and moves on to tddux-tpp once that test is
  red"; laws adds "which is the Law 3 handoff described above".
- **Branch (d):** red/tpp "belongs there ... (characterization tests pin its behavior first)"; refactor "belongs here
  ... (step 5 pins its behavior with characterization tests first)"; source "belongs to tddux-refactor as well".
- **Branch (e):** tables "None of (a) through (d): ... Say so plainly, answer the question directly, and claim
  nothing."; source, laws and narratives "Anything outside those is not a red-green-refactor-loop request and no
  skill in this loop owns it; say so plainly and answer directly."
- **Step-1 lead-ins (loop-internal, not ask classes):** red "A request for a behavior that names both its test and
  its implementation is one ask, branch (c)"; tpp "A failing test that the tddux-red skill hands over inside its loop
  is branch (b)" plus "A cleanup ask is a structure-only refactoring ... never priority-ranked here"; refactor "The
  refactor step that the tddux-tpp skill hands over ... is branch (d)". Laws carries red's "names both its test and
  its implementation" rule. The source carries only "take the first branch that fits"; the "report of where they
  are" and "primary ask" rules live in the step-1 lead-ins and laws, not in the source.
- **Narratives:** none restates pins, the clean-up/tidy/de-duplicate examples, "I just finished ... what now?" or
  "how it reads as a test"; tpp's also lacks the no-tests target.
- **tddux-coach:** names three of the five branches, no two-hop, no residual.

## Q2: What the routing gate already does, and where the drift guard fits

### What exists [VERIFIED: files read this session]

- `tools/check-rgr-routing.ts:31-60` runs 26 rule families over a `GateContext`; exit 0 / 1 / 2.
- `tools/routing-gate/context.ts:128-148` reads the corpus `tools/rgr-cases.json`, every surface file, and every
  `.md` under `plugins/tddux`; `buildContext` (57-70) parses every surface with `parseRoutingBranches`.
- `tools/lib/routing/branches.ts:62-89` `parseRoutingBranches(text, surface)`: lettered mode splits item 1 into
  `1a`..`1e`; sentence mode splits on `[.!?]` + whitespace (`regions.ts:134-142`); each branch gets
  `destinations` from `destinationsIn` (negation-aware, `destinations.ts:63-71`).
- `tools/lib/routing/case-routing.ts:30-53` `covers` = every match token is a substring of the flattened branch;
  `owns` = covers + exact destination list.
- `tools/routing-gate/exhaustive.ts`: `[cls-01] exhaustive` (each step-1 table routes every case),
  `non-step-1 routers` (each free router routes each case it covers, plus `coverageFloor` pins),
  `[cls-02] at-most-one`.
- `tools/routing-gate/floors.ts:98-104` coverage floor, quoted verbatim:
  `"refactor-narrative": ["c3", "c4", "c5", "c6"],` / `"red-narrative": ["c3", "c4", "c5", "c6"],` /
  `"tpp-narrative": ["c3", "c4", "c5", "c6"],` / `"laws-classify": ["c1", "c3", "c4", "c5", "c6", "c10"],` /
  `"beck-seam": ["c1", "c3", "c4", "c5", "c6", "c10"],`; its comment (94-97) records the RED-01 gap.
- `tools/routing-gate/mode-gates.ts:29-47`: each `- Doing mode:` bullet must affirm every match token of every case
  its skill owns, and one of `"step 1 classifies the ask"`, `"step 1 classifies the request"`,
  `"step 1 decides which skill owns"` (12-16).
- `tools/routing-gate/bindings.ts:26-32`: step-to-skill binding floors per file, including
  `"plugins/tddux/references/red-green-refactor.md": { red: 2, green: 2, refactor: 2 }`.
- Corpus format (`rgr-cases.json`): `{ provenance, provenance_note, cases: [{ id, request, expectedOwner,
  expectedSecondHop, defectRef, matchTokens, rationale }] }`; floors require exactly one `"NONE"` case and exactly one
  two-hop case (`floors.ts:42-68`).
- The evasion suite `tools/check-rgr-routing.evasions.ts` applies 45 recorded edits to a temp copy and asserts the
  gate's verdict; entries live in `tools/evasions/surface-entries.ts` and `attack-entries.ts`; the test
  `check-rgr-routing.evasions.test.ts` pins each entry's removed/added character counts.

### What it misses (measured, probe-evade.ts)

| Single-class removal from one copy | Today's gate |
|------------------------------------|--------------|
| ", de-duplicate this module" from tpp step 1 | 0 failures (evades) |
| "how to name it, " from tpp step 1 | 0 failures (evades) |
| ", or to change what working code does" from tpp step 1 | 0 failures (evades) |
| the no-tests clause from tpp step 1 | 1 failure (caught, via c7) |
| ", how it reads as a test" from the seam | 0 failures (evades) |
| "clean up this function, " from laws | 0 failures (evades) |

### Recommendation: a new rule family in the existing gate (not a new checker, not corpus cases)

- **Where:** `tools/routing-gate/drift.ts` + `drift.test.ts`, registered in `runGate` in `check-rgr-routing.ts`
  (one import, one spread line). It shares `GateContext`, so it runs inside `node tools/check-rgr-routing.ts`, which
  the red workspace `check` script already runs [VERIFIED: .claude/skills/tddux-red-workspace/package.json `check`
  script ends `... && node tools/check-rgr-routing.ts && node tools/check-rgr-routing.evasions.ts && ...`].
- **Why not corpus cases:** every corpus case is ported into `evals/tddux/routing/` by `tools/evals/port-cases.ts`
  and must have a prompt file (`port-cases.ts:280` throws "expected one prompt file"), so 19 ask classes as cases
  would add 19 eval prompts; and a corpus case cannot detect an EXTRA class in a copy.
- **Why not extend `coverageFloor`:** the floor pins corpus cases a surface covers; it cannot see classes the corpus
  lacks (table above).
- **Mutation rows:** `tools/routing-gate/drift.ts` is matched by the `gate` row
  (`mutate: 'tools/routing-gate/*.ts,!**/*.test.ts'`, `.github/workflows/workspace-mutation.yml:56-59`) and by
  `stryker.config.ts` line 12 (`'tools/routing-gate/*.ts'`); `drift.test.ts` joins the test-code row through the
  `check` script, which `stryker.base.ts:7-9` reads as `testFiles`. No workflow edit is needed; the workspace guard is
  `tools/workspace-layout.test.ts:198` ("every red workspace source is mutated by exactly one src shard"). The
  `tools/evals/mutation-rows.test.ts` guard reads only `evals-mutation.yml` (its `realWorkflow`), so it is untouched
  [VERIFIED: read]. If the ask-class registry goes in `tools/lib/routing/` instead, it lands in the `routing` row
  (`mutate: 'tools/lib/routing/*.ts,!**/*.test.ts'`, lines 52-55).
- **Rule shape:** one row per copy surface, label `[cls-05] ask-class drift -- <surface id> matches beck-seam`
  (the `[cls-05]` tag is a free choice [ASSUMED]); detail on failure names the file, the class, the copy branch id
  (`#1a`, `#s7`) or the source branch id for a missing class, and the two owners for an owner mismatch.

## Standard Stack

No new dependency. Everything is in-repo:

| Piece | Version | Purpose |
|-------|---------|---------|
| Node.js | 26.13.0 local, 24 in CI (`workspace-mutation.yml:100`), engines `^22.18.0 \|\| ^24.11.0 \|\| ^26.13.0` | runs `.ts` by type stripping |
| typescript | 6.0.3 (workspace devDependency) | `tsc -p tsconfig.tools.json` in `check` |
| node:test | built in | tests beside code |
| Stryker 10.1.1 + `@muirjs/siryn-node-test` 0.0.2 | workspace devDependencies | mutation rows (CI) |

## Package Legitimacy Audit

Not applicable: the phase installs no package. Nothing is added to any `package.json` dependency list.

## Architecture Patterns

### System Architecture Diagram

```
shipped Markdown (5 files, 8 router restatements)
        |
        v
context.ts readContext --> parseRoutingBranches (per surface: lettered 1a..1e | sentences s1..sN)
        |                              |
        |                              v
        |                     branches {conditionText, destinations}
        |                       /                     \
        v                      v                       v
rgr-cases.json --> exhaustive / floors / mode-gates   drift.ts (NEW)
  (13 cases after RED-01)  (corpus asks: owner right?)   askClasses x surfaces -> class->owner map
                                                         source map (beck-seam) vs each copy map minus omits
        \__________________________ report rows ____________________/
                                       |
                         SUMMARY GREEN (exit 0) | RED (exit 1)
                                       |
              red workspace `check` script --> Workspace check CI; Stryker gate/routing rows
```

### Pattern 1: Ask-class drift rule (recommended code shape)

Measured behaviour: the owner function below, run over today's text with the seam sentence split applied, gives
"same map" for the three step-1 tables and omission-only differences for the four other copies
[VERIFIED: probe-drift.ts]. Names of imports are verified (`covers` case-routing.ts:30, `destinationsIn`
destinations.ts:63, `parsedOf` context.ts:47, `row`/`text` report.ts as used in exhaustive.ts:5,22).

```ts
// tools/routing-gate/drift.ts (sketch; wording of comments and labels is the executor's)
import { covers } from "../lib/routing/case-routing.ts";
import { destinationsIn } from "../lib/routing/destinations.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, parsedOf } from "./context.ts";

export interface AskClass { readonly id: string; readonly tokens: readonly string[] }

// Tokens are the source's own words; each must be contiguous in every copy that carries the class.
export const askClasses: readonly AskClass[] = [
  { id: "next-test", tokens: ["test comes next"] },
  { id: "assert", tokens: ["what a test should assert"] },
  { id: "name", tokens: ["how to name it"] },
  { id: "good-test", tokens: ["good test"] },
  { id: "pins", tokens: ["code that already works"] },
  { id: "make-pass", tokens: ["make a failing test pass"] },
  { id: "add-behavior", tokens: ["add a new behavior"] },
  { id: "change-behavior", tokens: ["change what working code does"] },
  { id: "improve-structure", tokens: ["improve structure or readability without changing behavior"] },
  { id: "clean-up", tokens: ["clean up this function"] },
  { id: "tidy-test-file", tokens: ["tidy this test file"] },
  { id: "dedupe", tokens: ["de-duplicate this module"] },
  { id: "just-finished", tokens: ["just finished making a test pass"] },
  { id: "test-file-code", tokens: ["happens to live in a test file"] },
  { id: "no-tests", tokens: ["no tests"] },
  { id: "test-itself", tokens: ["how it reads as a test"] },
  { id: "stance", tokens: ["already writes its tests"] },
  { id: "shape", tokens: ["structure this test"] },
  { id: "right-reason", tokens: ["fail for the right reason"] },
];

export const sourceSurface = "beck-seam";

// Each copy equals the source minus these classes (measured; RED-01 adds stance/shape/right-reason to the four
// subset copies' lists in the same commit that adds the wording to the source and the tables).
export const omits: Readonly<Record<string, readonly string[]>> = {
  "red-step1": [], "tpp-step1": [], "refactor-step1": [],
  "red-narrative": ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "test-itself"],
  "refactor-narrative": ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "test-itself"],
  "tpp-narrative": ["pins", "clean-up", "tidy-test-file", "dedupe", "just-finished", "no-tests", "test-itself"],
  "laws-classify": ["test-file-code", "no-tests"],
};

// The owner of a class on one surface: the first branch covering it, read at its smallest sentence. A sentence that
// names no skill but points back at a lettered branch ("is (a)") takes that branch's destinations; any other
// skill-less sentence takes its branch's destinations.
export const classOwner = (branches: readonly Branch[], kase: AskClass): { branchId: string; owner: string } | null => {
  const branch = branches.find((b) => covers(b, { matchTokens: kase.tokens }));
  if (branch === undefined) { return null; }
  const unit = branch.conditionText.split(/(?<=[.!?])\s/).find((s) => covers({ conditionText: s }, { matchTokens: kase.tokens })) ?? branch.conditionText;
  const named = destinationsIn(unit);
  const ref = /\bis \(([a-e])\)/.exec(unit)?.[1];
  const target = named.length > 0 ? named : ref === undefined ? branch.destinations : (branches.find((b) => b.branchId === `1${ref}`)?.destinations ?? []);
  return { branchId: branch.branchId, owner: target.join(">") };
};
```

The rule then builds the source map once, and for each surface in `omits` reports MISSING (source has, copy lacks,
not omitted), EXTRA (copy has, source lacks, or copy has an omitted class), and OWNER (both have, owners differ).
`Branch` above is `RoutingBranch` from `lib/routing/branches.ts:13-26` (or `CaseBranch` from case-routing.ts:15-20).
The sketch skips the house style (blank lines around control flow, braces); the executor applies it.

### Pattern 2: Removal control as a node:test on the real tree

Precedent: `tools/routing-gate/floors.test.ts:177-198` reads the real tree with `readContext`, edits one file's text
in memory with a whitespace-tolerant RegExp, rebuilds the context with `buildContext({ ...real.context, texts })` and
asserts the exact PASS/FAIL row. Use it for:

- D-03: remove one ask class from one copy (for example `, de-duplicate this module` from tpp step 1, which today's
  gate misses) and assert the drift row FAILs naming `tpp-step1`, `dedupe`; plus an EXTRA case (add a class to one
  narrative) and an OWNER case.
- D-05: per RED-01 ask, remove it from one table and assert the `[cls-01] exhaustive -- <table> routes c1N` FAIL
  row; remove it from the seam and assert the `coverage floor -- beck-seam` FAIL row (after the floor gains c11-c13)
  and the drift row FAIL. Measured: each table removal gives exactly one FAIL row (probe-red01.ts). A removal regex
  must be anchored to the step-1 table (for example `(?<=how to name it, )` is wrong for red, whose Doing bullet holds
  the same words first; anchor on `how to\s+structure this test, whether this test will fail` inside item 1 or
  slice the section first).

Optional, same proof in the established adversarial form: an evasion entry per removal in
`tools/evasions/attack-entries.ts` (the PIN1-PIN4 precedent, lines 323-369), which then needs its row in
`check-rgr-routing.evasions.test.ts` (expected list, removed/added counts) and the header count
`entries: 45 (38 caught, 0 OPEN work, 7 unclosable ceilings)` updated.

### Anti-Patterns to Avoid

- **Pointer-only step-1 tables:** that is variant C of the unrun placement A/B (deferred).
- **Byte-equality guard:** fails on deliberate paraphrases (CONTEXT discussion log).
- **Splitting on `;` inside the guard:** measured to break branch (c)'s two-hop in the step-1 tables ("...in
  tddux-red, ...; then tddux-tpp applies...") into one-destination clauses -> false OWNER diffs. Split the one source
  sentence in the Markdown instead.
- **Choosing match tokens that other branches also contain:** "structure" alone is covered by branch (d) ("improve
  structure or readability"), and "for the right reason" alone is covered by a two-destination sentence in laws
  (line 111, "fails for the right reason ... tddux-tpp then chooses"), which is why Phase 25 saw laws "misroute the
  third". "fail for the right reason" is not a substring of "fails for the right reason".
- **Planning ids in workspace source comments:** layout test fails.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Splitting a surface into branches | a new Markdown splitter | `parseRoutingBranches` (`lib/routing/branches.ts`) | already heading-anchored, fail-closed, tested to mutation 100 |
| Which skill a sentence routes to | a substring search for slugs | `destinationsIn` (`lib/routing/destinations.ts`) | negation- and hedge-aware; exclusion clauses name all three skills |
| Token containment | a new matcher | `covers` (`lib/routing/case-routing.ts:30`) | same definition the corpus uses |
| Reading the tree | own fs walk | `readContext` / `buildContext` / `parsedOf` | the gate's single read, fail-closed |
| Removal controls | Stryker runs or hand-reverts | in-memory edit + `buildContext` (floors.test.ts:177-198) | fast, deterministic, runs in `check` |
| Routing eval case files | hand-written `evals/tddux/routing/routing-c1N/` | `node tools/evals/port-cases.ts` | generator owns the format; hand edits drift |

## Q3: RED-01 specifics

### Branch (a) today (byte-identical in all three tables)

```
   a. Asking which test to write next -- what test comes next, what a test should assert, how to
      name it, whether this is a good test, or which tests to add to code that already works (each
      such test is a pin): that is the red step, and the red step is tddux-red.
```

[VERIFIED: tddux-red/SKILL.md:170-172, tddux-tpp/SKILL.md:165-167, tddux-refactor/SKILL.md:163-165]

### Measured baseline

Adding cases c11 (`["already writes its tests"]`), c12 (`["structure this test"]`), c13
(`["fail for the right reason"]`) to today's text gives 10 failures: 9 `[cls-01] exhaustive -- <table> routes
c1N -- no branch on this surface routes it to tddux-red` rows plus `[cls-03] mode gate admission -- red-modes ... does
not admit [c11, c12, c13]` [VERIFIED: probe-red01.ts output, matches 25-06-SUMMARY.md:155].

### Recommended wording (measured green)

Applied on a scratch copy of the tree; result: gate exit 0, SUMMARY "13 corpus cases exhaustive ...", evasion suite
exit 0 "38 CAUGHT, 0 OPEN, 7 unclosable CEILING", descriptions unchanged [VERIFIED: scratch run this session]. See Code
Examples for the four exact replacements. They are chosen so every evasion anchor still matches:

- F4 / F4b anchor the last line of red's branch (a): `      such test is a pin): that is the red step, and the red
  step is tddux-red.` (attack-entries.ts:57, 81) -> kept byte-identical.
- PIN1/3/4 remove `, or which tests to add to code that already works (each\n      such test is a pin)` (82 chars)
  -> kept; PIN2 removes the one-line seam segment (73 chars) -> kept.
- M12 anchors red's Doing line 32 `  test to write next, how to shape or name it, whether this is a good test, which
  tests to add to` (attack-entries.ts:211) -> kept.
- E1 removes red's whole branch (a) (`surface-entries.ts:14`), so its removed count rises from 276 to 422; that one
  number in `check-rgr-routing.evasions.test.ts` (the table asserted near line 518) must change. This is unavoidable
  for any wording added to red's branch (a) [VERIFIED: scratch test run, actual `[ 'E1', 422, 0 ]`].

The price is one short raw line per edited table and seam (`codebase already writes its tests, how to`), invisible
in rendered Markdown. Reflowing instead is allowed but then also changes the PIN removed counts and possibly the F4
and M12 anchors, all in the same commit.

### Other files RED-01 touches (c10 precedent, 25-RESEARCH.md:616-654)

1. `tools/rgr-cases.json`: append c11-c13 (requests verbatim from REQUIREMENTS.md:89-90: "How do I match how this
   codebase already writes its tests?", "How should I structure this test?", "Does this test fail for the right
   reason?"); `defectRef` naming reviewer B finding 1; update `provenance` / `provenance_note` (they count cases).
2. `tools/routing-gate/floors.ts`: add `"c11", "c12", "c13"` to the `beck-seam` floor (measured covered) and rewrite
   the "Known gap" comment (94-97), which becomes false.
3. `e2e-rgr-routing/prompts/c11-<slug>.md`, `c12-...`, `c13-...`: the request plus one trailing LF (format of
   `c10-tests-for-working-code.md`); `e2e-rgr-routing/suite.json`: three `prompts` entries and the "Ten entries" /
   "ten questions" notes; `targets.json` "ten-case" focus text.
4. `node tools/evals/port-cases.ts` from the repo root regenerates `evals/tddux/routing/routing-c11..c13/`
   (`prompt.md` with `tags: [routing, owner-tddux-red]`, `max_turns: 3`, `allowed_tools: [Read, Glob, Grep, Skill]`;
   graders `owner-fired.md`, `quiet-tddux-refactor.md`, `quiet-tddux-tpp.md`, as `routing-c10` has) and rewrites the
   trigger suites; confirm `git diff --stat` shows only the three new folders.
5. Count and id pins that fail until updated (measured on the scratch copy; 8 failing tests in the routing subset):
   `tools/check-rgr-routing.test.ts:25` ("180 rows") and `:34` (summary counts);
   `tools/routing-gate/context.test.ts:106`; `tools/routing-gate/exhaustive.test.ts:59-63` (row counts `[30, 34, 10]`
   -> `[39, 37, 13]`) and `:178` (add `red-step1 routes c11/c12/c13`); `tools/routing-gate/floors.test.ts:167-175`
   and `:194`; `tools/check-rgr-routing.evasions.test.ts` E1 count; `tools/grading/grade.test.ts:272` (corpus id
   list); `tools/evals/port-cases.test.ts:247-251` ("ten" -> "thirteen", `length: 10` -> 13).
6. The drift guard's `omits` for the four subset copies gain `stance`, `shape`, `right-reason`.

### Descriptions (D-06)

| Skill | Folded description chars | Cap |
|-------|--------------------------|-----|
| tddux-red | 1507 | 1536 |
| tddux-tpp | 1073 | 1536 |
| tddux-refactor | 1510 | 1536 |
| tddux-coach | 1364 | 1536 |

[VERIFIED: gate rows `[cls] description char cap` and probe-desc.ts using `foldedDescription`; cap quoted from
`tools/evals/check-skills.ts:37` `const descriptionCap = 1536;`]. The recommended wording touches no frontmatter;
the scratch run printed the same three numbers. D-06's check: the gate's `description char cap` rows before and after,
plus `node tools/evals/check-skills.ts` (prints `check-skills: OK - 4 skills, ...` today).

## Q4: tools/evals checks that read these files

| Check | Reads | Affected by this phase? |
|-------|-------|-------------------------|
| `check-skills.ts` (skill contract) | every `SKILL.md`: Doing section before Decision procedure, Explain-mode hand-off phrase `as a definition rather than as which one fits the code`, stance phrases such as `coach mode`, description cap, example report lines | No, if the new wording avoids its listed phrases (it does) |
| `loop-text.test.ts`, `leaf-read-text.test.ts` | exact sentences counted once per skill (loop, read sentences) | No: none of the pinned sentences is in branch (a), the Doing bullet or the seam |
| `shipped-contract.test.ts` | folded descriptions, docs naming tddux-coach, version location | No |
| `check-provenance.ts` | planning notes in `plugins/tddux` | Only if a planning id slips into shipped text |
| `check-citations.ts` | author names from ATTRIBUTION.md | No names in the new wording |
| `port-cases.test.ts` | the routing corpus via `routingCases` | Yes: count pin (Q3 item 5) |
| `check-cases.ts` | every `evals/` suite folder | Validates the three generated routing folders |

No byte hash, capture or checksum of `SKILL.md` or `red-green-refactor.md` exists in `tools/evals` (the only
`createHash` users are `slim.ts` and `templates.ts`, for run folders and lockfiles) [VERIFIED: search + read]. In the
red workspace, `variants/build-variants.ts:128-170` anchors each skill's step-1 lead-in lines (the `1. Classify ...`
through `Take the FIRST branch that matches:` lines) and the narrative headings: RED-01 must not rewrap those lines.
`tools/check-variants.ts` hashes the generated `out/` trees, rebuilt by `check-variants.ts build` in the same `check`
run, so nothing committed pins them. The refactor workspace reads `red-green-refactor.md` only for topic tokens
(`check-backing.ts:33-45`: `red-green-refactor`, `two rules`, `fake it`, `triangulate`, `obvious implementation`,
`tddux-tpp`) and link targets; the sentence split and RED-01 wording keep all of them.

## Common Pitfalls

### Pitfall 1: The red Doing-mode bullet is forgotten
**What goes wrong:** branch (a) edits alone leave `[cls-03] mode gate admission -- red-modes` red.
**Why:** the mode gate runs before step 1, so the gate requires `## Two modes` to admit every tddux-red case.
**How to avoid:** edit lines 33-34 of tddux-red/SKILL.md in the same commit (Code Examples).
**Warning sign:** "coach clause does not admit [c11, c12, c13]".

### Pitfall 2: Evasion anchors and removed counts
**What goes wrong:** rewrapping branch (a), the seam's line 64 or red's line 32 makes F4/F4b/M12 print `[BAD
TEST] ... anchor did not match` or changes PIN counts.
**How to avoid:** the anchor-preserving wording; update E1's count (276 -> 422 for the recommended text).

### Pitfall 3: Count pins scattered across tests
**What goes wrong:** the gate is green but `npm run check` fails on row totals and id lists.
**How to avoid:** Q3 item 5 is the full list measured on a scratch copy; the drift guard adds its own rows, so plan 1
updates the row-total pins too; rerun the red workspace `check` before committing.

### Pitfall 4: Corpus case without its prompt file
**What goes wrong:** `port-cases.ts` throws "routing case c11: expected one prompt file, found 0" and
`selfcheck-routing.ts` `[crux 5]` fails (the c10 revert, 25-RESEARCH.md:619-623).
**How to avoid:** corpus case, prompt file, suite.json entry and regenerated eval folder in one commit.

### Pitfall 5: Eval-tuned paragraph (FUT-RED-PARA)
**What goes wrong:** touching tddux-red lines 96-133 (the long loop paragraph) re-opens an eval-tuned text.
**How to avoid:** RED-01 touches only lines 33-34 and 170-171 of tddux-red; the drift guard edits no SKILL.md.

### Pitfall 6: A paid eval that cannot see the change
**What goes wrong:** the natural-prompt routing cases (`evals/tddux/routing/routing-c1N`) pass when tddux-red's
description triggers it directly; the description already promises these asks, so a pass says nothing about branch
(a). The body routes only after a sibling skill has loaded.
**How to avoid:** the D-08 proposal adds a forced-sibling arm (prompt starting `/tddux:tddux-tpp ` or
`/tddux:tddux-refactor ` followed by each ask, grader: tddux-red fired), the `-invoke` suite form
(`evals/tddux/doing-tddux-tpp-invoke/*/prompt.md`). That arm measures the step-1 table of the forced skill.

### Pitfall 7: Stale comments and notes
**What goes wrong:** `floors.ts:94-97` ("Known gap ... routes nowhere") and the suite notes ("Ten entries") become
false; reviewers flag them.
**How to avoid:** rewrite them in the RED-01 commit.

## Code Examples

### RED-01 replacements (exact, measured green on a scratch copy)

Branch (a), identical in tddux-red (170-171), tddux-tpp (165-166), tddux-refactor (163-164): replace the first line
and insert two lines; the `name it, ...` and `such test is a pin): ...` lines stay byte-identical.

```
   a. Asking which test to write next -- what test comes next, what a test should assert, how to
      structure this test, whether this test will fail for the right reason, how to match how the
      codebase already writes its tests, how to
      name it, whether this is a good test, or which tests to add to code that already works (each
      such test is a pin): that is the red step, and the red step is tddux-red.
```

tddux-red `## Two modes` Doing bullet, lines 33-34 (lines 31-32 and 35 unchanged):

```
  code that already works, how to structure this test, whether this test will fail for the right
  reason, how to match how the codebase already writes its tests, or an ask to add a new behavior,
  which the red step opens first before the green step takes it. Run the decision
```

`red-green-refactor.md` seam, after line 63 (line 64 unchanged):

```
branch that fits. An ask about which test comes next -- what a test should assert, how to name it,
how to structure this test, whether this test will fail for the right reason, how to match how the
codebase already writes its tests,
whether this is a good test, which tests to add to code that already works (each such test is a pin) --
```

`red-green-refactor.md` lines 73-74, the sentence split the drift guard needs (lands with the guard):

```
does a target that carries no tests (characterization tests pin its behavior first). An
ask about the test itself -- what it should assert, how it reads as a test -- is the red step, and
```

### Corpus cases

```json
{ "id": "c11", "request": "How do I match how this codebase already writes its tests?", "expectedOwner": "tddux-red", "expectedSecondHop": null, "defectRef": "...", "matchTokens": ["already writes its tests"], "rationale": "..." },
{ "id": "c12", "request": "How should I structure this test?", "expectedOwner": "tddux-red", "expectedSecondHop": null, "defectRef": "...", "matchTokens": ["structure this test"], "rationale": "..." },
{ "id": "c13", "request": "Does this test fail for the right reason?", "expectedOwner": "tddux-red", "expectedSecondHop": null, "defectRef": "...", "matchTokens": ["fail for the right reason"], "rationale": "..." }
```

Ids c11-c13 are a free choice (Claude's discretion); the tokens are the measured ones.

## State of the Art

| Old approach | Current approach | When changed | Impact |
|--------------|------------------|--------------|--------|
| `.mjs` routing gate with one parser file | erasable TS split into `lib/routing/` + `routing-gate/` | Phase 25 | a new rule is one file + test in `routing-gate/` |
| Corpus-only routing proof | corpus + ask-class drift map (this phase) | Phase 28 | drift in unsampled classes becomes visible |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The `[cls-05]` label prefix and the module name `drift.ts` | Q2, Pattern 1 | Cosmetic; any free label works |
| A2 | Paid-run cost about $0.10 per routing run (from evals/results/rename-23.2/RESULTS.md lines 57-110: 40 runs $3.97, 42 runs $4.34), so 3 cases x 2 models x 5 sessions natural arm about $3, forced-sibling arm (3 asks x 2 siblings x 2 models x 5) about $6-9 | Pitfall 6, Open Question 8 | Estimate only; the proposal to Lars states it as such |
| A3 | `tools/grading/grade.test.ts` fails only on its corpus id pin (`:272`) once c11-c13 exist; the scratch run failed the whole file, most likely because the scratch copy lacks workspace-root fixtures | Q3 item 5 | Executor reruns the real `check` and fixes what it reports |
| A4 | Reviewers accept one short raw line per edited table | Code Examples | If not, reflow and update PIN counts and anchors in the same commit |

## Open Questions (all RESOLVED, Claude's recommendation)

1. **Is tddux-coach the fifth copy?** RESOLVED (Claude's recommendation): no. The five files are the seam reference,
   the three doing `SKILL.md` files and `three-laws-and-test-selection.md` (Phase 22 record). Coach's hand-off list is
   a pointer without first-match, two-hop or residual rules and carries none of the registry's class tokens, so it
   stays out of the guard; record that in the plan.
2. **Which copies must match the source fully?** RESOLVED (Claude's recommendation): the three step-1 tables (full,
   measured equal after the sentence split); the three narratives and the laws paragraph match "minus declared
   omissions", pinned as exact lists, so a copy that drops another class or gains an omitted one fails. Adding the
   missing classes to the narratives would change shipped text beyond SC3 and alter the placement A/B's baseline arm.
3. **Extend the gate or a new module?** RESOLVED (Claude's recommendation): a new rule family file
   `tools/routing-gate/drift.ts` inside the existing gate (runs in the red workspace `check`, mutation `gate` row, no
   workflow edit). Not corpus cases (they become eval prompts and cannot see extras).
4. **The semicolon sentence in the seam source.** RESOLVED (Claude's recommendation): split it into two sentences in
   `red-green-refactor.md` (lines 73-74) in the guard's commit. It changes no meaning, keeps every check green
   (beck-seam goes from 6 to 7 branches; no test pins that count or the residual's `#s8` id), and is part of the
   combined instruction-file review (D-07).
5. **D-04 scope.** RESOLVED (Claude's recommendation): add the tddux-red Doing-mode bullet (lines 33-34) to D-04's
   list; without it the gate's mode-gate rule stays red (measured). Laws and the narratives are not edited; their
   omit lists absorb the three new classes.
6. **Removal control form.** RESOLVED (Claude's recommendation): node:test cases on the real tree with in-memory
   edits (floors.test.ts:177-198 pattern), one per RED-01 ask per table and the seam, plus the D-03 drift controls
   (missing, extra, owner). Evasion entries are optional extra proof.
7. **Guard before RED-01?** RESOLVED (Claude's recommendation): yes. Plan 1 lands the guard and the sentence split
   with the RED-01 classes already in the registry (absent everywhere, so green); plan 2's wording must then reach the
   source and all three tables together or the guard goes red.
8. **D-08 paid run shape.** RESOLVED (Claude's recommendation, put to Lars, not run): two arms on Opus 5.5 and Sonnet
   5.5, 5 sessions each: (a) the generated natural routing cases `routing-c11..c13` (regression and trigger check);
   (b) a forced-sibling arm, 3 asks x {`/tddux:tddux-tpp`, `/tddux:tddux-refactor`} with a "tddux-red fired"
   grader, which is the arm that measures branch (a). Cost about $9-12 total [ASSUMED, A2]. Committed but not run.
9. **Narrative and laws parity as a follow-up?** RESOLVED (Claude's recommendation): out of scope; record as a
   0.1.x note priced at "edit four prose sections + review", tied to the placement A/B decision.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | gate, tests | yes | 26.13.0 | -- |
| red workspace `node_modules` (tsc, Stryker) | `check`, mutation | yes (installed; not read) | typescript 6.0.3 | CI |
| `claude` CLI | D-08 paid run only | not probed (agents must not run it) | -- | Lars runs it after his yes |

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | node:test (Node.js 26.13.0 local, 24 in CI) + `tsc -p tsconfig.tools.json` |
| Config file | `.claude/skills/tddux-red-workspace/package.json` (`check` script), `stryker.config.ts`, `stryker.test-code.config.ts` |
| Quick run command | from the red workspace: `node --test tools/routing-gate/drift.test.ts tools/routing-gate/exhaustive.test.ts tools/routing-gate/floors.test.ts` and `node tools/check-rgr-routing.ts` |
| Full suite command | `npm --prefix .claude/skills/tddux-red-workspace run check` (heavy-lock work under `/lars-shared-machine`); `node tools/evals/port-cases.ts`, then the single `tools/evals` checks `node --test tools/evals/port-cases.test.ts`, `node tools/evals/check-skills.ts`, `node tools/evals/check-cases.ts` |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SRC-02 | each copy's ask-class map equals the source's minus its omits | unit + real tree | `node --test tools/routing-gate/drift.test.ts` | no, Wave 0 |
| SRC-02 | removing one class from one copy fails naming file, class, branch | real-tree removal control | same file | no, Wave 0 |
| SRC-02 | the gate runs the rule | CLI | `node tools/check-rgr-routing.ts` (exit 0, drift rows PASS) | yes (rows added) |
| RED-01 | c11-c13 routed to tddux-red by all three tables, seam and red-modes | real tree | `node tools/check-rgr-routing.ts`; `node --test tools/routing-gate/exhaustive.test.ts tools/routing-gate/floors.test.ts tools/routing-gate/mode-gates.test.ts` | yes (pins updated) |
| RED-01 | removing each new ask turns the gate red | removal control | new tests in `exhaustive.test.ts` / `floors.test.ts` (or a new file) | no, Wave 0 |
| RED-01 | prompts derived one-to-one | selfcheck | `node selfcheck-routing.ts` (`[crux 5]`, `[crux 6]`) | yes |
| RED-01 | routing eval folders generated | generator + test | `node tools/evals/port-cases.ts`; `node --test tools/evals/port-cases.test.ts` | yes (count pin updated) |
| D-06 | descriptions unchanged | gate rows + contract | `description char cap` rows read 1507/1073/1510; `node tools/evals/check-skills.ts` | yes |
| SC2 | instruction-file review | manual (agents) | thermos x2 + `plugin-dev:skill-reviewer` | manual |
| SC5 | mutation 100 on every config | CI | Workspace mutation `gate`, `routing`, test-code rows; Evals mutation | CI |
| SC3 | no paid run without Lars's yes | manual gate | -- | manual |

### Sampling Rate

- **Per task commit:** the quick run command plus `node tools/check-rgr-routing.evasions.ts` when SKILL.md text
  changed.
- **Per wave merge:** the red workspace `check` (under the shared-machine lock).
- **Phase gate:** full `check` green, `tools/evals` single checks green, CI mutation rows 100 on the last commit.

### Wave 0 Gaps

- [ ] `tools/routing-gate/drift.ts` + `drift.test.ts` (and the `check` script entry, which also feeds Stryker's
      `testFiles`)
- [ ] removal-control tests for c11-c13

## Security Domain

`security_enforcement` is absent from `.planning/config.json`, so enabled.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | -- |
| V3 Session Management | no | -- |
| V4 Access Control | no | -- |
| V5 Input Validation | low | the gate reads tracked repo files only; the corpus is read field by field (`context.ts:78-98`); keep regexes anchored or literal (`destinations.ts:18-21` notes the quadratic-time trap) |
| V6 Cryptography | no | -- |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| PII in a public repo (maintainer work identity) | Information disclosure | allowlist-inversion scan (`check-evals.ts`, refactor `check-hygiene.ts`) over the new prompt files and docs; never write the forbidden value |
| Non-ASCII bytes in shipped text | Tampering (rendering, grep false negatives) | `check-evals.ts` clause 8 sweeps `e2e-rgr-routing`; ASCII-only wording |
| Prompt-injection-shaped text in eval prompts | Tampering | prompts are the three plain requests; no file pointers |
| Regex denial of service in new guard code | DoS | literal `includes` tokens; the one new RegExp (`\bis \(([a-e])\)`) is linear |

## Sources

### Primary (HIGH confidence)
- This repository, read this session: the five shipped files; `tools/routing-gate/*.ts`, `tools/lib/routing/*.ts`,
  `tools/check-rgr-routing*.ts`, `tools/evasions/*.ts`, `tools/rgr-cases.json`, `variants/build-variants.ts`,
  `stryker*.ts`, `package.json` of the red workspace; `.github/workflows/workspace-mutation.yml`;
  `tools/evals/check-skills.ts`, `shipped-text.ts`, `loop-text.test.ts`, `leaf-read-text.test.ts`,
  `port-cases.ts`, `mutation-rows.test.ts`; Phase 22 deferred-items Q-3; Phase 25 CONTEXT D-11 and RESEARCH.
- Probes (scratchpad, not committed): `probe-classes.ts`, `probe-drift.ts`, `probe-red01.ts`, `probe-evade.ts`,
  `probe-desc.ts`; a scratch copy of `plugins/tddux` + the red workspace `tools/` with the recommended wording, on which
  the gate, the evasion suite and the routing tests were run.

### Secondary / Tertiary
- None. No web source was needed.

## Metadata

**Confidence breakdown:**
- Five files and differences: HIGH - read and parsed with the gate's own code.
- Drift guard design: HIGH for the measured maps; MEDIUM for the exact module shape (Claude's discretion).
- RED-01 wording: HIGH - gate and evasion suite green on a scratch copy; reviewer acceptance of the short line is
  ASSUMED (A4).
- Paid eval cost: LOW - estimate (A2).

**Research date:** 2026-12-11
**Valid until:** until any of the five files or the routing gate changes
