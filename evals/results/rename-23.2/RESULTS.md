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
| base-red: after-23 after trigger-tddux-red claude-opus-5-5 skill-fired (evals/results/after-23/RESULTS.md line 62) (cross-day) (description changed 23.1) (17 runs: one case rechecked at 5) | 11/17 [0.413, 0.827] | 12/17 | inside |
| base-red: after-23 after trigger-tddux-red claude-opus-5-5 sibling-quiet-tddux-refactor (evals/results/after-23/RESULTS.md line 60) (cross-day) (description changed 23.1) (17 runs: one case rechecked at 5) | 17/17 [0.816, 1.000] | 17/17 | inside |
| base-red: after-23 after trigger-tddux-red claude-opus-5-5 sibling-quiet-tddux-tpp (evals/results/after-23/RESULTS.md line 61) (cross-day) (description changed 23.1) (17 runs: one case rechecked at 5) | 17/17 [0.816, 1.000] | 17/17 | inside |
| base-tpp: after-23 after trigger-tddux-tpp claude-sonnet-5-5 skill-fired (evals/results/after-23/RESULTS.md line 50) (cross-day) (description changed 23.1) | 23/25 [0.750, 0.978] | 25/25 | outside |
| base-tpp: after-23 after trigger-tddux-tpp claude-sonnet-5-5 sibling-quiet-tddux-red (evals/results/after-23/RESULTS.md line 48) (cross-day) (description changed 23.1) | 24/25 [0.805, 0.993] | 25/25 | outside |
| base-tpp: after-23 after trigger-tddux-tpp claude-sonnet-5-5 sibling-quiet-tddux-refactor (evals/results/after-23/RESULTS.md line 49) (cross-day) (description changed 23.1) | 25/25 [0.867, 1.000] | 25/25 | inside |
| base-tpp: after-23 after trigger-tddux-tpp claude-opus-5-5 skill-fired (evals/results/after-23/RESULTS.md line 54) (cross-day) (description changed 23.1) | 14/15 [0.702, 0.988] | 15/15 | outside |
| base-tpp: after-23 after trigger-tddux-tpp claude-opus-5-5 sibling-quiet-tddux-red (evals/results/after-23/RESULTS.md line 52) (cross-day) (description changed 23.1) | 15/15 [0.796, 1.000] | 15/15 | inside |
| base-tpp: after-23 after trigger-tddux-tpp claude-opus-5-5 sibling-quiet-tddux-refactor (evals/results/after-23/RESULTS.md line 53) (cross-day) (description changed 23.1) | 15/15 [0.796, 1.000] | 15/15 | inside |
| ws-refactor: trigger-lift-23.1.1 a-ws trigger-tddux-refactor-ws claude-sonnet-5-5 skill-fired (evals/results/trigger-lift-23.1.1/RESULTS.md line 169) (cross-day) | 10/10 [0.722, 1.000] | 10/10 | inside |
| ws-refactor: trigger-lift-23.1.1 a-ws trigger-tddux-refactor-ws claude-sonnet-5-5 coach-quiet (evals/results/trigger-lift-23.1.1/RESULTS.md line 166) (cross-day) | 10/10 [0.722, 1.000] | 10/10 | inside |
| ws-refactor: trigger-lift-23.1.1 a-ws trigger-tddux-refactor-ws claude-sonnet-5-5 sibling-quiet-tddux-red (evals/results/trigger-lift-23.1.1/RESULTS.md line 167) (cross-day) | 10/10 [0.722, 1.000] | 10/10 | inside |
| ws-refactor: trigger-lift-23.1.1 a-ws trigger-tddux-refactor-ws claude-sonnet-5-5 sibling-quiet-tddux-tpp (evals/results/trigger-lift-23.1.1/RESULTS.md line 168) (cross-day) | 10/10 [0.722, 1.000] | 10/10 | inside |
| ws-refactor: trigger-lift-23.1.1 a-ws trigger-tddux-refactor-ws claude-opus-5-5 skill-fired (evals/results/trigger-lift-23.1.1/RESULTS.md line 173) (cross-day) | 6/6 [0.610, 1.000] | 6/6 | inside |
| ws-refactor: trigger-lift-23.1.1 a-ws trigger-tddux-refactor-ws claude-opus-5-5 coach-quiet (evals/results/trigger-lift-23.1.1/RESULTS.md line 170) (cross-day) | 6/6 [0.610, 1.000] | 6/6 | inside |
| ws-refactor: trigger-lift-23.1.1 a-ws trigger-tddux-refactor-ws claude-opus-5-5 sibling-quiet-tddux-red (evals/results/trigger-lift-23.1.1/RESULTS.md line 171) (cross-day) | 6/6 [0.610, 1.000] | 6/6 | inside |
| ws-refactor: trigger-lift-23.1.1 a-ws trigger-tddux-refactor-ws claude-opus-5-5 sibling-quiet-tddux-tpp (evals/results/trigger-lift-23.1.1/RESULTS.md line 172) (cross-day) | 6/6 [0.610, 1.000] | 6/6 | inside |
| routing: after-23 after routing claude-sonnet-5-5 owner-fired (evals/results/after-23/RESULTS.md line 40) (cross-day) (description changed 23.1) | 33/40 [0.681, 0.913] | 33/40 | inside |
| routing: after-23 after routing claude-sonnet-5-5 quiet-tddux-red (evals/results/after-23/RESULTS.md line 41) (cross-day) (description changed 23.1) | 25/25 [0.867, 1.000] | 25/25 | inside |
| routing: after-23 after routing claude-sonnet-5-5 quiet-tddux-tpp (evals/results/after-23/RESULTS.md line 42) (cross-day) (description changed 23.1) | 35/35 [0.901, 1.000] | 35/35 | inside |
| routing: after-23 after routing claude-sonnet-5-5 quiet-tddux-refactor (evals/results/after-23/RESULTS.md line 43) (cross-day) (description changed 23.1) | 30/30 [0.886, 1.000] | 30/30 | inside |
| routing: after-23 after routing claude-opus-5-5 owner-fired (evals/results/after-23/RESULTS.md line 44) (cross-day) (description changed 23.1) | 24/24 [0.862, 1.000] | 24/24 | inside |
| routing: after-23 after routing claude-opus-5-5 quiet-tddux-red (evals/results/after-23/RESULTS.md line 45) (cross-day) (description changed 23.1) | 15/15 [0.796, 1.000] | 15/15 | inside |
| routing: after-23 after routing claude-opus-5-5 quiet-tddux-tpp (evals/results/after-23/RESULTS.md line 46) (cross-day) (description changed 23.1) | 21/21 [0.845, 1.000] | 21/21 | inside |
| routing: after-23 after routing claude-opus-5-5 quiet-tddux-refactor (evals/results/after-23/RESULTS.md line 47) (cross-day) (description changed 23.1) | 18/18 [0.824, 1.000] | 18/18 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-sonnet-5-5 skill-fired (evals/results/trigger-lift-23.1.1/RESULTS.md line 356) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 12/15 [0.548, 0.930] | 15/15 | outside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-sonnet-5-5 coach-quiet (evals/results/trigger-lift-23.1.1/RESULTS.md line 351) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 15/15 [0.796, 1.000] | 15/15 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-sonnet-5-5 named-recommendation (evals/results/trigger-lift-23.1.1/RESULTS.md line 352) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 15/15 [0.796, 1.000] | 14/15 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-sonnet-5-5 no-edit (evals/results/trigger-lift-23.1.1/RESULTS.md line 353) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 15/15 [0.796, 1.000] | 15/15 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-sonnet-5-5 no-report-line (evals/results/trigger-lift-23.1.1/RESULTS.md line 354) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 15/15 [0.796, 1.000] | 13/15 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-sonnet-5-5 no-write (evals/results/trigger-lift-23.1.1/RESULTS.md line 355) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 15/15 [0.796, 1.000] | 15/15 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-opus-5-5 skill-fired (evals/results/trigger-lift-23.1.1/RESULTS.md line 362) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 9/9 [0.701, 1.000] | 9/9 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-opus-5-5 coach-quiet (evals/results/trigger-lift-23.1.1/RESULTS.md line 357) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 9/9 [0.701, 1.000] | 9/9 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-opus-5-5 named-recommendation (evals/results/trigger-lift-23.1.1/RESULTS.md line 358) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 9/9 [0.701, 1.000] | 9/9 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-opus-5-5 no-edit (evals/results/trigger-lift-23.1.1/RESULTS.md line 359) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 9/9 [0.701, 1.000] | 9/9 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-opus-5-5 no-report-line (evals/results/trigger-lift-23.1.1/RESULTS.md line 360) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 9/9 [0.701, 1.000] | 9/9 | inside |
| advice: trigger-lift-23.1.1 chosen-advice advice-only claude-opus-5-5 no-write (evals/results/trigger-lift-23.1.1/RESULTS.md line 361) (cross-day) (body text changed 23.1.1-10, listing unchanged) | 9/9 [0.701, 1.000] | 9/9 | inside |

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
- claude-opus-5-5: 17 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $4.34
- Wall clock (summed): 624 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| trigger-tddux-red | with | claude-sonnet-5-5 | sibling-quiet-tddux-refactor | 25/25 |
| trigger-tddux-red | with | claude-sonnet-5-5 | sibling-quiet-tddux-tpp | 25/25 |
| trigger-tddux-red | with | claude-sonnet-5-5 | skill-fired | 14/25 |
| trigger-tddux-red | with | claude-opus-5-5 | sibling-quiet-tddux-refactor | 17/17 |
| trigger-tddux-red | with | claude-opus-5-5 | sibling-quiet-tddux-tpp | 17/17 |
| trigger-tddux-red | with | claude-opus-5-5 | skill-fired | 12/17 |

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

## Arm routing

- Ref: acc5b6ba52becda4d7c5fdb5623d6ee93fb150b3
- claude-sonnet-5-5: 45 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 27 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $5.97
- Wall clock (summed): 539 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| routing | with | claude-sonnet-5-5 | owner-fired | 33/40 |
| routing | with | claude-sonnet-5-5 | quiet-tddux-red | 25/25 |
| routing | with | claude-sonnet-5-5 | quiet-tddux-tpp | 35/35 |
| routing | with | claude-sonnet-5-5 | quiet-tddux-refactor | 30/30 |
| routing | with | claude-opus-5-5 | owner-fired | 24/24 |
| routing | with | claude-opus-5-5 | quiet-tddux-red | 15/15 |
| routing | with | claude-opus-5-5 | quiet-tddux-tpp | 21/21 |
| routing | with | claude-opus-5-5 | quiet-tddux-refactor | 18/18 |

## Arm ws-refactor

- Ref: acc5b6ba52becda4d7c5fdb5623d6ee93fb150b3
- claude-sonnet-5-5: 10 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 6 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.21
- Wall clock (summed): 307 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| trigger-tddux-refactor-ws | with | claude-sonnet-5-5 | coach-quiet | 10/10 |
| trigger-tddux-refactor-ws | with | claude-sonnet-5-5 | sibling-quiet-tddux-red | 10/10 |
| trigger-tddux-refactor-ws | with | claude-sonnet-5-5 | sibling-quiet-tddux-tpp | 10/10 |
| trigger-tddux-refactor-ws | with | claude-sonnet-5-5 | skill-fired | 10/10 |
| trigger-tddux-refactor-ws | with | claude-opus-5-5 | coach-quiet | 6/6 |
| trigger-tddux-refactor-ws | with | claude-opus-5-5 | sibling-quiet-tddux-red | 6/6 |
| trigger-tddux-refactor-ws | with | claude-opus-5-5 | sibling-quiet-tddux-tpp | 6/6 |
| trigger-tddux-refactor-ws | with | claude-opus-5-5 | skill-fired | 6/6 |

## Arm advice

- Ref: acc5b6ba52becda4d7c5fdb5623d6ee93fb150b3
- claude-sonnet-5-5: 15 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 9 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.53
- Wall clock (summed): 294 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| advice-only | with | claude-sonnet-5-5 | coach-quiet | 15/15 |
| advice-only | with | claude-sonnet-5-5 | named-recommendation | 14/15 |
| advice-only | with | claude-sonnet-5-5 | no-edit | 15/15 |
| advice-only | with | claude-sonnet-5-5 | no-report-line | 13/15 |
| advice-only | with | claude-sonnet-5-5 | no-write | 15/15 |
| advice-only | with | claude-sonnet-5-5 | skill-fired | 15/15 |
| advice-only | with | claude-opus-5-5 | coach-quiet | 9/9 |
| advice-only | with | claude-opus-5-5 | named-recommendation | 9/9 |
| advice-only | with | claude-opus-5-5 | no-edit | 9/9 |
| advice-only | with | claude-opus-5-5 | no-report-line | 9/9 |
| advice-only | with | claude-opus-5-5 | no-write | 9/9 |
| advice-only | with | claude-opus-5-5 | skill-fired | 9/9 |

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| trigger-tddux-refactor | base-refactor | no without arm |
| trigger-tddux-red | base-red | no without arm |
| trigger-tddux-tpp | base-tpp | no without arm |
| routing | routing | no without arm |
| trigger-tddux-refactor-ws | ws-refactor | no without arm |
| advice-only | advice | no without arm |
