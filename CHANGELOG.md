# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [tddux@0.1.0] - 2026-12-09

Adds the `tddux-red` skill (`/tddux:tddux-red`) to the `tddux` plugin for the red step of
red-green-refactor TDD, and changes `tddux-tpp` and `tddux-refactor` so that all three step skills
do their step: each one edits the code, runs the tests, and ends with one report line. Asked for a behavior,
`tddux-red`, `tddux-tpp` and `tddux-refactor` hand off to each other -- red, green, refactor, then
the next test -- until the request is done. Explaining the ideas and guiding a person
through the cycle move to the new `tddux-coach` skill (`/tddux:tddux-coach`). The
plugin manifest moves to version 0.1.0. The plugin, its skills and the marketplace are renamed
to TDDux, which changes every install and command, so this release raises the minor version; see
"Moving an existing install" in the README.

### Added

- **`tddux-red` skill** (`/tddux:tddux-red`): does the red step. It picks the next failing unit
  test, writes it, runs it alone with the project's own test command, and confirms it
  fails for the right reason; when the test calls code that does not exist yet, it adds a
  stand-in that throws a not-implemented error. It ends with
  `RED: <test name> -- fails: <reason>`, or with
  `PIN: <test name> -- passes: pins existing behavior` for a test that pins what the code
  already does. Asked for a behavior, it hands each red test to `tddux-tpp` and keeps the
  cycle going until every test the goal needs passes.
- **`tddux-coach` skill** (`/tddux:tddux-coach`): explains test-driven development
  ideas -- the transformations and their ordering, refactorings, code smells, design
  patterns, choosing and shaping a test, and the cycle as a whole -- and walks a person
  through the cycle one step at a time while they make the changes. It never edits a file
  or runs a test.
- **RED decision procedure on the Three Laws of TDD spine**: a step-by-step routine that
  classifies the request against the `tddux-tpp` and `tddux-refactor` seams, chooses the next
  test (running test list, one small step, degenerate starter case, triangulation),
  structures it, and confirms it fails for the right reason.
- **Adaptive testing-stance router**: matches the codebase's existing test idiom and
  routes by structural control and seam availability to a functional-core, message-matrix,
  or seams-and-legacy leaf, with a natural-language override and "listen to the tests" as
  the meta-rule.
- **TypeScript and Vitest RED mechanics**: red-step guidance for Vitest with TypeScript --
  the test list, triangulation, type-level assertions, and confirming an assertion failure
  rather than a compile or setup error -- with `tsc --strict`-clean examples.
- **`tddux-tpp` seam**: the red step hands off to `tddux-tpp` at the green step (Law 3), and
  `tddux-tpp` gained a reverse pointer back to `tddux-red` so each skill classifies the step
  before acting.
- **Anti-pattern and Test Desiderata references**: the over-mocking and test-per-class
  anti-pattern and a Test Desiderata tradeoff lens, each bundled as a reference file and
  linked, not inlined.
- **Manifest and docs**: `tddux` manifest bumped to 0.1.0 with a description of the four
  skills and RED-phase keywords; `README.md` documents `tddux-red` and `tddux-coach`
  alongside `tddux-tpp` and `tddux-refactor`.

### Changed

- **Renamed to TDDux**: the plugin, its skills and the marketplace are now named TDDux
  (`tddux`), with the tagline "If it quacks like a bug...". Install with
  `/plugin marketplace add tddux/tddux` and `/plugin install tddux@tddux`; the skills are
  `/tddux:tddux-red`, `/tddux:tddux-tpp`, `/tddux:tddux-refactor` and `/tddux:tddux-coach`.
  To move an existing install, follow the "Moving an existing install" section of
  `README.md`.
- **`tddux-tpp` does the green step**: it applies the highest-priority transformation that
  makes the failing test pass, runs the new test and then the tests of every module the
  test and the change touch, and ends with
  `GREEN: <number> (<transformation>) -- <test name> passes; <n> tests green`, adding a
  deviation clause when it picks a lower-priority transformation on purpose. It no longer
  stops at recommending the transformation.
- **`tddux-refactor` does the refactor step**: it confirms the tests pass, applies the named
  refactoring in behavior-preserving steps with a test run after each one, undoes a step
  that turns a test red and stops, and ends with
  `REFACTOR: <refactoring names> -- tests green` or `REFACTOR: none -- <why>`. It no
  longer stops at recommending the refactoring. On code with no tests it pins the current
  behavior with characterization tests first and reports each one with a `PIN:` line.
- **Behavior changes to tested code start at the red step**: a request to change what
  working code does goes to `tddux-red` whether or not tests already cover that code, and
  the red step updates the expected results of the existing tests that assert the old
  behavior. Sprout and Wrap, which add behavior to untested code, are red-step moves.
- **Advice only on request**: a request that limits a step skill to advice ("just
  suggest", "don't change the code") gets the recommendation with no edits.
- **Explaining moves to `tddux-coach`**: `tddux-red`, `tddux-tpp` and `tddux-refactor` no longer
  answer on-demand explanation requests themselves; a question about an idea, or a request
  to be walked through the cycle while making the changes yourself, goes to `tddux-coach`.
- **One shared cycle reference**: `tddux-refactor`'s `beck-tdd-by-example.md` reference is now
  `references/red-green-refactor.md` at the plugin root, read by every skill, and the new
  `ATTRIBUTION.md` lists the books and talks the skills draw on.
- **More refactorings reachable from smells**: Mutable Data, Duplicated Code, Message
  Chains, Loops and Shotgun Surgery now point to Encapsulate Collection, Return Modified
  Value, Parameterize Function, Functor and Monad, Lens and Optics, Transducers and
  Normalized Store.

## [lz-tdd@0.0.2] - 2026-07-09

Adds the `lz-refactor` skill (`/lz-tdd:lz-refactor`) to the `lz-tdd` plugin: a
dual-mode refactoring coach and reference for the refactor step of red-green-refactor
TDD, covering Martin Fowler's mechanical refactorings and Joshua Kerievsky's
pattern-directed refactorings. The plugin manifest moves to version 0.0.2.

### Added

- **`lz-refactor` skill** (`/lz-tdd:lz-refactor`): dual-mode refactoring coach and
  reference. Auto-triggers at the refactor step to route a detected code smell to a
  candidate named refactoring, and answers refactoring, smell, pattern, and principle
  questions on demand. It coaches only -- it never edits code or runs tests.
- **Five reference catalogs**: 62 Fowler mechanical refactorings, 27 Kerievsky
  pattern-directed refactorings, 23 Gang-of-Four patterns, 5 extra target patterns,
  and 19 functional de-patterning idioms, each bundled as its own reference file and
  linked (not inlined).
- **Unified smell taxonomy**: a single recognize-by-cue index mapping 28 code smells
  to their candidate named refactorings, used as the coach's routing table.
- **Coach decision procedure**: a step-by-step routine that classifies the request
  against the `lz-tpp` green-step seam, recognizes the smell, routes it to a named
  refactoring, preserves behavior in small tested steps, and weighs over- versus
  under-engineering, citing Fowler's refactoring principles.
- **Principle-backing references** (core-only): the high-confidence core of Beck's
  *Test-Driven Development by Example* and *Tidy First?* and Feathers's *Working
  Effectively with Legacy Code* -- distilled principles only, not a complete Beck or
  Feathers catalog.
- **Manifest and docs**: `lz-tdd` manifest bumped to 0.0.2 with a two-skill
  description and refactoring keywords; `README.md` documents `lz-refactor` alongside
  `lz-tpp`.

## [lz-tdd@0.0.1] - 2026-07-04

First public release of the `lz-engineering-claude-plugins` marketplace: the `lz-tdd`
plugin and its dual-mode `lz-tpp` skill (`/lz-tdd:lz-tpp`).

### Added

- **Marketplace**: public Claude Code marketplace `lz-engineering-claude-plugins`
  hosting the `lz-tdd` plugin via a relative `./plugins/lz-tdd` source; passes
  `claude plugin validate .` (plain and `--strict`).
- **`lz-tdd` plugin**: manifest at version 0.0.1, MIT-licensed, with an additive
  auto-discovery layout (adding a skill or plugin needs new directories only).
- **`lz-tpp` skill** (`/lz-tdd:lz-tpp`): dual-mode Transformation Priority Premise
  coach and reference. Auto-triggers as a TDD coach (7-step decision procedure with
  impasse/backtrack) and answers on demand as a reference.
- **Canonical TPP reference** (`references/transformations.md`): the verbatim, cited
  14-item FibTPP transformation-priority list, the 12-vs-14 resolution with
  provenance, the transformations-vs-refactorings distinction, and the NDC 2011 talk
  transcript reconciliation.
- **TypeScript guidance**: paired functional and imperative examples, a Fibonacci
  worked example applied test-by-test in monotonic priority order, and JS/TS
  TCO-safe recursion patterns (trampoline, generator-as-state-machine, CPS).
- **Distribution**: root `README.md` (install and usage) and an MIT `LICENSE`.

[tddux@0.1.0]: https://github.com/tddux/tddux/releases/tag/tddux%400.1.0
[lz-tdd@0.0.2]: https://github.com/tddux/tddux/releases/tag/lz-tdd%400.0.2
[lz-tdd@0.0.1]: https://github.com/tddux/tddux/releases/tag/lz-tdd%400.0.1
