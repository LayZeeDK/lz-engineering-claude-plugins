---
phase: 27
phase_name: "Eval harness and security debt"
project: "tddux"
generated: "2026-12-11"
counts:
  decisions: 4
  lessons: 5
  patterns: 3
  surprises: 3
missing_artifacts:
  - "27-UAT.md"
---

# Phase 27 Learnings: Eval harness and security debt

## Decisions

### Zod for every JSON parse site in tools/evals, in its own plan after the rest
Lars asked whether the rewritten scripts use npm packages where relevant, and ruled "1: I want in in a plan after
27-12". Plan 27-13 moved every JSON parse in harness and test code onto Zod 4.6.7 schemas (two documented
exceptions: `stryker.base.ts` and one check-skills test) and deleted the hand-written checks Zod replaced.

**Rationale:** one schema per record type is one source of truth for its shape; running it last kept the twelve
earlier plans' mutation baselines readable.
**Source:** 27-CONTEXT.md D-18, REQUIREMENTS.md HRN-07, 27-13-SUMMARY.md

### Q10 (`for...of` style) declined under the Array-methods rule
27-02 converted `forEach` calls to `for...of` as review item Q10 asked; Claude reverted it (d11c1341) because Lars's
standing rule (2026-10-27) prefers Array methods outside performance-critical code, and amended SC1 and HRN-01.

**Rationale:** a review item from an earlier milestone does not outrank a standing ruling of Lars's.
**Source:** AFK-LOG-2026-12-09.md, 27-VERIFICATION.md (round 1 gap), 27-02-SUMMARY.md update note

### Scoped grants go into new `-v2` suites; old suites pinned by sha256
SEC-01 added ten `-v2` apply suites with scoped `Edit`, `Read`, `npx vitest` and `npx tsc` grants and left the
recorded suites byte-identical, pinned by sha256 in apply-suites.test.ts.

**Rationale:** recorded run sets must stay reproducible; a grant change is a new suite, not an edit.
**Source:** 27-10-SUMMARY.md, 27-RESEARCH.md (Open Questions, RESOLVED)

### WR-02 and every Info item left open with reasons
The fixer took CR-01 and WR-01, WR-03..WR-09; WR-02 (templates shared across checkouts) predates the phase and goes
to the milestone review round.

**Rationale:** same scope rule as Phase 26: the phase fixes what it caused or what blocks a merge.
**Source:** 27-REVIEW.md (Fix scope)

## Lessons

### A merged review needs both halves before the fixer runs
Splitting the review into source (A) and tests (B) let each reviewer read its 23-25 files in full; B found the
line-ending dependence (WR-04) and the grandchild-kill test without a positive control (WR-05), which A could not see.

**Source:** 27-REVIEW-A.md, 27-REVIEW-B.md

### Exact pins expose messages that partial regexes hid
WR-09's exact pins showed `npm must be true or absent` and an overlay refusal naming the whole list instead of the
bad entry; both were invisible under the old partial regexes.

**Source:** 27-REVIEW-FIX.md (WR-09)

### Byte-exact tests need a `.gitattributes`, not only a CI setting
The sha256 pins and the port-cases drift test passed in CI only because the workflow turns `core.autocrlf` off; a
default Windows checkout failed all 14 legs. `evals/** text=auto eol=lf` fixed it for every checkout.

**Source:** 27-REVIEW-B.md WR-01, commit b0a6806c

### A new error message is a new mutation target
CR-01's refusal took three CI rounds: the `', '` separator and then `length > 1` each survived once. Pin the whole
message, including the single-item form, in the first test.

**Source:** 27-REVIEW-FIX.md (CI table)

### Lenient reader schemas weaken writer tests
Reading a writer's output through a reader schema with `.catch(true)` and stripped keys let a writer omit `scored` or
`weight` and still pass; writer tests now read through a strict `z.json()` leaf.

**Source:** 27-REVIEW-B.md WR-06, commit eb8e6268

## Patterns

### Review in two parts by file kind, merged with phase-wide ids
Part A source and workflows, part B tests and fixtures, merged into one REVIEW.md that names each source finding.

**Source:** 27-REVIEW.md

### Security auditor output saved by the orchestrator, open items closed from evidence
The auditor has no Write tool; its one low open item (T-27-51, row durations) was closed by reading the durations from
`gh run view --json jobs` into 27-13-SUMMARY.md, the mitigation it named.

**Source:** 27-SECURITY.md, 27-13-SUMMARY.md (Row durations)

### Forced Evals mutation dispatch as the done-check for every round
Every plan and fix round read a forced `workflow_dispatch` run, so incremental caching could not hide a survivor.

**Source:** 27-13-SUMMARY.md, 27-REVIEW-FIX.md, T-27-50

## Surprises

### Zod was already in the lockfile
Zod 4.6.7 arrived transitively through mutation-server-protocol before the phase; adding it as a direct dependency
changed no locked bytes.

**Source:** 27-SECURITY.md T-27-SC

### `assertBelowRuns` was safe after all
Round 1 verification flagged a `runs/../x` escape; `forwardSlashes` calls `path.resolve` first, and an existing test
already refuses `runs/../escape`. The item was withdrawn.

**Source:** 27-VERIFICATION.md (round 2)

### Re-aggregating an old run set dropped results silently
repro-22.1 re-aggregated to 21 refactor runs instead of 30 because case tags had changed since; nothing reported it
until CR-01 made aggregate refuse.

**Source:** 27-REVIEW-A.md CR-01, commit 1ab2320a
