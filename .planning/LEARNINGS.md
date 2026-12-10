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

## phase-23 decisions Build the skill-contract check first and prove it RED before any skill text changes

`tools/evals/check-skills.ts` was written and committed before the conversion, with a recorded RED baseline of 64
problems at efb6c11; each later plan turned part of it GREEN. It grades every doing skill's report line through the
committed 22.1 graders (`readGraders` + `gradeRun`) instead of copying their regexes, and imports `publicContact` and
`emailShaped` from check-cases.ts so the two hygiene scans share one allowlist.

**Rationale:** Every later acceptance becomes a measurement, so "the skill now does the step" is a falsifiable claim
rather than a review opinion; one grader source and one allowlist cannot drift apart.
**Source:** 23-01-PLAN.md, 23-01-SUMMARY.md

## phase-23 decisions Convert lz-red first as the tracer, then copy its shape to lz-tpp and lz-refactor

lz-red got `## Doing the step`, the `- Doing mode:` / `- Explain mode:` labels and graded RED examples first; lz-tpp
and lz-refactor followed the same shape. Transitional mode-gate regexes accepted both label sets until Plan 05 retired
the old ones.

**Rationale:** lz-red's procedure already wrote the test and only one clause and one paragraph forbade running it, so
it was the thinnest full slice through skill text, references, routing gate, evasions suite and the new check.
**Source:** 23-02-PLAN.md, 23-02-SUMMARY.md, 23-04-SUMMARY.md, 23-05-SUMMARY.md

## phase-23 decisions lz-tdd-coach routes to the existing references in place and never copies them

The coach links all 23 top-level references through `${CLAUDE_PLUGIN_ROOT}` paths and reaches catalog and smell leaves
through a one-paragraph naming rule. Paths that contain a person's name in lower case stay as paths, because the files
do not move (D-14); the prose beside each names only the topic.

**Rationale:** Listing every leaf would add over 150 lines and repeat the indexes; links in place keep one copy of each
reference.
**Source:** 23-03-SUMMARY.md

## phase-23 decisions The green step runs the new test, then the changed module's tests (D-04), not the whole suite

The 23-04 executor shipped "the whole suite" because the orchestrator brief said so; the orchestrator reverted that in
cbd7eaf to match D-04. Plan 23-10 later moved the module run before the edit as well as after it.

**Rationale:** D-04 is a recorded phase decision; a brief that contradicts it is a mistake, not an override.
**Source:** 23-04-SUMMARY.md, 23-10-SUMMARY.md

## phase-23 decisions A refactoring that turns a test red is undone and the step stops; undo never goes through git

The plan's "take a smaller one" was not shipped. Undo means reversing the skill's own edits, never `git checkout`,
`restore`, `stash` or `reset`, which would discard the developer's uncommitted work (review finding U5-3). The refactor
run keeps the project's own test command rather than a module-only run (U5-4 left open on purpose).

**Rationale:** A refactoring can break callers outside the changed module, so a module-only run would miss what the
refactor step most needs to catch; git-level undo destroys work the skill did not make.
**Source:** 23-05-SUMMARY.md

## phase-23 decisions Mark the two doing-lz-refactor refactor-line rows not comparable instead of widening the grader

The doing suites give the model no shell, so a run that follows the converted lz-refactor writes
`REFACTOR: <names> -- tests not run (no shell tool)`, which refactor-line rejects by design. Claude resolved the
23-08 Blocked item by the alternative: no grader change, both rows labelled not comparable.

**Rationale:** AFK ruling 3 (2026-11-26) made refactor-line score shell runs only and check-skills enforces it;
widening the grader would reverse a recorded ruling for two rows.
**Source:** 23-08-SUMMARY.md, 23-AFK-LOG.md

## phase-23 decisions Template overlays go in before the arm, and a single overlay stays a string

`buildTemplate` now copies overlays (a string or an ordered non-empty list) before it arms the approvals snapshot. An
existing string overlay is not converted to a list.

**Rationale:** An overlay must be able to change what the snapshot records (the green templates remove the Conjured
item from it); keeping strings as strings leaves existing template folder names and hashes unchanged.
**Source:** 23-09-SUMMARY.md

## phase-23 decisions lz-tpp stops on a test that was red before the green step (Lars's gap-2 ruling)

lz-tpp runs the module's tests before editing; a pre-existing red test stops the step with nothing to undo. The stop
sentence names each failing test as the runner prints it and says what the developer needs to do: make it pass or mark
it skipped with the framework's own skip. lz-tpp never deletes, comments out, skips or edits it, and never reports a
count that leaves it out. GREEN grammar and grader unchanged. Lars ruled "1: OK" after oracle reports from xUnit Test
Patterns and Canon TDD.

**Rationale:** Sonnet wrote GREEN over pre-existing red tests in 7 of 10 runs; running the tests first makes the stop
cheap and leaves nothing to revert.
**Source:** 23-10-SUMMARY.md, 23-AFK-LOG.md

## phase-23 decisions Keep D-01: only an explicit ask to explain goes to lz-tdd-coach

A question about the developer's code gets the step done (D-01); an ask to explain, define or look up an idea goes to
the coach (D-14). Lars chose option (A), "1: OK", and trigger-lz-refactor-06, -07 and -09 were retagged to expect the
coach (4e9b39d). The extension of the rule to lz-red and lz-tpp is Claude's reading of Lars's "2: OK", told to Lars.

**Rationale:** Moving the explain triggers to the coach had pulled real doing asks ("which refactoring fits here?") away
from lz-refactor; the explicit-ask line restores them without taking explanation asks from the coach.
**Source:** 23-11-SUMMARY.md, 23-AFK-LOG.md

## phase-23 decisions Gap 1 is measured by refactor-line plus a transcript scan, not by loop-lines

loop-lines reads only the final message, and D-05 gives each step exactly one report line written at the end of that
step. Lars answered Question A with "1: OK": refactor-line on the final message plus a transcript scan (lz-refactor
loaded, RED, GREEN and REFACTOR in order across the run's messages, each goal behaviour tested) is gap 1's evidence;
loop-lines is still reported beside it.

**Rationale:** Changing the skill to repeat lines would break D-05; changing loop-lines would break D-09; a recorded
decision moves only with Lars.
**Source:** 23-12-SUMMARY.md, 23-AFK-LOG.md

## phase-23 decisions Close Phase 23 with three overrides deferred to Phase 23.1.1, "not accepted as is"

The Sonnet loop output (truth 5), trigger-lz-refactor Sonnet recall 21/25 (truth 13) and the unexercised advice-only
path (truth 9) passed by override, each deferred to Phase 23.1.1 with ROADMAP tracking. Lars's ruling, verbatim: "1:
OK". 23.1.1's cap went from 25 to about 31 USD to add a loop re-run and an advice-only eval case.

**Rationale:** What Phase 23 delivers is measured (doing step on all three skills, the D-02 stop, D-05 lines, coach
split, the loop on Opus); the remaining items are Sonnet-side or measurement-side and 23.1.1 must re-measure them rather
than inherit this verdict.
**Source:** 23-VERIFICATION.md

## phase-23 decisions A paid run books a timing-sensitive lock only when its run set sets `timing`

Lars approved dropping the timing-sensitive flag for the rest of 23-12 ("1: OK"); a603dc6 added a per-run-set `timing`
setting, default off. Units 3 to 9 of 23-12 ran on a plain heavy slot with wall clock recorded as not measured.

**Rationale:** The harness had booked every paid run as timing-sensitive, which blocks other sessions more than the
measurement needs.
**Source:** 23-12-SUMMARY.md, 23-AFK-LOG.md

## phase-23 decisions README "will not do" bullets claim only what each SKILL.md states

"Commit unless asked" appears for lz-refactor only, because lz-red's and lz-tpp's SKILL.md say nothing about
committing. If the no-commit rule should hold for all three, it goes into those SKILL.md files first.

**Rationale:** The README would otherwise claim behaviour the skills do not state (T-23-21).
**Source:** 23-07-SUMMARY.md

## phase-23 decisions Fowler Sources go to Phase 23.1's ATTRIBUTION.md, not into shipped references

D-11 item C9 was not added to the shipped references; Lars approved the move with "2: OK".

**Rationale:** D-16 puts source attribution in one shipped ATTRIBUTION.md rather than spreading it through references.
**Source:** 23-07-SUMMARY.md, 23-AFK-LOG.md

## phase-23 lessons A regex change alone left the mode gate GREEN on the old label

Changing the mode-gate split to read only `- Doing mode:` / `- Explain mode:` did not fail on an old `- Coach mode:`
label: without the new label the split kept the whole section and admission passed on its tokens. A label-presence
check was needed, then evasion entries M18a and M18b to keep proving it.

**Context:** Found by the 23-05 mutation proof on a temp copy; a selector edit is not proven until a mutation turns the
gate RED.
**Source:** 23-05-SUMMARY.md

## phase-23 lessons The grader review missed that fixture red tests meet the converted stop rules

The gilded-rose templates held the kata's `should foo` placeholder and an armed snapshot recording old Conjured
behaviour. The converted lz-tpp stopped or wrote `2 of 4 tests green` (green-line 0/8), and lz-refactor refused to
refactor without a green safety net (edited-production fell to 3/5, 0/3, 0/5, 0/3). Step 6a of the 23-08 grader review
did not catch it; four gap plans and a second paid run followed.

**Context:** A skill that adds stop rules changes what a fixture's pre-existing failures do; check that the template is
green apart from the step's own test before a paid run.
**Source:** 23-08-SUMMARY.md, 23-09-PLAN.md, 23-AFK-LOG.md

## phase-23 lessons A new grader that passes every saved run, violators included, does not discriminate

names-prior-red matched `should foo`, which also names a green approvals test, so it passed 8 of 8 saved runs including
the two that wrote GREEN over the red test. The prior-red case also had no grader for "change no code" (CR-01); a run
that edited `app/gilded-rose.ts` and only left out the GREEN line passed all eight graders.

**Context:** The free re-grade showed the 8/8 but the plan read it as fine; the code review caught both before the paid
23-12 run, which added production-untouched graders and narrowed the pattern.
**Source:** 23-REVIEW.md, 23-10-SUMMARY.md, 23-12-SUMMARY.md

## phase-23 lessons loop-lines reads only the final message

A slim run's `lastMessage` is the final assistant text. Opus runs that wrote RED lines in earlier messages failed
loop-lines while working as D-05 asks; in 23-12 every Opus loop run failed loop-lines and passed refactor-line.

**Context:** A grader that reads one message cannot judge a multi-step loop; the gap-1 measure moved to refactor-line
plus a transcript scan.
**Source:** 23-12-SUMMARY.md

## phase-23 lessons The template cache key ignored overlay content, and nothing proved the green templates green

The folder name and `sameRecipe` hashed only the recipe JSON, so an overlay change reused a stale folder (WR-02). The
"green" claim rested on one manual measurement, with no build-time proof (WR-03). Both were fixed before 23-12: overlay
tree ids in the key and a `"green": true` build check.

**Context:** A cache keyed on a path rather than its content serves stale fixtures without warning.
**Source:** 23-REVIEW.md, 23-12-SUMMARY.md

## phase-23 lessons Worktree executors without `node_modules` could not run `npm run check` as one command

Plans 23-04, 23-06, 23-07, 23-08 and 23-10 ran every step but `tsc` one by one, since `tsc` exits 1 with TS2688 and
installing was not allowed. From 23-08 Task 3, 23-09, 23-11 and 23-12 on, executors ran `npm ci --ignore-scripts` from
the committed lockfiles in worktrees whose `node_modules` did not link into the main checkout.

**Context:** Briefs for worktree executors should say up front whether a clean install is allowed, or the orchestrator
must run the full checks after the merge.
**Source:** 23-04-SUMMARY.md, 23-10-SUMMARY.md, 23-11-SUMMARY.md, 23-12-SUMMARY.md

## phase-23 lessons Worktree isolation refuses the GSD plan-commit ledger in the shared git folder

Executors could not write the ledger under `.git/worktrees/<id>/`; each recorded the base commit in the SUMMARY
frontmatter and measured `commits` with `git rev-list --count <base>..HEAD` instead.

**Context:** Recurred in 23-02, 23-03, 23-04, 23-10 and 23-12; plan for it rather than rediscovering it per plan.
**Source:** 23-02-SUMMARY.md, 23-03-SUMMARY.md, 23-10-SUMMARY.md

## phase-23 lessons Reviewer gates belong to the orchestrator, because executors have no Agent tool

Every skill-text plan left its G1 gate (contract reviewer plus unprimed reviewer) for the orchestrator after the merge,
and the fixes landed in follow-up commits.

**Context:** Plans that put a review gate inside a task cannot be met by the executor; the gate runs after the executor
returns.
**Source:** 23-04-SUMMARY.md, 23-10-SUMMARY.md

## phase-23 lessons An orchestrator brief that contradicts a recorded decision gets followed

The 23-04 executor ranked the brief over the plan and shipped "run the whole suite", contradicting D-04; the
orchestrator had to revert it.

**Context:** Briefs must quote the CONTEXT decisions they touch, not paraphrase them more loosely.
**Source:** 23-04-SUMMARY.md

## phase-23 lessons A slot-end guard that misparsed the lock status killed a paid run seconds after it started

The guard broke on the ", pid" suffix of the status line, stopped the 23-08 unit 2 tree right after the acquire and
released the lock. Its outer loop re-armed, so the old guard was still running later and would have acted on the next
acquire.

**Context:** A guard should exit without stopping anything when it cannot parse, and stale guards must be stopped once
replaced.
**Source:** 23-08-SUMMARY.md, 23-AFK-LOG.md

## phase-23 lessons Unprimed reviewer records lived only in the session transcript

The 23-02 and 23-03 gates had unprimed reviewers, but no SUMMARY named them; the orchestrator recovered the records
from transcript eb5dc786 so Question B was not needed.

**Context:** Name each reviewer (and which one was unprimed) in the plan SUMMARY when the gate closes.
**Source:** 23-12-SUMMARY.md, 23-AFK-LOG.md

## phase-23 lessons Moving explain triggers to the coach cost lz-refactor its triggering

After the conversion trigger-lz-refactor skill-fired fell to Sonnet 12/25 and Opus 12/15 (baseline 25/25, 15/15), and
trigger-lz-red Opus to 11/17. The explicit-explanation boundary brought lz-red back to baseline and lz-refactor to
21/25 and 15/15; Sonnet's 21/25 is still below the baseline interval.

**Context:** Description edits that move triggers between skills need the trigger suites re-run, not only the routing
gate.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

## phase-23 lessons Per-line substring checks miss phrases split by a line wrap or read through CRLF

The variant single-axis check joins added lines and collapses whitespace before matching, and splits on `/\r?\n/`; a
phrase split between an added line and an unchanged line (V6-3) is still not caught.

**Context:** SKILL.md prose is hard-wrapped; a text guard over it must match across wraps.
**Source:** 23-06-SUMMARY.md

## phase-23 lessons A stale scratchpad file with the same name gave a commit the wrong subject

The first 23-01 Task 1 commit took a message file left by an earlier session; it was amended before push. Later
message files used names unique to the plan.

**Context:** Commit-message files in a shared scratchpad need names unique to the plan or task.
**Source:** 23-01-SUMMARY.md

## phase-23 patterns Instrument-first RED baseline

Write the check, prove it RED on today's text and record the full output, then let each plan turn its part GREEN.

**When to use:** Any phase whose acceptance is a text or behaviour contract that a script can measure.
**Source:** 23-01-SUMMARY.md

## phase-23 patterns Tracer slice, then copy the proven shape

Convert the thinnest complete slice first (lz-red), keep transitional selectors that accept both shapes, then tighten
them when the last slice lands.

**When to use:** The same structural change across several sibling skills or modules.
**Source:** 23-02-PLAN.md, 23-05-SUMMARY.md

## phase-23 patterns Mutation proof on a temp copy through a root override

Copy the plugin and corpus into a temp folder, mutate one label, run the gate with `RGR_ROUTING_ROOT` pointed at the
copy, print FAIL, SUMMARY and exit code, and delete the copy in a `finally`.

**When to use:** Proving a gate catches a change without touching the real tree.
**Source:** 23-05-SUMMARY.md

## phase-23 patterns Content-hash stamp beside generated trees

Build mode deletes the stamp, runs the builder and writes a new stamp (source digest plus a digest per built tree) only
on exit 0; verify fails on a missing or stale stamp, a tree edited after the build, or a missing file.

**When to use:** Any generated tree that later runs depend on and that can go stale silently.
**Source:** 23-06-SUMMARY.md

## phase-23 patterns Free stub dry run, then a budget check before every paid unit

Plan runs with `planRuns`, run the plugin-eval suites against stubs (pluginTree checked on every result), price per
unit from measured means, then before each unit check
`spent + 1.10 x ratio x (this unit + rechecks listed + every later unit) <= cap` and write the line before starting.

**When to use:** Any metered eval run under a USD cap.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

## phase-23 patterns Free re-grade of saved runs before a paid run

Grade the new case's graders against saved transcripts with `readGraders`, `gradeRun` and `runEvidence` to see which
runs they pass and fail before spending.

**When to use:** Adding or changing a grader whose behaviour can be checked on runs already paid for; read a grader
that passes every run as a warning.
**Source:** 23-10-SUMMARY.md

## phase-23 patterns Minimal-pair boundary trigger cases

Pairs that share the code and setting and differ only in the explicit explanation ask, tagged `boundary`, never
`baseline`; quiet prompts avoid "no code changes" clauses that would pull toward the advice path.

**When to use:** Pinning a routing line between two skills.
**Source:** 23-11-SUMMARY.md

## phase-23 patterns Contract reviewer plus an unprimed reviewer, with re-check rounds

One reviewer briefed with the plan's must_haves, rulings and rule list; one with a neutral from-scratch brief. The
orchestrator fixes, then the same reviewers re-check until findings are closed, declined with a reason, or carried.

**When to use:** Every skill or reference text change (D-10, AGD-11).
**Source:** 23-05-SUMMARY.md, 23-10-SUMMARY.md, 23-11-SUMMARY.md

## phase-23 patterns One fixture per grader key, check-cases RED then GREEN

Write the case's graders, run check-cases to see "has no fixture" for each new key, then add pass and fail fixtures
with real near misses.

**When to use:** Adding eval cases with new grader keys.
**Source:** 23-10-SUMMARY.md, 23-11-SUMMARY.md, 23-REVIEW.md

## phase-23 patterns Source rule and comparability labels for before/after tables

Re-graded baseline cells are read from the Notes, never the table; rows run on changed fixtures carry
`(fixture changed 23-09)`; rows a grader cannot score are marked not comparable.

**When to use:** Comparing a new eval arm with a baseline that was re-graded or ran on other fixtures.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

## phase-23 patterns Split a heavy unit by the cell's model counts to fit a 30-minute slot

`run` has no run-subset option, so the loop arm ran with `claude-sonnet-5-5: 3` first, then raised to the full counts,
each part sized from the measured rate of the part before.

**When to use:** A paid unit that may overrun Lars's 30-minute heavy-lock limit.
**Source:** 23-12-SUMMARY.md

## phase-23 surprises The 23-12 loop arm cost 3.09 USD against 13.38 projected

The projection assumed three cycles per run; each run finished in one or two cycles because the red step wrote the
three goal behaviours' tests together.

**Impact:** 23-12 spent 32.84 of the 55 USD cap (0.75 of the 44.05 projection). It also exposed that the red step
writes several tests at once, now part of 23.1.1's scope ("one test at a time in the red step").
**Source:** 23-12-SUMMARY.md, 23-VERIFICATION.md, 23-AFK-LOG.md

## phase-23 surprises 23-08 also came in under its projection, but per suite the costs scattered

23-08 spent 47.97 of 60 USD; the loop cost 3.20 against its 7.73 projection, while apply-lz-tpp ran 1.37 times its
projection. In 23-12 apply-lz-refactor-invoke ran 1.31 times and the trigger unit 1.07 times.

**Impact:** Per-suite means from earlier runs miss by up to a third either way; the per-unit stop ratio is what keeps
the cap safe.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

## phase-23 surprises Plan token estimates were far above the recorded actuals

Plans estimated 55000 to 150000 tokens; SUMMARY `actuals.tokens` record 2000 to 10100 (for example 23-01 110000 vs
9700, 23-10 65000 vs 5100, 23-03 70000 vs 2000). 23-05 records its figure as unmeasured.

**Impact:** Claude's reading, not stated in the artifacts: the two fields likely count different things, so a
calibration from them would mislead until it is clear what each field counts.
**Source:** 23-01-PLAN.md, 23-01-SUMMARY.md, 23-03-SUMMARY.md, 23-05-SUMMARY.md, 23-10-PLAN.md, 23-10-SUMMARY.md

## phase-23 surprises The first verification found three gaps, and the phase grew from 8 to 12 plans

gsd-verifier returned gaps_found 17/23: the loop never reached REFACTOR, Sonnet wrote GREEN over pre-existing red tests
7 of 10, and triggering regressed. Gap plans 23-09 to 23-12 and a second paid run followed.

**Impact:** Four more plans, two more review gates and 32.84 USD more spend before the phase could close.
**Source:** 23-AFK-LOG.md, 23-09-PLAN.md, 23-12-PLAN.md

## phase-23 surprises In 23-08 no loop run reached REFACTOR, though the report lines did reach the final message

apply-loop loop-lines and refactor-line were 0/8; runs ended with RED and GREEN or no line, and 2 Opus runs offered the
next step instead. After 23-10, 7 of 8 plugin runs loaded lz-refactor and wrote a REFACTOR line.

**Impact:** The lz-tpp to lz-refactor hand-off needed explicit "without asking" loop wording in all three skills.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

## phase-23 surprises doing-lz-tpp-invoke stopped discriminating because the converted skill edits on invoke

edited-production went from 0/5 and 0/3 to 5/5 and 3/3 on the with side, so both sides edit and the suite no longer
separates them.

**Impact:** A behaviour change in the skill can erase the with/without contrast a suite relied on; read
"discriminates" per suite after each conversion.
**Source:** 23-08-SUMMARY.md

## phase-23 surprises A Sonnet loop run wrote a REFACTOR line without loading lz-refactor

In 23-12 Sonnet run 4 loaded lz-red and lz-tpp only, yet ended with a REFACTOR line.

**Impact:** A report line alone does not prove the skill ran; the transcript scan's "Skills loaded" column is needed
beside the line graders.
**Source:** 23-12-SUMMARY.md

## phase-23 surprises trigger-lz-red-38 kept lz-red quiet on Sonnet but never loaded the coach

coach-fired 0/5 on Sonnet, 3/3 on Opus; the 23-11 re-check had read this case at medium confidence.

**Impact:** Recorded as an advisory; 23.1.1 keeps case 38 unchanged and adds a realistic coach case.
**Source:** 23-12-SUMMARY.md, 23-VERIFICATION.md

## phase-23 surprises The converted lz-refactor refused to refactor on a red placeholder and asked to run jest

Several 23-08 apply-lz-refactor runs asked to run `npx jest`, which is not on the allow list, and asked Lars to fix the
placeholder, as its stop rule demands; on the old text the model refactored anyway.

**Impact:** Stop rules that work as written can read as regressions on an imperfect fixture; this fed the 23-09
green templates.
**Source:** 23-08-SUMMARY.md

## phase-23 surprises Plan facts measured at planning time had moved by execution

Plans 02-05 had added a lead-in paragraph inside step 1 of all three skills, though 23-06 said no plan edits step 1;
the variant trees built at `<repo>/out/`, not `variants/out/`; `.oracle/clean-code/` existed, so RCM moved to the
in-oracle list in PROJECT.md.

**Impact:** Executors re-measured the plan's "Measured at HEAD" facts before editing, which caught each difference.
**Source:** 23-06-SUMMARY.md, 23-07-SUMMARY.md

## phase-23 surprises Usage limits, pauses and an account switch interrupted both paid runs

23-08 stopped at a 5-hour usage limit in unit 2, lost two runs to the guard error, and waited out two Lars pauses
("All heavy work must pause between 10:50 and 12:10 today"); 23-12 held after unit 2 for an account switch and a
harness change. The refused runs recorded no cost and no run was lost twice.

**Impact:** Paid runs must be resumable unit by unit with per-unit commits; both runs finished inside their caps
despite the stops.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md, 23-AFK-LOG.md

## phase-23.1 decisions Names A/B redesigned as names-only, apples to apples

Plan 08's option C run set was replaced by a names-restored tree (HEAD's plugins/lz-tdd with only names, citations
and Sources put back) run against the no-names tree the same day, interleaved, on the apply core plus six doing
suites. Triggers, renames and loops go to separate runs.

**Rationale:** Lars, 2026-12-01, verbatim: "1: Can we isolate a more apples-to-apples names (reused) vs. no-names run?", then "1: OK".
**Source:** 23.1-08-SUMMARY.md (Redesign), .planning/STATE.md

## phase-23.1 decisions Pre-registered rule: any outside-below verdict reads "no-names does worse"

A no-names share below the lower bound of the names-restored 95% Wilson interval counts as worse; the rule was fixed
before the runs, and outside-above verdicts are reported only.

**Rationale:** a fixed reading rule keeps the verdict from being chosen after seeing the data.
**Source:** 23.1-08-SUMMARY.md (Verdict), evals/results/names-ab-23.1/RESULTS.md

## phase-23.1 decisions Keep the shipped no-names text despite the rule's reading

The rule read "no-names does worse" (5 of 170 below; chance about 4.3). Lars answered "1: OK" to Claude's
recommendation to keep the no-names text.

**Rationale:** 5 is near chance, 3 of the 5 are Opus leaf-read at n=3, and 3 verdicts point the other way.
**Source:** 23.1-08-SUMMARY.md (Blocked on Lars), .planning/STATE.md

## phase-23.1 decisions Phase 23.1.2 inserted for reference reading

The leaf-read rows were not acted on inside 23.1; a separate reference-reading lift phase, 23.1.2, was inserted
2026-12-03 on Lars's verbatim "1: OK".

**Rationale:** a targeted leaf-read test is a separate, priced run, not part of the names decision.
**Source:** .planning/STATE.md

## phase-23.1 decisions Heavy lock replaced by a scratch stub for parts 4-8

After Lars's "Do not use heavy locks anymore. No other sessions are running.", the runner pointed LZ_EVAL_HEAVY_LOCK
at a scratch stub that exits 0, since the harness has no opt-out. No committed code changed. Recorded as accepted
deviation AR-23.1-01.

**Rationale:** Lars's ruling; the lock coordinates sessions and is not a security control.
**Source:** 23.1-AFK-LOG.md, 23.1-SECURITY.md

## phase-23.1 decisions Checks take their needles from ATTRIBUTION.md

check-citations derives author and title needles from the shipped ATTRIBUTION.md (creditNeedles), plus a fixed label
list for abbreviations the file cannot express (GoF, GOOS, TDDbE, WELC, xUTP). Concept collisions go in a reasoned
allowlist (D-06), added only after a RED-run hit.

**Rationale:** one owner for the credited works; the check follows the attribution file.
**Source:** 23.1-01-SUMMARY.md, 23.1-02-SUMMARY.md, 23.1-REVIEW-FIX.md, 23.1-VERIFICATION.md

## phase-23.1 decisions Review fixes scoped to WR-01..04; IN-01..04 left open

The fixer took the four warnings only; the four info findings stay open and recorded.

**Rationale:** orchestrator scope for the required code review gate.
**Source:** 23.1-REVIEW-FIX.md

## phase-23.1 lessons A first names-restored tree was not names-only

Reverse-applying the sweep commits brought back 13 non-name changes (titles, access tiers, relabelled fields,
duplicated sentences, a .planning link). A neutral reviewer of the 8203c8a4..a5b659b2 diff found them; fix 3672f4ac
made the tree names-only.

**Context:** an A/B arm built by reverting commits needs its own diff review before it is run.
**Source:** 23.1-08-SUMMARY.md (section 1a)

## phase-23.1 lessons Pattern checks had gaps in both directions

check-provenance missed heading levels and list/bold/quote forms of Source notes (WR-01); check-citations missed
short titles, acronyms and all-caps surnames (WR-02) while flagging ordinary words like wake, north and helm (WR-03).

**Context:** each was measured with a probe line; fixes started from failing tests.
**Source:** 23.1-REVIEW.md, 23.1-REVIEW-FIX.md

## phase-23.1 lessons A no-op entry hid behind existsSync

check-crossrefs listed a red-green-refactor.md path that did not exist and silently skipped it (WR-04). A missing
listed source now fails the check.

**Context:** fail-loud beats skip for a list of files a check promises to cover.
**Source:** 23.1-REVIEW.md, 23.1-REVIEW-FIX.md

## phase-23.1 lessons The symlink-skip mitigation was not true until fixed

The first security audit closed 22 of 23 threats; T-23.1-04 (file walk follows links) stayed open. Fix 914f6aa8 skips
isSymbolicLink() entries, pinned by a junction test that fails on the pre-fix walk; the re-audit closed 23 of 23.

**Context:** a stated mitigation needs a test that fails without it.
**Source:** 23.1-SECURITY.md

## phase-23.1 lessons The crosscheck only re-runs from the runner worktree

The raw runs are git-ignored and live only in the runner worktree, so a crosscheck elsewhere printed 0 agree, 0
disagree, 0 unchecked and passed while checking nothing. From inside that worktree it re-measured 688 agree.

**Context:** keep that worktree until the raw runs are archived; a zero-count pass is not evidence.
**Source:** 23.1-VALIDATION.md (W-1)

## phase-23.1 lessons The citation check is not the whole sweep

Executors found source pointers no needle catches: "FibTPP", "the original TPP post", "1st-ed aliases", "the book
treats", "the pattern's authors", "tidy first". Each was reworded by what it says.

**Context:** a manual rg sweep for source words is still needed beside the checker.
**Source:** 23.1-03-SUMMARY.md, 23.1-05-SUMMARY.md, 23.1-06-SUMMARY.md

## phase-23.1 lessons Usage limits stopped the A/B twice; the plan allowed two resumes

The 5-hour limit stopped part 5 and then part 8 (HTTP 429). Each time one Opus run was limit-stopped, finished parts
were already committed, and the runner was resumed to rerun the stopped run. 240 of 240 runs finished at 43.19 of 51
USD.

**Context:** commit per part so a limit stop loses only the run in flight.
**Source:** 23.1-AFK-LOG.md

## phase-23.1 patterns Interleaved two-arm run per lock part

Run both trees on the same cases the same day, interleaved per part, with identical SKILL.md frontmatter so arms
differ in body text only.

**When to use:** any A/B of shipped skill text where run-day drift could fake a difference.
**Source:** 23.1-08-SUMMARY.md

## phase-23.1 patterns Neutral review of the arm's diff before spending

Have an unprimed reviewer read the diff that defines the treatment arm and list every change outside the variable.

**When to use:** before a paid run on a tree built by reverts or hand edits.
**Source:** 23.1-08-SUMMARY.md (section 1a)

## phase-23.1 patterns Reasoned word allowlist that keeps the person in scope

Ordinary-word surnames move from token rules to a path-segment rule, each with a reason, so the full name and the
surname in paths still count.

**When to use:** a name check whose needles are also common words.
**Source:** 23.1-REVIEW-FIX.md (WR-03)

## phase-23.1 patterns Fault injection for a fix with no test file

WR-04 had no test file, so the evidence was pointing the entry back at the old path and watching the check go RED.

**When to use:** proving a checker change in a tool that has no test suite.
**Source:** 23.1-REVIEW-FIX.md

## phase-23.1 patterns Verify without installing in a worktree

Worktrees without node_modules ran each check's steps from package.json minus tsc, with tsc taken read-only from the
main checkout; nothing installed or linked.

**When to use:** any agent worktree whose node_modules would link into the main checkout.
**Source:** 23.1-01-SUMMARY.md, 23.1-07-SUMMARY.md, 23.1-REVIEW-FIX.md

## phase-23.1 patterns AFK contract with a timestamped decision log

The overnight run wrote a goal, finish condition, priority, gates still in force and an escape hatch, then logged
each call with a UTC stamp, separating Lars's verbatim rulings from Claude's calls.

**When to use:** unattended runs with spend and usage limits.
**Source:** 23.1-AFK-LOG.md

## phase-23.1 surprises The rule fired at roughly chance level

5 outside-below verdicts against about 4.3 expected by chance; 3 outside-above pointed the other way.

**Impact:** the pre-registered rule alone could not settle the decision; Lars kept the no-names text.
**Source:** evals/results/names-ab-23.1/RESULTS.md, 23.1-08-SUMMARY.md

## phase-23.1 surprises The harness flagged the no-lock runner twice

The runner was flagged "Security Weaken" and later "Safety Bypass Flag". Both scratch scripts only pointed the lock at
the stub, per Lars's ruling.

**Impact:** each flag was checked against the script before continuing; no settings or committed code changed.
**Source:** 23.1-AFK-LOG.md

## phase-23.1 surprises ATTRIBUTION.md tripped lz-red's contested-word gate

The G17 gate walks every shipped .md, and an article title in ATTRIBUTION.md held a contested word.

**Impact:** the entry credits the article by subject and year instead of its title.
**Source:** 23.1-01-SUMMARY.md

## phase-23.1 surprises A reflow broke an evasion anchor

Reflowing lz-refactor's intro split the one-line string the M14b evasion entry anchors on.

**Impact:** the sentence stays on one line; anchored prose cannot be reflowed freely.
**Source:** 23.1-05-SUMMARY.md

## phase-23.1 surprises check-provenance negative case flipped on purpose

"Sources: are not the label." had been pinned as allowed; after WR-01 it is reported, because the label shape is
what the check blocks and a tier-only note names nothing check-citations can catch.

**Impact:** an old test asserted the gap the review found.
**Source:** 23.1-REVIEW-FIX.md

## phase-23.1 surprises A flaky dry-run test under load

dry-run.test.ts failed once in a full run (died 2, new 0) and passed alone 3 of 3; it kills a child on a timer.

**Impact:** left unfixed as out of scope; timing, not the change.
**Source:** 23.1-06-SUMMARY.md

## phase-23.1.1 decisions Checkers measure the listing text, not the description alone

check-skills.ts, verify-scaffold.mjs and the routing gate count description plus one space plus `when_to_use`
against the 1,536-character listing cap, and fail closed on a present but empty `when_to_use`.

**Rationale:** the listing Claude Code shows is the description and `when_to_use` together; a checker that read the
description alone passed a 1,543-character listing text (fault injection on the old verify-scaffold).
**Source:** 23.1.1-01-SUMMARY.md, 23.1.1-02-SUMMARY.md

## phase-23.1.1 decisions The arm decision rule was committed before any paid run

Plan 07 fixed eligibility (no quiet-type grader outside below its record), the goal bar (MH-5), the coach bar (MH-6,
against the lower Wilson bound of Opus), and the pick order with a tie that picks Arm A, before the first paid run;
a script applied it to RESULTS.md.

**Rationale:** with five Sonnet runs per case an inside verdict is weak evidence; a rule written after the numbers
would bend to them. Both arms tied on every rule and the tie step picked Arm A with no argument.
**Source:** 23.1.1-07-SUMMARY.md

## phase-23.1.1 decisions A tie ships the arm with no new frontmatter key

Arm A (descriptions widened) shipped over Arm B (Arm A plus `when_to_use`) because they tied on every measured rule.

**Rationale:** a new frontmatter key is extra surface that three checkers must support; with no measured gain it is
not worth carrying. The `when_to_use` support in the checkers stays until 23.2 decides whether any skill adopts it
(IN-04).
**Source:** 23.1.1-07-SUMMARY.md, 23.1.1-09-SUMMARY.md, deferred-items.md

## phase-23.1.1 decisions A run the model stopped by choosing a denied command stands as a result

Sonnet loop run 2 (`npx jest` denied twice) and Opus loop run 3 (asked for `npm install`) were not rerun.

**Rationale:** a usage-limit refusal or a harness fault is rerun; a model choosing a command outside the suite's
permission set is the measured behaviour. Rerunning it would hide the allow-list problem the runs exposed.
**Source:** 23.1.1-08-SUMMARY.md, 23.1.1-09-SUMMARY.md

## phase-23.1.1 decisions Gaps closed by Lars's overrides, with the follow-up given a durable home

MH-7 (Sonnet loop output) and MH-8 (Sonnet lz-tpp advice trigger, 10 of 15) were not met as measured after gap
closure; Lars overrode both ("1: OK", "2: OK") and the carried work went into deferred-items.md, which the milestone
audit reads.

**Rationale:** the misses traced to a frozen allow list and an lz-tpp listing question outside this phase's
variable; the verifier warned that an override promise with no planning home gets lost.
**Source:** 23.1.1-VERIFICATION.md, deferred-items.md

## phase-23.1.1 decisions Review findings that touch measured text or frozen graders wait for the phase that re-measures them

WR-01 to WR-04 and IN-02 to IN-04 were left open by Claude's decision; WR-05 to WR-07 and IN-01 were fixed
test-first.

**Rationale:** changing skill text or graders after the measurement would make the recorded figures and Lars's
overrides describe a tree that no longer ships.
**Source:** 23.1.1-REVIEW-FIX.md, deferred-items.md

## phase-23.1.1 lessons A wider description lifts Sonnet's trigger recall without costing quiet checks

Both arms put lz-refactor's Sonnet skill-fired back to 25/25 (from 21/25) and made the coach load on red-step
explain requests on Sonnet 10/10 (red-38 was 0/5 before), with 0 of 64 recorded quiet comparisons outside below.

**Context:** the lift came from the description wording alone; adding `when_to_use` added nothing measurable.
**Source:** 23.1.1-07-SUMMARY.md

## phase-23.1.1 lessons Telling the loop to end on a REFACTOR line removed the mid-run report lines

Plan 05's text raised Sonnet refactor-line from 1/5 to 4/5 but dropped loop-lines from 1/5 to 0/5: the runs wrote a
final REFACTOR line and stopped writing RED and GREEN lines as each step ended.

**Context:** a rule about how the reply ends was read as a rule about which lines to write; plan 10 had to say when
each line is written, in every cycle, and that the last message lists all of them.
**Source:** 23.1.1-08-SUMMARY.md, 23.1.1-10-SUMMARY.md

## phase-23.1.1 lessons A frozen allow list can decide a loop measure

Of the Sonnet loop misses in plan 11, both refactor-line misses were runs whose `npx jest` calls the suite's allow
list denied; the three runs that ran tests passed refactor-line and loop-lines 3/3.

**Context:** the template ships jest and mocha specs beside vitest, which invites a runner the allow list refuses.
Read `permission_denials` in the raw CLI output before reading a loop miss as a skill miss.
**Source:** 23.1.1-11-SUMMARY.md, 23.1.1-VERIFICATION.md

## phase-23.1.1 lessons Doing-run output is a weak stand-in for advice-run output when building a grader

The lz-red named-recommendation pattern matched 1 of 8 doing runs, because doing runs write the test instead of
naming it; on the real advice runs it passed every run.

**Context:** plan 04 checked its grader patterns against earlier doing runs; that check was informative for lz-tpp
and lz-refactor (8 of 8) and misleading for lz-red.
**Source:** 23.1.1-04-SUMMARY.md, 23.1.1-08-SUMMARY.md

## phase-23.1.1 lessons A run's cost ratio depends on which cases a price came from

Part 1 cost 1.264 times its price because the price averaged fire and quiet cases while the base cells held only
fire cases, which load the skill and read more; the formula then applied that ratio to all remaining parts and
stopped part 2.

**Context:** price a part from cases of the same kind it runs, or the budget check stops runs that would fit.
**Source:** 23.1.1-07-SUMMARY.md

## phase-23.1.1 lessons An executor with no messaging tool cannot send lock notices

Plan 11's "starting" lock notice was never sent: the executor ran the harness, which took the lock, but has no tool
to message peer sessions, and the orchestrator did not send it. Lars accepted it as AR-01.

**Context:** the orchestrator owns lock notices for any paid part an executor runs; check `heavy-lock status` right
after the harness acquires and send "starting" then.
**Source:** 23.1.1-AFK-LOG.md, 23.1.1-SECURITY.md

## phase-23.1.1 patterns Pre-registered decision rule applied by script

Write the eligibility, goal, tie and power rules into the plan before the spend; apply them with a script that reads
the committed RESULTS.md; report N comparisons and the count expected outside by chance.

**When to use:** any paid A/B where the arms could tie or the sample is small.
**Source:** 23.1.1-07-SUMMARY.md

## phase-23.1.1 patterns Prove a transcript scan on known runs before it judges new ones

The Rule A scan was run first on the chosen-loop control (A4 1/5, A5 0/5, known by hand) and only then on the new
runs; the loop timeline script was checked against the 23-12 table.

**When to use:** any measure read from transcripts rather than from a committed grader.
**Source:** 23.1.1-08-SUMMARY.md, 23.1.1-11-SUMMARY.md

## phase-23.1.1 patterns Grader proof with a negative control and a mutation

Before a text change, a scratch script imports `readGrader`, `gradeRun` and `runEvidence` from grade.ts and shows
that the target output shape passes, a real failing run still fails, and a one-line mutation of the target fails.

**When to use:** changing skill text to satisfy an existing grader, so the text and the grader are known to agree.
**Source:** 23.1.1-10-SUMMARY.md

## phase-23.1.1 patterns Pin a user-scope tool the harness calls

When a peer session changes run-slim mid-phase, export it at a dated commit into the scratchpad, point
`LZ_EVAL_RUN_SLIM` at the copy, and prove it by re-running recorded argv through `--dry-run` with the live tool as the
failing control.

**When to use:** any re-measure that must stay comparable with earlier runs of the same phase.
**Source:** 23.1.1-11-SUMMARY.md

## phase-23.1.1 patterns Lead every record label with its cell name

RESULTS.md's Recorded cells table shows the label only, so `a-base: ...` and `b-base: ...` keep two arms' rows apart
for a reader and for a decision script.

**When to use:** a run set with more than one arm sharing the same records.
**Source:** 23.1.1-07-SUMMARY.md

## phase-23.1.1 patterns Four-word window guard against eval prompts

Before new description or `when_to_use` text ships, compare its four-word windows with every eval prompt body; a
positive control (an old description against lz-red's) proves the guard finds shared windows.

**When to use:** writing routing text for a skill whose trigger evals must not be taught their own prompts.
**Source:** 23.1.1-06-SUMMARY.md

## phase-23.1.1 surprises Adding `when_to_use` changed nothing measurable

Arm B tied Arm A on every rule: 25/25 and 15/15 skill-fired, 10/10 coach-fired, the same quiet counts.

**Impact:** the new key did not ship; the description wording did all the work.
**Source:** 23.1.1-07-SUMMARY.md

## phase-23.1.1 surprises Sonnet answers some advice asks without loading the skill

On advice-only-lz-tpp Sonnet did not load lz-tpp in 5 of 15 runs (pooled); the plan 08 misses made no Skill call
at all and still named the transformation and edited nothing.

**Impact:** MH-8 missed on skill-fired alone and was overridden; why lz-tpp's listing loses this ask on Sonnet is
carried forward.
**Source:** 23.1.1-08-SUMMARY.md, 23.1.1-11-SUMMARY.md

## phase-23.1.1 surprises `wilson(10, 10)` returns an upper bound below 1

Floating-point rounding gives 0.9999999999999999, so a 10/10 reproduction of a 10/10 record prints `outside`.

**Impact:** eight Sonnet rows read `outside` with no change; the decision rule read only outside-below, so the arm
choice was not affected. Fix deferred to tools/evals.
**Source:** 23.1.1-07-SUMMARY.md, deferred-items.md

## phase-23.1.1 surprises The stub dry run cannot pass crosscheck

Stub runs write a verdict named `stub` that no case grader models, so crosscheck reports every stub run unchecked
and exits 1.

**Impact:** the dry run proves staging, trees and argv, not grading; plan 07 expected exit 0.
**Source:** 23.1.1-07-SUMMARY.md

## phase-23.1.1 surprises A slot-end guard stopped a run that was nearly done

The Opus loop part was booked at 5 minutes from a Sonnet-derived rate; at the slot end a peer was waiting, so the
guard stopped run 3, which was rerun in a second slot.

**Impact:** the guard did its job; an under-booked slot costs a second queue wait. Book from the same model's rate
when one exists.
**Source:** 23.1.1-09-SUMMARY.md

## phase-23.1.1 surprises Two phases' learnings never reached the global store

At this phase's close the rollup `.planning/LEARNINGS.md` held only phase 22.1's items; 23-LEARNINGS.md (50 items)
and 23.1-LEARNINGS.md (26 items) had been written but never appended, so `learnings.copy` had pooled nothing from
them.

**Impact:** backfilled with this phase's items; the rollup append is the step that gets skipped, so check the store's
count for this project after every extraction.
**Source:** 23.1.1-AFK-LOG.md

## phase-23.1.2 decisions Name the Read tool at every step that needs the reference, not once per skill

The instruction to open the reference file with the Read tool was placed at each landing point a prompt can reach
(lz-tpp step 4; lz-refactor's Doing section, step 3, the sweep and the loop audit), with matching timing words, instead
of once per skill.

**Rationale:** the transcript analysis found 124 of 136 failing runs opened no reference, and the failures sat in the
sweep and apply prompts that never reach the step holding the only instruction; a reviewer's request to keep one copy
was declined for that reason.
**Source:** 23.1.2-RESEARCH.md, 23.1.2-02-SUMMARY.md

## phase-23.1.2 decisions Replace example lines that taught the eval answers

lz-tpp's GREEN examples were rewritten so no example line equals or nearly equals an eval case's answer; a four-word
window guard over the prompts and fixtures found 0 shared windows at the reviewed ref.

**Rationale:** examples that match the cases measure copying, not reading; the confound with the read step was stated
and its split priced (about 7.23 USD) rather than paid.
**Source:** 23.1.2-02-SUMMARY.md, 23.1.2-03-SUMMARY.md, 23.1.2-SECURITY.md

## phase-23.1.2 decisions Pre-register the decision rule and the budget line before any spend

The three-rule decision rule, the run set and a per-part budget line were committed in plan 03 before the first paid
part, and the budget line stopped the run before part 4 when measured prices exceeded the 18 USD cap.

**Rationale:** the rule could not be bent after the results; the stop handed the overrun to Lars, who raised the cap
to 20 USD in his own words.
**Source:** 23.1.2-03-SUMMARY.md, 23.1.2-04-SUMMARY.md

## phase-23.1.2 decisions Count npx jest on the kata, and re-grade both sides

After the results, Lars ruled (2026-12-07, "1: OK") that any command that ran the case's own tests counts, npx jest
included; the eight kata ran-tests graders were widened and all 598 runs re-graded under both graders, record runs
included. Both readings stay in RESULTS.md.

**Rationale:** the old grader already accepted npm run test:jest, the same binary; the record rows read the same under
both graders, so the comparison stays like for like.
**Source:** 23.1.2-04-SUMMARY.md, 23.1.2-VERIFICATION.md

## phase-23.1.2 lessons A frozen grader can read a correct run as harm

Rule 2 read HARM because the Sonnet lz-refactor runs ran npx jest, which the ran-tests grader did not count, although
every run's tests passed. The no-harm rows need a grader audit against what the models actually run before the rule
is trusted.

**Context:** 16 of 16 Sonnet lz-refactor runs ran npx jest; all 5 Opus runs ran npx vitest run.
**Source:** 23.1.2-04-SUMMARY.md, evals/results/leaf-read-23.1.2/RESULTS.md

## phase-23.1.2 lessons A grader change has three surfaces: graders, the test table and the fixture

The jest change updated the graders and grade.test.ts but missed evals/fixtures/graders/ran-tests-kata.json, so
check-cases failed; the orchestrator missed it by filtering the chain's output to node:test lines.

**Context:** the verifier caught it by reading the chain's exit code; fixed in 8424ec6a.
**Source:** 23.1.2-VERIFICATION.md

## phase-23.1.2 lessons Read a check chain's exit code, not its tail

A filtered or tailed chain can show green test counts while a later step exits 1.

**Context:** the same miss as above; every later chain run recorded its exit code.
**Source:** 23.1.2-VERIFICATION.md, 23.1.2-VALIDATION.md

## phase-23.1.2 lessons Price the measured cost per suite, not one rate for all

apply-lz-refactor cost about 40 percent more per run than priced (Sonnet 0.208 against 0.142 USD), which tripped the
budget stop.

**Context:** the other suites ran near their priced rates.
**Source:** 23.1.2-04-SUMMARY.md

## phase-23.1.2 patterns A re-grade script over transcripts as the integrity check

Grading every run from its transcript twice, with the graders its cases tree held and with the new graders, first
reproduces every recorded verdict (0 mismatches over 2637), then shows exactly which rows a grader change moves.

**When to use:** any time a grader changes after results, or a result's integrity is in question.
**Source:** 23.1.2-04-SUMMARY.md

## phase-23.1.2 patterns A wrong-file control in every grader proof

Each leaf-read grader test now fails a Read of the skill's own SKILL.md and of a non-leaf reference file; loosening a
grader to '.' or 'references' was shown to fail the test.

**When to use:** any test that proves a grader passes the right input should also prove it fails a near miss.
**Source:** 23.1.2-REVIEW-FIX.md

## phase-23.1.2 patterns Run folders stay with the checkout that ran them

Plan 04 ran in its own worktree (the isolation guard required it); its git-ignored run folders stayed there, so later
re-grades and the crosscheck ran in that worktree, which is kept until the phase closes.

**When to use:** any paid run in a worktree; never remove it before the records that read its folders are final.
**Source:** 23.1.2-04-SUMMARY.md, 23.1.2-VALIDATION.md

## phase-23.1.2 patterns Grader-uncounted reads are a side figure, not a fix target

16 of 17 leaf-read misses opened the right file with Bash cat, which the grader (Read tool only) does not count. The
figure is recorded as a side scan and does not change the outcome.

**When to use:** report how the misses happened before changing skill text or graders again.
**Source:** 23.1.2-04-SUMMARY.md

## phase-23.1.2 surprises The lift was large on Sonnet and small on Opus

Sonnet's four apply rows went from 0 of 15 to 6-8 of 8; Opus rows rose less, with only lz-refactor clearly above its
record.

**Impact:** the next reading work should look at Opus separately.
**Source:** evals/results/leaf-read-23.1.2/RESULTS.md

## phase-23.1.2 surprises Auto mode ran commands the allow list did not name

The slim runs' allow list names npx vitest, not npx jest, yet auto mode approved npx jest; 7 jest calls piped into grep
were refused.

**Impact:** a run's allow list does not bound what the model runs; graders must not assume it does.
**Source:** evals/results/leaf-read-23.1.2/RESULTS.md

## phase-23.1.2 surprises The safety classifier went down mid-run

Part 4 stopped before launch when the auto-mode classifier returned no verdicts; nothing was spent and the run resumed
later from the same state.

**Impact:** keep every paid part resumable from committed state, with the lock released between parts.
**Source:** 23.1.2-04-SUMMARY.md

## phase-23.2.1 decisions Break 100 lives in the three stryker.base.ts files, set last
`thresholds.break: 100` was set in the shared bases only after every row reached 100 (plan 13); the per-config
overrides from plans 01, 03 and 05 were removed so each setting has one owner.

**Rationale:** the nine tools/evals src shards share one config, so break 100 there would have failed every shard a
later plan had not reached yet.
**Source:** 23.2.1-13-PLAN.md, 23.2.1-13-SUMMARY.md

## phase-23.2.1 decisions Windows-only branches get platform seams, not disables (D-13, option-c)
`killTree(pid, platform, run, kill)` and a pure `detachedFor(timeoutMs, platform)` let Linux CI assert the Windows
commands; earlier plans did the same for bashOf, tarCommand, withLocalBin, npmCliPath and argumentTrees.

**Rationale:** Lars chose option-c ("1. D-13: OK") after prior-art research; it keeps D-03's rule that a disable marks
only an equivalent mutant, and costs no Windows CI minutes.
**Source:** 23.2.1-CONTEXT.md (D-13), 23.2.1-12-SUMMARY.md

## phase-23.2.1 decisions Equivalent code is removed in preference to a disable
Where a mutant could not change any result, plans simplified or restructured the code instead of adding an R2
disable (plans 03-11 record this as their first deviation).

**Rationale:** removed code needs no reason that can go stale and hides nothing.
**Source:** 23.2.1-03..11-SUMMARY.md, deviations

## phase-23.2.1 decisions Every heavy mutation run goes to CI on its own ci/23.2.1-NN branch with a force=true dispatch
**Rationale:** D-02 and D-14; only a cache-free dispatch is proof, and branches are deleted at the end.
**Source:** 23.2.1-CONTEXT.md (D-14), every plan's R2/R1 recipe

## phase-23.2.1 decisions Block disables lifted wherever a test reaches the code (D-11)
Only kataToolchain, which starts real npm and vitest in tests too, keeps a block disable.

**Rationale:** the node-test runner records coverage in child processes, so "reached only as a process" code is covered.
**Source:** 23.2.1-CONTEXT.md (D-11), 23.2.1-REVIEW.md (WR-03)

## phase-23.2.1 decisions The kataToolchain block stays; only its reason and one line moved
**Rationale:** the roadmap goal names it as the one allowed exception; lifting it was out of scope for the review fix.
**Source:** 23.2.1-REVIEW.md, Fixes applied

## phase-23.2.1 lessons A disable's reason can be true only because of a bug
The copyTemplate `dereference` disable said following links makes no difference on Linux; that was true only because
Node.js 24's native cpSync ignores `dereference` for nested links. The code review caught it (CR-01); `filter: () => true`
fixed it.

**Context:** plan 09 deleted the failing Linux test and disabled the mutant instead of a D-10 fix.
**Source:** 23.2.1-09-SUMMARY.md (deviation 3), 23.2.1-REVIEW.md (CR-01)

## phase-23.2.1 lessons `next-line <Mutator>` disables every mutant of that mutator on the line
An EqualityOperator disable meant for `<` also hid the killable `>` mutants (WR-01); a ConditionalExpression disable on
the version guard hid the `if (true)` mutant every test kills (WR-02, 40 disables in 10 files).

**Context:** reasons that justify one replacement do not justify all of them; extract a tested function instead.
**Source:** 23.2.1-REVIEW.md (WR-01, WR-02)

## phase-23.2.1 lessons A test can pass for the wrong reason when fixture order equals the sorted order
The first digest-order test wrote files in name order, which libuv already returns, so the sort mutant survived.

**Context:** fixed with a folder `a/` beside `a.md`, where walk order and sorted order differ.
**Source:** 23.2.1-03-SUMMARY.md (deviation 2)

## phase-23.2.1 lessons Windows-only test assertions break every Linux row's dry run
A copyTemplate test that only held on Windows failed run 48114880829 on every row.

**Context:** a platform-dependent assertion belongs behind a platform parameter, not in a shared test.
**Source:** 23.2.1-09-SUMMARY.md (deviation 3)

## phase-23.2.1 lessons A Stryker disable comment before a ternary's colon does not apply
**Context:** it must sit after the colon, directly above the branch it names.
**Source:** 23.2.1-07-SUMMARY.md (deviation 3)

## phase-23.2.1 lessons Local Stryker dry runs fail on Windows for a stage.test.ts process test
The test passes under `node --test` and in CI but fails inside the Stryker sandbox on Windows, so every measurement
came from CI.

**Context:** reinforces D-02 (heavy runs in CI only).
**Source:** 23.2.1-10-SUMMARY.md (deviation 4), 23.2.1-11-SUMMARY.md (deviation 3)

## phase-23.2.1 lessons Executor briefs must carry the shared-machine lock rules
Plan executors ran the full check without the heavy lock until Lars said "Comply with /lars-shared-machine"; later
briefs quoted the rules, and the orchestrator announced each worker slot.

**Context:** subagents cannot message peer sessions, so the orchestrator watches `heavy-lock status` and announces.
**Source:** .planning/STATE.md (Last activity, plan 12-13)

## phase-23.2.1 patterns Platform as a defaulted parameter
`fn(..., platform: NodeJS.Platform = process.platform)` with any OS call injected as a typed function, so one Linux test
covers every branch.

**When to use:** any branch on `process.platform` that CI cannot reach.
**Source:** 23.2.1-07..12-SUMMARY.md

## phase-23.2.1 patterns One tested `isMain(import.meta.main, import.meta.filename)` for every command line
It throws below Node.js 22.18 and returns the main flag, so no guard needs a disable.

**When to use:** every CLI module's entry guard.
**Source:** 23.2.1-REVIEW.md (WR-02 fix 4ced172e)

## phase-23.2.1 patterns Drift guard between copied configs
`stryker-base.test.ts` fails when a workspace base differs from tools/evals's in any line except a comment,
`tsconfigFile` or `tempDirName`; the validator proved it fails on `break: 99`.

**When to use:** whenever config is copied across packages that cannot import each other.
**Source:** 23.2.1-01-SUMMARY.md, 23.2.1-VALIDATION.md

## phase-23.2.1 patterns Control run before trusting a gate
Run 48053267030 deliberately failed a 76.17 row against break 100 before the gate was relied on.

**When to use:** any new threshold or check.
**Source:** 23.2.1-01-SUMMARY.md

## phase-23.2.1 patterns Per-plan merge check from the CI artifacts
`gh run view` (head sha, conclusion), `gh run download` into a fresh folder, a live-count script over every report,
identity and scope checks, then merge.

**When to use:** accepting a worker's mutation result.
**Source:** .planning/STATE.md (Last activity entries)

## phase-23.2.1 patterns Push paths equal the cache key's inputs
A workflow whose cache key hashes files outside its push paths can miss a run that changes a test's outcome.

**When to use:** every cached CI workflow.
**Source:** 23.2.1-13-PLAN.md (D-07)

## phase-23.2.1 surprises Node.js 24's cpSync ignores `dereference` for nested links without a filter
**Impact:** template run folders on Linux held absolute links back into the template (CR-01).
**Source:** 23.2.1-REVIEW.md (CR-01)

## phase-23.2.1 surprises libuv returns folder entries in name order on every platform
**Impact:** sort mutants survive unless a fixture makes walk order differ from sorted order.
**Source:** 23.2.1-03-SUMMARY.md

## phase-23.2.1 surprises `git add -A` on Linux reads the file mode from disk
**Impact:** the kata fixture's exec bit was lost, leaving the exec-bit code NoCoverage until the fixture chmods 0o755.
**Source:** 23.2.1-09-SUMMARY.md (deviation 4)

## phase-23.2.1 surprises The Edit and Write tools turn a `\uXXXX` escape back into the raw character
**Impact:** the U+E000 fix had to use the `\u{E000}` form.
**Source:** 23.2.1-REVIEW.md (WR-04 fix 6b5c03ce)

## phase-23.2.1 surprises Real bugs found by survivors (D-10)
A non-ASCII grader name dropped because `git ls-tree` quotes it (c5898290), surnames missed in names like quill.1.md
(a8fabdc3), and shown() rewriting backslashes in messages (8be06392).

**Impact:** mutation testing paid for itself beyond the score.
**Source:** 23.2.1-09/10/11-SUMMARY.md

## phase-24 decisions Per-entry recorded verdict replaces the OPEN-count ratchet
Each evasion entry records `caught`, `open` or `ceiling`; any entry whose measured verdict differs fails the suite
and names the entry. A shape check runs before every mode, so a missing or misspelled verdict fails.

**Rationale:** the count ratchet passed a net-zero swap (one evasion closes, another opens, count stays 8); the old
suite exited 0 on that swap in the Step 0 control.
**Source:** 24-CONTEXT.md (D-01), 24-01-SUMMARY.md

## phase-24 decisions Guard the copies now, build one source later
Copied files get drift tests in `tools/evals/copies.test.ts` (byte equality for true copies, marked-region or
filtered compare for near-copies); shared modules wait for Phases 25-26, which rewrite these files anyway.

**Rationale:** building a shared module before the port would be rewritten by the port; a path-based guard fails
loudly when the port renames a file.
**Source:** 24-CONTEXT.md (D-03..D-05), 24-03-SUMMARY.md

## phase-24 decisions The skill folders are the one source of the skill list
`identity.test.ts` reads `plugins/tddux/skills` and checks every listing place against it; CHANGELOG only has to name
every folder somewhere.

**Rationale:** Claude Code already discovers skills from those folders; released CHANGELOG sections stay as shipped.
**Source:** 24-CONTEXT.md (D-08..D-10)

## phase-24 decisions Plans ran one at a time on the main checkout
Dispatch isolation was set to `none` per plan instead of worktrees.

**Rationale:** worktrees lack `node_modules`, and 24-02's check runs 24-01's suite.
**Source:** .planning/AFK-LOG-2026-12-09.md

## phase-24 lessons A guard needs its own failing control, not only a green run
The first review found four guards that still passed after the thing they guard was gone (no `e2e-*` folder, an
`--only` id matching nothing, near-copy compares narrower than the shared code, a mutation path filter missing
inputs).

**Context:** every plan ran controls for the case it was built for; the gaps were the neighbouring cases.
**Source:** 24-REVIEW.md, 24-REVIEW-FIX.md

## phase-24 lessons Research can invalidate an auto-picked decision
D-06 ("add the check as it stands") left success criterion 3 false, because the refactor workspace checked no e2e
prompt at all; it was amended after research.

**Context:** an `--auto` discuss picks before research has measured the code.
**Source:** 24-CONTEXT.md (D-06), 24-RESEARCH.md

## phase-24 lessons A test that reads a file must be in the mutation workflow's paths and key
Twice (WR-04, then the new guard-controls test) a test read files the Evals mutation push paths and cache key did
not list, so an edit there would neither trigger a run nor change the key.

**Context:** the paths and key are hand lists in `evals-mutation.yml`.
**Source:** 24-REVIEW.md (WR-04), 24-VALIDATION.md

## phase-24 lessons Manual controls can be automated without a seam
The GATE-01 and D-07 controls ran by hand in execution; the nyquist auditor automated all of them by copying the
scripts into an OS temp tree and running edited copies there.

**Context:** both scripts locate their inputs relative to their own file, so a copied tree is enough.
**Source:** 24-VALIDATION.md

## phase-24 patterns Byte-identical marked regions for shared code in near-copies
Mark the shared part with `// <name>: begin` / `end` comments in both files and compare the regions in a test;
a missing marker throws.

**When to use:** two files that must differ in places but share logic, before a shared module exists.
**Source:** 24-02-SUMMARY.md, 24-REVIEW-FIX.md (WR-03)

## phase-24 patterns Run guarded scripts on copies in a temp folder
Copy the script and the inputs it reads into an OS temp folder, edit the copy, assert the exit code and the named
line, remove the folder in `t.after`.

**When to use:** proving a checker fails on a bad input without touching the tracked tree.
**Source:** 24-VALIDATION.md (`tools/evals/guard-controls.test.ts`)

## phase-24 patterns Build forbidden-looking samples from parts at run time
Email-shaped control samples are joined at run time and use the reserved `example.invalid` domain, so no literal
reaches a commit.

**When to use:** any control for the public-repo email allowlist.
**Source:** 24-02-SUMMARY.md, 24-SECURITY.md (T-24-05)

## phase-24 surprises The old evasion suite never failed on a closed evasion
It counted by recorded state, so a closed evasion only showed up as a count change; the net-zero swap was invisible.

**Impact:** GATE-01 needed a redesign of the compare, not a new threshold.
**Source:** 24-RESEARCH.md, 24-01-SUMMARY.md

## phase-24 surprises Nine listing places, not eight
Research found nine shipped places naming the skills plus a hardcoded copy in `identity.test.ts`, one more than the
milestone audit counted.

**Impact:** D-09 was widened before planning.
**Source:** 24-CONTEXT.md (D-09)

## phase-25 decisions Port and split first, close evasions second
Plans 01-05 ported with printed output byte-identical to a committed capture; only 06-07 changed gate behaviour.

**Rationale:** a behaviour change mixed into a port cannot be told apart from a port bug.
**Source:** 25-CONTEXT.md (D-01, D-14)

## phase-25 decisions Record what the gate cannot reach as a ceiling, with the reason
Paraphrased evasions are ceilings; the suite fails if the gate starts catching one.

**Rationale:** a literal-phrase gate cannot read paraphrase.
**Source:** 25-CONTEXT.md (D-12), 25-REVIEW-FIX.md

## phase-25 lessons A rule that passes on an empty match checks nothing
The forward-handoff rule passed with no handoff at all, and its test asserted that pass; a floor on today's count
fixed it.

**Context:** only an outside review found it.
**Source:** 25-REVIEW-A.md (CR-01)

## phase-25 lessons Real-tree tests run inside the Stryker sandbox on instrumented copies
The layout guard counted Stryker's instrumented `run.ts` (511 lines, source 232) and stopped the shard before any
mutant ran; it now reads the checked-out workspace.

**Context:** every local check was green.
**Source:** 25-VERIFICATION.md, commit b56dfbf9

## phase-25 patterns Capture, port, compare
Commit every checker's printed output before a port and compare after each step.

**When to use:** any rewrite that must not change behaviour.
**Source:** 25-01-SUMMARY.md

## phase-25 patterns Tie CI shards to the source tree with a test
Expand each shard's mutate patterns and require exactly one shard per source file.

**When to use:** any hand-written CI shard list.
**Source:** 25-REVIEW-FIX.md (WR-08)

## phase-25 surprises `port-cases.ts` regenerates the trigger suites differently from what is committed
**Impact:** a question for Lars; not committed.
**Source:** 25-07-SUMMARY.md
