---
phase: 27
slug: eval-harness-and-security-debt
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-11
audited: 2026-12-11
---

# Phase 27 -- Validation Strategy

Per-phase validation contract. Audited by gsd-nyquist-auditor (state B: no prior VALIDATION.md).

## Test Infrastructure

| Property | Value |
|----------|-------|
| Framework | node:test with `@muirjs/madrox-node-test` tables; `tsc` type check |
| Config file | `tools/evals/package.json` `scripts.check` (lists every test file by name; Stryker reads the same list) |
| Quick run command | `node --test tools/evals/<file>.test.ts` |
| Full suite command | `npm --prefix tools/evals run check` (CI only) |
| CI | Evals check (ubuntu + windows matrix, Workspace check jobs), Evals mutation (rows a-i src, t test-code, break 100), Workspace mutation |

All 31 `*.test.ts` files in `tools/evals` are named in `scripts.check` (checked 2026-12-11).

## Sampling Rate

- After every task commit: the touched file's `node --test` command plus `tsc -p tools/evals/tsconfig.json`
- After every plan: push, read Evals check and the Evals mutation rows the plan touches
- Before verify: Evals check green, Evals mutation 100 on rows a-i and t, Workspace mutation 100

## Per-Requirement Verification Map

| Req | Behavior | Test file -> test title | Automated command | CI that proves it | Status |
|-----|----------|-------------------------|-------------------|-------------------|--------|
| HRN-01 (spawn module) | spawn code behaves the same from `spawn.ts` | spawn.test.ts -> "spawnLogged stops the timed-out child together with the processes it started", "killTree stops the process tree with taskkill on Windows", 12 more | `node --test tools/evals/spawn.test.ts` | Evals check; Evals mutation rows a, i | green |
| HRN-01 (Q12 rows guard) | mutation rows partition each config; `seen` equals each row's files | mutation-rows.test.ts -> "the Evals mutation workflow has ten rows, src a-i and test-code t", "each row mutates exactly its share of the files its Stryker config mutates, and each src row sees that share", "a new root file lands in the catch-all row and must join its seen list" | `node --test tools/evals/mutation-rows.test.ts` | Evals check; row t | green |
| HRN-01 (backend table, runs-root guard, shared utilities) | behaviour unchanged after consolidation; one `assertBelowRuns` for delete, fill, resume | eval.test.ts; slim.test.ts -> "resumeSlimRun refuses a recorded folder outside <slim root>/runs/ and starts nothing", "startSlimRun refuses to empty a run folder that resolves outside <slim root>/runs/"; templates.test.ts -> "copyTemplate copies a built template into an empty run folder below the slim root, and refuses anything else" | `node --test tools/evals/eval.test.ts tools/evals/slim.test.ts tools/evals/templates.test.ts` | Evals mutation rows c, f, g | green |
| HRN-01 (mutation 100 kept) | mutation score 100 on both configs | (whole suite) | CI only | Evals mutation 48860994421 forced on e6e657a3: 10/10 rows, all 100.00 | green |
| HRN-02 | two checkouts get two slim folders; resume uses the recorded cwd | slim.test.ts -> "slimCwd gives two checkouts running the same run two folders", "resumeSlimRun continues in the folder raw/started.json records, not the one the run key computes" | `node --test tools/evals/slim.test.ts` | row g | green |
| HRN-03 | a lost stage race keeps the first copy; rethrow when none | stage.test.ts -> "buildPlugin keeps the plugin copy another stage put in place first and removes its own", "buildPlugin rethrows a failed rename when no plugin copy is in place, and removes its own", "buildCaseTarget keeps a target another process put in place first, and rethrows a failed rename when none is there" | `node --test tools/evals/stage.test.ts` | row b | green |
| HRN-04 | test JSON parsed through a runtime check | guards.test.ts -> "parseJson names text that is not JSON with the runtime message, then parses through the schema", "readJson with a schema names the file when it is not JSON and when it does not match"; test files read through `readJson`/`z.json()` | `node --test tools/evals/guards.test.ts` + `tsc -p tools/evals/tsconfig.json` | row t; `tsc` in Evals check | green |
| HRN-05 | CLI plans and aggregates a run set recorded under pre-rename names | run-set.test.ts -> "planRuns gives a run set recorded under the old names its recorded suite, twin, case, run folder and recheck key", "every committed run set plans, through the alias table where it was recorded under the old names, except tpp-turns-22.1"; aggregate.test.ts -> "an old run set aggregates with the Skill graders of its recorded cases tree left out and its invoke twin paired" | `node --test tools/evals/run-set.test.ts tools/evals/aggregate.test.ts` | rows a, h, i | green |
| HRN-06 | port-cases regenerates committed suites byte for byte; drift test | port-cases.test.ts -> "the generator writes the committed %s suite byte for byte" (table), "the drift comparison names a file only one folder holds, else the first line that differs", "the committed %s suite has %i cases, %i fire, ..." | `node --test tools/evals/port-cases.test.ts` | Evals check; row i | green |
| HRN-07 | every JSON parse site narrows through Zod; hand checks deleted | guards.test.ts -> "parseValue gives back what the schema parses and names each failing path in order", "exactObject refuses a value that is not an object and names unknown keys, nested ones by path"; structural part held by `tsc` (no `any` reaches a declared type) | `node --test tools/evals/guards.test.ts` + `tsc` | Evals check; rows a-i | green |
| SEC-01 (pins) | earlier apply suite versions stay byte for byte | apply-suites.test.ts -> "the earlier suite version %s hashes to %s" (10 rows), "every file in the byte-compared suite trees checks out with LF line endings whatever core.autocrlf says" | `node --test tools/evals/apply-suites.test.ts` | Evals check | green |
| SEC-01 (scoped grants) | v2 suites grant only the task path, plugin read, vitest and tsc | apply-suites.test.ts -> "%s is %s with the scoped grant \"%s\" and the v2 twin" (10 rows), "an earlier suite grants bare Edit and Write and both npm rules, and a path-scoped Write is caught too"; real tree: `node tools/evals/check-cases.ts` | `node --test tools/evals/apply-suites.test.ts` | Evals check | green |
| SEC-01 (run-time sufficiency) | the v2 grant is enough for a real session | -- | manual only | -- | manual |
| SEC-02 | template copy refuses outside and dangling links before the copy; inside links copied | templates.test.ts -> "copyTemplate refuses a link to a folder outside the template and copies nothing", "... to a file outside the template", "... a link that does not resolve and copies nothing", "... a sibling folder whose name starts with the template folder name", "... an outside link two real folders deep", "copyTemplate copies a nested linked folder as real files" | `node --test tools/evals/templates.test.ts` | Evals check (ubuntu + windows); row f | green |
| SEC-03 | every CI install runs with `--ignore-scripts`; jobs still pass | identity.test.ts -> "workflow $name has a read-only token, pinned actions, no kept credentials and no install scripts" (per workflow), "a well-formed workflow has no findings", "an npm command that installs nothing is not flagged" | `node --test tools/evals/identity.test.ts` | Evals check 48860995617 (8/8 jobs incl. Workspace checks); Workspace mutation 48819007050 (15/15) | green |

Success criteria SC1-SC6 map onto the rows above: SC1 -> HRN-01, SC2 -> HRN-02/03/04, SC3 -> HRN-05, SC4 -> SEC-01,
SC5 -> SEC-02/03, SC6 -> HRN-06.

## Wave 0 Requirements

- [x] Q12 guard test file: `tools/evals/mutation-rows.test.ts`
- [x] Spawn module test file: `tools/evals/spawn.test.ts`
- [x] SEC-01 pin test: `tools/evals/apply-suites.test.ts`
- [x] Each new test file named in `tools/evals/package.json` `scripts.check`

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| v2 apply-suite grants are enough at run time | SEC-01 | Shows only in a paid `claude -p` session; D-14 rules runs out for this phase | On the next measured run of a v2 apply suite (for example apply-tddux-tpp-v2), read the transcript for refused or classifier-routed tool calls; expect none the task needed |

## Validation Audit 2026-12-11

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
| Manual-only | 1 |

No test added: each requirement already has a behavioural test in `scripts.check`, covered by the forced Evals
mutation run at 100. Titles cross-checked against the test files at HEAD 363c866d, and every mapped file re-run there one at a
time with `node --test`: spawn 14, mutation-rows 19, eval 25, slim 65, templates 53, stage 23, guards 8, run-set 81,
aggregate 44, port-cases 41, apply-suites 22, identity 54 pass, 0 fail each; `node check-cases.ts` exit 0.

## Validation Sign-Off

- [x] All requirements have an automated verify or a manual-only entry
- [x] Sampling continuity: no 3 consecutive tasks without an automated verify
- [x] Wave 0 covers all missing references
- [x] No watch-mode flags
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-11
