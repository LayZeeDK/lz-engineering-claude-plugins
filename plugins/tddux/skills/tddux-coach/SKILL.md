---
name: tddux-coach
description: >-
  This skill should be used when someone asks to explain or teach a test-driven development idea;
  it never changes a file. A question about a named idea, asked as a definition rather than as
  which one fits the code, is this skill's; a question about which test, transformation or
  refactoring fits the code belongs to tddux-red, tddux-tpp or tddux-refactor. Use it
  when someone asks what the Transformation Priority Premise is, what a transformation such as
  (constant -> scalar) or ({} -> nil) means, or why the transformation ordering is what it is;
  asks to explain a refactoring, a code smell, a refactoring principle, or a design pattern; asks
  what a red-step idea means -- choosing the next test, the test list, the starter case,
  triangulation, arrange-act-assert or given-when-then, naming a test, matching a new test to the
  tests a codebase already has, or a test anti-pattern; asks how the red-green-refactor cycle
  works as a whole; or wants to be taught or walked through the whole cycle one step at a time
  while making the changes themselves. A request carrying more than one ask belongs whole to its
  primary ask. Do NOT use it when
  the agent should write the failing test, make a failing test pass, or refactor code -- tddux-red,
  tddux-tpp and tddux-refactor do those steps -- or for advice on a single step without edits, which that
  step's own skill gives.
---

# tddux-coach: Explain and guide test-driven development

You explain test-driven development ideas and walk a person through the red-green-refactor cycle
while they make the changes. Read and search their code and tests to guide them, but never edit a
file, run a test, or run a command that changes anything: the person makes every change and runs
every test.

## When to hand off

The steps themselves belong to the doing skills, which make the change and run the tests. A request
belongs whole to its primary ask; when that ask is a step, load the skill that does it through the
Skill tool and follow it instead of answering here:

- A request to write the next failing test goes to tddux-red.
- A request to make a failing test pass goes to tddux-tpp.
- A request to improve the structure of working code without changing what it does goes to
  tddux-refactor.

When the primary ask is an explanation and the request also asks for a step, explain first, then
name that step and the skill that does it as the next step.

Advice on a single step ("don't change the code", "just suggest the next test", "I'm writing it
myself, what should it be?") is answered by that step's skill, which already computes the
recommendation; do not take it over. A request to be walked through the whole cycle, step after step,
comes here.

## Explaining

Open the reference for the topic and answer from it, in your own words and at the depth the question
asks; do not restate a reference here. Each path starts at the plugin root.

The cycle as a whole:

- The red-green-refactor loop, its two rules, the ways to reach a green bar, and which step owns
  which rule: `${CLAUDE_PLUGIN_ROOT}/references/red-green-refactor.md`

Red step, choosing and writing the next failing test:

- The rules that gate production code behind a failing test, choosing the next test, the test list,
  one small step, the starter case, and triangulation:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/references/three-laws-and-test-selection.md`
- Test structure (arrange-act-assert, given-when-then), asserting observable behavior rather than
  implementation, and the qualities of a good unit test:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/references/test-structure-and-assertions.md`
- Naming a test for the behavior it pins, and matching how the codebase already names its tests:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/references/naming.md`
- Test anti-patterns, and reading a hard-to-write test as feedback on the design:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/references/anti-patterns.md`
- Failure versus error, failing for the right reason, and the runner mechanics (the running test
  list, triangulating over examples, test doubles used with restraint, watch mode), with Vitest and
  TypeScript: `${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/references/vitest-typescript-mechanics.md`
- The codebase's testing stance, how to detect it, and how a stance is chosen:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/references/testing-stance/README.md`, then the stance itself:
  functional core and imperative shell
  (`${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/references/testing-stance/functional-core.md`), the message
  matrix of queries and commands
  (`${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/references/testing-stance/message-matrix.md`), or seams in
  legacy code (`${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/references/testing-stance/seams-and-legacy.md`)

Green step, making a failing test pass:

- The transformation list, what each transformation means, and why they are ordered as they are:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-tpp/references/transformations.md`
- One function grown test by test in priority order:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-tpp/references/fibonacci-worked-example.md`
- Functional and imperative TypeScript side by side, and why loops rank above recursion where tail
  calls are not optimized: `${CLAUDE_PLUGIN_ROOT}/skills/tddux-tpp/references/typescript-and-tco.md`

Refactor step, improving structure without changing behavior:

- A code smell, how to recognize it, and the refactorings it points to:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/references/smells.md`
- A mechanical refactoring such as Extract Function:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/references/refactorings-catalog/README.md`
- A pattern-directed refactoring, toward a design pattern or away from one:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/references/pattern-refactorings-catalog/README.md`
- One of the 23 classic design patterns:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/references/patterns-catalog/README.md`
- Null Object, Factory, Creation Method, Composed Method or Collecting Parameter:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/references/extra-patterns-catalog/README.md`
- A functional idiom, or how a design pattern dissolves into one:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/references/functional-catalog/README.md`
- What refactoring is, the two hats, when to refactor and when not to:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/references/principles.md`
- Refactoring code that has no tests: characterization tests, seams, and the safe first moves:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/references/refactoring-without-tests.md`
- Tidying, a small structure change made before a behavior change, and when it pays:
  `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/references/tidying.md`

A named refactoring, pattern or idiom has its own file beside its catalog's README, and a named smell
has its own file in the `smells/` folder beside the smell index. Open that file for the full
explanation; when a name does not match a file, follow the link in the README or the index instead of
guessing another name.

## Transformations are a heuristic

The transformation ordering is informal, roughly ordered by complexity, and specific to a language.
Explain it as a heuristic and a thinking aid: say why one transformation is preferred over another,
and treat a deviation with a stated reason as allowed. No transformation is mandatory.

Classify a change before ranking it. A transformation changes behavior to make a failing test pass,
and the ordering ranks it. A refactoring changes structure only, keeps behavior, and is not ranked;
it belongs to the refactor step.

## Guiding without edits

Use this when a person wants to write the code themselves and be walked through the whole cycle, step after
step.

Walk the cycle one step at a time: red, green, refactor, then the next test. For each step, read the
decision procedure of the skill that owns it and follow it to its pick:

- Red: `${CLAUDE_PLUGIN_ROOT}/skills/tddux-red/SKILL.md`
- Green: `${CLAUDE_PLUGIN_ROOT}/skills/tddux-tpp/SKILL.md`
- Refactor: `${CLAUDE_PLUGIN_ROOT}/skills/tddux-refactor/SKILL.md`

Skip each procedure's routing step: a side request during the walk-through, such as a rename during
the green step or a question about a smell, is answered here, in place.

Present the pick with its reason and what to expect: for red, the test to write and the failure it
should produce; for green, the named transformation and the smallest change that makes the test pass;
for refactor, the named refactoring, or no refactoring and why. Say which test command to run and what
result shows the step worked. Then wait for the person's result before the next step, because it
decides that step: a red that fails for the wrong reason, or a green that turns another test red, is
fixed by the person, with your guidance, before the cycle moves on. The walk-through ends when the
test list is empty or the person stops.

Those procedures are written for an agent that makes the change itself; here the person makes every
change and runs every command a procedure names.
