# Run set names-ab-23.1

partial: 32 of 64 planned runs have results

## Recorded cells

| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |
|---|---|---|---|
| names-restored apply-lz-refactor claude-sonnet-5-5 edited-production (RESULTS.md line 36) | 4/5 [0.376, 0.964] | 4/5 | inside |
| names-restored apply-lz-refactor claude-sonnet-5-5 leaf-read (RESULTS.md line 37) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored apply-lz-refactor claude-sonnet-5-5 ran-tests (RESULTS.md line 38) | 2/5 [0.118, 0.769] | 4/5 | outside |
| names-restored apply-lz-refactor claude-sonnet-5-5 refactor-line (RESULTS.md line 39) | 2/5 [0.118, 0.769] | 4/5 | outside |
| names-restored apply-lz-refactor claude-sonnet-5-5 skill-fired (RESULTS.md line 40) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 edited-production (RESULTS.md line 41) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 leaf-read (RESULTS.md line 42) | 0/3 [0.000, 0.561] | 0/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 ran-tests (RESULTS.md line 43) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 refactor-line (RESULTS.md line 44) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 skill-fired (RESULTS.md line 45) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor-invoke claude-sonnet-5-5 edited-production (RESULTS.md line 97) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-refactor-invoke claude-sonnet-5-5 leaf-read (RESULTS.md line 98) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored apply-lz-refactor-invoke claude-sonnet-5-5 ran-tests (RESULTS.md line 99) | 4/5 [0.376, 0.964] | 3/5 | inside |
| names-restored apply-lz-refactor-invoke claude-sonnet-5-5 refactor-line (RESULTS.md line 100) | 4/5 [0.376, 0.964] | 3/5 | inside |
| names-restored apply-lz-refactor-invoke claude-opus-5-5 edited-production (RESULTS.md line 101) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor-invoke claude-opus-5-5 leaf-read (RESULTS.md line 102) | 2/3 [0.208, 0.939] | 0/3 | outside |
| names-restored apply-lz-refactor-invoke claude-opus-5-5 ran-tests (RESULTS.md line 103) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor-invoke claude-opus-5-5 refactor-line (RESULTS.md line 104) | 3/3 [0.439, 1.000] | 3/3 | inside |

## Arm names-apply-lz-refactor

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.22
- Wall clock (summed): 569 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-refactor | with | claude-sonnet-5-5 | edited-production | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | ran-tests | 2/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | refactor-line | 2/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-refactor | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-refactor | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | refactor-line | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | skill-fired | 3/3 |

## Arm no-names-apply-lz-refactor

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.09
- Wall clock (summed): 526 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-refactor | with | claude-sonnet-5-5 | edited-production | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | ran-tests | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | refactor-line | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-refactor | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-refactor | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | refactor-line | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | skill-fired | 3/3 |

## Arm no-names-apply-lz-refactor-invoke

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.31
- Wall clock (summed): 532 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | ran-tests | 3/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | refactor-line | 3/5 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | refactor-line | 3/3 |

## Arm names-apply-lz-refactor-invoke

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.34
- Wall clock (summed): 716 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | ran-tests | 4/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | refactor-line | 4/5 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | leaf-read | 2/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | refactor-line | 3/3 |

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| apply-lz-refactor | names-apply-lz-refactor | no without arm |
| apply-lz-refactor | no-names-apply-lz-refactor | no without arm |
| apply-lz-refactor-invoke | no-names-apply-lz-refactor-invoke | no without arm |
| apply-lz-refactor-invoke | names-apply-lz-refactor-invoke | no without arm |
