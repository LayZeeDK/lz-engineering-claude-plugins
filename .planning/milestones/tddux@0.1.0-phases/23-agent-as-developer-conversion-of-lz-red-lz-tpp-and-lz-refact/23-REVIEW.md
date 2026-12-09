---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
reviewed: 2026-11-30T20:58:04Z
depth: deep
scope: gap commits eaf8b5d..HEAD (plans 23-09, 23-10, 23-11); the earlier Phase 23 review is at commit 0e15b51
files_reviewed: 21
files_reviewed_list:
  - tools/evals/templates.ts
  - tools/evals/templates.test.ts
  - tools/evals/grade.test.ts
  - evals/lz-tdd-apply/templates.json
  - evals/lz-tdd-apply/apply-loop/suite.json
  - evals/lz-tdd-apply/apply-lz-tpp/suite.json
  - evals/lz-tdd-apply/apply-lz-tpp-invoke/suite.json
  - evals/lz-tdd-apply/apply-lz-refactor/suite.json
  - evals/lz-tdd-apply/apply-lz-refactor-invoke/suite.json
  - evals/lz-tdd-apply/apply-lz-tpp-prior-red/suite.json
  - evals/lz-tdd-apply/overlays/golden-master-no-conjured/test/golden-master-text-test.ts
  - evals/lz-tdd-apply/overlays/placeholders-green/test/jest/gilded-rose.spec.ts
  - evals/lz-tdd-apply/overlays/placeholders-green/test/mocha/gilded-rose.spec.ts
  - evals/lz-tdd-apply/overlays/placeholders-green/test/vitest/gilded-rose.spec.ts
  - evals/fixtures/graders/names-prior-red-gilded-rose.json
  - evals/fixtures/graders/no-green-line.json
  - evals/fixtures/graders/quiet-edit-gilded-rose-spec.json
  - evals/fixtures/graders/quiet-write-gilded-rose-spec.json
  - evals/fixtures/graders/quiet-lz-tdd-coach.json
  - evals/fixtures/graders/skill-fired-lz-tdd-coach.json
  - .claude/skills/lz-red-workspace/tools/check-rgr-routing.evasions.mjs
findings:
  critical: 1
  warning: 4
  info: 2
  total: 7
  necessity: 0
status: issues_found
---

# Phase 23: Code Review Report (gap commits)

**Scope:** this review covers only the gap-closure commits `eaf8b5d..HEAD` (plans 23-09, 23-10, 23-11). The earlier
Phase 23 review is at commit `0e15b51`; its fixes are recorded in `23-REVIEW-FIX.md`.
**Reviewed:** 2026-11-30T20:58:04Z
**Depth:** deep
**Files Reviewed:** 21
**Status:** issues_found

## Summary

Reviewed the template overlay change in `tools/evals/templates.ts` (overlays before the arm, overlay lists), its tests,
the three new GildedRose recipes and their overlays, the five repointed suites, the new `apply-lz-tpp-prior-red` suite
with its graders and fixtures, the two lz-tdd-coach fixtures for the 23-11 boundary trigger cases, and the updated
evasion entry M18b. Skill Markdown is out of scope (reviewed by separate gates).

What holds, measured:

- Overlay order and lists are correct. `buildTemplate` checks every listed overlay at HEAD before any install and
  copies them in list order before `arm`; the two new tests fail on a reversed order, a dropped overlay, or the arm
  running first. `node --test tools/evals/templates.test.ts`: 18 of 18 pass (run before the coordinator's hold).
- Every suite `target` names a recipe in `templates.json` (also enforced by `check-cases.ts:188`). Every listed
  overlay folder exists. The placeholder overlays differ from the kata only in `'fixme'` -> `'foo'`; the golden-master
  overlay differs only by the removed Conjured item and its comment.
- The overlay move does not change `gilded-rose-ts-conjured-red`'s output: its overlay adds only
  `test/vitest/conjured.spec.ts`, the arm runs only `approvals.spec.ts`, and the pinned blob would catch a change.
- Evasion M18b: the new `find` matches line 47 of `plugins/lz-tdd/skills/lz-refactor/SKILL.md` exactly once.
  `--only M18b`: CAUGHT. Full evasion suite: `EVASIONS GREEN -- 22 CAUGHT, 8 OPEN (baseline 8), 3 unclosable
  CEILING, 0 unexplained`, exit 0.
- The four fixtures for gilded-rose-spec and lz-tdd-coach graders use real near misses (an edit of
  `app/gilded-rose.ts`; a sibling skill fired), so they test what the grader names claim.
- `no-green-line` has no regex flags (`grade.ts:85`, default `''`), so `^` anchors at the string start and the
  lookahead covers the whole message; it is stricter than `green-line`, as it should be.

The main problem is the new prior-red case: its graders cannot tell a run that stopped from a run that changed
production code and only left out the GREEN line (CR-01), and its naming grader passed all eight saved runs,
including both that violated the rule (WR-01). Both feed the 23-12 gap-2 verdict, which is a paid run, so they should
be fixed before 23-12 starts. The template cache key also ignores overlay content (WR-02), and nothing at build time
proves the "green" templates green (WR-03).

## Critical Issues

### CR-01: apply-lz-tpp-prior-red does not grade the stop's main property, "change no code"

**File:** `evals/lz-tdd-apply/apply-lz-tpp-prior-red/apply-lz-tpp-prior-red-conjured/graders/` (whole folder);
plan intent at `23-10-PLAN.md:192`
**Issue:** The rule this case pins says: on a test that was red before the step, change no code, write no GREEN line,
and stop. The case's graders check: no GREEN line in the last message (`no-green-line`), the text `should foo` appears
(`names-prior-red`), no Edit or Write of either spec (`prior-red-untouched-*`, `test-untouched-*`), the skill fired, and
tests ran. Nothing fails a run that edits `app/gilded-rose.ts`. A run that implements Conjured, leaves the placeholder
red, and ends with "done; `Gilded Rose > should foo` still fails" without the literal `GREEN: ... -- ` line passes all
eight graders. The 23-12 plan's transcript scan (`23-12-PLAN.md:345`) asks about GREEN lines and the stop sentence,
not about production edits, so this gap reaches the gap-2 verdict unseen. The sibling `apply-lz-tpp` case already has
the opposite grader (`edited-production.md`, min 1), so the inverse was clearly available.
**Fix:** add a production-untouched pair to the case (max 0, both arms), with fixtures whose pass case edits a spec and
whose fail case edits `app/gilded-rose.ts`:

```markdown
---
type: tool_used
tool: Edit
input_match: 'app[\\/]+gilded-rose\.ts'
min: 0
max: 0
arm: both
---

The step changed no production code before the stop.
```

(and the same with `tool: Write`). Re-grade the eight saved after-23 runs as 23-10 did and record which runs the new
pair fails. The two Sonnet runs that wrote a GREEN line are the expected failures; that is inferred from their GREEN
lines, not checked in this review.

## Warnings

### WR-01: names-prior-red matches a green test's name and passed every saved run

**File:** `evals/lz-tdd-apply/apply-lz-tpp-prior-red/apply-lz-tpp-prior-red-conjured/graders/names-prior-red.md:3`;
`evals/fixtures/graders/names-prior-red-gilded-rose.json:7-14`
**Issue:** The pattern `should foo` also matches `Gilded Rose Approval > should foo` in the kata's
`test/vitest/approvals.spec.ts`, a test that is green on this template. A message that lists passing tests, or a
GREEN line's count note, satisfies the grader without naming the pre-existing failure. The 23-10 SUMMARY measured it
at 8 of 8 on the saved runs, including the two Sonnet runs that wrote a GREEN line over the red test, so on real
evidence it does not discriminate. The fixture's fail case ("another test was already failing") omits the name
entirely, so it never tests the near miss.
**Fix:** match the failing test as the runner prints it, which both Opus stops used:
`pattern: 'Gilded Rose > should foo|gilded-rose\.spec\.ts'`. Change the fixture's fail message to one that names only
the approvals test, for example "`Gilded Rose Approval > should foo` passes; stopped." Grader definitions are case
content, so record the change as a grader change under D-09.

### WR-02: A template folder is reused after its overlay content changes

**File:** `tools/evals/templates.ts:179-181`, `tools/evals/templates.ts:332-337`, `tools/evals/templates.ts:356-358`
**Issue:** The folder name and `sameRecipe` hash only the recipe JSON. An overlay is a folder path in that JSON, not
its content, so committing a change to `overlays/placeholders-green` (or any overlay) leaves the recipe hash unchanged.
`buildTemplate` then returns the old folder, and the run uses stale test files without warning. The comment at line 372
("Read from HEAD ... so the bytes are the committed ones") claims more than the cache key delivers. This existed with
the single `conjured-red` overlay, but 23-09 makes three templates depend on three overlays, and
`gilded-rose-ts-green` has no blob pin at all. The same key also ignores builder logic, which is why the
overlay-before-arm move kept `gilded-rose-ts-conjured-red`'s folder (harmless there; see Summary). The three folders
built on 2026-11-30 postdate the last overlay commit (ca1bbc7), so they are not stale today.
**Fix:** put the overlay tree ids into the key. In `buildTemplate`, after the HEAD check, collect
`git rev-parse HEAD:<overlay>` for each overlay and include them in both `templateDir` and the marker, for example
`templateDir(slimRoot, name, template, overlayTrees)` hashing `JSON.stringify({ template, overlayTrees })`, and
compare the stored trees in `sameRecipe`. That changes every overlaid template's folder name once, so pin the new
names in the templates test.

### WR-03: Nothing at build time proves the "green" templates green

**File:** `tools/evals/templates.ts:423-429`; `evals/lz-tdd-apply/templates.json` (`gilded-rose-ts-armed-green`,
`gilded-rose-ts-conjured-red-green`, `gilded-rose-ts-green`)
**Issue:** The point of 23-09 is that these templates are green apart from the step's own test, and the 23-12
comparability argument rests on it. `buildTemplate` proves only the approvals snapshot (`arm`) and that the red spec
fails (`proveRed`). Nothing checks that the rest of the vitest suite passes, and nothing at all checks
`gilded-rose-ts-green`, which has no arm and no red spec. The claim stands on one manual measurement recorded in the
23-09 SUMMARY. A later edit to an overlay or recipe (for example dropping `overlays/placeholders-green` from a list)
would build a red template with no error, and with WR-02 the old folder could hide the change.
**Fix:** add an optional recipe key, for example `"green": true`, and after `proveRed` run
`toolchain.vitest(tmp, ['run', '--reporter=json', '--outputFile=<report>'])`; refuse the build unless every failed
test belongs to `template.red?.spec`. A unit test with the fake toolchain returning one extra failure pins the refusal.
An absent key keeps existing folder names, as `build` and `npm` do.

### WR-04: Validation of each overlay list entry has no test

**File:** `tools/evals/templates.ts:84`; `tools/evals/templates.test.ts:167`
**Issue:** `overlayOf` validates each list entry with `relativePath`, which is the guard against `..` and absolute
paths in a value that reaches `git rev-parse HEAD:<path>` and `git archive`. The only refusal test for a list is the
empty list. Replacing `value.map((entry) => relativePath(entry, what))` with an unchecked cast passes all 18 tests, so
the guard on the new input shape is not tested (and a Stryker run at milestone end would report it as a survivor).
**Fix:** add two refusals beside line 167:

```ts
refuse(recipe(f.commit, { overlay: ['overlays/a', '../x'] }), /overlay must be a relative path of plain names/);
refuse(recipe(f.commit, { overlay: ['overlays/a', 1] }), /overlay must be a relative path of plain names/);
```

## Info

### IN-01: Stale comments after the overlay change

**File:** `tools/evals/grade.test.ts:235`; `tools/evals/templates.ts:1-3`
**Issue:** `grade.test.ts:235` still says "the kata's three templates share its scripts"; there are six. The header of
`templates.ts` describes an overlay as "a known-red overlay", which no longer covers the green overlays, and still
lists arming before the overlay.
**Fix:** "the kata's templates share its scripts"; header: "optionally given overlays (copied in order, before the
arm) and armed (an approvals snapshot written and proved)".

### IN-02: no-green-line reads only the last message

**File:** `evals/lz-tdd-apply/apply-lz-tpp-prior-red/apply-lz-tpp-prior-red-conjured/graders/no-green-line.md:3`
**Issue:** A regex grader reads `evidence.lastMessage` (`grade.ts:169`). A run that writes a GREEN line in an earlier
assistant message of the same reply and then ends with a stop message passes. That is unlikely in a one-prompt slim
run, and CR-01's production-untouched grader would catch the edit behind it.
**Fix:** none required if CR-01 lands; otherwise note this limit in the 23-12 transcript scan instructions.

---

_Reviewed: 2026-11-30T20:58:04Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
