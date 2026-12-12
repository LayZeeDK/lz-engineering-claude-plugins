---
phase: 26
phase_name: "Refactor workspace port"
project: "tddux"
generated: "2026-12-11"
counts:
  decisions: 4
  lessons: 5
  patterns: 3
  surprises: 3
missing_artifacts:
  - "26-UAT.md"
---

# Phase 26 Learnings: Refactor workspace port

## Decisions

### Port first, then mutation to 100, one CI row per plan
Plans 01-07 moved the refactor workspace to TypeScript with printed output held byte-identical to a committed capture;
plans 08-18 each took one or two Workspace mutation rows to 100 and confirmed every earlier row stayed there.

**Rationale:** a port bug and a test gap look the same in a mutation report; separating them kept each round's
survivors attributable to one plan.
**Source:** 26-CONTEXT.md, 26-01..26-18-SUMMARY.md

### Remove equivalent mutants by simplifying code, disable only what cannot be simplified
Executors replaced index loops with slices, dropped fallbacks nothing read and removed no-op regex parts; 34 mutants
stayed disabled, each with a reason.

**Rationale:** a disable comment is a claim a later edit can falsify; simpler code removes the claim. Every
simplification was proved with an old-vs-new differential run on generated inputs plus a broken control copy.
**Source:** 26-12..26-18-SUMMARY.md, D-07

### Fix scope after review: warnings plus the one Info item the phase caused
WR-01..WR-03, IN-09 (a dropped regex anchor that made long answers quadratic) and IN-14 were fixed; other Info items
predate the phase and stay open with reasons.

**Rationale:** the phase owns regressions it introduced, not every old gap a reviewer sees.
**Source:** 26-REVIEW.md (Fix scope)

### Targeted local Stryker runs allowed under the shared lock
Lars, 2026-12-10: "You may run targeted mutation test runs locally instead of delegating all mutation test runs to
CI. Comply with /lars-shared-machine". CI stays the done-check.

**Rationale:** a narrowed local run finds survivors in minutes instead of a 40-minute CI round.
**Source:** AFK-LOG-2026-12-09.md

## Lessons

### A repo-relative path in a test breaks inside the Stryker sandbox
Plan 12 lost a CI round to a test comparing a path relative to the repo root; tests now read the tree through
`import.meta.dirname`, which resolves to the real repo from the sandbox.

**Source:** 26-12-SUMMARY.md, 26-15-SUMMARY.md

### A rewrite can add its own equivalent mutants
`replace(re, '')` (plan 13) and `slice(0` / `indexOf + 1` (plan 14) each produced new survivors after the rewrite meant
to remove old ones. Hand-written mutants run against a copy at sandbox depth caught them before later pushes.

**Source:** 26-13-SUMMARY.md, 26-14-SUMMARY.md, 26-15-SUMMARY.md

### Some mutants are only detected because they time out
Plan 18's round 2 found three equivalent mutants that had always shown as Timeout; a faster runner turned them into
survivors. IN-09's anchor-removal mutants are killed only by a 500 ms time limit in a test.

**Source:** 26-18-SUMMARY.md, 26-REVIEW-FIX-B.md

### "Output identical" is not "behaviour identical" for parsers
The ported argument parser and fence check printed the same output on every captured run but still accepted
`--runs --dry-run` as a paid run (WR-02) and missed a class-less constructor fence (WR-01); both came from the old
scripts and only a reviewer's probe found them.

**Source:** 26-REVIEW-A.md, 26-REVIEW-FIX-A.md

### GSD agents cannot message the main session
The fixer and auditor agents have no SendMessage or Write tool as briefed: lock events go to a log file the main
session announces from, and the security auditor returns SECURITY.md content for the orchestrator to save.

**Source:** 26-REVIEW-FIX-A.md, 26-SECURITY.md

## Patterns

### Capture-and-compare for a port
`baseline/capture.ts` runs every checker and dry run, normalizes machine paths and diffs against a committed baseline
(`40 same, 0 differ`); `baseline/ported` replaced `baseline/before` once plan 07's intended changes landed.

**Source:** 26-01-SUMMARY.md, 26-07-SUMMARY.md

### No paid session from any test
Every test that could reach a spawn sets CLAUDE_BIN to a never-created path in its temp folder and cuts PATH to an
empty folder, then asserts the spawn-error line.

**Source:** 26-05, 26-06, 26-17-SUMMARY.md; T-26-13 in 26-SECURITY.md

### One shared mutation brief, one short prompt per plan
Plans 09-18 ran from one brief file with the plan number substituted, plus a few lines of lessons from the previous
plan.

**Source:** session scratchpad mutation-brief.md; 26-09..26-18-SUMMARY.md

## Surprises

### Red gate row time swung from 32 to 56 minutes with no file change
The 90-minute CI limit was never hit, but the row's time depends on the runner, not only the code.

**Source:** 26-12..26-18-SUMMARY.md

### Most plans reached 100 in one CI round
Plans 15, 16 and 17 needed one round each after hand-written mutant passes; plan 18 needed three.

**Source:** 26-15..26-18-SUMMARY.md

### The duplicate-walk gate's glob was wrong on this machine
`-g '!lib/**'` did not exclude `tools/lib/catalog-walk.ts`; `-g '!**/lib/**'` does, and the requirement holds.

**Source:** 26-VALIDATION.md (note 1)
