---
phase: 28-one-source-for-the-step-ownership-paragraph
plan: 01
subsystem: testing
tags: [routing-gate, drift-guard, node-test, stryker, red-workspace]

requires:
  - phase: 25
    provides: the erasable-TypeScript routing gate (lib/routing parser, routing-gate rule families, GateContext)
provides:
  - "[cls-05] ask-class drift rule (tools/routing-gate/drift.ts): 19-class registry, pinned omission lists, MISSING / EXTRA / OWNER findings, fail-closed rows"
  - "drift.test.ts in the red workspace check script, with the tpp step-1 removal control and the joined-seam control"
  - "the seam's semicolon sentence in red-green-refactor.md split into two sentences"
affects: [28-02 RED-01 wording (must reach the seam and all three tables together, and add stance/shape/right-reason to the four subset copies' omission lists)]

actuals:
  tokens: 9059
  tasks: 3
  commits: 2
plan_head_before: f3796b70e10cd042ea91a859cb1a119fe9181a8a
plan_head_after: a0755d12218aaf46094c39204f4aa1860bb4b03e

tech-stack:
  added: []
  patterns:
    - "Routing-fact drift guard: per copy, a class-to-owner map from the gate's own parser compared with the source map minus pinned omissions"

key-files:
  created:
    - .claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts
  modified:
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.test.ts
    - .claude/skills/tddux-red-workspace/package.json
    - plugins/tddux/references/red-green-refactor.md

key-decisions:
  - "classOwner searches sentences across branches in order (the first sentence that holds the class), not the first covering branch and then its sentence: the same result for the single-phrase registry tokens, and no unreachable fallback branch left as an equivalent mutant"
  - "Omission lists are read through a Map built from omits, so a surface id that is an Object.prototype key cannot read a prototype member as its list"
  - "Fail-closed precedence per copy row: source problem, then missing omission list, then unparsed copy"

requirements-completed: [SRC-02]

coverage:
  - id: D1
    description: "Gate rule that fails, naming file, branch and ask class, when a routing copy drops, adds or reroutes one of the seam's ask classes beyond its pinned omissions"
    requirement: SRC-02
    verification:
      - kind: unit
        ref: ".claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts (16 tests)"
        status: pass
      - kind: other
        ref: "node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts (7 [cls-05] PASS rows, 187 rows, GREEN)"
        status: pass
      - kind: other
        ref: "Workspace mutation workflow_dispatch 48882256964 on a0755d12: 15/15 rows 100.00"
        status: pass
    human_judgment: false
  - id: D2
    description: "Seam sentence split in red-green-refactor.md (one shipped line)"
    requirement: SRC-02
    verification:
      - kind: other
        ref: "git diff --unified=0 f3796b70 -- plugins: 1 line removed, 1 added, 1 file"
        status: pass
    human_judgment: true
    rationale: "Shipped reference text; the orchestrator runs the instruction-file review (thermos x2 + plugin-dev:skill-reviewer) over the combined shipped diff"

duration: 82min
completed: 2026-12-11
status: complete
---

# Phase 28 Plan 01: Ask-class drift guard Summary

**A `[cls-05] ask-class drift` rule in the red workspace routing gate compares each of the seven routing copies'
class-to-skill map with the seam's (minus pinned omissions); one seam sentence split makes the three step-1 tables
match on all 16 present classes, and every Workspace mutation row reads 100 on a forced run.**

## Performance

- **Duration:** 82 min (21:35Z to 22:57Z)
- **Started:** 2026-12-11T21:35:45Z
- **Completed:** 2026-12-11T22:57:43Z
- **Tasks:** 3 of 3
- **Files modified:** 6 (2 created)
- **plan-base:** f3796b70e10cd042ea91a859cb1a119fe9181a8a

## Accomplishments

- `tools/routing-gate/drift.ts`: `askClasses` (19 classes, the last three `stance`, `shape`, `right-reason`),
  `sourceSurface = "beck-seam"`, `omits`, `classOwner`, `classMap`, `driftOf` and the `askClassDrift` rule; one row
  per router copy (`[cls-05] ask-class drift -- <surface id> matches beck-seam`), MISSING / EXTRA / OWNER findings
  joined with "; " after the copy's file, and FAIL rows for an absent or unparsed source, an unparsed copy, a copy with
  no omission list and an omission list for an undeclared surface.
- Registered last in `runGate`; the opening comment names "ask-class drift" in prose, so `askClassDrift` occurs twice
  (import, spread). Row-count pin 180 -> 187.
- `drift.test.ts` (in the `check` script after `bindings.test.ts`): real-tree rows; removal of ", de-duplicate this
  module" from tpp's step-1 table; a table-driven leg removing one carried class from each of the seven copies (W1);
  an added "tidy this test file" in the tpp narrative (EXTRA); the joined-seam control (OWNER on all seven copies);
  back-reference and owner unit legs; fail-closed fixtures; `assert.deepEqual` pins of `askClasses` and `omits`.
- `red-green-refactor.md`: `...pin its behavior first); an` -> `...pin its behavior first). An`; the next line is
  byte-identical. No SKILL.md changed.

## Task Commits

1. **Task 1: drift guard end to end (MISSING / EXTRA, registry, removal control)** - `3fe58db8` (feat)
2. **Task 2: OWNER findings, fail-closed rows, seam sentence split** - `a0755d12` (feat)
3. **Task 3: CI round** - no commit; round 1 was green on `a0755d12`, so no fix was needed

## Test-first record

- Task 1, red run 1 (`node --test tools/routing-gate/drift.test.ts`, no drift.ts): `ERR_MODULE_NOT_FOUND ...
  tools/routing-gate/drift.ts`, 1 file-level failure.
- Task 1, red run 2 (stub rule returning no rows, empty registry): 7 of 7 legs fail ("Expected values to be strictly
  deep-equal" on the missing rows; the table-driven leg on its registry lookup).
- Task 1 green: 7/7; with check-rgr-routing.test.ts 12/12. Gate: 7 `[PASS] [cls-05]` rows, 187 rows, GREEN. Evasion
  suite last line: `SUMMARY: EVASIONS GREEN -- 38 CAUGHT, 0 OPEN, 7 unclosable CEILING, 0 unexplained` (no ceiling
  entry changed; nothing moved to `caught`). Red workspace check: exit 0, 814 pass, 0 fail.
- Task 2, red run (new legs, before the owner code): 6 of 16 fail - the refactor-step1 removal row (seam id #s8 only
  after the split), the OWNER fixture, the joined-seam leg (anchor absent before the split), and the three
  fail-closed legs. The classOwner unit legs and the pins passed already (classOwner came with Task 1).
- Task 2, after the owner comparison and before the split, the committed seam made the gate red with seven OWNER rows:
  - refactor-step1, red-step1, tpp-step1: `OWNER test-file-code (#1d -> tddux-refactor, beck-seam #s7 ->
    tddux-refactor>tddux-red); OWNER no-tests (#1d -> tddux-refactor, ...); OWNER test-itself (#1d -> tddux-red, ...)`
  - refactor-narrative: test-file-code and no-tests (#s7 -> tddux-refactor); red-narrative: the same at #s8
  - tpp-narrative: `OWNER test-file-code (#s9 -> tddux-refactor, beck-seam #s7 -> tddux-refactor>tddux-red)`
  - laws-classify: `OWNER test-itself (#s24 -> tddux-red, beck-seam #s7 -> tddux-refactor>tddux-red)`
- Task 2 green after the split and the fail-closed rows: verify set 52/52; gate exit 0, 7 PASS drift rows, 187 rows;
  evasions GREEN (38/0/7/0); tsc clean; red workspace check exit 0, 823 pass, 0 fail; tools/evals shipped-text,
  loop-text, leaf-read-text, check-provenance, check-citations 153/153; refactor `check-backing.ts` GREEN.

## Acceptance gates (measured)

| Gate | Result |
|------|--------|
| `[PASS] [cls-05] ask-class drift -- ` rows | 7 |
| gate rows `^\s+\[(PASS\|FAIL)\]` | 187 |
| `tools/routing-gate/drift.test.ts` in package.json | 1 |
| `askClassDrift` in check-rgr-routing.ts | 2 |
| Task 1: `git diff --name-only <plan-base> -- plugins` | no output (exit 1) |
| `pin its behavior first). An` in red-green-refactor.md | 1 |
| shipped lines removed / added since plan-base | 1 / 1 |
| shipped files changed since plan-base | 1 (red-green-refactor.md) |

## CI round (one push, round 1 green)

Pushed `f3796b70..a0755d12` to gsd/tddux-0.1.1; dispatched Workspace mutation, which cancelled its push run.

| Run | Workflow | Event | Head | Conclusion |
|-----|----------|-------|------|------------|
| 48882256964 | Workspace mutation | workflow_dispatch | a0755d12 | success, 15/15 rows |
| 48882257471 | Evals check | push | a0755d12 | success, 8/8 jobs (6 check cells, both Workspace check jobs) |
| 48882257560 | Evals mutation | push | a0755d12 | success, 10/10 |
| 48882257609 | Names check | push | a0755d12 | success, 1/1 |

Workspace mutation rows (all `Final mutation score of 100.00`, break 100), duration in seconds, against Phase 27's
run 48819007050:

| Row | Score | This run (s) | Phase 27 (s) |
|-----|-------|--------------|--------------|
| red src rest | 100.00 | 1021 | 958 |
| red src shared | 100.00 | 543 | 651 |
| red src builders | 100.00 | 551 | 832 |
| red src references | 100.00 | 320 | 327 |
| red src routing | 100.00 | 1653 | 1147 |
| red src gate | 100.00 | 3501 | 2629 |
| red src evasions | 100.00 | 1512 | 1416 |
| red src grading | 100.00 | 322 | 322 |
| red test-code all | 100.00 | 527 | 376 |
| refactor src rest | 100.00 | 1373 | 1558 |
| refactor src shared | 100.00 | 1457 | 1463 |
| refactor src catalog | 100.00 | 940 | 846 |
| refactor src links | 100.00 | 479 | 564 |
| refactor src e2e | 100.00 | 631 | 670 |
| refactor test-code all | 100.00 | 405 | 342 |

Report rows for the new files: `drift.ts | 100.00 | 157 killed, 0 survived, 0 no coverage, 86 compile errors` (gate
row); `drift.test.ts | 100.00 | 17 killed` (test-code row). The gate row grew by about 15 minutes (3501 s); it is the
slowest row and stays under the workflow's limits.

## Stryker disable comments

None.

## Lock slots

None. No local Stryker run; the mutation proof was read from CI.

## Deviations from Plan

### Implementation choices inside the plan's latitude

**1. classOwner searches sentences, not branches then sentences**
- The plan sketch takes the first branch that `covers` the tokens, then the smallest sentence of it, falling back to
  the branch text. With single-phrase tokens a branch covers a class exactly when one of its sentences does, so the
  fallback is unreachable (an equivalent mutant). The code finds the first sentence, in branch order, that covers the
  tokens; the result is the same on every surface (measured: all real-tree legs and the gate green).

**2. Seam branch ids observed, not guessed**
- The joined-seam leg pins the real narrative and laws ids (#s7 refactor-narrative, #s8 red-narrative, #s9
  tpp-narrative, #s24 laws-classify), read from the red run; the first draft of the test had guessed some of them.

Otherwise none - plan executed as written. No evasion entry moved; no count pin outside check-rgr-routing.test.ts
changed.

## Issues Encountered

None.

## Next Phase Readiness

- Plan 28-02 (RED-01): the guard is live. Adding the three asks to the seam and the three step-1 tables in one commit
  keeps the tables green; the four subset copies (three narratives, laws-classify) need `stance`, `shape` and
  `right-reason` added to their `omits` lists in that commit, and the `omits` pin in drift.test.ts moves with them.
- The seam split adds a branch to beck-seam (now #s3..#s9); no other test pinned those ids.

## Self-Check: PASSED

- FOUND: .claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts
- FOUND: .claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts
- FOUND: 3fe58db8 (ancestor of HEAD)
- FOUND: a0755d12 (ancestor of HEAD)
