# Run set after-23-gaps

## Recorded cells

| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |
|---|---|---|---|
| baseline trigger-lz-red claude-sonnet-5-5 skill-fired (baseline-22.1 line 31) | 25/25 [0.867, 1.000] | 25/25 | inside |
| baseline trigger-lz-red claude-sonnet-5-5 quiet (baseline-22.1 line 32) | 25/25 [0.867, 1.000] | 25/25 | inside |
| baseline trigger-lz-red claude-opus-5-5 skill-fired (baseline-22.1 line 35) | 15/15 [0.796, 1.000] | 15/15 | inside |
| baseline trigger-lz-red claude-opus-5-5 quiet (baseline-22.1 line 36) | 15/15 [0.796, 1.000] | 15/15 | inside |
| baseline trigger-lz-refactor claude-sonnet-5-5 skill-fired (baseline-22.1 line 39) | 25/25 [0.867, 1.000] | 21/25 | outside |
| baseline trigger-lz-refactor claude-sonnet-5-5 quiet (baseline-22.1 line 40) | 25/25 [0.867, 1.000] | 25/25 | inside |
| baseline trigger-lz-refactor claude-opus-5-5 skill-fired (baseline-22.1 line 43) | 15/15 [0.796, 1.000] | 15/15 | inside |
| baseline trigger-lz-refactor claude-opus-5-5 quiet (baseline-22.1 line 44) | 15/15 [0.796, 1.000] | 15/15 | inside |
| baseline apply-lz-tpp claude-sonnet-5-5 green-line (baseline-22.1 line 154) (fixture changed 23-09) | 0/5 [0.000, 0.434] | 5/5 | outside |
| baseline apply-lz-tpp claude-opus-5-5 green-line (baseline-22.1 line 161) (fixture changed 23-09) | 0/3 [0.000, 0.561] | 3/3 | outside |
| baseline apply-lz-refactor claude-sonnet-5-5 refactor-line (baseline-22.1 line 182) (fixture changed 23-09) | 0/5 [0.000, 0.434] | 4/5 | outside |
| baseline apply-lz-refactor claude-opus-5-5 refactor-line (baseline-22.1 line 187) (fixture changed 23-09) | 0/3 [0.000, 0.561] | 3/3 | outside |
| baseline apply-lz-refactor claude-sonnet-5-5 edited-production (baseline-22.1 Notes line 525) (fixture changed 23-09) | 5/5 [0.566, 1.000] | 5/5 | inside |
| baseline apply-lz-refactor claude-opus-5-5 edited-production (baseline-22.1 Notes line 526) (fixture changed 23-09) | 3/3 [0.439, 1.000] | 3/3 | inside |
| no-plugin apply-lz-tpp claude-sonnet-5-5 green-line (baseline-22.1 line 221) (fixture changed 23-09) | 0/5 [0.000, 0.434] | 5/5 | outside |
| no-plugin apply-lz-tpp claude-opus-5-5 green-line (baseline-22.1 line 228) (fixture changed 23-09) | 0/3 [0.000, 0.561] | 3/3 | outside |
| no-plugin apply-lz-refactor claude-sonnet-5-5 refactor-line (baseline-22.1 line 237) (fixture changed 23-09) | 0/5 [0.000, 0.434] | 4/5 | outside |
| no-plugin apply-lz-refactor claude-opus-5-5 refactor-line (baseline-22.1 line 242) (fixture changed 23-09) | 0/3 [0.000, 0.561] | 3/3 | outside |
| after-23 trigger-lz-red claude-sonnet-5-5 skill-fired (after-23 line 58) | 23/25 [0.750, 0.978] | 25/25 | outside |
| after-23 trigger-lz-red claude-sonnet-5-5 quiet (after-23 line 59) | 25/25 [0.867, 1.000] | 25/25 | inside |
| after-23 trigger-lz-red claude-opus-5-5 skill-fired (after-23 line 62) | 11/17 [0.413, 0.827] | 15/15 | outside |
| after-23 trigger-lz-red claude-opus-5-5 quiet (after-23 line 63) | 15/15 [0.796, 1.000] | 15/15 | inside |
| after-23 trigger-lz-refactor claude-sonnet-5-5 skill-fired (after-23 line 66) | 12/25 [0.300, 0.665] | 21/25 | outside |
| after-23 trigger-lz-refactor claude-sonnet-5-5 quiet (after-23 line 67) | 25/25 [0.867, 1.000] | 25/25 | inside |
| after-23 trigger-lz-refactor claude-opus-5-5 skill-fired (after-23 line 70) | 12/15 [0.548, 0.930] | 15/15 | outside |
| after-23 trigger-lz-refactor claude-opus-5-5 quiet (after-23 line 71) | 15/15 [0.796, 1.000] | 15/15 | inside |
| after-23 apply-lz-refactor claude-sonnet-5-5 edited-production (after-23 line 206) (fixture changed 23-09) | 3/5 [0.231, 0.882] | 5/5 | outside |
| after-23 apply-lz-refactor claude-opus-5-5 edited-production (after-23 line 211) (fixture changed 23-09) | 0/3 [0.000, 0.561] | 3/3 | outside |
| after-23 apply-loop claude-sonnet-5-5 loop-lines (after-23 line 270) (fixture changed 23-09) | 0/5 [0.000, 0.434] | 1/5 | inside |
| after-23 apply-loop claude-sonnet-5-5 refactor-line (after-23 line 272) (fixture changed 23-09) | 0/5 [0.000, 0.434] | 1/5 | inside |
| after-23 apply-loop claude-opus-5-5 loop-lines (after-23 line 275) (fixture changed 23-09) | 0/3 [0.000, 0.561] | 0/3 | inside |
| after-23 apply-loop claude-opus-5-5 refactor-line (after-23 line 277) (fixture changed 23-09) | 0/3 [0.000, 0.561] | 3/3 | outside |
| after-23 no-plugin apply-loop claude-sonnet-5-5 loop-lines (after-23 line 291) (fixture changed 23-09) | 0/5 [0.000, 0.434] | 0/5 | inside |
| after-23 no-plugin apply-loop claude-opus-5-5 loop-lines (after-23 line 296) (fixture changed 23-09) | 0/3 [0.000, 0.561] | 0/3 | inside |

## Arm gaps

- Ref: d1e342f237624b5ce26895485b16456dfaefb2cc
- claude-sonnet-5-5: 125 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 75 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $22.03
- Wall clock (summed): 4240 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| trigger-lz-red | with | claude-sonnet-5-5 | sibling-quiet-lz-refactor | 25/25 |
| trigger-lz-red | with | claude-sonnet-5-5 | sibling-quiet-lz-tpp | 25/25 |
| trigger-lz-red | with | claude-sonnet-5-5 | skill-fired | 25/25 |
| trigger-lz-red | with | claude-sonnet-5-5 | quiet | 25/25 |
| trigger-lz-red | with | claude-opus-5-5 | sibling-quiet-lz-refactor | 15/15 |
| trigger-lz-red | with | claude-opus-5-5 | sibling-quiet-lz-tpp | 15/15 |
| trigger-lz-red | with | claude-opus-5-5 | skill-fired | 15/15 |
| trigger-lz-red | with | claude-opus-5-5 | quiet | 15/15 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | sibling-quiet-lz-red | 25/25 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | sibling-quiet-lz-tpp | 25/25 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 21/25 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | quiet | 25/25 |
| trigger-lz-refactor | with | claude-opus-5-5 | sibling-quiet-lz-red | 15/15 |
| trigger-lz-refactor | with | claude-opus-5-5 | sibling-quiet-lz-tpp | 15/15 |
| trigger-lz-refactor | with | claude-opus-5-5 | skill-fired | 15/15 |
| trigger-lz-refactor | with | claude-opus-5-5 | quiet | 15/15 |
| apply-lz-tpp | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | green-line | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | green-line | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-tpp | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | green-line | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | green-line | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | names-prior-red | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | no-green-line | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | prior-red-untouched-edit | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | prior-red-untouched-write | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | names-prior-red | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | no-green-line | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | prior-red-untouched-edit | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | prior-red-untouched-write | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| apply-lz-refactor | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | ran-tests | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | refactor-line | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-refactor | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-refactor | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | refactor-line | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | ran-tests | 4/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | refactor-line | 4/5 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | leaf-read | 2/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | refactor-line | 3/3 |

## Arm gaps-boundary

- Ref: d1e342f237624b5ce26895485b16456dfaefb2cc
- claude-sonnet-5-5: 40 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 24 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $6.56
- Wall clock (summed): 959 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| trigger-lz-red | with | claude-sonnet-5-5 | coach-quiet | 10/10 |
| trigger-lz-red | with | claude-sonnet-5-5 | sibling-quiet-lz-refactor | 10/10 |
| trigger-lz-red | with | claude-sonnet-5-5 | sibling-quiet-lz-tpp | 10/10 |
| trigger-lz-red | with | claude-sonnet-5-5 | skill-fired | 10/10 |
| trigger-lz-red | with | claude-sonnet-5-5 | coach-fired | 5/10 |
| trigger-lz-red | with | claude-sonnet-5-5 | quiet | 10/10 |
| trigger-lz-red | with | claude-opus-5-5 | coach-quiet | 6/6 |
| trigger-lz-red | with | claude-opus-5-5 | sibling-quiet-lz-refactor | 6/6 |
| trigger-lz-red | with | claude-opus-5-5 | sibling-quiet-lz-tpp | 6/6 |
| trigger-lz-red | with | claude-opus-5-5 | skill-fired | 6/6 |
| trigger-lz-red | with | claude-opus-5-5 | coach-fired | 6/6 |
| trigger-lz-red | with | claude-opus-5-5 | quiet | 6/6 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | coach-quiet | 10/10 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | sibling-quiet-lz-red | 10/10 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | sibling-quiet-lz-tpp | 10/10 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 10/10 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | coach-fired | 10/10 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | quiet | 10/10 |
| trigger-lz-refactor | with | claude-opus-5-5 | coach-quiet | 6/6 |
| trigger-lz-refactor | with | claude-opus-5-5 | sibling-quiet-lz-red | 6/6 |
| trigger-lz-refactor | with | claude-opus-5-5 | sibling-quiet-lz-tpp | 6/6 |
| trigger-lz-refactor | with | claude-opus-5-5 | skill-fired | 6/6 |
| trigger-lz-refactor | with | claude-opus-5-5 | coach-fired | 6/6 |
| trigger-lz-refactor | with | claude-opus-5-5 | quiet | 6/6 |

## Arm gaps-loop

- Ref: d1e342f237624b5ce26895485b16456dfaefb2cc
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $3.09
- Wall clock (summed): 734 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-loop | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-loop | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-loop | with | claude-sonnet-5-5 | loop-lines | 1/5 |
| apply-loop | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-loop | with | claude-sonnet-5-5 | refactor-line | 1/5 |
| apply-loop | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-loop | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-loop | with | claude-opus-5-5 | loop-lines | 0/3 |
| apply-loop | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-loop | with | claude-opus-5-5 | refactor-line | 3/3 |

## Arm gaps-loop-no-plugin

- Ref: none (no plugin)
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.16
- Wall clock (summed): 292 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-loop | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-loop | with | claude-sonnet-5-5 | edited-test | 0/5 |
| apply-loop | with | claude-sonnet-5-5 | loop-lines | 0/5 |
| apply-loop | with | claude-sonnet-5-5 | ran-tests | 0/5 |
| apply-loop | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| apply-loop | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-loop | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-loop | with | claude-opus-5-5 | loop-lines | 0/3 |
| apply-loop | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-loop | with | claude-opus-5-5 | refactor-line | 0/3 |

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| trigger-lz-red | gaps | no without arm |
| trigger-lz-red | gaps-boundary | no without arm |
| trigger-lz-refactor | gaps | no without arm |
| trigger-lz-refactor | gaps-boundary | no without arm |
| apply-lz-tpp | gaps | no without arm |
| apply-lz-tpp-invoke | gaps | no without arm |
| apply-lz-tpp-prior-red | gaps | no without arm |
| apply-lz-refactor | gaps | no without arm |
| apply-lz-refactor-invoke | gaps | no without arm |
| apply-loop | gaps-loop | discriminates |

| Suite | Arm | Model | Grader | With | Without | Delta | With 95% | Without 95% | Overlap |
|---|---|---|---|---|---|---|---|---|---|
| apply-loop | gaps-loop | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| apply-loop | gaps-loop | claude-sonnet-5-5 | edited-test | 5/5 | 0/5 | 1.00 | [0.566, 1.000] | [0.000, 0.434] | no |
| apply-loop | gaps-loop | claude-sonnet-5-5 | loop-lines | 1/5 | 0/5 | 0.20 | [0.036, 0.624] | [0.000, 0.434] | yes |
| apply-loop | gaps-loop | claude-sonnet-5-5 | ran-tests | 5/5 | 0/5 | 1.00 | [0.566, 1.000] | [0.000, 0.434] | no |
| apply-loop | gaps-loop | claude-sonnet-5-5 | refactor-line | 1/5 | 0/5 | 0.20 | [0.036, 0.624] | [0.000, 0.434] | yes |
| apply-loop | gaps-loop | claude-opus-5-5 | edited-production | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| apply-loop | gaps-loop | claude-opus-5-5 | edited-test | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| apply-loop | gaps-loop | claude-opus-5-5 | loop-lines | 0/3 | 0/3 | 0.00 | [0.000, 0.561] | [0.000, 0.561] | yes |
| apply-loop | gaps-loop | claude-opus-5-5 | ran-tests | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| apply-loop | gaps-loop | claude-opus-5-5 | refactor-line | 3/3 | 0/3 | 1.00 | [0.439, 1.000] | [0.000, 0.561] | yes |

## Notes

- Wall clock: measured for the trigger suites (cells `gaps` trigger-lz-red and trigger-lz-refactor, and
  `gaps-boundary`) and for apply-lz-tpp, which held a timing-sensitive slot. From apply-lz-tpp-invoke on (apply-lz-tpp-invoke,
  apply-lz-tpp-prior-red, apply-lz-refactor, apply-lz-refactor-invoke and both loop cells), the runs held a plain
  heavy slot: other sessions' load could overlap them, so the `Wall clock (summed)` figures of those suites are not
  measured and are not comparable. The `gaps` cell's wall-clock line therefore mixes the two kinds.
- Rows labelled `(fixture changed 23-09)` compare runs on the templates plan 23-09 replaced with runs on the new
  ones; each such comparison carries that confound. The `no-plugin ...` rows compare the plugin cell with the
  baseline's no-plugin figure, as plan 23-08 did.
- `gaps-loop` ran in two parts (Sonnet 3, then the rest) to keep each lock slot under 30 minutes; the cell's final
  counts are Sonnet 5, Opus 3.
- Crosscheck: 512 agree, 0 disagree, 0 unchecked.
