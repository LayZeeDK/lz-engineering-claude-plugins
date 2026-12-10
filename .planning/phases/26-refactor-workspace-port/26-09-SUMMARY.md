---
phase: 26-refactor-workspace-port
plan: 09
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, evasion-suite, node-test]
requires: [26-08]
provides:
  - "the red `evasions` Workspace mutation row at score 100 (run 48489746985 on 79d28274)"
  - "an expected-entry table in the evasions test that pins every entry's printed fields and the size of its edit"
affects: [26-10, 26-11, 26-12, 26-13, 26-14, 26-15, 26-16, 26-17, 26-18]
requirements-completed: [PORT-02]
tech-stack:
  added: []
  patterns:
    - "a table field that only one output path prints dies through a run that forces that path: a fake gate that never fails prints every caught entry's EVADED report (label, claim, what)"
    - "an entry's find/repl pair is pinned by the characters its edit removes and adds in the tracked file, computed with String.prototype.replace as the runner applies it"
    - "a regex mutant that matches the same span of today's file is killed by a synthetic text that the original and the mutant read differently (a re-wrap at every word gap, text before the anchor on its line, two continuation lines)"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-09-SUMMARY.md
  modified:
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts
    - .claude/skills/tddux-red-workspace/tools/evasions/run.ts
    - .claude/skills/tddux-red-workspace/tools/evasions/run.test.ts
    - .claude/skills/tddux-red-workspace/tools/evasions/shape.test.ts
    - .claude/skills/tddux-red-workspace/tools/evasions/attack-entries.ts
    - .claude/skills/tddux-red-workspace/tools/evasions/attack-entries.test.ts
    - .claude/skills/tddux-red-workspace/tools/evasions/surface-entries.test.ts
decisions:
  - "the real-suite leg replaced the single-entry `--only E1` leg, so the evasions test file runs the real gate once (about 10 s locally)"
  - "the CLI no longer refuses on its own before a run: runEvasions refuses a malformed table or an unknown --only first, with the same lines and exit code; only --list keeps its own refusal"
  - "spawnGate's catch body moved into an exported gateRunOf(error) so a killed or never-started gate (status null) is testable without spawning"
  - "the seven ceiling entries' claims carry reasoned StringLiteral disables instead of a new shape rule: the suite never prints a ceiling entry's claim, and the printed output stays unchanged"
  - "no row split: the slowest red row in the final round (red src gate) took 36m19s, 39 minutes under the 90-minute limit"
metrics:
  duration: "~2h35m (most of it three CI rounds)"
  started: 2026-12-10T05:00:00Z
  completed: 2026-12-10T07:35:11Z
  tasks: 3
  files: 8
actuals:
  tokens: 10600
  tasks: 3
  commits: 4
plan_head_before: 667c5641284d7f2f3bdbf91c6eb27100a2f0b860
plan_head_after: 79d28274176700029b1b322f48d0fb6fc67684a2
coverage:
  - deliverable: "red evasions row concludes success at 100 on the last pushed commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48489746985 --json jobs | select tddux-red-workspace src evasions -> success; log: Final mutation score of 100.00", status: pass }
  - deliverable: "no test-code survivor in a red test file this plan touched"
    human_judgment: false
    verification:
      - { kind: command, ref: "jq over mutation-report-tddux-red-workspace-test-code-all of run 48489746985: only tools/lib/package-links.test.ts:342", status: pass }
  - deliverable: "rows earlier plans closed still green; Evals check, Evals mutation, Names check green"
    human_judgment: false
    verification:
      - { kind: command, ref: "refactor test-code all success in 48489746985; runs 48489755519, 48489747033, 48489746982, 48489755510, 48489746993 success on 79d28274", status: pass }
  - deliverable: "printed outputs unchanged"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ", status: pass }
---

# Phase 26 Plan 09: red evasions row to mutation score 100 Summary

The red `evasions` Workspace mutation row went from 52.77 (423 survived, 4 no coverage) to 100.00 in three CI
rounds. The evasion suite's test now carries an expected-entry table, written out by hand rather than read from the
entry tables. Four legs compare against it: the real suite's verdict lines, the `--list` listing, a fake-gate run that
prints every caught entry's EVADED report, and each entry's edit size in its tracked file. Nine reasoned Stryker
disables cover the mutants that no output can show.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Read the survivors; kill the attack-entries table through one real-suite leg | 5b943ab1 | real-suite, `--list` and edit-size legs; pins-clause and branch (e) anchor legs |
| 2 | Kill the surface-entries, run, entry and shape survivors | 5e7bcee6 | fake-gate leg, `gateRunOf`, refusal outcome, null/undefined shape entries, surface anchor legs, CLI simplified |
| 3 | Push, read the row and iterate to 100 | 2a512d9e, 79d28274 | round 2: seven ceiling-claim disables; round 3: import leg; row at 100 |

## Survivor groups and what killed them

Baseline (run 48468767426): 427 survivors and no-coverage mutants. The groups and the legs that killed them:

- **Entry fields (StringLiteral, 249):** `id`, `open`, `expect` (caught label), `ceiling` and `verdict` die in the
  real-suite and fake-gate legs, `what` in the `--list` and fake-gate legs, and `claim` of a caught entry in the
  fake-gate leg (the EVADED report prints `claim defeated: <claim>`). A `find` string turned empty matches at offset 0,
  and a changed `repl` changes the added count. The edit-size leg kills both.
- **Regex anchors (145):** a scratch simulation against today's files sorted them. 72 no longer match (removed 0 in
  the edit-size leg; BAD TEST in the real run) and 6 match a different span (different removed count). 67 match the
  same span: 57 are `\s+` -> `\s` in PIN1-PIN4, killed by the re-wrap leg (the clause with every gap wrapped to a new
  line indented six spaces). 7 are a dropped `^` (E1, E2, E7, F4c, M16), killed by the legs that put text before the
  anchor on its line. 2 are E2's continuation group with no `*` or with one space instead of six, killed by the
  two-continuation-line leg.
- **run.ts (17):** the refusal outcome (`failures: 1`, tally) is now asserted whole. The status/stdout/stderr
  fallbacks die through `gateRunOf`, called with a status-3 error, a status-null error, a bare Error and a non-Error.
- **shape.ts (4):** `isRecord` mutants die on a `null` and an `undefined` entry; the mutant either indexes `null` or
  `undefined` and throws.
- **check-rgr-routing.evasions.ts (12):** removed by simplifying, not disabled. The `argv.slice(2)` and duplicate
  refusal mutants are gone: the CLI reads `process.argv` directly and leaves the run-path refusal to `runEvasions`.
  The `process.on("exit")` cleanup became a `try`/`finally` whose `rmSync` options and body the real-suite leg checks
  (the child's `TMPDIR`/`TMP`/`TEMP` folder must be empty afterwards, and stderr empty). `printError` is
  `console.error` itself, so no arrow mutant remains.
- **Round 2 (7 survivors):** the `claim` of each ceiling entry. Disabled, see below.
- **Round 3 (1 survivor):** `isMain(...)` -> `true` on the CLI entry: importing the module ran the whole suite.
  Killed by a leg that imports the entry in a child process and expects no output, the pattern the other entries in
  this workspace use. Round 1 had reported this mutant as a timeout, not a survivor.

## Stryker disable comments added

| File:line | Mutator | Reason (as written) |
|-----------|---------|---------------------|
| tools/check-rgr-routing.evasions.ts:79 | StringLiteral | the prefix only names the temporary folder, which the run deletes before it ends |
| tools/evasions/run.ts:41 | ArrayDeclaration | an empty list pipes all three streams, and the gate reads no stdin, so it runs and reports the same (measured: `stdio: []` and `["ignore","pipe","pipe"]` gave the same status, stdout and stderr, and nothing on the parent's stderr) |
| tools/evasions/attack-entries.ts:78 (F4b) | StringLiteral | the suite prints a claim only when a caught entry evades, so a ceiling entry's claim reaches no output |
| tools/evasions/attack-entries.ts:120 (F5c) | StringLiteral | same |
| tools/evasions/attack-entries.ts:160 (M16) | StringLiteral | same |
| tools/evasions/attack-entries.ts:174 (E5) | StringLiteral | same |
| tools/evasions/attack-entries.ts:188 (M2b) | StringLiteral | same |
| tools/evasions/attack-entries.ts:264 (M10b) | StringLiteral | same |
| tools/evasions/attack-entries.ts:300 (M11c) | StringLiteral | same |

Each line holds one string literal, so no killable sibling mutant is hidden. Thresholds, `mutate` patterns and rows
are unchanged.

## CI rounds

| Round | Commit | Workspace mutation run | Evasions score | Survived / NC |
|-------|--------|------------------------|----------------|---------------|
| baseline | e4a8b4ea | 48468767426 | 52.77 | 423 / 4 |
| 1 | 5e7bcee6 | 48478018707 | 99.22 | 7 / 0 |
| 2 | 2a512d9e | 48483635273 | 99.89 | 1 / 0 |
| 3 | 79d28274 | 48489746985 | 100.00 (success) | 0 / 0 |

Other workflows on 79d28274: Evals check 48489755519 and 48489747033, Evals mutation 48489746982, Names check
48489755510 and 48489746993, all `success`. In 48489746985, refactor test-code all is `success`. Red test-code all
stays at 99.88: its one survivor is tools/lib/package-links.test.ts:342, which predates this plan.

### Red row durations (job start to end)

| Row | Baseline | Round 1 | Round 2 | Round 3 |
|-----|----------|---------|---------|---------|
| red src rest | 27m24s | 28m05s | 27m53s | 33m41s |
| red src references | 4m37s | 4m35s | 5m37s | 5m41s |
| red src routing | 13m22s | 35m53s | 27m28s | 32m46s |
| red src gate | 12m36s | 41m20s | 35m53s | 36m19s |
| red src evasions | 8m57s | 38m22s | 27m56s | 23m04s |
| red src grading | 4m24s | 5m59s | 5m02s | 5m58s |
| red test-code all | 5m59s | 5m27s | 4m47s | 5m19s |

The real-suite leg spawns the gate 47 times, and per-test coverage counts the gate's code in the child as covered by
it. The routing and gate rows each gained about 20 to 23 minutes. The slowest red row is at 36m19s, outside the
15-minute margin of the 90-minute limit, so no row was split and workspace-layout.test.ts and the workflow are
unchanged. Plans that add tests to the routing or gate rows should expect those rows to start at this cost.

## Verification

- `node --test` on the five evasions test files: 61 pass, 0 fail (the real-suite leg takes about 10 s).
- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`, then `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`:
  both exit 0 before every push. The red check reports 655 pass at the end.
- `capture.ts --check baseline/ported`: `capture: 40 same, 0 differ` before every push.
- `rg -c '&&node'` exits 1 in both workspace package.json files (no package.json changed).
- Scratch control (Task 1, not committed): F1's `expect` blanked fails the shape, `--list` and real-suite legs,
  naming F1. Restored with `git checkout`.
- Scratch control (round 3, not committed): the entry guard forced to `true` fails the import leg. Restored with
  `git checkout`.
- Disable-reason check: `rg -n 'Stryker disable' ... | rg -v ': \S'` prints nothing.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Rule 3 - plan wording] Test-only plan touched run.ts and the CLI entry**
- **Issue:** the run.ts status/stdout/stderr fallbacks were NoCoverage. The real gate never ends without a numeric
  status, so no test could reach those branches through spawnGate.
- **Fix:** the catch body moved unchanged into an exported `gateRunOf(error)`, which spawnGate calls. The CLI's
  duplicate refusal, `argv.slice(2)` and exit-hook cleanup were simplified (see above). Printed output is
  byte-identical (capture 40 same; the suite's own output is compared in full by the real-suite leg).
- **Files:** tools/evasions/run.ts, tools/check-rgr-routing.evasions.ts. **Commit:** 5e7bcee6.

**2. [Plan wording] The `--only E1` leg was removed**
- **Issue:** the full real-suite leg prints E1's verdict line too. Keeping the single-entry leg would add a second
  gate run to every mutant the CLI covers.
- **Fix:** folded into the full-suite leg. The valid `--only` path stays covered in run.test.ts with fakes, and the
  CLI's `--only` parsing through the refusal message. **Commit:** 5b943ab1.

**Total deviations:** 2. **Impact:** none on outputs or gates.

## Deferred

- red src routing and red src gate now take 33 to 36 minutes per round. The cause is the real-suite leg's coverage
  of gate code, not those rows' own tests. Plans 10-18 own those rows and should watch the 75-minute mark.
- refactor src rest varied between 82.65 and 83.89 across these rounds with no refactor-workspace change. This is
  likely timeout variance, and the refactor plans own it.

## Known Stubs

None.

## Threat Flags

None. T-26-23: no threshold, pattern or row narrowed, and all nine disables carry reasons, listed above. T-26-24:
the suite still edits temp copies only, and the real-suite leg asserts no `[RESTORE ]` line (exact stdout) and an
empty temporary folder. T-26-25: the allowlist scan ran on every staged diff, and only gsd/tddux-0.1.1 was pushed.

## Self-Check: PASSED

- FOUND: all 8 modified files; this SUMMARY.
- Commits 5b943ab1, 5e7bcee6, 2a512d9e, 79d28274 are ancestors of HEAD; `git rev-list --count 667c5641..HEAD` = 4
  before this SUMMARY's commit.
- Run 48489746985 `headSha` = 79d28274176700029b1b322f48d0fb6fc67684a2 = the plan's last code commit.
