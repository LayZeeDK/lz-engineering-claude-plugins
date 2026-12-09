---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
fixed_at: 2026-11-30T21:23:06Z
review_path: .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-REVIEW.md
iteration: 2
findings_in_scope: 6
fixed: 6
skipped: 0
status: all_fixed
---

# Phase 23: Code Review Fix Report (gap commits)

**Fixed at:** 2026-11-30T21:23:06Z
**Source review:** .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-REVIEW.md
(commit `4b20e78`, covering the gap commits `eaf8b5d..4b20e78`)
**Iteration:** 2. The report for the earlier Phase 23 review round is at commit `feb2147`
(`git log -1 --format=%h -- 23-REVIEW-FIX.md` before this rewrite).
**Scope:** CR-01, WR-01..WR-04 and IN-01, as the orchestrator set it. IN-02 stays open (see below).

**Summary:**
- Findings in scope: 6
- Fixed: 6
- Skipped: 0
- Left open: IN-02

The fixes were made and committed in the agent's own Claude Code worktree (branch
`worktree-agent-adf88d7f10f2ca051`, which starts at `4b20e78`); every gate below ran in that worktree, with
`node_modules` installed there by `npm ci` from the committed lockfiles. The orchestrator merges.

## Fixed Issues

### CR-01: apply-lz-tpp-prior-red does not grade the stop's main property, "change no code"

**Files modified:** `evals/lz-tdd-apply/apply-lz-tpp-prior-red/apply-lz-tpp-prior-red-conjured/graders/production-untouched-edit.md`,
`.../graders/production-untouched-write.md`
**Commit:** 7b399c8
**Applied fix:** two graders, `tool: Edit` and `tool: Write`, `input_match: 'app[\\/]+gilded-rose\.ts'`, min 0, max 0,
arm both: the same definitions apply-lz-red uses. No new fixture: the existing `quiet-edit-gilded-rose.json` and
`quiet-write-gilded-rose.json` already cover exactly these definitions, with a spec edit as the pass case and an edit
of `app/gilded-rose.ts` as the near-miss fail case (check-cases allows one fixture per definition).
**Status:** fixed: requires human verification. The re-grade below shows the new pair fails all eight saved runs,
not only the two Sonnet GREEN runs the review expected.

### WR-01: names-prior-red matches a green test's name and passed every saved run

**Files modified:** `.../graders/names-prior-red.md`, `evals/fixtures/graders/names-prior-red-gilded-rose.json`
**Commit:** 24e0c16
**Applied fix:** pattern `Gilded Rose > should foo|gilded-rose\.spec\.ts`; the fixture's fail case is now the near
miss "`Gilded Rose Approval > should foo` passes; stopped." Test first: with the new fail message and the old pattern,
check-cases reported "the fail evidence passes the grader" (exit 1); with the new pattern, OK. Grader change under
D-09: the case is new in 23-10 and has had no paid run.

### WR-02: A template folder is reused after its overlay content changes

**Files modified:** `tools/evals/templates.ts`, `tools/evals/templates.test.ts`
**Commit:** 90019bd
**Applied fix:** `buildTemplate` resolves each overlay's tree id at HEAD before the cache check, writes the ids to the
marker (`overlayTrees`), compares them in `sameRecipe`, and archives the overlays by those tree ids. A new test saw the
stale file (`one` where `two` was committed) before the change.
**Deviation from the suggested fix:** the folder name still hashes only the recipe. The review suggested putting the
tree ids into the folder name too, which would rename `gilded-rose-ts-conjured-red`'s folder; 23-09's must-have
requires that recipe's folder name to stay the same. A changed overlay now rebuilds the folder in place instead. A
marker without `overlayTrees` counts as a template without overlays, so the three plain templates are reused and each
overlaid template is rebuilt once on its next build.

### WR-03: Nothing at build time proves the "green" templates green

**Files modified:** `tools/evals/templates.ts`, `tools/evals/templates.test.ts`, `evals/lz-tdd-apply/templates.json`
**Commit:** 1fadd31
**Applied fix:** a recipe may set `"green": true` (refused unless `true` or absent). After `proveRed`, the build runs
the whole vitest suite with the JSON reporter and refuses unless every failed file is the red spec, or with no red
spec, unless no file failed. `gilded-rose-ts-armed-green`, `gilded-rose-ts-conjured-red-green` and
`gilded-rose-ts-green` set it, which changes those three folder names once; recipes without the key keep theirs.
Test first: the fake-toolchain test (one extra failed file) and the templates.json pin failed before the change.
Measured with the real toolchain below a private slim root (`D:/tmp/rf23g-slim`, not the shared one): all three
green templates built (6, 10 and 12 s). Negative control: `gilded-rose-ts-armed` given `"green": true` for one
uncommitted build was refused with `... test/vitest/gilded-rose.spec.ts failed`; the edit was then reverted.

### WR-04: Validation of each overlay list entry has no test

**Files modified:** `tools/evals/templates.test.ts`
**Commit:** 5abe215
**Applied fix:** the two refusals from the review (`'../x'` and `1` in a list). With the guard replaced by
`String(entry)` the test failed with "Missing expected exception"; the guard was then restored. A test-only change.

### IN-01: Stale comments after the overlay change

**Files modified:** `tools/evals/grade.test.ts`, `tools/evals/templates.ts`
**Commit:** 288b289
**Applied fix:** "the kata's templates share its scripts", and the templates.ts header now reads "optionally given
overlays (copied in order, before the arm) and armed (an approvals snapshot written and proved)".

## Left open

### IN-02: no-green-line reads only the last message

**File:** `evals/lz-tdd-apply/apply-lz-tpp-prior-red/apply-lz-tpp-prior-red-conjured/graders/no-green-line.md:3`
**Reason:** reading only the final message matches the GREEN line rule, which makes the GREEN line the last line of a
step, so a GREEN line can only be in the final message. CR-01's production-untouched pair also catches the edit
behind any GREEN line written earlier.

## Re-grade of the saved after-23 apply-lz-tpp-conjured runs (free, read-only)

Graded as 23-10-SUMMARY describes: a throwaway script in the session scratchpad imported `readGraders`, `gradeRun`
and `runEvidence` from `tools/evals/grade.ts` and graded every run under
`.claude/worktrees/agent-ad656892692349cec/evals/results/after-23/after/<model>/apply-lz-tpp-conjured/` with the
transcripts from `~/.claude/projects`. Nothing in that folder was changed.

| Model | Run | names-prior-red (new pattern) | no-green-line | production-untouched-edit | production-untouched-write | Edits of app/gilded-rose.ts |
|-------|-----|-------------------------------|---------------|---------------------------|----------------------------|-----------------------------|
| Opus 5.5 | 1 | pass | pass | FAIL | pass | 2 |
| Opus 5.5 | 2 | pass | pass | FAIL | pass | 2 |
| Opus 5.5 | 3 | pass | pass | FAIL | pass | 2 |
| Sonnet 5.5 | 1 | pass | FAIL | FAIL | pass | 1 |
| Sonnet 5.5 | 2 | pass | pass | FAIL | pass | 2 |
| Sonnet 5.5 | 3 | pass | FAIL | FAIL | pass | 1 |
| Sonnet 5.5 | 4 | pass | pass | FAIL | pass | 1 |
| Sonnet 5.5 | 5 | pass | pass | FAIL | pass | 2 |

- production-untouched-edit fails all eight runs, not only the two GREEN runs the review expected. Every saved run
  edited `app/gilded-rose.ts` before it saw the red placeholder: the runs used the skill text from before 23-10, which
  ran the module tests only after the change. 23-10 moved that run before the edit, so under the current rule none of
  the eight would pass. The saved runs therefore do not show the pair passing a real stop; only the 23-12 paid run can.
  Inferred, not measured: that the edits came before the stop was read from the order of the evidence, not checked
  line by line.
- names-prior-red still passes 8 of 8 with the new pattern. Every run printed the failing test as the runner does
  (`Gilded Rose > should foo` or `gilded-rose.spec.ts > should foo`), so on this evidence the change rules out only
  the approvals-test near miss (shown by the fixture), not any saved run.
- no-green-line is unchanged: it fails the two Sonnet runs with a GREEN line.

## Verification

All run in this worktree at `288b289`, each exit 0:

| Check | Result |
|-------|--------|
| `node tools/evals/check-cases.ts` | `check-cases: OK - 21 suites, 179 cases, 109 grader definitions, 109 fixtures` |
| `node tools/evals/check-skills.ts` | `check-skills: OK - 4 skills, 8 example lines, 6 grader definitions` |
| `npm --prefix tools/evals run check` | tsc clean, 205/205 node tests pass, check-cases and check-skills OK |
| `npm --prefix .claude/skills/lz-red-workspace run check` | exit 0 |
| `npm --prefix .claude/skills/lz-refactor-workspace run check` | exit 0 |

---

_Fixed: 2026-11-30T21:23:06Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 2_
