# The red-green-refactor loop

Scope: the core of the test-first loop in which tddux's three step skills (tddux-red, tddux-tpp, tddux-refactor)
work; tddux-coach explains the loop but edits nothing. This is a plugin-wide reference; its inbound citations today
are tddux-red's SKILL.md, tddux-refactor's principles.md and tddux-coach's SKILL.md, and it names the seams each of
the three steps owns and the seams it hands off.
The red step is tddux-red's concern, the green step is tddux-tpp's, and the refactor step begins where
tddux-refactor takes over. The two-hats framing of the same boundary, seen from the refactoring side,
lives in tddux-refactor's principles.md reference.

## The red-green-refactor cycle

The loop runs in three short beats, repeated once per small behavior:

- Red: write a small test for the next slice of behavior and watch it fail. A test that fails for the
  expected reason proves the test can detect the behavior before the code exists.
- Green: do the least work that turns the bar green, even if that work is embarrassingly crude. Speed
  to green matters more than elegance here; correctness of design is deferred to the third beat.
- Refactor: with the bar green and a safety net in place, improve the internal structure and remove
  the duplication the quick green step introduced, holding observable behavior fixed.

The rule that structure only ever changes while the bar is green comes from the definition of
refactoring itself, which runs every step under a green bar. Treat it as this loop's default, not as
a rule every account of TDD shares. One five-step variant of the cycle refactors BEFORE green, to
prepare: after the step that adds production stand-ins so the test compiles and fails, and before the
step that changes logic to pass it. Two limits come with that variant. It applies only once a red
test exists, because neither logic nor structure changes start until a test is failing. And other
accounts of the cycle disagree with it: one allows only making the red test pass and opens
refactoring once every test passes, another has no preparation step at all, and whether to tidy
before a change or refactor after it is a conflict they leave to judgment. Present the
refactor-before-green variant as one position among these, never as the settled rule.

## The two rules

The practice comes down to two rules:

- Add production code only in response to a test that is currently failing. Let the failing test pull
  each new piece of behavior into existence.
- Once the bar is green, drive out duplication (including duplication between the test and the code
  it exercises) before writing the next test.

The second rule is where tddux-refactor lives: removing that duplication is a refactoring, and the
refactor step is tddux-refactor's.

## Green-bar strategies

There are three named ways to get from red to green. They belong to the green step, and tddux-tpp is
the skill that owns that step; tddux-red and tddux-refactor meet them here only to locate the seam:

- Fake It: return a hard-coded constant that satisfies the failing test immediately, then generalize
  the constant into real logic as later tests demand it. It gets you to green in seconds so refactoring
  can start.
- Triangulate: when the right generalization is unclear, add a second and third example so that only
  the real abstraction fits all of them; let the extra cases pull the general solution out of you.
- Obvious Implementation: when the correct code is small and self-evident, just write it directly
  rather than faking or triangulating. Fall back to the slower strategies the moment "obvious" turns
  out to be wrong.

## The seam across the three steps

Each of the three beats above has a different owning skill, and a request belongs to the beat it ASKS
for -- never to the beat the suite happens to be sitting in. Classify the ask, then take the first
branch that fits. An ask about which test comes next -- what a test should assert, how to name it,
how to structure the test being written (arrange-act-assert or given-when-then), whether this test
fails or will fail for the right reason, how to fit a new test to the way the codebase already
writes its tests, whether this is a good test, which tests to add to code that already works (each
such test is a pin) -- is the red step, and the red step is tddux-red. An ask to make a failing
test pass, by picking and applying the next transformation by priority, is the green step, and the
green step is tddux-tpp. An ask to add a new behavior, or to change what working code does, starts in
tddux-red, because production code waits for a failing test, and moves on to
tddux-tpp once that test is red. An ask to improve structure or readability without changing behavior --
clean up this function, tidy this test file, de-duplicate this module -- or saying "I just finished
making a test pass, what now?" is the refactor step, and the refactor step is tddux-refactor. A
structure-only tidy of code that happens to live in a test file belongs to tddux-refactor as well, and so
does a target that carries no tests (characterization tests pin its behavior first). An
ask about the test itself -- what it should assert, whether it reads well as a test -- is the red
step, and that step is tddux-red. Anything outside those is not a red-green-refactor-loop request and
no skill in this loop owns it; say so plainly and answer directly.
