---
phase: 26-refactor-workspace-port
plan: 17
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, refactor-e2e, node-test, d-23]
requires: [26-16]
provides:
  - "refactor `e2e` Workspace mutation row at score 100 (run 48648512660 on 69b500a1)"
affects: [26-18]
requirements-completed: [PORT-02, PORT-03]
tech-stack:
  added: []
  patterns:
    - "what a spawned process receives is a plain function the tests call: spawnOptions (session), gitSpawnOptions (git) and endSession, which takes the run function so the taskkill call is recorded by a fake, never made"
    - "gitOk owns the must-succeed rule and its error text; callers trim only where the output is used as a value"
    - "a session's edits are simulated by the console.log mock writing files when the runner prints the spawn error line, so the apply diff capture runs on a real change without a session"
    - "run-e2e legs run under a CLAUDE_BIN that is never created and a PATH holding only an empty temp folder (git's own folder for the one leg that needs git), so not even a mutant that ignores CLAUDE_BIN can find a claude binary"
    - "report legs list their folders in the reverse of the report's order (libuv sorts readdir by byte order on Linux), and each sort-key field gets a pair whose order flips when that field is dropped"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-17-SUMMARY.md
  modified:
    - .claude/skills/tddux-refactor-workspace/e2e-nx/args.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/command.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/command.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/output.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/output.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-loop.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-loop.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/suite.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/synthetic-base.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/synthetic-base.test.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/transcript.ts
    - .claude/skills/tddux-refactor-workspace/e2e-nx/transcript.test.ts
decisions:
  - "spawn options, the timeout kill and the raw-output writes moved out of runOne into exported functions: no test may start a session, so these branches are reachable only with fake spawn results"
  - "the timeout kill lives inside endSession rather than its own function, so removing the call in runOne is not an equivalent mutant"
  - "git's mustSucceed option became gitOk(cwd, args, env): one place for the status check and its message instead of nine `{ mustSucceed: true }` objects and `stdout || ''` fallbacks"
  - "equivalent mutants were removed by simplifying the code; two disable comments remain (args some/every, the report's elapsed_ms fallback)"
metrics:
  duration: "~2h"
  started: 2026-12-10T20:25:00Z
  completed: 2026-12-10T22:30:00Z
  tasks: 3
  files: 13
actuals:
  tokens: 18600
  tasks: 3
  commits: 2
plan_head_before: e3e1af34680e0b5d7a59138317a9299a2a55b26f
plan_head_after: 69b500a16763f205fdd799fa5638f61b5b1bb8f5
coverage:
  - deliverable: "the refactor e2e row concludes success at 100 on the plan's last pushed commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48648512660 jobs: tddux-refactor-workspace src e2e -> success; report: Killed 1089, Timeout 9, Ignored 3, CompileError 381, no Survived or NoCoverage", status: pass }
  - deliverable: "no test-code survivor in a refactor test file this plan touched"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48648512660: tddux-refactor-workspace test-code all -> success", status: pass }
  - deliverable: "rows earlier plans closed and the other workflows still succeed"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48648512660 job table (see CI rounds); Evals check 48648512622 and 48648523497, Names check 48648512644 and 48648523430 -> success", status: pass }
  - deliverable: "printed outputs unchanged, no session started"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ; red and refactor workspace checks exit 0 (refactor 425 tests)", status: pass }
---

# Phase 26 Plan 17: refactor e2e row to mutation score 100 Summary

The refactor `e2e` row went from 255 survivors (184 Survived, 71 NoCoverage; 937 killed, score 78.77) to 100.00 in
one CI round: run 48648512660 on 69b500a1 killed 1089 mutants with 9 timeouts, 3 ignored by reasoned disable
comments and no survivor. No test starts a `claude` session; every leg that reaches a spawn points it at a path
that is never created and asserts the `spawn error -- spawnSync <path> ENOENT` line.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Pin what a session receives (arms, args, command) | 6467f17e | env overrides in a fresh process, resolveClaude edge cases, skillFlag joins |
| 2 | Kill the suite, transcript, synthetic-base, run-loop, output and entry survivors | 69b500a1 | new legs per file, four exported seams in run-loop and synthetic-base, six simplifications |
| 3 | Push, read the e2e row and iterate to 100 | none (push of 6467f17e and 69b500a1) | round 1: 100.00, success |

The tracer gate after Task 1 re-ran its `<verify>` (the three test files, 31 tests, and the refactor check) and
passed.

## Starting point

Run 48627298418 on e301b21e, artifact `mutation-report-tddux-refactor-workspace-src-e2e`:

| File | Survived | NoCoverage | Total |
|------|----------|------------|-------|
| e2e-nx/args.ts | 1 | 0 | 1 |
| e2e-nx/arms.ts | 1 | 0 | 1 |
| e2e-nx/command.ts | 12 | 0 | 12 |
| e2e-nx/output.ts | 20 | 0 | 20 |
| e2e-nx/run-e2e.ts | 16 | 10 | 26 |
| e2e-nx/run-loop.ts | 75 | 46 | 121 |
| e2e-nx/suite.ts | 6 | 0 | 6 |
| e2e-nx/synthetic-base.ts | 35 | 8 | 43 |
| e2e-nx/transcript.ts | 18 | 7 | 25 |
| total | 184 | 71 | 255 (score 78.77) |

## Survivor groups and what killed them

- **Environment pins (arms, command, run-loop):** `E2E_MODEL`, `E2E_EFFORT`, `MATTPOCOCK_DIR` and
  `E2E_APPLY_TIMEOUT_MS` are read at import, so a child process imports the module with each variable unset and set
  and prints the values (`claude-opus-5`, `high`, the mattpocock cache path, `1200000`).
- **resolveClaude:** a folder holding only the wrapped `claude.exe` (no shim) is not found; with PATH unset the
  working folder is searched (`process.chdir` into a temp folder holding `claude`).
- **skillFlag:** a single model-fired call counts; two fired and two available skills join with `+`.
- **suite:** the default preambles are compared with their literal text; an array with one non-string item is
  refused.
- **transcript:** a no-result stream compared field by field; a reported zero stays zero; an event after the result
  leaves its counts; a text block mentioning a skill and naming `Read` counts nothing; an Edit of the routing table
  is not a read, a Read with `path` is; an init event without lists advertises nothing; `a.b` matches `x:a.b`.
- **output:** `comb(23, 21)` is exactly 253 only with the shorter product; one results tree whose folders list in
  the reverse of the report's order, with a pair per sort-key field, a missing, fractional and negative run index, a
  case-differing prompt id (group sort) and arms `e_arm`/`e_arm2` (pooled sort), a 3-run group with one hit
  (pass@3) and `elapsed_ms` 1499 (rounds to 1 s, 2 s at /999).
- **run-loop:** spawn options per mode (`spawnOptions`), every branch of the timeout kill with a recording run
  function, raw outputs with and without stderr and stack (`endSession`), `seconds(1499)`/`seconds(1501)`; a tree
  that stays dirty after the reset (11 nested repositories, first ten listed); a diff captured during the session
  (the console mock edits `a.ts` and adds `b.ts` on the spawn error line) with the index reset afterwards; recommend
  mode with an apply base captures nothing and records `skill_forced: false`; the with_skill summary counts only
  with_skill runs and is absent without them; `--synthetic-base` runs 8 cells over two review worktrees and tears
  them down, its lines compared exactly.
- **synthetic-base:** gitOk's message with the trimmed stderr and with no stderr (missing cwd), untrimmed stdout,
  the git spawn options, both commit messages, the temp index deleted, a suite two folders below the git root, a
  protected review branch name (Date mocked to 1234), teardown after the worktree folder was deleted.
- **run-e2e (entry):** the full dry-run output (header lines, every `cmd:` and `argv:` line, the run total with
  `--runs 2`), `--prompt p2`, the apply skip list of two prompts, an unresolved claude, a `--synthetic-base` dry run
  whose `argv:` carries the deterministic empty root, `--report`, one run without `--dry-run`, and two unmatched
  prompts.

## Source changes (output unchanged)

| File | Change | Why |
|------|--------|-----|
| command.ts | `find((full): full is string => full !== null)`, `if (found === undefined)` | the `found === null` arm was unreachable |
| synthetic-base.ts | `gitSpawnOptions`, `git(cwd, args, env)`, `gitOk(cwd, args, env)` returning stdout | nine `{ mustSucceed: true }` and `stdout \|\| ''` sites collapse into one tested check |
| synthetic-base.ts | no `read-tree --empty`, `rmSync(idxFile)` without `force`, no `worktree prune` | the index file does not exist yet; it exists when deleted; `worktree remove --force` already drops a worktree whose folder is gone (measured) |
| run-loop.ts | `spawnOptions`, `endSession` (timeout kill + raw outputs), `seconds` exported; `buildSyntheticBase(p, suite)` | branches reachable only with fake spawn results; `{ dryRun: false }` equalled the default |
| run-loop.ts | resetForApply reads through gitOk; the apply-base check moved before the ahead check; porcelain `split('\n').filter(Boolean)`; `finalText.length` | removes the `\|\| ''` and `trim` equivalents |
| transcript.ts | no blank-line filter, empty catch, `Number(hits[name]) + 1`, no `\|\| ''` on the Read path | every removed form was equivalent |
| output.ts | `Array.from({ length: Math.ceil(k) })`; `elapsedMs` on its own line | `Math.max(0, ...)` on a non-negative k; isolates the one equivalent fallback |

Differential check of the two pure rewrites against the HEAD copies: `extractResult` on 200000 generated streams
(blank, whitespace, `\r`, invalid and JSON lines, mixed events, random tracked names) and `comb` on 12663 inputs
(n -2..60, r -3..63 plus .25 and .5): 0 differ. Broken copies (catch sets a result event; `Math.floor`) differed
10876 and 3618 times.

## Stryker disable comments added

| File:line | Mutator | Reason |
|-----------|---------|--------|
| e2e-nx/args.ts:101 (comment on 100) | MethodExpression | every token expands to one arm or to a group with no codeReview arm, so some and every agree |
| e2e-nx/output.ts:66 (comment on 65) | MuirProteusJsNumericLiteral | any `elapsed_ms` fallback between -500 and 500 rounds to 0 seconds |

## CI rounds

| Round | Commit | Workspace mutation run | e2e | Survivors left |
|-------|--------|------------------------|-----|----------------|
| baseline | e301b21e | 48627298418 | 78.77 (failure) | 255 |
| 1 | 69b500a1 | 48648512660 | 100.00 (success) | none |

In round 1 every row an earlier plan closed concluded `success` (red rest, shared, builders, routing, gate,
evasions, references, grading, test-code all; refactor shared, catalog, links, test-code all). The only failing row
is refactor rest (93.57, plan 18). Evals check 48648512622 and 48648523497 and Names check 48648512644 and
48648523430 succeeded; Evals mutation did not run on this push.

### Row durations (job start to end, round 1)

| Row | Duration |
|-----|----------|
| refactor src e2e | 10m00s |
| refactor src links | 11m46s |
| refactor src catalog | 14m06s |
| refactor src shared | 22m12s |
| refactor src rest | 25m57s |
| refactor test-code all | 4m59s |
| red src gate | 32m12s |
| red src evasions | 38m42s |
| red src routing | 18m01s |
| red src rest | 14m23s |
| red src shared | 9m11s |
| red src builders | 11m01s |
| red test-code all | 8m20s |
| red src references | 5m31s |
| red src grading | 4m20s |

The e2e row took 10m00s (9m07s in the baseline run) with 425 tests in the refactor check (390 before).

## Verification

- `node --test` over the nine e2e-nx test files: all pass (31 in Task 1's three files; 41 in run-loop, run-e2e and
  synthetic-base after the last change).
- Before the push: `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` and then
  `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` (425 tests), both exit 0; `tsc -p
  tsconfig.tools.json` exits 0; `capture.ts --check baseline/ported` printed `capture: 40 same, 0 differ`;
  `rg -c '&&node'` exits 1 in both workspace package.json files (neither changed).
- 193 hand-written mutants (the CI survivors mapped to the new code plus the mutants the rewrites could add) ran
  against a copy of e2e-nx at the sandbox depth (`.stryker-tmp/manual/m26-17`, deleted afterwards): 192 failed
  their test file, two known-equivalent controls survived, and the one survivor (dropping `read-tree --empty`) was
  equivalent and removed from the source.
- `rg -n 'Stryker disable' e2e-nx | rg -v ': \S'` prints nothing. Every test file that reaches `runOne`, `runLoop`
  or the runner (run-loop.test.ts, run-e2e.test.ts) contains `spawn error`, and run-e2e.test.ts sets `CLAUDE_BIN`.
- The staged-diff allowlist scan printed nothing before each commit; the staged diffs hold no non-ASCII byte.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Rule 3 - plan wording] A test-focused plan changed sources**
- **Issue:** the timeout kill, the spawn options and the stderr/spawn-error writes can only run on a real session's
  result, and no test may start one; many other survivors were equivalent (`?? 0` on initialised keys, `|| ''` on
  values that are always strings, the per-call mustSucceed objects, `read-tree --empty`, `worktree prune`).
- **Fix:** exported seams in run-loop.ts and synthetic-base.ts and the simplifications listed above; printed output
  is byte-identical (capture, both workspace checks) and the pure rewrites were compared on generated inputs.
- **Commits:** 6467f17e, 69b500a1.

**2. [Rule 1 - error text] Two failure messages changed where the input is already broken**
- **Issue:** resetForApply now reads the branch and the ahead range through gitOk, so a cwd that is not a git
  repository, or an apply base git cannot resolve, fails at `git rev-parse --abbrev-ref HEAD` or `git rev-list
  <base>..HEAD` with gitOk's message instead of later at `git reset --hard`. Changed files are no longer trimmed, so
  a file name with surrounding spaces is recorded as git prints it. Both cases still refuse before anything is
  spent.

**3. [Plan wording] The acceptance check names args.test.ts**
- **Issue:** `rg -l 'run-e2e\.ts' -g '*.test.ts'` also lists args.test.ts, which only names the runner in the
  pinned usage line and starts nothing, so the `CLAUDE_BIN` and `spawn error` checks flag it.
- **Fix:** none; the two files that reach a spawn pass both checks.

**4. [D-23 wording] One dry-run leg sets CLAUDE_BIN to the empty string**
- **Issue:** the unresolved-claude line needs resolveClaude to fall through CLAUDE_BIN.
- **Fix:** that leg sets `CLAUDE_BIN` to `''` with PATH holding only an empty temp folder, so no claude can be
  found; every other leg keeps the missing sentinel path, and every run-e2e leg runs with the restricted PATH.

**5. [Commit message] 69b500a1's body does not mention the read-tree removal**
- The amend that was to add it ran with the old message file; the change is in the commit and listed here.

**Total deviations:** 5. **Impact:** none on the gate; no threshold, `mutate` pattern or check script changed.

## Known Stubs

None.

## Threat Flags

None. T-26-47: every leg reaching a spawn uses a never-created claude path and asserts the spawn error line, run-e2e
legs also restrict PATH, and the kill is recorded through a fake run function; T-26-48: exact argv and dry-run
lines; T-26-49: two reasoned disables, nothing narrowed; T-26-50: allowlist scan before each commit, only
gsd/tddux-0.1.1 pushed.

## Self-Check: PASSED

- Commits 6467f17e and 69b500a1 are ancestors of HEAD and on origin/gsd/tddux-0.1.1.
- `git rev-list --count e3e1af34..69b500a1` = 2, matching `commits: 2`.
- Every file in key-files exists.
