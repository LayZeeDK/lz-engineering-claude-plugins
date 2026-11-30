---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
fixed_at: 2026-11-30T01:34:05Z
review_path: .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-REVIEW.md
iteration: 1
findings_in_scope: 8
fixed: 8
skipped: 0
status: all_fixed
---

# Phase 23: Code Review Fix Report

**Fixed at:** 2026-11-30T01:34:05Z
**Source review:** .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-REVIEW.md
**Iteration:** 1
**Scope:** critical_warning. The Info findings IN-01..IN-06 are out of scope and stay open in REVIEW.md.

**Summary:**
- Findings in scope: 8 (CR-01, WR-01..WR-07)
- Fixed: 8
- Skipped: 0

The commits are on branch `gsd-reviewfix/23-45866`, which starts at `0e15b51` (the tip of
`gsd/lz-tdd-0.0.3-lz-red` when the run began). The fixer did not merge them into
`gsd/lz-tdd-0.0.3-lz-red`; the orchestrator merges.

Every fix is a change to agent instructions, so the gates below prove only that the files still parse
and that the report-line grammars still pass their graders. Whether an agent follows the new wording
is a behavior claim that only the metered eval can measure, and that eval was not run. Each fix that
changes what the agent does is therefore marked "requires human verification".

## Verification

The five gates ran in the isolated worktree
`.claude/worktrees/rf-23-45866-1795995666` (removed after the run), after `npm ci` in its three
packages (`tools/evals`, `.claude/skills/lz-red-workspace`, `.claude/skills/lz-refactor-workspace`).
They ran once on the base `0e15b51` and again before every commit; each run exited 0, including the
run on the final tree at `c396aba`:

- `node tools/evals/check-skills.ts`
- `npm --prefix tools/evals run check` (the known-flaky dry-run.test.ts:201 did not fail in any run)
- `npm --prefix .claude/skills/lz-red-workspace run check`
- `npm --prefix .claude/skills/lz-refactor-workspace run check`
- `claude plugin validate . --strict`

The worktree used its own fresh `node_modules`, so a rerun in the main checkout after the merge uses
a different install of the same lockfiles. The changed files are ASCII only, and the diff holds no
email-shaped token.

## Fixed Issues

### CR-01: lz-tpp undoes its change with no rule against git, so the undo can discard the developer's uncommitted work

**Files modified:** `plugins/lz-tdd/skills/lz-tpp/SKILL.md`, `tools/evals/check-skills.ts`, `tools/evals/check-skills.test.ts`
**Commit:** 9312154
**Status:** fixed: requires human verification
**Applied fix:** lz-tpp's "Doing the step" now uses lz-refactor's wording: undo by reversing your own
edits, and never undo through git (`checkout`, `restore`, `stash`, `reset`), which also discards the
developer's uncommitted work. The rule sits after both undo cases, so it covers the first undo and
the retry. check-skills.ts now reports a doing SKILL.md that says "undo" without "never undo through
git" (matched after folding whitespace, like the stance phrases), with two new tests: one for the
problem, one for a rule wrapped across lines.

### WR-01: lz-tpp's retry rule leaves the first candidate's edit in place when the new test is still red

**Files modified:** `plugins/lz-tdd/skills/lz-tpp/SKILL.md`
**Commit:** d11e20b
**Status:** fixed: requires human verification (logic change to the retry rule)
**Applied fix:** In the "Otherwise" branch the agent now undoes the first candidate before trying the
next one, and undoes that one too before stopping, "so the code is as it was before the step".

### WR-02: The impasse skip has no way out, so the behavior loop either repeats or ends with a skipped goal test

**Files modified:** `plugins/lz-tdd/skills/lz-red/SKILL.md`, `plugins/lz-tdd/skills/lz-tpp/SKILL.md`
**Commit:** 51bf6df
**Status:** fixed: requires human verification (logic change to the loop's control flow)
**Applied fix:** lz-red's loop paragraph: once the simpler tests pass, remove the skip and hand the
hard test to lz-tpp again; on a second impasse for the same test lz-tpp takes the low-priority
transformation (its step 7(b)) instead of handing back; the loop never ends with a skip it added
still in place. lz-tpp step 7 mirrors it: (a) now says lz-red hands the hard test back, and (b)
covers "outside that loop, or on a second impasse for the same test inside it".

### WR-03: A regression lz-tpp causes outside the changed module is misreported by lz-refactor and left in place

**Files modified:** `plugins/lz-tdd/skills/lz-refactor/SKILL.md`
**Commit:** f37eb9f
**Status:** fixed: requires human verification (logic change to lz-refactor's stop rule)
**Applied fix:** What lz-tpp runs is unchanged (D-04 is locked). lz-refactor's stop paragraph now
says: inside lz-red's loop, a test that fails in the first run right after lz-tpp's GREEN line may be
that green change breaking a module lz-tpp did not run, so undo lz-tpp's change by reversing its
edits and run the tests again. A failure that goes away was caused by the green change: leave the
change undone and stop, naming the transformation and the test it broke. A failure that remains was
red before: put lz-tpp's change back and stop as for any test that fails before the first
refactoring. This uses the same undo-and-rerun test lz-tpp already applies to its own module run.
The reviewer suggested handing back to lz-tpp to try its next candidate. The fixer chose a stop
instead, because lz-tpp has no rule for receiving that hand-back, and its module-only run would miss
the same caller again, so the loop could repeat. Lars can change this to the hand-back if he prefers it.

### WR-04: lz-red's seam rule says both "stop and report" and "hand that to lz-refactor"

**Files modified:** `plugins/lz-tdd/skills/lz-red/SKILL.md`, `plugins/lz-tdd/skills/lz-red/references/testing-stance/seams-and-legacy.md`
**Commit:** 79e63a7
**Status:** fixed: requires human verification
**Applied fix:** The review offered two options. The fix takes the second: the seam case stays a
stop, worded like lz-tpp's stops ("making it is the refactor step's work, for the lz-refactor
skill"). The seams leaf now says the red step stops and names the seam as what is needed, and that
a later red step starts at the characterization test once the seam is in. The first option (a real
hand-off with a return) would run lz-refactor's pin-first rule against a target that has no seam,
which is the seam-order item U5-6 that the 23-05 reviewer gate left open. That item stays open,
untouched.

### WR-05: The no-shell GREEN form is not in lz-tpp's grammar and passes the grader only through an incidental word

**Files modified:** `plugins/lz-tdd/skills/lz-tpp/SKILL.md`
**Commit:** 6ae4bb6
**Status:** fixed
**Applied fix:** The grammar sentence now names both forms, adding
`GREEN: <number> (<transformation>) -- <test name> passes: not run (no shell tool)`, and the example
is `GREEN: 4 (constant -> scalar) -- adds two numbers passes: not run (no shell tool)`. The only
reader of the lz-tpp example lines is check-skills.ts. It grades the no-shell line with the
plugin-eval green-line grader (`GREEN: [^\n]+ -- [^\n]+ passes[^\n]*\s*$`), which now matches on the
test-name slot's `passes`, and `isNoShell` still finds `not run`. check-rgr-routing.mjs does not read
the report lines.

### WR-06: lz-red's "fix that test and run it again" has no report-line rule

**Files modified:** `plugins/lz-tdd/skills/lz-red/SKILL.md`
**Commit:** 18abd44
**Status:** fixed: requires human verification
**Applied fix:** After the PIN and false-green rules: a test fixed after a verdict is reported like
a new one, with its PIN line when it passes, or its RED line when the fix makes it fail in the code
under test. That red is a defect the old test hid, and it goes to lz-tpp only when the request asks
for the behavior. No new report form was added, so no grader changes.

### WR-07: "The stand-in goes in its own module" does not fit a missing method or a new export in an existing module

**Files modified:** `plugins/lz-tdd/skills/lz-red/SKILL.md`
**Commit:** c396aba
**Status:** fixed
**Applied fix:** The reviewer's wording: the stand-in goes where the real code will live (the module
the test imports, created only when it does not exist yet, or the existing class for a missing
method), never in the test file, and adding it never removes or rewrites anything already there.

## Left as they were

The items the G1 gates left open (U5-4 scope, U5-5, U5-6, U5-9, U5-13, V6-3, V6-6, V6-8, V6-9,
D7-11) were not touched. D-04 is unchanged: lz-tpp still runs only the new test and its module's
tests.

## Independent review of the fixes (orchestrator)

An unprimed reviewer read the merged fixes (2c8f937): 0 blocker, 6 warning, 9 info. The orchestrator
fixed W-01..W-06 and I-03 in f9b85cd (check-skills.ts, test-first, 40 tests) and 26ca662 (skill
wording). The reviewer's re-check closed W-01..W-05 and I-03, and found W-06 partly closed and five new
info items. Then fdf02b4 fixed I-01, N-01 (lz-tpp ranks again after a second impasse instead of being
told the outcome) and N-04.

Left open (info, recorded for the milestone audit):
- W-06 rest: the undo check misses inflections ("reverted", "rolled back", "undoes"), `git clean`,
  and a ban spelled "never undo through GitHub"; it reads SKILL.md, not references/.
- N-02: the rule that a stop names a still-skipped test lives in lz-red, while inside the loop the stop
  sentence is often written by lz-tpp or lz-refactor.
- N-03: the git-command check also fires inside a ban sentence that spells out `git checkout`; no
  shipped skill does that today.
- N-05: some branches of the undo patterns have no test; the milestone's 100% mutation run covers it.
- I-02, I-04..I-09 from that review are info and stay as recorded in its file.

---

_Fixed: 2026-11-30T01:34:05Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
