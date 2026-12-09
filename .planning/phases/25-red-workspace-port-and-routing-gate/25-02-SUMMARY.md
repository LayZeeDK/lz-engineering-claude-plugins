---
phase: 25-red-workspace-port-and-routing-gate
plan: 02
subsystem: testing
tags: [typescript, node-test, erasable-syntax, checker-split, stryker, ci]

requires:
  - phase: 25-red-workspace-port-and-routing-gate
    provides: baseline capture tool and before/ captures, workspace-layout.test.ts with an empty splitCheckers list, the Workspace mutation include matrix (plan 01)
provides:
  - provenance-honesty, pipe-table, row-guards and package-links as typed .ts in tools/lib/, each with a node:test file beside it
  - the red workspace's own tools/lib/is-main.ts (byte copy of the refactor one, guarded by copies.test.ts)
  - tools/lib/report.ts, a shared reporter (row/text lines, formatLine, failureCount, rowLabels) with no IO
  - check-red-references as a thin .ts entry over six rule families in tools/red-references/
  - a red src mutation shard `references` for tools/red-references/
affects: [25-03, 25-04, 25-05, 25-06, 25-07, 26]

actuals:
  tokens: 55804
  tasks: 3
  commits: 3
plan_head_before: 589b2f8bc875dcad3f7a8eed9c7cb3b11e51e81e
plan_head_after: 9375e4b67674f5905ec6d1d6200a4a375a60e607

tech-stack:
  added: []
  patterns:
    - "Rule families return ReportLine[] from a read-only context; only the entry reads files, prints and sets process.exitCode"
    - "Entry runs only under isMain(import.meta.main, import.meta.filename); a test proves an import prints nothing"
    - "fs calls recorded in tests with t.mock.method plus syncBuiltinESMExports, restored in t.after"

key-files:
  created:
    - .claude/skills/tddux-red-workspace/tools/lib/report.ts
    - .claude/skills/tddux-red-workspace/tools/lib/report.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/is-main.ts
    - .claude/skills/tddux-red-workspace/tools/lib/is-main.test.ts
    - .claude/skills/tddux-red-workspace/tools/check-red-references.test.ts
    - .claude/skills/tddux-red-workspace/tools/red-references/ (6 modules + 6 tests)
  modified:
    - "renamed .mjs -> .ts: tools/lib/provenance-honesty, tools/lib/pipe-table, tools/lib/row-guards, tools/lib/package-links, tools/check-red-references"
    - "selftests ported to node:test: tools/lib/{provenance-honesty,pipe-table,row-guards,package-links}.test.ts"
    - .claude/skills/tddux-red-workspace/tools/check-variants.ts (imports isMain)
    - .claude/skills/tddux-red-workspace/tools/check-variants.test.ts
    - .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-red-workspace/package.json
    - .claude/skills/tddux-red-workspace/provenance/principle-backing-sources.md
    - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
    - tools/evals/copies.test.ts
    - .github/workflows/evals-mutation.yml
    - .github/workflows/workspace-mutation.yml

key-decisions:
  - "The red workspace gets its own tools/lib/is-main.ts as a byte copy of the refactor one, guarded by copies.test.ts, instead of importing across workspaces"
  - "check-red-references splits by concern into files, per-file, cross-skill, provenance, shipped-tree and roster; the entry keeps the read order and the verbatim SUMMARY lines"
  - "The roster computes its count and label checks from the lines emitted before it through rowLabels, so the 120 literal and the label lists stay hand-maintained and independent"
  - "package-links exports errorReason (code, else message) so the entry reports walk and git errors exactly as the old script did"

patterns-established:
  - "Split checker: thin entry + tools/<name>/ families returning ReportLine[]; listed in splitCheckers so the layout guard checks size and comments"
  - "Each split family gets its own mutation shard row in workspace-mutation.yml"

requirements-completed: [PORT-01, PORT-02, PORT-04]

coverage:
  - id: D1
    description: "provenance-honesty, pipe-table, row-guards and package-links are typed .ts with node:test files beside them; their selftests are gone"
    requirement: PORT-01
    verification:
      - kind: unit
        ref: "npm.cmd --prefix .claude/skills/tddux-red-workspace run check"
        status: pass
      - kind: integration
        ref: "node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts tools/evals/port-cases.test.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "check-red-references prints the same output as before the port, now from a thin entry over six rule families"
    requirement: PORT-04
    verification:
      - kind: other
        ref: "node .planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts --check .planning/phases/25-red-workspace-port-and-routing-gate/baseline/before"
        status: pass
      - kind: unit
        ref: ".claude/skills/tddux-red-workspace/tools/check-red-references.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "Layout guard lists the split checker; every split file is under 500 lines with no planning id in comments"
    requirement: PORT-04
    verification:
      - kind: unit
        ref: ".claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "Mutation scope covers tools/lib/*.ts and tools/red-references/*.ts; Workspace mutation has a red src shard `references`"
    requirement: PORT-02
    verification: []
    human_judgment: true
    rationale: "Stryker does not run locally on the shared machine; the Workspace mutation CI run after push reports the score (Phase 25 may close below 100)"

duration: 23 min
completed: 2026-12-09
status: complete
---

# Phase 25 Plan 02: Red reference checker port and split Summary

The red workspace's four shared libraries and the reference checker are now erasable TypeScript; the checker is a 151-line entry over six rule families that return report lines, and its printed output is byte-identical to the before-port capture.

## Performance

- Started 2026-12-09T21:13:56Z, finished 2026-12-09T21:37:14Z (23 min)
- 3 tasks, 3 commits, 43 files changed

## Task Commits

1. **Task 1: port provenance-honesty, give the red workspace its own isMain** - `5e732390` (refactor)
2. **Task 2: port pipe-table, row-guards and package-links with their selftests as node:test** - `cc33a33e` (refactor)
3. **Task 3: split check-red-references into rule families behind a shared reporter** - `9375e4b6` (refactor)

## New and ported files (line counts)

| File | Lines |
|------|-------|
| tools/check-red-references.ts | 151 |
| tools/check-red-references.test.ts | 38 |
| tools/lib/report.ts | 46 |
| tools/lib/report.test.ts | 30 |
| tools/red-references/files.ts | 249 |
| tools/red-references/files.test.ts | 36 |
| tools/red-references/per-file.ts | 80 |
| tools/red-references/per-file.test.ts | 97 |
| tools/red-references/cross-skill.ts | 40 |
| tools/red-references/cross-skill.test.ts | 33 |
| tools/red-references/provenance.ts | 67 |
| tools/red-references/provenance.test.ts | 56 |
| tools/red-references/shipped-tree.ts | 186 |
| tools/red-references/shipped-tree.test.ts | 120 |
| tools/red-references/roster.ts | 63 |
| tools/red-references/roster.test.ts | 55 |
| tools/lib/provenance-honesty.ts | 32 |
| tools/lib/provenance-honesty.test.ts | 33 |
| tools/lib/is-main.ts | 10 |
| tools/lib/is-main.test.ts | 9 |
| tools/lib/pipe-table.ts | 333 |
| tools/lib/pipe-table.test.ts | 302 |
| tools/lib/row-guards.ts | 268 |
| tools/lib/row-guards.test.ts | 195 |
| tools/lib/package-links.ts | 201 |
| tools/lib/package-links.test.ts | 344 |

All paths are under `.claude/skills/tddux-red-workspace/`.

## Verification

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, 261 node tests pass, every SUMMARY line GREEN.
- `capture.ts --check baseline/before`: `capture: 7 same, 0 differ` after each task.
- `node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts tools/evals/port-cases.test.ts`: 84 pass.
- `check-no-new-js.ts`: 0 new, 0 stale.
- Acceptance: check-red-references.mjs gone; 12 tracked `.ts` files in tools/red-references; workspace-layout.test.ts names tools/red-references; `shard: references` once in workspace-mutation.yml; the provenance doc names no `.mjs` file; 8 tracked `.mjs` files remain in the red workspace.
- Not run here: Stryker (CI only, shared machine) and the full `npm --prefix tools/evals run check` (heavy-lock work); both are left to their CI runs (Workspace mutation, Evals mutation, Evals check).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Layout fixture test depended on an empty split list**
- **Found during:** Task 3
- **Issue:** "a source without a test beside it is a finding" called `layoutFindings` with the default list, so filling `splitCheckers` added two "missing" findings to a synthetic fixture.
- **Fix:** the test passes `[]` explicitly.
- **Files modified:** tools/workspace-layout.test.ts
- **Commit:** 9375e4b6

**2. [Rule 1 - Bug] Edit tool dropped a trailing space in the check chain**
- **Found during:** Task 2
- **Issue:** a replacement produced `&&node` in package.json.
- **Fix:** restored `&& node`; a scan for `&&\S` finds none.
- **Commit:** cc33a33e

### Smaller choices that differ from the plan text

- The "backing fixture parses to 5 data rows" leg stays in row-guards.test.ts, beside the fixture it reads, not in pipe-table.test.ts.
- The four scratch-repository legs in package-links.test.ts are subtests of one parent test that owns the temp repo and its cleanup, so the file reports 53 top-level tests.
- `oneRow` in row-guards returns `undefined` for no row where the .mjs returned `null`; printed output is unchanged.
- The private `err.code ?? err.message` became `errorReason(error: unknown)`, exported for the entry's walk and git errors. A thrown non-Error still yields `"undefined"`, as before; W4 pins that.
- `readContext` takes the workspace root (it derives the repo root from it), so the provenance path stays workspace-relative.
- principle-backing-sources.md now names `tools/red-references/provenance.ts` for the tier and source checks, the module that holds them, rather than the entry file.

## Deferred Issues

- Comments in `tools/check-rgr-routing.mjs`, `tools/lib/routing-parse.mjs`, `variants/build-variants.mjs` and the refactor workspace's `tools/check-backing.mjs` still mention `check-red-references.mjs` and the old `.mjs` libraries. Those files are outside this plan; the plans that port them should update the comments.
- Mutation score for tools/lib/*.ts and tools/red-references/*.ts is unmeasured until the Workspace mutation CI run. Regex default groups (`= ""`) leave equivalent mutants; Phase 26 takes the score to 100.

## Known Stubs

None.

## Next Phase Readiness

Plans 03 and 05 can add their split checkers to `splitCheckers` and a shard row each, using `tools/lib/report.ts` for their rows.

## Self-Check: PASSED
