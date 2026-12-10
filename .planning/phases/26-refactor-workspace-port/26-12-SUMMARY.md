---
phase: 26-refactor-workspace-port
plan: 12
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, selfcheck-routing, pipe-table, row-guards, check-red-references, node-test]
requires: [26-11]
provides:
  - "red `rest` Workspace mutation row (selfcheck-routing, cycle-logs, grade-routing, check-red-references, check-rgr-routing, tools/lib) at score 100 (run 48548990904 on 0f5c3311)"
  - "red `test-code all` row at score 100: the package-links.test.ts survivor is killed"
affects: [26-13, 26-14, 26-15, 26-16, 26-17, 26-18]
requirements-completed: [PORT-02]
tech-stack:
  added: []
  patterns:
    - "an entry script's exit code is pinned by running a copy of its tools folder in a temp repository the checks fail on, so the RED path runs in a child process without touching the real tree"
    - "selfcheck-routing's main takes its trees, declared variants and destination function as parameters with the shipped values as defaults, so one in-process leg measures every header and check line"
    - "a test that compares a path relative to the workspace derives it from the test's own folder, so it holds in the Stryker sandbox under .stryker-tmp"
    - "the dry-run check takes the spawn result as a value (checkDryRun), so every failure branch is a direct call, not a spawned session"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-12-SUMMARY.md
  modified:
    - .claude/skills/tddux-red-workspace/selfcheck-routing.ts
    - .claude/skills/tddux-red-workspace/selfcheck-routing.test.ts
    - .claude/skills/tddux-red-workspace/grade-routing.ts
    - .claude/skills/tddux-red-workspace/tools/check-red-references.ts
    - .claude/skills/tddux-red-workspace/tools/check-red-references.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/package-links.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/pipe-table.ts
    - .claude/skills/tddux-red-workspace/tools/lib/pipe-table.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.ts
    - .claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/row-guards.ts
    - .claude/skills/tddux-red-workspace/tools/lib/row-guards.test.ts
    - .claude/skills/tddux-red-workspace/tools/lib/section-body.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/section-body.ts
decisions:
  - "selfcheck-routing drops checks that could never fail: the prompt-parity loop (the argv identity check already covers -p), the sha256 probe self-test and the self-compare of variant_a; printed output is unchanged"
  - "selfcheck-routing's dry-run verdict moves into checkDryRun, which also fails when the runner does not name the CLAUDE_BIN stub as its claude binary, so a run that ignored the stub cannot pass"
  - "check-red-references exports summary(context, lines) returning the summary line and exit code; the CLI only prints and sets process.exitCode"
  - "pipe-table splitCells walks characters with an escaped flag and the fence scan keeps the opening run, closing on run.includes(open.run); the removed forms had mutants no output could show"
  - "readSuiteJson names the routing suite itself instead of taking a label argument, because main was its only caller"
  - "ten Stryker disable comments, each on a default or literal no input can reach, listed below"
metrics:
  duration: "~3h10m (about 2h of it three CI rounds)"
  started: 2026-12-10T10:36:00Z
  completed: 2026-12-10T13:46:00Z
  tasks: 3
  files: 14
actuals:
  tokens: 17633
  tasks: 3
  commits: 5
plan_head_before: 207cad835d10b1ab9024ccac97ce4832e6c0601c
plan_head_after: 0f5c331122f74760465172707e8ef82396f0289e
coverage:
  - deliverable: "the red rest row concludes success at 100 on the plan's last pushed commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48548990904: red src rest -> success; log: Final mutation score of 100.00", status: pass }
  - deliverable: "the red test-code row's package-links.test.ts survivor is killed; no test-code survivor in a file this plan touched"
    human_judgment: false
    verification:
      - { kind: command, ref: "runs 48538342696 and 48548990904: red test-code all -> Final mutation score of 100.00", status: pass }
  - deliverable: "rows earlier plans closed and the Evals workflows still succeed"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48548990904: red builders, red evasions, red shared, refactor shared, refactor test-code all -> success; Evals mutation and Evals check runs listed below -> success", status: pass }
  - deliverable: "printed outputs unchanged"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ (before each push)", status: pass }
---

# Phase 26 Plan 12: red rest row to mutation score 100 Summary

The red `rest` Workspace mutation row went from 263 survivors (run 48518301533) to none in CI round 3
(run 48548990904 on 0f5c3311, score 100.00). The red `test-code all` row reached 100 in round 2: its one survivor, the
`assert.throws` in package-links.test.ts, now asserts the ENOENT error shape.

Most of the work was selfcheck-routing.ts (144 survivors). Its checks became directly callable with injected inputs.
The dry-run verdict moved into `checkDryRun`, which takes the spawn result as a value, so no test starts a session
or the gate. `main` takes its trees, declared variants and destination function as defaults, so one in-process leg
over the shipped tree measures every printed line.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Read the red rest survivors and kill selfcheck-routing's | c78fe5f8 | every check pinned by exact message; checkDryRun, failureReport, main with defaults |
| 2 | Kill the tools/lib, checker and root-script survivors, and the test-code survivor | 3c04d851 | pipe-table, row-guards, provenance-honesty, package-links, check-red-references, grade-routing, section-body |
| 3 | Push, read the red rest and red test-code rows, iterate to 100 | ea9cc580, 6fcc92e1, 0f5c3311 | round 1: sandbox path failure; round 2: 99.84 (2 survivors); round 3: 100.00 |

## Starting point

Run 48518301533 on f01fed04, red src rest, 263 survivors and no-coverage mutants:

| File | Survivors |
|------|-----------|
| selfcheck-routing.ts | 144 |
| tools/lib/pipe-table.ts | 38 |
| tools/lib/package-links.ts | 22 |
| tools/lib/row-guards.ts | 22 |
| tools/check-red-references.ts | 19 |
| tools/lib/provenance-honesty.ts | 15 |
| grade-routing.ts | 2 |
| tools/lib/section-body.ts | 1 |

Red test-code all: 1 survivor, tools/lib/package-links.test.ts:342 (MuirProteusNodeTestAssertValidator).

## Survivor groups and what killed them

- **selfcheck-routing.ts:** exact messages for every failure of the composition, delta, drift, corpus and grader
  checks; arm-map header forms (prefixed path, mixed arms); `withoutPluginDir` length and index; `samePath` with a
  sharp s built from `String.fromCharCode(0xdf)`; `readSuiteJson` read and parse failures by path; empty frontmatter;
  a junction skipped by `deltaSet`; grader alignment over five labels with decoy extractors (`always(label)`) and a
  reversed pair (`orderBlind`); every `checkDryRun` branch (ENOENT sentinel, EACCES, ENOENT in stderr, null status,
  binary not named); `failureReport` FAIL and ERROR; `main` in process with a declared `variant-x` whose delta check
  prints `0 path(s)`, the missing-tree leg, and the CLI child leg.
- **tools/lib/pipe-table.ts:** separator anchors, non-row lines, escaped cell text, two ragged rows, fence and link
  legs (tilde and backtick runs, a longer closer, a closer with text, a scheme colon, an unparsed `](`).
- **tools/lib/row-guards.ts:** the exact `ok` and `why` of every guard, including empty text, a wrong cell, the
  seam tier anchors and the kanban book cases.
- **tools/lib/package-links.ts:** new legs T10, T11, P1-P4 and W5 (an unsorted set, `a.md.txt`, two resolved
  targets); the source is unchanged.
- **tools/lib/provenance-honesty.ts:** a packed-pipes row and text outside the table (expects `["r3", "r5"]`).
- **tools/check-red-references.ts:** title, folder and blank lines; the GREEN summary; `readContext` over a missing
  repository (every ENOENT field); the RED summary; the plugins walk with a junction in a git-initialised temp repo;
  the full stdout of the CLI; a copy of the tools in a repository without `plugins/` that must print the RED summary
  and exit 1; an import that prints nothing.
- **grade-routing.ts and section-body.ts:** `main(process.argv)` whole (argVal finds flags anywhere), and
  `after.search(/^##\s/m)` in both section-body copies.

## Stryker disable comments added

| File:line | Mutator | Reason (as written) |
|-----------|---------|---------------------|
| selfcheck-routing.ts:590 | StringLiteral | the prefix only names the stub folder; without it the folder is made next to the temp folder and removed the same way |
| selfcheck-routing.ts:592 | StringLiteral | without the name CLAUDE_BIN is the empty stub folder, which can start no process either and which the runner names the same way |
| tools/lib/pipe-table.ts:96 | StringLiteral | the first part is the text before the leading pipe, which slice(1, -1) drops |
| tools/lib/pipe-table.ts:137 | StringLiteral | a match always sets both groups, so neither default is ever read |
| tools/lib/pipe-table.ts:262 | StringLiteral | the group is not optional, so a match always sets it and the default is never read |
| tools/lib/provenance-honesty.ts:23 | StringLiteral | the three groups are not optional, so a match always sets them and no default is read |
| tools/lib/row-guards.ts:29 | StringLiteral | the header row's first cell matches no guard's predicate, so keeping the header changes no lookup |
| tools/lib/row-guards.ts:37 | StringLiteral | every row comes from parseRows with backingColumns cells, so the fallback is never read |
| tools/lib/row-guards.ts:52 | StringLiteral | the caller reads why only when no row was found |
| tools/lib/row-guards.ts:162 | Regex | no needle is anchored or matches a line break, so a CRLF line left unsplit gives the same verdict |

Every disable carries a reason (`rg -n 'Stryker disable' ... | rg -v ': \S'` prints nothing).

## Equivalent mutants removed by simplifying (no disable)

- selfcheck-routing: the prompt-parity loop and `promptA` (the argv identity check covers `-p`), the sha256 probe
  self-test, the variant_a self-compare (`composed.forEach` replaces `slice(1)`), the `readJson` label argument, and
  recursive cleanup (`rmdirSync` of the emptied stub folder).
- pipe-table: `splitCells` as a character walk; the fence opener keeps its run and the closer tests
  `run.includes(open.run)`, which removed a `charAt(0)` comparison; the `linkRe.lastIndex = 0` reset (the index is
  always 0 there).
- row-guards: the kanban check reuses `rows` and `predicate`.
- check-red-references: `summary()` returns the line and the exit code.
- grade-routing: `process.exitCode = main(process.argv)`.
- section-body (both copies): `\s` in place of a literal space class.

## CI rounds

| Round | Commit | Workspace mutation run | red src rest | red test-code all | Survivors left in red rest |
|-------|--------|------------------------|--------------|-------------------|----------------------------|
| baseline | f01fed04 | 48518301533 | failure | 99.89 (failure) | 263 |
| 1 | ea9cc580 | 48531830038 | failure in the initial test run | failure in the initial test run | not measured |
| 2 | 6fcc92e1 | 48538342696 | 99.84 (failure; 1280 killed, 371 CE) | 100.00 (success) | selfcheck-routing.ts:581 StringLiteral (the `'the routing suite'` label); tools/check-red-references.ts:162 assignment removal (`process.exitCode = exitCode`) |
| 3 | 0f5c3311 | 48548990904 | 100.00 (success) | 100.00 (success) | none |

Round 1 failed because the `main` leg expected the suite path relative to the repository
(`.claude/skills/tddux-red-workspace/e2e-rgr-routing`); in the Stryker sandbox it prints
`.stryker-tmp/tddux-red-workspace/sandbox-XXXX/e2e-rgr-routing`. 6fcc92e1 derives the expected path from the test's
own folder. A sandbox-like copy under `.stryker-tmp` passed 88 tests locally before the push and was then removed.

In round 2 the rows earlier plans closed concluded `success`: red builders, red evasions, red shared, refactor
shared, refactor test-code all. In round 3 (48548990904) they all concluded `success` at 100.00 again. The failing
rows in that run (red routing, gate, references, grading; refactor rest, e2e, links, catalog) belong to later plans.
Refactor src rest read 92.84 against 93.27 in round 2, with no refactor file changed between the two commits.

Evals workflows: Evals mutation 48531830062 (ea9cc580) and 48548990886 (0f5c3311) success; Evals check 48531830163
and 48531842031 (ea9cc580), 48538343396 and 48538350077 (6fcc92e1), 48548990958 and 48548999183 (0f5c3311) success;
Names check 48548990028 and 48548999032 (0f5c3311) success.

### Row durations (job start to end)

| Row | Round 1 | Round 2 | Round 3 |
|-----|---------|---------|---------|
| red src rest | 0m28s (failed early) | 11m29s | 15m51s |
| red test-code all | 0m28s (failed early) | 7m57s | 8m02s |
| red src builders | 0m32s (failed early) | 11m04s | 13m34s |
| red src shared | 0m31s (failed early) | 13m52s | 9m31s |
| red src routing | 0m34s (failed early) | 25m24s | 35m03s |
| red src gate | 0m28s (failed early) | 56m25s | 55m36s |
| red src evasions | 0m24s (failed early) | 23m41s | 29m35s |
| refactor src shared | 15m42s | 19m13s | 21m41s |
| refactor test-code all | 4m51s | 4m12s | 4m01s |

No new test spawns the gate or a session: the dry-run branches are direct `checkDryRun` calls, and the `main` leg
runs in process. The child processes added are one `selfcheck-routing.ts` CLI run and two `check-red-references.ts`
runs (the real tree and the copy), each a few seconds. The red rest row took 11m29s in round 2 and 15m51s in round
3, against 16m00s in plan 26-11's last round; the jobs share runners, so these spread by several minutes.

## Verification

- `node --test` on each changed test file passed before each commit; selfcheck-routing.test.ts and
  check-red-references.test.ts: 28 pass, 0 fail before 0f5c3311. The new tools/lib tests passed against the old
  sources first (150 pass), which shows the simplifications kept behaviour.
- Before each push, `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` and then
  `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` ran one after the other, and both exit 0.
- `capture.ts --check baseline/ported`: `capture: 40 same, 0 differ` before each push.
- tsc over tsconfig.tools.json exits 0.
- The staged-diff allowlist scan printed nothing before each commit. Neither workspace package.json changed, so the
  `&&node` and joined-name checks stand as before.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Rule 3 - plan wording] A test-focused plan changed sources**
- **Issue:** many survivors were equivalent or sat in checks that could never fail (listed under "Equivalent mutants
  removed by simplifying").
- **Fix:** simplified the sources; printed output is byte-identical (capture 40 same) and exact-line tests passed on
  the old code first.
- **Files:** selfcheck-routing.ts, pipe-table.ts, row-guards.ts, check-red-references.ts, grade-routing.ts, both
  section-body.ts. **Commits:** c78fe5f8, 3c04d851, 0f5c3311.

**2. [Rule 2 - correctness] checkDryRun fails when the runner does not name the CLAUDE_BIN stub**
- **Issue:** the old dry-run check passed on exit 0 alone, so a runner that ignored CLAUDE_BIN could pass.
- **Fix:** the stdout must hold `claude   : <CLAUDE_BIN>`. **Commit:** c78fe5f8.

**3. [Rule 1 - bug in a test] Round 1 failed in the Stryker sandbox**
- **Issue:** the `main` leg compared a path relative to the repository, which differs in the sandbox.
- **Fix:** the expected path comes from the test's folder. **Commit:** 6fcc92e1. One CI round was spent.

**4. [Plan wording] The @muirjs node:test packages named in the plan are not used**
- As plan 26-11 found, the CI config's muir runner and mutators already cover them; nothing was installed.

**5. [Plan wording] Files listed but not changed**
- cycle-logs, check-rgr-routing and the report, scaffold-phrases and section-body tests had no survivors left in this
  row, so they are unchanged; no shared test copy needed a second edit.

## Known Stubs

None.

## Self-Check: PASSED

- Commits c78fe5f8, 3c04d851, ea9cc580, 6fcc92e1 and 0f5c3311 are ancestors of HEAD and on
  origin/gsd/tddux-0.1.1.
- `git rev-list --count 207cad83..0f5c3311` = 5, matching `commits: 5`.
- Every file in key-files exists; the ten disable lines were re-read with rg at 0f5c3311.
