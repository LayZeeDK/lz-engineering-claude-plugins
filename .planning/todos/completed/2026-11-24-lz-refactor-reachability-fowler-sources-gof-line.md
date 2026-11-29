---
created: 2026-11-24
title: Link the unreachable lz-refactor leaves, add Fowler Sources, fix the stale GoF line
area: planning
files:
  - plugins/lz-tdd/skills/lz-refactor/references/fowler-catalog/
  - .planning/PROJECT.md:89
  - .planning/research/lz-tdd-field-triage-2026-11-24.md
---

## Problem

Three small fixes the 2026-11-24 field triage confirmed by measurement at HEAD, planned for lz-tdd@0.0.3 alongside
Phases 23 and 24 (Lars: "2: OK" to recording the plan):

- C8: seven lz-refactor catalog leaves are unreachable from the smell route.
- C9: the Fowler catalog has no Sources section; the other four catalogs have one.
- E1: `.planning/PROJECT.md:89` says GoF is not in `.oracle/` and is answered by the owner, while line 214 says the GoF
  catalog was verified through the clean-room oracle agents.

## Solution

One `/gsd-core:gsd-quick --validate` task: list the seven leaves from the triage source (lz-oop report #3), link each
from the smell that motivates it, add a Fowler Sources section matching the other catalogs' format, and correct line 89.
The leaf and SKILL-adjacent edits get a subagent review (repo rule for skill files).

## Resolution

Folded into Phase 23 as D-11 and closed by plan 23-07 (2026-11-29).

- C8, done in 23-07 Task 3: each of the seven leaves is now a `## Candidate refactorings` link in the smell leaf that
  motivates it, under `plugins/lz-tdd/skills/lz-refactor/references/smells/`:
  - `mutable-data.md` -> Encapsulate Collection (`../fowler-catalog/encapsulate-collection.md#encapsulate-collection`)
  - `mutable-data.md` -> Return Modified Value (`../fowler-catalog/return-modified-value.md#return-modified-value`)
  - `duplicated-code.md` -> Parameterize Function (`../fowler-catalog/parameterize-function.md#parameterize-function`)
  - `duplicated-code.md` -> Functor and Monad (`../functional-catalog/functor-and-monad.md#functor-and-monad`)
  - `message-chains.md` -> Lens and Optics (`../functional-catalog/lens-and-optics.md#lens-and-optics`)
  - `loops.md` -> Transducers (`../functional-catalog/transducers.md#transducers`)
  - `shotgun-surgery.md` -> Normalized Store (`../functional-catalog/normalized-store.md#normalized-store`)
- E1, done in 23-07 Task 2: `.planning/PROJECT.md`'s oracle-access line now lists GoF (`.oracle/design-patterns/`)
  among the books reached through the oracle agents, like Fowler and Kerievsky. `ls .oracle` also showed
  `clean-code/`, so RCM *Clean Code* moved to that list too; only Beck's books stay owner-answered
  (`.oracle/beck-blog/` holds his essays, not the books).
- C9, not done here: no Sources section is added to the shipped Fowler catalog. D-16 forbids naming books in shipped
  references, so the Fowler sources go to Phase 23.1's `plugins/lz-tdd/ATTRIBUTION.md` (AFK ruling 4, Claude's call,
  not Lars's words; research conflict C4). Plan 23-07's SUMMARY lists this for Lars to confirm.
