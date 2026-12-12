---
phase: 25-red-workspace-port-and-routing-gate
plan: 05
subsystem: tddux-red-workspace tooling (routing grader, placement self-check, variant and treatment tree builders)
tags: [typescript-port, grader-split, node-test, stryker-scope, baseline-capture]
status: complete
requires:
  - 25-04 (evasion suite port; check chain layout)
  - 25-03 (routing parser split; tools/lib/routing)
  - 25-01 (baseline/capture.ts, baseline/before, the Stryker mutate list)
provides:
  - grade-routing.ts thin entry plus tools/grading/{extract,judge-blinding,grade,artifact}.ts, each with a node:test file
  - selfcheck-routing.ts with its six checks exported as pure functions
  - variants/build-variants.ts and treatment/build-treatment.ts, typed, throwing BuildFailure
  - tools/check-variants.ts importing the variant builder statically
  - a mutation-scope rule in tools/workspace-layout.test.ts read from stryker.config.ts
  - baseline/ported, the after-port capture
  - Stryker CI shard `grading`
affects:
  - plans 25-06 and 25-07 (build on the ported red workspace)
  - Phase 26 (refactor-workspace half of PORT-01 and PORT-02)
tech-stack:
  added: []
  patterns:
    - command line behind isMain; logic in exported functions; failures thrown as a named Error subclass and turned into the exit code by the entry
    - an untyped .mjs dependency loaded by dynamic import into unknown and checked field by field
    - builders tested by spawning a copy at the real folder depth over a copy of plugins/tddux in a temp folder
key-files:
  created:
    - .claude/skills/tddux-red-workspace/tools/grading/extract.ts
    - .claude/skills/tddux-red-workspace/tools/grading/judge-blinding.ts
    - .claude/skills/tddux-red-workspace/tools/grading/grade.ts
    - .claude/skills/tddux-red-workspace/tools/grading/artifact.ts
    - .claude/skills/tddux-red-workspace/tools/grading/extract.test.ts
    - .claude/skills/tddux-red-workspace/tools/grading/judge-blinding.test.ts
    - .claude/skills/tddux-red-workspace/tools/grading/grade.test.ts
    - .claude/skills/tddux-red-workspace/tools/grading/artifact.test.ts
    - .claude/skills/tddux-red-workspace/grade-routing.test.ts
    - .claude/skills/tddux-red-workspace/selfcheck-routing.test.ts
    - .claude/skills/tddux-red-workspace/variants/build-variants.test.ts
    - .claude/skills/tddux-red-workspace/treatment/build-treatment.test.ts
    - .planning/phases/25-red-workspace-port-and-routing-gate/baseline/ported/
  modified:
    - .claude/skills/tddux-red-workspace/grade-routing.ts (renamed from .mjs with git mv)
    - .claude/skills/tddux-red-workspace/selfcheck-routing.ts (renamed from .mjs with git mv)
    - .claude/skills/tddux-red-workspace/variants/build-variants.ts (renamed from .mjs with git mv)
    - .claude/skills/tddux-red-workspace/treatment/build-treatment.ts (renamed from .mjs with git mv)
    - .claude/skills/tddux-red-workspace/tools/check-variants.ts
    - .claude/skills/tddux-red-workspace/tools/check-variants.test.ts
    - .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-red-workspace/package.json
    - .claude/skills/tddux-red-workspace/fixtures-routing/fixtures.json
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/RUN-GATE.md
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json
    - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.mjs (comments only)
    - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
    - .github/workflows/workspace-mutation.yml
requirements-completed: [PORT-01, PORT-02, PORT-04]
decisions:
  - grade-routing loses its self-check flag; its legs are node:test files under tools/grading, and fixtures.json and RUN-GATE.md say so in the same commit
  - the grader functions take the skills folder, variant table and headings as arguments; the entry alone knows the repo paths
  - loadCorpus checks each corpus case at load time (string id, string expectedOwner), so a malformed corpus fails before any grading
  - the builders and the self-check throw a named failure class; only the isMain entry prints and sets the exit code, so importing any of them prints nothing
  - check-variants imports the builder statically and drops its runtime shape checks; tsc now proves the shape
  - the mutation-scope rule reads the folders from the stryker.config.ts mutate line instead of a second list
metrics:
  started: 2026-12-09T22:18:00Z
  completed: 2026-12-09T22:43:00Z
  duration: 25 min
actuals:
  tokens: 95600
  tasks: 3
  commits: 3
commits: 3
plan_head_before: 5f1d2235f568e2a9e90061103ee06704729d2946
plan_head_after: 74e9ac222eaa86cf778b8cd5836944c90aa4b961
coverage:
  - deliverable: grade-routing split into a thin entry and tools/grading with node:test checks
    human_judgment: false
    verification:
      - kind: test
        ref: .claude/skills/tddux-red-workspace/tools/grading/*.test.ts and grade-routing.test.ts
        status: pass
      - kind: command
        ref: npm.cmd --prefix .claude/skills/tddux-red-workspace run check
        status: pass
  - deliverable: selfcheck-routing and the two builders ported with unchanged output
    human_judgment: false
    verification:
      - kind: command
        ref: node .planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts --check .planning/phases/25-red-workspace-port-and-routing-gate/baseline/before
        status: pass
      - kind: command
        ref: old .mjs builders (from git show HEAD) and new .ts builders run side by side, stdout compared with diff
        status: pass
      - kind: test
        ref: selfcheck-routing.test.ts, variants/build-variants.test.ts, treatment/build-treatment.test.ts, tools/check-variants.test.ts
        status: pass
  - deliverable: every red source inside the Stryker mutate scope
    human_judgment: false
    verification:
      - kind: test
        ref: .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
        status: pass
  - deliverable: after-port capture reproduces and equals the before capture
    human_judgment: false
    verification:
      - kind: command
        ref: node .planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts --check .planning/phases/25-red-workspace-port-and-routing-gate/baseline/ported
        status: pass
  - deliverable: grading mutation shard and the mutation score of the new modules
    human_judgment: true
    rationale: Stryker was not run locally (shared machine rule in the brief); the `grading` shard and the other red shards first run in the Workspace mutation CI workflow
  - deliverable: full tools/evals check
    human_judgment: true
    rationale: not run locally per the brief; only tools/evals/guard-controls.test.ts, copies.test.ts and port-cases.test.ts were run (84/84 pass). The full check is left to the Evals check CI run.
---

# Phase 25 Plan 05: Routing grader, self-check and tree builders port Summary

The last four red workspace scripts are TypeScript now. `grade-routing.ts` is a thin entry over `tools/grading/` (answer
extraction, judge blinding, grading, artifact writing), and its old self-check became node:test files.
`selfcheck-routing.ts`, `variants/build-variants.ts` and `treatment/build-treatment.ts` are typed and expose their
logic as exported functions. All three have tests, and their printed output is byte-identical to the `.mjs` originals.
A new layout rule fails the red check when a source sits in a folder that the Stryker `mutate` list does not name. The
after-port capture in `baseline/ported/` matches `baseline/before/` on all 7 compared outputs.

## Tasks

| Task | Name | Commit | Key files |
|------|------|--------|-----------|
| 1 | Split grade-routing into a thin entry and tools/grading; its self-check becomes tests; readers updated | c1f0e24a | grade-routing.ts, tools/grading/*, fixtures.json, RUN-GATE.md, targets.json, workspace-mutation.yml |
| 2 | Port selfcheck-routing and the two tree builders; check-variants imports the builder statically | 9abf3903 | selfcheck-routing.ts, variants/build-variants.ts, treatment/build-treatment.ts, tools/check-variants.ts, suite.json |
| 3 | Mutation-scope guard; capture and commit baseline/ported | 74e9ac22 | tools/workspace-layout.test.ts, baseline/ported/ |

The tracer gate after Task 1 passed: the red check exited 0, and the capture compare printed `capture: 7 same, 0 differ`.

## Verification

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0, 583 tests, 0 fail, `check-no-new-js: 0 new, 0 stale`.
- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0.
- `capture.ts --check baseline/before` and `capture.ts --check baseline/ported`: both `capture: 7 same, 0 differ`, exit 0.
- `ls baseline/ported/*.txt | wc -l` prints 7; `git diff --no-index --stat before/gate.txt ported/gate.txt` prints nothing.
- `rg -c 'build-variants\.mjs|build-treatment\.mjs|selfcheck-routing\.mjs'` over check-variants.ts, check-variants.test.ts, suite.json and run-e2e.mjs: exit 1.
- `git ls-files .claude/skills/tddux-red-workspace | rg -c '\.mjs$'`: exit 1. The grandfather list has no tddux-red-workspace line.
- `rg -c 'loadModule|exported\('` on check-variants.ts: exit 1.
- New test counts: extract 13, judge-blinding 9, grade 15, artifact 9, grade-routing 7, selfcheck-routing 13, build-variants 9, build-treatment 10, workspace-layout 9 (1 new).
- Not run here: Stryker (CI `Workspace mutation`, including the new `grading` shard) and the full `npm --prefix tools/evals run check` (Evals check CI run). Both were left to CI on purpose, per the shared-machine rule in the brief.

### Capture record ids

| Folder | record/ files | workspace-check exit line |
|--------|---------------|---------------------------|
| baseline/before | grade-routing-selfcheck, package-links-selftest, provenance-honesty-selftest, routing-selftest, row-guards-selftest, workspace-check | `exit: 0` |
| baseline/ported | grade-routing-selfcheck, workspace-check | `exit: 0` |

The four retired selftest records are absent from `ported/record/` by design. `ported/record/grade-routing-selfcheck.txt`
now holds the usage line and `exit: 2`, because the self-check flag is gone. Its checks run as node:test files in the
workspace check.

## Deviations from Plan

### Auto-fixed issues

**1. [Rule 1 - Bug] Corpus validation moved to load time**
- **Found during:** Task 1
- **Issue:** a corpus case with no string id or no expectedOwner only failed later, while it was being graded.
- **Fix:** `loadCorpus` checks each case and throws `grade-routing: <path> case N has no string id (fail closed)` or `... has no expectedOwner (fail closed)`. A non-string or empty second hop is read as null.
- **Commit:** c1f0e24a

**2. [Rule 3 - Blocking] Hidden path defaults removed from the grader functions**
- **Found during:** Task 1
- **Issue:** `shippedSectionHeadings` and `normalizeForJudge` read repo paths through default arguments. Moved into `tools/grading/`, those defaults would resolve against the wrong folder.
- **Fix:** both take their inputs as required arguments. `gradeOne` takes `headings` as a fourth argument, `resolveSuiteRunDirs` takes an `allowEmpty` boolean, and the entry passes the paths.
- **Commit:** c1f0e24a

**3. [Rule 1 - Bug] Non-assert errors in build-treatment now exit 2**
- **Found during:** Task 2
- **Issue:** an IO error in the `.mjs` builder escaped as an uncaught exception and exited 1, the same code as an assert failure.
- **Fix:** the entry prints `[FAIL] msg` and exits 1 for a `BuildFailure`, and prints `[ERROR] msg` and exits 2 for anything else. build-variants follows the same rule.
- **Commit:** 9abf3903

**4. [Rule 3] Dead code dropped while typing**
- **Found during:** Tasks 1 and 2
- **Removed:**
  - the `lastIndex` guard in `firstAffirmedIndex` (skill names are never empty, so the guard never fired);
  - the unused `artifactSrc` and `position` fields in build-treatment's variants, with their branches;
  - the redundant delta-length recheck in build-variants;
  - the runtime shape checks in check-variants (`loadModule`, `exported`, `isVariantList` and the rest). The static import makes tsc check that shape, and the shape-error test legs went with them.
- **Effect:** printed output is unchanged. Before and after builder stdout was compared with diff and is byte-identical.
- **Commit:** c1f0e24a, 9abf3903

**5. [Rule 3] check-variants messages name the .ts builder**
- **Found during:** Task 2
- **Change:** the messages now name `build-variants.ts` and the new export names (`skillRels`). Examples: "no variants to check: build-variants.ts exports an empty variants list" and "check-variants: build-variants.ts failed, so no stamp was written".
- **Commit:** 9abf3903

### Kept as they were, by the byte-identical rule

- **Printed text:** the moved scripts print `[crux N]` lines and error messages that contain `vacuous`, and some printed text holds planning ids (`D-11`, `D-24`, `D-02`). These words are on the house banned-word list, but the brief requires byte-identical output, so the printed text is unchanged. New comments and test names avoid both the banned words and the ids.
- **Unreachable branch:** in selfcheck-routing, the per-arm `-p` mismatch branch of check 2 can never fire. The check 1 comparison of the argv outside `--plugin-dir` already catches a differing `-p`. The `.mjs` original had the same order, so this is pre-existing. No test covers the branch, so Stryker will report its mutants as no-coverage or survived.

## Follow-ups (not changed here)

- `e2e-rgr-routing/RUN-GATE.md` lines 454-456 still run `grade-red.mjs --selfcheck`, `tabulate-mechanical-red.mjs --selfcheck` and `merge-judge.mjs --selfcheck`. None of these three scripts exists in the repo (`rg --files` found none). The battery lines are stale.
- The `.gitignore` comment at line 88 and the historical `name_note` in `e2e-rgr-routing/suite.json` still name `check-evals.mjs`. That script was ported in an earlier plan; both lines describe past events and were left alone.
- The frozen `e2e-red-gilded-rose/RUN-GATE.md` names `check-evals.mjs`. It stays unchanged on purpose, because those records are frozen.
- The unreachable check 2 branch above: delete it, or move the prompt comparison ahead of the argv comparison. Either way it is a behaviour decision for a later plan.

## Known Stubs

None. The word "placeholder" in `tools/grading/judge-blinding.ts` is the judge-blinding substitution text, not a stub.

## Threat Flags

None. The only new input surface is the dynamic import of `run-e2e.mjs`, a tracked repo file at a fixed path, and its two exports are type-checked before use.

## Self-Check: PASSED

- Created files exist: tools/grading/{extract,judge-blinding,grade,artifact}.ts and their tests, grade-routing.test.ts, selfcheck-routing.test.ts, variants/build-variants.test.ts, treatment/build-treatment.test.ts, and baseline/ported/ (7 .txt files plus record/).
- Commits c1f0e24a, 9abf3903 and 74e9ac22 are ancestors of HEAD; `git rev-list --count 5f1d2235..HEAD` = 3.
