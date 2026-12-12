---
phase: 26-refactor-workspace-port
plan: 06
subsystem: refactor-workspace-e2e-runner
status: complete
tags: [refactor, typescript, e2e-runner, mutation-ci, tests]
requires: [26-05]
provides:
  - "e2e-nx/arms.ts: the arm table (plugin tree, prompt kind, Bash permission) as `as const satisfies Record<string, ArmSpec>`, the groups both/all/d12/placement, the plugin-tree folders, the code-review command, isArm/isGroup (Object.hasOwn) and expandArms"
  - "parseArgs returns Args or { error }; usageLine() lists the flags, every arm and every group in table order"
  - "run-e2e main returns an exit code: every argument error prints the message and the usage line to stderr and exits 2 before any spawn"
  - "workspace-mutation.yml refactor src row `e2e` over e2e-nx/*.ts; the layout guard expects rest, catalog, links, e2e"
affects: [26-07]
requirements-completed: [PORT-03, PORT-01, PORT-02]
tech-stack:
  added: []
  patterns:
    - "an `as const satisfies Record<string, Spec>` table read by both the parser (own keys only) and the builder (row fields), with an exhaustive switch on a row's kind"
    - "spawned argument-error legs with no --dry-run and CLAUDE_BIN at a never-created path, asserting the exact exit code, stdout and stderr"
key-files:
  created:
    - .claude/skills/tddux-refactor-workspace/e2e-nx/arms.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/arms.test.ts
  modified:
    - .claude/skills/tddux-refactor-workspace/e2e-nx/args.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/args.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/command.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/command.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-loop.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/README.md
    - .claude/skills/tddux-refactor-workspace/package.json
    - .claude/skills/tddux-red-workspace/selfcheck-routing.ts
    - .github/workflows/workspace-mutation.yml
    - .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-no-new-js.test.ts
decisions:
  - "expandArms moved from args.ts to arms.ts beside the groups it reads; armTokens is gone (Object.keys of the table and the groups replace it)"
  - "the unknown-arm message is now `unknown arm: <value>` (the usage line printed under it lists the valid tokens); the other parse messages are unchanged"
  - "the --synthetic-base requirement is read from the table: any token whose arms include a codeReview prompt needs it"
  - "main returns its exit code and the isMain block sets process.exitCode, so no test that calls main in-process changes the test runner's exit code"
metrics:
  duration: "~20 min"
  completed: 2026-12-10
  tasks: 2
  files: 15
actuals:
  tokens: 21000
  tasks: 2
  commits: 2
plan_head_before: d8c50217c45ef1660cccff5245fa412293862543
plan_head_after: 17cd0c6a33e91433259e3cd06ba57b7901d5fb7c
---

# Phase 26 Plan 06: e2e arm table and argument errors Summary

Each eval arm is now one row of `e2e-nx/arms.ts` (plugin tree, prompt kind, whether Bash stays allowed). The parser
accepts only own keys of that table and its groups, `buildCmd` and `composePrompt` read the arm's row, and every
argument error exits 2 with the usage line before any session starts. The runner has its own `e2e` mutation row, and
a test proves the empty grandfather list stops a new `.mjs` file. Every dry-run capture stayed byte-identical.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 (tracer) | Read every arm from one table; exit 2 on argument errors | a6f006f3 | arms.ts, arms.test.ts, args.ts/.test, command.ts/.test, run-e2e.ts/.test, run-loop.ts, README.md, package.json, red selfcheck-routing.ts |
| 2 | `e2e` mutation row; empty grandfather list test | 17cd0c6a | workspace-mutation.yml, workspace-layout.test.ts, check-no-new-js.test.ts |

## What changed

- `arms.ts` (106 lines): nine arms in table order with_skill, no_skill, invoke_skill, invoke_treatment,
  invoke_forcing, code_review, variant_a, variant_b, variant_c; groups both, all, d12, placement. `isArm` and
  `isGroup` use `Object.hasOwn`, so `toString` or `hasOwnProperty` is not an arm (tested).
- `command.ts`: `composePrompt` switches on `arms[arm].prompt` (`codeReview`, `invoke`, `natural`, and a
  `kind satisfies never` default); `buildCmd` takes the `--disallowedTools` choice from `bashAllowed` and the mode,
  and `--plugin-dir` from the row. `rg -n "arm === '" e2e-nx` prints nothing.
- `run-e2e.ts`: apply mode without `--cwd`, no prompt matched and no code prompt in apply mode now go through the same
  `usageError` path as the parse errors.
- Acceptance run, with `CLAUDE_BIN` at a never-created path in the session scratchpad:

  ```
  $ node .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.ts --arm bogus
  unknown arm: bogus
  usage: node run-e2e.ts [--suite <dir>] [--mode recommend|apply] [--arm with_skill|no_skill|invoke_skill|invoke_treatment|invoke_forcing|code_review|variant_a|variant_b|variant_c|both|all|d12|placement] [--prompt <id>]... [--run <n>]... [--runs <n>] [--cwd <dir>] [--synthetic-base] [--force] [--dry-run] [--report]
  exit 2
  ```

- Tests: `arms.test.ts` (7 tests) checks the folders, every row, that only no_skill has a null tree, the groups and
  their membership, `expandArms`, own-key acceptance and that `buildCmd` ends with exactly the row's
  `--plugin-dir <tree>` in both modes. `args.test.ts` checks every error message as `{ error }` and a full valid
  `Args` for every arm and group. `run-e2e.test.ts` spawns the runner without `--dry-run` for seven argument errors
  (unknown arm, unknown flag, bad `--mode`, code_review without `--synthetic-base`, `--run 0`, apply without
  `--cwd`, no prompt matched) plus apply mode with no code prompt; each asserts exit 2, the exact stdout and
  `stderr === <message>\n<usage line>\n`, no `spawn error`, no `ENOENT` and no `results/` folder.
- `check-no-new-js.test.ts`: the checked-in list (read through the repository path) has its `# ` comment line and
  no entry; a scratch repository with that list and a new `.mjs` exits 1 naming the file, and one without it prints
  `check-no-new-js: 0 new, 0 stale`.

## Verification

- `capture: 40 same, 0 differ` after Task 1 and again after Task 2.
- `node --test` over arms, args, command and run-e2e tests: 31 pass, 0 fail.
- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0, 330 pass after Task 1, 332 pass after
  Task 2. Then `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, 636 pass. Run one after the
  other.
- Task 2: workspace-layout and check-no-new-js tests 33 pass; `node --test tools/evals/copies.test.ts` 39 pass; red
  `workspace-layout.test.ts` 13 pass.
- `git ls-files .claude/skills | rg -c '\.(mjs|js)$'` exits 1; `rg -c 'shard: e2e' workspace-mutation.yml` prints
  1; `rg -v '^#' grandfathered-js.txt | rg -c .` exits 1; `check-no-new-js.ts` prints `check-no-new-js: 0 new, 0
  stale`; `rg -c '&&node' package.json` exits 1.
- No file under `plugins/` changed. No `claude` session ran; Stryker and the full tools/evals check were not run.
  The allowlist scan of both staged diffs printed nothing.

## Deviations from Plan

**1. [Scope] run-loop.ts and e2e-nx/README.md changed though the plan does not list them**
- `run-loop.ts` imported the `Arm` type from args.ts; the type now lives in arms.ts, so the import moved (one line).
- The README's Offline checks section now names `arms.test.ts` and the argument-error legs of `run-e2e.test.ts`
  (docs follow the change).
- **Commit:** a6f006f3

**2. [Test move] The plugin-tree folder test moved from command.test.ts to arms.test.ts with the constants**
- `armTokens` and its test are gone; `args.test.ts` lists the arm and group names itself, and `arms.test.ts` pins the
  table. The refactor check went from 338 to 330 tests after Task 1 because several per-case tests became one
  table-driven test each; no assertion was dropped.

**Total deviations:** 2 (scope and test layout). **Impact:** none on behaviour; dry-run output byte-identical.

## Known Stubs

None.

## Threat Flags

None new. T-26-12: the parser accepts only own table keys, and `arms.test.ts` checks every arm's tree. T-26-54: each
argument-error leg sets `CLAUDE_BIN` to a missing path in its own temp folder, passes no `--dry-run`, and fails on
`spawn error` or `ENOENT`. T-26-55: the checked-in list has no entry and a new `.mjs` fails with it.

## Self-Check: PASSED

- FOUND: e2e-nx/arms.ts, e2e-nx/arms.test.ts
- FOUND commits: a6f006f3, 17cd0c6a (ancestors of HEAD)
