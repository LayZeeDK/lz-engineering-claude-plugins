# TDDux

If it quacks like a bug...

TDDux is a test-driven-development plugin for Claude Code. The plugin, `tddux`, bundles four
test-driven-development skills. Three of them do the steps of the red-green-refactor loop
themselves: `tddux-red` writes the next failing unit test and runs it, `tddux-tpp` makes it pass
with the highest-priority transformation from Robert C. Martin's Transformation Priority
Premise (TPP) and runs the tests, and `tddux-refactor` applies named refactorings from Martin
Fowler's and Joshua Kerievsky's catalogs and runs the tests after each one. Asked for a
behavior, they hand off to each other and keep going -- red, green, refactor, then the next
test -- until the request is done. The fourth, `tddux-coach`, explains the ideas behind
each step and guides a person through the cycle without editing anything.

## What this is

This repository is a Claude Code plugin marketplace:

- **Marketplace:** `tddux` (this repo)
- **Plugin:** `tddux` -- a plugin for test-driven-development skills
- **Skill:** `tddux-red` -- invoked as `/tddux:tddux-red`
- **Skill:** `tddux-tpp` -- invoked as `/tddux:tddux-tpp`
- **Skill:** `tddux-refactor` -- invoked as `/tddux:tddux-refactor`
- **Skill:** `tddux-coach` -- invoked as `/tddux:tddux-coach`

The books, talks and articles the skills drew on are credited in
[`plugins/tddux/ATTRIBUTION.md`](plugins/tddux/ATTRIBUTION.md).

The layout is extensible: a new skill under `tddux` is auto-discovered from its
`skills/` directory with no manifest changes, and a new plugin is added by
registering an entry in `.claude-plugin/marketplace.json` -- neither requires
restructuring existing files.

## Installation

In Claude Code, add the marketplace and install the plugin:

```
/plugin marketplace add tddux/tddux
/plugin install tddux@tddux
```

Then invoke the skills by name, or let Claude pick them up while you work:

```
/tddux:tddux-red
/tddux:tddux-tpp
/tddux:tddux-refactor
/tddux:tddux-coach
```

## Moving an existing install

The plugin, its skills and this marketplace were renamed. If you installed the plugin
under its old name, `lz-tdd` from the `lz-engineering-claude-plugins` marketplace, remove
the old marketplace and add the new one:

```
/plugin marketplace remove lz-engineering-claude-plugins
/plugin marketplace add tddux/tddux
/plugin install tddux@tddux
/reload-plugins
```

Removing the old marketplace also uninstalls `lz-tdd@lz-engineering-claude-plugins` and
deletes the plugin's saved options and data. `lz-tdd` keeps none, so nothing is lost.
Updating the old marketplace in place instead leaves you with no plugin installed, so use
the steps above. The marketplace's `renames` entry (`lz-tdd` to `tddux`) only carries the
enabled state over for someone who updated before reading this; the remove step clears it.

If a project enabled the old plugin in its committed `.claude/settings.json`, change its
`enabledPlugins` entry to `tddux@tddux`, and rename its `extraKnownMarketplaces` key to
`tddux` with the source `tddux/tddux`, so teammates get the new plugin too.

The skill commands change with the names:

| Old command | New command |
| --- | --- |
| `/lz-tdd:lz-tpp` | `/tddux:tddux-tpp` |
| `/lz-tdd:lz-refactor` | `/tddux:tddux-refactor` |

`/tddux:tddux-red` and `/tddux:tddux-coach` are new skills with no old command.

## What tddux-red does

`tddux-red` chooses and writes the next failing (red) unit test during red-green-refactor
TDD -- which test to write next and how to shape it -- and runs it to confirm it fails for
the right reason.

- **Does the red step:** when you ask which failing test comes next, or ask to add or
  change a behavior, it picks the next test, matches the testing stance already in use in
  your codebase, writes the test, and runs it alone with the project's own test command.
  When the test calls code that does not exist yet, it adds the smallest stand-in that
  throws a not-implemented error, so the test fails inside the code under test. It ends
  with one line, `RED: <test name> -- fails: <reason>`. Asked for a behavior rather than a
  single test, it hands the red test to `tddux-tpp` and keeps the cycle going until every test
  the goal needs passes.
- **What it will not do:** edit production code itself beyond that stand-in (in the cycle,
  `tddux-tpp` makes the production change), or install a dependency to get a test run. A
  request that limits it to advice ("just suggest") gets the recommendation with no edits.
- **Explaining:** to have test selection, triangulation, test structure, naming, the
  testing stance, or a red-step anti-pattern explained, use `tddux-coach`.

## The red step

The red step is where you write a new failing unit test before the production code that
makes it pass. A good red test pins one behavior: start from the simplest or degenerate
case, grow the test list one small step at a time, and triangulate with a second
concrete example when you need to drive out the general case. Shape the test
arrange-act-assert (or given-when-then), assert the observable behavior rather than how
the code produces it, name it for the behavior it pins, and confirm it fails for the
right reason -- ideally an assertion failure on that behavior; a not-implemented error from
a stand-in also counts, but a compile, import or setup error does not.
`tddux-red` also matches the testing stance already present in your codebase instead of
imposing a single style.

Authoritative sources:

- Kent Beck, *Test-Driven Development by Example* (Addison-Wesley, 2003) --
  https://en.wikipedia.org/wiki/Test-driven_development
- Robert C. Martin, The Three Laws of TDD --
  https://blog.cleancoder.com/uncle-bob/2014/12/17/TheCyclesOfTDD.html
- Sandi Metz, The Magic Tricks of Testing -- https://sandimetz.com
- Michael Feathers, characterization tests for legacy code (*Working Effectively with
  Legacy Code*) -- https://en.wikipedia.org/wiki/Characterization_test

The reference material is bundled as files, not inlined here. See
`plugins/tddux/skills/tddux-red/references/` for test-selection, test-structure and
assertion, naming, anti-pattern, and Vitest/TypeScript mechanics references, plus an
adaptive testing-stance router with three leaves (functional core / message matrix /
seams and legacy).

## What tddux-tpp does

`tddux-tpp` makes the current failing test pass with the simplest transformation that
works during red-green-refactor TDD, keeping the implementation from taking bigger
steps than the test asks for.

- **Does the green step:** with a failing test in view, it picks the highest-priority
  transformation by TPP that makes the test pass, applies it to the production code, and
  runs the new test and then the tests of the module it changed with the project's own
  test command. It ends with one line,
  `GREEN: <number> (<transformation>) -- <test name> passes; <n> tests green`, adding
  `-- deviation: <reason>` when it picked a lower-priority transformation on purpose.
  When only a low-priority transformation fits, it says why it was unavoidable, or,
  inside the cycle, hands back to `tddux-red` for a simpler test.
- **What it will not do:** edit the failing test, which is the specification, or install
  a dependency to get a test run. When its change turns another test red and the next
  candidate does not fix that, it undoes the change and stops.
- **Explaining:** to have the transformations and their priority ordering explained, use
  `tddux-coach`.

## Transformation Priority Premise

The Transformation Priority Premise (TPP), described by Robert C. Martin, is an
ordered list of small "transformations" -- for example `({} -> nil)`,
`(constant -> scalar)`, `(statement -> statements)` -- applied simplest-first as
you make each failing test pass. Preferring higher-priority (simpler)
transformations keeps the code from taking premature complexity leaps and helps
escape local maxima where a test would otherwise force a large jump. TPP is a
provisional heuristic, not a rigid law.

Authoritative sources:

- The Transformation Priority Premise --
  https://blog.cleancoder.com/uncle-bob/2013/05/27/TheTransformationPriorityPremise.html
- Fib. The T-P Premise. --
  https://blog.cleancoder.com/uncle-bob/2013/05/27/FibTPP.html
- Robert C Martin -- The Transformation Priority Premise, NDC 2011 --
  https://youtu.be/B93QezwTQpI

For the canonical transformation list and ordering rationale, see
`plugins/tddux/skills/tddux-tpp/references/transformations.md`.

## What tddux-refactor does

`tddux-refactor` applies the next named refactoring for a code smell once the tests are
green, drawing on Martin Fowler's mechanical refactorings and Joshua Kerievsky's
pattern-directed refactorings.

- **Does the refactor step:** it runs the tests and confirms they pass, names the smell,
  routes it to a named refactoring, and applies it in small behavior-preserving steps,
  running the tests after each one. A pattern-directed refactoring first gets a one-line
  verdict on whether the pattern removes more than it adds; when it does not, the simpler
  form stays. Code with no tests gets characterization tests first. It ends with one line,
  `REFACTOR: <refactoring names> -- tests green`, or `REFACTOR: none -- <why>` when no
  refactoring earns its keep.
- **What it will not do:** change behavior, edit a test to make it pass, commit unless
  asked, or install a dependency to get a test run. A refactoring that turns a test red is
  undone by reversing its own edits, never through git, and the step stops. It also stops
  before changing an exported symbol whose consumers the local tests do not cover.
- **Explaining:** to have a refactoring, a code smell, a design pattern, or a refactoring
  principle explained, use `tddux-coach`.

## Refactoring

Refactoring is changing the internal structure of code without changing its
observable behavior, applied in small steps that keep the tests green. In the
refactor step you name the smell first, then apply the smallest refactoring that
removes it -- extracting a function, replacing a conditional with polymorphism, or
moving behavior toward or away from a design pattern -- rerunning the tests after
each step. `tddux-refactor` covers both Fowler's mechanical refactorings and
Kerievsky's pattern-directed refactorings, and it will refactor a pattern AWAY once
it stops earning its keep.

Authoritative sources:

- Martin Fowler, *Refactoring: Improving the Design of Existing Code*, 2nd edition
  (Addison-Wesley, 2018) -- https://martinfowler.com/books/refactoring.html
- Joshua Kerievsky, *Refactoring to Patterns* (Addison-Wesley, 2004) --
  https://industriallogic.com/xp/refactoring/
- Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides, *Design Patterns:
  Elements of Reusable Object-Oriented Software* (Addison-Wesley, 1994) --
  https://en.wikipedia.org/wiki/Design_Patterns

The catalogs are bundled as reference files, not inlined here. See
`plugins/tddux/skills/tddux-refactor/references/` for 62 Fowler refactorings, 27
Kerievsky pattern-directed refactorings, 23 Gang-of-Four patterns plus 5 extra
patterns, 19 functional de-patterning idioms, and a unified taxonomy of 28 code
smells.

## What tddux-coach does

`tddux-coach` (`/tddux:tddux-coach`) explains the ideas behind each step and walks a
person through the cycle while they write the code themselves.

- **Explaining:** it answers from the same bundled references the other three skills use:
  the transformations and their ordering, refactorings, code smells, design patterns,
  choosing and shaping a test, the testing stance, and how the red-green-refactor cycle
  works as a whole.
- **Guiding:** it takes the cycle one step at a time. For each step it gives the pick and
  its reason, the test command to run, and the result to expect, then waits for your
  result before the next step.
- **What it will not do:** edit a file or run a test; you make every change. For advice on
  a single step without edits ("just suggest the next test"), ask that step's skill.

## License

MIT -- see [LICENSE](LICENSE). Contact: larsbrinknielsen@gmail.com
