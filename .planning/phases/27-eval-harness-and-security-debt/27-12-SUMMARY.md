---
phase: 27-eval-harness-and-security-debt
plan: 12
subsystem: ci
tags: [ci, npm, install-scripts, sec-03, identity-test]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-11's green CI baseline (latest code commit f2c72bfe)
provides:
  - --ignore-scripts on all four npm ci lines in the CI workflows
  - a workflowFindings rule in tools/evals/identity.test.ts that flags any npm ci line without the flag, with a fixture leg
affects: [27-13]

actuals:
  tokens: 2000
  tasks: 2
  commits: 1
plan_head_before: 6775aa58e5c57eaccd70a01f7b1fc72aa0069101
plan_head_after: c6f67ea9f2ac45a1fc4661d62e8ddb52923d2d42

tech-stack:
  added: []
  patterns:
    - "A workflow line rule matches the command as a plain substring (no word bound), so variants that also run install scripts are caught"
    - "A fixture leg that adds no row to a typed table avoids an ObjectLiteral compile-error mutant in the test-code row"

key-files:
  created: []
  modified:
    - tools/evals/identity.test.ts
    - .github/workflows/evals-check.yml
    - .github/workflows/evals-mutation.yml
    - .github/workflows/workspace-mutation.yml

key-decisions:
  - "No rebuild step needed: every install-dependent job passed with install scripts skipped, nx included"
  - "The rule matches `npm ci` as a substring, not word-bounded (see Deviations)"
  - "The fixture is a separate test, not a row in the broken-fixture table (see Deviations)"

requirements-completed: [SEC-03]

coverage:
  - deliverable: "every npm ci in CI runs with --ignore-scripts"
    human_judgment: false
    verification:
      - kind: test
        ref: "tools/evals/identity.test.ts#workflow $name has a read-only token, pinned actions, no kept credentials and no install scripts"
        status: pass
  - deliverable: "dropping the flag fails the identity test"
    human_judgment: false
    verification:
      - kind: test
        ref: "tools/evals/identity.test.ts#a workflow whose npm ci runs install scripts is flagged with the install line"
        status: pass
  - deliverable: "every install-dependent job still passes; Evals mutation 100 on both configs"
    human_judgment: false
    verification:
      - kind: command
        ref: "gh run view 48795881269 / 48795881286 / 48795881187 -R tddux/tddux (all success)"
        status: pass

duration: 41min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 12: install scripts skipped in CI (SEC-03) Summary

**All four `npm ci` lines in the CI workflows now run with `--ignore-scripts`, and `identity.test.ts` flags any
workflow line that runs `npm ci` without the flag, naming the line. One CI round, every run green, no package
needed a rebuild.**

## Performance

- **Duration:** about 41 min (13:47Z to 14:28Z; 14:47 to 15:28 local)
- **Tasks:** 2
- **Files:** 4 modified

## Accomplishments

- `workflowFindings` (identity.test.ts) now iterates with `forEach` (it was a `for...of`, changed in the same
  commit) and pushes `npm ci runs install scripts: <trimmed line>` for a line that contains `npm ci` and lacks
  `--ignore-scripts`.
- `goodWorkflow` has an install step `- run: npm ci --ignore-scripts --prefix tools/evals`; the new leg removes the
  flag and asserts the exact finding list `['npm ci runs install scripts: - run: npm ci --prefix tools/evals']`.
- The per-workflow leg's title now reads `... no kept credentials and no install scripts`.
- `--ignore-scripts` added right after `npm ci` at evals-check.yml:67 (check job) and :91 (workspaces job),
  evals-mutation.yml:104, workspace-mutation.yml:105. Nothing else in those steps changed.

## Red and green runs

Red (`node --test --test-reporter=tap tools/evals/identity.test.ts`, test changes in place, workflows untouched):
tests 44, pass 41, fail 3.

| Leg | Red | Green |
|-----|-----|-------|
| workflow evals-check.yml ... | not ok: `npm ci --prefix tools/evals` and `npm ci --prefix ".claude/skills/$WORKSPACE"` | ok |
| workflow evals-mutation.yml ... | not ok: `npm ci --prefix tools/evals` | ok |
| workflow workspace-mutation.yml ... | not ok: `npm ci --prefix ".claude/skills/$WORKSPACE"` | ok |
| workflow names-check.yml ... | ok (no install) | ok |
| a well-formed workflow has no findings | ok | ok |
| a workflow whose npm ci runs install scripts is flagged with the install line | ok | ok |

Green: tests 44, pass 44, fail 0; `tsc -p tools/evals/tsconfig.json` exit 0.

Acceptance: `rg -o 'npm ci .*--ignore-scripts' .github/workflows | rg -c .` prints 4; `rg -o 'npm ci' .github/workflows
| rg -c .` prints 4; `rg -c 'install scripts' tools/evals/identity.test.ts` prints 5.

## Task Commits

1. **Task 1: install-script rule end to end** - `c6f67ea9` (ci)
2. **Task 2: push and close the CI round** - no commit; no rebuild and no survivor

## CI (commit c6f67ea9)

| Run | Workflow | Conclusion |
|-----|----------|------------|
| 48795881269 | Evals mutation | success, 10/10 jobs |
| 48795881286 | Evals check (push) | success, 8/8 jobs |
| 48795890674 | Evals check (pull_request) | success, 8/8 jobs |
| 48795881187 | Workspace mutation | success, 15/15 jobs |
| 48795881173 | Names check (push) | success |
| 48795890599 | Names check (pull_request) | success |

Evals check, both runs: six check cells (ubuntu and windows on Node.js 22, 24, 26) success;
`Workspace check (tddux-red-workspace)` success; `Workspace check (tddux-refactor-workspace)` success.

Workspace mutation, every row success: tddux-red-workspace src evasions, builders, rest, shared, routing, grading,
references, gate, test-code all; tddux-refactor-workspace src e2e, catalog, shared, rest, links, test-code all.

Evals mutation, each with break 100 (killed / timeout / errors): src a 100.00 (306/11/277), b 100.00 (245/0/29),
c 100.00 (412/3/179), d 100.00 (228/2/154), e 100.00 (342/0/171), f 100.00 (577/0/187), g 100.00 (493/12/323),
h 100.00 (703/0/328), i 100.00 (2312/10/664); test-code t 100.00 (1312 killed, 0 survived, 59 errors, unchanged
from f2c72bfe; identity.test.ts 36 killed, 5 errors).

Rebuild: no rebuild needed. Every job that runs after an install passed with install scripts skipped, including
both workspace check jobs and all 15 Workspace mutation rows, which install nx 23.1.0 (per the research's lockfile
read, the one package with an install script there besides the darwin-only fsevents).

## Disable comments

None.

## Local Stryker and lock slots

None. The CI round was the mutation check; no local Stryker run and no lock slot.

## Deviations from Plan

**1. [Rule 1 - Plan's match form] The rule matches `npm ci` as a substring, not word-bounded**
- **Found during:** Task 1
- **Issue:** a trailing word bound would let `npm cit` (clean-install-test, which runs install scripts) through,
  and a leading bound only exempts `pnpm ci`, which also runs scripts and also takes the flag. Each bound would also
  add a regex mutant that only an artificial fixture line could kill.
- **Fix:** `line.includes('npm ci')`; a one-line comment in the rule says why there is no bound.
- **Files modified:** tools/evals/identity.test.ts
- **Commit:** c6f67ea9

**2. [Rule 3 - Mutation error count] The fixture is a separate test, not a row in the broken-fixture table**
- **Found during:** Task 1
- **Issue:** a new row in the typed `muirTestEach` table adds an ObjectLiteral mutant (`{}`) that does not compile,
  which would raise row t's error count above 59. Also, the table's `assert.match` with a regex would not kill the
  `line.trim()` -> `line` mutant unless the regex were written for it.
- **Fix:** a standalone leg that asserts the exact finding list. Row t stays at 59 errors (measured in CI).
- **Files modified:** tools/evals/identity.test.ts
- **Commit:** c6f67ea9

**Total deviations:** 2. **Impact:** none on scope; plugins/ untouched.

## Verification

- Allowlist scan of the staged diff: no email-shaped token other than the approved one; ASCII scan clean.
- Commit author and committer: the approved gmail.

## Threat Flags

None. The change removes a code path: no dependency install script runs in CI.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-13.

## Self-Check: PASSED

- tools/evals/identity.test.ts and the three workflow files: FOUND
- c6f67ea9: FOUND in HEAD history
- Every workflow run on c6f67ea9 concluded success
