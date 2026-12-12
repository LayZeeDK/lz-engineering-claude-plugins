---
name: tddux-tpp
description: >-
  This skill should be used during red-green-refactor TDD to apply the next code
  transformation by Transformation Priority Premise (TPP) priority, run the tests, and name the
  transformation it applied. Use it when the ask is which minimal
  change makes a failing (red) test pass, and when the user mentions TPP, transformation
  priority, the transformation priority
  list, or the next transformation. To explain a transformation or the ordering, use tddux-coach.
  Do not use it to choose or write the next
  failing test, or to judge whether a test is a good test -- that is the red step; use tddux-red
  instead. Do not use it to clean up, tidy, restructure, or de-duplicate working code without
  changing what it does -- that is the refactor step; use tddux-refactor instead. An ask to add a new
  behavior or change what working code does starts at tddux-red, which writes the failing test, and
  comes back here once that test is red. Do not use it for generic write-a-function, write-code, or
  plain refactoring requests that are not about choosing the next transformation during TDD.
---

# tddux-tpp: Green step by Transformation Priority Premise

This skill operationalizes the Transformation Priority Premise (TPP): during
red-green-refactor TDD, prefer the simplest (highest-priority) code transformation that makes
the current failing test pass. It applies that transformation, runs the tests, and names the
transformation it applied.

## Two modes

- Doing mode: the request asks for a move on code -- most often which minimal change makes a failing
  test pass, the green step. Run the decision procedure below; step 1 classifies the ask. When step 1
  settles the ask as the green step, apply the highest-priority transformation that makes the test
  pass, run the tests, and name it. When it routes the ask to the red step or the refactor step
  instead, hand the request to that sibling skill: load it and follow it. When it finds no skill in
  the loop owns the request, its branch (e) answers directly. This gate chooses doing versus
  explaining only: it never decides ownership and never declines a request itself.
- Explain mode: a request to explain TPP, why the transformations are ordered as they are, or what a
  transformation such as (X) is, as a definition rather than as which one fits the code, or an
  explicit `/tddux:tddux-tpp` invocation with no failing test in view and no request to make one pass,
  goes to the tddux-coach skill, which explains from references/transformations.md.

## Doing the step

You make the change and run the tests yourself, without asking first, whether the request is phrased
as a question or a command: pick the transformation from the list in references/transformations.md
(steps 2 to 7), apply it, run the tests, and name it. Give the reason for the pick in one or two
sentences. A request that limits you to advice ("just suggest", "don't change the code") gets the
named transformation and the minimal diff with no edits.
An ask to explain goes where the Explain-mode bullet above sends it, and teaching a person through
the whole cycle while they make the edits goes to the tddux-coach skill.

Change production code only, as little as the transformation needs, and leave the failing test as
written: it is the specification. A simpler test from step 7 is the red step's work, for the tddux-red
skill, and tidying the green code is the refactor step's.

Run the tests with the project's own test command, found in the package scripts or the runner config.
Before the change, run the new test alone and confirm it is red, then run the tests of the module the
new test exercises, so a test that was already failing is seen before any code changes; when a
candidate changes another module, run that module's tests before applying it too. After the change,
run the new test alone again, then the tests of every module you ran before the change, so a change
that turns another test red is seen. Run each as one plain command -- no pipe, no redirect, no chained
`cd`, and never watch mode, which does not exit -- so the runner's own summary reaches you whole, and
read the count from the module runs' summaries, added together. The step is done when every test in
those module runs passes.

Undoing a change means reversing your own edits and running the same module tests again. When a test
that passed before the change is still red after that, compare the code with your edits, reverse any
that remain, and run them again; when it is still red, stop and report that it broke for a reason
other than your change, without asking the developer to fix or skip it. When the change broke a
test, or the new test is still red after it, undo the change, then try the next candidate from step 3
once. When that one does not pass every test either, undo it the same way, so the code is as it was
before the step, and stop, naming the transformations you tried. Never undo through git (`checkout`,
`restore`, `stash`, `reset`), which also discards the developer's uncommitted work. Never install a dependency to get a run; that changes
the project beyond the green step. With no shell tool, still make the change, and report the run as
not run in the line.

The new test is the one tddux-red handed over, or the one the developer asked you to make pass. When any
other test fails in the run before the change, it was red before this step. Change no code, write no
GREEN line, and stop. In the stop sentence, name each failing test as the runner prints it and say
what the developer needs to do: get that test passing first (fix the test, or the code it checks), or
mark it skipped with the test framework's own skip, so the runner reports it as skipped.
Never delete, comment out, skip or edit that test yourself, and never report a count that leaves a
failing test out: a green bar that hides a failing test says the code works when it does not. Inside
tddux-red's loop this stop ends the loop.

Stop and report instead of acting when no test command can be found; when the new test already
passes before any change (a false green, for the tddux-red skill to sharpen); when a test that passed
before is now failing after an unrelated change (a regression to diagnose, never to pass with a
special case for its input); when a test other than the new one fails before the change (the
paragraph above says what the stop sentence names); when two candidates in turn failed, or an undo
left a test red (the undo paragraph says what to name); or when code that does not compile is already
in view. A stopped step ends with one sentence naming why it stopped and what is needed, and no
report line of its own. Inside tddux-red's loop that sentence also names the part of the goal still
missing and any skip the loop added that is still in place.

End every completed step that changed code with one report line,
`GREEN: <number> (<transformation>) -- <test name> passes; <n> tests green`, or with no shell tool
`GREEN: <number> (<transformation>) -- <test name> passes: not run (no shell tool)`, using the number
and name from references/transformations.md (the list step 4 reads), the test's full name as the
runner prints it, and the count from the module runs' summaries. `<n> tests green` means every
test of the module runs passed, so a run with any failing test gets no GREEN line. When the change is not the highest-priority transformation that works
(step 6 moved the pick), add `-- deviation: <reason>`. When it replaces the not-implemented stand-in tddux-red
created, or combines two transformations, name the highest-numbered one the change needs:

```text
GREEN: 5 (statement -> statements) -- records the order in the audit log before returning it passes; 4 tests green
GREEN: 10 (if -> while) -- sums every item in the cart passes; 4 tests green -- deviation: chosen over 9 (statement -> tail-recursion) because JavaScript has no reliable tail-call optimization
GREEN: 3 (constant -> constant+) -- greets a guest with no name passes: not run (no shell tool)
```

A reply that changes no code -- advice only, a hand-off to a sibling skill, or branch (e) -- ends with
no GREEN line of its own; a sibling that acts ends with its own line.

Where you stop depends on whether the test came from tddux-red's loop, which tddux-red starts and keeps
for a behavior, a test list or a test-first bug fix. Outside it, a request to make a failing test
pass is done at its GREEN line, which is the last line of the reply. Inside it, write the GREEN line
as soon as the module runs pass (with no shell tool, as soon as the change is made), in every cycle
and before the refactor step starts; it is not the last line of the reply: load the tddux-refactor skill
next through the Skill tool (unless it is already loaded in this reply) and follow it for the
refactor step, in the same reply and without asking; it returns to tddux-red for the next test. A step
that stopped and reported ends the loop; when this step stops, its last message lists the loop's
report lines first, as tddux-red says, then the stop sentence. Write the GREEN line exactly in the form
shown above, as plain text on a line of its own, with no list marker, bold or code block, inside the
loop as well. The reply ends on the last report line, followed only by a stopped step's one sentence:
a next step the answer names goes before the report lines, and no summary, recap or offer comes after
them.

## Transformations vs refactorings

A transformation changes behavior to make a red test pass and IS ranked by the priority list.
A refactoring changes structure only, preserves behavior, and is NOT priority-ranked (it
belongs to the refactor step). Classify every candidate change before ranking it.

## The green step vs the red step (tddux-red) and the refactor step (tddux-refactor)

tddux-tpp does the green / transformation step: turning a failing (red) test green by changing
behavior. Its two siblings own the neighboring steps. Deciding and writing the next failing (red)
test is the red step (tddux-red). Restructuring working code without altering what it does is the
refactor step (tddux-refactor). Classify the request by what the developer is asking for, before
ranking a transformation, and take the first branch that fits. An ask to make a failing test pass --
which minimal change turns this red test green -- is this step, and this step is tddux-tpp. An ask
about which test comes next, what a test should assert, how to name it, how to structure the test
being written (arrange-act-assert or given-when-then), whether this test fails or will fail for the
right reason, how to fit a new test to the way the codebase already writes its tests, or whether it
is a good test is the red step: hand off to tddux-red. An ask to add a new behavior, or to change
what working code does, opens the red step first: hand off to tddux-red, and it returns here to
tddux-tpp once that test is red. An ask to improve structure or readability without changing
behavior -- including a tidy of code that happens to live in a test file -- is the refactor step:
hand off to tddux-refactor. Anything outside those is not a red-green-refactor-loop request and no
skill in this loop owns it; say so plainly and answer directly.

## Amended red-green-refactor

- When passing a test, prefer higher-priority (lower-numbered) transformations.
- When posing a test, choose one that can be passed with a higher-priority transformation.
- When only a low-priority transformation seems to fit, backtrack: look for a simpler test.

## Decision procedure

1. Classify the request by what the developer is asking for, never by the state of the suite. A
   cleanup ask is a structure-only refactoring that belongs to tddux-refactor, so it is never
   priority-ranked here. See "The green step vs the red step (tddux-red) and the refactor step
   (tddux-refactor)" above; do not restate it. Take the FIRST branch that matches:
   A developer's own report of where they are in the loop is context for the ask, not a condition
   to route on, so classify from what they are asking for next. A request carrying more than one
   ask is owned whole by its primary ask, and the secondary ask is named as a next step in the
   answer rather than routed as a second hop. A failing test that the tddux-red skill hands over inside
   its loop is branch (b), whatever the loop's original request asked for.
   a. Asking which test to write next -- what test comes next, what a test should assert, how to
      name it, how to structure the test being written (arrange-act-assert or given-when-then),
      whether this test fails or will fail for the right reason, how to fit a new test to the way
      the codebase already writes its tests, whether this is a good test, or which tests to add to
      code that already works (each
      such test is a pin): that is the red step, and the red step is tddux-red.
   b. Asking to make a failing test pass -- which minimal change turns this red test green: that
      is the green step, and the green step is tddux-tpp.
   c. Asking to add a new behavior, or to change what working code does: hand off to tddux-red
      first, because Law 1 gates production code behind a failing test; then tddux-tpp applies the
      transformation that turns that test green.
   d. Asking to improve structure or readability without changing behavior -- clean up this
      function, tidy this test file, de-duplicate this module -- or saying "I just finished making
      a test pass, what now?": that is the refactor step, and the refactor step is tddux-refactor. A
      structure-only tidy of code that happens to live in a test file belongs there, and so does a
      target that carries no tests (characterization tests pin its behavior first). An ask about
      the test itself -- what it should assert, whether it reads well as a test -- is (a).
   e. None of (a) through (d): this is not a red-green-refactor-loop request and no skill in this
      loop owns it. Say so plainly, answer the question directly, and claim nothing.
2. Once branch (b) has settled this as the green step, ASSUME the phase is sound before ranking:
   one new test failing for the right reason, no unrelated test red, and the code compiles. State
   it as an assumption rather than interrogating the developer -- a make-this-test-pass ask almost
   never supplies any of the three. Still make the pre-change runs that "Doing the step" names. When
   a test other than the new one fails there, stop as the paragraph on tests that were already red,
   in "Doing the step", says; stop and report too when anything else in view contradicts the
   assumption. This is a precondition on ranking, never a condition for routing: step 1 has already
   decided ownership from the ask alone.
3. Enumerate the candidate minimal changes that would make the red test pass.
4. Open references/transformations.md with the Read tool before you rank, once in each reply, and
   classify and map each candidate to the canonical 14-item list there as a behavior change (specific ->
   generic). Take each candidate's number and name from that list, not from memory or from this
   skill's examples; the GREEN line reports them.
5. Pick the highest-priority (lowest-numbered) available transformation, and NAME it with the
   number and name step 4 took from the list.
6. Apply the TS/JS overlay when it changes the pick: prefer `(if -> while)` and
   `(variable -> assignment)` above the recursion transformations, because JS/TS lacks
   reliable tail-call optimization -- a heuristic with a stated reason, not a contradiction of the
   canonical list. The same holds in any language without reliable tail-call optimization, such as
   Java, Python, C# and Go. State this whenever it changes the pick.
7. Impasse check. If the only transformation that passes is low-priority
   (`(expression -> function)` or `(case)`, the two that add new structure rather than grow
   existing code): (a) inside tddux-red's loop, hand back to tddux-red, which sets the hard test aside
   (skipped, and kept on the test list) and poses a simpler test that a higher-priority
   transformation passes, and later hands the hard test back if it still fails; (b) outside that
   loop, or when tddux-red says the test already hit an impasse once and this step reaches the same
   impasse again, take the low-priority transformation and say in the
   reason why it was unavoidable, and when a structure-only refactoring would have opened a
   higher-priority path, name it for the refactor step that follows on the green bar. You never edit
   the test or refactor on a red bar here. Word Wrap is the classic illustration of this impasse.
8. Apply the change, run the tests as "Doing the step" says, and end with its GREEN line, adding the
   deviation clause when step 6 moved the pick.

## TPP is a heuristic, not a law

The ordering is informal and rough: it sorts the transformations by approximate complexity, it may
be wrong in places, and the best order shifts from one language to another. Treat it as a heuristic
and a thinking aid: state WHY the transformation you
pick is preferred, and deviate only with a stated reason, which goes in the GREEN line's deviation
clause. Do not frame any transformation as mandatory.

## Reference material

- Full 14-item transformation list, the ordering's caveats, and ordering rationale:
  [references/transformations.md](references/transformations.md)
- Fibonacci applied test-by-test in monotonic priority order:
  [references/fibonacci-worked-example.md](references/fibonacci-worked-example.md)
- Paired functional/imperative TypeScript plus TCO-safe recursion guidance:
  [references/typescript-and-tco.md](references/typescript-and-tco.md)
