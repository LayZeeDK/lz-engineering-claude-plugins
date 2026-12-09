# Findings: rename-23.2-isolate

## Question

Plan 12's trigger check found tddux-red firing on Sonnet 5.5 in 14 of 25 runs of
trigger-tddux-red cases 01-05, against 23 of 25 recorded in after-23. The misses fired
tddux-coach on the how-to cases 01, 02 and 04. Two changes sit between those records: the
23.1 tddux-coach description change and the 23.2 rename. This run set reruns the same cases at
9bc8334a, a commit before the rename and after the 23.1 coach change, to tell them apart.

## Result

25 Sonnet 5.5 runs at 9bc8334a, all finished, crosscheck 75 agree and 0 disagree. Cost: $1.77.
Spend across both run sets: $24.20 + $1.77 = $25.97 of the 35 USD cap.

RESULTS.md reports skill-fired 0/25. That number is wrong for this run set: at 9bc8334a the
skill is still named `lz-tdd:lz-red`, and the skill-fired grader matches the post-rename name
`tddux-red`. This is the known gap that the eval CLI cannot grade pre-rename run sets
(deferred to 0.0.4). The sibling-quiet graders pass 25/25 for the same reason and say nothing
here.

Counted by hand from the `"skill":` entries in each run's `raw/trace-with.jsonl`:

| Case | lz-red fired | lz-tdd-coach fired | No skill |
|---|---|---|---|
| 01 | 2/5 | 1/5 | 2/5 |
| 02 | 1/5 | 4/5 | 0/5 |
| 03 | 4/5 | 1/5 | 0/5 |
| 04 | 4/5 | 1/5 | 0/5 |
| 05 | 5/5 | 0/5 | 0/5 |
| All | 16/25 | 7/25 | 2/25 |

## Verdict

Before the rename, red fired in 16 of 25 runs. That falls inside the 95% Wilson interval of the
post-rename 14/25 record [0.371, 0.733] and outside the interval of the after-23 23/25 record
[0.750, 0.978]. The misses look the same as after the rename: the coach takes the how-to
cases, most of all case 02.

Reading: the drop came with the 23.1 tddux-coach description change, not with the rename. The
rename did not change how often red fires on Sonnet. What this means for the 0.0.3 release is
Lars's call.
