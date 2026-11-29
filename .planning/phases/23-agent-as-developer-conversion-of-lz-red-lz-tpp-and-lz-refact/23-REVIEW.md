---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
reviewed: 2026-11-29T23:36:31Z
depth: deep
files_reviewed: 44
files_reviewed_list:
  - .claude-plugin/marketplace.json
  - .claude/skills/lz-red-workspace/e2e-rgr-routing/RUN-GATE.md
  - .claude/skills/lz-red-workspace/package.json
  - .claude/skills/lz-red-workspace/tools/check-red-references.mjs
  - .claude/skills/lz-red-workspace/tools/check-rgr-routing.evasions.mjs
  - .claude/skills/lz-red-workspace/tools/check-rgr-routing.mjs
  - .claude/skills/lz-red-workspace/tools/check-rgr-routing.selftest.mjs
  - .claude/skills/lz-red-workspace/tools/check-variants.test.ts
  - .claude/skills/lz-red-workspace/tools/check-variants.ts
  - .claude/skills/lz-red-workspace/tools/lib/routing-parse.mjs
  - .claude/skills/lz-red-workspace/variants/build-variants.mjs
  - CHANGELOG.md
  - CLAUDE.md
  - README.md
  - plugins/lz-tdd/.claude-plugin/plugin.json
  - plugins/lz-tdd/README.md
  - plugins/lz-tdd/skills/lz-red/SKILL.md
  - plugins/lz-tdd/skills/lz-red/references/anti-patterns.md
  - plugins/lz-tdd/skills/lz-red/references/naming.md
  - plugins/lz-tdd/skills/lz-red/references/principle-backing.md
  - plugins/lz-tdd/skills/lz-red/references/test-structure-and-assertions.md
  - plugins/lz-tdd/skills/lz-red/references/three-laws-and-test-selection.md
  - plugins/lz-tdd/skills/lz-red/references/vitest-typescript-mechanics.md
  - plugins/lz-tdd/skills/lz-refactor/SKILL.md
  - plugins/lz-tdd/skills/lz-refactor/references/beck-tidy-first.md
  - plugins/lz-tdd/skills/lz-refactor/references/extra-patterns-catalog/README.md
  - plugins/lz-tdd/skills/lz-refactor/references/fowler-catalog/README.md
  - plugins/lz-tdd/skills/lz-refactor/references/functional-catalog/README.md
  - plugins/lz-tdd/skills/lz-refactor/references/gof-catalog/README.md
  - plugins/lz-tdd/skills/lz-refactor/references/kerievsky-catalog/README.md
  - plugins/lz-tdd/skills/lz-refactor/references/principles.md
  - plugins/lz-tdd/skills/lz-refactor/references/refactoring-without-tests.md
  - plugins/lz-tdd/skills/lz-refactor/references/smells.md
  - plugins/lz-tdd/skills/lz-refactor/references/smells/duplicated-code.md
  - plugins/lz-tdd/skills/lz-refactor/references/smells/loops.md
  - plugins/lz-tdd/skills/lz-refactor/references/smells/message-chains.md
  - plugins/lz-tdd/skills/lz-refactor/references/smells/mutable-data.md
  - plugins/lz-tdd/skills/lz-refactor/references/smells/shotgun-surgery.md
  - plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md
  - plugins/lz-tdd/skills/lz-tpp/SKILL.md
  - tools/evals/check-cases.ts
  - tools/evals/check-skills.test.ts
  - tools/evals/check-skills.ts
  - tools/evals/package.json
findings:
  critical: 1
  warning: 7
  info: 6
  total: 14
  necessity: 0
status: issues_found
---

# Phase 23: Code Review Report

**Reviewed:** 2026-11-29T23:36:31Z
**Depth:** deep
**Files Reviewed:** 44
**Status:** issues_found

## Summary

Reviewed the 44 files the phase changed (diff base `62dc73e^`, HEAD `0a580c0`): the three converted
doing skills, the new lz-tdd-coach, their references, the docs and manifests, and the repository check
scripts. The skill files were read as agent instructions and traced across the hand-offs of the
behavior loop (lz-red -> lz-tpp -> lz-refactor -> lz-red). The scripts were traced from their
command-line entries to the modules they import (check-cases.ts, grade.ts graders, build-variants.mjs,
routing-parse.mjs).

Measured locally, all exit 0: `node tools/evals/check-skills.ts` ("4 skills, 8 example lines, 6
grader definitions"), `npm --prefix tools/evals run check` (197 tests pass), `npm --prefix
.claude/skills/lz-red-workspace run check` (variants GREEN, check-variants OK, routing selfcheck
GREEN), `npm --prefix .claude/skills/lz-refactor-workspace run check`. An allowlist scan over the 44
files found no email-shaped token other than the public contact, and no file has a non-ASCII byte.

The blocker: the 23-05 gate fixed U5-3 (undo never through git) in lz-refactor only. lz-tpp tells the
agent to undo its change twice and names no undo method. The other findings are gaps where two skills
in the loop disagree, or where a rule leaves the agent with no defined ending: the impasse skip,
lz-tpp's retry, a regression lz-tpp causes that lz-refactor then misreports, and the seam hand-off.

Items already left open by the G1 gates (U5-4 scope, U5-5, U5-6, U5-9, U5-13, V6-3, V6-6, V6-8, V6-9,
D7-11) are not raised again. WR-04 touches U5-6 only on lz-red's side, which U5-6 does not cover.

Necessity was assessed against the necessity rubric: the type guards in check-variants.ts and
check-skills.ts sit on file and untyped-module boundaries, and the Node.js version guards cover the
Node 22 leg, so none qualifies. `necessity: 0`.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: lz-tpp undoes its change with no rule against git, so the undo can discard the developer's uncommitted work

**File:** `plugins/lz-tdd/skills/lz-tpp/SKILL.md:57-60`
**Issue:** "Doing the step" says "When other tests turn red, undo the change and run them again" and
"undo and stop when that one does not pass every test in the module run either". It never says how to
undo. The obvious undo for an agent is `git checkout -- <file>`, `git restore` or `git stash`. Each of
these resets the whole file to HEAD. That throws away every uncommitted edit in the file: the
developer's own work in progress, and inside the behavior loop the not-implemented stand-in lz-red
just created (lz-red SKILL.md:54-58). Losing the stand-in also breaks the new test at import. The
23-05 gate found exactly this risk and closed it as U5-3, but only in lz-refactor
(lz-refactor SKILL.md:69-70, "never undo through git (`checkout`, `restore`, `stash`, `reset`), which
also discards the developer's uncommitted work"). lz-tpp is the step that edits production code on top
of the developer's tree, and it got no such rule. principles.md:69 scopes the safe undo to the
refactor step only.
**Fix:** Carry the same rule into lz-tpp's doing section, at the first undo:
```text
When other tests turn red, undo the change by reversing your own edits and run them again; never
undo through git (`checkout`, `restore`, `stash`, `reset`), which also discards the developer's
uncommitted work: any still red was red before, so stop (step 2).
```
Add a `stancePhrases`-style check in check-skills.ts that every doing SKILL.md which contains the word
"undo" also contains "never undo through git", so the rule cannot drift between skills again.

## Warnings

### WR-01: lz-tpp's retry rule leaves the first candidate's edit in place when the new test is still red

**File:** `plugins/lz-tdd/skills/lz-tpp/SKILL.md:58-60`
**Issue:** The undo is only attached to the "other tests turn red" case. The "Otherwise" branch covers
"the change broke a test, or the new test is still red after it" and says "try the next candidate from
step 3 once". In the still-red case nothing has been undone, so the agent applies the second candidate
on top of the first. That is no longer a single minimal transformation, so the GREEN line's
transformation number is wrong. "undo and stop when that one does not pass" then reads as undoing only
the second candidate, which leaves the first, failed edit in the production code at the stop.
**Fix:** Make both undos explicit and cumulative:
```text
Otherwise -- the change broke a test, or the new test is still red after it -- reverse your own edits
back to the pre-change code, then try the next candidate from step 3 once; when that one does not pass
every test in the module run either, reverse it too, so the code is as it was before the step, and
stop.
```

### WR-02: The impasse skip has no way out, so the behavior loop either repeats or ends with a skipped goal test

**File:** `plugins/lz-tdd/skills/lz-red/SKILL.md:88-96`, `plugins/lz-tdd/skills/lz-tpp/SKILL.md:163-167`
**Issue:** On an lz-tpp impasse inside the loop, lz-red marks the hard test "skipped with the runner's
own skip, keep it on the test list, and write a simpler test first". The loop runs "until every test
the goal needs passes or the test list is empty". A skipped test neither passes nor leaves the list,
so neither exit condition can be met while it stays skipped, and no text says when or how to unskip
it. Two failure modes follow. (1) The agent unskips it later, lz-tpp again finds only `(case)` or
`(expression -> function)`, hands back again (step 7(a) applies to every hand-back inside the loop,
with no bound), and the cycle repeats with no end. (2) The agent declares the goal done and the reply
ends with lz-refactor's `REFACTOR: ... -- tests green` while a test the goal needs is still `.skip`ped
in the file. The green report then hides an unfinished goal.
**Fix:** Bound the impasse and make the skipped test's return explicit, in lz-red's loop paragraph:
```text
When lz-tpp hands back an impasse, mark the hard test skipped with the runner's own skip, keep it on
the test list, and write a simpler test first. Once the simpler tests pass, remove the skip and hand
the hard test to lz-tpp again; a second impasse on the same test is taken outside the loop (lz-tpp
step 7(b): apply the low-priority transformation and say why). The loop never ends with a skip it
added still in place.
```
Mirror the second-impasse rule in lz-tpp step 7(a).

### WR-03: A regression lz-tpp causes outside the changed module is misreported by lz-refactor and left in place

**File:** `plugins/lz-tdd/skills/lz-tpp/SKILL.md:53-57`, `plugins/lz-tdd/skills/lz-refactor/SKILL.md:67-68`, `plugins/lz-tdd/skills/lz-refactor/SKILL.md:74-80`
**Issue:** lz-tpp runs only the new test and its module's tests (D-04). lz-refactor runs the
project's whole command first (U5-4, kept on purpose). Inside the loop, a green change that breaks a
caller in another module passes lz-tpp's run, so lz-tpp emits `GREEN: ... ; <n> tests green`.
lz-refactor's pre-run then fails, and its stop rule files this as "a test fails before the first
refactoring". That stop names no cause, the loop ends, and nothing undoes the change that broke the
caller. The reply shows a GREEN line, then a stop sentence that reads as a pre-existing red, while the
agent's own edit broke the suite. Each rule is reasonable alone; together they hide the regression.
The two scopes were settled separately (D-04 for lz-tpp, U5-4 for lz-refactor), and neither decision
covers this hand-off.
**Fix:** Add to lz-refactor's stop rule, for the loop case:
```text
Inside lz-red's loop, a test that fails in the first run right after lz-tpp's GREEN line, outside the
module lz-tpp ran, is treated as lz-tpp's regression, not a pre-existing red: say so in the stop
sentence, name the transformation that caused it, and hand back to lz-tpp to reverse its own edits
and try its next candidate (lz-tpp "Doing the step").
```

### WR-04: lz-red's seam rule says both "stop and report" and "hand that to lz-refactor"

**File:** `plugins/lz-tdd/skills/lz-red/SKILL.md:68-70`, `plugins/lz-tdd/skills/lz-red/references/testing-stance/seams-and-legacy.md:43-45`
**Issue:** The stop list says "Stop and report instead of acting when ... a seam is needed first (hand
that to the lz-refactor skill)". Elsewhere in these skills, "hand to a sibling" means "load it and
follow it" (lz-red SKILL.md:35-36). A stop, though, "ends with one sentence ... and no report line",
and "the loop ends there" (line 95). The seams leaf says "the red step resumes at the characterization
test once the seam is in", which assumes control comes back to lz-red. An agent cannot do both. If it
hands off, lz-refactor has no rule to return to lz-red outside the loop. lz-refactor's untested-target
rule also says to pin with characterization tests first (SKILL.md:77-78), and those tests may be
exactly what needs the missing seam. U5-6 records the ordering problem on lz-refactor's side only.
**Fix:** Pick one. The smallest consistent version is a real hand-off with a defined return:
```text
When a seam is needed first, hand that to the lz-refactor skill: load it and follow it to make the
seam (a structure-only change), then return here for the characterization test and the red test.
```
Then remove "seam needed first" from the stop list. Otherwise keep it as a stop and delete "(hand that
to the lz-refactor skill)" and "the red step resumes ..." from the seams leaf.

### WR-05: The no-shell GREEN form is not in lz-tpp's grammar and passes the grader only through an incidental word

**File:** `plugins/lz-tdd/skills/lz-tpp/SKILL.md:70-80`, `tools/evals/check-skills.ts:449-466`
**Issue:** The stated grammar is `GREEN: <number> (<transformation>) -- <test name> passes; <n> tests
green`, and the only no-shell instruction is "report the run as not run in the line" (line 61). The
no-shell example `GREEN: 4 (constant -> scalar) -- adds two numbers: not run (no shell tool); whether it
passes is unverified` does not fit the grammar: it has no `passes;` and no count. It passes the
plugin-eval green-line grader (`GREEN: [^\n]+ -- [^\n]+ passes[^\n]*\s*$`) only because the phrase
"whether it passes" contains the word. If that example is reworded (for example to "result
unverified"), check-skills fails. An agent with no shell that follows the grammar has no defined form
to write. lz-refactor fixed the same gap (U5-11) by adding the no-shell form to its grammar sentence.
lz-tpp did not.
**Fix:** State the no-shell form in the grammar sentence, in a shape the plugin-eval grader matches
for the right reason:
```text
`GREEN: <number> (<transformation>) -- <test name> passes; <n> tests green`, or, with no shell tool,
`GREEN: <number> (<transformation>) -- <test name> passes: not run (no shell tool)`
```
Update the example to match.

### WR-06: lz-red's "fix that test and run it again" has no report-line rule

**File:** `plugins/lz-tdd/skills/lz-red/SKILL.md:48-49`, `plugins/lz-tdd/skills/lz-red/SKILL.md:72-86`
**Issue:** Asked whether a test is a good test, lz-red fixes a defective test and runs it again.
The report-line rules cover a new test that fails (RED), a new test that passes (no RED line, or PIN for
a pin), and "a verdict on a test with nothing to fix" (no line). A fixed existing test fits none of
them. If it still passes after the fix, it is neither "a test that passes on its first run" nor a new
pin. If it now fails, the RED line would hand an existing, previously green test to lz-tpp as if it
drove new behavior. Graders and the loop read the last line, so this is a missing part of the contract
for one of the asks named in lz-red's description ("is this a good test?").
**Fix:** Add one sentence after the PIN rule:
```text
A test you fixed after a verdict ends with `PIN: <test name> -- passes: pins existing behavior` when it
passes, or with its RED line when the fix made it fail for the right reason; a fix that turns a
previously passing test red is reported as such and not handed to lz-tpp unless the request asks for
the behavior.
```

### WR-07: "The stand-in goes in its own module" does not fit a missing method or a new export in an existing module

**File:** `plugins/lz-tdd/skills/lz-red/SKILL.md:54-58`
**Issue:** The rule is written for a missing free function. When the test calls a missing method on an
existing class, or a new export of a module that already exists, "its own module" reads as "a new
file". The agent then either creates a duplicate module beside the real one, or overwrites the file at
the import path with only the stand-in. The intent (from 22d31e9) was "never in the test file".
**Fix:** Reword:
```text
The stand-in goes where the real code will live -- the module the test imports, created only when it
does not exist yet, or the existing class for a missing method -- never in the test file, and adding
it never removes or rewrites anything already there.
```

## Info

### IN-01: The RED and GREEN examples do not show the test's full name "as the runner prints it"

**File:** `plugins/lz-tdd/skills/lz-red/SKILL.md:72-77`
**Issue:** The rule says to use "the test's full name as the runner prints it". Vitest prints the
describe path joined with ` > ` (`applyDiscount > should take ten percent off a total`). The example
shows a space-joined name. An agent that copies the example and one that follows the rule produce
different lines.
**Fix:** Make the example match the rule, or say "the describe and test names joined by spaces".

### IN-02: A narrowed run whose `-t` filter matches nothing can read as a passing test

**File:** `plugins/lz-tdd/skills/lz-red/references/vitest-typescript-mechanics.md:87`, `plugins/lz-tdd/skills/lz-red/SKILL.md:61-63`
**Issue:** `-t` is a regular expression over the full test name. A name with `(`, `+`, `?` or `.`
(common in names such as "adds (a + b)") can match no test. The run then reports every test skipped,
and the agent can misread that as "passes on its first run" (a false green), so it sharpens a test
that never ran.
**Fix:** Add one line: "Confirm the summary shows exactly one test ran; escape regular-expression
characters in the name, or narrow by file and line where the runner supports it."

### IN-03: `isNoShell` misreads a test name that contains "not run"

**File:** `tools/evals/check-skills.ts:252-254`
**Issue:** `/\bnot run\b/` matches anywhere in the line, so a shell-form example such as
`RED: scheduler should not run twice -- fails: AssertionError ...` is treated as the no-shell form.
It is then graded by the plugin-eval graders only, and for REFACTOR it is required to fail. The test at
check-skills.test.ts:237 covers "not running" but not a test name containing "not run".
**Fix:** Match only in the reason slot, for example `/ -- (?:fails: |tests )?not run\b|: not run \(/`,
and add a test with "not run" inside the test name.

### IN-04: `exampleLines` closes a fence only on an exact repeat of the opening fence

**File:** `tools/evals/check-skills.ts:160-166`
**Issue:** CommonMark closes a fence with a run of the same character at least as long as the
opening run. The scanner closes only on a line equal to the opening run, so a four-backtick line
closing a three-backtick fence keeps it "inside" the fence. Later prose lines that start with `RED: `
would then be graded as examples.
**Fix:** Close on a line made only of the opening fence's character, at least as many of them as the
opening run.

### IN-05: check-variants `build` blames the builder for its own errors, and its freshness leg cannot fail inside `npm run check`

**File:** `.claude/skills/lz-red-workspace/tools/check-variants.ts:269-284`, `.claude/skills/lz-red-workspace/package.json:11`
**Issue:** The `catch` covers `builtLayout()` and `treeStamp()` as well as the `execFileSync` call, so
an export-shape error from `exported()` prints "build-variants.mjs failed, so no stamp was written".
The standard check also runs `check-variants.ts build` right before `check-variants.ts`, so the
stale-stamp and hand-edited-tree checks always pass there. Only a standalone run (the RUN-GATE path)
exercises them.
**Fix:** Catch only around `execFileSync`, and let other errors surface with their own message. State
in RUN-GATE.md that `npm run check` proves the single-axis leg only, and that freshness is proved by
the standalone `node tools/check-variants.ts`.

### IN-06: lz-tpp's and lz-red's descriptions still claim explain-shaped asks that lz-tdd-coach's description owns

**File:** `plugins/lz-tdd/skills/lz-tpp/SKILL.md:6-9`, `plugins/lz-tdd/skills/lz-red/SKILL.md:9-11`
**Issue:** lz-tpp triggers "when the user mentions TPP, transformation priority, the transformation
priority list", which also covers "what is TPP?". lz-red triggers on "how to write or structure a unit
test". lz-tdd-coach's description claims both. Each skill's Explain mode sends the request on, so the
outcome is right, but it costs an extra skill load. Which skill fires first also becomes harder to
predict in trigger evals.
**Fix:** Scope the trigger phrases to doing asks ("mentions TPP while asking to make a test pass"), or
accept the hop and record it as intended.

---

_Reviewed: 2026-11-29T23:36:31Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
