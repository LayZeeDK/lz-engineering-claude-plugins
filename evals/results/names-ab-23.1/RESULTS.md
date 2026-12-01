# Run set names-ab-23.1

## Recorded cells

| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |
|---|---|---|---|
| names-restored apply-lz-refactor claude-sonnet-5-5 edited-production (RESULTS.md line 28) | 4/5 [0.376, 0.964] | 4/5 | inside |
| names-restored apply-lz-refactor claude-sonnet-5-5 leaf-read (RESULTS.md line 29) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored apply-lz-refactor claude-sonnet-5-5 ran-tests (RESULTS.md line 30) | 2/5 [0.118, 0.769] | 4/5 | outside |
| names-restored apply-lz-refactor claude-sonnet-5-5 refactor-line (RESULTS.md line 31) | 2/5 [0.118, 0.769] | 4/5 | outside |
| names-restored apply-lz-refactor claude-sonnet-5-5 skill-fired (RESULTS.md line 32) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 edited-production (RESULTS.md line 33) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 leaf-read (RESULTS.md line 34) | 0/3 [0.000, 0.561] | 0/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 ran-tests (RESULTS.md line 35) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 refactor-line (RESULTS.md line 36) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 skill-fired (RESULTS.md line 37) | 3/3 [0.439, 1.000] | 3/3 | inside |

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

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| apply-lz-refactor | names-apply-lz-refactor | no without arm |
| apply-lz-refactor | no-names-apply-lz-refactor | no without arm |
