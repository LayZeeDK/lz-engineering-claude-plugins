# Run set rename-23.2-isolate

## Recorded cells

| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |
|---|---|---|---|
| pre-rename-red: rename-23.2 base-red trigger-tddux-red claude-sonnet-5-5 skill-fired (evals/results/rename-23.2/RESULTS.md line 83) (same day, post-rename ref acc5b6ba) | 14/25 [0.371, 0.733] | 0/25 | outside |
| pre-rename-red: after-23 after trigger-tddux-red claude-sonnet-5-5 skill-fired (evals/results/after-23/RESULTS.md line 58) (cross-day) (description changed 23.1) | 23/25 [0.750, 0.978] | 0/25 | outside |

## Arm pre-rename-red

- Ref: 9bc8334a1110877c9ec937f6cbe6928e4318937f
- claude-sonnet-5-5: 25 runs; models that ran (CLI output): claude-sonnet-5-5
- Cost (agent plus judge): $1.77
- Wall clock (summed): 329 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| trigger-tddux-red | with | claude-sonnet-5-5 | sibling-quiet-tddux-refactor | 25/25 |
| trigger-tddux-red | with | claude-sonnet-5-5 | sibling-quiet-tddux-tpp | 25/25 |
| trigger-tddux-red | with | claude-sonnet-5-5 | skill-fired | 0/25 |

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| trigger-tddux-red | pre-rename-red | no without arm |
