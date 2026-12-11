---
phase: 26-refactor-workspace-port
reviewed: 2026-12-11T01:00:00Z
depth: standard
files_reviewed: 172
status: issues_found
findings:
  critical: 0
  warning: 3
  info: 14
  total: 17
parts:
  - 26-REVIEW-A.md
  - 26-REVIEW-B.md
---

# Phase 26 code review

The phase diff (`8ec24bc2..HEAD`, `.planning/` excluded, 172 added or changed files) was split in two groups, each
reviewed by its own `gsd-code-reviewer` at standard depth. The findings live in the two part files; this file merges
their counts and gives each finding a phase-wide id.

| Part | Scope | Critical | Warning | Info |
|------|-------|----------|---------|------|
| [26-REVIEW-A.md](26-REVIEW-A.md) | tddux-refactor-workspace port (63 files) | 0 | 2 | 8 |
| [26-REVIEW-B.md](26-REVIEW-B.md) | tddux-red-workspace mutation changes, shared copies, tools/evals, CI, README (109 files) | 0 | 1 | 6 |

## Phase-wide ids

| Id | Part id | Title |
|----|---------|-------|
| WR-01 | A WR-01 | The compiler fence check misses a constructor shown outside its class, which the deleted tokenizer caught |
| WR-02 | A WR-02 | Malformed runner arguments are accepted without an error, and `--runs --dry-run` starts paid sessions |
| WR-03 | B WR-01 | Live suite and target notes still name retired scripts (`grade-red.mjs`, `arm-anchor.mjs`) and a guard that no longer exists |
| IN-01 | A IN-01 | The workspace has three fence grammars that do not agree |
| IN-02 | A IN-02 | `resolveClaude` turns an empty PATH entry into a lookup in the current folder, and a test pins it |
| IN-03 | A IN-03 | `--mode apply --synthetic-base` is accepted but can never run |
| IN-04 | A IN-04 | Docs next to the edited lines still name retired scripts |
| IN-05 | A IN-05 | check-gof and check-extra-patterns repeat the same contract code |
| IN-06 | A IN-06 | The tests that commit in scratch repositories inherit the developer's global git config |
| IN-07 | A IN-07 | Teardown ignores git failures, and the end-of-run line claims a clean teardown regardless |
| IN-08 | A IN-08 | Impossible-state guard: the protected-branch check on a generated review branch name |
| IN-09 | B IN-01 | The rewritten clause and sentence readers take quadratic time on long unpunctuated text |
| IN-10 | B IN-02 | extract-samples' fence reader still differs from pipe-table's on two CommonMark rules |
| IN-11 | B IN-03 | Test title says "reads null text as empty", but the test asserts null |
| IN-12 | B IN-04 | The selfcheck CLI test passes on either verdict |
| IN-13 | B IN-05 | Missing space after the comma in a `row(...)` call |
| IN-14 | B IN-06 | The workspace mutation trigger lists `tools/evals/is-main.ts`, but not the `package.json` beside it |

## Fix scope (Claude's call, 2026-12-11)

- Fixed: WR-01, WR-02 (with IN-03 if it falls out of the same parser change), WR-03.
- Also fixed: IN-09, because Phase 26 introduced it (an anchor was dropped during mutation work) and a 32,000-character
  answer with no punctuation took about 20 s; IN-14, a one-line trigger-path gap.
- The other Info items stay open and are recorded here: they predate the phase or change nothing a user sees.
