# Phase 25 discussion log

Human reference only; downstream agents read 25-CONTEXT.md.

Mode: `--analyze --auto`. Every area auto-selected; each question resolved to the recommended option.

[--auto] Selected all gray areas: order of work, port method, tests for scripts, guard paths, split layout, mutation
bar, evasion disposition, shared files, pins clause.

## Order of work

| Approach | Pros | Cons |
|----------|------|------|
| Port and split first, then evasions (recommended) | evasion rules written once, in TypeScript; the port is proven by unchanged results | evasions close later in the phase |
| Evasions first in `.mjs`, then port | gate improves sooner | every new rule is ported a second time |
| Interleave per checker | small steps | the before/after equality check gets muddled |

[auto] Order -- Selected: port and split first (D-01).

## Port method

| Approach | Pros | Cons |
|----------|------|------|
| `git mv` and type the logic (recommended) | history kept; behaviour equality easy to check | carries old structure until the split |
| Rewrite | cleaner code | large risk of behaviour drift in a 10K-line gate |

[auto] Port method -- Selected: `git mv` and type (D-02).

## Tests for scripts

| Approach | Pros | Cons |
|----------|------|------|
| `.test.ts` beside every script, node:test + `@muirjs/*` (recommended) | meets criterion 1; Lars's package ruling | more test code to keep at mutation 100 |
| Keep `*.selftest.mjs` style runners | less work | leaves `.mjs`; outside Stryker |

[auto] Tests -- Selected: `.test.ts` beside each (D-03).

## Guard paths after renames

[auto] Selected: update every guard and list in the same commit as the rename (D-04). Alternative (one sweep at the
end) leaves red commits mid-phase and breaks bisect.

## Split layout

[auto] Selected: by concern (reading, rule families, report, entry), each under 500 lines, names left to the planner
(D-05).

## Mutation bar

[auto] Selected: in scope and reported; phase may close below 100, milestone at 100 (D-06, Lars ruling 2026-11-28).

## Evasion disposition

| Approach | Pros | Cons |
|----------|------|------|
| Decide per entry by research: catch when deterministic and clean, else ceiling with reason (recommended) | honest record; no false-positive rules | some evasions stay ceilings |
| Catch all 8 | strongest gate | rules that guess at meaning, false reds on real edits |

[auto] Evasions -- Selected: per entry by research (D-07). Added: reject an empty `expect` (D-08, from 24-SECURITY).

## Shared files

| Approach | Pros | Cons |
|----------|------|------|
| Port both workspaces' copies now (recommended) | copy guards stay like-for-like; criterion 1 holds | touches the refactor workspace a phase early |
| Port red only, teach copies.test.ts to compare .ts to .mjs | stays in the red workspace | a cross-language compare is a weaker, stranger guard |
| One shared module now | ends the copies | PORT-05/09 scope, Phase 26 |

[auto] Shared files -- Selected: port both copies now (D-09).

## Pins clause

[auto] Selected: case c10 with prompt and graders, port test count raised, scratch-copy control; no paid run (D-10).
