---
phase: 23
phase_name: "Agent-as-developer conversion of lz-red, lz-tpp and lz-refactor, plus the new lz-tdd-coach skill"
project: "lz-engineering-claude-plugins"
generated: "2026-12-01"
counts:
  decisions: 14
  lessons: 14
  patterns: 11
  surprises: 11
missing_artifacts:
  - "23-UAT.md"
---

# Phase 23 Learnings: Agent-as-developer conversion of lz-red, lz-tpp and lz-refactor, plus the new lz-tdd-coach skill

## Decisions

### Build the skill-contract check first and prove it RED before any skill text changes
`tools/evals/check-skills.ts` was written and committed before the conversion, with a recorded RED baseline of 64
problems at efb6c11; each later plan turned part of it GREEN. It grades every doing skill's report line through the
committed 22.1 graders (`readGraders` + `gradeRun`) instead of copying their regexes, and imports `publicContact` and
`emailShaped` from check-cases.ts so the two hygiene scans share one allowlist.

**Rationale:** Every later acceptance becomes a measurement, so "the skill now does the step" is a falsifiable claim
rather than a review opinion; one grader source and one allowlist cannot drift apart.
**Source:** 23-01-PLAN.md, 23-01-SUMMARY.md

### Convert lz-red first as the tracer, then copy its shape to lz-tpp and lz-refactor
lz-red got `## Doing the step`, the `- Doing mode:` / `- Explain mode:` labels and graded RED examples first; lz-tpp
and lz-refactor followed the same shape. Transitional mode-gate regexes accepted both label sets until Plan 05 retired
the old ones.

**Rationale:** lz-red's procedure already wrote the test and only one clause and one paragraph forbade running it, so
it was the thinnest full slice through skill text, references, routing gate, evasions suite and the new check.
**Source:** 23-02-PLAN.md, 23-02-SUMMARY.md, 23-04-SUMMARY.md, 23-05-SUMMARY.md

### lz-tdd-coach routes to the existing references in place and never copies them
The coach links all 23 top-level references through `${CLAUDE_PLUGIN_ROOT}` paths and reaches catalog and smell leaves
through a one-paragraph naming rule. Paths that contain a person's name in lower case stay as paths, because the files
do not move (D-14); the prose beside each names only the topic.

**Rationale:** Listing every leaf would add over 150 lines and repeat the indexes; links in place keep one copy of each
reference.
**Source:** 23-03-SUMMARY.md

### The green step runs the new test, then the changed module's tests (D-04), not the whole suite
The 23-04 executor shipped "the whole suite" because the orchestrator brief said so; the orchestrator reverted that in
cbd7eaf to match D-04. Plan 23-10 later moved the module run before the edit as well as after it.

**Rationale:** D-04 is a recorded phase decision; a brief that contradicts it is a mistake, not an override.
**Source:** 23-04-SUMMARY.md, 23-10-SUMMARY.md

### A refactoring that turns a test red is undone and the step stops; undo never goes through git
The plan's "take a smaller one" was not shipped. Undo means reversing the skill's own edits, never `git checkout`,
`restore`, `stash` or `reset`, which would discard the developer's uncommitted work (review finding U5-3). The refactor
run keeps the project's own test command rather than a module-only run (U5-4 left open on purpose).

**Rationale:** A refactoring can break callers outside the changed module, so a module-only run would miss what the
refactor step most needs to catch; git-level undo destroys work the skill did not make.
**Source:** 23-05-SUMMARY.md

### Mark the two doing-lz-refactor refactor-line rows not comparable instead of widening the grader
The doing suites give the model no shell, so a run that follows the converted lz-refactor writes
`REFACTOR: <names> -- tests not run (no shell tool)`, which refactor-line rejects by design. Claude resolved the
23-08 Blocked item by the alternative: no grader change, both rows labelled not comparable.

**Rationale:** AFK ruling 3 (2026-11-26) made refactor-line score shell runs only and check-skills enforces it;
widening the grader would reverse a recorded ruling for two rows.
**Source:** 23-08-SUMMARY.md, 23-AFK-LOG.md

### Template overlays go in before the arm, and a single overlay stays a string
`buildTemplate` now copies overlays (a string or an ordered non-empty list) before it arms the approvals snapshot. An
existing string overlay is not converted to a list.

**Rationale:** An overlay must be able to change what the snapshot records (the green templates remove the Conjured
item from it); keeping strings as strings leaves existing template folder names and hashes unchanged.
**Source:** 23-09-SUMMARY.md

### lz-tpp stops on a test that was red before the green step (Lars's gap-2 ruling)
lz-tpp runs the module's tests before editing; a pre-existing red test stops the step with nothing to undo. The stop
sentence names each failing test as the runner prints it and says what the developer needs to do: make it pass or mark
it skipped with the framework's own skip. lz-tpp never deletes, comments out, skips or edits it, and never reports a
count that leaves it out. GREEN grammar and grader unchanged. Lars ruled "1: OK" after oracle reports from xUnit Test
Patterns and Canon TDD.

**Rationale:** Sonnet wrote GREEN over pre-existing red tests in 7 of 10 runs; running the tests first makes the stop
cheap and leaves nothing to revert.
**Source:** 23-10-SUMMARY.md, 23-AFK-LOG.md

### Keep D-01: only an explicit ask to explain goes to lz-tdd-coach
A question about the developer's code gets the step done (D-01); an ask to explain, define or look up an idea goes to
the coach (D-14). Lars chose option (A), "1: OK", and trigger-lz-refactor-06, -07 and -09 were retagged to expect the
coach (4e9b39d). The extension of the rule to lz-red and lz-tpp is Claude's reading of Lars's "2: OK", told to Lars.

**Rationale:** Moving the explain triggers to the coach had pulled real doing asks ("which refactoring fits here?") away
from lz-refactor; the explicit-ask line restores them without taking explanation asks from the coach.
**Source:** 23-11-SUMMARY.md, 23-AFK-LOG.md

### Gap 1 is measured by refactor-line plus a transcript scan, not by loop-lines
loop-lines reads only the final message, and D-05 gives each step exactly one report line written at the end of that
step. Lars answered Question A with "1: OK": refactor-line on the final message plus a transcript scan (lz-refactor
loaded, RED, GREEN and REFACTOR in order across the run's messages, each goal behaviour tested) is gap 1's evidence;
loop-lines is still reported beside it.

**Rationale:** Changing the skill to repeat lines would break D-05; changing loop-lines would break D-09; a recorded
decision moves only with Lars.
**Source:** 23-12-SUMMARY.md, 23-AFK-LOG.md

### Close Phase 23 with three overrides deferred to Phase 23.1.1, "not accepted as is"
The Sonnet loop output (truth 5), trigger-lz-refactor Sonnet recall 21/25 (truth 13) and the unexercised advice-only
path (truth 9) passed by override, each deferred to Phase 23.1.1 with ROADMAP tracking. Lars's ruling, verbatim: "1:
OK". 23.1.1's cap went from 25 to about 31 USD to add a loop re-run and an advice-only eval case.

**Rationale:** What Phase 23 delivers is measured (doing step on all three skills, the D-02 stop, D-05 lines, coach
split, the loop on Opus); the remaining items are Sonnet-side or measurement-side and 23.1.1 must re-measure them rather
than inherit this verdict.
**Source:** 23-VERIFICATION.md

### A paid run books a timing-sensitive lock only when its run set sets `timing`
Lars approved dropping the timing-sensitive flag for the rest of 23-12 ("1: OK"); a603dc6 added a per-run-set `timing`
setting, default off. Units 3 to 9 of 23-12 ran on a plain heavy slot with wall clock recorded as not measured.

**Rationale:** The harness had booked every paid run as timing-sensitive, which blocks other sessions more than the
measurement needs.
**Source:** 23-12-SUMMARY.md, 23-AFK-LOG.md

### README "will not do" bullets claim only what each SKILL.md states
"Commit unless asked" appears for lz-refactor only, because lz-red's and lz-tpp's SKILL.md say nothing about
committing. If the no-commit rule should hold for all three, it goes into those SKILL.md files first.

**Rationale:** The README would otherwise claim behaviour the skills do not state (T-23-21).
**Source:** 23-07-SUMMARY.md

### Fowler Sources go to Phase 23.1's ATTRIBUTION.md, not into shipped references
D-11 item C9 was not added to the shipped references; Lars approved the move with "2: OK".

**Rationale:** D-16 puts source attribution in one shipped ATTRIBUTION.md rather than spreading it through references.
**Source:** 23-07-SUMMARY.md, 23-AFK-LOG.md

---

## Lessons

### A regex change alone left the mode gate GREEN on the old label
Changing the mode-gate split to read only `- Doing mode:` / `- Explain mode:` did not fail on an old `- Coach mode:`
label: without the new label the split kept the whole section and admission passed on its tokens. A label-presence
check was needed, then evasion entries M18a and M18b to keep proving it.

**Context:** Found by the 23-05 mutation proof on a temp copy; a selector edit is not proven until a mutation turns the
gate RED.
**Source:** 23-05-SUMMARY.md

### The grader review missed that fixture red tests meet the converted stop rules
The gilded-rose templates held the kata's `should foo` placeholder and an armed snapshot recording old Conjured
behaviour. The converted lz-tpp stopped or wrote `2 of 4 tests green` (green-line 0/8), and lz-refactor refused to
refactor without a green safety net (edited-production fell to 3/5, 0/3, 0/5, 0/3). Step 6a of the 23-08 grader review
did not catch it; four gap plans and a second paid run followed.

**Context:** A skill that adds stop rules changes what a fixture's pre-existing failures do; check that the template is
green apart from the step's own test before a paid run.
**Source:** 23-08-SUMMARY.md, 23-09-PLAN.md, 23-AFK-LOG.md

### A new grader that passes every saved run, violators included, does not discriminate
names-prior-red matched `should foo`, which also names a green approvals test, so it passed 8 of 8 saved runs including
the two that wrote GREEN over the red test. The prior-red case also had no grader for "change no code" (CR-01); a run
that edited `app/gilded-rose.ts` and only left out the GREEN line passed all eight graders.

**Context:** The free re-grade showed the 8/8 but the plan read it as fine; the code review caught both before the paid
23-12 run, which added production-untouched graders and narrowed the pattern.
**Source:** 23-REVIEW.md, 23-10-SUMMARY.md, 23-12-SUMMARY.md

### loop-lines reads only the final message
A slim run's `lastMessage` is the final assistant text. Opus runs that wrote RED lines in earlier messages failed
loop-lines while working as D-05 asks; in 23-12 every Opus loop run failed loop-lines and passed refactor-line.

**Context:** A grader that reads one message cannot judge a multi-step loop; the gap-1 measure moved to refactor-line
plus a transcript scan.
**Source:** 23-12-SUMMARY.md

### The template cache key ignored overlay content, and nothing proved the green templates green
The folder name and `sameRecipe` hashed only the recipe JSON, so an overlay change reused a stale folder (WR-02). The
"green" claim rested on one manual measurement, with no build-time proof (WR-03). Both were fixed before 23-12: overlay
tree ids in the key and a `"green": true` build check.

**Context:** A cache keyed on a path rather than its content serves stale fixtures without warning.
**Source:** 23-REVIEW.md, 23-12-SUMMARY.md

### Worktree executors without `node_modules` could not run `npm run check` as one command
Plans 23-04, 23-06, 23-07, 23-08 and 23-10 ran every step but `tsc` one by one, since `tsc` exits 1 with TS2688 and
installing was not allowed. From 23-08 Task 3, 23-09, 23-11 and 23-12 on, executors ran `npm ci --ignore-scripts` from
the committed lockfiles in worktrees whose `node_modules` did not link into the main checkout.

**Context:** Briefs for worktree executors should say up front whether a clean install is allowed, or the orchestrator
must run the full checks after the merge.
**Source:** 23-04-SUMMARY.md, 23-10-SUMMARY.md, 23-11-SUMMARY.md, 23-12-SUMMARY.md

### Worktree isolation refuses the GSD plan-commit ledger in the shared git folder
Executors could not write the ledger under `.git/worktrees/<id>/`; each recorded the base commit in the SUMMARY
frontmatter and measured `commits` with `git rev-list --count <base>..HEAD` instead.

**Context:** Recurred in 23-02, 23-03, 23-04, 23-10 and 23-12; plan for it rather than rediscovering it per plan.
**Source:** 23-02-SUMMARY.md, 23-03-SUMMARY.md, 23-10-SUMMARY.md

### Reviewer gates belong to the orchestrator, because executors have no Agent tool
Every skill-text plan left its G1 gate (contract reviewer plus unprimed reviewer) for the orchestrator after the merge,
and the fixes landed in follow-up commits.

**Context:** Plans that put a review gate inside a task cannot be met by the executor; the gate runs after the executor
returns.
**Source:** 23-04-SUMMARY.md, 23-10-SUMMARY.md

### An orchestrator brief that contradicts a recorded decision gets followed
The 23-04 executor ranked the brief over the plan and shipped "run the whole suite", contradicting D-04; the
orchestrator had to revert it.

**Context:** Briefs must quote the CONTEXT decisions they touch, not paraphrase them more loosely.
**Source:** 23-04-SUMMARY.md

### A slot-end guard that misparsed the lock status killed a paid run seconds after it started
The guard broke on the ", pid" suffix of the status line, stopped the 23-08 unit 2 tree right after the acquire and
released the lock. Its outer loop re-armed, so the old guard was still running later and would have acted on the next
acquire.

**Context:** A guard should exit without stopping anything when it cannot parse, and stale guards must be stopped once
replaced.
**Source:** 23-08-SUMMARY.md, 23-AFK-LOG.md

### Unprimed reviewer records lived only in the session transcript
The 23-02 and 23-03 gates had unprimed reviewers, but no SUMMARY named them; the orchestrator recovered the records
from transcript eb5dc786 so Question B was not needed.

**Context:** Name each reviewer (and which one was unprimed) in the plan SUMMARY when the gate closes.
**Source:** 23-12-SUMMARY.md, 23-AFK-LOG.md

### Moving explain triggers to the coach cost lz-refactor its triggering
After the conversion trigger-lz-refactor skill-fired fell to Sonnet 12/25 and Opus 12/15 (baseline 25/25, 15/15), and
trigger-lz-red Opus to 11/17. The explicit-explanation boundary brought lz-red back to baseline and lz-refactor to
21/25 and 15/15; Sonnet's 21/25 is still below the baseline interval.

**Context:** Description edits that move triggers between skills need the trigger suites re-run, not only the routing
gate.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

### Per-line substring checks miss phrases split by a line wrap or read through CRLF
The variant single-axis check joins added lines and collapses whitespace before matching, and splits on `/\r?\n/`; a
phrase split between an added line and an unchanged line (V6-3) is still not caught.

**Context:** SKILL.md prose is hard-wrapped; a text guard over it must match across wraps.
**Source:** 23-06-SUMMARY.md

### A stale scratchpad file with the same name gave a commit the wrong subject
The first 23-01 Task 1 commit took a message file left by an earlier session; it was amended before push. Later
message files used names unique to the plan.

**Context:** Commit-message files in a shared scratchpad need names unique to the plan or task.
**Source:** 23-01-SUMMARY.md

---

## Patterns

### Instrument-first RED baseline
Write the check, prove it RED on today's text and record the full output, then let each plan turn its part GREEN.

**When to use:** Any phase whose acceptance is a text or behaviour contract that a script can measure.
**Source:** 23-01-SUMMARY.md

### Tracer slice, then copy the proven shape
Convert the thinnest complete slice first (lz-red), keep transitional selectors that accept both shapes, then tighten
them when the last slice lands.

**When to use:** The same structural change across several sibling skills or modules.
**Source:** 23-02-PLAN.md, 23-05-SUMMARY.md

### Mutation proof on a temp copy through a root override
Copy the plugin and corpus into a temp folder, mutate one label, run the gate with `RGR_ROUTING_ROOT` pointed at the
copy, print FAIL, SUMMARY and exit code, and delete the copy in a `finally`.

**When to use:** Proving a gate catches a change without touching the real tree.
**Source:** 23-05-SUMMARY.md

### Content-hash stamp beside generated trees
Build mode deletes the stamp, runs the builder and writes a new stamp (source digest plus a digest per built tree) only
on exit 0; verify fails on a missing or stale stamp, a tree edited after the build, or a missing file.

**When to use:** Any generated tree that later runs depend on and that can go stale silently.
**Source:** 23-06-SUMMARY.md

### Free stub dry run, then a budget check before every paid unit
Plan runs with `planRuns`, run the plugin-eval suites against stubs (pluginTree checked on every result), price per
unit from measured means, then before each unit check
`spent + 1.10 x ratio x (this unit + rechecks listed + every later unit) <= cap` and write the line before starting.

**When to use:** Any metered eval run under a USD cap.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

### Free re-grade of saved runs before a paid run
Grade the new case's graders against saved transcripts with `readGraders`, `gradeRun` and `runEvidence` to see which
runs they pass and fail before spending.

**When to use:** Adding or changing a grader whose behaviour can be checked on runs already paid for; read a grader
that passes every run as a warning.
**Source:** 23-10-SUMMARY.md

### Minimal-pair boundary trigger cases
Pairs that share the code and setting and differ only in the explicit explanation ask, tagged `boundary`, never
`baseline`; quiet prompts avoid "no code changes" clauses that would pull toward the advice path.

**When to use:** Pinning a routing line between two skills.
**Source:** 23-11-SUMMARY.md

### Contract reviewer plus an unprimed reviewer, with re-check rounds
One reviewer briefed with the plan's must_haves, rulings and rule list; one with a neutral from-scratch brief. The
orchestrator fixes, then the same reviewers re-check until findings are closed, declined with a reason, or carried.

**When to use:** Every skill or reference text change (D-10, AGD-11).
**Source:** 23-05-SUMMARY.md, 23-10-SUMMARY.md, 23-11-SUMMARY.md

### One fixture per grader key, check-cases RED then GREEN
Write the case's graders, run check-cases to see "has no fixture" for each new key, then add pass and fail fixtures
with real near misses.

**When to use:** Adding eval cases with new grader keys.
**Source:** 23-10-SUMMARY.md, 23-11-SUMMARY.md, 23-REVIEW.md

### Source rule and comparability labels for before/after tables
Re-graded baseline cells are read from the Notes, never the table; rows run on changed fixtures carry
`(fixture changed 23-09)`; rows a grader cannot score are marked not comparable.

**When to use:** Comparing a new eval arm with a baseline that was re-graded or ran on other fixtures.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

### Split a heavy unit by the cell's model counts to fit a 30-minute slot
`run` has no run-subset option, so the loop arm ran with `claude-sonnet-5-5: 3` first, then raised to the full counts,
each part sized from the measured rate of the part before.

**When to use:** A paid unit that may overrun Lars's 30-minute heavy-lock limit.
**Source:** 23-12-SUMMARY.md

---

## Surprises

### The 23-12 loop arm cost 3.09 USD against 13.38 projected
The projection assumed three cycles per run; each run finished in one or two cycles because the red step wrote the
three goal behaviours' tests together.

**Impact:** 23-12 spent 32.84 of the 55 USD cap (0.75 of the 44.05 projection). It also exposed that the red step
writes several tests at once, now part of 23.1.1's scope ("one test at a time in the red step").
**Source:** 23-12-SUMMARY.md, 23-VERIFICATION.md, 23-AFK-LOG.md

### 23-08 also came in under its projection, but per suite the costs scattered
23-08 spent 47.97 of 60 USD; the loop cost 3.20 against its 7.73 projection, while apply-lz-tpp ran 1.37 times its
projection. In 23-12 apply-lz-refactor-invoke ran 1.31 times and the trigger unit 1.07 times.

**Impact:** Per-suite means from earlier runs miss by up to a third either way; the per-unit stop ratio is what keeps
the cap safe.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

### Plan token estimates were far above the recorded actuals
Plans estimated 55000 to 150000 tokens; SUMMARY `actuals.tokens` record 2000 to 10100 (for example 23-01 110000 vs
9700, 23-10 65000 vs 5100, 23-03 70000 vs 2000). 23-05 records its figure as unmeasured.

**Impact:** Claude's reading, not stated in the artifacts: the two fields likely count different things, so a
calibration from them would mislead until it is clear what each field counts.
**Source:** 23-01-PLAN.md, 23-01-SUMMARY.md, 23-03-SUMMARY.md, 23-05-SUMMARY.md, 23-10-PLAN.md, 23-10-SUMMARY.md

### The first verification found three gaps, and the phase grew from 8 to 12 plans
gsd-verifier returned gaps_found 17/23: the loop never reached REFACTOR, Sonnet wrote GREEN over pre-existing red tests
7 of 10, and triggering regressed. Gap plans 23-09 to 23-12 and a second paid run followed.

**Impact:** Four more plans, two more review gates and 32.84 USD more spend before the phase could close.
**Source:** 23-AFK-LOG.md, 23-09-PLAN.md, 23-12-PLAN.md

### In 23-08 no loop run reached REFACTOR, though the report lines did reach the final message
apply-loop loop-lines and refactor-line were 0/8; runs ended with RED and GREEN or no line, and 2 Opus runs offered the
next step instead. After 23-10, 7 of 8 plugin runs loaded lz-refactor and wrote a REFACTOR line.

**Impact:** The lz-tpp to lz-refactor hand-off needed explicit "without asking" loop wording in all three skills.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md

### doing-lz-tpp-invoke stopped discriminating because the converted skill edits on invoke
edited-production went from 0/5 and 0/3 to 5/5 and 3/3 on the with side, so both sides edit and the suite no longer
separates them.

**Impact:** A behaviour change in the skill can erase the with/without contrast a suite relied on; read
"discriminates" per suite after each conversion.
**Source:** 23-08-SUMMARY.md

### A Sonnet loop run wrote a REFACTOR line without loading lz-refactor
In 23-12 Sonnet run 4 loaded lz-red and lz-tpp only, yet ended with a REFACTOR line.

**Impact:** A report line alone does not prove the skill ran; the transcript scan's "Skills loaded" column is needed
beside the line graders.
**Source:** 23-12-SUMMARY.md

### trigger-lz-red-38 kept lz-red quiet on Sonnet but never loaded the coach
coach-fired 0/5 on Sonnet, 3/3 on Opus; the 23-11 re-check had read this case at medium confidence.

**Impact:** Recorded as an advisory; 23.1.1 keeps case 38 unchanged and adds a realistic coach case.
**Source:** 23-12-SUMMARY.md, 23-VERIFICATION.md

### The converted lz-refactor refused to refactor on a red placeholder and asked to run jest
Several 23-08 apply-lz-refactor runs asked to run `npx jest`, which is not on the allow list, and asked Lars to fix the
placeholder, as its stop rule demands; on the old text the model refactored anyway.

**Impact:** Stop rules that work as written can read as regressions on an imperfect fixture; this fed the 23-09
green templates.
**Source:** 23-08-SUMMARY.md

### Plan facts measured at planning time had moved by execution
Plans 02-05 had added a lead-in paragraph inside step 1 of all three skills, though 23-06 said no plan edits step 1;
the variant trees built at `<repo>/out/`, not `variants/out/`; `.oracle/clean-code/` existed, so RCM moved to the
in-oracle list in PROJECT.md.

**Impact:** Executors re-measured the plan's "Measured at HEAD" facts before editing, which caught each difference.
**Source:** 23-06-SUMMARY.md, 23-07-SUMMARY.md

### Usage limits, pauses and an account switch interrupted both paid runs
23-08 stopped at a 5-hour usage limit in unit 2, lost two runs to the guard error, and waited out two Lars pauses
("All heavy work must pause between 10:50 and 12:10 today"); 23-12 held after unit 2 for an account switch and a
harness change. The refused runs recorded no cost and no run was lost twice.

**Impact:** Paid runs must be resumable unit by unit with per-unit commits; both runs finished inside their caps
despite the stops.
**Source:** 23-08-SUMMARY.md, 23-12-SUMMARY.md, 23-AFK-LOG.md
