# Refactoring safely without tests

Scope: the core techniques for changing and refactoring code that has no tests. The skill falls back
here when a smell must be addressed but the target code lacks the test coverage that makes ordinary
refactoring safe. Code without tests is the hard case: it is risky to change because nothing catches
a mistake, so the first job is to get a net in place before touching behavior.

## Per-entry content contract

Each technique carries:

- Technique: the technique name and what it is.
- When-to-use: the situation that calls for it.
- Mechanics: the step sequence.

## Seams

- Technique: a seam is a location where the implementation that runs can be chosen externally,
  letting a test substitute a stand-in for the real collaborator at that spot. Seams come in three
  kinds: object seams (swap the object whose method is called), link seams (swap a linked or imported module),
  and preprocessing seams.
- When-to-use: when a unit is hard to instantiate or observe because a collaborator (a database, the
  clock, the network, a global) is wired straight into it.
- Mechanics: locate the point where the awkward behavior is selected, introduce a
  substitution point there (an injected object, an overridable method, a swappable module), pass a test
  double through it, and sense or pin the behavior through that point.

## Characterization tests

- Technique: a characterization test captures what the code currently does, correct or not, so any
  change your refactoring introduces becomes detectable.
- When-to-use: before changing untested code whose full behavior you do not yet understand; you need
  a safety net first.
- Mechanics: exercise the code with a plausible input, observe the actual output, and write
  an assertion that locks in that observed value even if it looks wrong. Add cases until the behavior
  you are about to touch is pinned. These tests describe current behavior, not intended behavior.
  Record suspected bugs separately rather than "fixing" them here.

## The change algorithm

- Technique: the change algorithm is the standard sequence for editing legacy code safely.
- When-to-use: any change to code that has no tests around it.
- Mechanics: identify the change points; find the test points where the effect can be
  sensed; break the dependencies that block testing (using seams); write characterization tests at
  those points; then make the change and refactor under the now-green tests.

## Adding behavior to untested code

Sprout and Wrap below add behavior, and adding behavior is the red step, not the refactor step. When a
request adds behavior to untested code, hand it to tddux-red: its failing test drives the new method or
class, and the green step adds the one call from the untested code that Sprout or Wrap needs. The
refactor step uses neither.

## Sprout Method and Sprout Class

- Technique: add new behavior as a fresh, test-driven method (Sprout Method) or class (Sprout Class)
  instead of editing the tangled code in place.
- When-to-use: when you must add behavior to a method you cannot easily bring under test, and cannot
  afford to test the whole method first.
- Mechanics: develop the new behavior test-first in a new method or class, in isolation;
  then call into it from the untested code at a single point. The new code is fully tested; the old
  code gains only one call.

## Wrap Method and Wrap Class

- Technique: add behavior around existing behavior without altering the existing body (Wrap Method
  for a single method; Wrap Class for a decorator around a whole object).
- When-to-use: when new behavior must run before or after existing behavior and you want the existing
  behavior left untouched.
- Mechanics: for Wrap Method, rename the original method and create a new method under the
  old name that calls the renamed original and adds the new step. For Wrap Class, create a class that
  holds the original, shares its interface, and adds behavior around the forwarded calls.

## Subclass and Override Method

- Technique: Subclass and Override Method uses inheritance to replace awkward behavior with a
  test-friendly version in a subclass.
- When-to-use: when a dependency is buried inside a method and you need to neutralize or observe it
  to get the code under test.
- Mechanics: if needed, extract the awkward behavior into its own overridable method,
  create a testing subclass that overrides it with a benign or observable version, and instantiate the
  subclass in the test. This is a temporary scaffold for testability, not a permanent design choice.

## Extract Interface

- Technique: Extract Interface introduces an interface that a concrete class implements, so tests can
  substitute a double for a hard-to-use collaborator.
- When-to-use: when a client depends directly on an awkward concrete collaborator.
- Mechanics: declare an interface holding the methods the client actually uses, make the
  real collaborator implement it, change the client to depend on the interface, and pass a test double
  that implements the interface in tests.

## Using this reference from the decision procedure

When the target code has no tests, do not refactor blind. Pick a seam, pin the current behavior with
characterization tests, and only then apply the smallest refactoring steps, running the tests after
each. If the class is hard to instantiate, reach for Extract Interface or Subclass and Override Method.
If the request adds behavior, it is not a refactoring: hand it to tddux-red (see "Adding behavior to
untested code" above).
