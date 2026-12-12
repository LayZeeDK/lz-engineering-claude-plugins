---
phase: 28-one-source-for-the-step-ownership-paragraph
plan: 02
subsystem: testing
tags: [routing-gate, drift-guard, corpus, shipped-text, red-workspace, evals]

requires:
  - phase: 28-01
    provides: "the [cls-05] ask-class drift rule with the stance, shape and right-reason classes already in its registry"
provides:
  - "RED-01: branch (a) of the three step-1 tables, the seam in red-green-refactor.md and tddux-red's Doing bullet route the stance, test-shape and right-reason asks to tddux-red"
  - "corpus cases c11, c12, c13 with fifteen removal controls (9 table, 3 seam, 3 Doing bullet)"
  - "three e2e routing prompts and generated routing eval folders routing-c11..c13 (committed, not run)"
affects: [28-03 (the paid-run proposal for RED-01), the D-07 instruction-file review of the combined shipped diff]

actuals:
  tokens: 12664
  tasks: 3
  commits: 2
plan_head_before: c532904ac359a7b6ded05505bb79c19f52f11de4
plan_head_after: 1776d1ed6785f5f67f3f0a8c53f18f72cd0f4d44

tech-stack:
  added: []
  patterns:
    - "Removal control per corpus case and region: slice from the surface's own heading, remove the ask's words, rebuild with buildContext, pin the PASS row before and the exact FAIL row after"

key-files:
  created:
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c11-match-existing-test-style.md
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c12-structure-this-test.md
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c13-fail-for-right-reason.md
    - evals/tddux/routing/routing-c11/ (prompt.md + 3 graders, generated)
    - evals/tddux/routing/routing-c12/ (prompt.md + 3 graders, generated)
    - evals/tddux/routing/routing-c13/ (prompt.md + 3 graders, generated)
  modified:
    - plugins/tddux/references/red-green-refactor.md
    - plugins/tddux/skills/tddux-red/SKILL.md
    - plugins/tddux/skills/tddux-tpp/SKILL.md
    - plugins/tddux/skills/tddux-refactor/SKILL.md
    - .claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts
    - .claude/skills/tddux-red-workspace/tools/rgr-cases.json
    - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.test.ts
    - .claude/skills/tddux-red-workspace/tools/grading/grade.test.ts
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json
    - tools/evals/port-cases.test.ts

key-decisions:
  - "Removal controls take out the corpus match-token words only, sliced from the surface's own heading, so tddux-red's Doing bullet and its description (both holding the same words earlier in the file) stay untouched when a table is edited"
  - "The red-modes controls pin the full PASS row before the removal, not only its [PASS] prefix"
  - "provenance_note in rgr-cases.json is unchanged: it counts no case past c9; provenance gains one sentence for c11-c13"

requirements-completed: [RED-01, SRC-02]

coverage:
  - id: D1
    description: "Branch (a) of the three step-1 tables, the seam and tddux-red's Doing bullet route the three asks to tddux-red"
    requirement: RED-01
    verification:
      - kind: unit
        ref: "drift.test.ts: owner leg (stance/shape/right-reason -> tddux-red on beck-seam and the three tables), tpp removal (MISSING shape), seam removal (EXTRA x3 on three tables)"
        status: pass
      - kind: other
        ref: "node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts: GREEN, 13 corpus cases, 202 rows"
        status: pass
    human_judgment: true
    rationale: "Shipped skill text; the orchestrator runs the D-07 instruction-file review (two thermos agent types and plugin-dev:skill-reviewer)"
  - id: D2
    description: "Corpus cases c11-c13 fail the gate when their wording leaves any table, the seam or the Doing bullet"
    requirement: RED-01
    verification:
      - kind: unit
        ref: "exhaustive.test.ts (9 controls), floors.test.ts (3), mode-gates.test.ts (3)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Drift guard holds the new classes in the source and the three tables (SRC-02)"
    requirement: SRC-02
    verification:
      - kind: unit
        ref: "drift.test.ts real-tree rows (19 classes per table) and the omits pin"
        status: pass
    human_judgment: false

duration: 62min
completed: 2026-12-12
status: complete
---

# Phase 28 Plan 02: RED-01 routing of the stance, test-shape and right-reason asks Summary

**Branch (a) of the three step-1 tables, the seam and tddux-red's Doing bullet now route "how to structure this test",
"whether this test will fail for the right reason" and "how to match how the codebase already writes its tests" to
tddux-red. Corpus cases c11-c13 with fifteen removal controls keep the routing in place. Every mutation row read 100
on forced runs of 1776d1ed in the first CI round.**

## Performance

- **Duration:** 62 min (22:59Z to 00:01Z)
- **Started:** 2026-12-11T22:59:27Z
- **Completed:** 2026-12-12T00:01:00Z
- **Tasks:** 3 of 3
- **Files modified:** 33 (18 created, 12 of them generated)
- **plan-base:** c532904ac359a7b6ded05505bb79c19f52f11de4

## Accomplishments

- Shipped text: exactly the four insertions from 28-RESEARCH.md Code Examples. Two lines go after branch (a)'s first
  line in each of the three tables, two lines go after the seam's `branch that fits. An ask about which test comes next
  ...` line, and tddux-red's two Doing-bullet lines are rewrapped into three. No frontmatter, narrative, laws paragraph
  or long loop paragraph changed.
- `drift.ts`: `stance`, `shape` and `right-reason` added to the omission lists of red-narrative, tpp-narrative,
  refactor-narrative and laws-classify. The three tables now carry 19 classes each.
- E1's recorded removed count 276 -> 422 (measured, as predicted).
- `rgr-cases.json`: c11 ["already writes its tests"], c12 ["structure this test"], c13 ["fail for the right
  reason"], each owned by tddux-red, with a defectRef naming milestone tddux@0.1.0 review B finding 1. The `provenance`
  field gains one sentence.
- `floors.ts`: the beck-seam floor gains c11-c13. The "Known gap" comment is replaced by one sentence saying that the
  narratives and the laws paragraph leave these asks out.
- e2e prompts c11-c13 (request + LF). suite.json now has three entries, and its notes count thirteen questions and
  entries and say c11-c13 were added after the A/B. targets.json focus reads "thirteen-case".
  `node tools/evals/port-cases.ts` generated routing-c11..c13, and `git status --porcelain evals` listed only those three
  folders.

## Task Commits

1. **Task 1: the three asks through the drift guard** - `142eb64a` (feat)
2. **Task 2: corpus cases, removal controls, prompts, generated eval folders, count pins** - `1776d1ed` (test)
3. **Task 3: CI round** - no commit; round 1 was green on `1776d1ed`

## Test-first record

- Task 1 red run (`node --test tools/routing-gate/drift.test.ts`, legs and omits pin changed, before the shipped
  edits): 14 pass, 5 fail. The failures were the real-tree rows (actual 16 classes per table and the old omission
  lists), the owner leg (owners undefined), the tpp `structure this test` removal (regex found nothing, notEqual
  failed), the seam removal (same), and the omits pin.
- Task 1 green: drift + evasions + check-rgr-routing tests 31/31. Evasion suite `SUMMARY: EVASIONS GREEN -- 38 CAUGHT,
  0 OPEN, 7 unclosable CEILING, 0 unexplained`. Gate exit 0 with 187 rows (10 corpus cases). The red workspace check
  passed 826/826. tools/evals shipped-text, loop-text, leaf-read-text, shipped-contract, check-skills,
  check-provenance and check-citations passed 283/283. `check-skills: OK - 4 skills, 9 example lines, 6 grader
  definitions`.
- Task 2 red run (all fifteen removal controls and the pins written, before the corpus cases existed): 119 pass, 25
  fail. All 15 removal controls failed (no c11-c13 rows), plus the real-tree PASS counts, the branch-(a) removal list,
  the coverage floor pin, the c10 seam leg (PASS row text), context's corpus count, the row-count and summary pins,
  grade.test's corpus ids and absent-case message plus loadCorpus, and port-cases' thirteen routing cases.
- Task 2 green: the verify set passed 103/103, and mode-gates passed 13/13 after the PASS row was pinned in full. The
  red workspace check passed 841/841. port-cases, check-cases and cases tests passed 117/117. `check-cases: OK - 33
  suites, 199 cases, 115 grader definitions, 115 fixtures`. The refactor workspace check-hygiene stayed GREEN (199 /
  196 files) with 16/16 tests.

## Acceptance gates (measured on the real tree)

| Gate | Result |
|------|--------|
| inserted table/seam line in 4 files | 4 |
| new Doing line in tddux-red | 1 |
| F4 anchor line in 3 tables | 3 |
| M12 anchor line in tddux-red | 1 |
| shipped lines removed / added since plan-base | 2 / 11 |
| description char cap rows 1507 / 1073 / 1510 | 3 |
| `removed: 422` in evasions test | 1 |
| `SUMMARY: RGR-ROUTING GREEN -- 13 corpus cases` | 1 |
| `"id": "c1[123]"` in corpus | 3 |
| c11-c13 prompt files | 3 |
| routing-c11..c13 folders | 3 (see Deviations 1) |
| `Known gap` in floors.ts | exit 1 |
| `length: 13` in port-cases.test.ts | 1 |
| shipped files changed since plan-base | 4 |
| gate rows | 202 = 187 + 9 exhaustive + 3 non-step-1 + 3 at-most-one; PASS counts [39, 37, 13] |

## CI round (one push, round 1 green)

Pushed `c532904a..1776d1ed` to gsd/tddux-0.1.1, then dispatched Workspace mutation and Evals mutation (`force=true`).
Each dispatch cancelled its own push run (48895383772, 48895386411).

| Run | Workflow | Event | Head | Conclusion |
|-----|----------|-------|------|------------|
| 48895382471 | Workspace mutation | workflow_dispatch | 1776d1ed | success, 15/15 rows at 100.00 |
| 48895387417 | Evals mutation | workflow_dispatch (force) | 1776d1ed | success, 10/10 rows at 100.00 |
| 48895383778 | Evals check | push | 1776d1ed | success, 8/8 (6 check cells, both Workspace check jobs) |
| 48895392317 | Evals check | pull_request | 1776d1ed | success, 8/8 |
| 48895383987 | Names check | push | 1776d1ed | success |
| 48895393457 | Names check | pull_request | 1776d1ed | success |

Workspace mutation rows (all `Final mutation score of 100.00`, break 100), job duration in seconds, compared with
28-01's run 48882256964:

| Row | This run (s) | 28-01 (s) |
|-----|--------------|-----------|
| red src rest | 741 | 1021 |
| red src shared | 559 | 543 |
| red src builders | 565 | 551 |
| red src references | 411 | 320 |
| red src routing | 1168 | 1653 |
| red src gate | 2080 | 3501 |
| red src evasions | 2313 | 1512 |
| red src grading | 368 | 322 |
| red test-code all | 493 | 527 |
| refactor src rest | 2042 | 1373 |
| refactor src shared | 1494 | 1457 |
| refactor src catalog | 937 | 940 |
| refactor src links | 582 | 479 |
| refactor src e2e | 640 | 631 |
| refactor test-code all | 304 | 405 |

Evals mutation rows (all 100.00), duration in seconds: src a 1927, b 1607, c 1737, d 902, e 297, f 959, g 1740, h 755,
i 2638, test-code t 1026.

## D-07 review range (for the orchestrator)

The combined shipped-text diff of plans 28-01 and 28-02 is `git diff f3796b70..1776d1ed -- plugins`. It covers four
files:
- plugins/tddux/references/red-green-refactor.md (28-01 sentence split; 28-02 two seam lines)
- plugins/tddux/skills/tddux-red/SKILL.md (branch (a) two lines; Doing bullet 2 -> 3 lines)
- plugins/tddux/skills/tddux-tpp/SKILL.md (branch (a) two lines)
- plugins/tddux/skills/tddux-refactor/SKILL.md (branch (a) two lines)

## Stryker disable comments

None.

## Lock slots

None. There was no local Stryker run; the mutation proof comes from the forced CI runs.

## Deviations from Plan

**1. The `ls` acceptance gate reads an alias.** In this Git Bash, `ls` is aliased to print a trailing `/` after each
directory, so `ls evals/tddux/routing | rg -c '^routing-c1[123]$'` printed nothing (exit 1). Measured with
`command ls`, it prints 3. The gate is unchanged; only the shell's `ls` differs. The prompts gate lists files, so it
was unaffected (3).

**2. `provenance_note` unchanged.** The plan says to extend `provenance` and `provenance_note` "where they count or
list cases". The note lists c1-c9 only by origin and counts nothing that c11-c13 change, so only `provenance` gained a
sentence.

**3. Removal controls as mapped `test(...)` calls.** Each of the three files maps a literal array of cases (and, in
exhaustive.test.ts, the three table ids) to one `test(...)` per control. Each title is built from the row's literal
fields and has no regex-special characters, which is how this run read the plan's "static titles".

Every measured count matched the scratch-copy predictions: E1 422, 202 rows, [39, 37, 13], 13 corpus cases, and the
description rows 1507 / 1073 / 1510.

## Issues Encountered

None.

## Known Stubs

None.

## Next Phase Readiness

- Plan 28-03 can write the paid-run proposal. The routing eval folders routing-c11..c13 are committed and have never
  run. No `claude` or `claude -p` command ran.
- If the D-07 review changes shipped text, the done-check has to run again on the new last commit.

## Self-Check: PASSED

- FOUND: .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c11-match-existing-test-style.md
- FOUND: .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c12-structure-this-test.md
- FOUND: .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c13-fail-for-right-reason.md
- FOUND: evals/tddux/routing/routing-c13/prompt.md
- FOUND: 142eb64a (ancestor of HEAD)
- FOUND: 1776d1ed (ancestor of HEAD)
