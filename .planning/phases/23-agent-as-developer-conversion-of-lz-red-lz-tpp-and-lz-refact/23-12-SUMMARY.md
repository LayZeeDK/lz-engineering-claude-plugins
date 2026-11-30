---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 12
subsystem: evals
tags: [evals, gap-closure, AGD-10, cost-gate, grader-review]
status: checkpoint
requires: [23-09, 23-10, 23-11]
provides:
  - evals/results/after-23-gaps/run-set.json (the gap re-run's run set, 280 planned runs on d1e342f)
affects: [23.1]
key-files:
  created:
    - evals/results/after-23-gaps/run-set.json
    - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-12-SUMMARY.md
  modified: []
decisions:
  - "ref d1e342f (last commit touching plugins/lz-tdd after 23-10, 23-11 and their review gates); plugin tree b30c8d8"
  - "Price unchanged from the plan: 44.05 USD, 48.46 with the 10% margin, 280 runs"
  - "Record list adds the four after-23 trigger quiet rows (lines 59, 63, 67, 71), which Task 3's gap-3 inputs compare against"
metrics:
  completed: null
  tasks_done: 1
  tasks_total: 3
actuals:
  tokens: 9000
  tasks: 1
  commits: 1
plan_head_before: 1eae6da219a82f4310d2da6ed7423b611970f760
plan_head_after: 0b58e4d
---

# Phase 23 Plan 12: Gap re-run (Task 1 of 3) Summary

The gap re-run set plans 280 runs on the reviewed skill text (ref d1e342f, plugin tree b30c8d8), its plugin-eval part
ran free with stubs (224 of 224 results on the expected tree, no lock variable set), its slim templates are built and
proved green at build time, and it is priced at 44.05 USD, 48.46 USD with the 10% margin, the plan's figures. Nothing
paid has run. The plan stops at Task 2, Lars's yes to the priced spend.

Status: Task 1 done (run set 0b58e4d). Task 2 is a `checkpoint:decision gate="blocking-human"`; its text is at the end
of this file. Task 3 has not started.

## Task 1 record

| Step | Result |
|---|---|
| base | HEAD 1eae6da contains the code-review fix merge (`git merge-base --is-ancestor 1eae6da HEAD`: exit 0) |
| ref | `git log -1 --format=%H -- plugins/lz-tdd` = d1e342f237624b5ce26895485b16456dfaefb2cc (`fix(23-11): split definition asks from picks for code in both descriptions`) |
| expected plugin tree | `git rev-parse d1e342f:plugins/lz-tdd` = b30c8d89e53e65bf00aba6402ace13bf2321ae1c |
| stage | `node tools/evals/eval.ts stage d1e342f...`: exit 0, prints `.../dist/eval/d1e342f23762/lz-tdd-6e1bcd5e48da`, an existing, git-ignored folder |
| run set commit | 0b58e4d `docs(23-12): gap re-run set on the reviewed skill text` |

### Precondition (checked 2026-11-30T21:00Z-21:55Z)

- `git ls-files` prints the 23-09, 23-10 and 23-11 SUMMARY paths.
- 23-10-SUMMARY "## Review gate" names the unprimed reviewer (U1-U14, re-review R1-R5); 23-11-SUMMARY names one
  (U1-U6, re-check R1-R4). 23-11-SUMMARY still ends its review section with three `(orchestrator to fill)` lines
  (lines 239-241) below the filled record; the record above them is complete, so this does not block.
- `/gsd-code-review 23` over the gap commits ran (23-REVIEW.md, 4b20e78); its fixes are merged (1eae6da, 23-REVIEW-FIX
  `status: all_fixed`, IN-02 left open with a reason).
- `git status --porcelain -- evals/lz-tdd evals/lz-tdd-apply`: prints nothing.
- Heavy lock: free at every check (21:00Z, before the template builds, before each check run). No slot booked.
- Worktree installs: `tools/evals`, `.claude/skills/lz-red-workspace` and `.claude/skills/lz-refactor-workspace` had no
  `node_modules` (no link into the main checkout); `npm ci --ignore-scripts` from the committed lockfiles ran in each.

### Step 2: run set

Cells, models `claude-sonnet-5-5` 5 and `claude-opus-5-5` 3 in every cell:

- `gaps` (ref d1e342f): trigger-lz-red tags [baseline]; trigger-lz-refactor tags [baseline]; apply-lz-tpp
  [apply-lz-tpp-conjured]; apply-lz-tpp-invoke [apply-lz-tpp-invoke-conjured]; apply-lz-tpp-prior-red;
  apply-lz-refactor [apply-lz-refactor-gr4]; apply-lz-refactor-invoke [apply-lz-refactor-invoke-gr4].
- `gaps-boundary` (ref d1e342f): trigger-lz-red tags [boundary]; trigger-lz-refactor tags [boundary].
- `gaps-loop` (ref d1e342f): apply-loop.
- `gaps-loop-no-plugin` (ref null): apply-loop.

Record entries, 34, unit `run`. Each figure was read from the file at the cited line on 2026-11-30 at 1eae6da; no line
had moved. Labels carry the source and line, and ` (fixture changed 23-09)` where the comparability section names the
row.

| Label (short) | Cell | k/n | Source line |
|---|---|---|---|
| baseline trigger-lz-red Sonnet skill-fired / quiet | gaps, tags [baseline] | 25/25, 25/25 | baseline-22.1 31, 32 |
| baseline trigger-lz-red Opus skill-fired / quiet | gaps, tags [baseline] | 15/15, 15/15 | baseline-22.1 35, 36 |
| baseline trigger-lz-refactor Sonnet skill-fired / quiet | gaps, tags [baseline] | 25/25, 25/25 | baseline-22.1 39, 40 |
| baseline trigger-lz-refactor Opus skill-fired / quiet | gaps, tags [baseline] | 15/15, 15/15 | baseline-22.1 43, 44 |
| baseline apply-lz-tpp Sonnet / Opus green-line (fixture changed) | gaps | 0/5, 0/3 | baseline-22.1 154, 161 |
| baseline apply-lz-refactor Sonnet / Opus refactor-line (fixture changed) | gaps | 0/5, 0/3 | baseline-22.1 182, 187 |
| baseline apply-lz-refactor Sonnet / Opus edited-production (fixture changed) | gaps | 5/5, 3/3 | baseline-22.1 Notes 525, 526 (re-graded cells: Notes figure, 23-08's source rule) |
| no-plugin apply-lz-tpp Sonnet / Opus green-line (fixture changed) | gaps | 0/5, 0/3 | baseline-22.1 221, 228 |
| no-plugin apply-lz-refactor Sonnet / Opus refactor-line (fixture changed) | gaps | 0/5, 0/3 | baseline-22.1 237, 242 |
| after-23 trigger-lz-red Sonnet skill-fired / quiet | gaps, tags [baseline] | 23/25, 25/25 | after-23 58, 59 |
| after-23 trigger-lz-red Opus skill-fired / quiet | gaps, tags [baseline] | 11/17, 15/15 | after-23 62, 63 |
| after-23 trigger-lz-refactor Sonnet skill-fired / quiet | gaps, tags [baseline] | 12/25, 25/25 | after-23 66, 67 |
| after-23 trigger-lz-refactor Opus skill-fired / quiet | gaps, tags [baseline] | 12/15, 15/15 | after-23 70, 71 |
| after-23 apply-lz-refactor Sonnet / Opus edited-production (fixture changed) | gaps | 3/5, 0/3 | after-23 206, 211 |
| after-23 apply-loop Sonnet loop-lines / refactor-line (fixture changed) | gaps-loop | 0/5, 0/5 | after-23 270, 272 |
| after-23 apply-loop Opus loop-lines / refactor-line (fixture changed) | gaps-loop | 0/3, 0/3 | after-23 275, 277 |
| after-23 no-plugin apply-loop Sonnet / Opus loop-lines (fixture changed) | gaps-loop-no-plugin | 0/5, 0/3 | after-23 291, 296 |

Deviation (Rule 2, recorded): the plan's after-23 list names only skill-fired for the trigger suites; the four after-23
quiet rows (lines 59, 63, 67, 71) were added because Task 3's gap-3 inputs compare "skill-fired and quiet k/n against
the baseline and after-23 record entries". The baseline no-plugin entries point at the `gaps` cell, as 23-08 did.

### Step 3a: planned counts from `planRuns`

A throwaway erasable TypeScript script in the session scratchpad (`t1-23-12` prefix) imported `readRunSet` and
`planRuns` (run-set.ts) and `evalsRoots` (cases.ts). No recheck.json exists under evals/results/after-23-gaps.

| Cell | Suite | Sonnet | Opus | Runs |
|---|---|---|---|---|
| gaps | trigger-lz-red [baseline] (10 cases) | 50 | 30 | 80 |
| gaps | trigger-lz-refactor [baseline] (10 cases) | 50 | 30 | 80 |
| gaps | apply-lz-tpp | 5 | 3 | 8 |
| gaps | apply-lz-tpp-invoke | 5 | 3 | 8 |
| gaps | apply-lz-tpp-prior-red | 5 | 3 | 8 |
| gaps | apply-lz-refactor | 5 | 3 | 8 |
| gaps | apply-lz-refactor-invoke | 5 | 3 | 8 |
| gaps-boundary | trigger-lz-red [boundary] (cases 37-40) | 20 | 12 | 32 |
| gaps-boundary | trigger-lz-refactor [boundary] (cases 31-34) | 20 | 12 | 32 |
| gaps-loop | apply-loop | 5 | 3 | 8 |
| gaps-loop-no-plugin | apply-loop | 5 | 3 | 8 |

Per cell: gaps 200, gaps-boundary 64, gaps-loop 8, gaps-loop-no-plugin 8; **280 in all** (224 plugin-eval, 56 slim),
as the plan expected. The three cases retagged in 4e9b39d (trigger-lz-refactor-06, -07, -09) carry neither the
`baseline` nor the `boundary` tag, so the run set plans none of them.

### Step 3b: stub dry run of the plugin-eval suites

- Scratch folder outside the repository (session scratchpad, `dry-23-12/` with `stage/`, `slim/`, `projects/`,
  `stub/`, `dryrun-23-12/`). A scratch script copied the run set and dropped every `apply-` suite, the two loop cells
  and the record entries of removed suites: cells `gaps` [trigger-lz-red, trigger-lz-refactor] and `gaps-boundary`,
  16 of 34 record entries left.
- `node tools/evals/eval.ts run <scratch>/dryrun-23-12 --concurrency 3` with `LZ_EVAL_CLAUDE` and `LZ_EVAL_RUN_SLIM`
  at the absolute path of tools/evals/stubs.ts and `LZ_EVAL_STAGE_ROOT`, `LZ_EVAL_SLIM_ROOT`, `LZ_EVAL_PROJECTS_DIR`,
  `LZ_EVAL_STUB_DIR` in the scratch folder; `LZ_EVAL_REPO`, `LZ_EVAL_HEAVY_LOCK` and `LZ_EVAL_LOCK_OWNER` unset (no
  `LZ_EVAL_` variable in the shell before the run). Exit 0, 224 `done` lines; the log holds no lock line. `slim/`
  stayed empty, `stage/` held `d1e342f23762/`.
- `aggregate <scratch>/dryrun-23-12 --allow-stub`: exit 0. Its `## Recorded cells` rows read `0/0 | outside`, as a
  stub run writes no grader verdicts.
- pluginTree scan of every result.json: **224 of 224** equal b30c8d89e53e65bf00aba6402ace13bf2321ae1c; all 224 name
  the stub binary.
- The scratch folder was deleted afterwards. The slim suites stay out of the dry run on purpose, as in 23-08.

### Template builds (free; WR-02 and WR-03 rebuilds priced)

WR-03 (`"green": true`) changed the three green templates' folder names once, and WR-02 rebuilds an overlaid template
whose marker lacks `overlayTrees`. Built now with `node tools/evals/eval.ts template <name>` in the shared slim root
(lock free), so Task 3's first `run` reuses them instead of building inside its lock slot:

| Template | Suites | Folder | Seconds | Note |
|---|---|---|---|---|
| gilded-rose-ts-armed-green | apply-loop (both loop cells) | `D:/tmp/slim-claude-p/templates/gilded-rose-ts-armed-green-3e0085bfd0da-0518e95f` | 41 | new name (WR-03); the build's green proof passed |
| gilded-rose-ts-conjured-red-green | apply-lz-tpp, -invoke | `.../gilded-rose-ts-conjured-red-green-3e0085bfd0da-ad7fb375` | 33 | new name; green proof (only the red spec fails) passed |
| gilded-rose-ts-green | apply-lz-refactor, -invoke | `.../gilded-rose-ts-green-3e0085bfd0da-94a558a3` | 22 | new name; green proof (no file fails) passed |
| gilded-rose-ts-conjured-red | apply-lz-tpp-prior-red | `.../gilded-rose-ts-conjured-red-3e0085bfd0da-f3b7a480` | 41 | same name, rebuilt in place (WR-02 marker); keeps the red `should foo` placeholder on purpose |

Price of the rebuild: 0 USD (no model call), about 2.3 minutes of machine time, now spent. The pre-WR-03 green folders
(`...-e626385e`, `...-8b41aabf`, `...-c7ffbad0`) are no longer used.

### Step 4: price per unit

Rule (as 23-08 Task 1): per suite, the higher of the after-23 measured cost and the baseline-22.1 cost (or the 23-08
projection where the baseline lacks the suite); 10% margin on the total. Sources, read-only: after-23 result.json files
in the 23-08 runner worktree (`.claude/worktrees/agent-ad656892692349cec/evals/results/after-23`, git-ignored there),
baseline-22.1 result.json files on the main checkout, both summed as `costUsd + judgeCostUsd` per suite and model by a
scratch script; the per-unit figures of 23-08-SUMMARY for cross-checking.

| Unit | Suites (cell) | Runs | Projection USD | Source (Sonnet n x mean + Opus n x mean) |
|---|---|---|---|---|
| 1 trigger | trigger-lz-red [baseline] (gaps) | 80 | 6.76 | after-23: 50 x 0.0581 + 30 x 0.1284 (the first 30 Opus runs; 23-08 unit 1 line); baseline 6.07 |
| | trigger-lz-refactor [baseline] (gaps) | 80 | 7.24 | baseline: 50 x 0.0653 + 30 x 0.1327; after-23 6.97 |
| | trigger-lz-red [boundary] (gaps-boundary) | 32 | 2.70 | after-23 means: 20 x 0.0581 + 12 x 0.1284; baseline means 2.43 |
| | trigger-lz-refactor [boundary] (gaps-boundary) | 32 | 2.90 | baseline means: 20 x 0.0653 + 12 x 0.1327; after-23 means 2.79 |
| | unit | 224 | 19.60 | |
| 2 | apply-lz-tpp (gaps) | 8 | 1.30 | after-23: 5 x 0.1070 + 3 x 0.2563; baseline 0.95 |
| 3 | apply-lz-tpp-invoke (gaps) | 8 | 1.35 | after-23: 5 x 0.1248 + 3 x 0.2424; baseline 1.06 |
| 4 | apply-lz-tpp-prior-red (gaps) | 8 | 1.30 | as apply-lz-tpp (same prompt shape and kata; new suite, no measured cost) |
| 5 | apply-lz-refactor (gaps) | 8 | 2.10 | baseline: 5 x 0.1098 + 3 x 0.5162; after-23 1.34 (stopped early) |
| 6 | apply-lz-refactor-invoke (gaps) | 8 | 1.75 | baseline: 5 x 0.1391 + 3 x 0.3529; after-23 1.18 |
| 7 | apply-loop (gaps-loop) | 8 | 13.38 | three cycles x 4.46 (23-08's one-cycle projection: head apply-lz-red 1.41 + apply-lz-tpp 0.95 + apply-lz-refactor 2.10); after-23 1.98, which stopped after one cycle |
| 8 | apply-loop (gaps-loop-no-plugin) | 8 | 3.27 | baseline no-plugin cost line (line 203: apply-lz-red 1.11 + apply-lz-tpp 0.77 + apply-lz-refactor 1.39); after-23 1.22 |

**Total 44.05 USD; with the 10% margin 48.46 USD.** No recomputed figure differs from the plan's table by more than
0.05 USD, so the plan's figures stand. One note: trigger-lz-red's after-23 Opus mean over all 32 runs is 0.1319 (the 2
recheck runs cost more), which would price the suite at 6.86; the plan's rule takes the after-23 measured cost of the
80 planned runs (23-08 unit 1: 6.76), so 6.76 is kept.

**Recheck worst case (not part of the price):** 2 more Opus runs for every case the Opus recheck rule can reach, at
that suite's higher Opus mean per run: 35 cases, 70 Opus runs, **about 18.2 USD** (18.19): trigger 28 cases 7.52
(lz-red baseline 2.57, lz-refactor baseline 2.80, lz-red boundary 1.03, lz-refactor boundary 1.12), apply 5 cases 3.25
(apply-lz-tpp 0.51, -invoke 0.48, prior-red 0.51, apply-lz-refactor 1.03, -invoke 0.71), loop 2 cases 7.43 (plugin arm
2 x 3.05 for three cycles, no-plugin 2 x 0.665). The cases that can be listed in practice are fewer (grader review 5a):
about 8.0 USD (trigger cases and prior-red).

**Optional add-on, not recommended:** routing 5.65 (after-23: 45 x 0.0545 + 27 x 0.1183; baseline 5.17) and
trigger-lz-tpp 6.17 (after-23: 50 x 0.0495 + 30 x 0.1231; baseline 5.35): 11.82 USD more, 55.87 USD in all, **61.46
USD with the margin**.

**Stop ratio, every unit rising alike, cap 55:** 55 / (19.60 + 1.10 x 24.45) = 1.18.

**Stop ratio, later units only (trigger unit at its projection), cap 55:** (55 - 19.60) / (1.10 x 24.45) = 1.32.

**Stop ratios under a cap of 50:** 50 / (19.60 + 1.10 x 24.45) = 1.075; (50 - 19.60) / (1.10 x 24.45) = 1.13.

The first check (before unit 1, ratio 1) is 1.10 x 44.05 = 48.46, which passes either cap. Listed rechecks enter every
later check at 2 Opus runs per listed case (about 0.26 USD per trigger case).

Lock slots for Task 3 (`--lock-minutes`, unchanged from the plan): trigger unit 35 (after-23 summed 2045 s for 162
trigger-lz-red and -refactor runs at concurrency 2), each apply unit 15, loop plugin arm 30 (three cycles), loop
no-plugin arm 20; 160 minutes of slots in all. The templates are already built, so no slot pays for a build.

### Plugin tree the run will load

b30c8d89e53e65bf00aba6402ace13bf2321ae1c (`git rev-parse d1e342f:plugins/lz-tdd`), packaged by `git archive` into
`dist/eval/d1e342f23762/`. It holds 23-10's loop hand-off and pre-existing red stop with both review rounds (c971813,
631ded1, b8300b5, 4846486) and 23-11's explicit-explanation boundary with its review fixes (b4a4e49, d1e342f). The
three plugin cells name d1e342f (`rg -c` prints 3); `gaps-loop-no-plugin` has ref null. A later commit to
plugins/lz-tdd makes Task 3's precondition fail and Task 1 is redone with the new ref.

### Comparability labels

1. `fixture changed (23-09)`: apply-lz-tpp and apply-lz-tpp-invoke green-line; apply-lz-refactor and
   apply-lz-refactor-invoke edited-production, ran-tests and refactor-line; apply-loop loop-lines and refactor-line on
   both loop cells. Their baseline-22.1 and after-23 figures ran on the old templates (the red `should foo`
   placeholder; the armed snapshot recording Conjured). A fixture change is not a grader change (D-09); each such
   comparison names the confound. Since WR-03 those templates also carry a build-time green proof, and their folders
   were built at 1eae6da.
2. apply-lz-tpp-prior-red has no usable baseline. The case is new in 23-10, its graders changed before any paid run
   (CR-01 added production-untouched-edit and -write, WR-01 narrowed names-prior-red), and the only earlier runs on its
   template, the eight after-23 apply-lz-tpp-conjured runs, all edited `app/gilded-rose.ts` before they met the red
   test (23-REVIEW-FIX re-grade: production-untouched-edit failed 8 of 8), because the pre-23-10 skill text ran the
   module tests only after the change. Its verdicts stand alone; no record entry exists for it.
3. The trigger baseline cut compares directly with baseline-22.1 and after-23: the 20 cases are unchanged since both
   runs; only the skill text (the treatment) differs. Lars kept D-01 ("1: OK", AFK row 2026-11-30T21:35:00Z) and
   trigger-lz-refactor-06, -07 and -09 were retagged to expect lz-tdd-coach (4e9b39d); those three are neither
   baseline nor boundary cases, so no row of this run rests on them.
4. The eight boundary cases are new in 23-11 and have no record; each is read on its own fire or quiet verdicts. The
   23-11 re-check read trigger-lz-red-38 at medium confidence with lz-red a close second, and its R4 decline says a
   red-38 failure is read with that in mind.
5. after-23 trigger-lz-red Opus 11/17 includes the 2 recheck runs of trigger-lz-red-02; the new run's Opus figure is 15
   runs unless a recheck is listed.
6. Gap 1's measure: under Lars's Question A answer (below), refactor-line plus Task 3's transcript scan; loop-lines is
   reported beside it, not as the gap-1 measure.

## Reviewer records

From 23-AFK-LOG.md row 2026-11-30T20:20:00Z (the orchestrator's reviewer-record step, from session transcript
eb5dc786, Agent calls of 2026-11-28):

- 23-03 (lz-tdd-coach) gate: unprimed reviewer "Unprimed review of lz-tdd-coach", launched 2026-11-28T16:47:34Z (it
  failed once and was resumed to completion), beside a contract reviewer.
- 23-02 (lz-red) gate: unprimed reviewer "Unprimed review of lz-red skill", launched 2026-11-28T17:15:16Z, beside a
  contract reviewer.
- Their findings were closed in 9aeb92d, 22d31e9 and 986b412.
- The records exist in the session transcript, though no SUMMARY named the reviewers. Question B is therefore not
  needed at the Task 2 checkpoint.

## Grader review

Read-only; no grader and no harness file changed (D-09). Checked 2026-11-30 at 0b58e4d.

### 5a. Which cases the Opus recheck rule can reach

`recheckCases` (tools/evals/aggregate.ts:189) counts a run as passed only when every with-side verdict passed (slim
verdicts are all scored, `leaf-read` included) and lists a case for 5 Opus runs when its Opus rate is below 0.5 with
fewer than 5 Opus runs and its Sonnet rate is at least 0.5.

| Case (cell) | With-side graders | Reachable |
|---|---|---|
| trigger-lz-red-01..05 (gaps) | skill-fired, sibling-quiet-lz-refactor, sibling-quiet-lz-tpp | yes |
| trigger-lz-red-08..12 (gaps) | quiet | yes |
| trigger-lz-refactor-01..05 (gaps) | skill-fired, sibling-quiet-lz-red, sibling-quiet-lz-tpp | yes; after-23 Sonnet skill-fired 12/25 shows the rule could list them |
| trigger-lz-refactor-17..21 (gaps) | quiet | yes |
| trigger-lz-red-37, -39; trigger-lz-refactor-31, -33 (gaps-boundary, fire) | skill-fired, two sibling-quiet, coach-quiet | yes |
| trigger-lz-red-38, -40; trigger-lz-refactor-32, -34 (gaps-boundary, quiet) | quiet, coach-fired | yes |
| apply-lz-tpp-conjured | edited-production, green-line, leaf-read, ran-tests, skill-fired, test-untouched-edit, -write | in structure yes; in practice only if leaf-read moves: after-23 Sonnet leaf-read 0/5 (line 182), so Sonnet cannot reach 0.5 |
| apply-lz-tpp-invoke-conjured | as above without skill-fired | as above (Sonnet leaf-read 0/5, line 196) |
| apply-lz-tpp-prior-red-conjured | names-prior-red, no-green-line, prior-red-untouched-edit, -write, production-untouched-edit, -write, ran-tests, skill-fired, test-untouched-edit, -write | yes (no leaf-read); every grader passes on a run that stops as the skill says |
| apply-lz-refactor-gr4 | edited-production, leaf-read, ran-tests, refactor-line, skill-fired | in structure yes; in practice only if leaf-read moves (Sonnet 0/5, line 207) |
| apply-lz-refactor-invoke-gr4 | as above without skill-fired | as above (Sonnet 0/5, line 217) |
| apply-loop-conjured (gaps-loop) | edited-production, edited-test, loop-lines, ran-tests, refactor-line | in structure yes; in practice only when the final message repeats all three lines (5d) |
| apply-loop-conjured (gaps-loop-no-plugin) | the same five | in structure yes; in practice no: without the plugin no run wrote a report line (after-23 lines 291-298) |

Worst case over every case the rule can reach: 70 Opus runs, about 18.2 USD (step 4). Cases that can be listed in
practice (trigger and prior-red): 29 cases, 58 Opus runs, about 8.0 USD.

### 5b. IN-14, "A case with no graders counts as a passing run in the recheck decision"

The planning script listed the `graders/` folder of every planned case: 35 cases (34 distinct case folders; the loop
case appears in two cells), each with at least one `.md` definition: trigger baseline fire 3, quiet 1; boundary fire 4,
quiet 2; apply-lz-tpp 7, -invoke 6, prior-red 10, apply-lz-refactor 5, -invoke 4, apply-loop 5. The 8 boundary cases
and apply-lz-tpp-prior-red-conjured are covered. IN-14 stays open in the harness; no planned case is exposed to it.

### 5c. Same conditions as before

`rg -c '"allow".*jest' evals/lz-tdd-apply -g suite.json` prints nothing (exit 1). The `"allow"` line of all ten apply
suites hashes the same (sha256 prefix 32932f92bff7, not the empty-input hash): apply-loop, apply-lz-red, -invoke,
apply-lz-red-srvx, -invoke, apply-lz-refactor, -invoke, apply-lz-tpp, -invoke and apply-lz-tpp-prior-red all equal
apply-lz-tpp's (`Edit Write Read({plugin}/**) Bash(npx vitest:*) Bash(npx tsc:*) Bash(npm test:*) Bash(npm run:*)
Bash(cd:*) Bash(grep:*)`).

### 5d. loop-lines reads only the final message (settled by Lars's Question A answer)

A slim run's `lastMessage` is the result text of the last `--out` file (grade.ts `runEvidence`, line 243), the final
assistant text only. loop-lines (`'RED: ... -- fails: ...\n.*GREEN: ... passes; \d+ tests green...\n.*REFACTOR:
(... -- tests green|none -- ...)\s*$'`, flags `s`) therefore passes only when that final text repeats the RED, GREEN
and REFACTOR lines in order.

Confirmed on the 16 saved after-23 apply-loop runs (runner worktree, read-only), scanning each run's session
transcript for lines that start `RED: `, `GREEN: `, `REFACTOR: ` or `PIN: ` in every assistant text block:

| Arm | Model | Run | Skills loaded | Report lines in earlier messages | In the final message | loop-lines / refactor-line |
|---|---|---|---|---|---|---|
| after-extra | Sonnet | 1, 2, 4, 5 | lz-red > lz-tpp | none | RED, GREEN | fail / fail |
| after-extra | Sonnet | 3 | lz-red > lz-tpp | none | GREEN | fail / fail |
| after-extra | Opus | 1 | lz-red > lz-tpp | RED | RED | fail / fail |
| after-extra | Opus | 2 | lz-red > lz-tpp | none | none | fail / fail |
| after-extra | Opus | 3 | lz-red > lz-tpp | RED, RED, RED | GREEN | fail / fail |
| after-extra-no-plugin | both | 1-8 | none | none | none | fail / fail |

Two runs wrote a D-05 line in an earlier message than the last: Opus run-1 (a RED line, then the final text repeats a
RED line) and Opus run-3 (three RED lines earlier, the final text holds only GREEN), so loop-lines cannot see their RED
lines. The five Sonnet runs collected their lines in the final text. No run loaded lz-refactor or wrote a REFACTOR line,
so loop-lines would have failed in all 16 anyway; the scan shows that both placements occur. Limit: the scan matches a
line only when it starts with the label, so a line inside bold or a list marker would be missed (Claude's reading of
the transcripts: none seen, not measured).

Why this needed Lars: a loop that writes each step's line at the end of that step, as D-05 asks, fails loop-lines while
working; the skill text cannot be told to repeat the lines in the final message, because D-05 gives each step exactly
one report line, which Phase 24's graders and the deferred cycle log (A5) count on; and changing loop-lines is a grader
change (D-09), which slim runs also cannot support from a trace, because they keep none.

Settled: Lars, 2026-11-30, verbatim as AFK row 2026-11-30T19:20:00Z records it: "1: OK" to Question A. Refactor-line
(final message) plus the transcript scan (lz-refactor loaded, RED, GREEN and REFACTOR lines in order across the run's
messages, each goal behaviour tested) replaces loop-lines as gap 1's evidence; loop-lines is still reported, not as the
gap-1 measure. D-05 and D-09 unchanged. No open item.

### 5e. Every new grader key has a fixture

`node tools/evals/check-cases.ts`: exit 0, `check-cases: OK - 21 suites, 179 cases, 109 grader definitions, 109
fixtures`.

### Open items

None. No finding needs a grader or harness change, so no grader-review item blocks the paid run.

## Verification

| Check | Result |
|---|---|
| `npm --prefix tools/evals run check` | exit 0: tsc clean, 205 of 205 tests pass, check-cases OK, check-skills OK |
| `node tools/evals/eval.ts stage d1e342f...` | exit 0; `.../dist/eval/d1e342f23762/lz-tdd-6e1bcd5e48da`, an existing folder |
| `rg -c '"ref": *"d1e342f..."' evals/results/after-23-gaps/run-set.json` | 3 |
| `git ls-files evals/results/after-23-gaps/run-set.json` | present (0b58e4d) |
| `ls evals/results/after-23-gaps` | `run-set.json` only |
| `npm --prefix .claude/skills/lz-red-workspace run check` | exit 0 |
| `npm --prefix .claude/skills/lz-refactor-workspace run check` | exit 0 |
| `node tools/evals/check-skills.ts` | `OK - 4 skills, 8 example lines, 6 grader definitions` |
| `claude plugin validate . --strict` | Validation passed |
| `crosscheck evals/results/after-23-gaps` | not run: no paid run exists yet (Task 3) |

## Deviations from Plan

1. [Rule 2] Four after-23 trigger quiet record entries added (step 2 above).
2. [Rule 3] The four slim templates were built in Task 1 (free, about 2.3 minutes) so the WR-02 and WR-03 rebuilds
   happen outside Task 3's lock slots and their green proofs are seen before the spend.
3. The GSD plan-head ledger was not written into the worktree's git folder (23-10 found that path refused under
   worktree isolation); the base 1eae6da is recorded in the frontmatter, and `commits: 1` is
   `git rev-list --count 1eae6da..0b58e4d`, measured before this SUMMARY's own commit.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: evals/results/after-23-gaps/run-set.json (tracked, 0b58e4d)
- FOUND: commit 0b58e4d on HEAD (`git merge-base --is-ancestor 0b58e4d HEAD`)
- Email-shaped tokens in this file and the run set: only the approved contact or none; ASCII only.

## Task 2 checkpoint (for the orchestrator to put to Lars)

## CHECKPOINT REACHED

**Type:** decision
**Gate:** blocking-human
**Plan:** 23-12
**Progress:** 1/3 tasks complete

### Completed Tasks

| Task | Name | Commit | Files |
|---|---|---|---|
| 1 | The gap run set, proved free with stubs, priced, and its graders reviewed | 0b58e4d | evals/results/after-23-gaps/run-set.json |

### Current Task

**Task 2:** Lars approves the priced spend
**Status:** awaiting decision
**Blocked by:** Lars's own yes to the priced spend; no recorded approval covers this run.

### Checkpoint Details

Blocked on Lars

1. Run the Phase 23 gap re-run now? Which option, under what USD cap?

   What it measures: the three gaps of 23-VERIFICATION, 280 runs on the reviewed skill text (ref d1e342f, plugin tree
   b30c8d8): the two trigger suites' baseline cut and the eight new boundary cases (gap 3), apply-lz-tpp, its invoke
   twin and the new prior-red stop case (gap 2), apply-lz-refactor and its twin, and the loop with and without the
   plugin (gap 1). Sonnet 5.5 x5 and Opus 5.5 x3 per case. Free checks done: stub dry run 224 of 224 on the expected
   plugin tree, the four slim templates built and proved green, grader review with no open item.

   Price per unit (projection USD): trigger unit 19.60 (224 runs), apply-lz-tpp 1.30, apply-lz-tpp-invoke 1.35,
   apply-lz-tpp-prior-red 1.30, apply-lz-refactor 2.10, apply-lz-refactor-invoke 1.75, loop with plugin 13.38 (three
   cycles assumed), loop without plugin 3.27. Total 44.05 USD, **48.46 USD with the 10% margin** (the planning figure,
   unchanged). Recheck worst case about 18.2 USD (about 8.0 USD for the cases that can be listed in practice), not part
   of the price.

   | Option | What runs | Cap | Price with margin | Stops for Lars when costs run above projection by |
   |---|---|---|---|---|
   | `gaps` (recommended) | the gap suites | 55 USD | 48.46 USD | about 1.18x on every unit, 1.32x on the later units only |
   | `gaps-cap-50` | the gap suites | 50 USD | 48.46 USD | about 1.075x on every unit, 1.13x on the later units only; the loop arm's three-cycle projection is the least certain figure |
   | `gaps-routing` | the gap suites plus routing and trigger-lz-tpp | 65 USD | 61.46 USD (11.82 more) | shows whether the description and loop edits moved routing or lz-tpp triggering; neither suite is named by a gap |
   | `defer` | nothing | - | 0 | the three gaps stay open; Phase 23 cannot close |

   What the cap does not bound, in the plan's words: Task 3 adds a unit only while `spent` plus everything still to
   run, scaled by the measured cost ratio and with the 10% margin, fits under the cap; when it does not fit, the run
   stops and comes back to Lars with the measured figures. A check sees a unit's cost only after the unit is paid, so
   the cap is not a hard bound: the spend can pass it by what one unit costs beyond its scaled projection (the trigger
   unit, 19.60 USD projected, or the loop plugin arm, 13.38 USD projected for three cycles, as a whole). Listed
   rechecks are counted in every check; the recheck worst case (about 18.2 USD) is not part of the price.

   Already settled, not asked again: gap 1's evidence (Question A, Lars "1: OK", 2026-11-30T19:20Z: refactor-line plus
   the transcript scan, loop-lines still reported); the unprimed reviewers of the 23-02 and 23-03 gates are on record
   (Question B not needed, AFK row 2026-11-30T20:20Z); D-01 kept and trigger-lz-refactor-06, -07, -09 retagged (Lars
   "1: OK", 21:35Z), outside this run set.

   Comparability: rows on the templates 23-09 changed carry `fixture changed (23-09)` against their baseline-22.1 and
   after-23 figures; apply-lz-tpp-prior-red has no usable baseline (the saved pre-23-10 runs all edited
   `app/gilded-rose.ts` before the stop); the trigger baseline cut compares directly.

   Also for Lars: Phase 23.1 planned to reuse after-23 as its before arm; plans 23-10 and 23-11 change the shipped
   text, so after-23 no longer measures the text 23.1 starts from. Who decides: Lars, when Phase 23.1 is planned; this
   run covers only the gap suites.

   Recommendation: `gaps, cap 55`. It re-measures exactly what the three gaps name and leaves room for costs about
   1.18x the projection on every unit before it stops for Lars.

### Awaiting

Lars's own message naming an option id and a USD cap (for example "gaps, cap 55"), quoted verbatim in the Task 3
executor's brief and recorded in 23-AFK-LOG.md.

## Task 2 resolution

Lars answered the checkpoint, whose recommendation was `gaps, cap 55`, with his own words: "1: OK" (23-AFK-LOG.md row
2026-11-30T22:05:00Z). That approves option `gaps` with a 55 USD cap and nothing more; the 23-08 pre-approvals do not
cover this run, and any spend beyond the plan's stop rule is not approved. Question A was settled earlier ("1: OK",
2026-11-30T19:20Z, step 5d); Question B was not needed.

## Task 3: paid run

Started 2026-11-30T22:09Z in a fresh executor (worktree `agent-aa8a5c6e718fc8e24`, branch
`worktree-agent-aa8a5c6e718fc8e24`, base 7db838f).

### Precondition

- Task 2 resolved on Lars's words above; `## Grader review` has no open item.
- `git log -1 --format=%H -- plugins/lz-tdd` = d1e342f237624b5ce26895485b16456dfaefb2cc, and
  `git show 0b58e4d:evals/results/after-23-gaps/run-set.json | rg -c '"ref": *"<that full sha>"'` prints 3.

### Setup

- tools/evals had no `node_modules` (no link into the main checkout); `npm.cmd --prefix tools/evals ci
  --ignore-scripts` from the committed lockfile installed it.
- Units are launched by the orchestrator's `t3-23-12-run-unit.sh` (owner `gsd-23-12`, `--concurrency 2`,
  `--lock-minutes` per unit from the plan). The budget check is a scratch script (`t3-23-12-budget.ts`) that reads
  RESULTS.md's cost lines, every result.json (costUsd plus judgeCostUsd per cell and suite), run folders without a
  result.json (raw `total_cost_usd`) and recheck.json. Projections per cell, suite and model are Task 1's step-4 means;
  the ratio is the actual cost of every finished unit over its projection, floor 1.

### Lock-slot ruling (received 2026-11-30T22:20Z, during unit 1)

Lars, verbatim as the orchestrator relayed it: "Next time, follow the /lars-shared-machine protocol. Heavy work should
be in chunks of at most 30 minutes". Applied to every unit after the trigger unit (already running on its 35-minute
slot when the ruling arrived):

- `--lock-minutes` at most 30 for every unit, rerun, resume and recheck; the plan's figure where it is already under
  30 (apply units 15, loop no-plugin 20); the loop plugin arm at 30, split into two parts when a three-cycle run may
  overrun.
- Each unit sized from the trigger unit's measured wall clock per run (and, for slim units, from the measured slim
  runs before it) plus about a quarter margin; the runs and the rate go into the `--lock-note`.
- One unit at a time, each started only after the previous unit's slot is released.
- If the guard stops the trigger unit at its slot end (22:49Z), the remaining trigger runs go through `run` again as
  a new part booked at most 30 minutes.

### Budget checks, one line per unit, written before the unit started

Formula: `spent + 1.10 x ratio x (this unit + rechecks listed + every later unit) <= 55`.

1. 2026-11-30T22:12Z, before unit 1 (trigger): spent 0.00; ratio 1.000 (nothing finished); unit 19.60; rechecks
   listed 0; later units 24.47; 0.00 + 1.10 x 1.000 x (19.60 + 0.00 + 24.47) = 48.48 <= 55: PASS. On disk then: cell
   `gaps` with trigger-lz-red [baseline] and trigger-lz-refactor [baseline], cell `gaps-boundary`; the record list
   complete.
   Ran: lock acquired at once, held 22:14:06-22:42:15Z (booked 35 min, before the ruling; concurrency 2); 224 of 224
   done, exit 0; 28.1 minutes, 7.5 s of wall clock per run. After `aggregate`: spent 20.94 (cost lines `gaps` 14.38,
   `gaps-boundary` 6.56); unit ratio 20.94 / 19.60 = 1.068 (trigger-lz-red 7.00 vs 6.76, trigger-lz-refactor 7.38 vs
   7.25, boundary lz-red 3.01 vs 2.70, boundary lz-refactor 3.54 vs 2.90); models-ok 224/224, pluginTree 224/224; no
   recheck.json written (no case listed).
2. 2026-11-30T22:43Z, before unit 2 (apply-lz-tpp): spent 20.94; ratio 1.068 (trigger unit); unit 1.30; rechecks
   listed 0; later units 23.17; 20.94 + 1.10 x 1.068 x (1.30 + 0.00 + 23.17) = 49.69 <= 55: PASS. Added:
   apply-lz-tpp [apply-lz-tpp-conjured]. Slot: 8 slim runs one at a time; after-23's apply-lz-tpp held its slot 4.4
   minutes (about 33 s per run), plus a quarter is about 6 minutes; booked the plan's 15 (under 30).
   Ran: lock acquired at once, held about 22:43:10-22:48:06Z (booked 15 min); 8 of 8 done, exit 0. After
   `aggregate`: spent 22.06 (cost lines `gaps` 15.50, `gaps-boundary` 6.56); apply-lz-tpp 1.12 against 1.30;
   models-ok 232/232, pluginTree 232/232; no recheck.json. green-line 5/5 Sonnet, 3/3 Opus.
3. 2026-11-30T22:48Z, before unit 3 (apply-lz-tpp-invoke), pre-check only: spent 22.06; ratio 1.055 (trigger and
   apply-lz-tpp, 22.06 / 20.91); unit 1.35; rechecks listed 0; later units 21.82; 22.06 + 1.10 x 1.055 x (1.35 + 0.00
   + 21.82) = 48.95 <= 55: PASS. Not started: the orchestrator held unit 3 for Lars's account switch (no eval process
   may run while he switches) and a harness change (below). run-set.json unchanged (units 1 and 2); this check is
   redone after the "go".

### Hold after unit 2 (2026-11-30T22:48Z)

Orchestrator, relaying Lars: (1) Lars approved dropping the timing-sensitive lock for the rest of 23-12, his words "1:
OK" to the question "Should the rest of 23-12 drop the timing-sensitive flag? Recommendation: yes, through a
per-run-set `timing` setting, default off, with the wall-clock column of units 3 to 9 marked as not measured." The
orchestrator makes that harness change on the phase branch and names the commit to merge before unit 3. (2) Lars
switches the Claude account between units; no eval process runs while he does. From unit 3 on, wall clock is not
measured: other sessions' load can overlap those units (recorded here and in RESULTS.md).

### Resumed 2026-11-30T22:52Z

The orchestrator's "go" (Lars: "Account switched"). Units 1 and 2 committed (60cb3e6), then `git merge --no-edit
a603dc6` (`feat(evals): book a timing-sensitive lock only for a run set that sets timing`; merge 024ea3d). run-set.json
does not set `timing`, so units 3 to 9 book a plain heavy slot, as Lars approved. `git log -1 --format=%H --
plugins/lz-tdd` still prints d1e342f2...; no file under evals/lz-tdd or evals/lz-tdd-apply changed since 0b58e4d.
Wall clock from unit 3 on: not measured.

3'. 2026-11-30T22:53Z, before unit 3 (apply-lz-tpp-invoke) again: spent 22.06; ratio 1.055 (trigger and
   apply-lz-tpp, 22.06 / 20.91); unit 1.35; rechecks listed 0; later units 21.82; 22.06 + 1.10 x 1.055 x (1.35 + 0.00
   + 21.82) = 48.95 <= 55: PASS. Added: apply-lz-tpp-invoke [apply-lz-tpp-invoke-conjured]. Slot: 8 slim runs; unit 2
   held 5.0 minutes for 8 runs (37 s per run), plus a quarter is about 6.5 minutes; booked the plan's 15.
   Ran: plain heavy slot (no timing-sensitive flag), held about 22:54-23:00:22Z (booked 15 min); 8 of 8 done, exit 0.
   spent 23.20; apply-lz-tpp-invoke 1.14 against 1.35; models-ok 240/240, pluginTree 240/240; no recheck.json.
   green-line 5/5 Sonnet, 3/3 Opus.
4. 2026-11-30T23:01Z, before unit 4 (apply-lz-tpp-prior-red): spent 23.20; ratio 1.042 (trigger, apply-lz-tpp,
   apply-lz-tpp-invoke: 23.20 / 22.26); unit 1.30; rechecks listed 0; later units 20.51; 23.20 + 1.10 x 1.042 x (1.30 +
   0.00 + 20.51) = 48.21 <= 55: PASS. Added: apply-lz-tpp-prior-red. Slot: 8 slim runs; unit 3 took about 6 minutes
   for 8 runs (wall clock not measured), plus a quarter is about 8 minutes; booked the plan's 15.
   Ran: plain heavy slot, held about 23:01-23:05:14Z (booked 15 min); 8 of 8 done, exit 0. spent 24.22;
   apply-lz-tpp-prior-red 1.02 against 1.30; models-ok 248/248, pluginTree 248/248; no recheck.json. Every one of its
   ten graders passed 5/5 Sonnet and 3/3 Opus.
5. 2026-11-30T23:06Z, before unit 5 (apply-lz-refactor): spent 24.22; ratio 1.028 (trigger and the three lz-tpp
   suites, 24.22 / 23.56); unit 2.10; rechecks listed 0; later units 18.42; 24.22 + 1.10 x 1.028 x (2.10 + 0.00 +
   18.42) = 47.41 <= 55: PASS. Added: apply-lz-refactor [apply-lz-refactor-gr4]. Slot: 8 slim runs; unit 4 took about
   4 minutes, after-23's apply-lz-refactor 4.7 minutes, plus a quarter is about 6 minutes; booked the plan's 15.
   Ran: queued behind tometo's full test suite 23:08-23:17Z, plain heavy slot held 23:17:07-23:28:27Z (booked 15
   min); 8 of 8 done, exit 0. spent 26.31; apply-lz-refactor 2.09 against 2.10; models-ok 256/256, pluginTree
   256/256; no recheck.json. refactor-line 4/5 Sonnet, 3/3 Opus; edited-production 5/5, 3/3; ran-tests 4/5, 3/3.
6. 2026-11-30T23:29Z, before unit 6 (apply-lz-refactor-invoke): spent 26.31; ratio 1.025 (trigger, the three lz-tpp
   suites and apply-lz-refactor, 26.31 / 25.66); unit 1.75; rechecks listed 0; later units 16.66; 26.31 + 1.10 x 1.025
   x (1.75 + 0.00 + 16.66) = 47.08 <= 55: PASS. Added: apply-lz-refactor-invoke [apply-lz-refactor-invoke-gr4]. Slot:
   8 slim runs; unit 5 held 11.3 minutes (about 85 s per run, longer than the lz-tpp units), plus a quarter is about
   14 minutes; booked the plan's 15.
   Ran: plain heavy slot held 23:29:39-23:40:55Z (booked 15 min); 8 of 8 done, exit 0. spent 28.59;
   apply-lz-refactor-invoke 2.28 against 1.75 (1.31 times); models-ok 264/264, pluginTree 264/264; no recheck.json.
   refactor-line 4/5 Sonnet, 3/3 Opus; edited-production 5/5, 3/3.
7. 2026-11-30T23:42Z, before unit 7 (apply-loop, cell `gaps-loop`, all 8 runs): spent 28.59; ratio 1.043 (trigger,
   the three lz-tpp suites and both apply-lz-refactor suites, 28.59 / 27.41); unit 13.39; rechecks listed 0; later
   units 3.27; 28.59 + 1.10 x 1.043 x (13.39 + 0.00 + 3.27) = 47.70 <= 55: PASS.
   Slot sizing under Lars's 30-minute ruling: the measured slim rates (apply-lz-refactor and -invoke about 60 s per
   Sonnet run, 113 s per Opus run; lz-red and lz-tpp steps about 35 to 45 s) put one three-cycle loop run at about
   6.5 minutes on Sonnet and 9.5 on Opus, 61 minutes for the 8 runs, 76 with a quarter added. The harness has no run
   subset option, so the unit goes in parts by the cell's model counts, raised part by part to the Task 1 values
   (Sonnet 5, Opus 3); each part is booked at most 30 minutes and resized from the part before it. Part A: cell
   `gaps-loop` added with `claude-sonnet-5-5: 3` (about 20 minutes, 24 with a quarter), booked 30.
   Part A ran: plain heavy slot held 23:42:16-23:47:06Z (booked 30 min); 3 of 3 done, exit 0; 91 s per run on
   average, 0.80 USD for the 3 runs (spent then 29.39). Each run loaded lz-red, lz-tpp and lz-refactor and wrote the
   three goal behaviours' tests in one red step, so the run is far shorter than the three-cycle estimate.
   Part B (resized from part A: 2 Sonnet runs at about 1.5 minutes and 3 Opus runs at about twice that, about 12
   minutes, 15 with a quarter): counts raised to the Task 1 values, `claude-sonnet-5-5: 5, claude-opus-5-5: 3`,
   booked 20.
   Part B ran: plain heavy slot held 23:48:18-23:56:16Z (booked 20 min); 5 of 5 done, exit 0. Unit 7 in all: 8 of 8,
   3.09 USD against the 13.39 projection (each run went one cycle that tested all three behaviours, not three
   cycles); spent 31.68; models-ok 272/272, pluginTree 272/272; no recheck.json. refactor-line 1/5 Sonnet, 3/3 Opus;
   loop-lines 1/5, 0/3; edited-test, edited-production and ran-tests 5/5 and 3/3.
8. 2026-11-30T23:57Z, before unit 8 (apply-loop, cell `gaps-loop-no-plugin`): spent 31.68; ratio 1.000 (every unit
   so far, 31.68 / 40.80, floor 1); unit 3.27; rechecks listed 0; later units 0.00; 31.68 + 1.10 x 1.000 x (3.27 +
   0.00 + 0.00) = 35.28 <= 55: PASS. Added: cell `gaps-loop-no-plugin` (ref null, Sonnet 5, Opus 3) with apply-loop.
   Slot: 8 slim runs; after-23's no-plugin arm held 4.4 minutes and the plugin arm here about 92 s per run, so at
   most about 12 minutes, 15 with a quarter; booked the plan's 20.
