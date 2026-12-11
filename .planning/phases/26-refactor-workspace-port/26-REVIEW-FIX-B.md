---
phase: 26-refactor-workspace-port
part: B
fixed_at: 2026-12-11T01:09:09Z
review_path: .planning/phases/26-refactor-workspace-port/26-REVIEW-B.md
iteration: 1
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---

# Phase 26: Code Review Fix Report (part B)

**Fixed at:** 2026-12-11T01:09:09Z
**Source review:** .planning/phases/26-refactor-workspace-port/26-REVIEW-B.md (merged index: 26-REVIEW.md)
**Iteration:** 1

**Summary:**

- Findings in scope: 3 (B WR-01, B IN-01, B IN-06; phase-wide ids WR-03, IN-09, IN-14)
- Fixed: 3
- Skipped: 0
- Left alone by the brief: B IN-02, IN-03, IN-04, IN-05 (phase-wide IN-10 to IN-13); they stay open in REVIEW.md.

## Fixed Issues

### WR-03 (B WR-01): Live suite and target notes still name retired scripts and a guard that no longer exists

**Files modified:** `.claude/skills/tddux-red-workspace/e2e-red-gilded-rose/RUN-GATE.md`,
`.claude/skills/tddux-red-workspace/e2e-red-gilded-rose/suite.json`,
`.claude/skills/tddux-red-workspace/e2e-red-gilded-rose/targets.json`,
`.claude/skills/tddux-red-workspace/e2e-red-radix-ng/targets.json`,
`.claude/skills/tddux-red-workspace/e2e-red-srvx/targets.json`,
`.claude/skills/tddux-red-workspace/fixtures-routing/fixtures.json`
**Commit:** d143c55e
**Applied fix:**

- `git ls-files` finds no `grade-red.mjs`, `arm-anchor.mjs`, `tabulate-mechanical-red.mjs` or `merge-judge.mjs`, and
  no `.ts` reads `runner_select`, `requireExplicitApplyBase` or `isTestFile`. So every cited note now says that the
  retired apply grader (grade-red.mjs) read the field, or that it was the grader's behaviour, and no longer claims a
  current consumer.
- The gilded-rose `requireExplicitApplyBase_note` now says that no current script reads the flag and nothing guards
  grading. It keeps the guard that still exists: the drive's `rev-list APPLY_BASE..HEAD` refusal in `run-loop.ts`,
  run by `run-e2e.ts`.
- The srvx `file_note` now names `buildSyntheticBase` in `synthetic-base.ts`, run by `run-e2e.ts`. That is where the
  function lives now.
- `RUN-GATE.md` stays a record (D-19). Its opening paragraph now says the drive steps name the live `run-e2e.ts`, and
  that every `.mjs` script in the file is retired and no longer runs. The arm-anchor step a3 and the three grade-red
  `c)` steps (gilded-rose, srvx, radix) each carry a `RETIRED` comment. With those, the mixed blocks read as a record
  next to the one live command.
- No checker test pins any of this wording (`rg` over every `.ts` found no pin). All edited JSON files still parse,
  and they are ASCII only.

### IN-09 (B IN-01): The rewritten clause and sentence readers take quadratic time on long unpunctuated text

**Files modified:** `.claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts`,
`.claude/skills/tddux-red-workspace/tools/lib/routing/destinations.test.ts`,
`.claude/skills/tddux-red-workspace/tools/grading/extract.ts`,
`.claude/skills/tddux-red-workspace/tools/grading/extract.test.ts`
**Commit:** a8576a6a
**Applied fix:**

- Test first. Each test file got `a long answer with no punctuation is read in linear time`. It builds 50,000
  characters of filler with `tddux-red` at the end, with no mark and no contrast word, and asserts both the result
  (`["tddux-red"]`) and an elapsed time under 500 ms. Against the unanchored code both tests failed at about 8.9 s
  each (measured).
- Fix. `throughLastClauseMark`, `throughLastContrast` and `throughLastSentenceMark` are anchored with `^` (no `m`
  flag) in both files. After the fix both tests pass in about 2 ms, which leaves a margin of about 250 times under
  the bound.
- Same results. The pre-fix tree was taken from HEAD with `git archive` and compared with the fixed tree by a copy
  of the review's `diff.ts`. The comparison covered `destinationsIn` and `extractDestination` on 200,000 generated
  inputs, and every shipped `.md` file under `plugins/tddux` (195 files), whole and sentence by sentence: 408,172
  comparisons, 0 mismatches. The old copy was checked to hold the unanchored patterns.
- Mutation (hand pass, no Stryker run). These regexes are module-level, so Stryker treats their mutants as static
  and runs every test in the row against them, the gate-spawning tests included. The brief rules out spawning the
  routing gate, so the check was a hand pass instead. Stryker 10.1.1 uses weapon-regex at mutation level 1 only
  (read at the tag in the local clone). Every level-1 mutant of the three patterns in both files was generated with
  the installed weapon-regex 2.0.6: 34 mutants in all, the 6 new `^` removals among them. Each was run against the
  routing and grading unit tests. Result: 34 killed, 0 survivors. Each anchor-removal mutant took about 3.1 s and
  failed the 500 ms bound.

### IN-14 (B IN-06): The workspace mutation trigger lists `tools/evals/is-main.ts`, but not the `package.json` beside it

**Files modified:** `.github/workflows/workspace-mutation.yml`
**Commit:** d1ed03f0
**Applied fix:** Added `'tools/evals/package.json'` to `push.paths`, next to `'tools/evals/is-main.ts'`, and extended
the comment to say why: its `"type": "module"` makes Node.js load `is-main.ts` as an ES module. The red
`workspace-layout.test.ts`, which reads this workflow's shard list, still passes (13 of 13).

## Verification

All gates ran in the main checkout, on branch `gsd/tddux-0.1.1`, with no worktree (the brief's instruction). They can
be reproduced from that tree.

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, run with all three fixes in place.
- `node .planning/phases/26-refactor-workspace-port/baseline/capture.ts --check .planning/phases/26-refactor-workspace-port/baseline/ported`:
  `capture: 40 same, 0 differ`. No fix changes printed output.
- No local Stryker run and no lock slot: the only mutation check was the light hand pass above.

## For the next CI round

- Workspace mutation, red `routing` and `grading` rows: these should stay at 100. The six new `^`-removal mutants are
  killed only by the time bound, at about 3 s each against 500 ms on this machine. Check that CI reports them as
  killed and not as survivors. A runner much faster than this machine would still be about 6 times over the bound.
  Each of them also adds about 3 to 9 s to the row's run time.

---

_Fixed: 2026-12-11T01:09:09Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
