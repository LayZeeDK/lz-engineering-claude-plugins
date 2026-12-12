---
name: tddux-refactor
description: >-
  This skill should be used for the refactor step of red-green-refactor TDD: improving the
  STRUCTURE or READABILITY of existing, working code WITHOUT changing its behavior. Use it whenever
  a developer wants to clean up, tidy, simplify, restructure, or de-duplicate existing working code
  -- including code that lives in a test file -- without changing what it does, or make such code
  more readable; says a function, class, or module is hard to read, hard to follow, messy, doing too
  much, or a pain to work with; or mentions a code smell, a refactoring, or a design pattern in
  existing code (applying one to it, or refactoring away from one / de-patterning) -- even when they
  only ask "what would you do with this?" or "anything you'd refactor?" and never name a smell or
  say the word refactor. Use it also when a developer has just finished making a test pass and asks
  what now, or asks only which named refactoring suits a smell they describe. It names the next
  refactoring the code invites, then applies it in small behavior-preserving steps and runs the
  tests after each. A request to explain a refactoring, smell, principle or pattern, asked as a
  definition rather than as which one fits the code, goes to tddux-coach. Do NOT use it to
  make a failing or red test pass -- that is the green/transformation step; use tddux-tpp instead.
  Do NOT use it to ADD or CHANGE behavior -- the red step comes first, so use tddux-red for the failing
  test and tddux-tpp to pass it. Nor use it to write new code from scratch.
---

# tddux-refactor: Refactor step

This skill drives the refactor step of red-green-refactor TDD: when the ask is to improve the
structure or readability of existing code without changing what it does, it applies the next
NAMED refactoring for a detected code smell (mechanical refactorings and pattern-directed
refactorings) in small behavior-preserving steps, runs the tests after each, and
names the refactoring it applied. It changes structure only and never behavior. An ask to add a
new behavior, or to change what working code does, opens the red step first in tddux-red, because
Law 1 gates production code behind a failing test, and reaches tddux-tpp once that test is red.

## Two modes

- Doing mode: the request asks for a move on code -- most often to improve the structure or
  readability of existing code without changing what it does: clean up, tidy, simplify, restructure,
  de-duplicate, or which refactoring applies to a smell in view, or a developer who has just
  finished making a test pass and asks what now, where the answer is which refactoring the code now
  invites. The code may be a test file, and a target carrying no tests is still doing mode, not an
  exclusion: step 5 pins its current behavior with characterization tests first, then refactors.
  Run the decision procedure below; step 1 classifies the ask. When step 1 settles the ask as the
  refactor step, apply the NAMED refactoring the smell routes to, run the tests, and name it, or end
  with the `none` line when step 4 declines it. When it routes the ask to the red step or the green
  step instead, hand the request to that sibling skill: load it and follow it. When it finds no skill
  in the loop owns the request, its branch (e) answers directly. This gate chooses doing versus
  explaining only: it never decides ownership and never declines a request itself.
- Explain mode: a request that explicitly asks to explain a refactoring, a code smell, a design
  pattern or a refactoring principle, or asks what one is or means,
  as a definition rather than as which one fits the code, or an explicit `/tddux:tddux-refactor`
  invocation with no code in view, goes to the tddux-coach skill, which explains from these
  references.

## Doing the step

You make the change and run the tests yourself, without asking first, whether the request is phrased
as a question or a command: pick the refactoring and open its catalog leaf with the Read tool (steps
2 to 4), state the step-4 verdict before any code when the pick is pattern-directed (a mechanical
move needs none), apply it in the smallest behavior-preserving steps (step 5), and name it. Give
the reason for the pick in one or two sentences. A request that limits you to advice ("just
suggest", "don't change the code") gets the named refactoring and the smallest next step with no edits. An ask to explain goes where the
Explain-mode bullet above sends it, and teaching a person through the whole cycle while they make
the edits goes to the tddux-coach skill.

Change structure only, never behavior (the one exception, undoing a green change that broke a test, is
below). Never edit a test to make it pass: a tidy of a test file
changes how the test reads, not what it checks, and the only tests this step adds are the
characterization tests step 5 writes for an untested target. Do not commit unless asked.

Run the tests with the project's own test command, found in the package scripts or the runner config,
as one plain command -- no pipe, no redirect, no chained `cd`, and never watch mode, which does not
exit -- so the runner's own summary reaches you whole. Run them before the first refactoring and
confirm every test passes, then again after each refactoring. When a refactoring turns a test red,
undo that refactoring by reversing your own edits and stop; never undo through git (`checkout`,
`restore`, `stash`, `reset`), which also discards the developer's uncommitted work. Never install a
dependency to get a run; that changes the project beyond the refactor step. With no shell tool,
still make the change, and report the run as not run in the line.

Inside tddux-red's loop, check one case before any stop: a test that fails in the first run right after
tddux-tpp's GREEN line may be that green change breaking a module tddux-tpp did not run. Undo tddux-tpp's
change by reversing its edits and run the tests again. When the failure is gone, the green change
caused it: leave the change undone and stop, naming the transformation and the test it broke and
saying that tddux-tpp's GREEN line no longer holds. This undo is the one behavior change this step may
make. When the failure remains, it was red before: put tddux-tpp's change back and stop as for any test
that fails before the first refactoring.

Stop and report instead of acting when no test command can be found; when a test fails before the
first refactoring, because a refactoring needs every test passing to prove it kept the behavior; when
a refactoring turned a test red and was undone; or before changing an exported or public-API symbol
whose consumers the local tests do not cover (step 5). A target with no tests is not a stop: step 5
pins it with characterization tests first. A stopped step ends with one sentence naming why it
stopped, what is needed, and any refactorings it already applied and kept green, and no REFACTOR line
of its own; characterization tests it already wrote stay in place, so their PIN lines (below) still
go before that sentence. Inside tddux-red's loop a stop also ends the loop: report it instead of
returning to tddux-red, list the loop's report lines first, as tddux-red says, and the stop sentence
also names the part of the goal still missing and any skip the loop added that is still in place.

End every completed refactor step with one REFACTOR line, `REFACTOR: <refactoring names> -- tests green`,
using the catalog names, once the run after the last refactoring passes;
`REFACTOR: <refactoring names> -- tests not run (no shell tool)` when no shell tool can run them; or
`REFACTOR: none -- <why>` when no refactoring earns its keep in scope (step 4 declined it, or nothing
warranted is left):

```text
REFACTOR: Extract Function (x2) -- tests green
REFACTOR: none -- the switch has two cases and no duplication to remove
REFACTOR: Extract Function -- tests not run (no shell tool)
```

When step 5 wrote characterization tests for an untested target, put one line per pinning test before
the REFACTOR line, in tddux-red's format, `PIN: <test name> -- passes: pins existing behavior`:

```text
PIN: totalPrice applies the bulk discount at 10 items -- passes: pins existing behavior
REFACTOR: Extract Function -- tests green
```

Each catalog name in the REFACTOR line names a catalog leaf you opened with the Read tool in this
reply. A move goes in the line in plain words, after the catalog names, only after you looked for
its leaf (step 3's path, then the smell leaf's links) and the catalogs have none.

A reply that does not do the refactor step -- advice only, a hand-off to a sibling skill, or branch
(e) -- ends with no REFACTOR line of its own; a sibling that acts ends with its own line.

The request sets where you stop. A refactor request is done at its REFACTOR line, which is the last
line of the reply; a sweep runs to its fixpoint first ("Whole-package / directory sweeps"). tddux-red's
loop, for a behavior, a test list or a test-first bug fix, is started and kept by the tddux-red skill,
which holds the goal: inside it, apply the refactoring the code now invites, or none, and write the
REFACTOR line (`none` when no refactoring earns its keep, as above; an undone refactoring is a stop,
not `none`) before going back to tddux-red for the next test, in every cycle, in the same reply and
without asking. Inside the loop your line ends the reply only when tddux-red's goal is met, as tddux-red
defines it, and that last message then lists the loop's report lines as tddux-red's loop paragraph says,
with your line written once, as the last line of that list. Write the REFACTOR line and any PIN
lines exactly in the form shown above, as plain text on lines of their own, with no list marker, bold
or code block, inside the loop as well. The reply ends on the last report line, followed only by a
stopped step's one sentence: a next step the answer names goes before the report lines, and no
summary, recap or offer comes after them.

## Refactoring vs the red step (tddux-red) and the green step (tddux-tpp)

tddux-refactor owns the refactor step: improving the structure or readability of code without changing
what it does. Its two siblings own the neighboring steps -- tddux-tpp the green / transformation step
(changing behavior so that a failing test passes), tddux-red the red step (deciding and writing the
next failing test). Classify the request by what the developer is asking for, before acting, and
take the first branch that fits. An ask about which test comes next, what a test should assert, how
to name it, how to structure the test being written (arrange-act-assert or given-when-then), whether
this test fails or will fail for the right reason, how to fit a new test to the way the codebase
already writes its tests, or whether it is a good test is the red step: hand off to tddux-red. An
ask to make a failing test pass is the green step: hand off to tddux-tpp. An ask to add a new
behavior, or to change what working code does, opens the red step first: hand off to tddux-red, then
on to tddux-tpp once that test is red. An ask to improve structure or readability without changing
behavior -- including a tidy of code that happens to live in a test file, and including a target
with no tests -- is the refactor step, and that is tddux-refactor. Anything outside those is not a
red-green-refactor-loop request and no skill in this loop owns it; say so plainly and answer
directly.

## Decision procedure

1. Classify the request by what the developer is asking for, never by the state of the suite. See
   "Refactoring vs the red step (tddux-red) and the green step (tddux-tpp)" above; do not restate it.
   Take the FIRST branch that matches:
   A developer's own report of where they are in the loop is context for the ask, not a condition
   to route on, so classify from what they are asking for next. A request carrying more than one
   ask is owned whole by its primary ask, and the secondary ask is named as a next step in the
   answer rather than routed as a second hop. The refactor step that the tddux-tpp skill hands over
   inside tddux-red's loop, after its GREEN line, is branch (d), whatever the loop's original request
   asked for.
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
      structure-only tidy of code that happens to live in a test file belongs here, and so does a
      target that carries no tests (step 5 pins its behavior with characterization tests first).
      An ask about the test itself -- what it should assert, whether it reads well as a test --
      is (a).
   e. None of (a) through (d): this is not a red-green-refactor-loop request and no skill in this
      loop owns it. Say so plainly, answer the question directly, and claim nothing.
2. Recognize the smell. Scan the recognize-by cues in
   [references/smells.md](references/smells.md), then OPEN the matching smell leaf for its candidate
   refactorings. The index is navigation-only, so never guess a refactoring from it.
3. Route by smell kind to a NAMED refactoring:
   - Mechanical smell (Long Function, Duplicated Code, Feature Envy) -> a mechanical refactoring from
     the [refactorings catalog](references/refactorings-catalog/README.md).
   - Repeated / complex-structure smell (Conditional Complexity, Combinatorial Explosion) -> a
     CANDIDATE pattern-directed refactoring from the
     [pattern-refactorings catalog](references/pattern-refactorings-catalog/README.md) (look the target pattern up in the
     [design patterns](references/patterns-catalog/README.md) or
     [extra-patterns](references/extra-patterns-catalog/README.md) catalog). Route to the candidate
     but do not present it as chosen; step 4 decides whether it earns its keep.
   - OPEN the candidate refactoring's leaf with the Read tool and read it in full before step 4; its
     mechanics and when-not-to-apply notes live only there. Every leaf is addressable without its index:
     `references/<catalog>/<kebab-case-name>.md` (`refactorings-catalog`, `pattern-refactorings-catalog`, `patterns-catalog`,
     `extra-patterns-catalog`, `functional-catalog`) and `references/smells/<kebab-case-name>.md`.
     For a pattern-directed candidate, that is its pattern-refactorings-catalog leaf. If a built path does not exist,
     follow the link in the smell leaf or the catalog README instead of guessing another name.
4. For a pattern-directed refactoring (a pattern-directed candidate, or a design or extra pattern it
   routes to), decide whether the pattern earns its keep by one net-cost count, and STATE the verdict
   before any code; a mechanical move skips this step. Count what it REMOVES (duplication sites
   collapsed, obscurity clarified) against what it ADDS (new classes, types, files, indirection). A branch relocated into its own
   class or method is added structure, not a removal, so never count it on both sides. Emit one line:
   `Pattern: <name> | APPLY: removes <cost + count> > adds <structure + count>` or
   `Pattern: <name> | DECLINE: adds <structure + count> >= removes <cost + count>; keep <simpler form>`.
   APPLY only when removed exceeds added; otherwise DECLINE and keep the simplest form that clears the
   smell: the switch, a discriminated union, or a functional idiom via the
   [functional catalog](references/functional-catalog/README.md). Naming the smell ("removes the
   conditional complexity") is not a cost count and does not satisfy APPLY. Instance: 4 type codes in
   one switch -> Replace Conditional with Polymorphism adds 4 classes, removes 0 duplication sites ->
   DECLINE. If an unwarranted pattern is already present, refactor it AWAY: a `Direction: Away`
   pattern-directed refactoring (Inline Singleton, Encapsulate Composite with Builder, Move Accumulation to Visitor) or
   the functional dissolution above. De-patterning away is a first-class direction and stays inside
   the request's scope -- see "Doing the step" above. Replace
   Pipeline with Loop only on a measured hot path or a named house-style reason.
5. Preserve behavior. Perform the smallest steps that keep the code working, following the chosen
   refactoring's catalog-leaf mechanics and running the tests after each; do not commit unless
   asked. If the target code has NO tests, route to
   [references/refactoring-without-tests.md](references/refactoring-without-tests.md) and follow its
   change algorithm: break only the dependencies that keep a test from reaching the code, pin current
   behavior with characterization tests, then refactor. If a change alters an
   exported or public-API symbol (or a caller in another package) whose downstream consumers are not
   covered by the local tests, stop and report before applying, because green local tests prove nothing
   about those consumers. Before you finish,
   verify every pattern you introduced carries an APPLY verdict naming what it removes; for any that
   cannot, refactor it away or, if keeping it, state that APPLY reason.
   Also before you finish, audit the loops in the code you refactored (the
   [Loops](references/smells/loops.md) smell; run this even when step 2 never flagged the Loops smell in
   the code you refactored). List every `for` / `for-of` / `while` loop, every `.reduce()`, and every in-loop accumulator
   (`result.push(...)`, `set.add(...)`, `map.set(...)`, a running `total +=`, or a collection rebuilt
   from itself such as `x = new Set([...x, ...])`). For each, name its intent in one word (filter, map,
   sum, group-by, union, classify, or none) and DECIDE whether a clearer collection pipeline expresses
   that same intent WITHOUT changing behavior -- answer yes or no with a one-line reason. A plain
   sequence-building loop, or a `.reduce()` / accumulator that hides a group-by, sum, or union, earns a
   yes ([Replace Loop with Pipeline](references/refactorings-catalog/replace-loop-with-pipeline.md):
   `map` / `filter` / `reduce` / `flatMap` producing the result); a loop that exits early may still
   become `find` / `some` / `every`. The audit covers loops you relocate into a helper you extract, not
   only loops left in place -- extracting a helper does not exempt its loop from the audit. In
   particular, a loop or helper that unions each item's sub-collection into one result can be expressed
   as a `flatMap` into a Set (`new Set(items.flatMap((item) => [...subCollectionOf(item)]))`), subject to
   the Mark no criteria below. But merging one whole collection into another, where each item is a single
   element (`for (const x of a) b.add(x)`), is a spread (`new Set([...b, ...a])`), not a `flatMap` -- and
   if the merged-into target is external, leave it (mark no). Mark no for a loop with a side effect (I/O, logging, external
   mutation), an index or neighbor dependency, several accumulators at once, or on a measured hot path
   (the Replace Pipeline with Loop reverse case). Before the first conversion, open the Replace Loop with
   Pipeline leaf with the Read tool. Then handle the yes list as step 5 handles any
   refactoring: convert them in behavior-preserving steps within the scope you were asked to touch,
   or, on an advice-only request, list them as the next steps. This audit is not
   a mandate to convert every loop -- an unwarranted pipeline is as unwelcome as an unwarranted pattern.

## Whole-package / directory sweeps

When the request names a package, directory, module, or codebase scope ("identify the code smells in
<package> and refactor them away", "clean up this directory"), apply the decision procedure to
each smell in turn and drive to a fixpoint: scan for the next warranted, in-scope, test-covered
refactoring, run its step-4 APPLY/DECLINE verdict when it is pattern-directed, and on APPLY (or for
a mechanical move) perform it in behavior-preserving
steps with the tests green after each (on DECLINE keep the simpler form and scan on); keep going
across rounds without asking between them. Each refactoring the sweep applies goes through step 3 as
well: open its catalog leaf with the Read tool before its step-4 verdict (for a mechanical move,
before its first edit), and follow its mechanics. Lead with the pattern-directed, de-patterning, and seam judgment calls, where this skill earns its keep over an
unaided model; do not churn a package with mechanical edits for their own sake. Stop and report on
the step-5 blast-radius guard, and write characterization tests first on an untested target (step
5); hand a behavior change to the sibling step 1 names and exclude it from the
sweep (step 1) -- a make-a-failing-test-pass ask to tddux-tpp, an add-a-new-behavior ask to tddux-red
first. A refactoring that turns a test red is undone and the sweep stops, as "Doing the step" says.
Keep to the scope the request named, and stop and report if the next refactoring would leave it.
Stop at the fixpoint (a scan finds nothing warranted left in scope), not at zero smells at any cost,
and end with one REFACTOR line naming the refactorings the sweep applied, or the `none` line when it
applied none. A sweep that stops before its fixpoint ends as a stopped step does: one sentence, no
REFACTOR line.

## Refactorings catalog (mechanical refactorings)

When routing a mechanical smell or looking up a named mechanical refactoring, consult the catalog
index: [references/refactorings-catalog/README.md](references/refactorings-catalog/README.md)

## Smell taxonomy (trigger table)

To map a detected smell to candidate named refactorings, use the unified smell taxonomy:
[references/smells.md](references/smells.md)

## Refactoring principles

To back a refactoring with the principle behind it, consult:
[references/principles.md](references/principles.md). To decide whether a small structural cleanup
goes before or after a behavior change, and whether it pays for itself now, consult:
[references/tidying.md](references/tidying.md)

## Pattern-directed refactorings

When routing a structural / pattern-directed smell or looking up a named pattern-directed
refactoring (including de-patterning), consult the catalog index:
[references/pattern-refactorings-catalog/README.md](references/pattern-refactorings-catalog/README.md)

## Pattern catalogs (design patterns + extra patterns)

A pattern-directed refactoring names the pattern it involves, and its `Direction:` says whether it
moves toward that pattern or away from it. Look the pattern itself up in the pattern catalogs: the 23
classic design patterns in
[references/patterns-catalog/README.md](references/patterns-catalog/README.md), and the patterns outside those 23
(Null Object, Factory, Creation Method, Composed Method, Collecting Parameter) in
[references/extra-patterns-catalog/README.md](references/extra-patterns-catalog/README.md).

## Functional catalog (de-patterning + native FP idioms)

When a request is about how an OO pattern or a pattern-directed refactoring dissolves into a
functional idiom (de-patterning), or about a native FP idiom offered alongside an OO form
(Option/Either, functor/monad, lens/optics, currying/partial application, transducers), look the
idiom up in the by-idiom index:
[references/functional-catalog/README.md](references/functional-catalog/README.md)

## Refactoring safely without tests

When the target code lacks the test coverage that makes ordinary refactoring safe, consult the
no-tests core techniques: [references/refactoring-without-tests.md](references/refactoring-without-tests.md)
