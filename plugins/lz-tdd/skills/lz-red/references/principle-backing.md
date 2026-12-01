# Principle Backing

Scope: the cross-cutting map from each RED recommendation to the reason the skill gives it. This is
the "why we say this" layer: it lets the skill justify a choice from the principle behind it. It
carries no selection, structure, naming, or stance guidance of its own -- it points back at the docs
that do.

> Cross-cutting map, co-edited as the other reference docs are authored -- each recommendation gets
> its reason as it lands. Every reason is written in original words, with no verbatim source prose or
> code (DST-04). Phases 16-17 cover the selection, structure, naming, assertion, stance,
> anti-pattern, and mechanics recommendations; the Three-Laws spine (LAW-01, LAW-02) and the lz-tpp
> seam rows (SEAM-01, SEAM-02) are in the section below.

## Per-entry content contract

Each row carries:

- Recommendation -- the RED guidance, linked to the reference doc that states it.
- Why -- the reason the skill gives it, in one or two sentences.

## Recommendation map

| Recommendation | Why |
| --- | --- |
| [Running test list](three-laws-and-test-selection.md) | Parking each case as it occurs lets you finish the current test with full attention, and the next red comes from a considered queue rather than from pressure. |
| [Take one small step](three-laws-and-test-selection.md) | One new failing test at a time keeps red and green close together, so a red bar points at the one change that caused it. |
| [Grow the test only enough to fail](three-laws-and-test-selection.md) | Writing stops at the first failure; a symbol that does not exist yet counts as that failure as much as a wrong value does. |
| [Start from the degenerate case](three-laws-and-test-selection.md) | The empty or zero case fixes the function's name and signature with almost no logic, so later tests grow something that already compiles. |
| [Triangulate to the next test](three-laws-and-test-selection.md) | A second example that differs in the value that matters rules out an implementation that is too specific, and so names the next failing test. |
| [Arrange-act-assert](test-structure-and-assertions.md) | Setup, the single action and the check kept visibly apart let a reader see what was assumed, what ran and what was expected. |
| [Given-when-then](test-structure-and-assertions.md) | The same three-part shape in behavioral words; which of the two vocabularies to use is house style, not design. |
| [Assert-first](test-structure-and-assertions.md) | Stating the expected result before the setup decides what passing means for this slice and limits the arrange and act to what that one assertion needs. |
| [Evident test data](test-structure-and-assertions.md) | Values whose link to the expected result is visible let a reader check the expectation by eye, which is what makes a test work as documentation. |
| [One concept per test](test-structure-and-assertions.md) | A test that pins one concept reads as one statement of intent, and its red bar names the one behavior that broke. |
| [Behavior-oriented naming](naming.md) | A name that says what the code should do tells the reader what broke straight from the test report, without opening the test. |
| [Three-part naming](naming.md) | Naming the unit of work, the condition it runs under and the expected result keeps names uniform and searchable in a suite that uses the scheme. |
| [Name the behavior, not the method](naming.md) | A name that echoes a method or class leaks the implementation and goes stale when the code is restructured; a name for the behavior does not. |
| [The four pillars](test-structure-and-assertions.md) | Protection against regressions, resistance to refactoring, fast feedback and maintainability; asserting observable behavior is what buys resistance to refactoring, so that pillar is never traded away. |
| [F.I.R.S.T. properties](test-structure-and-assertions.md) | Fast, independent, repeatable, self-validating and timely tests are the ones worth running often, and their red bars name real defects rather than a neighbor or the environment. |
| [Output/state/communication selection](test-structure-and-assertions.md) | A returned value resists refactoring best, a state change comes next, and asserting that a message was sent is kept for a genuine outgoing command. |
| [Functional core, output-based assert](testing-stance/functional-core.md) | Logic kept apart from I/O is a pure function you assert on by value, with no doubles. |
| [Query/command message matrix](testing-stance/message-matrix.md) | Assert what an incoming message returns or changes; a double is warranted only to expect an outgoing command to be sent, and a query needs none. |
| [Seams and characterization](testing-stance/seams-and-legacy.md) | In untested code a seam lets a test in, and a characterization test pins today's behavior so that a later change becomes detectable. |
| [Avoid over-mocking and test-per-class](anti-patterns.md) | A suite that mirrors the classes with a double per collaborator breaks on behavior-preserving restructuring; tests driven through the public API add a test per behavior, not per class. |
| [Keep test doubles honest (double drift)](anti-patterns.md) | A double can drift from the real collaborator's interface and keep the suite green while the code is broken; a shared role or contract test holds both to one interface. |
| [Listen to the tests (test pain is design feedback)](anti-patterns.md) | A hard-to-write test is a message about the design of the code under test, not a prompt for another double. |
| [Implementation-detail brittleness](anti-patterns.md) | An assertion bound to how the code is built fails on changes no caller can see, and those false alarms wear down trust in the red bar. |
| [Mockist counterpoint, stated fairly](anti-patterns.md) | The interaction-first school reads the same test friction as pressure to find the roles between objects and uses doubles at those boundaries to drive them out; it is a coherent position, so the skill states it while keeping its value-based default. |
| [Test Desiderata tradeoff lens](anti-patterns.md) | The properties of a good test pull against each other, so a test gives one up only to gain something worth more, and too many tests of the wrong thing become a cost of their own. |
| [Vitest mechanics mapped to RED concepts](vitest-typescript-mechanics.md) | The red-step ideas land on the runner's own features: a todo entry for the test list, a table of examples for triangulation, doubles used with restraint, and watch mode for fast feedback. |

## Three-Laws spine and lz-tpp seam

The Three Laws of TDD spine (LAW-01, LAW-02) and the classify-first / lz-tpp seam (SEAM-01, SEAM-02)
have their reasons here. The classify-first framing and both directions of the lz-tpp handoff are
lz-red's own orchestration.

| Recommendation | Why |
| --- | --- |
| [Three Laws of TDD spine](three-laws-and-test-selection.md) | No production code until a failing test asks for it, and only as much test as it takes to fail; that order of work makes a red bar the entry ticket to writing behavior. |
| [Fail for the right reason: the failure-versus-error boundary](vitest-typescript-mechanics.md) | A failure is an assertion mismatch; an error is an exception raised in an earlier phase, before the check. The boundary says where the problem surfaced, not how serious it is. |
| [Fail for the right reason: clear the compile error, then run and fail](vitest-typescript-mechanics.md) | The red step adds the not-implemented stand-in so the test compiles, then runs the test and watches it fail, before any logic changes. One account of the cycle places a preparatory refactoring after that step and before the logic change, and only once a test is failing; other accounts order the same moves differently, and the accounts do not agree, so this is one defensible ordering, not settled doctrine. |
| [Fail for the right reason: the Vitest-specific mapping](vitest-typescript-mechanics.md) | Measured on the pinned toolchain: a missing named export or an undeclared name throws at the act line, so the test body ran; a missing module fails at collection with no test run. |
| [Classify-first and the forward lz-tpp handoff](three-laws-and-test-selection.md) | Sorting the ask before acting keeps the red step apart from the green step; once the test is red, making it pass is lz-tpp's job. |
| [Reverse lz-tpp -> lz-red pointer](../../lz-tpp/SKILL.md) | The green step sends an ask with no failing test yet back to the red step, so the loop holds from either side. |

### Why failing for the right reason accepts more than an assertion failure

Positions on what counts as a valid red differ, and none of them requires an AssertionError:

- One position counts code that does not compile as failing outright.
- Another says to clear the compile error first, with a not-implemented throw as the production-side
  stand-in, and then run the test and watch it fail.
- A third draws the line at an exception raised in an earlier phase, before the check, rather than at
  the assertion.
- A fourth treats an error as a red as severe as an assertion failure, one you should NOT turn into a
  failure.

The first two genuinely disagree about whether a compile failure is a valid red. This skill once
contradicted itself between step 2 and step 5 for exactly that reason: each step followed one of the
two positions accurately, and their conflict travelled with them. The fix names the disagreement and
scopes each position to the question it answers -- Law 2's stopping rule, where a compile failure ends
the writing of the test, and the red you hand forward, which must have run and failed in the code
under test -- rather than picking a winner and treating the other position as a misreading.
