# Deferred items, phase 23.1.1

## From plan 07

- **`wilson(10, 10)` upper bound reads 0.9999999999999999, so a 10/10 reproduction of a 10/10 record prints
  `outside`.** Found in the trigger-lift 23.1.1 RESULTS.md: every Sonnet row of the a-pick and b-pick cells reads
  10/10 against 10/10 [0.722, 1.000] and is marked `outside`. A probe of `wilson` (tools/evals/aggregate.ts) gives an
  upper bound of exactly 1 for 3/3, 5/5, 6/6, 15/15 and 25/25, and 0.9999999999999999 for 10/10; `compare` tests
  `share <= interval[1]`, so 1.0 fails. Floating-point rounding in `centre + half`. The plan 07 decision rule reads
  only outside-below verdicts (`share < low`), so the arm decision is not affected. A fix (clamp to 1 when passed ===
  total, or compare with a small tolerance) belongs to tools/evals with a test written first; out of plan 07's scope.
  status: acknowledged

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
  status: acknowledged

## From the code review (23.1.1-REVIEW.md), left open by Claude's decision (2026-12-05)

Fixing these now would change text or graders that the phase's measurements and Lars's overrides rest on, so each
goes to the phase that re-measures it.

- **WR-01 and WR-02 (shipped SKILL.md text), with IN-02 and IN-03:** to phase 23.2 with the other loop-text items
  already deferred there (WR-02 is the "undone GREEN line still listed" item). WR-01: lz-refactor's "asks only which
  named refactoring" trigger reads two ways, and the body has no path for a described smell with no code. IN-02: the
  lz-refactor description no longer excludes design questions about code that does not exist yet. IN-03: the coach
  body has no rule for the second ask.
- **WR-03 and WR-04 (advice-only graders):** to the loop re-measure phase, with a fixture fail case for each
  counterexample in the review. WR-03 did not change this phase's figures: a scan of the last message of all 59
  advice-only runs (scratch wr03-scan.ts, loose forms included: list item, code span, block quote) finds 0 report
  lines. WR-04 makes named-recommendation an upper bound; the content of those replies was not re-judged.
- **IN-04:** when_to_use support in three checkers with no shipped skill using the key. Keep until 23.2 decides
  whether any skill adopts when_to_use; delete the support then if none does.
  status: acknowledged
