---
phase: 25-red-workspace-port-and-routing-gate
plan: 04
subsystem: tddux-red-workspace tooling (routing evasion suite)
tags: [typescript-port, evasion-suite, node-test, stryker-shards]
status: complete
requires:
  - 25-03 (tools/check-rgr-routing.ts gate the suite spawns)
  - 25-01 (baseline/capture.ts compare)
provides:
  - tools/check-rgr-routing.evasions.ts exporting evasions, stayGreen, verdicts, shapeProblems, parseEvasions, refusal, listLines, spawnGate, runEvasions
  - tools/check-rgr-routing.evasions.test.ts (36 tests, fake gate runners plus one real spawn)
  - Stryker CI shard `evasions`
affects:
  - tools/evals/guard-controls.test.ts (drives the .ts suite)
  - plans 25-06 and 25-07 (add rules and entries to this suite)
tech-stack:
  added: []
  patterns:
    - command line behind isMain; logic in exported functions with an injected gate runner and print functions
    - loose runtime types on the entry table (verdict string, optional expect/ceiling) so the shape check still guards an edited copy that runs without a type check
key-files:
  created:
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts
  modified:
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts (renamed from .mjs with git mv)
    - .claude/skills/tddux-red-workspace/package.json
    - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
    - tools/evals/guard-controls.test.ts
    - .github/workflows/workspace-mutation.yml
requirements-completed: [PORT-01, PORT-02]
decisions:
  - runEvasions takes a printError function beside print, so the stderr FATAL line stays on stderr
  - refusal() holds the --only and shape checks; the entry calls it before --list and runEvasions calls it again, so no mode skips rule 7
  - parseEvasions narrows each entry to a caught or open/ceiling variant, so the runner reads expect and ceiling without a non-null assertion
metrics:
  started: 2026-12-09T22:08:02Z
  completed: 2026-12-09T22:14:58Z
  duration: 7 min
actuals:
  tokens: 16000
  tasks: 2
  commits: 2
commits: 2
plan_head_before: b06b1b1f5ae2a1a4e94ada82501b4d3640205e50
plan_head_after: 854ec4d61f588122ddb5e523de6adcd8456a87fe
coverage:
  - deliverable: evasion suite ported to TypeScript with unchanged output
    human_judgment: false
    verification:
      - kind: command
        ref: node .planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts --check .planning/phases/25-red-workspace-port-and-routing-gate/baseline/before
        status: pass
      - kind: command
        ref: npm.cmd --prefix .claude/skills/tddux-red-workspace run check
        status: pass
  - deliverable: guard-controls C1-C4 and WR-02 drive the .ts suite
    human_judgment: false
    verification:
      - kind: test
        ref: tools/evals/guard-controls.test.ts
        status: pass
  - deliverable: rule legs with fake gate runners and one real spawn
    human_judgment: false
    verification:
      - kind: test
        ref: .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts
        status: pass
  - deliverable: evasions mutation shard in CI
    human_judgment: true
    rationale: the workflow row is checked by rg only; Stryker was not run locally (shared machine), so the shard first runs in the Workspace mutation CI workflow
---

# Phase 25 Plan 04: Routing evasion suite port Summary

The routing evasion suite is now `tools/check-rgr-routing.evasions.ts`: the same 33-entry table (text, field order and
double quotes kept, so the guard-controls anchors still match) behind exported functions with an injected gate runner,
a node:test file that covers every rule with fake runners, and its own Stryker CI shard. Its output is byte-identical to
the `.mjs` suite.

## Tasks

| Task | Commit | What |
|------|--------|------|
| 1 | fd26edf7 | `git mv` to `.ts`; exported `shapeProblems`, `parseEvasions`, `refusal`, `listLines`, `spawnGate`, `runEvasions`; isMain entry; check chain, `check:evasions`, guard-controls path and grandfather list name the `.ts` file; shape, parse and list legs |
| 2 | 854ec4d6 | `runEvasions` legs with fake gate runners for rules 1, 2, 3, 5, 7, 8, 9, the final-gate ERROR line and `--only`; one real `--only E1` spawn; `evasions` shard and the rest-row exclusion |

## Verification (measured)

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, node:test 507 pass / 0 fail, every gate
  summary GREEN, including `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained`.
- `baseline/capture.ts --check baseline/before`: `capture: 7 same, 0 differ` after each task (`evasions` and
  `evasions-list` same).
- `tsc -p tsconfig.tools.json`: exit 0.
- `node --test tools/evals/guard-controls.test.ts tools/evals/copies.test.ts tools/evals/port-cases.test.ts`: 84 pass,
  0 fail (C1-C4 and WR-02 run against the `.ts` suite).
- `node --test tools/check-rgr-routing.evasions.test.ts`: 36 pass, 0 fail.
- Acceptance: the `.mjs` suite is gone (`rg --files` exits 1); `export function shapeProblems` once; `--list` ends with
  `33 entries -- 22 caught, 8 open, 3 ceiling.` and exits 0; `check-no-new-js: 0 new, 0 stale`; no reader names the
  `.mjs` file (`rg -c` exits 1); `shard: evasions` once; `!tools/check-rgr-routing.evasions.ts` once; 6 lines in the
  test carry `[BAD TEST]`, `[VERDICT ]`, `[EVADED  ]` or `[FALSE + ]`; 4 tracked `.mjs` files left in the red
  workspace.
- Not run here (shared-machine rules): Stryker for the `evasions` shard and the full `npm --prefix tools/evals run
  check`. Both are left to the Workspace mutation and Evals check CI runs.

## Mutation expectation

Most string mutants in the entry table will survive: only E1 runs for real in the tests, and the other 32 entries'
`what`, `claim`, `find`, `repl` and `ceiling` strings are read only by the real suite run in the red `check` chain,
which Stryker's node:test runner does not execute. The phase may close below 100 (D-06); mutation 100 for this
workspace is Phase 26 work.

## Deviations from Plan

1. **[Rule 2] `runEvasions` takes a `printError` function.** The plan lists one `print` function; the FATAL line for a
   red baseline goes to stderr today, so a second function keeps it there. Files: check-rgr-routing.evasions.ts.
   Commit fd26edf7.
2. **[Rule 1] The `--only` and shape checks live in `refusal()`.** The plan has `runEvasions` own the run and a
   separate `--list` mode; `--list` must still stop on an unknown `--only` or a malformed entry, in that order. The
   entry calls `refusal()` before choosing `--list` or a run, and `runEvasions` calls it again so a caller cannot
   skip rule 7. Commit fd26edf7.
3. **The temp copy is made only for a run.** The `.mjs` suite copied the plugin tree at import time even for `--list`
   and refusals; the `.ts` entry copies it only when it is about to run entries. Printed output and exit codes are
   unchanged (capture compare same).
4. **The `#!/usr/bin/env node` line is dropped.** No other `.ts` command line in the workspace carries one; every
   reader runs `node <file>`.

**Total deviations:** 2 auto-fixed (1 Rule 1, 1 Rule 2), 2 noted. **Impact:** no printed or exit-code change.

## Known Stubs

None.

## Threat Flags

None. T-25-13 is covered by the rule 2 legs (restore after a run, after a throwing runner, and a RESTORE failure for a
file that does not read back); T-25-14 by the shape legs and guard-controls C4.

## Self-Check: PASSED

- FOUND: tools/check-rgr-routing.evasions.ts, tools/check-rgr-routing.evasions.test.ts.
- FOUND commits: fd26edf7, 854ec4d6 (both ancestors of HEAD).
- MISSING: none.
