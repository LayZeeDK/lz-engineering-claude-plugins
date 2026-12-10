---
phase: 26-refactor-workspace-port
plan: 03
subsystem: testing
tags: [node-test, typescript, eval-workspace, github-actions, link-checkers, hygiene-gate]

requires:
  - phase: 26-refactor-workspace-port
    provides: "plan 01: baseline/before captures, is-main.ts, tools/lib/report.ts; plan 02: the catalog checker port shape and the `catalog` row"
provides:
  - check-principles.ts, check-backing.ts, check-crossrefs.ts, check-smells.ts, check-hygiene.ts and check-functional.ts as exported functions (checkPrinciples, checkBacking, checkCrossrefs, checkSmells, checkHygiene, checkFunctional) plus summaryLine and an isMain entry
  - a .test.ts beside each that drives it in process on the checked-out tree and on temp copies
  - a refactor src row `links` in the Workspace mutation workflow (check-functional, check-smells, check-crossrefs, check-principles, check-backing), excluded from the rest row
affects: [26-04, 26-07, 26-08]

actuals:
  tokens: 47000
  tasks: 3
  commits: 6
plan_head_before: 347cc538cb88a1e76e2e12cbda1b08b559743b82
plan_head_after: 14f98a670dad0f6e1e4f445dca02cc9322e538dc

tech-stack:
  added: []
  patterns:
    - "A checker whose SUMMARY line needs more than one count returns a counts object (CrossrefCounts, HygieneCounts) and summaryLine takes it with the failure count"
    - "check-principles signals an absent principles.md with present: null, which summaryLine turns into the absent-file RED line"
    - "Rows built while walking (link rows, OO-leaf rows) are returned from flatMap callbacks; counters the SUMMARY needs are read after the walk"

key-files:
  created:
    - .claude/skills/tddux-refactor-workspace/tools/check-principles.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-principles.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-backing.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-backing.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-crossrefs.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-crossrefs.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-smells.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-smells.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-functional.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-functional.test.ts
  modified:
    - .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
    - .claude/skills/tddux-refactor-workspace/package.json
    - .github/workflows/workspace-mutation.yml
    - tools/evals/check-skills.ts

key-decisions:
  - "check-backing marks red-green-refactor.md with a pluginWide flag instead of a dir override; a missing file there still fails"
  - "check-hygiene builds the shared skill-tree and plugin-wide prose list once and appends the extra files of each set, keeping the original file order (the order sets the row detail order)"
  - "check-smells and check-crossrefs keep their own copies of the heading-slug walk; plan 04 moves the duplicated walks into the shared module"
  - "Tests that assert rows from several files of one folder sort them by label, since directory order differs between file systems (CI runs on Linux)"

patterns-established:
  - "Counts-object summaryLine for checkers whose SUMMARY line reports several counts"

requirements-completed: [PORT-01, PORT-02, SRC-03]

coverage:
  - id: D1
    description: "Six checkers ported to erasable TypeScript with byte-identical output"
    requirement: PORT-01
    verification:
      - kind: other
        ref: "node .planning/phases/26-refactor-workspace-port/baseline/capture.ts --check .planning/phases/26-refactor-workspace-port/baseline/before -> capture: 40 same, 0 differ (after each of the six commits)"
        status: pass
      - kind: unit
        ref: "npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check (tsc + 267 tests + every checker, exit 0)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A test beside each checker with import, real-tree, RED-summary and temp-copy legs"
    requirement: PORT-02
    verification:
      - kind: unit
        ref: "node --test on check-principles (7), check-backing (8), check-crossrefs (12), check-smells (14), check-hygiene (10), check-functional (16) tests, 0 fail"
        status: pass
    human_judgment: false
  - id: D3
    description: "Hygiene allowlist proven without committing another address; stale check-evals comment removed; check-skills.ts names check-hygiene.ts"
    requirement: SRC-03
    verification:
      - kind: unit
        ref: ".claude/skills/tddux-refactor-workspace/tools/check-hygiene.test.ts (non-approved token built at run time turns the row red) and tools/evals/check-skills.test.ts"
        status: pass
      - kind: other
        ref: "allowlist scan of both hygiene files and of each staged diff printed nothing"
        status: pass
    human_judgment: false
  - id: D4
    description: "Refactor src row `links`, rest-row exclusions, layout guard expecting ['rest', 'catalog', 'links'], grandfather list at 2"
    requirement: PORT-02
    verification:
      - kind: unit
        ref: ".claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts"
        status: pass
      - kind: other
        ref: "node tools/check-no-new-js.ts -> check-no-new-js: 0 new, 0 stale"
        status: pass
      - kind: unit
        ref: "npm.cmd --prefix .claude/skills/tddux-red-workspace run check (636 pass, exit 0)"
        status: pass
    human_judgment: false

duration: 16min
completed: 2026-12-10
status: complete
---

# Phase 26 Plan 03: Link, topic and hygiene checkers port Summary

**check-principles, check-backing, check-crossrefs, check-smells, check-hygiene and check-functional are erasable
TypeScript functions that return their report rows, each with an isMain entry that prints byte-identical output and a
test that turns each check family red on a temp copy; five of them share a new `links` src row in CI, and only the two
e2e-nx `.mjs` files remain in the refactor workspace**

## Performance

- **Duration:** about 16 min
- **Started:** 2026-12-10T02:29Z (first commit 02:31:56Z)
- **Completed:** 2026-12-10T02:44:51Z
- **Tasks:** 3 (6 commits: one per checker)
- **Files modified:** 23 (12 created by rename or new, 6 `.mjs` removed by rename, 5 modified)

## Accomplishments

- Each checker exports `check<Name>(repoRoot)` returning its lines plus the count or counts its SUMMARY line uses, and
  a pure `summaryLine`; the isMain entry prints with `formatLine` and sets `process.exitCode = 1` on a failure.
- check-principles keeps the line-oriented topic match and the "principles.md absent" RED path; check-backing keeps
  its per-reference topics, the `../`-free catalog-link pattern and the scaffold row; check-crossrefs keeps link and
  anchor resolution, the file-level principles hub, self-links, inverse-of mutuality, the listed-source check and the
  scan floor (rows ahead of the header as before).
- check-smells keeps the 24 names, the four pattern-directed smells, the leaf contract, candidate-link resolution and
  the index co-occurrence and coverage rows.
- check-hygiene keeps the ASCII, allowlist and no-verbatim gates, the scan floor and the path-keyed scope floor, and
  prints `(197 / 190 before the D-21 widen)` unchanged. The comment that quoted an old check-evals message is gone;
  the reason for a path-keyed floor is one sentence. `tools/evals/check-skills.ts` names `check-hygiene.ts`.
- check-functional keeps the 19 idioms, the template, the Correspondence direction and link, the README mirror, the
  residual sub-headings, the two-way Functional alternative check over the 55 OO leaves and the note rows. It is 437
  lines.
- Workspace mutation: refactor src row `links` mutates check-functional, check-smells, check-crossrefs,
  check-principles and check-backing; the rest row excludes them; check-hygiene stays in rest. The refactor layout
  guard expects `['rest', 'catalog', 'links']`.

## Task Commits

1. **Task 1: Port check-principles and open the `links` row** - `58a47ada` (refactor)
2. **Task 1: Port check-backing** - `69dce055` (refactor)
3. **Task 1: Port check-crossrefs** - `ed115ab8` (refactor)
4. **Task 2: Port check-smells** - `9cb9f96a` (refactor)
5. **Task 2: Port check-hygiene** - `6fe522cb` (refactor)
6. **Task 3: Port check-functional** - `14f98a67` (refactor)

## Files Created/Modified

- `tools/check-{principles,backing,crossrefs,smells,hygiene,functional}.ts` / `.test.ts` - the six checkers and their tests
- `tools/workspace-layout.test.ts` - expected shard list `['rest', 'catalog', 'links']`
- `tools/grandfathered-js.txt` - six lines dropped; two remain (`e2e-nx/run-e2e.mjs`, `e2e-nx/selfcheck-code-review.mjs`)
- `package.json` - the check chain runs the six `.ts` files and their tests
- `.github/workflows/workspace-mutation.yml` - `links` row and rest-row exclusions
- `tools/evals/check-skills.ts` - the comment names `check-hygiene.ts`

## Controls

- After every commit: `capture.ts --check baseline/before` printed `capture: 40 same, 0 differ`; each checker's
  stdout also matched its baseline file by `diff` before its commit.
- Refactor workspace check exit 0 after each commit (207, 215, 227, 241, 251, 267 tests pass, `check-no-new-js: 0 new,
  0 stale`); red workspace check exit 0 (636 pass) after Task 3. The two checks ran one after the other.
- Named test files: Task 1 set (40 pass), Task 2 set with `tools/evals/check-skills.test.ts` (136 pass), Task 3
  (16 pass), 0 fail each.
- Acceptance: `rg -c 'shard: links'` = 1; tracked `.mjs` count 5, 3, 2 after Tasks 1, 2, 3, the last two being
  `e2e-nx/run-e2e.mjs` and `e2e-nx/selfcheck-code-review.mjs`; grandfather lines = 2;
  `rg -c 'check-hygiene\.mjs' tools/evals/check-skills.ts` exits 1; `rg -l '\.mjs\b' tools` lists check-no-new-js.ts,
  its test and grandfathered-js.txt (3 files).
- Allowlist scan of each staged diff and of `check-hygiene.ts` / `check-hygiene.test.ts` printed nothing; `&&node`
  does not occur in the refactor package.json; every commit is authored and committed as larsbrinknielsen@gmail.com.
- The new comments carry no planning ids (layout guard green); ids such as `FWL-03` and `D-21` remain only in printed
  text.

## Decisions Made

See key-decisions in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Kept check-backing and check-crossrefs as `.mjs` while the check-principles commit was verified**
- **Found during:** Task 1
- **Issue:** the three `git mv` renames were made together; with the two untyped files named `.ts`, tsc and the layout
  guard would have run against them before the first commit.
- **Fix:** moved those two back with `git mv` until their own commits.
- **Files modified:** none beyond the plan's
- **Committed in:** 58a47ada (check-principles alone)

**2. [Rule 1 - Bug] Unused import in check-backing.test.ts, fixed before its commit**
- **Found during:** Task 1 (tsc in the workspace check, TS6133 on `cpSync`)
- **Fix:** removed the import.
- **Committed in:** 69dce055

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 bug), both before the affected commit. **Impact:** none on output.

Other notes:
- Git records each port as a delete plus add rather than a rename because the typed file differs too much from the
  `.mjs` file; every rename was made with `git mv`.
- Rows that the old scripts printed while collecting (leaf-heading rows, crossrefs' listed-source and scan-floor rows)
  stay ahead of the header in the returned lines.

## Issues Encountered

None.

## Not run here

- The full `npm --prefix tools/evals run check` is left to CI (shared machine); only `tools/evals/check-skills.test.ts`
  ran for the one tools/evals comment change.
- No Stryker run (D-08); the `links` row first runs in CI after the orchestrator pushes. The tests were written to kill
  mutants (exact rows, both branches of each condition) but their mutation score is unmeasured.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 04 can move the duplicated `walkMd`, `isDir`, `slugFor`, heading-slug and `collectLeaves` code of these files and
the plan 02 checkers into `tools/lib/catalog-walk.ts`, with the tests here as the safety net, and bring
check-functional.ts (437 lines) under any split-checker bar.

## Self-Check: PASSED

The twelve created key files exist; commits 58a47ada, 69dce055, ed115ab8, 9cb9f96a, 6fe522cb and 14f98a67 are
ancestors of HEAD.

---
*Phase: 26-refactor-workspace-port*
*Completed: 2026-12-10*
