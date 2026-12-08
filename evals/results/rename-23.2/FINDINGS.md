# Run set rename-23.2: findings

The trigger check of the TDDux rename (phase 23.2). It measures whether the renamed skill names, and the renamed
sibling mentions in every description, change which skill fires. One arm runs at the post-rename ref
`acc5b6ba52becda4d7c5fdb5623d6ee93fb150b3`; each cell is compared with recorded cells from earlier run sets, carried
under the new suite and grader names (RESEARCH "Trigger check").

Approval: Lars, 2026-12-07, verbatim: "1-3: OK", where item 3 was the trigger check on core set (a) with a cap of
35 USD (23.2-AFK-LOG.md). That approval covers the paid run of plan 12. Plan 11 prepared the run set and ran only the
free stub dry run below; no paid session started.

`eval.ts aggregate` rewrites RESULTS.md from the runs, so notes about this run set live in this file.

## Run set

Core set (a): 29 cases, 232 runs, 5 Sonnet 5.5 and 3 Opus 5.5 runs a case, all cells at the same ref.

| Cell | Suite and cases | Cases | Runs | Record source |
|------|-----------------|-------|------|---------------|
| base-refactor | trigger-tddux-refactor 01-05 (fire baseline) | 5 | 40 | trigger-lift-23.1.1 a-base, ref d19ef14a, RESULTS.md lines 113-118 |
| base-red | trigger-tddux-red 01-05 (fire baseline) | 5 | 40 | after-23 after, ref fdf02b49, RESULTS.md lines 56-62 (description changed 23.1) |
| base-tpp | trigger-tddux-tpp 01-05 (fire baseline) | 5 | 40 | after-23 after, ref fdf02b49, RESULTS.md lines 48-54 (description changed 23.1) |
| routing | routing c1-c9 | 9 | 72 | after-23 after, ref fdf02b49, RESULTS.md lines 40-47 (description changed 23.1) |
| ws-refactor | trigger-tddux-refactor-ws 02, 03 | 2 | 16 | trigger-lift-23.1.1 a-ws, ref d19ef14a, RESULTS.md lines 166-173 |
| advice | advice-only red, refactor, tpp | 3 | 24 | trigger-lift-23.1.1 chosen-advice, ref d19ef14a, RESULTS.md lines 351-362 (body text changed 23.1.1-10, listing unchanged) |
| **Total** | | 29 | 232 | 46 records |

Each record's label names its source file and line. The fire baseline records carry only the graders of the fire
cases (skill-fired and the sibling-quiet graders); the quiet grader of the baseline quiet cases has no record here,
because the core set leaves the quiet cases out. The base-red Opus records count 17 runs: after-23 rechecked one case
at 5 runs.

Descriptions: at d19ef14a all four skill descriptions equal HEAD's after the name map; at fdf02b49 the red and tpp
descriptions do, the refactor and coach descriptions do not (RESEARCH "Which records are comparable"), so those
records carry "(description changed 23.1)".

## Decision rule (fixed before the run)

Written and committed before any paid run of this run set; plan 12 applies it by script to the aggregate's output.

1. For each record (cell, model, suite, grader), `eval.ts aggregate` compares the run's reproduced k/m with the
   record's 95% Wilson interval (`tools/evals/aggregate.ts` `wilson` and `compare`) and prints `inside` or `outside`.
2. A verdict is **outside below** when the reproduced share k/m is below the interval's lower bound. The aggregate
   prints no direction, so the script reads it from the counts.
3. An outside-below verdict on `skill-fired`, on `owner-fired`, or on any grader whose name contains `quiet`
   (`sibling-quiet-tddux-*`, `quiet-tddux-*`, `coach-quiet`) is a **regression to report to Lars**, with the record,
   both counts and the interval.
4. The other advice-only graders (`named-recommendation`, `no-edit`, `no-report-line`, `no-write`) are reported and
   do not decide.
5. An outside-above verdict is reported and is not a regression.
6. A case the aggregate lists in recheck.json (it passes on Sonnet and fails on Opus) reruns on Opus at 5 runs before
   its verdicts count; the verdicts are read from the aggregate after the recheck.
7. Power: 38 comparisons decide (46 records less the 8 advice-only records of rule 4). With 5 Sonnet and 3 Opus runs
   a case, an inside verdict is weak evidence of no change, and chance alone can put a comparison outside below; the
   report gives each deciding verdict with its counts, and Lars decides what a regression means for the release.

## Comparability

Checked with a scratch script before the run: for every case of the run set, `prompt.md` at the run's ref
(acc5b6ba) equals `prompt.md` at the record's ref after plan 08's ordered content map (protections, then entries
1-14 of 23.2-08-PLAN.md), with the old path `evals/lz-tdd/<suite>/<case>/prompt.md` read by `git show`.

- Prompts: 29 checked, 29 equal, 0 different. No record is dropped.
- Grader files of the recorded graders, for information: 97 checked, 97 equal, 0 different.
- Positive control, the same check without the map: 28 of 29 prompts and 85 of 97 grader files differ, so the check
  can fail.

Refs compared: d19ef14a for base-refactor, ws-refactor and advice; fdf02b49 for base-red, base-tpp and routing.

## Parts

Every part is a heavy-lock part of at most 30 minutes (Lars, 2026-11-30). Plan 12 starts each part with
`node tools/evals/eval.ts run evals/results/rename-23.2 --concurrency <c> --heavy-lock <path to heavy-lock.ts>
--lock-owner <owner> --lock-minutes <booked> --lock-note "part <k> of 3"`, passing `--heavy-lock` and `--lock-owner`
every time, as the lars-shared-machine skill requires; the run set sets no `timing`, so the slot is a plain heavy
one. `run` starts every run that has no folder yet, so before part k the run-set.json on disk holds only the cells
(and their records) of parts 1 to k, in the committed order, as trigger-lift-23.1.1 did; the committed file lists
the cells in part order.

Rates: unscaffolded trigger runs 6.6 s a run at c=3 (trigger-lift-23.1.1 plan 07 part 1: 80 runs in 8.8 minutes,
about 20 s a run per worker); scaffolded trigger runs 8.7 s a run at c=3 (plan 07 part 2: 32 runs of
trigger-lz-refactor-ws, about 26 s a run per worker). advice-only is scaffolded too and is booked at the scaffolded
rate (it measured faster: 24 runs in 1.9 minutes, 23.1.1 plan 08 part 5). routing has no measured rate of its own and
is booked at the unscaffolded rate. Booked minutes = runs x seconds a run per worker / c / 60 x 1.25, rounded up, at
most 30. These rates replace the 15 s a run per worker of the older formula: at 15 s, plan 07's part 1 used 8.8 of 9
booked minutes.

Prices: each suite at its own measured cost. trigger-tddux-refactor 4.81 USD for 40 (a-base); trigger-tddux-red and
trigger-tddux-tpp 0.12 USD a run (RESEARCH estimate from a-base); routing 0.12 USD a run; trigger-tddux-refactor-ws
2.16 USD for 16 (a-ws); advice-only 2.30 USD for 24 (chosen-advice).

| Part | Cells | Runs | c | Minutes booked | Priced USD |
|------|-------|------|---|----------------|------------|
| 1 of 3 | base-refactor, base-red, base-tpp | 120 | 3 | 17 (120 x 20 s / 3 / 60 = 13.3, x 1.25 = 16.7) | 14.41 |
| 2 of 3 | routing | 72 | 3 | 10 (72 x 20 s / 3 / 60 = 8.0, x 1.25 = 10.0) | 8.64 |
| 3 of 3 | ws-refactor, advice | 40 | 3 | 9 (40 x 26 s / 3 / 60 = 5.8, x 1.25 = 7.2, rounded up to 8; booked 9 for scaffold start-up) | 4.46 |
| **Total** | 6 cells | 232 | | 36 | 27.51 |

If the load sample before a part gives c below 3, recompute the booking with the same formula; at c=1 part 1 books
42 minutes, above 30, so it splits into one part per cell (40 runs, 17 minutes each) before it starts.

Budget check before each part (the 23.1.2 rule, each suite at its own measured cost): spent + 1.10 x ratio x (this
part + listed rechecks + later parts) <= 35, where ratio is measured spend over priced spend so far (1.000 before
part 1). A listed recheck run is priced at one Opus run of its suite: 0.145 USD for a trigger suite, 0.165 USD for a
scaffolded one (23.1.1-07-SUMMARY.md, recheck worst case).

| Before | Check (at priced spend, ratio 1.000, no listed recheck) | Result |
|--------|---------------------------------------------------------|--------|
| Part 1 | 0.00 + 1.10 x 1.000 x (14.41 + 0.00 + 13.10) = 30.26 | <= 35: PASS |
| Part 2 | 14.41 + 1.10 x 1.000 x (8.64 + 0.00 + 4.46) = 28.82 | <= 35: PASS |
| Part 3 | 23.05 + 1.10 x 1.000 x (4.46 + 0.00) = 27.96 | <= 35: PASS |
| Recheck part, if any | spent + 1.10 x ratio x listed rechecks | <= 35 to run |

Plan 12 writes each line again with the measured spend, ratio and listed rechecks before the part starts, and stops
on a FAIL. Part 1 passes with any ratio up to 1.157 (35 / (1.10 x 27.51)).

### Plan 12, part by part

Each budget line is written before its part starts; the result line follows when the part ends. Times are UTC.

- Part 1 budget (2026-12-08 08:25Z): spent 0.00, ratio 1.000, this part 14.41, listed rechecks 0.00 (none), later
  parts 13.10; 0.00 + 1.10 x 1.000 x 27.51 = 30.26 <= 35: PASS. Load sample: busy cores 0.5 of 12, 7.9 GB free;
  c = min((7.9 - 4) / 1.0 GB a unit (measured in trigger-lift-23.1.1 plan 07 part 1: 13.1 to 10.2 GB free at c=3) = 3,
  12 - 0.5 - 1 = 10, harness 3) = 3; booked 17 minutes.
- Part 1 result: slot 08:23:53Z to 08:34:20Z, 10.5 of 17 booked minutes, released by the CLI; exit 0; 120 of 120
  result.json files; no trace with `is_error` true. Load 1.5 minutes in: 5.6 GB free (above the 4 GB floor), about
  1.0 GB a unit. Measured spend 13.17 USD (base-refactor 5.18, base-red 4.02, base-tpp 3.97) against 14.41 priced:
  ratio 0.914. Rate at c=3: 120 runs in 10.5 minutes, 5.2 s a run. `aggregate` exit 0, `crosscheck` exit 0
  (360 agree, 0 disagree, 0 unchecked). recheck.json lists base-red/claude-opus-5-5/trigger-tddux-red-01 at 5 runs
  (2 more Opus runs, which the next `run` starts). Rule script on part 1: 18 records, 18 deciding, 1 regression
  (base-red Sonnet skill-fired, below), 3 outside above.

## Notes

None before the run; plan 12 adds what the run finds.
