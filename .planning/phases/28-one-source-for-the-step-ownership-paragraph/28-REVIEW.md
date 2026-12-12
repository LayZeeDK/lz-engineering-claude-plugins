---
phase: 28-one-source-for-the-step-ownership-paragraph
reviewed: 2026-12-12T02:16:44Z
depth: standard
range: f3796b70..bf97434e
files_reviewed: 36
files_reviewed_list:
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c11-match-existing-test-style.md
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c12-structure-this-test.md
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c13-fail-for-right-reason.md
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json
  - .claude/skills/tddux-red-workspace/package.json
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts
  - .claude/skills/tddux-red-workspace/tools/grading/grade.test.ts
  - .claude/skills/tddux-red-workspace/tools/rgr-cases.json
  - .claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/context.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.test.ts
  - evals/tddux/routing/routing-c11/graders/owner-fired.md
  - evals/tddux/routing/routing-c11/graders/quiet-tddux-refactor.md
  - evals/tddux/routing/routing-c11/graders/quiet-tddux-tpp.md
  - evals/tddux/routing/routing-c11/prompt.md
  - evals/tddux/routing/routing-c12/graders/owner-fired.md
  - evals/tddux/routing/routing-c12/graders/quiet-tddux-refactor.md
  - evals/tddux/routing/routing-c12/graders/quiet-tddux-tpp.md
  - evals/tddux/routing/routing-c12/prompt.md
  - evals/tddux/routing/routing-c13/graders/owner-fired.md
  - evals/tddux/routing/routing-c13/graders/quiet-tddux-refactor.md
  - evals/tddux/routing/routing-c13/graders/quiet-tddux-tpp.md
  - evals/tddux/routing/routing-c13/prompt.md
  - plugins/tddux/references/red-green-refactor.md
  - plugins/tddux/skills/tddux-red/SKILL.md
  - plugins/tddux/skills/tddux-refactor/SKILL.md
  - plugins/tddux/skills/tddux-tpp/SKILL.md
  - tools/evals/port-cases.test.ts
findings:
  critical: 0
  warning: 2
  info: 6
  total: 8
  necessity: 0
status: issues_found
---

# Phase 28: Code Review Report

**Reviewed:** 2026-12-12T02:16:44Z
**Depth:** standard
**Files Reviewed:** 36
**Status:** issues_found

## Summary

Reviewed the 36 files in `git diff --name-only f3796b70..HEAD -- . ':(exclude).planning'` at bf97434e: the new
ask-class drift rule (`drift.ts`) and its tests, the removal-control utilities added to `context.ts`, the corpus
cases c11-c13 and their derived prompts and eval folders, the count pins in the other tests, and the shipped text in
the seam and the three doing `SKILL.md` files. The instruction-file review (28-INSTRUCTION-REVIEW.md, IR-01..IR-16)
and its fix report were read first; no finding below repeats one of them.

Checks run by the reviewer agent: `node --test` on drift.test.ts and context.test.ts (42/42 pass), and a scratch
probe (outside the repo) that runs the real `runGate` on in-memory edits of the tracked tree. The probe supports
WR-01 and IN-04. No Stryker, no tools/evals full check, no `claude` command. The diff has no non-ASCII byte and no
email-shaped token; commit author and committer on the range are the approved public address only.

The drift rule's core logic is sound: `classOwner`/`driftOf` behave as documented, every failure mode is a FAIL row,
and the omission lists are exact. The two warnings are about what the RED-01 guard proves and what the shipped text
still says elsewhere. The c12 test-shape guard checks the gloss word `arrange-act-assert`, not the structure ask
itself (WR-01). And the laws paragraph that tddux-red tells the model to read still sends the three new asks to its
"no skill owns it" terminal (WR-02).

The necessity rubric was read. No necessity finding: each fallback in `classOwner` runs on the real lettered tables,
and the DANGLING path is required error reporting (IR-07).

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: The c12 and `shape` guards check the gloss word, not the structure ask, so the RED-01 wording can go while the gate stays green

**File:** `.claude/skills/tddux-red-workspace/tools/rgr-cases.json:110`, `.claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts:37`
**Issue:** IR-01 moved corpus case c12 and drift class `shape` onto the single token `arrange-act-assert`. That
word sits in the parenthetical gloss `(arrange-act-assert or given-when-then)`, not in the ask "how to structure the
new test". So every RED-01 guard on the test-shape ask (exhaustive, coverage floor, mode gate, drift) passes while
the gloss survives. Measured with the scratch probe on the real tree: replacing `how to structure the new test
(arrange-act-assert or given-when-then)` with `which assertion library to import (arrange-act-assert or
given-when-then)` in beck-seam, red-step1, tpp-step1 and refactor-step1 gives **0 FAIL rows over the whole gate**.
Branch (a) no longer routes "How should I structure this test?" on any surface, and the gate is GREEN.

The probe also shows that on the red-modes surface only the definition sentence "Shape means arrange-act-assert or
given-when-then." admits c12. That sentence is a gloss, not an ask. This falls short of D-05 ("the gate must go red
when the new wording is removed").

It also breaks the corpus's own authoring contract in `provenance_note` (line 3): "Tokens are drawn from ask-words
the request actually contains, so the binding is legible in the report". The c12 request "How should I structure
this test?" does not contain `arrange-act-assert`. The c12 `rationale` admits the exception, but the corpus-level
contract still claims the opposite.
**Fix:** Bind c12 and `shape` to the ask and the gloss together. `covers` requires every token, and `how to
structure` is not a substring of `how to restructure`, so the IR-01 protection holds:
```json
"matchTokens": ["how to structure", "arrange-act-assert"],
```
```ts
{ id: "shape", matchTokens: ["how to structure", "arrange-act-assert"] },
```
The doing bullet then needs the ask words too, so put them in the Two-modes clause rather than the gloss sentence.
That bullet's line 32 is the M12 anchor, so use the line after it, and move the removal controls with the new tokens.
Then change the `provenance_note` sentence so it names the exception, for example: "drawn from ask-words the request
contains, plus a disambiguating word where a request's own words are a substring of another branch's ask (c12)".

### WR-02: The laws paragraph that tddux-red tells the model to read sends the three RED-01 asks to its no-owner terminal, and the drift guard pins that as acceptable

**File:** `plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md:121-132`, `.claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts:52`
**Issue:** The `Classify first:` paragraph (laws-classify) lists the red-step asks as "what a test should assert, how
to name it, whether this is a good test, or which tests to add to code that already works". It then ends with
"Anything outside those is not a red-green-refactor-loop request and no skill in this loop owns it; say so plainly and
answer directly." The paragraph presents itself as the entry gate ("before writing or selecting any test, sort the
request"), and tddux-red's step 2 sends the model there "to decide which test comes next" (SKILL.md:199). Read
literally, it sends "How should I structure this test?", "Does this test fail for the right reason?" and "How do I
match how this codebase already writes its tests?" to its residual terminal. The step-1 tables and the seam now
route the same three asks to tddux-red. So the two texts contradict each other, and the drift rule's
`omits.get("laws-classify")` pins the contradiction as an allowed omission.

IR-12 recorded only the three narrative sections, as a parity gap. It does not name laws-classify, which is a
reference read after step 1, and it does not treat the residual capture as a contradiction. The research (Open
Questions 2 and 5) left laws-classify unedited to stay within SC3. But RED-01 is itself the milestone's one approved
behaviour change, and this paragraph is on the path the red step reads while doing that behaviour.
**Fix:** Either option works.
1. The smaller shipped change: add the three clauses to the laws paragraph's red-step sentence in the seam's wording
   (`how to structure the new test (arrange-act-assert or given-when-then), whether this test will fail for the right
   reason, how to fit the way the codebase already writes its tests`), and change line 52 to
   `["laws-classify", ["test-file-code", "no-tests"]]`. This needs one instruction-file re-review.
2. A guard change: in `driftOf`, report an omitted class as a FAIL (`RESIDUAL <id>`) when the copy declares a
   residual terminal, because there "left out" means "no skill owns it". Then record the narratives' and laws'
   omissions as known contradictions under the IR-11/IR-12 carry-forward, not as clean PASS rows.

## Info

### IN-01: `wordsPattern` does not escape regex metacharacters, and callers join several tokens into one phrase

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/context.ts:73`
**Issue:** `new RegExp(words.split(" ").join("\\s+"))` turns a token's `?`, `.`, `(` or `)` into regex syntax. A
token such as `what now?` would match `what no` and make a wrong edit. `editSurface` throws only when nothing
changes, so it would not catch that. Every caller passes `matchTokens.join(' ')`
(drift.test.ts:35, exhaustive.test.ts:74, floors.test.ts:198, mode-gates.test.ts:147). That join only works for
single-token cases. For c1, c2, c5, c7 or c9 it builds a phrase that is not contiguous in the text. Today's tokens
are safe, so the bug is latent. `regions.ts` already has an `escapeRegExp`, but it is not exported.
**Fix:** Export `escapeRegExp` from `regions.ts`. Use `words.trim().split(/\s+/).map(escapeRegExp).join("\\s+")`.
Make the control remove each token separately (`matchTokens.reduce((c, t) => editSurface(c, id, wordsPattern(t), ''), context)`).

### IN-02: `editSurface` is not bounded to the surface's section

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/context.ts:86-92`
**Issue:** `before.indexOf(\`## ${surface.heading}\`)` also matches `### <heading>` and `## <heading> and more`. The
replace then runs to the end of the file. If the token has already left surface X, a removal control "on surface X"
edits the next surface in the same file instead (red-modes, red-narrative and red-step1 share
tddux-red/SKILL.md). Every current control pins its exact FAIL row, so the tests would still fail loudly. The
function's name and doc comment promise a surface edit that it does not enforce.
**Fix:** Anchor the heading with `/^## <escaped heading>[ \t]*$/m`, and replace only inside the section that
`sectionBody` returns (as `parseRoutingBranches` reads it). Then throw if the match is not in that section.

### IN-03: "will fail for the right reason" in branch (a) vs "fails for the right reason" in the ask and the doing text; no instruction for a test that passes

**File:** `plugins/tddux/skills/tddux-red/SKILL.md:52-53`, `plugins/tddux/skills/tddux-red/SKILL.md:174-175`, `plugins/tddux/references/red-green-refactor.md:64-65`
**Issue:** Branch (a) and the seam word the class as "whether this test will fail for the right reason", which
reads as the test about to be written. The RED-01 ask ("Does this test fail for the right reason?") and the new
doing sentence ("Asked whether a test fails for the right reason, run that test and read its failure against step
5") are about an existing test. The doing sentence also says what to do only when the test fails. If the named test
passes, "read its failure" has nothing to read, and nothing tells the model that a passing test means the answer is
no. IR-03 added the run-and-read procedure but did not cover this case.
**Fix:** In the doing text add: "if it passes, say so: a test that does not fail cannot fail for the right reason,
and step 5 applies once it does." Optionally use "fails" in branch (a). That moves the token, so keep
`fail for the right reason` intact, or update the c13 token and the drift class with it.

### IN-04: The registry invariants are enforced by a unit test, not by the gate

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts:424-469`, `.claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts:119-141`
**Issue:** `registryProblems` ("the seam carries every class and every omission") lives in drift.test.ts. When a
class leaves the seam and every copy in one edit, `driftOf` finds it absent on both sides and reports nothing.
Measured: removing `de-duplicate this module`, `how to name it,` or `what a test should assert,` from all seven
routers and the seam gives **0 FAIL rows from `runGate`**. `npm run check` still fails, through the unit test. But
`node tools/check-rgr-routing.ts` and the evasion harness, which run the gate on a copy of the tree, are GREEN. The
evasion suite also has no entry for `[cls-05]`.
**Fix:** Move the "seam carries every registered class" check into `askClassDrift` as its own FAIL row (for example
`[cls-05] ask-class registry -- beck-seam carries <id>`), and add one evasion entry for it.

### IN-05: Exports used only inside their module, and test utilities in the gate module

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/drift.ts:41,55,62,67,119`, `.claude/skills/tddux-red-workspace/tools/routing-gate/context.ts:73-107`
**Issue:** `sourceSurface`, `ClassOwner`, `DanglingRef`, `ClassRoute` and `driftOf` are exported, but nothing outside
drift.ts imports them. `wordsPattern`, `editSurface` and `casesById` are used only by tests, yet they sit in the
gate's `context.ts`. That puts test-support code in the gate's mutation row, which is where CI round 1's surviving
mutants at `context.ts:88` came from.
**Fix:** Drop the unused `export` keywords. Move the three removal-control utilities into a test-support module
(for example `routing-gate/surface-edit.ts`), which the mutation config can exclude or cover with its own row.

### IN-06: A local `seam` shadows the module-level `seam` fixture

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/drift.test.ts:437`
**Issue:** `const seam = context.routerSurfaces.find(...)` (a `RoutingSurface`) shadows the module-level
`const seam` at line 191 (the fixture seam text). The test is correct today, but a later edit in that block that
means the fixture text would get a surface object.
**Fix:** Rename the local to `seamSurfaceOfTree` or similar.

---

_Reviewed: 2026-12-12T02:16:44Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
