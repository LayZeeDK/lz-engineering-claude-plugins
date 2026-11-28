# Vitest and TypeScript Mechanics

Scope: the demo-stack mechanics that support the RED step in Vitest 4.x and TypeScript -- the
running test list, triangulation over examples, using doubles with restraint, the watch loop, and
reading the red bar to confirm a test fails for the right reason. This is where the
language-agnostic red guidance lands on the concrete stack; the demo stack lives here, not in the
description or the router. Type-level and property-based mechanics are named as advanced, deferred
pointers only.

> Mixed-provenance reference, and the tier is PER CLAIM. The Vitest mechanics are high-confidence core
> mapped from the public Vitest 4.x API, with no owned source to verify against (no-oracle). The
> failure-versus-error boundary is Martin Fowler's, Refactoring 2nd Edition Ch. 4, owned and
> oracle-verified against the clean-room source. The act-line behaviour reported below was MEASURED on
> the pinned toolchain rather than taken from a source. Original prose, no verbatim source prose or code
> (DST-04); API NAMES (it.todo, test.each, vi.fn, vi.spyOn, vi.mock) are kept as plain facts.
> Version-pinned to Vitest 4.1.10 and tsc 6.0.3.

The samples below define the production function in the test file to stay short. In a project, the
test imports it from its own module, and the red step never copies production code into the test.

## it.todo: capture the running test list

- Mechanic: it.todo (also test.todo) registers a named test with no body, which the runner reports
  as a distinct pending entry rather than a pass or a fail.
- When-to-use: to park a behavior you owe the code but are not writing this instant -- the running
  test list from test selection, kept in the test file itself instead of a separate note.
- Distilled note: a todo entry is visible pressure. It keeps the next behaviors in view in the
  report without turning them into empty tests that would go green and pretend to be covered.

## test.each and it.each: triangulate over examples

- Mechanic: test.each (and its alias it.each) runs one test body over a table of rows -- an array of
  tuples with printf-style placeholders, or an array of objects addressed by name in the title.
- When-to-use: triangulation -- when one example under-specifies the behavior and you drive out the
  next case by adding another concrete row that differs in the value that matters.
- Distilled note: a table keeps the examples that select the behavior side by side and adds the next
  red case as one more row. This is the red-step SELECTION facet only; turning the examples into a
  general implementation is the green step (lz-tpp), not this table's job.

An example table drives one behavior across several concrete rows. The production body below is shown
for context only; at red time it is the not-yet-implemented form, so the rows genuinely fail:

```ts
import { describe, test, expect } from 'vitest';

// Triangulation: each row is a concrete example that selects the next case.
const cases: [input: number, expected: boolean][] = [
  [0, true],
  [1, false],
  [2, true],
];

describe('isEven', () => {
  test.each(cases)('should report %i as even=%s', (input: number, expected: boolean) => {
    // Act + Assert, one row at a time.
    expect(isEven(input)).toBe(expected);
  });
});

function isEven(value: number): boolean {
  return value % 2 === 0;
}
```

## vi.fn, vi.spyOn, vi.mock: doubles with restraint

- Mechanic: vi.fn creates a standalone spy or collaborator-side stub function, vi.spyOn wraps an existing method or
  accessor, and vi.mock replaces a whole module. Each observes or replaces a collaborator.
- When-to-use: sparingly, and at a boundary. The one message that genuinely warrants a double is the
  outgoing command -- the expect-to-send in the
  [message matrix](testing-stance/message-matrix.md). A query gives you a value to assert, so it
  needs no double.
- Distilled note: heavy mocking is a design signal, not a testing technique. When a test wants a
  double for every collaborator, listen to the tests -- that pain routes toward a functional core or
  a seam, covered in [anti-patterns.md](anti-patterns.md), not toward more doubles.

Vitest 4.x note: a mock invoked with new must use a function or class implementation -- an arrow
function throws because it is not a constructor. Value-returning arrow mocks are still fine.

## Watch mode: the fast feedback loop

- Mechanic: run bare vitest in an interactive terminal and it watches the files and re-runs the
  affected tests on every save; vitest run is the single-shot run for CI; vitest --watch forces watch
  explicitly.
- When-to-use: for a person writing the failing test at a terminal. Watch mode never exits, so an
  agent running a command in a tool shell uses the single-shot form instead, narrowed to the one test:
  `vitest run <test file> -t "<test name>"`, or the same file and name filter passed through the
  project's own test script. In a monorepo, select the package with the runner's or the package
  manager's own flag (`--project`, `--root`, `--filter`, `--workspace`) rather than a chained `cd`.
- Distilled note: the fast feedback is what makes the red step cheap. A test you watch go red tells
  you immediately whether it fails for the reason you intended.

## Failure versus error: the boundary both red-bar sections rest on

- Distinction (Martin Fowler, Refactoring 2nd Edition Ch. 4; owned, oracle-verified): a FAILURE is an
  assertion mismatch -- the test ran its check and the value was wrong. An ERROR is an exception raised
  in an earlier phase, before the check was reached.
- When-to-use: whenever you name what you are looking at. It is the vocabulary the two sections below
  depend on, and it is the same boundary the retagged backing for this criterion rests on, so it is
  stated once here and referenced rather than repeated.
- Distilled note: the distinction is about WHERE in the test's life the problem surfaced, not about how
  serious it is. An error is not automatically worthless -- an exception raised at the act line is real
  evidence about missing behavior. What the boundary buys you is the ability to say precisely which
  kind of red you are holding.

## Read the red bar: fail for the right reason

- Mechanic: read WHY a test is red and WHERE the failure originated, not just that it is red. An
  AssertionError (expected X, received Y) is the sharpest red: the test ran, reached the assertion, and
  the asserted behavior is missing. A ReferenceError or a TypeError raised at the ACT LINE is also a
  valid red. Measured on the pinned toolchain (Vitest 4.1.10, tsc 6.0.3): a missing named export throws
  a TypeError at the act line, and a bare undeclared identifier throws a ReferenceError at the act
  line -- in both cases the test body RAN. Such a red is blunter than an AssertionError, because it
  names no expected value, but it is not invalid. What is not the red you hand forward is a failure
  that happens before the body runs at all: a missing MODULE fails at collection with zero tests run,
  and a build or import error never reaches the body either. The red step still creates the
  not-implemented stand-in for a missing symbol, because the type checker rejects the missing export
  even where the runner does not.
- When-to-use: the instant a new test goes red, before you write any production code to make it pass.
- Distilled note: a valid red fails for the right reason -- in the code under test -- so the green step
  has a precise target. Locate the failure before judging it: a red at the act line is real evidence
  about missing behavior, whereas a red from collection or module resolution is a prerequisite to clear
  and says nothing yet. Clear the second kind, then read the first.

## Advanced red mechanics (deferred)

Two red-step mechanics are advanced and deferred to future requirements, named here only as
pointers:

- Type-level red: expectTypeOf and assertType express failing expectations about TYPES in
  *.test-d.ts files, checked with the --typecheck flag (Vitest analyzes them statically rather than
  running them). Deferred to ADV-01 (post-0.0.3).
- Property-based red: fast-check expresses an invariant over generated inputs and shrinks a failure
  to a minimal counterexample. Deferred to ADV-02 (post-0.0.3); no fast-check dependency is added in
  this milestone.

## Fail-for-the-right-reason as a procedure

The Read-the-red-bar mechanic above is where this step gets its evidence; here that mechanic becomes
a fixed procedure step on the red step's Three-Laws spine (LAW-02). The rule: after a fresh test is
written and before a single line of production code is added, confirm the test is red for the reason
you intended. The red you hand forward must have RUN and failed, and the failure must originate in the
code under test rather than in module load, collection, or setup. An AssertionError -- expected X,
received Y -- is the sharpest form, because it names both what was expected and what arrived. A
not-implemented throw, or an error raised inside the test body at the point of use, is a valid but
blunter red: it is real evidence that the behavior is missing, not a defect in the test setup. A build,
import, module-resolution or collection failure is different in kind -- it is a prerequisite to clear
before any red means anything. A test that passes the instant it is written while driving new behavior
is a false green: it asserts what the code already does and drives nothing out. The one exception is
the characterization test, which is green by construction because it pins existing behavior rather than
driving new behavior; it is a pin, not a driver, and it is not required to go red.

Only when the red originates in the code under test does the failing test become a precise target for
the green step, which is lz-tpp's job. This procedure step is the gate between choosing the test and
handing it off: a red that ran and failed in the code under test passes forward; a collection or build
failure is cleared first, and a false green sends you back to sharpen the test.

Instrument divergence, recorded rather than hidden. This project's own RED evaluation gate implements
the assertion-only form of this rule -- it accepts an AssertionError and nothing else. That is STRICTER
THAN the criterion stated above, and stricter than every owned source: Clean Code counts a compile failure
(code that does not compile) as failing outright, Beck's instruction is to clear the compile error and then run and fail,
Fowler puts the boundary at an exception raised in an earlier phase, and Meszaros treats an error as a
legitimate, equally severe red that you are told NOT to convert into a failure. The narrower gate is
deliberate evaluation design -- one unambiguous signal is easier to grade mechanically -- and not a
claim about doctrine, so it is left exactly as it is. A skill that silently diverges from its own
instrument has a defect; one that writes the divergence down does not.

The skill runs the new test alone and reads the failure itself: which red it is and why -- where the
failure originated, and whether it is the sharpest form or a blunter one. It never edits the test to
force the color.

## Sources

- Vitest 4.x (version-pinned 4.1.10) -- the test-list, triangulation, mocking, and watch APIs mapped
  to the red step: it.todo, test.each / it.each, vi.fn / vi.spyOn / vi.mock, and watch mode. Public
  API; no-oracle (no owned source to verify against).
- Martin Fowler, Refactoring, 2nd Edition, Ch. 4 -- the failure-versus-error boundary: a failure is an
  assertion mismatch, an error is an exception raised in an earlier phase. Owned; oracle-verified
  against the clean-room source. This is the boundary the retagged backing for the
  fail-for-the-right-reason criterion rests on.
- Robert C. Martin, Clean Code (Ch. 9, Unit Tests) -- a compile failure (code that does not compile) counts as failing, the
  position cited in the instrument-divergence paragraph. Owned; oracle-verified against the
  clean-room source.
- lz-red's own measurement on the pinned toolchain (Vitest 4.1.10, tsc 6.0.3) -- which failures land at
  the act line and which land at collection. Not from a source; no-oracle.
- fast-check -- property-based generation, named only as a deferred ADV-02 forward-pointer, not a
  dependency of this skill. Public API; no-oracle.
