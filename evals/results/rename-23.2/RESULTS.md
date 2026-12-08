# Run set rename-23.2

## Recorded cells

| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |
|---|---|---|---|
| base-refactor: trigger-lift-23.1.1 a-base trigger-tddux-refactor claude-sonnet-5-5 skill-fired (evals/results/trigger-lift-23.1.1/RESULTS.md line 115) (cross-day) | 25/25 [0.867, 1.000] | 23/25 | inside |
| base-refactor: trigger-lift-23.1.1 a-base trigger-tddux-refactor claude-sonnet-5-5 sibling-quiet-tddux-red (evals/results/trigger-lift-23.1.1/RESULTS.md line 113) (cross-day) | 25/25 [0.867, 1.000] | 25/25 | inside |
| base-refactor: trigger-lift-23.1.1 a-base trigger-tddux-refactor claude-sonnet-5-5 sibling-quiet-tddux-tpp (evals/results/trigger-lift-23.1.1/RESULTS.md line 114) (cross-day) | 25/25 [0.867, 1.000] | 25/25 | inside |
| base-refactor: trigger-lift-23.1.1 a-base trigger-tddux-refactor claude-opus-5-5 skill-fired (evals/results/trigger-lift-23.1.1/RESULTS.md line 118) (cross-day) | 15/15 [0.796, 1.000] | 15/15 | inside |
| base-refactor: trigger-lift-23.1.1 a-base trigger-tddux-refactor claude-opus-5-5 sibling-quiet-tddux-red (evals/results/trigger-lift-23.1.1/RESULTS.md line 116) (cross-day) | 15/15 [0.796, 1.000] | 15/15 | inside |
| base-refactor: trigger-lift-23.1.1 a-base trigger-tddux-refactor claude-opus-5-5 sibling-quiet-tddux-tpp (evals/results/trigger-lift-23.1.1/RESULTS.md line 117) (cross-day) | 15/15 [0.796, 1.000] | 15/15 | inside |
| base-red: after-23 after trigger-tddux-red claude-sonnet-5-5 skill-fired (evals/results/after-23/RESULTS.md line 58) (cross-day) (description changed 23.1) | 23/25 [0.750, 0.978] | 14/25 | outside |
| base-red: after-23 after trigger-tddux-red claude-sonnet-5-5 sibling-quiet-tddux-refactor (evals/results/after-23/RESULTS.md line 56) (cross-day) (description changed 23.1) | 25/25 [0.867, 1.000] | 25/25 | inside |
| base-red: after-23 after trigger-tddux-red claude-sonnet-5-5 sibling-quiet-tddux-tpp (evals/results/after-23/RESULTS.md line 57) (cross-day) (description changed 23.1) | 25/25 [0.867, 1.000] | 25/25 | inside |
| base-red: after-23 after trigger-tddux-red claude-opus-5-5 skill-fired (evals/results/after-23/RESULTS.md line 62) (cross-day) (description changed 23.1) (17 runs: one case rechecked at 5) | 11/17 [0.413, 0.827] | 10/15 | inside |
| base-red: after-23 after trigger-tddux-red claude-opus-5-5 sibling-quiet-tddux-refactor (evals/results/after-23/RESULTS.md line 60) (cross-day) (description changed 23.1) (17 runs: one case rechecked at 5) | 17/17 [0.816, 1.000] | 15/15 | inside |
| base-red: after-23 after trigger-tddux-red claude-opus-5-5 sibling-quiet-tddux-tpp (evals/results/after-23/RESULTS.md line 61) (cross-day) (description changed 23.1) (17 runs: one case rechecked at 5) | 17/17 [0.816, 1.000] | 15/15 | inside |
| base-tpp: after-23 after trigger-tddux-tpp claude-sonnet-5-5 skill-fired (evals/results/after-23/RESULTS.md line 50) (cross-day) (description changed 23.1) | 23/25 [0.750, 0.978] | 25/25 | outside |
| base-tpp: after-23 after trigger-tddux-tpp claude-sonnet-5-5 sibling-quiet-tddux-red (evals/results/after-23/RESULTS.md line 48) (cross-day) (description changed 23.1) | 24/25 [0.805, 0.993] | 25/25 | outside |
| base-tpp: after-23 after trigger-tddux-tpp claude-sonnet-5-5 sibling-quiet-tddux-refactor (evals/results/after-23/RESULTS.md line 49) (cross-day) (description changed 23.1) | 25/25 [0.867, 1.000] | 25/25 | inside |
| base-tpp: after-23 after trigger-tddux-tpp claude-opus-5-5 skill-fired (evals/results/after-23/RESULTS.md line 54) (cross-day) (description changed 23.1) | 14/15 [0.702, 0.988] | 15/15 | outside |
| base-tpp: after-23 after trigger-tddux-tpp claude-opus-5-5 sibling-quiet-tddux-red (evals/results/after-23/RESULTS.md line 52) (cross-day) (description changed 23.1) | 15/15 [0.796, 1.000] | 15/15 | inside |
| base-tpp: after-23 after trigger-tddux-tpp claude-opus-5-5 sibling-quiet-tddux-refactor (evals/results/after-23/RESULTS.md line 53) (cross-day) (description changed 23.1) | 15/15 [0.796, 1.000] | 15/15 | inside |

## Arm base-refactor

- Ref: acc5b6ba52becda4d7c5fdb5623d6ee93fb150b3
- claude-sonnet-5-5: 25 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 15 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $5.18
- Wall clock (summed): 647 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| trigger-tddux-refactor | with | claude-sonnet-5-5 | sibling-quiet-tddux-red | 25/25 |
| trigger-tddux-refactor | with | claude-sonnet-5-5 | sibling-quiet-tddux-tpp | 25/25 |
| trigger-tddux-refactor | with | claude-sonnet-5-5 | skill-fired | 23/25 |
| trigger-tddux-refactor | with | claude-opus-5-5 | sibling-quiet-tddux-red | 15/15 |
| trigger-tddux-refactor | with | claude-opus-5-5 | sibling-quiet-tddux-tpp | 15/15 |
| trigger-tddux-refactor | with | claude-opus-5-5 | skill-fired | 15/15 |

## Arm base-red

- Ref: acc5b6ba52becda4d7c5fdb5623d6ee93fb150b3
- claude-sonnet-5-5: 25 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 15 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $4.02
- Wall clock (summed): 585 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| trigger-tddux-red | with | claude-sonnet-5-5 | sibling-quiet-tddux-refactor | 25/25 |
| trigger-tddux-red | with | claude-sonnet-5-5 | sibling-quiet-tddux-tpp | 25/25 |
| trigger-tddux-red | with | claude-sonnet-5-5 | skill-fired | 14/25 |
| trigger-tddux-red | with | claude-opus-5-5 | sibling-quiet-tddux-refactor | 15/15 |
| trigger-tddux-red | with | claude-opus-5-5 | sibling-quiet-tddux-tpp | 15/15 |
| trigger-tddux-red | with | claude-opus-5-5 | skill-fired | 10/15 |

## Arm base-tpp

- Ref: acc5b6ba52becda4d7c5fdb5623d6ee93fb150b3
- claude-sonnet-5-5: 25 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 15 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $3.97
- Wall clock (summed): 522 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| trigger-tddux-tpp | with | claude-sonnet-5-5 | sibling-quiet-tddux-red | 25/25 |
| trigger-tddux-tpp | with | claude-sonnet-5-5 | sibling-quiet-tddux-refactor | 25/25 |
| trigger-tddux-tpp | with | claude-sonnet-5-5 | skill-fired | 25/25 |
| trigger-tddux-tpp | with | claude-opus-5-5 | sibling-quiet-tddux-red | 15/15 |
| trigger-tddux-tpp | with | claude-opus-5-5 | sibling-quiet-tddux-refactor | 15/15 |
| trigger-tddux-tpp | with | claude-opus-5-5 | skill-fired | 15/15 |

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| trigger-tddux-refactor | base-refactor | no without arm |
| trigger-tddux-red | base-red | no without arm |
| trigger-tddux-tpp | base-tpp | no without arm |
