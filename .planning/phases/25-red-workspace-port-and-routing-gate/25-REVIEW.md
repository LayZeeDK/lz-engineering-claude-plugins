---
phase: 25-red-workspace-port-and-routing-gate
reviewed: 2026-12-09T23:22:48Z
depth: standard
files_reviewed: 134
status: issues_found
findings:
  critical: 2
  warning: 9
  info: 14
  total: 25
parts:
  - 25-REVIEW-A.md
  - 25-REVIEW-B.md
---

# Phase 25 code review

The phase diff (`12256982..HEAD`, `.planning/` excluded, 153 files of which 134 are source or data) was split in two
groups, each reviewed by its own `gsd-code-reviewer` at standard depth. The findings live in the two part files; this
file merges their counts and gives each finding a phase-wide id.

| Part | Scope | Critical | Warning | Info |
|------|-------|----------|---------|------|
| [25-REVIEW-A.md](25-REVIEW-A.md) | routing gate, routing parser, evasion suite (42 files) | 2 | 7 | 7 |
| [25-REVIEW-B.md](25-REVIEW-B.md) | everything else: red-references, grading, builders, shared ports, CI, tools/evals (92 files) | 0 | 2 | 7 |

## Phase-wide ids

| Id | Part id | Title |
|----|---------|-------|
| CR-01 | A CR-01 | The forward-handoff rule passes when no handoff exists |
| CR-02 | A CR-02 | The refactoring-ask rule exempts a branch that names tddux-refactor anywhere |
| WR-01 | A WR-01 | Evasion `expect` labels a different rule's FAIL line can satisfy |
| WR-02 | A WR-02 | F5's closure reads only literal slugs before item 1 |
| WR-03 | A WR-03 | whole-skill single-axis prints PASS for an empty or unreadable SKILL.md |
| WR-04 | A WR-04 | `firstAffirmedIndex` loops forever on a non-global RegExp |
| WR-05 | A WR-05 | The evasion suite is 996 lines |
| WR-06 | A WR-06 | Planning ids, history and stale claims in the evasion suite's comments |
| WR-07 | A WR-07 | `parsedOf` re-parses a surface that `buildContext` always parsed |
| WR-08 | B WR-01 | Nothing ties the Workspace mutation CI shards to the source tree |
| WR-09 | B WR-02 | Planning ids survive in the comments of four ported files |
| IN-01..IN-07 | A IN-01..IN-07 | see part A |
| IN-08..IN-14 | B IN-01..IN-07 | see part B |

## Constraint for fixes

No file under `plugins/` changes in this milestone (debt only). A fix for CR-01 that would need new handoff text in
the tddux-tpp or tddux-refactor skill files is out of scope; the gate-side fix is a floor on the handoffs each skill
has today.
