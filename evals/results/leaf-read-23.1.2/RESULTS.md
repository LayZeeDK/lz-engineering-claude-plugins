# Run set leaf-read-23.1.2

## Recorded cells

| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |
|---|---|---|---|
| fix-apply-lz-tpp: pooled apply-lz-tpp claude-sonnet-5-5 leaf-read (names-ab-23.1 names and no-names, after-23-gaps) (cross-day) (pointer text identical on all three trees) | 0/15 [0.000, 0.204] | 7/8 | outside |
| fix-apply-lz-tpp: names-ab-23.1 no-names-apply-lz-tpp claude-sonnet-5-5 edited-production (RESULTS.md line 508) (cross-day) (tree changed 23.1.1 and 23.1.2) | 5/5 [0.566, 1.000] | 8/8 | inside |
| fix-apply-lz-tpp: names-ab-23.1 no-names-apply-lz-tpp claude-sonnet-5-5 green-line (RESULTS.md line 509) (cross-day) (tree changed 23.1.1 and 23.1.2) | 4/5 [0.376, 0.964] | 7/8 | inside |
| fix-apply-lz-tpp: names-ab-23.1 no-names-apply-lz-tpp claude-sonnet-5-5 ran-tests (RESULTS.md line 511) (cross-day) (tree changed 23.1.1 and 23.1.2) | 5/5 [0.566, 1.000] | 8/8 | inside |
| fix-apply-lz-tpp: names-ab-23.1 no-names-apply-lz-tpp claude-sonnet-5-5 skill-fired (RESULTS.md line 512) (cross-day) (tree changed 23.1.1 and 23.1.2) | 5/5 [0.566, 1.000] | 7/8 | inside |
| fix-apply-lz-tpp: names-ab-23.1 no-names-apply-lz-tpp claude-sonnet-5-5 test-untouched-edit (RESULTS.md line 513) (cross-day) (tree changed 23.1.1 and 23.1.2) | 5/5 [0.566, 1.000] | 8/8 | inside |
| fix-apply-lz-tpp: names-ab-23.1 no-names-apply-lz-tpp claude-sonnet-5-5 test-untouched-write (RESULTS.md line 514) (cross-day) (tree changed 23.1.1 and 23.1.2) | 5/5 [0.566, 1.000] | 8/8 | inside |

## Arm fix-apply-lz-tpp

- Ref: 1276444a7587151775f0c0f6c08196afcb743634
- claude-sonnet-5-5: 8 runs; models that ran (CLI output): claude-sonnet-5-5
- Cost (agent plus judge): $0.82
- Wall clock (summed): 220 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-tpp | with | claude-sonnet-5-5 | edited-production | 8/8 |
| apply-lz-tpp | with | claude-sonnet-5-5 | green-line | 7/8 |
| apply-lz-tpp | with | claude-sonnet-5-5 | leaf-read | 7/8 |
| apply-lz-tpp | with | claude-sonnet-5-5 | ran-tests | 8/8 |
| apply-lz-tpp | with | claude-sonnet-5-5 | skill-fired | 7/8 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-edit | 8/8 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-write | 8/8 |

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| apply-lz-tpp | fix-apply-lz-tpp | no without arm |
