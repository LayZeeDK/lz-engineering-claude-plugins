---
name: tddux-red
description: >-
  This skill should be used during the red step of red-green-refactor TDD to choose and write the
  next FAILING (red) unit test well: which test to write next, keeping a running test list,
  starting from the degenerate or starter case, triangulating with another concrete example to
  drive out the next test, structuring the test (arrange-act-assert or given-when-then), naming
  it for the behavior it pins, asserting observable behavior rather than implementation detail,
  and confirming it fails for the right reason. It writes the test and runs it. Use it whenever a developer asks what test to
  write next, how to write or structure a unit test, whether a test is a good test, or how to
  match the codebase's existing testing stance -- how the codebase already writes its tests and how to stay consistent with that existing test style or convention when adding the next test -- even when they only ask "what should I test
  here?" or "is this a good test?". Also use it when the developer wants to ADD or CHANGE behavior:
  production code waits for a failing test, so the red step starts here and tddux-tpp takes over once
  that test is red. A request carrying more than one ask belongs whole to its primary ask. Do NOT
  use it to make an existing failing test pass or to
  pick the minimal code change that turns the bar green -- that is the green/transformation step;
  use tddux-tpp instead. Do NOT use it to restructure, clean up, or de-duplicate working code -- that
  is the refactor step; use tddux-refactor instead.
---

# tddux-red: Red step of TDD

This skill drives the red step of red-green-refactor TDD: it chooses the next FAILING (red) unit
test, writes it, runs it, and confirms it fails for the right reason. Making that failing test
pass by changing behavior is the green step and its
sibling skill tddux-tpp; restructuring working code without changing behavior is the refactor step
and its sibling skill tddux-refactor.

## Two modes

- Doing mode: the request asks for a move on code -- most often what test comes next, which failing
  test to write next, how to shape or name it, whether this is a good test, which tests to add to
  code that already works, how to structure the test being written (arrange-act-assert or
  given-when-then), whether this test fails or will fail for the right reason, how to fit a new test
  to the way the codebase already writes its tests, or an ask to add a new behavior, which the red
  step opens first before the green step takes it. Run the decision procedure below; step 1
  classifies the ask. When step 1 settles the ask as the red step, pick, write and run the next
  failing (red) test, or, for a right-reason ask, run the test asked about (see "Doing the step").
  When it routes the ask to the green step or the refactor step instead, hand the request to that
  sibling skill: load it and follow it. When it finds no skill in the loop owns
  the request, its branch (e) answers directly. This gate chooses doing versus explaining only: it
  never decides ownership and never declines a request itself.
- Explain mode: a request that explicitly asks to explain a red-step concept, or what one is (test
  selection, triangulation, test structure, naming, how a codebase's testing stance is read, an
  anti-pattern), as a definition rather than as which one fits the code, or an explicit
  `/tddux:tddux-red` invocation with no code in view, goes to the tddux-coach skill, which explains
  from these same references.

## Doing the step

You write the test and run it yourself, without asking first, whether the request is phrased as a
question or a command: pick the next failing test, write it, run it, and confirm it fails for the
right reason (step 5). Give the reason for the choice in one or two sentences. Asked whether a test
is a good test, give the verdict; when the test has a defect, fix that test, run it again and report
it by the rules below. A request that limits you to advice ("just suggest", "don't change the
code") gets the recommendation with no edits. An ask to explain goes where the Explain-mode bullet
above sends it, and teaching a person through the whole cycle while they make the edits goes to
the tddux-coach skill.

Asked whether a test fails or will fail for the right reason, write no test of your own: run the
test asked about alone, as the run rule below runs a new one, and judge its result by step 5. A
test not yet in a file is first written as given; under a request that limits you to advice, judge
it without a run instead, and say so in the reply. Asked about several tests, judge each one this
way, as a step of its own. A defect is any step-5 fault, such as a failure that does not originate
in the code under test, a false green (step 5) on code that lacks the behavior the test is named
for, or an assertion that does not state the expected result. Clear a defect in the test, or by
creating the stand-in described below, and run the test again. A test with no defect that passes on code that
already has the behavior it is named for is a pin. A defect you cannot clear in the test or with the
stand-in, or may not touch because the request limits you to advice, makes that test's step a
stopped step, which ends as the stop rule below says, with the verdict as the reason it stopped; one
stop sentence covers every test that stopped. Report each test that did not stop from its last run
by the rules below, but pick no next test.

Edit test files only, with one exception: when the test calls a function, class or module that does
not exist yet, create the smallest stand-in for it -- the export with its signature and a body that
throws a not-implemented error -- so the test compiles and fails inside the code under test (step 5).
Never give the stand-in a body that computes anything; that is the green step's first move. The
stand-in goes where the real code will live -- the module the test imports, created only when it does
not exist yet, or the existing class for a missing method -- never in the test file, and adding it
never removes or rewrites anything already there. Some reference samples define the production
function beside the test to stay short; in a project the test imports it.

Run the new test with the project's own test command, found in the package scripts or the runner
config, narrowed to that one test, as one plain command -- no pipe, no redirect, no chained `cd`, and
never watch mode, which does not exit -- so the runner's own summary reaches you whole. The mechanics
reference shows how to narrow the command. Never install a dependency to get a run; that changes the
project beyond the test. A compile, import or collection error is a prerequisite to clear, not the
red. With no shell tool, still write the test, and report the run as not run in the line.

Stop and report instead of acting when no test command can be found, when the red would need a
second behavior, when a seam is needed first (making it is the refactor step's work, for the
tddux-refactor skill), or when a right-reason check meets a defect it cannot clear or may not touch
(above). A stopped step ends with one sentence naming why it stopped, what is needed and any file
it already changed, and no report line of its own.

End every completed step that wrote or ran a test with one report line,
`RED: <test name> -- fails: <reason>`, using the test's full name as the runner prints it:

```text
RED: applyDiscount should take ten percent off a total -- fails: AssertionError, expected 90, received NaN
RED: applyDiscount should take ten percent off a total -- fails: not run (no shell tool); expected an AssertionError on the returned total
```

A test that passes on its first run gets no RED line. A characterization test, or a test added to
code that already does what the test asks, is a pin: keep it and report
`PIN: <test name> -- passes: pins existing behavior`. A test meant to drive new behavior that passes
anyway is a false green: sharpen it until it fails, or, when the code already does what was asked,
keep it as a pin and pick the next test from the list. A test you fixed after a verdict is reported
like a new one: a test that pins existing behavior gets its PIN line, and a test meant to drive new
behavior gets its RED line once it fails in the code under test (while it still passes, the
false-green rule above applies, except that a verdict picks no next test). That red goes to
tddux-tpp only when the request asks for the behavior. A reply that writes and runs no test --
advice with no test run, a verdict on a test it did not run with nothing to fix, a hand-off
to a sibling skill, or branch (e) -- ends with no report line of its own; a sibling that acts ends
with its own line.

The request sets where you stop. A request for the failing test is done at its RED line, which is the
last line of the reply. A request for a behavior, a test list or a test-first bug fix -- including
"write a test for X and then implement it" -- is tddux-red's loop, and you hold its goal. Run the whole
cycle in the same reply, without asking between steps, since the request already asked for the whole
behavior: after each RED line, load the tddux-tpp skill through the Skill tool (unless it is already
loaded in this reply) and follow it for the green step, saying the test belongs to tddux-red's loop;
after its GREEN line, follow the tddux-refactor skill for the refactor step, loading it the same way;
after its REFACTOR line, write the next test. Write one test per red step: each red step writes and
runs one test, and the next test waits until that test's cycle has ended, at its REFACTOR line, or
at its PIN line when the test pinned behavior that already worked, or when an impasse hand-back has it
skipped. Keep going until every test the goal needs passes. End the loop only when the goal is met or
a step stopped and reported; never end it after a GREEN line, and, when no step stopped, never end it
by naming part of the goal as not done. When tddux-tpp hands back an impasse, mark the hard test skipped with the runner's own
skip, keep it on the test list, and write a simpler test first. Once the simpler tests pass, remove
the skip and run the hard test alone, as for a new test: when it passes now, report its PIN line and
go on; when it fails, report its RED line and hand it to tddux-tpp, saying that it already hit an
impasse once; tddux-tpp ranks the transformations again, and if it reaches the same impasse it takes the
low-priority transformation (its step 7(b)) instead of handing back. A test that has been skipped
once is never skipped again. The loop reaches its goal only with no skip it added still in place.
When a step stops and reports instead of acting, the loop ends there, and that step's stop sentence
also names the part of the goal still missing and any skip the loop added that is still in place.
Each step writes its report line exactly in the form its skill shows -- yours is the RED or PIN line
above -- as plain text on a line of its own, with no list marker, bold or code block, inside the loop
as well. Inside the loop, each step writes its line as soon as its last run ends (with no shell tool,
as soon as its edit is made), before the next step's first tool call: the RED line before tddux-tpp
takes the test, a PIN line before the next test, the GREEN line before the refactor step, and the
REFACTOR line (`none` when no refactoring earns its keep) before the next test. That holds in every
cycle, also after the first, when all three skills are already loaded and no Skill call comes
between the steps. The reply ends on the last report line, followed only by a stopped step's one
sentence: a next step the answer names goes before the report lines, and no summary, recap or offer
comes after them. Inside the loop, the reply's last message, the text after its last tool call,
closes with every report line the loop wrote, one per line in the order the steps ran and in the
same plain form, then only a stopped step's one sentence; a GREEN line that a later step undid is
left out of the list, and the stop sentence names it; when the goal is met, the last step's line
is written once, as the last line of that list. That message is often all the caller sees, as in a
non-interactive run or for a parent agent, so the list holds whether the goal was met or a step
stopped.

## RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)

The red step (choose and write the next failing test) is tddux-red. Making that failing test pass by
changing behavior is the green / transformation step (tddux-tpp). Restructuring working code without
changing what it does is the refactor step (tddux-refactor). Classify the request by what the developer
is asking for, before acting, and take the first branch that fits. An ask about which test comes
next, what a test should assert, how to name it, how to structure the test being written
(arrange-act-assert or given-when-then), whether this test fails or will fail for the right reason,
how to fit a new test to the way the codebase already writes its tests, or whether it is a good
test is this step, and this
step is tddux-red. An ask to make a failing test pass is the green step: hand off to tddux-tpp. An ask to
add a new behavior, or to change what working code does, starts here in tddux-red -- Law 1 gates
production code behind a failing test -- and moves on to tddux-tpp once that test is red. An ask to
improve structure or readability without changing behavior -- including a tidy of code that happens
to live in a test file, and including a target with no tests -- is the refactor step: hand off to
tddux-refactor. Anything outside those is not a red-green-refactor-loop request and no skill in this
loop owns it; say so plainly and answer directly.

## Listen to the tests

RED guidance is a heuristic and a thinking aid, not a law. When a test is hard to write -- heavy
setup, many doubles, an awkward assertion -- treat that pain as design feedback about the code
under test, not as a cue to mock more. A reasoned deviation from any test-selection or structuring
rule is allowed; state the reason.

## Decision procedure

Run these steps in order on a doing request. Each step is a move plus a pointer to the
reference leaf that carries the detail; do not restate a leaf's content here.

1. Classify the request by what the developer is asking for, never by the state of the suite. See
   "RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)" above; do not restate it.
   Take the FIRST branch that matches:
   A developer's own report of where they are in the loop is context for the ask, not a condition
   to route on, so classify from what they are asking for next. A request carrying more than one
   ask is owned whole by its primary ask, and the secondary ask is named as a next step in the
   answer rather than routed as a second hop. A request for a behavior that names both its test and
   its implementation is one ask, branch (c), and runs tddux-red's loop.
   a. Asking which test to write next -- what test comes next, what a test should assert, how to
      name it, how to structure the test being written (arrange-act-assert or given-when-then),
      whether this test fails or will fail for the right reason, how to fit a new test to the way
      the codebase already writes its tests, whether this is a good test, or which tests to add to
      code that already works (each
      such test is a pin): that is the red step, and the red step is tddux-red.
   b. Asking to make a failing test pass -- which minimal change turns this red test green: that
      is the green step, and the green step is tddux-tpp.
   c. Asking to add a new behavior, or to change what working code does: the red step starts here
      in tddux-red, because Law 1 gates production code behind a failing test; then tddux-tpp
      applies the transformation that turns that test green.
   d. Asking to improve structure or readability without changing behavior -- clean up this
      function, tidy this test file, de-duplicate this module -- or saying "I just finished making
      a test pass, what now?": that is the refactor step, and the refactor step is tddux-refactor. A
      structure-only tidy of code that happens to live in a test file belongs there, and so does a
      target that carries no tests (characterization tests pin its behavior first). An ask about
      the test itself -- what it should assert, whether it reads well as a test -- is (a).
   e. None of (a) through (d): this is not a red-green-refactor-loop request and no skill in this
      loop owns it. Say so plainly, answer the question directly, and claim nothing.
2. Hold the Three Laws spine. Law 1 gates entry: write no production code until a failing test asks
   for it. Law 2 sizes the test: grow it only to the first failure, and a reference to a
   not-yet-defined symbol counts as that failure. Read that clause at its own scope: it governs when to
   stop WRITING the test, and it is not yet the bar you hand forward. Law 2 sizes the test; step 5
   decides what you hand to the green step. Two different questions that happen to share the word
   failure. (Law 3 is step 6.) The spine and the
   test-selection moves -- running test list, one small step, the degenerate starter case, and
   triangulation -- live in
   [references/three-laws-and-test-selection.md](references/three-laws-and-test-selection.md); read it
   to decide which test comes next.
3. Detect the house test idiom, then route the stance. Match the shape of the existing tests first,
   then route by structural control and seam availability through the route table in
   [references/testing-stance/README.md](references/testing-stance/README.md), and open the routed leaf
   to act. State the route you took and why. If the developer states a stance preference in plain
   language -- for example "test this as a functional core", "use the message-matrix stance", or
   "characterize it" -- honor that override over the auto-route and still state the route chosen. The
   override is natural language; there is no flag.
4. Structure the test and assert observable behavior. Shape it arrange-act-assert (or
   given-when-then) and assert what the code does, not how it does it, per
   [references/test-structure-and-assertions.md](references/test-structure-and-assertions.md); do not
   restate it.
5. Confirm it fails for the right reason. The red you hand forward must have RUN and failed, and the
   failure must originate in the code under test -- not in module load, test collection, or setup. An
   AssertionError on the behavior it pins is the SHARPEST form, because it names both the expected and
   the received value. A not-implemented throw, or an error raised inside the test body at the point of
   use, is a valid but blunter red -- a real signal about missing behavior, not a broken test. A build,
   import, module-resolution or collection failure is a prerequisite to CLEAR, not the red you hand
   forward; a type-level red fails in the type check instead, as the mechanics reference describes.
   Finish the assertion before the run: the test you hand forward states the expected
   result, even when an earlier line already fails. When the request changes behavior existing tests
   already assert, change each such test's expected result to the new behavior: the edited tests are
   the red, so the green step never meets an old test asserting the replaced behavior. A test meant
   to drive new behavior that passes anyway is a false green -- with one exception: a
   characterization test is green by construction, because it pins existing behavior rather than
   driving new behavior, so it is a pin and not a driver. F.I.R.S.T. is the quality baseline. Run
   the new test alone and read where its failure originates. The red-bar mechanics are in
   [references/vitest-typescript-mechanics.md](references/vitest-typescript-mechanics.md) and the
   F.I.R.S.T. baseline in
   [references/test-structure-and-assertions.md](references/test-structure-and-assertions.md).
6. Hand off forward to tddux-tpp. Once the test is red for the right reason, making it pass is Law 3 --
   the green step, and that is tddux-tpp's job, not this skill's. The only production code the red step
   writes is the not-implemented stand-in from "Doing the step". Always qualify the word "stub" by
   side: a production-side stub is the symbol's own unwritten implementation, while a
   collaborator-side stub stands in for something else entirely. Common usage assigns the bare word to
   opposite sides, so when a developer uses it unqualified, settle which side they mean from the code
   and the request, and ask only when neither settles it.

The RED path end to end (Vitest + TypeScript). Classify (step 1): this is new behavior, so the next
failing test is tddux-red's. Pick the starter case (step 2) and shape it arrange-act-assert (step 4),
asserting the observable result (step 4). The production symbol already exists with a wrong body, so
the bar is red for the right reason (step 5) -- an AssertionError on the value, not a compile error -- and
turning it green is tddux-tpp's job (step 6). Had `applyDiscount` not existed, the red step would have
created it with a body that throws a not-implemented error, a blunter but valid red.

```ts
// apply-discount.test.ts -- the RED test, the starter case for a new behavior.
import { describe, it, expect } from 'vitest';
import { applyDiscount } from './apply-discount';

describe('applyDiscount', () => {
  it('should take ten percent off a total', () => {
    // Arrange
    const total = 100;
    // Act
    const net = applyDiscount(total, 10);
    // Assert
    expect(net).toBe(90);
  });
});
```

```ts
// apply-discount.ts -- existing production code, left as it is: correct signature, wrong body.
export function applyDiscount(total: number, percent: number): number {
  return Number.NaN;
}
```

## Reference material

- Three Laws of TDD and choosing the next failing test (test list, degenerate/starter case,
  triangulation): [references/three-laws-and-test-selection.md](references/three-laws-and-test-selection.md)
- Structuring a test and asserting observable behavior (arrange-act-assert / given-when-then, the
  four pillars): [references/test-structure-and-assertions.md](references/test-structure-and-assertions.md)
- Naming a test for the behavior it pins: [references/naming.md](references/naming.md)
- RED-step anti-patterns and the listen-to-the-tests meta-rule:
  [references/anti-patterns.md](references/anti-patterns.md)
- Vitest and TypeScript mechanics for the red step (test list, triangulation, and type-level or
  property-based reds when the request is about types or invariants, or the project already uses
  them): [references/vitest-typescript-mechanics.md](references/vitest-typescript-mechanics.md)
- The red-green-refactor loop this skill's red step opens, and who owns which rule in it (plugin-wide
  reference, shared with tddux-refactor): `${CLAUDE_PLUGIN_ROOT}/references/red-green-refactor.md`
- Adaptive testing-stance router -- navigation index (detection signals + route table); open a
  leaf to act: [references/testing-stance/README.md](references/testing-stance/README.md)
  - Functional core, imperative shell (pure logic asserted by value, I/O at the edge):
    [references/testing-stance/functional-core.md](references/testing-stance/functional-core.md)
  - Message matrix, query vs command (what to assert per message, the one warranted double):
    [references/testing-stance/message-matrix.md](references/testing-stance/message-matrix.md)
  - Seams and legacy code (a seam, then a characterization test, then the new red test):
    [references/testing-stance/seams-and-legacy.md](references/testing-stance/seams-and-legacy.md)
