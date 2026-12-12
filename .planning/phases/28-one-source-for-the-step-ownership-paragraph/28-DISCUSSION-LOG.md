# Phase 28 discussion log

**Date:** 2026-12-11
**Mode:** `--analyze --auto` (AFK run). No questions were put to Lars; Claude chose the recommended option in each
area. CONTEXT.md is the record downstream agents read.

| Area | Options weighed | Chosen | Why |
|------|-----------------|--------|-----|
| SRC-02 one source or drift guard | (a) step-1 tables point to red-green-refactor.md; (b) drift guard over routing facts; (c) byte-equality guard | (b) | (a) changes what each skill reads before routing (SC3) and pre-empts the unrun placement A/B; (c) fails on paraphrases that are deliberate |
| Guard placement | new tools/evals check; red workspace routing gate | red workspace, reusing the routing parser | the parser and corpus already live there and run in the workspace check |
| RED-01 wording scope | branch (a) only in tddux-red; all three tables plus the seam source | all three plus the source | the guard of D-02 would otherwise fail, and the asks reach tddux-red from any sibling |
| RED-01 proof | corpus cases only; corpus plus removal control plus eval prompts | corpus, removal control and committed eval prompts | matches SC4; the paid run waits for Lars |
| Review timing | per change; one round over the combined diff | one round after the guard and corpus are green | the review sees final text once |

Deferred: placement variant C (needs a paid A/B), FUT-RED-PARA.
