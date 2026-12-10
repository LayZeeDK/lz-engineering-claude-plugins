---
phase: 26-refactor-workspace-port
plan: 02
subsystem: testing
tags: [node-test, typescript, eval-workspace, github-actions, catalog-checkers]

requires:
  - phase: 26-refactor-workspace-port
    provides: "plan 01: baseline/before captures, tools/evals/is-main.ts, tools/lib/report.ts, tools/lib/catalog-walk.ts, the refactor layout guard and the rest row"
provides:
  - check-catalog.ts, check-gof.ts, check-extra-patterns.ts and check-kerievsky.ts as exported functions (checkCatalog, checkGof, checkExtraPatterns, checkKerievsky) plus summaryLine and an isMain entry
  - a .test.ts beside each that drives it in process on the checked-out tree and on temp copies
  - a refactor src row `catalog` in the Workspace mutation workflow, excluded from the rest row
affects: [26-03, 26-04, 26-08]

actuals:
  tokens: 34000
  tasks: 3
  commits: 4
plan_head_before: 6555f860f6883519b8ae61ea2c1d1d9867ce9297
plan_head_after: b1d607161e28fb16af886347179fddf19732d0e8

tech-stack:
  added: []
  patterns:
    - "catalog checker port shape: check<Name>(repoRoot) returns { lines: ReportLine[], present }, summaryLine(present, failures) is pure, the isMain entry prints with formatLine and sets process.exitCode = 1"
    - "per-leaf checks live in a missingParts(name, leaf, readmeRows) function that returns the missing list the row detail joins"
    - "temp-copy legs copy only the catalog folder under <tmp>/repo-*/plugins/... and assert the exact failing rows; each edit asserts it changed the file"

key-files:
  created:
    - .claude/skills/tddux-refactor-workspace/tools/check-catalog.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-catalog.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-gof.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-gof.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-kerievsky.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-kerievsky.test.ts
  modified:
    - .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
    - .claude/skills/tddux-refactor-workspace/package.json
    - .github/workflows/workspace-mutation.yml

key-decisions:
  - "Leaf rows for a file without exactly one level-1 heading stay ahead of the header lines in the returned list, because the old script printed them while collecting leaves, before the header"
  - "The unused trailing-[tag] capture in each collectLeaves was dropped; the name still has the tag stripped"
  - "check-gof reads its README once and passes the text to both the row map and the family-heading rows"

patterns-established:
  - "Catalog checker port shape (see tech-stack patterns); plans 03 and 04 follow it"

requirements-completed: [PORT-01, PORT-02]

coverage:
  - id: D1
    description: "Four catalog checkers ported to erasable TypeScript with byte-identical output"
    requirement: PORT-01
    verification:
      - kind: other
        ref: "node .planning/phases/26-refactor-workspace-port/baseline/capture.ts --check .planning/phases/26-refactor-workspace-port/baseline/before -> capture: 40 same, 0 differ (after each task)"
        status: pass
      - kind: unit
        ref: "npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check (tsc + 200 tests + every checker, exit 0)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A test beside each checker with import, real-tree, RED-summary and temp-copy legs"
    requirement: PORT-02
    verification:
      - kind: unit
        ref: "node --test tools/check-catalog.test.ts tools/check-gof.test.ts tools/check-extra-patterns.test.ts tools/check-kerievsky.test.ts (13 + 10 + 9 + 12 tests, 0 fail)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Refactor src row `catalog`, rest-row exclusions, layout guard expecting ['rest', 'catalog'], grandfather list at 8"
    requirement: PORT-02
    verification:
      - kind: unit
        ref: ".claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts"
        status: pass
      - kind: other
        ref: "node .claude/skills/tddux-refactor-workspace/tools/check-no-new-js.ts -> check-no-new-js: 0 new, 0 stale"
        status: pass
      - kind: unit
        ref: "npm.cmd --prefix .claude/skills/tddux-red-workspace run check (636 pass, exit 0)"
        status: pass
    human_judgment: false

duration: 11min
completed: 2026-12-10
status: complete
---

# Phase 26 Plan 02: Catalog checkers port Summary

**check-catalog, check-gof, check-extra-patterns and check-kerievsky are erasable TypeScript functions that return their report rows, each with an isMain entry that prints byte-identical output and a test that turns every check family red on a temp copy of its catalog; the four checkers and catalog-walk.ts share a new `catalog` src row in CI**

## Performance

- **Duration:** 11 min
- **Started:** 2026-12-10T02:17:08Z
- **Completed:** 2026-12-10T02:27:51Z
- **Tasks:** 3
- **Files modified:** 16 (8 created by rename or new, 4 `.mjs` removed by rename, 4 modified)

## Accomplishments

- Each checker exports `check<Name>(repoRoot)` returning `{ lines, present }` built with `row`/`text` from
  `tools/lib/report.ts`, and a pure `summaryLine(present, failures)`; the isMain entry prints and sets
  `process.exitCode = 1` on a failure. The old `report` closure and `failures` counter are gone.
- Names, regexes and tables keep their content; constants are lowerCamelCase; header comments say what each checker
  asserts, without planning ids or the throwaway notes.
- Tests: import prints nothing and leaves `process.exitCode` undefined; the checked-out tree gives no failing row and
  the GREEN summary; `summaryLine` gives the RED line; temp copies with one edit each assert the exact failing rows
  (renamed heading, duplicate leaf, two level-1 headings, missing section, empty Consequences, README row missing or
  not mirrored, scaffold phrase, wrong file name, missing fence, web-only markers, Singleton assists, family heading,
  Direction values, Pattern links, Composed refactorings, de-patterning cases), plus a missing catalog folder.
- Workspace mutation: refactor src row `catalog` mutates the four checkers and `tools/lib/catalog-walk.ts`; the rest
  row excludes them; the refactor layout guard expects `['rest', 'catalog']`.
- The refactor workspace has 8 tracked `.mjs` files and 8 grandfather lines.

## Task Commits

1. **Task 1: Port check-catalog end to end and open the `catalog` row** - `5cd74c81` (refactor)
2. **Task 2: Port check-gof** - `c2d8e8c6` (refactor)
3. **Task 2: Port check-extra-patterns** - `3c5b6d63` (refactor)
4. **Task 3: Port check-kerievsky** - `b1d60716` (refactor)

## Files Created/Modified

- `tools/check-catalog.ts` / `.test.ts` - Fowler 62 catalog checker and its test
- `tools/check-gof.ts` / `.test.ts` - GoF 23 catalog checker and its test
- `tools/check-extra-patterns.ts` / `.test.ts` - extra-5 catalog checker and its test
- `tools/check-kerievsky.ts` / `.test.ts` - Kerievsky 27 catalog checker and its test
- `tools/workspace-layout.test.ts` - expected shard list `['rest', 'catalog']`
- `tools/grandfathered-js.txt` - four lines dropped
- `package.json` - the check chain runs the four `.ts` files and their tests
- `.github/workflows/workspace-mutation.yml` - `catalog` row and rest-row exclusions

## Controls

- After every task: `capture.ts --check baseline/before` printed `capture: 40 same, 0 differ`, exit 0 (between the
  rename and the grandfather edit it printed one expected `DIFFERS check-no-new-js` line, which the same commit
  cleared).
- Refactor check exit 0 after each task (169, 188, 200 tests pass); red check exit 0 (636 pass) after Tasks 1 and 3.
  The two workspace checks ran one after the other.
- Layout guard scratch control (Task 1, after its commit): with the `catalog` row deleted locally,
  `node --test tools/workspace-layout.test.ts` failed with `tools/check-catalog.ts: mutated by 0 src shard(s) in CI,
  expected exactly 1` (and the same for `tools/lib/catalog-walk.ts`); restored with `git checkout`, nothing committed.
- Acceptance: `rg -c 'shard: catalog'` = 1; tracked `.mjs` count 11, 9, 8 after Tasks 1, 2, 3;
  `rg -c 'check-(gof|extra-patterns)\.mjs' package.json` exits 1; grandfather lines = 8;
  `check-no-new-js: 0 new, 0 stale`.
- Allowlist scan of each staged diff printed nothing; `&&node` (no space) does not occur in the refactor package.json.

## Decisions Made

See key-decisions in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A missing space after `&&` in the check chain, fixed before the Task 1 commit**
- **Found during:** Task 1
- **Issue:** the Edit that renamed `check-catalog.mjs` in the chain left `check-catalog.ts &&node`.
- **Fix:** restored the space; every later commit checked `rg -c '&&node'` exits 1.
- **Files modified:** .claude/skills/tddux-refactor-workspace/package.json
- **Committed in:** 5cd74c81

---

**Total deviations:** 1 auto-fixed (1 bug, caught before commit). **Impact:** none on output.

Other notes:
- Git records each port as a delete plus add rather than a rename because the typed file differs too much from the
  `.mjs` file; every rename was made with `git mv`.
- The Task 2 checkers landed in two commits as the plan asks; the check-gof commit was made with a pathspec so the
  already-staged check-extra-patterns rename stayed out of it, and at that commit the chain still runs
  `check-extra-patterns.mjs`, which exists there.

## Issues Encountered

None.

## Not run here

- The full `npm --prefix tools/evals run check` is left to CI (shared machine); no tools/evals file changed.
- No Stryker run (D-08); the `catalog` row first runs in CI after the orchestrator pushes.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 03 can port the remaining refactor checkers with the same shape; plan 04 can move the duplicated `walkMd`,
`collectLeaves`, `slugFor` and `readmeRowsBySlug` of these four files into `tools/lib/catalog-walk.ts` with the tests
here as the safety net.

## Self-Check: PASSED

The eight key files exist; commits 5cd74c81, c2d8e8c6, 3c5b6d63 and b1d60716 are ancestors of HEAD.

---
*Phase: 26-refactor-workspace-port*
*Completed: 2026-12-10*
