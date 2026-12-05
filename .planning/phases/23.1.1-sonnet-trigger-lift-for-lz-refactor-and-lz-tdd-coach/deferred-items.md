# Deferred items, phase 23.1.1

## From plan 07

- **`wilson(10, 10)` upper bound reads 0.9999999999999999, so a 10/10 reproduction of a 10/10 record prints
  `outside`.** Found in the trigger-lift 23.1.1 RESULTS.md: every Sonnet row of the a-pick and b-pick cells reads
  10/10 against 10/10 [0.722, 1.000] and is marked `outside`. A probe of `wilson` (tools/evals/aggregate.ts) gives an
  upper bound of exactly 1 for 3/3, 5/5, 6/6, 15/15 and 25/25, and 0.9999999999999999 for 10/10; `compare` tests
  `share <= interval[1]`, so 1.0 fails. Floating-point rounding in `centre + half`. The plan 07 decision rule reads
  only outside-below verdicts (`share < low`), so the arm decision is not affected. A fix (clamp to 1 when passed ===
  total, or compare with a small tolerance) belongs to tools/evals with a test written first; out of plan 07's scope.
