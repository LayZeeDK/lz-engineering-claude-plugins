---
phase: 27-eval-harness-and-security-debt
plan: 10
subsystem: testing
tags: [evals, apply-suites, permissions, least-privilege, sec-01, stryker]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-09's green CI baseline (latest code commit 1c7c7486)
provides:
  - ten `-v2` apply suite folders under evals/tddux-apply whose `allow` grants only the task's edits and the vitest and tsc runners
  - tools/evals/apply-suites.test.ts, a sha256 pin of the ten earlier apply suites and shape checks of each v2 suite against its earlier version
affects: [27-11, 27-12, 27-13]

actuals:
  tokens: 8000
  tasks: 3
  commits: 3
plan_head_before: 7ecfcd96f7d85ad41ec8c829e8540e8f85b01f45
plan_head_after: b70379a16fc3151970044d0aa9522ac088190d3d

tech-stack:
  added: []
  patterns:
    - "A suite version is a new suite folder named <suite>-v2 (twin <suite>-v2-invoke); the earlier folder stays and is pinned by a sha256 over its sorted folder-relative paths and bytes"
    - "A v2 suite.json is checked as text against JSON.stringify({ ...earlier, allow, invokeTwin? }, null, 2), so key order, formatting and every other key are pinned at once"

key-files:
  created:
    - tools/evals/apply-suites.test.ts
    - evals/tddux-apply/apply-tddux-red-v2/
    - evals/tddux-apply/apply-tddux-red-v2-invoke/
    - evals/tddux-apply/apply-tddux-red-srvx-v2/
    - evals/tddux-apply/apply-tddux-red-srvx-v2-invoke/
    - evals/tddux-apply/apply-tddux-tpp-v2/
    - evals/tddux-apply/apply-tddux-tpp-v2-invoke/
    - evals/tddux-apply/apply-tddux-tpp-prior-red-v2/
    - evals/tddux-apply/apply-tddux-refactor-v2/
    - evals/tddux-apply/apply-tddux-refactor-v2-invoke/
    - evals/tddux-apply/apply-loop-v2/
  modified:
    - tools/evals/package.json

key-decisions:
  - "The forbidden-rule check splits allow into rules at spaces outside parentheses, not at every space, so `Bash(npx vitest *)` stays one rule"
  - "suiteJson narrows through guards.ts requireRecord rather than a narrowing assert.ok, so no test-code assertion mutant can leave the value unnarrowed"
  - "No local Stryker run: the test-code config's dry run runs the whole check suite (heavy, lock needed), and row t's mutators only make assertions fail, all of which run in passing tests"

requirements-completed: [SEC-01]

coverage:
  - deliverable: "the ten earlier apply suites stay byte for byte, pinned by sha256"
    human_judgment: false
    verification:
      - kind: test
        ref: "tools/evals/apply-suites.test.ts#the earlier suite version %s hashes to %s"
        status: pass
  - deliverable: "ten v2 suites with scoped grants, differing from their earlier versions only in allow, invokeTwin and case folder prefixes"
    human_judgment: false
    verification:
      - kind: test
        ref: "tools/evals/apply-suites.test.ts#%s is %s with the scoped grant \"%s\" and the v2 twin"
        status: pass
      - kind: command
        ref: "node tools/evals/check-cases.ts (check-cases: OK - 33 suites, 196 cases, 115 grader definitions, 115 fixtures)"
        status: pass
  - deliverable: "every workflow on b70379a1 green, Evals mutation rows at 100"
    human_judgment: false
    verification:
      - kind: command
        ref: "gh run view 48767252875 -R tddux/tddux (Evals mutation, success, 10/10 jobs)"
        status: pass
  - deliverable: "the narrower grants still let a real session do its task"
    human_judgment: true
    rationale: "No eval run was made (D-14); a session that runs `npm test` or a bare `npx vitest` is untested against the v2 lists until the next measured run"

duration: 87min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 10: scoped session grants for the apply suites (SEC-01) Summary

**Each of the ten apply suites now has a `-v2` version beside it whose `allow` grants only the task's edit path plus
`Read({plugin}/**) Bash(npx vitest *) Bash(npx tsc *)`: no bare Edit or Write and no npm rule, so a session is no
longer pre-approved to edit package.json and run what it says. The earlier ten are pinned byte for byte by sha256.
One CI round, all green.**

## Performance

- **Duration:** about 87 min (10:40Z to 12:07Z; 11:40 to 13:07 local), most of it the CI round and a usage-limit pause
- **Tasks:** 3
- **Files:** 1 test created, package.json modified, 10 suite folders (80 data files) created

## Accomplishments

- The v2 grants (each followed by `Read({plugin}/**) Bash(npx vitest *) Bash(npx tsc *)`):

  | Suite(s) | Edit rules |
  |----------|-----------|
  | apply-tddux-red-v2, -v2-invoke | `Edit(test/vitest/**)` |
  | apply-tddux-red-srvx-v2, -v2-invoke | `Edit(test/**)` |
  | apply-tddux-tpp-v2, -v2-invoke, apply-tddux-tpp-prior-red-v2 | `Edit(app/gilded-rose.ts)` |
  | apply-tddux-refactor-v2, -v2-invoke | `Edit(app/**)` |
  | apply-loop-v2 | `Edit(app/**) Edit(test/**)` |

  The case prompts confirmed every row; no widening was needed. The earlier `Bash(cd:*)` and `Bash(grep:*)` rules
  are dropped too, as the plan's grant list leaves them out.
- Natural suites with a twin point `invokeTwin` at the v2 twin; tpp-prior-red-v2 and loop-v2 have none. Case folders
  carry the new suite prefix (`apply-tddux-red-v2-r1`, `apply-loop-v2-conjured`, ...); prompts and graders are byte
  copies.
- `apply-suites.test.ts` (registered in `scripts.check` after `check-cases.test.ts`): ten pin legs, one leg for the
  forbidden-rule check (the earlier allow yields bare Edit, Write and both npm rules; `Write(app/**)` is caught,
  `Edit(app/**)` is not), and ten v2 legs (suite.json text equals the earlier object with `allow` and `invokeTwin`
  replaced, no forbidden rule, case files equal to the earlier ones once renamed back).
- D-15: Claude Code applies `Edit(...)` rules to every built-in file-editing tool and a path-scoped `Write(...)` never
  matches, so the path-scoped grant is `Edit(...)` alone.

## Pinned hashes (sha256 over sorted folder-relative paths and bytes)

| Earlier suite | sha256 |
|---------------|--------|
| apply-loop | 3cef578c8d1d638f3df904dda410f6509b5289e8a27c0441e0c176aa55ce7f82 |
| apply-tddux-red | fcd6f57e968d033d273ac633594b3df2b3d34848412fa28362fa43088534a6aa |
| apply-tddux-red-invoke | aeb60a96d3f1119e8347ba075e622167c47a02cc201a40014dc790f91657a08a |
| apply-tddux-red-srvx | 2fc4aa064dea75afe26f63a70088b742fa10c39ab18a41824d0d111cc15806a2 |
| apply-tddux-red-srvx-invoke | f6aba3f122154567d6fced291a40724c7b83b5b2dbbdbf1dce0e7c62b103dd03 |
| apply-tddux-refactor | a1cf0bb6f5a0eea4acafdfd928533e992af24a18ef7819fdae7ba860c10771ae |
| apply-tddux-refactor-invoke | b39e966e5c3f5de988f0e149a73ac6924e83a49682c95e8fe158e2488d593a75 |
| apply-tddux-tpp | 18983f68e2c928c026c94a8be55614df4add7ad5577d370d72dbf4e44d44728c |
| apply-tddux-tpp-invoke | 05ea64d69c068d5537f46e8e19da3991b0f28d6bc4289f5dcdd68b54b32a4810 |
| apply-tddux-tpp-prior-red | 2d15c3246acfa34d768195245a27b15fca475d6842d42402cf3f1d0fc03fabbf |

## Red runs

Task 1, before the folders existed (`node --test --test-reporter=tap tools/evals/apply-suites.test.ts`): legs 1-11
ok (the ten pins and the forbidden-rule leg), legs 12-13 not ok with `ENOENT ... apply-tddux-red-v2/suite.json` and
`... apply-tddux-red-v2-invoke/suite.json`; tests 13, pass 11, fail 2.

Task 2, with the eight new pairs in the table: legs 14-21 not ok (missing folders); tests 21, pass 13, fail 8.

## No eval run, and the residual

- No eval run was made and no test starts a session; no `claude` or `claude -p` was run. The next measured run
  selects the v2 suites by name (D-14).
- Auto-mode residual: run-slim runs sessions in `--permission-mode auto`, so a call outside the allow list goes to
  the classifier instead of failing. The narrower list removes pre-approval for the edit-a-script-then-run-it path;
  it is not a deny (T-27-33, accepted).
- A session that runs `npm test` or a bare `npx vitest` (no argument, so no `npx vitest *` match) would be denied in a
  `-p` run, and that stays unverified until the next measured run of the v2 suites.

## Task Commits

1. **Task 1: pin test and the red pair** - `ebe454a2` (feat)
2. **Task 2: the remaining eight v2 suites** - `33669c6e` (feat)
3. **Task 3: suiteJson through requireRecord before the push** - `b70379a1` (test)

## CI (commit b70379a1)

| Run | Workflow | Conclusion |
|-----|----------|------------|
| 48767252875 | Evals mutation | success, 10/10 jobs |
| 48767252866 | Workspace mutation | success, 15/15 jobs |
| 48767252900 | Evals check | success, 8/8 jobs |
| 48767261616 | Evals check | success, 8/8 jobs |
| 48767252897 | Names check | success |
| 48767261498 | Names check | success |

Evals mutation, each with break 100 (killed / timeout / errors): src a 100.00 (303/14/277), b 100.00 (245/0/29),
c 100.00 (403/12/179), d 100.00 (228/2/154), e 100.00 (342/0/171), f 100.00 (552/0/178), g 100.00 (490/15/323),
h 100.00 (703/0/328), i 100.00 (2312/10/664); test-code t 100.00 (1294 killed, 0 survived, 59 errors, unchanged from
1c7c7486; apply-suites.test.ts 6 killed, 0 errors).

Workspace mutation: all 15 rows success (tddux-red-workspace src shared, routing, builders, grading, rest,
references, evasions, gate, test-code all; tddux-refactor-workspace src links, shared, catalog, rest, e2e, test-code
all).

## Disable comments

None.

## Local Stryker and lock slots

None. No local Stryker run, so no lock was taken: the test-code config's dry run runs every test file in
`scripts.check`, which makes it heavy, and the CI round was the mutation check.

## Deviations from Plan

**1. [Rule 1 - Bug] Rules are split at spaces outside parentheses**
- **Found during:** Task 1
- **Issue:** the plan's "split `allow` on spaces" cuts `Bash(npm test:*)` into `Bash(npm` and `test:*)`, and
  `Bash(npx vitest *)` into three tokens, so the check would not see rules as Claude Code parses them.
- **Fix:** `allow.match(/[^\s(]+(?:\([^)]*\))?/g)`; the forbidden set (bare `Edit`, bare `Write`, `Write(`, a
  `Bash(npm` prefix built from parts) is unchanged.
- **Files modified:** tools/evals/apply-suites.test.ts
- **Commit:** ebe454a2

**2. [Rule 2 - Type safety] suiteJson uses requireRecord**
- **Found during:** Task 3, before the first push
- **Issue:** a narrowing `assert.ok(isRecord(value))` is an assertion row t mutates; with the assertion forced to
  fail, the returned value is no longer proven a record.
- **Fix:** `requireRecord(readJson(...), '<suite>/suite.json')` from guards.ts, which throws on a non-object.
- **Files modified:** tools/evals/apply-suites.test.ts
- **Commit:** b70379a1

**Total deviations:** 2 (1 bug fix in the planned check, 1 type-safety change). **Impact:** none on scope; the ten
earlier folders and plugins/ are untouched.

## Verification

- `node --test tools/evals/apply-suites.test.ts tools/evals/check-cases.test.ts`: 79 tests, 0 fail.
- `node tools/evals/check-cases.ts`: `check-cases: OK - 25 suites, 188 cases, ...` after Task 1;
  `check-cases: OK - 33 suites, 196 cases, 115 grader definitions, 115 fixtures` after Task 2 (23 at the base plus ten).
- grade.test.ts, check-names.test.ts, cases.test.ts: 0 fail; check-names.ts, check-skills.ts, check-citations.ts,
  check-provenance.ts: OK.
- `node tools/evals/node_modules/typescript/bin/tsc -p tools/evals/tsconfig.json`: exit 0.
- `git status --porcelain` on the ten earlier folders: empty.
- Acceptance: `rg -c 'Edit\(test/vitest/\*\*\)' evals/tddux-apply/apply-tddux-red-v2/suite.json` prints 1;
  `rg -c 'apply-suites\.test\.ts' tools/evals/package.json` prints 1; `ls -d evals/tddux-apply/*-v2
  evals/tddux-apply/*-v2-invoke | wc -l` prints 10; `rg -l 'Bash\(npm' evals/tddux-apply/*-v2*/suite.json` prints
  nothing and exits 1.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-11.

## Self-Check: PASSED

- tools/evals/apply-suites.test.ts and the ten v2 suite.json files: FOUND
- ebe454a2, 33669c6e, b70379a1: FOUND in HEAD history
- Every workflow run on b70379a1 concluded success
