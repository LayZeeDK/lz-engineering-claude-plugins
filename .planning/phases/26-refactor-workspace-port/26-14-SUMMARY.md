---
phase: 26-refactor-workspace-port
plan: 14
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, red-routing, routing-gate, node-test]
requires: [26-13]
provides:
  - "red `routing` Workspace mutation row at score 100 (run 48597112454 on 4ff19060)"
  - "red `gate` Workspace mutation row at score 100 (run 48597112454 on 4ff19060)"
affects: [26-15, 26-16, 26-17, 26-18]
requirements-completed: [PORT-02]
tech-stack:
  added: []
  patterns:
    - "the routing parser's clause and sentence cuts as past()/upTo() slices and firstAffirmedIndex as a matchAll find returning undefined, the form the grading extractor already uses"
    - "a cut that only reads a match's index drops the + quantifier on its pattern; a pattern run on whitespace-flattened text uses a literal space"
    - "a split with one capture group tests its length against 1 and reads its parts with String(), since every odd index has a successor"
    - "hand-written mutants applied in place (file restored after each run) and a differential check of the old and new modules tested the change before each push; no Stryker run on this machine"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-14-SUMMARY.md
  modified:
    - .claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts
    - .claude/skills/tddux-red-workspace/tools/lib/routing/destinations.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.ts
    - .claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/routing/regions.ts
    - .claude/skills/tddux-red-workspace/tools/lib/routing/regions.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/routing/case-routing.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/routing/branches.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/bindings.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/citations.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/citations.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/claims.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/descriptions.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/intro.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/intro.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.test.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.ts
    - .claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.test.ts
decisions:
  - "the routing parser's index loops became past()/upTo() slices and firstAffirmedIndex returns undefined instead of -1; old and new modules agree on 3400008 comparisons over 200000 generated texts (destinations, firstAffirmedIndex, affirmedPhrasesIn, every regions function, contradictionsIn, modeGateReasons, forwardHandoffsIn, stepBindingsIn, affirmsBehaviorChangeAsk, hopsOrderedOk)"
  - "destinationsIn takes a string: every caller passes one, so its null fallback (an equivalent mutant) went with the unused matchesSkillName and the name escaping"
  - "no Stryker disable comment was needed: every equivalent mutant was removed by simplifying the code, with the gate's real-tree output, the evasion verdicts and capture.ts byte-identical"
metrics:
  duration: "~2h15m (about 1h25m of it two CI rounds)"
  started: 2026-12-10T15:33:00Z
  completed: 2026-12-10T17:32:00Z
  tasks: 3
  files: 27
actuals:
  tokens: 16400
  tasks: 3
  commits: 3
plan_head_before: a45fec43978c67501ed6caeae4d6c2ef739f3c07
plan_head_after: 4ff19060d2c3280f342270d5fa78a154f01a9862
coverage:
  - deliverable: "the red routing and gate rows conclude success at 100 on the plan's last pushed commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48597112454 jobs: tddux-red-workspace src routing -> success, src gate -> success; log: Final mutation score of 100.00 for both", status: pass }
  - deliverable: "no test-code survivor in a red test file this plan touched"
    human_judgment: false
    verification:
      - { kind: command, ref: "runs 48587470128 and 48597112454: red test-code all -> success", status: pass }
  - deliverable: "rows earlier plans closed and the Evals workflows still succeed"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48597112454: red rest, shared, builders, evasions, references, grading, test-code all; refactor shared, test-code all -> success. Evals mutation 48597112531, Evals check 48597112501 and 48597132742, Names check 48597112391 and 48597132721 -> success", status: pass }
  - deliverable: "printed outputs and evasion verdicts unchanged"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ; check-rgr-routing.ts and check-rgr-routing.evasions.ts output byte-identical to HEAD a45fec43 (before each push)", status: pass }
---

# Phase 26 Plan 14: red routing and gate rows to mutation score 100 Summary

The red `routing` row went from 114 survivors to 1 in CI round 1 (run 48587470128 on 9b92cd4e) and to 100.00 in
round 2; the red `gate` row went from 82 survivors to 1 and then to 100.00. Both rows concluded `success` in run
48597112454 on 4ff19060. After this plan every red src row is at 100.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Read both rows' survivors and kill the destinations and vocabulary survivors | 74b81710 | parser rewritten to slices; a leg per mark, boundary word, hedge and double space |
| 2 | Kill the remaining routing survivors and the gate survivors | 9b92cd4e | regions, case-routing, branches; every gate rule's joins, anchors and patterns |
| 3 | Push, read both rows and iterate to 100 | 4ff19060 | round 1: one equivalent survivor per row; round 2: both 100 |

The tracer gate after Task 1 re-ran its `<verify>` (both test files and the red check) and passed.

## Starting point

Run 48572655464 on e1d1d5db (the same counts as the plan's baseline, less one in destinations):

| Row | File | Survivors |
|-----|------|-----------|
| routing | tools/lib/routing/destinations.ts | 37 (Regex 11, loop bounds 22) |
| routing | tools/lib/routing/vocabulary.ts | 35 (Regex 33) |
| routing | tools/lib/routing/regions.ts | 29 (3 NoCoverage) |
| routing | tools/lib/routing/case-routing.ts | 12 |
| routing | tools/lib/routing/branches.ts | 1 |
| gate | tools/routing-gate/citations.ts | 14 |
| gate | tools/routing-gate/single-axis.ts | 13 (1 NoCoverage) |
| gate | tools/routing-gate/mode-gates.ts | 12 (1 NoCoverage) |
| gate | tools/routing-gate/contradictions.ts | 10 (1 NoCoverage) |
| gate | tools/routing-gate/intro.ts | 9 |
| gate | tools/routing-gate/floors.ts | 6 |
| gate | tools/routing-gate/handoffs.ts | 6 (1 NoCoverage) |
| gate | tools/routing-gate/exhaustive.ts | 4 (1 NoCoverage) |
| gate | tools/routing-gate/bindings.ts | 3 (2 NoCoverage) |
| gate | tools/routing-gate/claims.ts | 2 |
| gate | tools/routing-gate/context.ts | 2 |
| gate | tools/routing-gate/descriptions.ts | 1 |

## Survivor groups and what killed them

- **destinations.ts:** the four index loops became `past()`/`upTo()` slices and `firstAffirmedIndex` a `matchAll`
  find returning `undefined`. Tests tell each clause mark, contrast and boundary word and sentence mark apart
  (`a, no x, tddux-red`, `never x but not y yet tddux-red`, `no: tddux-red`, `You might think tddux-tpp! Really.`)
  and put a double space inside every hedge and contrast phrase. The optional `glance`/`blush` words (a `test()` never
  needs them), the name escaping, the unused `matchesSkillName` and the `null` branch of `destinationsIn` went.
- **vocabulary.ts:** a double space between the words of every catch-all family, refactoring ask and advise-only
  phrase; a phrase holding a run of spaces; `null` and `undefined` text with a phrase that the fallback string would
  match.
- **regions.ts:** `null` text returns early (the `?? ""` fallbacks were equivalent); the intro and step-1 cuts read a
  match index or a split, so their `+` quantifiers, the H1 `$` and the trailing `trim()` went; the block end is
  `/^\S/`; single-capture splits test `length === 1` and read parts with `String()`. Tests: a whitespace-only line
  inside a folded block, `## ` mid-line in an intro, `10.` and double-spaced items and letters, one lettered
  sub-item.
- **case-routing.ts / branches.ts:** a token of two spaces; a residual-marked branch with a skill and no claim, and
  two with one claim each; two captors, two contradicting and two owning branches; the empty `why` of an ok parse.
- **gate:** every `join` with two or more items in each row; the double-space and line-start cases of the mode-gate
  bullets (named once as `doingBulletRe` and `explainBulletRe`), `(step1)` citations, upper-case asks, the sentence
  split of a sweep and an intro, a pre-item-1 region with `rule 1.` mid-line, the four fence-pattern anchors and
  classes, a trailing-space heading, a lettered mode gate in the context and floors, a corpus function with a
  `cases` property, and the exact FAIL row of an unreachable region. Patterns run on flattened text use a literal
  space; the dead `null` fallbacks, the sweep's redundant filter, the claims row's empty-join branch, the intro row's
  `null` check and the never-empty `via` fallback went.

## Stryker disable comments added

None. `rg -n 'Stryker disable' tools/lib/routing tools/routing-gate | rg -v ': \S'` prints nothing, and no disable
line exists in either folder.

## CI rounds

| Round | Commit | Workspace mutation run | routing | gate | Survivors left |
|-------|--------|------------------------|---------|------|----------------|
| baseline | e1d1d5db | 48572655464 | failure | failure | 114 + 82 |
| 1 | 9b92cd4e | 48587470128 | 1 survivor (failure) | 1 survivor (failure) | regions.ts:127 `slice(0` -> `slice(1` (the body opens with a newline flatten trims); intro.ts:22 `+ 1` -> `+ 0` (that slot holds tddux-red) |
| 2 | 4ff19060 | 48597112454 | 100.00 (success) | 100.00 (success) | none |

Round 1's two survivors were equivalent mutants the rewrite added; round 2 removed both by changing the code
(step1Preamble splits at item 1; hopsOrderedOk searches from tddux-red's own index) and added a hop list
`[tddux-red, tddux-tpp, tddux-refactor]` that tells the index from a search of the last slot.

In both rounds the rows earlier plans closed concluded `success`: red rest, shared, builders, evasions, references,
grading, test-code all; refactor shared, test-code all. The failing rows (refactor rest, e2e, links, catalog) belong
to later plans. Evals workflows: round 1 Evals mutation 48587469923, Evals check 48587469884 and 48587486777, Names
check 48587470520 and 48587486989; round 2 Evals mutation 48597112531, Evals check 48597112501 and 48597132742,
Names check 48597112391 and 48597132721; all `success`.

### Row durations (job start to end)

| Row | Round 1 | Round 2 |
|-----|---------|---------|
| red src routing | 22m46s | 22m53s |
| red src gate | 40m47s | 32m21s |
| red src evasions | 38m03s | 28m34s |
| red test-code all | 6m23s | 6m44s |

Both rows stay well under 75 minutes, so no shard split was needed. No new test spawns the gate or any child
process.

## Verification

- `node --test` over the routing and gate tests passed before each commit (283 tests).
- Before each push: `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`, then
  `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`, one after the other, both exit 0;
  `capture.ts --check baseline/ported` printed `capture: 40 same, 0 differ`; `check-rgr-routing.ts` and
  `check-rgr-routing.evasions.ts` printed byte-identical output to a copy of the HEAD tree (`EVASIONS GREEN -- 38
  CAUGHT, 0 OPEN, 7 unclosable CEILING, 0 unexplained`).
- A differential script compared the old and new modules on 200000 generated texts (3400008 comparisons, 0
  differ), and again on 50000 after round 2.
- 166 hand-written mutants before round 1 (the CI survivors mapped to the new code plus the mutants the rewrites
  could add), and the 37 regions and intro ones again before round 2, all failed the tests, except one written with a
  `?? ""` the real mutant lacks (that real mutant is a compile error under the TypeScript checker). Files were
  restored and compared after each run.
- The staged-diff allowlist scan printed nothing before each commit. Neither workspace package.json changed.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Rule 3 - plan wording] A test-focused plan changed sources**
- **Issue:** many survivors were equivalent: loop bounds, `null` fallbacks to `""`, `+` quantifiers on patterns
  whose match length is never read or that run on flattened text, the H1 and fence `$`, a trailing `trim()`, the
  `< 3` split bound (a split with one capture group never has length 2), the `glance`/`blush` group, name escaping,
  redundant filters and checks.
- **Fix:** simplified each so the mutant disappears; real-tree gate output, evasion verdicts and capture output are
  byte-identical, and the modules were compared on generated inputs.
- **Files:** destinations.ts, vocabulary.ts, regions.ts and eight gate sources. **Commits:** 74b81710, 9b92cd4e,
  4ff19060.

**2. [Rule 1 - equivalent mutants added by a fix] Round 1 left one survivor per row**
- **Issue:** `slice(0, item1)` in step1Preamble and `indexOf(...) + 1` in hopsOrderedOk could be mutated without a
  visible change.
- **Fix:** a split at item 1 and a search from tddux-red's own index. **Commit:** 4ff19060. One CI round was spent.

**3. [Plan wording] Files outside the plan's list**
- context.test.ts gained a test (context.ts had two survivors), and `firstAffirmedIndex` now returns `undefined`,
  so vocabulary.ts reads `!== undefined`. tie-break.test.ts, bindings.test.ts and claims.test.ts did not change:
  their sources' survivors went with code simplifications.

## Known Stubs

None.

## Self-Check: PASSED

- Commits 74b81710, 9b92cd4e and 4ff19060 are ancestors of HEAD and on origin/gsd/tddux-0.1.1.
- `git rev-list --count a45fec43..4ff19060` = 3, matching `commits: 3`.
- Every file in key-files exists.
