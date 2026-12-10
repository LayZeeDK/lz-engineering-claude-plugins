---
phase: 26-refactor-workspace-port
plan: 05
subsystem: refactor-workspace-e2e-runner
status: complete
tags: [refactor, typescript, e2e-runner, tests]
requires: [26-04]
provides:
  - "e2e-nx/run-e2e.ts: main and the dry-run printing; the runner split into args.ts, suite.ts, command.ts, transcript.ts, synthetic-base.ts, run-loop.ts and output.ts, each with a test beside it"
  - "red selfcheck-routing.ts imports variantBDir/variantCDir statically from e2e-nx/command.ts and runs the runner with CLAUDE_BIN at a missing temp path"
  - "no tracked .mjs/.js left under .claude/skills; the grandfathered JavaScript list holds only its header"
  - "refactor layout guard: 'e2e-nx' in splitCheckers (every non-test .ts there under 500 lines)"
affects: [26-06]
requirements-completed: [PORT-01, PORT-09]
tech-stack:
  added: []
  patterns:
    - "runOne and runLoop take the claude path as a parameter; tests pass a never-created file in their own temp folder, so a start attempt fails with ENOENT naming it"
    - "scratch git repositories under os.tmpdir() with a fixed identity and inherited GIT_DIR-style variables removed"
key-files:
  created:
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/args.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/args.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/suite.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/suite.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/command.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/command.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/transcript.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/transcript.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/synthetic-base.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/synthetic-base.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-loop.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-loop.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/output.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/output.test.ts
  modified:
    - .claude/skills/tddux-red-workspace/selfcheck-routing.ts
    - .claude/skills/tddux-red-workspace/tsconfig.tools.json
    - .claude/skills/tddux-refactor-workspace/tsconfig.tools.json
    - .claude/skills/tddux-refactor-workspace/package.json
    - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
    - .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/README.md
  deleted:
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.mjs
    - .claude/skills/tddux-refactor-workspace/e2e-nx/selfcheck-code-review.mjs
decisions:
  - "buildSyntheticBase returns the root sha and no longer writes it onto the prompt entry; callers pass { ...p, root_sha: syn.root }"
  - "resolveClaude takes env and platform parameters with process.env and process.platform as defaults, so its PATH and shim search is tested without touching the real PATH"
  - "loops in the moved code became array methods where the output stays the same; the dry-run captures prove it (40 same, 0 differ after every commit)"
metrics:
  duration: "~25 min"
  completed: 2026-12-10
  tasks: 3
  files: 38
actuals:
  tokens: 62300
  tasks: 3
  commits: 6
plan_head_before: 630720d1b187e2529eb809ec00d971090b625487
plan_head_after: 2201312b510e7507aedb5679ebc4b65f21feb2ef
---

# Phase 26 Plan 05: e2e runner port Summary

The e2e runner is TypeScript now: `run-e2e.mjs` became `run-e2e.ts` (135 lines: `main` and the dry-run printing)
over seven modules (args, suite, command, transcript, synthetic-base, run-loop, output), each under 500 lines with a
test beside it. The old code-review self-check, which wrote into local clones outside the repository, is gone; its
three checks live in the runner's tests on scratch repositories. Every dry-run capture stayed byte-identical.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 (tracer) | Port run-e2e to TypeScript; red selfcheck-routing on a missing CLAUDE_BIN | fc1aae5e | run-e2e.ts, run-e2e.test.ts, selfcheck-routing.ts, both tsconfig.tools.json, package.json, grandfathered-js.txt, live docs |
| 2 | suite.ts + args.ts | 82f2fe81 | suite.ts, suite.test.ts, args.ts, args.test.ts |
| 2 | command.ts | 06ab03cb | command.ts, command.test.ts, selfcheck-routing.ts |
| 2 | transcript.ts + synthetic-base.ts | bfd29277 | transcript.ts, synthetic-base.ts and their tests |
| 2 | run-loop.ts + output.ts; 'e2e-nx' in splitCheckers | a1741e95 | run-loop.ts, output.ts and their tests, workspace-layout.test.ts |
| 3 | Code-review self-check into tests; remove the .mjs | 2201312b | command/synthetic-base/transcript tests, README.md, grandfathered-js.txt |

## What changed

- Line counts of the non-test `.ts` in `e2e-nx/`: args 154, command 266, output 112, run-e2e 135, run-loop 311,
  suite 177, synthetic-base 127, transcript 271.
- `run-loop.test.ts` passes a never-created file as the claude argument: a done run is skipped and prints only the
  `already done` line; a run that is not done prints `spawn error -- ` with the sentinel path and `ENOENT`; apply mode
  refuses a protected branch, a branch ahead of the apply base and a missing apply base, and records a pristine tree.
- `output.test.ts`: `comb`, Pass@k and Pass^k on known values, the full `--report` output on a fixture `results/`
  tree, and the `no results/ dir yet` line.
- `transcript.test.ts`: a fixture stream with init, Skill, Read and a result event with usage and modelUsage; no
  result event; non-object lines; descriptor fallbacks; `matchesSkillName` boundaries (`tddux-redux`,
  `tddux-red-extra`); a transcript file whose final result event supplies tokens, cost and tool counts.
- `synthetic-base.test.ts`: the review branch holds exactly the target file; nx-like nested target and kata-like
  `TypeScript/` subfolder suites each give a three-dot diff of exactly the target path, the arm cwd inside the
  worktree, and a clean repository after teardown; a dry run builds only the root commit.
- `command.test.ts`: code_review sends `/mattpocock-skills:code-review <root sha>`, loads the mattpocock tree and
  blocks only the edit tools; invoke_skill also blocks Bash and loads `plugins/tddux`.
- The refactor check chain lists all nine e2e-nx tests; `e2e-nx/README.md` has an Offline checks section naming the
  tests that hold the checks.

## Verification

- `capture: 40 same, 0 differ` after every commit.
- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0, 338 pass (after Task 3; 334 after
  Task 2). Then `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, 636 pass. Run one after the
  other.
- `ls .../e2e-nx/*.ts | rg -v 'test\.ts$' | wc -l` prints 8; `rg -c 'spawn error' .../run-loop.test.ts` prints 3.
- `git ls-files .claude/skills | rg -c '\.(mjs|js)$'` exits 1. `rg --hidden -l 'selfcheck-code-review' -g
  '!.planning/**' -g '!.git/**' -g '!**/*RESULTS*.md' .` exits 1. `check-no-new-js: 0 new, 0 stale`;
  `check-no-new-js.test.ts` 18 pass.
- No file under `plugins/` changed (`git diff --name-only 630720d1..HEAD -- plugins` is empty).
- No `claude` session ran: every runner invocation used `--dry-run` or a CLAUDE_BIN / claude argument at a missing
  path. Stryker and the full tools/evals check were not run (shared machine).
- The allowlist scan of every staged diff printed nothing.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Apply mode without an apply base fails with a named error**
- **Found during:** Task 2 (run-loop)
- **Issue:** With no `applyBase` in suite.json and no `E2E_APPLY_BASE`, the old runner passed `undefined` to
  `git reset --hard` and died with a TypeError from the spawn call.
- **Fix:** `resetForApply` throws `apply mode needs an apply base: set applyBase in suite.json or E2E_APPLY_BASE`
  before any reset. Tested in `run-loop.test.ts`.
- **Commit:** a1741e95

**2. [Rule 1 - Bug] Transcript lines that are not JSON objects are skipped**
- **Found during:** Task 2 (transcript)
- **Issue:** A stream line of `null` parsed and then crashed on property access.
- **Fix:** `extractResult` skips any line that is not a JSON object. Tested.
- **Commit:** bfd29277

**3. [Plan wording] The run-loop "no result file written" leg asserts the failure record instead**
- **Found during:** Task 2 (run-loop test)
- **Issue:** The plan asks that a not-done run with the sentinel path writes no result file. `runOne` always writes
  its run record after a failed start, as the old runner did: `answer.md` with `(no result text captured)`,
  `meta.json` with `exit_code: null`, an empty transcript and `spawn-error.log`. Changing that would change runner
  behaviour the port must keep.
- **Fix:** The test asserts that exact failure record and that no `diff.patch` is written, so a mutant that writes a
  real result or skips the record still fails.
- **Commit:** a1741e95

**4. [Rule 3 - Blocking] 8.3 short temp path on Windows**
- **Found during:** Task 2 (synthetic-base test)
- **Issue:** `os.tmpdir()` returns a short `LARSGY~1` path; git reports the long path, so `git rev-parse HEAD:<rel>`
  computed a path outside the repository.
- **Fix:** The tests resolve their scratch folders with `realpathSync.native`.
- **Commit:** bfd29277

**5. [Testability] resolveClaude takes env and platform parameters; buildSyntheticBase does not write to the prompt entry**
- Defaults are unchanged; the dry-run captures are byte-identical.

## Known Stubs

None.

## Threat Flags

None new. T-26-13: every leg that can reach a spawn uses a missing claude path in its own temp folder; the dry-run legs
fail on `spawn error` or `ENOENT`. T-26-14: synthetic-base and run-loop tests build their own repositories under
`os.tmpdir()` and remove them. `command.test.ts` reads the `MATTPOCOCK_DIR` value only to compare the expected path
string; no test opens that folder or a suite's real repository.

## Self-Check: PASSED

- FOUND: the eight non-test `.ts` files and their eight tests under `.claude/skills/tddux-refactor-workspace/e2e-nx/`
- FOUND commits: fc1aae5e, 82f2fe81, 06ab03cb, bfd29277, a1741e95, 2201312b (all ancestors of HEAD)
- GONE: e2e-nx/run-e2e.mjs, e2e-nx/selfcheck-code-review.mjs
