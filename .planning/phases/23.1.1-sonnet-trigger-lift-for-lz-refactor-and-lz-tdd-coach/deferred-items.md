# Deferred items, phase 23.1.1

## From plan 07

- **`wilson(10, 10)` upper bound reads 0.9999999999999999, so a 10/10 reproduction of a 10/10 record prints
  `outside`.** Found in the trigger-lift 23.1.1 RESULTS.md: every Sonnet row of the a-pick and b-pick cells reads
  10/10 against 10/10 [0.722, 1.000] and is marked `outside`. A probe of `wilson` (tools/evals/aggregate.ts) gives an
  upper bound of exactly 1 for 3/3, 5/5, 6/6, 15/15 and 25/25, and 0.9999999999999999 for 10/10; `compare` tests
  `share <= interval[1]`, so 1.0 fails. Floating-point rounding in `centre + half`. The plan 07 decision rule reads
  only outside-below verdicts (`share < low`), so the arm decision is not affected. A fix (clamp to 1 when passed ===
  total, or compare with a small tolerance) belongs to tools/evals with a test written first; out of plan 07's scope.

## From the MH-7 and MH-8 overrides (Lars, 2026-12-05)

The two overrides in 23.1.1-VERIFICATION.md promise this work to a later phase. The milestone audit carries each
item until a phase plans it.

- **Apply-loop allow-list fix.** The template's jest and mocha specs tempt runs to `npx jest`, which the frozen
  allow list denies; it blocked 2 of 5 Sonnet runs in plan 11 (and 1 in plan 08). Recommended fix (plan 09, option
  b): drop the jest and mocha specs from the template, with a test written first in tools/evals.
- **Arm A loop re-baseline.** After the template change, re-run the apply-loop baseline so later loop figures
  compare against records made on the same template.
- **Loop re-measure on plan 10's text.** Sonnet 5 and Opus 3 apply-loop runs judged by plan 11's Rule A, including
  when each line is written (A5 1/5 in plan 11; only run 4 wrote RED and GREEN as each step ended, and no Sonnet run
  wrote a REFACTOR or `none` line before the next test).
- **lz-tpp trigger on advice requests.** Sonnet loads lz-tpp on advice-only-lz-tpp in 10 of 15 runs (lz-red 5/5,
  lz-refactor 4/5 and 12/15 pooled); find why lz-tpp's listing loses this request on Sonnet.
- **RESULTS.md Notes.** `aggregate` rewrites RESULTS.md and drops hand-written Notes; keep notes out of the
  generated file or make aggregate keep them.
- **lz-refactor quiet cases 17-21** were never run in this phase's run set.
