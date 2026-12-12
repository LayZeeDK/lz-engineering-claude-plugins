---
phase: 28
phase_name: "One source for the step-ownership paragraph"
project: "tddux"
generated: "2026-12-12"
counts:
  decisions: 4
  lessons: 5
  patterns: 3
  surprises: 3
missing_artifacts:
  - "28-UAT.md"
---

# Phase 28 Learnings: One source for the step-ownership paragraph

## Decisions

### A drift guard over a registry of ask classes, not one generated paragraph
The step-ownership paragraph lives in eight places with different jobs (the seam, three step-1 tables, three
narratives, the three-laws `Classify first:` paragraph). Phase 28 kept the copies and added `drift.ts`: a registry of
ask classes, pinned omissions per copy, and FAIL rows for MISSING, EXTRA, OWNER and DANGLING.

**Rationale:** each copy is worded for its own reader; generating one text into eight places would have changed
shipped wording far beyond RED-01.
**Source:** 28-CONTEXT.md D-09, D-10; 28-01-SUMMARY.md

### The narratives keep their old asks by design
The narrative sections that step 1 points to were left as subset copies with pinned omissions (IR-12, IR-32).

**Rationale:** widening them is narrative parity, a separate change with its own review cost.
**Source:** 28-INSTRUCTION-REVIEW.md IR-12, IR-32

### The paid eval was proposed, not run, inside the phase
28-03 wrote 28-EVAL-PROPOSAL.md with a fixed reading rule; Lars approved it on 2026-12-12 ("Approve RED-01 paid
eval."). It runs at milestone close, after the milestone review round, so it measures the final shipped text.

**Rationale:** the review loop kept changing the right-reason paragraph; an earlier run would have measured wording
that does not ship.
**Source:** 28-CONTEXT.md D-12; AFK-LOG-2026-12-09.md

### Late wording findings batched to the milestone round
After round 9 found nothing above low, the remaining wording points (IR-24, IR-29, IR-30, IR-44, IR-49, IR-52) went
to the milestone review round as one edit with one review.

**Rationale:** every shipped-text edit restarts a three-reviewer round; batching keeps the loop finite.
**Source:** 28-INSTRUCTION-REVIEW.md

## Lessons

### A token guard on a gloss word is hollow
WR-01: the c12/`shape` guard matched only "arrange-act-assert", so replacing the structure clause while keeping the
parenthetical stayed green. Guard the clause itself, and add a removal control that edits only the clause.

**Source:** 28-REVIEW.md WR-01; 28-REVIEW-FIX.md

### An allowed omission can hide a contradiction
WR-02: the three-laws paragraph was listed as an allowed omission while it actually routed the new asks to "no skill
owns it". An omission list needs a reason per entry, checked against what the omitted copy says.

**Source:** 28-REVIEW.md WR-02

### First-match routing makes substrings dangerous
"structure this test" is a substring of "restructure this test" (a tidy, branch (d)); "fit the way the codebase writes
its tests" caught "rewrite this test file to match". A new clause in a first-match branch needs a guard word that
tidy asks do not contain ("the test being written", "a new test").

**Source:** 28-INSTRUCTION-REVIEW.md IR-01, IR-17, IR-33

### Each fix to an instruction paragraph opened a new edge
The right-reason paragraph went through rounds 3 to 9; each round's fix exposed a new path (report line vs no line,
false green as pin, stand-in vs stop, advice-only runs). Write the paragraph against every rule it touches at once
(stop, run, stand-in, RED, PIN, false green, fixed after a verdict, no-line list) before the first review.

**Source:** 28-INSTRUCTION-REVIEW.md rounds 3-9

### Verify the review the success criterion names
28-VERIFICATION round 1 found SC2 unmet: only the skill reviewer had seen the final text, while SC2 names three
reviewers. Run every reviewer a criterion names on the final text, not only on round 1.

**Source:** 28-VERIFICATION.md (previous_status gaps_found)

## Patterns

### FAIL rows, never skips
Every way the drift rule can fail to run (no source, no omission list, unparsed copy, dangling back-reference,
unknown omission) produces a named FAIL row; evasion entry CLS5 proves the registry row fires.

**Source:** 28-SECURITY.md T-28-02

### Test-support code out of the gate's reader
Removal-control utilities and one real-tree loader live in `routing-gate/context-edits.ts`, imported only by tests,
so `context.ts` stays the gate's reader.

**Source:** 28-INSTRUCTION-FIX.md round 5 (IR-35, IR-36)

### Forced dispatches after every code push
Each fix round pushed once and read forced Workspace and Evals mutation dispatches; a later push cancels the earlier
pair, so only the last complete pair counts.

**Source:** 28-INSTRUCTION-FIX.md, 28-REVIEW-FIX.md

## Surprises

### Eight copies, not five
The roadmap said five files; research found eight copies across five files, including the three-laws paragraph that
step 2 sends readers to.

**Source:** 28-RESEARCH.md; 28-CONTEXT.md D-09

### The eval proposal drifted from itself
Adding c5 and c9 to Arm A changed the question to Lars (88 sessions) but not the tables and run set (72); the security
auditor caught it.

**Source:** 28-SECURITY.md auditor note 4

### A weekly usage limit stopped the verifier mid-run
The re-verification resumed after the reset with SendMessage and finished without rework.

**Source:** session record, 2026-12-12
