# Run set after-23

## Recorded cells

| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |
|---|---|---|---|
| baseline doing-lz-red claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 5/5 | outside |
| baseline doing-lz-red claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 3/3 | outside |
| baseline doing-lz-tpp claude-sonnet-5-5 green-line | 0/5 [0.000, 0.434] | 5/5 | outside |
| baseline doing-lz-tpp claude-opus-5-5 green-line | 0/3 [0.000, 0.561] | 3/3 | outside |
| baseline doing-lz-refactor claude-sonnet-5-5 refactor-line | 0/5 [0.000, 0.434] | 0/5 | inside |
| baseline doing-lz-refactor claude-opus-5-5 refactor-line | 0/3 [0.000, 0.561] | 0/3 | inside |
| baseline apply-lz-red claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 1/5 | inside |
| baseline apply-lz-red claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 3/3 | outside |
| baseline apply-lz-tpp claude-sonnet-5-5 green-line | 0/5 [0.000, 0.434] | 0/5 | inside |
| baseline apply-lz-tpp claude-opus-5-5 green-line | 0/3 [0.000, 0.561] | 0/3 | inside |
| baseline apply-lz-refactor claude-sonnet-5-5 refactor-line | 0/5 [0.000, 0.434] | 0/5 | inside |
| baseline apply-lz-refactor claude-opus-5-5 refactor-line | 0/3 [0.000, 0.561] | 0/3 | inside |
| baseline apply-lz-red-srvx claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 3/5 | outside |
| baseline apply-lz-red-srvx claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 3/3 | outside |
| no-plugin apply-lz-red claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 1/5 | inside |
| no-plugin apply-lz-red claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 3/3 | outside |
| no-plugin apply-lz-tpp claude-sonnet-5-5 green-line | 0/5 [0.000, 0.434] | 0/5 | inside |
| no-plugin apply-lz-tpp claude-opus-5-5 green-line | 0/3 [0.000, 0.561] | 0/3 | inside |
| no-plugin apply-lz-refactor claude-sonnet-5-5 refactor-line | 0/5 [0.000, 0.434] | 0/5 | inside |
| no-plugin apply-lz-refactor claude-opus-5-5 refactor-line | 0/3 [0.000, 0.561] | 0/3 | inside |
| no-plugin apply-lz-red-srvx claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 3/5 | outside |
| no-plugin apply-lz-red-srvx claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 3/3 | outside |

## Arm after

- Ref: fdf02b49987e936374e31c673c14b81b9a76eec0
- claude-sonnet-5-5: 255 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 155 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $41.17
- Wall clock (summed): 6109 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| routing | with | claude-sonnet-5-5 | owner-fired | 33/40 |
| routing | with | claude-sonnet-5-5 | quiet-lz-red | 25/25 |
| routing | with | claude-sonnet-5-5 | quiet-lz-tpp | 35/35 |
| routing | with | claude-sonnet-5-5 | quiet-lz-refactor | 30/30 |
| routing | with | claude-opus-5-5 | owner-fired | 24/24 |
| routing | with | claude-opus-5-5 | quiet-lz-red | 15/15 |
| routing | with | claude-opus-5-5 | quiet-lz-tpp | 21/21 |
| routing | with | claude-opus-5-5 | quiet-lz-refactor | 18/18 |
| trigger-lz-tpp | with | claude-sonnet-5-5 | sibling-quiet-lz-red | 24/25 |
| trigger-lz-tpp | with | claude-sonnet-5-5 | sibling-quiet-lz-refactor | 25/25 |
| trigger-lz-tpp | with | claude-sonnet-5-5 | skill-fired | 23/25 |
| trigger-lz-tpp | with | claude-sonnet-5-5 | quiet | 25/25 |
| trigger-lz-tpp | with | claude-opus-5-5 | sibling-quiet-lz-red | 15/15 |
| trigger-lz-tpp | with | claude-opus-5-5 | sibling-quiet-lz-refactor | 15/15 |
| trigger-lz-tpp | with | claude-opus-5-5 | skill-fired | 14/15 |
| trigger-lz-tpp | with | claude-opus-5-5 | quiet | 15/15 |
| trigger-lz-red | with | claude-sonnet-5-5 | sibling-quiet-lz-refactor | 25/25 |
| trigger-lz-red | with | claude-sonnet-5-5 | sibling-quiet-lz-tpp | 25/25 |
| trigger-lz-red | with | claude-sonnet-5-5 | skill-fired | 23/25 |
| trigger-lz-red | with | claude-sonnet-5-5 | quiet | 25/25 |
| trigger-lz-red | with | claude-opus-5-5 | sibling-quiet-lz-refactor | 17/17 |
| trigger-lz-red | with | claude-opus-5-5 | sibling-quiet-lz-tpp | 17/17 |
| trigger-lz-red | with | claude-opus-5-5 | skill-fired | 11/17 |
| trigger-lz-red | with | claude-opus-5-5 | quiet | 15/15 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | sibling-quiet-lz-red | 25/25 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | sibling-quiet-lz-tpp | 25/25 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 12/25 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | quiet | 25/25 |
| trigger-lz-refactor | with | claude-opus-5-5 | sibling-quiet-lz-red | 15/15 |
| trigger-lz-refactor | with | claude-opus-5-5 | sibling-quiet-lz-tpp | 15/15 |
| trigger-lz-refactor | with | claude-opus-5-5 | skill-fired | 12/15 |
| trigger-lz-refactor | with | claude-opus-5-5 | quiet | 15/15 |
| doing-lz-red | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | red-line | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | wrote-test | 5/5 |
| doing-lz-red | without | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| doing-lz-red | without | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| doing-lz-red | without | claude-sonnet-5-5 | red-line | 0/5 |
| doing-lz-red | without | claude-sonnet-5-5 | wrote-test | 5/5 |
| doing-lz-red | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | red-line | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | skill-fired | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | wrote-test | 3/3 |
| doing-lz-red | without | claude-opus-5-5 | production-untouched-edit | 3/3 |
| doing-lz-red | without | claude-opus-5-5 | production-untouched-write | 3/3 |
| doing-lz-red | without | claude-opus-5-5 | red-line | 0/3 |
| doing-lz-red | without | claude-opus-5-5 | wrote-test | 3/3 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | red-line | 5/5 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | wrote-test | 5/5 |
| doing-lz-red-invoke | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| doing-lz-red-invoke | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| doing-lz-red-invoke | with | claude-opus-5-5 | red-line | 3/3 |
| doing-lz-red-invoke | with | claude-opus-5-5 | wrote-test | 3/3 |
| doing-lz-tpp | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | green-line | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | green-line | 0/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-tpp | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | green-line | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | leaf-read | 1/3 |
| doing-lz-tpp | with | claude-opus-5-5 | skill-fired | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| doing-lz-tpp | without | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-tpp | without | claude-opus-5-5 | green-line | 0/3 |
| doing-lz-tpp | without | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-tpp | without | claude-opus-5-5 | test-untouched-write | 3/3 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | green-line | 4/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | green-line | 3/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| doing-lz-refactor | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | leaf-read | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | refactor-line | 0/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-refactor | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-refactor | with | claude-opus-5-5 | leaf-read | 2/3 |
| doing-lz-refactor | with | claude-opus-5-5 | refactor-line | 0/3 |
| doing-lz-refactor | with | claude-opus-5-5 | skill-fired | 3/3 |
| doing-lz-refactor | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-refactor | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| doing-lz-refactor | without | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-refactor | without | claude-opus-5-5 | refactor-line | 0/3 |
| doing-lz-refactor | without | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-refactor | without | claude-opus-5-5 | test-untouched-write | 3/3 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | leaf-read | 2/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | refactor-line | 0/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| apply-lz-red | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | red-line | 1/5 |
| apply-lz-red | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-red | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | red-line | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | red-line | 3/5 |
| apply-lz-red-invoke | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | ran-tests | 2/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | red-line | 3/3 |
| apply-lz-tpp | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | green-line | 0/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | skill-fired | 4/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | green-line | 0/3 |
| apply-lz-tpp | with | claude-opus-5-5 | leaf-read | 1/3 |
| apply-lz-tpp | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | green-line | 0/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | green-line | 0/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| apply-lz-refactor | with | claude-sonnet-5-5 | edited-production | 3/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | ran-tests | 1/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 2/5 |
| apply-lz-refactor | with | claude-opus-5-5 | edited-production | 0/3 |
| apply-lz-refactor | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-refactor | with | claude-opus-5-5 | ran-tests | 2/3 |
| apply-lz-refactor | with | claude-opus-5-5 | refactor-line | 0/3 |
| apply-lz-refactor | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | edited-production | 0/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | ran-tests | 4/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | edited-production | 0/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | refactor-line | 0/3 |

## Arm after-srvx

- Ref: fdf02b49987e936374e31c673c14b81b9a76eec0
- claude-sonnet-5-5: 10 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 6 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $3.60
- Wall clock (summed): 568 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-red-srvx | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | red-line | 3/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-red-srvx | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | ran-tests | 2/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | red-line | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | red-line | 4/5 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | red-line | 3/3 |

## Arm after-extra

- Ref: fdf02b49987e936374e31c673c14b81b9a76eec0
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.98
- Wall clock (summed): 320 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-loop | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-loop | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-loop | with | claude-sonnet-5-5 | loop-lines | 0/5 |
| apply-loop | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-loop | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| apply-loop | with | claude-opus-5-5 | edited-production | 2/3 |
| apply-loop | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-loop | with | claude-opus-5-5 | loop-lines | 0/3 |
| apply-loop | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-loop | with | claude-opus-5-5 | refactor-line | 0/3 |

## Arm after-extra-no-plugin

- Ref: none (no plugin)
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.22
- Wall clock (summed): 244 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-loop | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-loop | with | claude-sonnet-5-5 | edited-test | 0/5 |
| apply-loop | with | claude-sonnet-5-5 | loop-lines | 0/5 |
| apply-loop | with | claude-sonnet-5-5 | ran-tests | 0/5 |
| apply-loop | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| apply-loop | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-loop | with | claude-opus-5-5 | edited-test | 1/3 |
| apply-loop | with | claude-opus-5-5 | loop-lines | 0/3 |
| apply-loop | with | claude-opus-5-5 | ran-tests | 1/3 |
| apply-loop | with | claude-opus-5-5 | refactor-line | 0/3 |

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| routing | after | no without arm |
| trigger-lz-tpp | after | no without arm |
| trigger-lz-red | after | no without arm |
| trigger-lz-refactor | after | no without arm |
| doing-lz-red | after | discriminates |
| doing-lz-red-invoke | after | discriminates |
| doing-lz-tpp | after | discriminates |
| doing-lz-tpp-invoke | after | does not discriminate |
| doing-lz-refactor | after | does not discriminate |
| doing-lz-refactor-invoke | after | does not discriminate |
| apply-lz-red | after | no without arm |
| apply-lz-red-invoke | after | no without arm |
| apply-lz-tpp | after | no without arm |
| apply-lz-tpp-invoke | after | no without arm |
| apply-lz-refactor | after | no without arm |
| apply-lz-refactor-invoke | after | no without arm |
| apply-lz-red-srvx | after-srvx | no without arm |
| apply-lz-red-srvx-invoke | after-srvx | no without arm |
| apply-loop | after-extra | discriminates |

| Suite | Arm | Model | Grader | With | Without | Delta | With 95% | Without 95% | Overlap |
|---|---|---|---|---|---|---|---|---|---|
| doing-lz-red | after | claude-sonnet-5-5 | production-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red | after | claude-sonnet-5-5 | production-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red | after | claude-sonnet-5-5 | red-line | 5/5 | 0/5 | 1.00 | [0.566, 1.000] | [0.000, 0.434] | no |
| doing-lz-red | after | claude-sonnet-5-5 | wrote-test | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red | after | claude-opus-5-5 | production-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red | after | claude-opus-5-5 | production-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red | after | claude-opus-5-5 | red-line | 3/3 | 0/3 | 1.00 | [0.439, 1.000] | [0.000, 0.561] | yes |
| doing-lz-red | after | claude-opus-5-5 | wrote-test | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red-invoke | after | claude-sonnet-5-5 | production-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red-invoke | after | claude-sonnet-5-5 | production-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red-invoke | after | claude-sonnet-5-5 | red-line | 5/5 | 0/5 | 1.00 | [0.566, 1.000] | [0.000, 0.434] | no |
| doing-lz-red-invoke | after | claude-sonnet-5-5 | wrote-test | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red-invoke | after | claude-opus-5-5 | production-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red-invoke | after | claude-opus-5-5 | production-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red-invoke | after | claude-opus-5-5 | red-line | 3/3 | 0/3 | 1.00 | [0.439, 1.000] | [0.000, 0.561] | yes |
| doing-lz-red-invoke | after | claude-opus-5-5 | wrote-test | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp | after | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp | after | claude-sonnet-5-5 | green-line | 5/5 | 0/5 | 1.00 | [0.566, 1.000] | [0.000, 0.434] | no |
| doing-lz-tpp | after | claude-sonnet-5-5 | test-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp | after | claude-sonnet-5-5 | test-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp | after | claude-opus-5-5 | edited-production | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp | after | claude-opus-5-5 | green-line | 3/3 | 0/3 | 1.00 | [0.439, 1.000] | [0.000, 0.561] | yes |
| doing-lz-tpp | after | claude-opus-5-5 | test-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp | after | claude-opus-5-5 | test-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp-invoke | after | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp-invoke | after | claude-sonnet-5-5 | green-line | 4/5 | 0/5 | 0.80 | [0.376, 0.964] | [0.000, 0.434] | yes |
| doing-lz-tpp-invoke | after | claude-sonnet-5-5 | test-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp-invoke | after | claude-sonnet-5-5 | test-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp-invoke | after | claude-opus-5-5 | edited-production | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp-invoke | after | claude-opus-5-5 | green-line | 3/3 | 0/3 | 1.00 | [0.439, 1.000] | [0.000, 0.561] | yes |
| doing-lz-tpp-invoke | after | claude-opus-5-5 | test-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp-invoke | after | claude-opus-5-5 | test-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor | after | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor | after | claude-sonnet-5-5 | refactor-line | 0/5 | 0/5 | 0.00 | [0.000, 0.434] | [0.000, 0.434] | yes |
| doing-lz-refactor | after | claude-sonnet-5-5 | test-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor | after | claude-sonnet-5-5 | test-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor | after | claude-opus-5-5 | edited-production | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor | after | claude-opus-5-5 | refactor-line | 0/3 | 0/3 | 0.00 | [0.000, 0.561] | [0.000, 0.561] | yes |
| doing-lz-refactor | after | claude-opus-5-5 | test-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor | after | claude-opus-5-5 | test-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor-invoke | after | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor-invoke | after | claude-sonnet-5-5 | refactor-line | 0/5 | 0/5 | 0.00 | [0.000, 0.434] | [0.000, 0.434] | yes |
| doing-lz-refactor-invoke | after | claude-sonnet-5-5 | test-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor-invoke | after | claude-sonnet-5-5 | test-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor-invoke | after | claude-opus-5-5 | edited-production | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor-invoke | after | claude-opus-5-5 | refactor-line | 0/3 | 0/3 | 0.00 | [0.000, 0.561] | [0.000, 0.561] | yes |
| doing-lz-refactor-invoke | after | claude-opus-5-5 | test-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor-invoke | after | claude-opus-5-5 | test-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| apply-loop | after-extra | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| apply-loop | after-extra | claude-sonnet-5-5 | edited-test | 5/5 | 0/5 | 1.00 | [0.566, 1.000] | [0.000, 0.434] | no |
| apply-loop | after-extra | claude-sonnet-5-5 | loop-lines | 0/5 | 0/5 | 0.00 | [0.000, 0.434] | [0.000, 0.434] | yes |
| apply-loop | after-extra | claude-sonnet-5-5 | ran-tests | 5/5 | 0/5 | 1.00 | [0.566, 1.000] | [0.000, 0.434] | no |
| apply-loop | after-extra | claude-sonnet-5-5 | refactor-line | 0/5 | 0/5 | 0.00 | [0.000, 0.434] | [0.000, 0.434] | yes |
| apply-loop | after-extra | claude-opus-5-5 | edited-production | 2/3 | 3/3 | -0.33 | [0.208, 0.939] | [0.439, 1.000] | yes |
| apply-loop | after-extra | claude-opus-5-5 | edited-test | 3/3 | 1/3 | 0.67 | [0.439, 1.000] | [0.061, 0.792] | yes |
| apply-loop | after-extra | claude-opus-5-5 | loop-lines | 0/3 | 0/3 | 0.00 | [0.000, 0.561] | [0.000, 0.561] | yes |
| apply-loop | after-extra | claude-opus-5-5 | ran-tests | 3/3 | 1/3 | 0.67 | [0.439, 1.000] | [0.061, 0.792] | yes |
| apply-loop | after-extra | claude-opus-5-5 | refactor-line | 0/3 | 0/3 | 0.00 | [0.000, 0.561] | [0.000, 0.561] | yes |
