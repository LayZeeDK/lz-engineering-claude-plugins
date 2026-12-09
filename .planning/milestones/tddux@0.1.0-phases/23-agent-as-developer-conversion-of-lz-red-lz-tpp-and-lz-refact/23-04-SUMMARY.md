---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 04
subsystem: lz-tpp skill
status: complete
tags: [lz-tpp, doing-stance, green-line, routing-gate, tracer]
requires:
  - phase: 23-02
    provides: the doing shape proved on lz-red (`## Doing the step`, `- Doing mode:` / `- Explain mode:`, transitional mode-gate regexes)
  - phase: 23-03
    provides: lz-tdd-coach, which took over the explain triggers
provides:
  - lz-tpp converted to the doing stance (`## Doing the step`, `- Doing mode:` / `- Explain mode:`, three GREEN example lines)
  - lz-tpp description that applies the transformation and points explaining to lz-tdd-coach
affects: [23-05, 23-06, 23-08]
tech-stack:
  added: []
  patterns: [doing section after the mode gate, GREEN examples graded by the committed green-line graders, goal-scoped handoff to lz-refactor then lz-red]
key-files:
  created: []
  modified:
    - plugins/lz-tdd/skills/lz-tpp/SKILL.md
decisions:
  - "The green step runs the new test alone, then the touched module's tests (D-04); the executor first shipped the whole suite from the orchestrator brief, and the orchestrator reverted that to D-04 in cbd7eaf"
  - "lz-tpp edits production code only and leaves the failing test as written; a simpler test from step 7 goes to lz-red"
  - "A change that turns another test red is reworked, or undone with a stop when no transformation keeps every test passing"
  - "A stopped step ends with one sentence and no GREEN line, carried over from Plan 02"
metrics:
  duration: "about 25 minutes (start time not recorded; commits 18:41 to 18:45 local)"
  completed: 2026-11-28
commits: 3
plan_head_before: 1d9edb61db71da000921525e2211fa0eeb6adaf9
plan_head_after: 6713ed9631e96d052c93907c009b9291a099abf9
actuals:
  tokens: 2800
  tasks: 2
  commits: 3
---

# Phase 23 Plan 04: lz-tpp does the green step Summary

lz-tpp now picks the highest-priority transformation, applies it to production code, runs the new test and then the
whole suite with the project's own command, and ends with
`GREEN: <number> (<transformation>) -- <test name> passes; <n> tests green` (plus `-- deviation: <reason>` when step
6 or 7 moved the pick). Advice-only requests get the named transformation and the minimal diff with no edits;
explaining and teaching go to lz-tdd-coach; the handoff to lz-refactor happens only while the request's goal is open.

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 | 755c099 | feat(23-04): lz-tpp applies the transformation and runs the tests by default |
| 2 | dba271b | feat(23-04): lz-tpp description says it applies the transformation |
| 1 (self-review) | 6713ed9 | fix(23-04): close two gaps in lz-tpp's doing step |

## What changed in lz-tpp

- Intro: "It runs in two modes and routes by intent." became "It applies that transformation, runs the tests, and
  names the transformation it applied." The name sentence stays for Phase 23.1.
- `## Two modes`: `- Doing mode:` keeps "makes a failing test pass" (c6 `failing test pass`) and "step 1 classifies
  the ask"; it applies the transformation instead of recommending one, hands a routed-away ask to the sibling ("load
  it and follow it", as lz-red), and the gate chooses doing versus explaining only. `- Explain mode:` sends "explain
  TPP", the ordering, what (X) means, and a bare `/lz-tdd:lz-tpp` with no code in view to lz-tdd-coach.
- New `## Doing the step` (before `## Decision procedure`), following lz-red's: act without asking whatever the
  phrasing; reason in one or two sentences; advice-only gets the named transformation and minimal diff with no
  edits, explaining or teaching goes to lz-tdd-coach; production code only, the failing test stays as written; the
  project's own command, the new test first, then the whole suite, each one plain command (no pipe, redirect,
  chained `cd`, never watch mode); rework a change that turns another test red, or undo it and stop; no installs;
  no shell tool means the change is still made and the line says not run; stop conditions (no test command, step
  2's assumptions contradicted) end with one sentence and no line; the GREEN format and the three plan-specified
  example lines in a `text` fence; a reply that changes no code has no line; a make-this-test-pass request stops at
  its GREEN line, a behavior or test-list loop continues with lz-refactor, then lz-red for the next test.
- Step 2: "Ask only when ..." became "Stop and report only when something already in view contradicts it."
- Step 5: "Recommend" became "Pick"; the naming example stays. Step 6: "changes the recommendation" became "changes
  the pick".
- Step 8: the advise-only step is replaced by "Apply the change, run the new test and then the whole suite, and end
  with the GREEN line from "Doing the step", adding its deviation clause when step 6 or 7 moved the pick."
- Heuristic section: "state WHY the transformation you pick is preferred, and deviate only with a stated reason,
  which goes in the GREEN line's deviation clause." The sentence about the author stays for Phase 23.1.
- Line 45 (now 93): "lz-tpp coaches" became "lz-tpp does".
- Description (Task 2, one hunk, 5 lines changed in place, F2's line 13 untouched): first sentence applies the
  transformation, runs the tests and names it; "Use it as a coach when" became "Use it when"; the what-it-means /
  why-the-ordering trigger is replaced by "To explain a transformation or the ordering, use lz-tdd-coach."; TPP,
  transformation priority, the transformation priority list, the next transformation, the failing (red) test
  trigger and every Do-not sentence stay. Folded length 1139 -> 1065 (cap 1536), measured with check-skills.ts's
  `skillDescription` on `git show 8622f60:` and on HEAD.

## Reference links before and after

`rg -o '\(references/[^)]+\)|CLAUDE_PLUGIN_ROOT\}/[^` ]+' ... | sort -u` on the Plan 01 file (8622f60, which was
the HEAD version) and on the converted file give the same list:

```text
(references/fibonacci-worked-example.md)
(references/transformations.md)
(references/typescript-and-tco.md)
```

lz-tpp's references hold no routing copy or mode wording (rg for coach, drive, mode and sibling names: only prose
about driver loops and "we drive"), so nothing there needed a pointer or an update.

## Evasions entries

No entry reported BAD TEST at any commit; none was re-anchored, and `check-rgr-routing.evasions.mjs` is unchanged.
F2 (OPEN-10, anchored on description line 13) and the two body-anchored lz-tpp entries kept their anchors. Tally
at each commit: `20 CAUGHT, 8 OPEN (baseline 8), 3 unclosable CEILING, 0 unexplained`.

## Verification

| Check | Result |
|-------|--------|
| `node tools/evals/check-skills.ts lz-tpp` | after Task 1: exit 1, one problem, frontmatter line 6 (Task 2's); after Task 2 and the fix: exit 0, `OK - 1 skills, 3 example lines, 2 grader definitions` |
| `node tools/evals/check-skills.ts` (all) | exit 1; every problem is in lz-refactor (Plan 05's scope) |
| lz-red workspace check, node parts (cycle-logs test, check-no-new-js, provenance, row-guards, package-links selftests, check-red-references, routing selftest, check-rgr-routing, evasions) | each exit 0 after every commit; RGR-ROUTING GREEN; lz-tpp description 1065 chars, single-axis banned=[] |
| lz-refactor workspace check, node parts (2 test files, 12 checkers) | each exit 0 |
| tools/evals check, node parts (16 test files, check-cases) | node --test exit 0, 197 pass, 0 fail; `check-cases: OK - 19 suites, 169 cases` |
| `claude plugin validate . --strict` | exit 0 after each task and after the fix |
| `npm --prefix <workspace> run check` as one command | NOT RUNNABLE in this worktree: the first step, `tsc -p ...`, exits 1 with `TS2688: Cannot find type definition file for 'node'` because the worktree has no node_modules; nothing was installed. This plan changed only Markdown, which tsc does not read. |

Acceptance counts: `^## Doing the step$` 1; `^- (Doing|Explain) mode:` 2; coach in lines 18+ outside lz-tdd-coach 0
(rg exit 1); lines 1-17 coach 1, on the line naming lz-tdd-coach; lines 1-17 `transformation priority|next
transformation|TPP` 5. Hygiene: no non-ASCII byte in the file and no email-shaped token other than the public
contact in the added lines (allowlist inversion; both scans positive-controlled first).

Test-first: not applicable, no code changed (Markdown only), so there is no cycle log.

## Deviations from Plan

1. **Whole suite instead of the touched module's tests.** The plan (D-04, Task 1 items 4 and 7) says run the new
   test, then the touched module's tests. The orchestrator brief says "for the green step run the whole suite so a
   change that turns another test red is seen"; the brief outranks the plan, so `## Doing the step` and step 8 say
   the whole suite. CONTEXT D-04's wording now differs from the shipped text; the reviewer gate should confirm or
   revert.
2. **Production code only, and step 7's simpler test goes to lz-red.** Not in the plan's list. Added because the
   doing default would otherwise let step 7(a) ("pose a different, simpler test") edit tests inside the green step,
   which contradicts the routing (posing a test is the red step) and R4 asks for named scope limits for Sonnet.
3. **Rework-or-stop rule and the loop's return to lz-red** (commit 6713ed9, self-review): without them the rework
   rule had no end and "take the next test" named no owner.
4. **Step 6 wording** "changes the recommendation" became "changes the pick", to match step 5 and the deviation
   clause.
5. **Process:** STATE.md and ROADMAP.md were not updated; the orchestrator does tracking after each wave (commit
   1d9edb6). The plan-commit ledger was not written to the shared `.git/worktrees/` folder; `commits: 3` is measured
   with `git rev-list --count 1d9edb6..HEAD` before this SUMMARY's commit.
6. **Gate pending:** the plan's G1 reviewer gate (contract reviewer and one unprimed reviewer) is the orchestrator's;
   this executor has no Agent tool.

## Orchestrator corrections after merge

- cbd7eaf: the brief's "whole suite" overrode Phase 23 D-04 by mistake. `## Doing the step` and step 8 now run the
  new test, then the tests of the changed module, as D-04 says. Deviation 1 above and the "whole suite" wording in
  the task notes describe the executor's commits, not the shipped text.
- The reviewer gate (contract and unprimed) ran after the merge; its fixes are listed in the commit that closes it.

## Known Stubs

None.

## Threat Flags

None. lz-tpp editing production code and running commands is the plan's T-23-10; the doing section carries its
mitigation (the project's own command, plain commands, no installs). T-23-11 is covered by the no-shell example,
which says not run and unverified.

## Self-Check: PASSED

- FOUND: plugins/lz-tdd/skills/lz-tpp/SKILL.md (contains `## Doing the step`)
- FOUND: 755c099, dba271b, 6713ed9 (each an ancestor of HEAD)
