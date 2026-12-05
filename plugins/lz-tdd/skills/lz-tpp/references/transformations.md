# Transformation Priority Premise -- Canonical Reference

## Transformations vs refactorings

Both are small code changes inside the red/green/refactor cycle. A refactoring changes
structure but preserves behavior. A transformation changes behavior, and transformations alone
are enough to make the current failing (red) test pass.

## The premise and the mantra

The premise: choose each next test, and the code that passes it, so that the step needs a
transformation from near the top of the list. Working that way is meant to keep the impasse away.

The "impasse" is the local-maximum problem: a poor sequence of tests and implementations
can force a point where no small change makes the next test pass and the whole algorithm
must be rewritten -- breaking the tight red/green/refactor loop. Preferring higher-priority
transformations is meant to avoid reaching that point.

Priority tracks cost and risk. A transformation near the top of the list is a smaller, safer
change than one further down, and a test that can only be met by a complex change makes you
take a larger risk to get it green.

The mantra: each new test pins down a narrower case, and the production code that passes it
grows more general.

## TPP is a provisional heuristic

The order is rough and informal: it sorts the transformations by approximate complexity, it may
be wrong in places, and the best order depends on the language.

Treat the list as a heuristic: prefer the higher-priority transformation, but a deviation
with a stated reason is legitimate.

## Canonical transformation priority list

The canonical list is the revised 14-item list, which replaced an earlier 12-item version.
Every entry keeps its name, with arrows written in ASCII as `->`; a short gloss follows where
one helps:

1. `({} -> nil)` -- from an empty body to code that returns nil
2. `(nil -> constant)`
3. `(constant -> constant+)` -- a bare constant becomes a richer one
4. `(constant -> scalar)` -- a variable or an argument takes the constant's place
5. `(statement -> statements)` -- more statements, none of them under a condition
6. `(unconditional -> if)` -- the code path forks in two
7. `(scalar -> array)`
8. `(array -> container)`
9. `(statement -> tail-recursion)`
10. `(if -> while)`
11. `(statement -> recursion)`
12. `(expression -> function)` -- an expression gives way to a function call or a whole algorithm
13. `(variable -> assignment)` -- a variable's value is changed in place
14. `(case)` -- one more case (or else) on a switch or if that already exists

## Notation notes

- Arrows: every arrow in this reference is the ASCII `->`, because this repo is ASCII-only.
  The arrow is notation only; it carries no part of a transformation's name or meaning.
- Glossary of the tokens used in the list:
  - `{}` = no code at all / an empty body.
  - `nil` = null / a nothing-ish return value (nil and null mean the same thing here).
  - `constant+` = a more complex constant than a bare `nil` / `0` / `""`.
  - `scalar` = a variable or an argument (a generalization of a constant).
  - `array` = an indexed sequence.
  - `container` = a collection or map generalizing an array.
  - `(case)` = adding a `case` to a `switch`, or an `else` / `else if` branch -- the lowest
    priority (last resort).

## Amended red-green-refactor process

Taking the premise on board adds three rules to ordinary TDD:

- To pass a test, reach for the highest-priority transformation that does it.
- To pick the next test, favor one that a high-priority transformation can pass.
- When the code seems to need a low-priority transformation, step back and look for a simpler
  test to pass first.
