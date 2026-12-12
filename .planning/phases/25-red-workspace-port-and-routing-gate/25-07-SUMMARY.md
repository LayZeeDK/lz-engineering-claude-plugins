---
phase: 25-red-workspace-port-and-routing-gate
plan: 07
subsystem: tddux-red-workspace tooling (routing corpus, routing gate, evasion suite) and the routing eval suite
tags: [routing-gate, evasion-suite, gate-03, routing-corpus, eval-suite]
status: complete
requires:
  - 25-06 (evasion suite at 36 entries -- 30 caught, 0 open, 6 ceiling)
  - 25-05 (ported gate tools/check-rgr-routing.ts over tools/routing-gate/)
provides:
  - routing corpus case c10 ("Which tests should I add to this code that already works?", owner tddux-red)
  - e2e prompt e2e-rgr-routing/prompts/c10-tests-for-working-code.md and its suite.json entry
  - generated eval case evals/tddux/routing/routing-c10/ (prompt, owner-fired, quiet-tddux-tpp, quiet-tddux-refactor)
  - c10 in the laws-classify and beck-seam coverage floors
  - evasion entries PIN1-PIN4; suite at 40 entries -- 34 caught, 0 open, 6 ceiling
affects:
  - Phase 26 mutation work (floors.ts and the evasion suite fall under the gate Stryker shard)
  - any later routing e2e or eval run (it now has ten prompts; the recorded placement A/B covers nine)
actuals:
  tokens: 7220
  tasks: 2
  commits: 2
plan_head_before: 5a9b17a80e68feac87580c84ba8af9e1f6d50a87
plan_head_after: 32547fb6f053cdbec5a4b18f3f1c4e82c6ffeb69
tech-stack:
  added: []
  patterns:
    - a shipped clause that wraps across lines is removed in the evasion suite by a RegExp that matches the whitespace between words as \s+
    - a coverage-floor test edits the real surface text in memory and asserts the exact PASS and FAIL rows
key-files:
  created:
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c10-tests-for-working-code.md
    - evals/tddux/routing/routing-c10/prompt.md
    - evals/tddux/routing/routing-c10/graders/owner-fired.md
    - evals/tddux/routing/routing-c10/graders/quiet-tddux-tpp.md
    - evals/tddux/routing/routing-c10/graders/quiet-tddux-refactor.md
  modified:
    - .claude/skills/tddux-red-workspace/tools/rgr-cases.json
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.test.ts
    - .claude/skills/tddux-red-workspace/tools/grading/grade.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts
    - tools/evals/port-cases.test.ts
key-decisions:
  - "c10's defectRef names the milestone tddux@0.1.0 review finding (no check pins the pins clause of routing branch (a)); the provenance header says c10 is RECONSTRUCTED and was added after the first nine"
  - "The regenerated trigger suites showed drift that predates this plan; it was restored, not committed, and only routing-c10 landed"
  - "PIN1-PIN4 sit in their own 'closed' section at the end of the evasion list, one per copy of the clause"
requirements-completed: [GATE-03]
coverage:
  - id: D1
    description: "Routing case c10 in the corpus, e2e suite and generated routing eval suite; port test counts ten"
    human_judgment: false
    verification:
      - kind: command
        ref: "npm.cmd --prefix .claude/skills/tddux-red-workspace run check (620 pass, 0 fail; selfcheck-routing check 5: 10 cases, 10 prompt ids, 10 files)"
        status: pass
      - kind: command
        ref: "node --test tools/evals/port-cases.test.ts tools/evals/copies.test.ts tools/evals/guard-controls.test.ts (85 pass, 0 fail)"
        status: pass
  - id: D2
    description: "c10 in the laws-classify and beck-seam coverage floors; removing the clause from the seam fails the floor"
    human_judgment: false
    verification:
      - kind: test
        ref: ".claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts#the beck-seam floor fails for c10 when the seam loses the pins clause"
        status: pass
  - id: D3
    description: "Evasion entries PIN1-PIN4 caught; suite 34 caught, 0 open, 6 ceiling"
    human_judgment: false
    verification:
      - kind: command
        ref: "node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts (SUMMARY: EVASIONS GREEN -- 34 CAUGHT, 0 OPEN, 6 unclosable CEILING, 0 unexplained)"
        status: pass
duration: 6 min
completed: 2026-12-09
---

# Phase 25 Plan 07: Routing case c10 pins the pins clause Summary

Routing case c10 ("Which tests should I add to this code that already works?", owner tddux-red) now lives in the
corpus, the e2e suite and the generated routing eval suite, and four permanent evasion entries prove that removing the
pins clause from any of its four copies turns the routing gate red.

## Performance

- Duration: about 6 min (start 2026-12-09T23:04Z, end 2026-12-09T23:11Z)
- Tasks: 2 of 2
- Files: 16 changed (5 created, 11 modified), 138 insertions, 21 deletions

## Accomplishments

- Corpus: c10 appended to `tools/rgr-cases.json` from 0ff49512's object, with `defectRef` naming the milestone
  tddux@0.1.0 review finding and a provenance sentence saying c10 is RECONSTRUCTED and came after the first nine.
- E2e suite: `prompts/c10-tests-for-working-code.md` (request plus one LF), a suite.json entry, `prompts_note` and
  `repo_note` count ten, `prompts_note` says the recorded placement A/B ran on the first nine prompts and c10 came
  after it; `targets.json` `focus` (and the "restated in N places" note) say ten.
- Eval suite: `node tools/evals/port-cases.ts` generated `evals/tddux/routing/routing-c10/` (prompt with
  `tags: [routing, owner-tddux-red]`, `owner-fired`, `quiet-tddux-tpp`, `quiet-tddux-refactor`); the port test expects
  ten routing cases (`length: 10`).
- Gate rows: the gate's row count went from 174 to 180 (c10 adds three exhaustive rows, two non-step-1 router rows
  for laws-classify and beck-seam, and one at-most-one row); the summary line reads "10 corpus cases". Adding c10 to
  the two floors in Task 2 left the count at 180.
- Floors: `c10` joined `laws-classify` and `beck-seam` in `coverageFloor`. Assumption A3 measured two ways: the new
  floors.test.ts leg removes the clause from the real seam text and gets
  `[FAIL] ... coverage floor -- beck-seam ... ask-words for [c10] have gone MISSING`, and PIN2 removes it in the
  suite's temp copy and reads `[CAUGHT  ]`.
- Evasion entries, each `open: "closed"`, `verdict: "caught"`, a `\s+`-joined RegExp `find` and an empty `repl`:
  PIN1 (tddux-tpp, `tpp-step1 routes c10`), PIN2 (references/red-green-refactor.md, `coverage floor -- beck-seam`),
  PIN3 (tddux-red step-1 copy; the description's copy has no "(each such test is a pin)" so the RegExp skips it,
  `red-step1 routes c10`), PIN4 (tddux-refactor, `refactor-step1 routes c10`). All four print `[CAUGHT  ]`.

## Task Commits

1. Task 1: add routing case c10 to the corpus, the e2e suite and the routing eval suite -- `4b5dd50a`
2. Task 2: put c10 in two coverage floors and make each clause removal a caught evasion entry -- `32547fb6`

## Verification

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, 620 pass, 0 fail; RGR-ROUTING GREEN with
  10 corpus cases; EVASIONS GREEN 34/0/6; routing selfcheck GREEN, its check 5 at 10 cases, 10 prompt ids, 10 files.
- `node --test tools/evals/guard-controls.test.ts tools/evals/port-cases.test.ts tools/evals/copies.test.ts`: 85 pass,
  0 fail.
- `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts`: last line
  `SUMMARY: EVASIONS GREEN -- 34 CAUGHT, 0 OPEN, 6 unclosable CEILING, 0 unexplained`.
- `--list` ends `40 entries -- 34 caught, 0 open, 6 ceiling.`; `--only PIN2` exits 0 with `[CAUGHT  ] PIN2`.
- `rg -c '"id": "c10"'` prints 1 for the corpus and 1 for suite.json; `git ls-files evals/tddux/routing/routing-c10`
  lists 4 files; `rg -c 'length: 10' tools/evals/port-cases.test.ts` prints 1; `rg -c 'owner-tddux-red'` on the c10
  prompt prints 1; `rg -c 'routes c10|coverage floor -- beck-seam'` on the evasion suite prints 5.
- `git diff --stat 850c9cba -- plugins` prints nothing: no shipped file changed.
- Full tools/evals check: not run locally (shared machine; the brief forbids the full `npm --prefix tools/evals run
  check` here). It is left to the Evals check CI run that covers commit `32547fb6`; the branch is not pushed yet, so
  no run exists at the time of writing.
- No paid `claude -p` run was made. The recorded placement A/B result covers nine prompts; c10 has never been run.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Four more red-workspace tests pinned the nine-case corpus**
- Found during: Task 1 (the red check failed 5 tests after c10 landed)
- Issue: `tools/grading/grade.test.ts` (corpus id list and the foreign-case error message),
  `tools/routing-gate/context.test.ts` (case count) and `tools/routing-gate/exhaustive.test.ts` (PASS counts per family
  and the ids that red-step1 loses with its branch (a)) read the real corpus and asserted nine cases. Not in the plan's
  file list.
- Fix: updated each expectation to the measured ten-case value (`[30, 34, 10]` from `[27, 32, 9]`; red-step1 now also
  loses c10).
- Commit: `4b5dd50a`

**2. [Plan instruction - stop condition] port-cases rewrote unrelated trigger suites**
- Found during: Task 1
- Issue: `node tools/evals/port-cases.ts` also changed tracked files in `evals/tddux/trigger-tddux-red` (deleted cases
  37-41) and `evals/tddux/trigger-tddux-refactor` (cases 06, 07 and 09 flipped from quiet to fire with new
  `skill-fired.md` graders; cases 31-34 deleted). This drift predates the plan: the generated trigger suites no longer
  match their workspace sources.
- Action, as the plan directs: none of it was committed. The tracked files were restored with
  `git checkout -- evals/tddux/trigger-tddux-red evals/tddux/trigger-tddux-refactor` and the three generated untracked
  `skill-fired.md` files were removed, leaving `routing-c10/` as the only change under `evals/`.
- Follow-up for Lars or a later plan: decide whether the trigger suites should be regenerated from their current
  workspace sources; that changes which trigger cases the eval runs.

**3. [Rule 1 - Bug] test leg used the wrong directory for repoRootFrom**
- Found during: Task 2 (my own new floors.test.ts leg failed `assert.ok(real.ok)`)
- Fix: `repoRootFrom` takes the tools directory, so the leg passes `path.dirname(import.meta.dirname)`.
- Commit: `32547fb6`

**Total deviations:** 2 auto-fixed (1 blocking, 1 bug in new code), 1 stop condition handled as written.
**Impact:** none on scope; the shipped tree is unchanged.

## Issues Encountered

- Pre-existing drift between the generated trigger eval suites and their workspace sources (deviation 2). Not fixed.

## Threat Flags

None. T-25-24 held (only routing-c10 committed under `evals/`), T-25-25 held (`git diff --stat 850c9cba -- plugins`
empty), T-25-26 held (no `claude -p` run).

## Next Phase Readiness

Plan 25-07 is the last plan of Phase 25; the phase is ready for verify, code review, secure, validate and learnings.

## Self-Check: PASSED

- All five created files exist; commits `4b5dd50a` and `32547fb6` are ancestors of HEAD.
