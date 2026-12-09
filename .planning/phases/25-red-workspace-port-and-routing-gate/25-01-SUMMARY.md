---
phase: 25-red-workspace-port-and-routing-gate
plan: 01
subsystem: testing
tags: [typescript, node-test, stryker, ci, erasable-syntax, copy-guards]

requires:
  - phase: 24-guards-before-the-port
    provides: copies.test.ts and guard-controls.test.ts drift guards, check-no-new-js grandfather list, evasion-suite verdict record
provides:
  - before-port captures of every red-workspace check (baseline/before/) and the capture.ts tool that writes and compares them
  - scaffold-phrases, section-body, check-evals and extract-samples as typed .ts in both workspaces, each with a node:test file beside it
  - red Stryker mutate scope as folder patterns, refactor mutate list naming the four ported files
  - Workspace mutation include-matrix with a red src rest shard that passes --mutate
  - tools/workspace-layout.test.ts with the empty splitCheckers list that plans 02, 03 and 05 extend
  - both tsconfig.tools.json widened to variants/*.ts and treatment/*.ts
affects: [25-02, 25-03, 25-04, 25-05, 25-06, 25-07, 26]

actuals:
  tokens: 45321
  tasks: 3
  commits: 4
plan_head_before: 65fd5d53db5db44eb104971e039822dffb604f1c
plan_head_after: c8e04fd94b2d5cf16308702986822037fa04442d

tech-stack:
  added: []
  patterns:
    - "Behaviour-equality capture: node capture.ts --check baseline/before after every port step"
    - "Typed check script parses JSON to unknown and checks each entry, failing with the file and entry named"
    - "Script tests copy the script from import.meta.dirname into a temp tree and spawn it with env: { ...process.env }"
    - "Workspace mutation shards: include rows { workspace, config, shard, mutate } with ${MUTATE:+--mutate \"$MUTATE\"}"

key-files:
  created:
    - .planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts
    - .planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.test.ts
    - .planning/phases/25-red-workspace-port-and-routing-gate/baseline/before/ (7 compared captures + record/ with 6)
    - .claude/skills/tddux-red-workspace/tools/lib/scaffold-phrases.test.ts (byte copy in refactor)
    - .claude/skills/tddux-red-workspace/tools/lib/section-body.test.ts (byte copy in refactor)
    - .claude/skills/tddux-red-workspace/check-evals.test.ts
    - .claude/skills/tddux-refactor-workspace/check-evals.test.ts
    - .claude/skills/tddux-red-workspace/extract-samples.test.ts
    - .claude/skills/tddux-refactor-workspace/extract-samples.test.ts
    - .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
  modified:
    - "renamed .mjs -> .ts in both workspaces: tools/lib/scaffold-phrases, tools/lib/section-body, check-evals, extract-samples"
    - .claude/skills/tddux-red-workspace/package.json
    - .claude/skills/tddux-refactor-workspace/package.json
    - .claude/skills/tddux-red-workspace/stryker.config.ts
    - .claude/skills/tddux-refactor-workspace/stryker.config.ts
    - .claude/skills/tddux-red-workspace/tsconfig.tools.json
    - .claude/skills/tddux-refactor-workspace/tsconfig.tools.json
    - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
    - tools/evals/copies.test.ts
    - tools/evals/guard-controls.test.ts
    - .github/workflows/evals-mutation.yml
    - .github/workflows/workspace-mutation.yml
    - .claude/skills/tddux-red-workspace/tools/check-red-references.mjs, check-rgr-routing.mjs, lib/routing-parse.mjs (import specifiers)
    - .claude/skills/tddux-refactor-workspace/tools/check-{backing,catalog,extra-patterns,functional,gof,kerievsky,hygiene}.mjs (import specifiers, comments)
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/RUN-GATE.md

key-decisions:
  - "capture.ts puts the workspace's node_modules/.bin first on the child PATH, so a global tsc of another version (7.0.2 on this machine) cannot change what extract-samples prints"
  - "sectionBody's second unchecked index (split(...)[0]) became search/slice instead of a fallback that can never run; measured identical to the old function on 1594 heading lookups"
  - "check-evals reads every eval file through one parseEvalEntries in the shared region; failure messages now name the file, success output is byte-identical"
  - "Workspace mutation red src row is shard rest with single-level patterns; subfolder rows are added with their files"

patterns-established:
  - "Capture before a port, compare after each step: node .planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts --check <dir>"
  - "Layout guard: every red source .ts has a .test.ts beside it; split checkers are listed in splitCheckers"

requirements-completed: [PORT-01, PORT-02, PORT-04]

coverage:
  - id: D1
    description: "Before-port captures of the seven compared outputs and the six-file record, committed before the first rename, reproduce byte for byte"
    requirement: PORT-04
    verification:
      - kind: other
        ref: "node .planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts --check .planning/phases/25-red-workspace-port-and-routing-gate/baseline/before"
        status: pass
      - kind: unit
        ref: ".planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.test.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "scaffold-phrases, section-body, check-evals and extract-samples are typed .ts in both workspaces with a test beside each; copies.test.ts compares .ts with .ts"
    requirement: PORT-01
    verification:
      - kind: unit
        ref: "npm.cmd --prefix .claude/skills/tddux-red-workspace run check"
        status: pass
      - kind: unit
        ref: "npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check"
        status: pass
      - kind: integration
        ref: "node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts tools/evals/port-cases.test.ts tools/evals/identity.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "Mutation scope names the ported files; Workspace mutation runs a red src rest shard with --mutate"
    requirement: PORT-02
    verification: []
    human_judgment: true
    rationale: "Stryker does not run locally on the shared machine; the Workspace mutation CI run after push reports the score (Phase 25 may close below 100)"
  - id: D4
    description: "tools/workspace-layout.test.ts guards test-beside, under-500-lines and no planning id in split-checker comments"
    requirement: PORT-04
    verification:
      - kind: unit
        ref: ".claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts"
        status: pass
    human_judgment: false

duration: 21 min
completed: 2026-12-09
status: complete
---

# Phase 25 Plan 01: Baseline capture and shared-file port Summary

**Committed before-port captures of the red checks with a capture/compare tool, then ported the four shared files
(scaffold-phrases, section-body, check-evals, extract-samples) to typed `.ts` with tests in both workspaces, moved
every reader in the same commit, sharded red mutation in CI and added the layout guard; the seven captured outputs
still match byte for byte.**

## Performance

- **Duration:** 21 min
- **Started:** 2026-12-09T20:49:34Z
- **Completed:** 2026-12-09T21:10:16Z
- **Tasks:** 3 of 3
- **Files changed:** 58 (1891 insertions, 291 deletions)

## Accomplishments

- `baseline/capture.ts` writes (`--write`) and compares (`--check`) the stdout, stderr and exit code of the routing
  gate, reference checker, evasion suite and its `--list`, selfcheck-routing, extract-samples and check-evals, plus a
  record of the four selftests, the grade-routing self-check and the workspace check's exit line. Committed in
  975b7f84, before the first rename (020216f5).
- Determinism control: `--check baseline/before` right after `--write` printed `capture: 7 same, 0 differ`, exit 0.
- Negative control: a scratch copy of `before/` with line 2 of `gate.txt` changed (`surfaces: 11` -> `12`) gave
  `DIFFERS gate at line 2: expected "  surfaces: 12 (8 router, 3 mode-gate)" got "  surfaces: 11 (8 router, 3 mode-gate)"`,
  `capture: 6 same, 1 differ`, exit 1. A bad argv gives the usage line and exit 2.
- `before/gate.txt` ends `SUMMARY: RGR-ROUTING GREEN -- 9 corpus cases ...` then `exit: 0`; `before/evasions.txt`
  holds `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained`.
- `scaffoldPatterns` (was the upper-snake export) is `readonly RegExp[]`, byte-equal in both workspaces; the red
  reference checker and six refactor checkers import it from `./lib/scaffold-phrases.ts`.
- `sectionBody` is typed `(text: string, heading: string): string | null` with no unchecked index.
- `check-evals.ts` keeps both shared regions byte-identical, parses every eval file to `unknown` and checks each
  entry; each workspace has a 4-leg test (real files pass, missing `should_trigger` names the file, a
  reciprocal/dual-write mismatch fails, a foreign email built from parts with `example.invalid` fails).
- `extract-samples.ts` keeps the default `fs` import, `result`, the shared region and the tail; each workspace has a
  6-leg test on a temp tree at workspace depth.
- Red `stryker.config.ts` `mutate` is the one-line folder pattern list; the refactor list names the four ported files.
- `workspace-mutation.yml` uses `include:` rows with a `shard`; the red `src` row is `shard: rest` with `--mutate`,
  job and artifact names carry the shard, timeout 90 minutes; the zero-mutant `jq` step, pinned SHAs and
  `persist-credentials: false` are kept.
- `tools/workspace-layout.test.ts`: a real-tree leg (walks the files, no git, so it runs in the Stryker sandbox) and
  seven fixture legs. Negative control on the real tree: an untracked `tools/zz-probe.ts` made the real-tree leg fail
  with `tools/zz-probe.ts: no zz-probe.test.ts beside it`; the probe was removed.
- `check-no-new-js: 0 new, 0 stale`; red tracked `.mjs` count 20 -> 16.

## Task Commits

1. **Task 1 (tracer): capture baseline** - `975b7f84` (test)
2. **Task 1 (tracer): port scaffold-phrases end to end** - `020216f5` (refactor)
3. **Task 2: port section-body and check-evals** - `0d6ca1f5` (refactor)
4. **Task 3: port extract-samples, tsconfig, mutation shards, layout guard** - `c8e04fd9` (refactor)

The tracer gate re-ran Task 1's automated verify set before Task 2 (all green, end-of-phase mode, no checkpoint).

## Verification run after each task

| Check | After T1 | After T2 | After T3 |
|---|---|---|---|
| `capture.ts --check baseline/before` | 7 same, 0 differ | 7 same, 0 differ | 7 same, 0 differ |
| red `npm.cmd run check` | exit 0 | exit 0 | exit 0 (92 node:test tests) |
| refactor `npm.cmd run check` | exit 0 | exit 0 | exit 0 |
| `node --test` copies + guard-controls + port-cases | 78 pass | 80 pass | 112 pass (identity.test.ts added) |
| `check-no-new-js` | 0 new, 0 stale | 0 new, 0 stale | 0 new, 0 stale |

Not run locally, by the shared-machine rules: the full `npm --prefix tools/evals run check` (heavy-lock work; left to
the Evals check CI run after the orchestrator pushes) and Stryker (left to the Workspace mutation and Evals mutation
CI runs).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] capture.ts sets the child PATH to the workspace's own tsc first**
- **Found during:** Task 1
- **Issue:** the global `tsc` on PATH is 7.0.2, the workspace pins 6.0.3; extract-samples spawns `tsc` through the
  shell, so `node capture.ts --check` run outside `npm run` would compile with whichever tsc the caller's PATH holds.
- **Fix:** each spawn gets `{ ...process.env }` with the workspace `node_modules/.bin` put first on the existing PATH
  key (found case-insensitively for Windows), as `npm run` does.
- **Files modified:** baseline/capture.ts
- **Commit:** 975b7f84

**2. [Rule 1 - Bug risk] sectionBody's second index read replaced without a dead fallback**
- **Found during:** Task 2
- **Issue:** besides `parts[1]`, `split(...)[0]` is also `string | undefined` under `noUncheckedIndexedAccess`; a
  `?? ''` fallback there can never run and would leave a surviving mutant.
- **Fix:** `after.search(/^##\s+/m)` then `slice`; a scratch comparison of the old `.mjs` and new `.ts` over every
  level-2 heading of the 195 plugin Markdown files plus edge texts gave 1594 cases, 0 differ.
- **Commit:** 0d6ca1f5

**3. [Rule 2 - Correctness] check-evals failure messages and stricter entry checks**
- **Found during:** Task 2
- **Change:** one `parseEvalEntries(value, label)` in the shared region reads trigger-eval, negatives and (red)
  reciprocal files. Behaviour changes, all on the failure path only (success output byte-identical, captured):
  trigger-eval shape messages now start with `trigger-eval.json` (the plan's "naming the file"); negatives.json entries
  are now shape-checked in both workspaces (a malformed entry fails with a named shape message instead of a dual-write
  mismatch; exit 1 either way); a red reciprocal entry without `should_trigger` now reports a non-boolean
  `should_trigger` instead of "must be should_trigger:false" (exit 1 either way).
- **Commit:** 0d6ca1f5

**4. [Rule 3 - Blocking] comments naming the old symbols and files**
- The red reference checker's comments named the upper-snake constant, which the plan's `rg 'SCAFFOLD[_]RES'` check
  forbids; they now name `scaffoldPatterns` and `lib/scaffold-phrases.ts`. Refactor checker comments naming
  `lib/section-body.mjs` now name the `.ts`. The refactor extract-samples tail comment used a word on Lars's banned
  list; reworded while the file was rewritten (comments are outside the copies compare).

**5. Test legs adjusted to each workspace's script**
- The refactor extract-samples has no duplicate-file-name check (it names modules by catalog prefix), so its third leg
  proves two catalogs with the same leaf give two modules; both workspaces also got an unterminated-fence leg.

**Total deviations:** 5 (1 blocking fix in the capture tool, 1 typing fix with an equivalence measurement, 1 set of
failure-path message changes, 2 scope-preserving adjustments). **Impact:** no change to any captured success output.

## Issues Encountered

- `rg` skips hidden folders by default, so the first search for old file names missed `.claude/`; repeated with
  `--hidden`.
- One acceptance probe used `git add -A --dry-run` and was denied by the permission rules; dropped it.

## Notes for the verifier and later plans

- `before/gate.txt` line 3 holds a Windows path (`.claude\skills\tddux-red-workspace\tools\rgr-cases.json`), so the
  captures compare on Windows; on Linux that line differs by its separators.
- `capture.ts` sits outside both workspaces' tsconfig includes; it was type-checked with the workspace's strict flags
  through a scratch tsconfig (ESM module setting), exit 0.
- Left naming the old `.mjs` files, outside this plan's file list: `e2e-rgr-routing/suite.json` `name_note` (read by
  selfcheck-routing), the root `.gitignore` comment (SRC-03, Phase 26), and `e2e-red-gilded-rose/RUN-GATE.md` (a frozen
  run record).
- `splitCheckers` is empty by design; plans 02, 03 and 05 add their split entry files and folders.
- PORT-01 and PORT-02 close in Phase 26; this plan delivers part of their red half and the shared files.

## Known Stubs

None.

## Next Phase Readiness

Ready for 25-02: the shared files, widened tsconfig, the `rest` mutation shard and the layout guard are in place, and
`capture.ts --check baseline/before` is the behaviour-equality check for every later port step.

## Self-Check: PASSED
