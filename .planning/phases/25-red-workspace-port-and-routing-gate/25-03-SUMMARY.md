---
phase: 25-red-workspace-port-and-routing-gate
plan: 03
subsystem: tddux-red-workspace tooling (routing gate)
tags: [typescript-port, routing-gate, node-test, stryker-shards]
status: complete
requires:
  - 25-01 (shared reporter tools/lib/report.ts, baseline capture)
  - 25-02 (red-references split, workspace-layout guard)
provides:
  - tools/lib/routing/*.ts typed routing parser (six modules, six test files)
  - tools/check-rgr-routing.ts thin entry over tools/routing-gate/*.ts (eleven rule families, eleven test files)
  - Stryker CI shards `routing` and `gate`
affects:
  - check-variants.ts (static import of keysOnTestState)
  - check-rgr-routing.evasions.mjs (runs the .ts gate)
tech-stack:
  added: []
  patterns:
    - rule family = function(GateContext) -> ReportLine[], joined in fixed order by the entry
    - in-memory fixtures via buildContext({...ctx, texts: new Map(ctx.texts).set(rel, edited)})
key-files:
  created:
    - .claude/skills/tddux-red-workspace/tools/lib/routing/{surfaces,vocabulary,destinations,regions,case-routing,branches}.ts (+ .test.ts)
    - .claude/skills/tddux-red-workspace/tools/routing-gate/{context,floors,exhaustive,mode-gates,claims,single-axis,citations,intro,contradictions,tie-break,descriptions}.ts (+ .test.ts)
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.test.ts
  modified:
    - .claude/skills/tddux-red-workspace/package.json
    - .claude/skills/tddux-red-workspace/tools/check-variants.ts
    - .claude/skills/tddux-red-workspace/tools/check-variants.test.ts
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs
    - .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-red-workspace/tools/rgr-cases.json
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json
    - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
    - .github/workflows/workspace-mutation.yml
  deleted:
    - .claude/skills/tddux-red-workspace/tools/routing-parse.mjs
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.mjs
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.selftest.mjs
requirements-completed: [PORT-01, PORT-02, PORT-04, GATE-02]
decisions:
  - flatten has one definition (lib/routing/regions.ts); routing-gate/context.ts re-exports it
  - the corpus parse is lenient so a malformed case still reaches the corpus-floor FAIL row instead of exit 2
  - corpusFloorOk also requires exactly three step-1 surfaces, matching the printed floor row
metrics:
  started: 2026-12-09T21:41:46Z
  completed: 2026-12-09T22:04:19Z
actuals:
  tokens: 69400
  tasks: 2
  commits: 2
commits: 2
plan_head_before: b403dd2ede7bd074aaf7fc1470f56bf9d25c0c8a
plan_head_after: 05b9863f7125b96c526ef76c5a3c64621eaae7c4
---

# Phase 25 Plan 03: Routing parser and routing gate split Summary

The red workspace's routing parser (`routing-parse.mjs`) and RGR routing gate (`check-rgr-routing.mjs`) are now
erasable TypeScript: six typed parser modules under `tools/lib/routing/` and a 74-line entry over eleven rule-family
modules under `tools/routing-gate/`. Each module has a node:test file beside it, and the gate's output is
byte-identical to the `.mjs` gate.

## Tasks

| Task | Commit | What |
|------|--------|------|
| 1 | a3183537 | `routing-parse.mjs` split into `tools/lib/routing/{surfaces,vocabulary,destinations,regions,case-routing,branches}.ts`, 127 tests; `check-variants.ts` imports `keysOnTestState` statically; `routing` mutation shard |
| 2 | 05b9863f | `check-rgr-routing.mjs` -> thin `check-rgr-routing.ts` + `tools/routing-gate/*.ts`; one test file per family plus an entry test; selftest deleted, its mutation-8/9 legs moved into `floors.test.ts` / `intro.test.ts`; `gate` mutation shard |

## Line counts (all under the 500-line split-checker limit)

| File | Lines | Test lines |
|------|------:|-----------:|
| tools/check-rgr-routing.ts | 74 | (entry test) |
| lib/routing/surfaces.ts | 132 | 63 |
| lib/routing/vocabulary.ts | 90 | 183 |
| lib/routing/destinations.ts | 110 | 97 |
| lib/routing/regions.ts | 121 | 177 |
| lib/routing/case-routing.ts | 117 | 148 |
| lib/routing/branches.ts | 89 | 273 |
| routing-gate/context.ts | 133 | 135 |
| routing-gate/floors.ts | 99 | 144 |
| routing-gate/exhaustive.ts | 86 | 152 |
| routing-gate/mode-gates.ts | 69 | 94 |
| routing-gate/claims.ts | 45 | 73 |
| routing-gate/single-axis.ts | 78 | 94 |
| routing-gate/citations.ts | 141 | 164 |
| routing-gate/intro.ts | 69 | 139 |
| routing-gate/contradictions.ts | 75 | 102 |
| routing-gate/tie-break.ts | 37 | 53 |
| routing-gate/descriptions.ts | 71 | 48 |

## Verification (measured)

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, node:test 471 pass / 0 fail, every gate
  summary GREEN (RGR-ROUTING GREEN, EVASIONS GREEN 22 caught / 8 open / 3 ceiling, variants, routing selfcheck,
  RED-REFS, RED-SAMPLES).
- `baseline/capture.ts --check baseline/before`: `capture: 7 same, 0 differ` after each task. The gate, the evasion
  suite and the other five recorded runs print the same bytes as before the port.
- `tsc -p tsconfig.tools.json`: exit 0.
- `node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts tools/evals/port-cases.test.ts`: 84 pass,
  0 fail.
- `check-no-new-js.ts`: 0 new, 0 stale.
- Task 2 acceptance criteria: the stale-name `rg` exits 1; 22 tracked `.ts` files in `routing-gate/`;
  `from './floors.ts'` once in `floors.test.ts`; no restated `corpusFloorOk` / `scanFloorOk` / `hopsOrderedOk`;
  `shard: gate` once; 5 tracked `.mjs` files left in the red workspace.
- Not run here (shared-machine rules): Stryker for the `routing` and `gate` shards and the full
  `npm --prefix tools/evals run check`. Both are left to the Workspace mutation and Evals check CI runs.

## Deviations from Plan

1. **[Rule 3] The parser rename does not show as a rename in history.** `git mv routing-parse.mjs
   lib/routing/destinations.ts` was done, but the rewrite moved most of the content into five sibling modules, so
   git records D + A and `git log --follow` does not cross it. Commit a3183537 names the source file.
2. **[Rule 1] `flatten` has one definition.** The plan has `context.ts` export `flatten`. It re-exports the
   `regions.ts` function instead of defining a second copy, so `intro.test.ts` imports it from `./context.ts` as
   planned.
3. **[Rule 2] Lenient corpus parse.** `parseCorpus(unknown)` maps a malformed field to a value the corpus floor
   rejects (`String(id)`, no tokens) rather than throwing, so a corrupt case still gives the corpus-floor FAIL row
   and exit 1, as the `.mjs` gate did. One behaviour change: non-string entries in `matchTokens` are dropped, which
   changes only the FAIL detail for a corrupt corpus.
4. **[Rule 1] `corpusFloorOk` also checks the step-1 count.** The ported predicate requires exactly three step-1
   surfaces, the same condition the printed floor row already enforced, so the predicate and the row cannot
   disagree.
5. **[Rule 1] `scanFloorOk(surfaces, parse)` takes the parser as a parameter.** The scan-floor row calls it per
   surface with the already-parsed result, and the mutation-8 legs call it with a fixture parser.
6. **The export-roster leg of the old selftest is not ported.** It asserted the `.mjs` module's export list, and
   the typed imports in every test file now fail the type check and the test run when an export goes missing.
7. **`e2e-rgr-routing/targets.json` changes only in Task 2,** where the gate is renamed; Task 1 had no gate
   reference to update there.

## Known Stubs

None.

## Threat Flags

None. The port adds no network, auth or file-write surface; the gate still reads only the corpus and the shipped
skill files under the repository root (or `RGR_ROUTING_ROOT`).

## Self-Check: PASSED

- FOUND: tools/check-rgr-routing.ts, tools/check-rgr-routing.test.ts, 11 routing-gate modules + 11 tests,
  6 lib/routing modules + 6 tests.
- FOUND commits: a3183537, 05b9863f (both ancestors of HEAD).
- MISSING: none.
