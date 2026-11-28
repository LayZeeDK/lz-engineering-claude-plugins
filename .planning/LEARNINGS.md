# Learnings rollup

## phase-22.1 decisions result.json is the done marker; the CLI's JSON goes to raw/

The harness writes `result.json` only for a finished, accepted run; the CLI's own plugin-eval JSON goes to
`raw/plugin-eval.json`, and a usage-limit stop writes `raw/refused.txt` and no result. A run's state is then read from
the folder alone: done, died, or new.

**Rationale:** resume and rerun must never mistake a half-written or limit-stopped run for a finished one.
**Source:** 22.1-01-SUMMARY.md

## phase-22.1 decisions The case tree covers the case roots, not all of evals/

`casesTree` is `<HEAD:evals/lz-tdd>+<HEAD:evals/lz-tdd-apply>`, and the uncommitted-case refusal checks only those two
roots.

**Rationale:** run sets live in `evals/results/`, so committing a RESULTS.md must not change a run's case tree or
block the next run.
**Source:** 22.1-02-SUMMARY.md

## phase-22.1 decisions Every slim run is offline, with Bash-only apply rules

Slim runs always pass `--offline`; apply suites allow `Bash(cd:*)` and `Bash(grep:*)` and drop the PowerShell rules.

**Rationale:** Lars, 2026-11-25, "1: OK" to always-on offline permissions; a fixed allow list makes runs comparable.
**Source:** 22.1-05-SUMMARY.md

## phase-22.1 decisions srvx installs from a committed npm lockfile, not pnpm

The srvx recipe removes the pnpm files, rewrites `pnpm <script>` to `npm run <script>`, and installs from a committed,
sha256-pinned npm lockfile with `npm ci --ignore-scripts`; `@types/node` is pinned so the template typechecks.

**Rationale:** one install path, checked before any paid run, with no install scripts.
**Source:** 22.1-08-SUMMARY.md, 22.1-SECURITY.md (T-22.1-33)

## phase-22.1 decisions A phase may close below a 100% mutation score; the milestone may not

Phase 22.1 closed at 77.43; heavy Stryker runs moved to the nine-shard `Evals mutation` CI workflow.

**Rationale:** Lars, 2026-11-28: "1: The end result of milestone must have a 100% mutation test score. Heavy mutation
test runs should be delegated to CI." Local runs never got past the dry run under peer load.
**Source:** 22.1-VALIDATION.md, .planning/STATE.md Pending Todos

## phase-22.1 lessons A grader that cannot fail records nothing

`asked-outside` was planned as `tool_used` with `min: 0` and no `max`, which passes on every run; it became `min: 1`.
The check-cases lint now needs a fixture per grader whose pass evidence passes and whose fail evidence fails.

**Context:** found while writing the known-fail fixture (D-14).
**Source:** 22.1-03-SUMMARY.md

## phase-22.1 lessons `npm run` under `fnm exec` runs the vite-plus Node, not the requested one

Inside `npm run` and `npm exec`, `node` resolved to the vite-plus Node 26 whatever `fnm exec --using` selected.
Version checks must call `node` directly under `fnm exec`.

**Context:** Task 3 verification of the Node 22 and 24 checks.
**Source:** 22.1-01-SUMMARY.md

## phase-22.1 lessons Check the shared lock before every test run, not once per task

Plan 09's executor checked the heavy lock before Task 1 only; three later test runs overlapped a peer's
timing-sensitive benchmark slot.

**Context:** shared machine with several sessions running timing-sensitive work.
**Source:** 22.1-09-SUMMARY.md

## phase-22.1 lessons A probe can corrupt a shared template

A fixer's probe ran `pnpm lint` inside the shared srvx template, which moved its node_modules aside and reinstalled
without the pinned lockfile. `buildTemplate` reuses the folder, so it had to be deleted and rebuilt (Lars approved).

**Context:** fix round 2, after Plan 09.
**Source:** .planning/afk/afk-run-2026-11-25.md (rows 15:00Z and 15:25Z)

## phase-22.1 lessons A finding cannot be deferred to a plan whose decisions forbid the change

WR-09, IN-16, IN-05 and IN-08 were deferred to Plan 23-08, whose D-09 forbids grader edits there. Verifier pass 4
caught it; fix round 2 closed all four in 22.1.

**Context:** closing review findings before the phase transition.
**Source:** 22.1-VERIFICATION.md, 22.1-REVIEW.md ("Fix round 2: deferred findings")

## phase-22.1 lessons A green mutation CI run does not prove the score

`stryker.config.ts` sets `thresholds.break: null`, so the nine green shards prove only that Stryker ran. Read the score
from the reports, and set `break: 100` once it reaches 100.

**Context:** validation audit.
**Source:** 22.1-VALIDATION.md

## phase-22.1 patterns Spawn with an argument array and log child output to raw/

Every spawn takes an argument array (no `shell:`); child output goes to `raw/<log>.stdout.txt` and `.stderr.txt`.

**When to use:** any harness code that runs the CLI, git, or third-party builds.
**Source:** 22.1-01-SUMMARY.md, 22.1-SECURITY.md (T-22.1-05)

## phase-22.1 patterns A toolchain seam keeps template tests offline

`Toolchain` (install, vitest) is replaceable, so template unit tests run without network; the real build is the free
end-to-end check.

**When to use:** code that installs or runs third-party projects.
**Source:** 22.1-02-SUMMARY.md

## phase-22.1 patterns Split a paid run into lock parts sized from measured rates

Paid runs book timing-sensitive lock slots, each part sized from measured run rates plus a quarter and kept under the
30-minute cap, using `rerun` on named new run folders.

**When to use:** paid or timing-sensitive eval runs on the shared machine.
**Source:** 22.1-04-SUMMARY.md, 22.1-06-SUMMARY.md, 22.1-08-SUMMARY.md

## phase-22.1 patterns Table-test every committed grader over input shapes, with a timing bound

grade.test.ts reads every apply case's committed grader and checks it against several command shapes, plus a timing
test at 160k characters; it caught a quadratic regex (R12, 13 s to 26 ms after the fix).

**When to use:** regex graders over model transcripts.
**Source:** 22.1-09-SUMMARY.md, 22.1-SECURITY.md (R12)

## phase-22.1 surprises The CLI deleted its sandbox and trace before exiting

`claude plugin eval` removed its sandbox, and the trace with it, before it exited; the harness now passes
`--keep-temp`, copies both traces, then removes the kept sandbox.

**Impact:** without the fix no run had a trace to grade from.
**Source:** 22.1-04-SUMMARY.md

## phase-22.1 surprises The harness's own guard killed eval.ts three times

A lock guard parsed `..., pid N` as the slot end; PowerShell's `UtcNow -ge $null` is true, so it stopped parts as soon
as anyone queued. A peer's `taskkill` was suspected first, wrongly.

**Impact:** three dead runs during the paid baseline before the guard was fixed.
**Source:** 22.1-08-SUMMARY.md

## phase-22.1 surprises The first CI run failed on every job for four separate reasons

CRLF checkouts on Windows runners, a record read from an unpublished commit, the Windows-only npm-cli path, and an
unbuilt lz-node-test dist.

**Impact:** a quick task (261128-ghr) to make the check portable before CI could stand in for local heavy runs.
**Source:** .planning/quick/261128-ghr-make-the-tools-evals-check-portable-to-c/ (PLAN and SUMMARY)

## phase-22.1 surprises tpp-recall did not reproduce

The recorded 13/13 cell reproduced 10/13, outside its Wilson interval; EVH-09 passed only by Lars's rulings.

**Impact:** the reproduction gate cannot be read as green for that cell.
**Source:** 22.1-06-SUMMARY.md, 22.1-VERIFICATION.md
