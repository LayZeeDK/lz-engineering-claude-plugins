---
phase: 24-guards-before-the-port
plan: 01
subsystem: evals
tags: [routing-gate, evasion-suite, regression-guard]
status: complete
requires: []
provides:
  - per-entry recorded verdict (caught, open, ceiling) in the routing-gate evasion suite
  - shape check that fails a missing or unknown verdict before any gate run
  - recorded-vs-measured compare that fails an open or ceiling entry the gate now catches
affects: [25]
tech-stack:
  added: []
  patterns: [recorded verdict per adversarial entry, shape check before every mode]
key-files:
  created: []
  modified:
    - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs
decisions:
  - "The verdict field replaces both `expect: null` and `unclosable: true`; caught entries keep `expect`, open and ceiling entries keep `ceiling` (CONTEXT.md, Claude's Discretion)"
  - "The [VERDICT ] failure also prints the gate's FAIL lines, so the label to record as `expect` is on screen"
metrics:
  duration: 3m
  completed: 2026-12-09
actuals:
  tokens: 10400
  tasks: 2
  commits: 1
plan_head_before: 4e4da0c04e668be5cb7b36a4c5a6cca136259691
plan_head_after: fcf31567aded05f788da9d71d768060282ddfb05
---

# Phase 24 Plan 01: Recorded verdicts in the routing-gate evasion suite Summary

The evasion suite now records `verdict: "caught" | "open" | "ceiling"` on all 33 entries and fails at the entry
whenever the measured verdict differs, so an open evasion that closes, a caught one that regresses, and a net-zero
swap each exit 1; the `EXPECTED_OPEN` count ratchet is gone (GATE-01, D-01, D-02).

## What changed

- 22 entries carry `verdict: "caught"` with their `expect` label; M6, M14b, F2, F4, F5, F6, M10, M11 carry
  `verdict: "open"`; M16, E5, M2b carry `verdict: "ceiling"`. No `expect: null` or `unclosable: true` remains.
- A `VERDICTS` constant and a shape check run right after argument parsing, before `--list`: a verdict outside
  `VERDICTS`, a caught entry without a string `expect`, or an open/ceiling entry without a string `ceiling` prints
  `  [SHAPE   ] <id> -- <problem>` and exits 1 with `SUMMARY: EVASIONS RED -- <n> malformed entr(y|ies); nothing was run`.
- `stateOf` is gone; the banner and `--list` read `ev.verdict`. `--list` ends with
  `33 entries -- 22 caught, 8 open, 3 ceiling.`
- Loop: caught entries keep the `[CAUGHT  ]` / `[EVADED  ]` branch. Open or ceiling entries print `[OPEN    ]` /
  `[CEILING ]` on gate exit 0; on a non-zero exit they increment `failures` and print `[VERDICT ]` (recorded vs
  measured) plus the gate's FAIL lines. The old local `verdict` string is renamed `note`.
- `EXPECTED_OPEN`, its comment block and the rule-8 `[RATCHET ]` check are removed; the tally reads
  `<caught> CAUGHT, <opens> OPEN, <ceilings> unclosable CEILING`.
- Header rules 6, 7 and 8 rewritten for the new contract; rule 5 and the restore logic unchanged.

## Task commits

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Record a verdict per evasion and fail on any recorded-vs-measured difference | fcf31567 | check-rgr-routing.evasions.mjs |
| 2 | Run the D-02 controls against the new suite and record them | none (controls only, reverted) | none |

## Verification (Task 1)

- `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` -> exit 0,
  `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained`
- `... --list` -> exit 0, `33 entries -- 22 caught, 8 open, 3 ceiling.`
- `rg -c` counts: `verdict: "caught"` 22, `verdict: "open"` 8, `verdict: "ceiling"` 3; `expect: null|unclosable: true`
  exit 1; `EXPECTED_OPEN|\[RATCHET` exit 1; `OPEN \(baseline` exit 1; `\[VERDICT \]` 1; `\[SHAPE   \]` 1.
- No non-ASCII byte in the file (`rg '[^\x00-\x7F]'` exit 1).
- `git show --name-only --format= fcf31567` lists only the suite file.
- The red workspace `npm run check` (which runs the suite) exits 0.

## Step 0: the swap against the pre-change suite

Edit: E1 `expect` set to null with a `ceiling` reason string; M6 given `unclosable: true` (declared OPEN stays 8:
E1 +1, M6 -1). Command: `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` (full suite).
Restored with `git checkout --` before any D-01 edit.

- Exit code: **0**
- E1: `  [OPEN    ] E1 (closed) -- gate exit 1 (now caught -- update this entry to must-catch)`
- M6: `  [CEILING ] M6 (OPEN-8c) -- gate exit 0 (EVADES, unclosable by construction)`
- `SUMMARY: EVASIONS GREEN -- 21 CAUGHT, 8 OPEN (baseline 8), 4 unclosable CEILING, 0 unexplained`

The old suite read GREEN over a caught entry recorded as open, because the ratchet compared only the count.

## D-02 controls (Task 2, against the suite as committed in fcf31567)

Each control was a temporary working-tree edit, one run, then
`git checkout -- .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs`; none was committed.

| Control | Edit | Command | Exit | Named line |
|---------|------|---------|------|------------|
| C1, an open evasion closes | M6 given E1's `file` (RED), `find` (the branch (a) regex) and `repl` (""), keeping `verdict: "open"` | `... --only M6` | 1 | `  [VERDICT ] M6 (OPEN-8c) -- recorded open, measured caught: the gate now catches this entry; record it as caught with its FAIL label` |
| C2, a recorded verdict flipped | E1 `verdict: "open"`, `expect` replaced by a `ceiling` reason string | `... --only E1` | 1 | `  [VERDICT ] E1 (closed) -- recorded open, measured caught: the gate now catches this entry; record it as caught with its FAIL label` |
| C3, the net-zero swap | E1 `verdict: "open"` with a `ceiling` reason; M6 `verdict: "ceiling"` | full suite | 1 | `  [VERDICT ] E1 (closed) -- recorded open, ...` and `SUMMARY: EVASIONS RED -- 1 problem(s); 21 CAUGHT, 8 OPEN, 4 unclosable CEILING` |
| C4, a forgotten verdict | M6's `verdict` line deleted | full suite | 1 | `  [SHAPE   ] M6 -- verdict undefined is not one of caught, open, ceiling` then `SUMMARY: EVASIONS RED -- 1 malformed entry; nothing was run` |

- C1 and C2 summaries: `SUMMARY: EVASIONS RED -- 1 problem(s); 0 CAUGHT, 1 OPEN, 0 unclosable CEILING`.
- C3 is the same swap as Step 0: the tally still reads 8 OPEN, and the suite now exits 1 where the old one exited 0.
- C4's output is exactly the two lines above: no `baseline gate:` line (count 0), so the check stops before any gate run.
- After the controls: `git diff --exit-code -- <suite>` exit 0, `git status --porcelain -- .claude/skills/tddux-red-workspace`
  empty, and a full run exits 0 with `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained`.

## Deviations from Plan

### Auto-fixed Issues

None. One addition beyond the plan's wording: the `[VERDICT ]` branch also prints the gate's FAIL lines under the
entry, so whoever updates the record sees the label to put in `expect`. It changes no exit code.

## Notes for later phases

- A swap between `open` and `ceiling` alone (both still evading) is not measurable by the gate and stays GREEN: in C3,
  M6 recorded as ceiling read `[CEILING ]` with gate exit 0. The kind of a non-caught entry is a human record; only
  caught-vs-not-caught is measured. This matches D-01's scope.
- Threat T-24-04 (accepted): `--only <unknown id>` visits nothing and prints GREEN; `npm run check` never passes `--only`.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs
- FOUND: fcf31567 (ancestor of HEAD)
