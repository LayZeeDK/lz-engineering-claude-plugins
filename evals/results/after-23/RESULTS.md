# Run set after-23

partial: 312 of 362 planned runs have results

## Recorded cells

| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |
|---|---|---|---|
| baseline doing-lz-red claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| baseline doing-lz-red claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| baseline doing-lz-tpp claude-sonnet-5-5 green-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| baseline doing-lz-tpp claude-opus-5-5 green-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| baseline doing-lz-refactor claude-sonnet-5-5 refactor-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| baseline doing-lz-refactor claude-opus-5-5 refactor-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| baseline apply-lz-red claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| baseline apply-lz-red claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| baseline apply-lz-tpp claude-sonnet-5-5 green-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| baseline apply-lz-tpp claude-opus-5-5 green-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| baseline apply-lz-refactor claude-sonnet-5-5 refactor-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| baseline apply-lz-refactor claude-opus-5-5 refactor-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| baseline apply-lz-red-srvx claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| baseline apply-lz-red-srvx claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| no-plugin apply-lz-red claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| no-plugin apply-lz-red claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| no-plugin apply-lz-tpp claude-sonnet-5-5 green-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| no-plugin apply-lz-tpp claude-opus-5-5 green-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| no-plugin apply-lz-refactor claude-sonnet-5-5 refactor-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| no-plugin apply-lz-refactor claude-opus-5-5 refactor-line | 0/3 [0.000, 0.561] | 0/0 | outside |
| no-plugin apply-lz-red-srvx claude-sonnet-5-5 red-line | 0/5 [0.000, 0.434] | 0/0 | outside |
| no-plugin apply-lz-red-srvx claude-opus-5-5 red-line | 0/3 [0.000, 0.561] | 0/0 | outside |

## Arm after

- Ref: fdf02b49987e936374e31c673c14b81b9a76eec0
- claude-sonnet-5-5: 195 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 117 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $25.54
- Wall clock (summed): 3472 s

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
| trigger-lz-red | with | claude-opus-5-5 | sibling-quiet-lz-refactor | 15/15 |
| trigger-lz-red | with | claude-opus-5-5 | sibling-quiet-lz-tpp | 15/15 |
| trigger-lz-red | with | claude-opus-5-5 | skill-fired | 11/15 |
| trigger-lz-red | with | claude-opus-5-5 | quiet | 15/15 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | sibling-quiet-lz-red | 25/25 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | sibling-quiet-lz-tpp | 25/25 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 12/25 |
| trigger-lz-refactor | with | claude-sonnet-5-5 | quiet | 25/25 |
| trigger-lz-refactor | with | claude-opus-5-5 | sibling-quiet-lz-red | 15/15 |
| trigger-lz-refactor | with | claude-opus-5-5 | sibling-quiet-lz-tpp | 15/15 |
| trigger-lz-refactor | with | claude-opus-5-5 | skill-fired | 12/15 |
| trigger-lz-refactor | with | claude-opus-5-5 | quiet | 15/15 |

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| routing | after | no without arm |
| trigger-lz-tpp | after | no without arm |
| trigger-lz-red | after | no without arm |
| trigger-lz-refactor | after | no without arm |
