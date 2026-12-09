---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 02
subsystem: lz-red skill
status: complete
tags: [lz-red, doing-stance, red-line, routing-gate, tracer]
requires:
  - phase: 23-01
    provides: tools/evals/check-skills.ts, the renamed `## Decision procedure` heading and its routing selectors
provides:
  - lz-red converted to the doing stance (`## Doing the step`, `- Doing mode:` / `- Explain mode:`, RED-line examples)
  - transitional mode-gate regexes in check-rgr-routing.mjs that accept both bullet label sets
affects: [23-04, 23-05, 23-06]
tech-stack:
  added: []
  patterns: [doing section placed after the mode gate, RED examples graded by the committed red-line graders, goal-scoped handoff to lz-tpp]
key-files:
  created: []
  modified:
    - plugins/lz-tdd/skills/lz-red/SKILL.md
    - plugins/lz-tdd/skills/lz-red/references/vitest-typescript-mechanics.md
    - plugins/lz-tdd/skills/lz-red/references/test-structure-and-assertions.md
    - plugins/lz-tdd/skills/lz-red/references/three-laws-and-test-selection.md
    - plugins/lz-tdd/skills/lz-red/references/principle-backing.md
    - plugins/lz-tdd/skills/lz-red/references/naming.md
    - plugins/lz-tdd/skills/lz-red/references/anti-patterns.md
    - .claude/skills/lz-red-workspace/tools/check-rgr-routing.mjs
    - .claude/skills/lz-red-workspace/tools/check-rgr-routing.evasions.mjs
    - .claude/skills/lz-red-workspace/tools/check-red-references.mjs
decisions:
  - "A stopped step (no test command, a second behavior, a seam needed first) ends with one sentence naming why and what is needed, and no RED line (Claude's discretion, recorded in the plan)"
  - "The D-02 rule that lz-red never asks permission is carried by the words 'without asking first' in the doing section's first sentence"
  - "check-red-references.mjs: every 'coach procedure' and 'coach-procedure' string, comments and the printed summary included, now says decision procedure, so the acceptance count is 0"
metrics:
  duration: "about 15 minutes of edits and checks (start time not recorded; commits 17:41 to 17:45 local)"
  completed: 2026-11-28
commits: 3
plan_head_before: 1646f0023b0c008b1d602f652f6b6c15b296d46b
plan_head_after: ef540a20ef8c0951c10a3237c40ed44e41f307cf
actuals:
  tokens: 3300
  tasks: 3
  commits: 3
---

# Phase 23 Plan 02: lz-red does the red step Summary

lz-red now writes the next failing test, runs it alone with the project's own command, confirms why it fails and ends
with a `RED: <test name> -- fails: <reason>` line; advice-only and explain requests go to lz-tdd-coach, and the
handoff to lz-tpp happens only while the request's goal is open. check-skills, the routing gate (evasions tally
unchanged) and the plugin validator are GREEN at every commit.

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 | 74496f4 | feat(23-02): lz-red writes and runs the failing test by default |
| 2 | 6c46a1e | docs(23-02): lz-red references describe the doing step |
| 3 | ef540a2 | feat(23-02): lz-red description says it writes and runs the test |

## What changed in lz-red

- Intro: the two-modes sentence became "it chooses the next FAILING (red) unit test, writes it, runs it, and confirms
  it fails for the right reason". The F6 line stays verbatim.
- `## Two modes`: `- Doing mode:` keeps every corpus token (c2 "what test" / "write next", c3 "good test", c4 "add a
  new behavior", c8 "what test comes next") and the delegation phrase "step 1 classifies the ask"; the M12 line stays
  verbatim. `- Explain mode:` sends red-step concept questions and a bare `/lz-tdd:lz-red` with no code in view to the
  lz-tdd-coach skill.
- New `## Doing the step` (between `## Two modes` and the `RED vs ...` section, before `## Decision procedure`): do
  the step whatever the phrasing, without asking first; reason in one or two sentences; "is this a good test" gets the
  verdict, and a defective test is fixed and re-run; advice-only requests get the recommendation, explaining goes to
  lz-tdd-coach; the project's own test command, the new test alone, one plain command (no pipe, redirect or chained
  `cd`); no dependency installs; a compile, import or collection error is a prerequisite, not the red; no shell tool
  means the test is still written and the line says not run; stop conditions; the line format and two examples in a
  `text` fence; the goal rule (a request for the failing test stops at its RED line, a behavior, test list or test-first
  bug fix continues with the lz-tpp skill until the goal is met).
- `## Decision procedure` lead-in: "Run these steps in order on a doing request." (line 70, F5, unchanged).
- Step 5: "do not run the suite unprompted" became "Run the new test alone and read where its failure originates";
  right reason, AssertionError, blunter and prerequisite stay in the step.
- The QUESTION/COMMAND "Coach by default" paragraph is deleted; "which side they mean" still sits before
  `## Reference material`.
- Description: one sentence inserted after the first, "It writes the test and runs it." Folded length 1498 (was 1466,
  cap 1536). Task 3's diff is one hunk, `@@ -9 +9 @@`, one line changed.

## Reference links before and after

`rg -o '\(references/[^)]+\)|CLAUDE_PLUGIN_ROOT\}/[^` ]+' ... | sort -u` on the Plan 01 file (`git show 8622f60:...`,
exit 0) and on the converted file: `diff` exit 0, identical lists.

```text
(references/anti-patterns.md)
(references/naming.md)
(references/principle-backing.md)
(references/test-structure-and-assertions.md)
(references/testing-stance/README.md)
(references/testing-stance/functional-core.md)
(references/testing-stance/message-matrix.md)
(references/testing-stance/seams-and-legacy.md)
(references/three-laws-and-test-selection.md)
(references/vitest-typescript-mechanics.md)
CLAUDE_PLUGIN_ROOT}/references/beck-tdd-by-example.md
```

## Evasions entries

- Re-anchored: E6, from "Run these steps in order on a coach-mode request." to "Run these steps in order on a doing
  request.", same id, claim, replacement shape and expected label (`whole-section single-axis -- red-step1`); still
  CAUGHT.
- Kept verbatim, no edit needed: M12 (CAUGHT, red-modes), F5 (OPEN-13), F6 (OPEN-14), M11 (OPEN-8c), F7 (CAUGHT).
- No entry reported BAD TEST at any commit. Tally at each commit: `20 CAUGHT, 8 OPEN (baseline 8), 3 unclosable
  CEILING, 0 unexplained`.

## Checker edits

- check-rgr-routing.mjs: `/^-\s+(?:Reference|Explain) mode:/m` and `/^-\s+(?:Coach|Doing) mode:/m`; the empty-bullet
  reason names `- Doing mode:` (or `- Coach mode:`). All three mode gates PASS: red-modes on the new labels, tpp-modes
  and refactor-modes on the old ones, so both alternations are exercised on the tracked tree.
- check-red-references.mjs: the `[lc9]` label and its roster mirror say "decision procedure"; so do the comments, the
  heading reference (`## Decision procedure`) and the printed RED-REFS summary. No guard mirrored a reworded
  reference sentence, so no other mirror changed.

## Verification

- `node tools/evals/check-skills.ts lz-red`: `check-skills: OK - 1 skills, 2 example lines, 2 grader definitions`,
  exit 0 (exit 1 with 17 problems before Task 1).
- `npm --prefix .claude/skills/lz-red-workspace run check`: exit 0 after each task; RED-REFS 11/11, RGR-ROUTING GREEN,
  EVASIONS GREEN with the tally above.
- `npm --prefix .claude/skills/lz-refactor-workspace run check`: exit 0 (after Task 3).
- `npm --prefix tools/evals run check`: exit 0, 197 tests passed, 0 failed, `check-cases: OK`.
- `claude plugin validate . --strict`: passed after Task 1 and after Task 3.
- Acceptance counts: `^## Doing the step$` 1; `^- (Doing|Explain) mode:` 2; coach outside lz-tdd-coach in SKILL.md 0
  (rg exit 1) and in references 0 (rg exit 1); `coach procedure` in check-red-references.mjs 0 (rg exit 1); Task 2
  numstat at most 3/3 per file (3/3, 2/2, 2/2, 3/3).
- D-13: the `git ls-files` glob prints nothing. Guard mutation: an intent-to-add `plugins/lz-tdd/package.json` made it
  print that one path; the file was then unstaged and deleted.
- Hygiene: added lines are ASCII and hold no email-shaped token other than the public contact (allowlist inversion,
  each scan positive-controlled first).

## Deviations from Plan

None in what was built. Process notes:

- The plan-commit ledger file could not be written: it lives in the shared `.git/worktrees/<id>/` folder, which this
  worktree-isolated agent may not write. The base is the spawn commit 1646f00, which the HEAD check confirmed, and
  `commits: 3` is measured with `git rev-list --count 1646f00..HEAD` before this SUMMARY's commit.
- Older text near the edits keeps two words from the house banned-word list that this plan did not write: the
  capitalized pillar adjective on test-structure-and-assertions.md line 101 (Task 1 changed only "coach" to "skill"
  there) and the exception noun in SKILL.md step 5's characterization sentence (untouched). Left for the reviewer gate
  or Phase 23.1, since the plan limits edits to the stance.

## Known Stubs

None.

## Threat Flags

None. The new surface (lz-red edits a test file and runs one command) is the plan's T-23-04 and T-23-05; the doing
section carries their mitigations (the project's own command, one plain command, no installs, single-step requests stop
at the RED line).

## Self-Check: PASSED

- FOUND: plugins/lz-tdd/skills/lz-red/SKILL.md (contains `## Doing the step`)
- FOUND: 74496f4, 6c46a1e, ef540a2 (each an ancestor of HEAD)
