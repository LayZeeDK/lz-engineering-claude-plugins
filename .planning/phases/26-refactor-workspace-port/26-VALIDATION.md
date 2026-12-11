---
phase: "26"
slug: "refactor-workspace-port"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase section 6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-10"
audited: "2026-12-11T01:26Z"
---

# Phase 26 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Source: 26-RESEARCH.md, Validation
> Architecture, and the plans 26-01 to 26-18.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test (built in), `node:assert/strict`, `@muirjs/*` node:test packages; Stryker 10.1.1 with `@muirjs/siryn-node-test` in CI only |
| **Config file** | `.claude/skills/tddux-refactor-workspace/package.json` and `.claude/skills/tddux-red-workspace/package.json` (check chains), `stryker.base.ts`, `tsconfig.tools.json`, `tsconfig.json` (samples) |
| **Quick run command** | `node --test <file>.test.ts` for the touched file |
| **Full suite command** | `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`, then `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` (never at once); cross-tree: the touched `tools/evals/*.test.ts` files; the full `tools/evals` check runs in Evals check CI |
| **Byte-identity command** | `node .planning/phases/26-refactor-workspace-port/baseline/capture.ts --check .planning/phases/26-refactor-workspace-port/baseline/before` (plans 01-06: `40 same, 0 differ`; plan 07: exactly `extract-samples` and `hygiene` differ), then `--check baseline/ported` (plans 07-18: `40 same, 0 differ`) |
| **Mutation** | Workspace mutation, Evals mutation and Evals check workflows on `gsd/tddux-0.1.1`, read with `gh run view`; targeted local runs allowed under the shared-machine lock rules |

---

## Sampling Rate

- **After every task commit:** the touched test files, the workspace check of each workspace the task touched, and
  the capture check.
- **After every plan:** both workspace checks one after the other; `node --test tools/evals/copies.test.ts` when a
  copied file or a workflow list changed.
- **Mutation plans (08-18):** one CI round per push; the done-check reads the plan's rows, the test-code rows for the
  touched test files, the rows closed earlier, and the Evals workflows.
- **Before `/gsd-verify-work`:** plan 18's final table: every Workspace mutation row, Evals check, Evals mutation and
  Names check `success` on one commit.

---

## Per-Task Verification Map

Task ids are `<plan>-T<n>`. Paths are repository-relative. Status set by the Nyquist audit of 2026-12-11 on HEAD
9e2a4d3e (see Validation Audit below).

| Task | Requirement | Behaviour | Test Type | Automated Command | File Exists | Status |
|------|-------------|-----------|-----------|-------------------|-------------|--------|
| 26-01-T1 | D-01, D-23 | before-port captures of 14 checkers and 26 dry runs, reproducible, no absolute path or other email; `CLAUDE_BIN` at a missing path in each run's temp folder; a `spawn error` or `ENOENT` fails the capture with `SPAWNED <id>` | diff + unit | `capture.ts --check baseline/before`; `node --test .planning/phases/26-refactor-workspace-port/baseline/capture.test.ts` | yes | green |
| 26-01-T1 | PORT-09, D-14, D-22 | one isMain in `tools/evals/is-main.ts`, imported by both workspaces and tools/evals; the seven repointed tools/evals importers load and do not run on import | unit + import + gate | `node --test tools/evals/is-main.test.ts tools/evals/guards.test.ts tools/evals/copies.test.ts`; `node --test` on the seven importers' tests; the `imported 7` import check; `git ls-files .claude/skills \| rg -c 'is-main'` exits 1 | yes | green |
| 26-01-T2 | PORT-01, D-09 | verify-scaffold ported with a test; refactor layout guard (test beside, planning ids, mutate scope, one row per source) | unit + guard | `node --test .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.test.ts` | yes | green |
| 26-01-T3 | PORT-01, D-12 | heading-scan and github-slug folded into `tools/lib/catalog-walk.ts`; report.ts copied from red | unit + copy guard | `node --test .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.test.ts tools/evals/copies.test.ts` | yes | green |
| 26-02-T1..T3 | PORT-01, D-01..D-04 | four catalog checkers ported, byte-identical output, `catalog` row | unit + diff | each checker's `node --test tools/check-<name>.test.ts`; capture check | yes | green |
| 26-03-T1..T3 | PORT-01, D-17 | six checkers ported (links row; hygiene in rest); stale hygiene comment gone; hygiene test commits no other email | unit + diff + scan | each checker's test; capture check; email allowlist scan of `check-hygiene.test.ts` | yes | green |
| 26-04-T1..T3 | PORT-05, D-12 | one walk module; no checker keeps its own walk; every `tools/*.ts` under 500 lines | unit + gate | `node --test .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.test.ts`; duplicate-walk `rg` gate with `-g '!**/lib/**'` exits 1 (see note 1); layout guard with `'tools'` | yes | green |
| 26-05-T1 | PORT-01, D-19, D-23 | runner renamed and typed; dry runs byte-identical; red selfcheck-routing dry-runs it under a missing `CLAUDE_BIN` and fails on a start attempt; no live file names `run-e2e.mjs` | spawn + diff + gate | `node --test .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.test.ts`; capture check; red workspace check; `rg --hidden -l 'run-e2e\.mjs' ...` lists only dated RESULTS and grading artifacts (D-19 keeps those as written) | yes | green |
| 26-05-T2 | D-10, D-23 | runner split into eight modules under 500 lines, each tested; run-loop legs show the `spawn error --` line naming the sentinel path | unit + guard | `node --test .claude/skills/tddux-refactor-workspace/e2e-nx/*.test.ts` (the seven module tests) | yes | green |
| 26-05-T3 | PORT-01, D-11 | code-review self-check checks as tests on scratch repositories; no `.mjs` | unit + gate | `node --test` on command, synthetic-base, transcript tests; `git ls-files .claude/skills \| rg -c '\.(mjs\|js)$'` exits 1 | yes | green |
| 26-06-T1 | PORT-03, D-10, D-20, D-23 | arm table read by parser and builder; every argument error exits 2 with the usage line and no start attempt; dry runs byte-identical | unit + spawn + diff | `node --test .claude/skills/tddux-refactor-workspace/e2e-nx/{arms,args,command,run-e2e}.test.ts`; capture check | yes | green |
| 26-06-T2 | PORT-02, PORT-01, D-21 | `e2e` row; empty grandfather list stops a new `.mjs` file | unit + guard | `node --test .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts .claude/skills/tddux-refactor-workspace/tools/check-no-new-js.test.ts` | yes | green |
| 26-07-T1 | PORT-07, D-13, D-15 | samples compile with `erasableSyntaxOnly` through `process.execPath`; tsx/mts/cts and tilde fences | integration + gate | `node .claude/skills/tddux-*-workspace/extract-samples.ts`; bare-spawn `rg` gate exits 1 | yes | green |
| 26-07-T2 | PORT-07, D-13, D-18 | TS1294-only compile of every shipped fence; nested-paren decorator and `.tsx` apostrophe fixtures; tokenizer deleted | unit | `node --test .claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.test.ts` | yes | green |
| 26-07-T3 | PORT-09, SRC-03, D-16, D-17, D-19 | hygiene floor 199/196; no `selfcheck-red`; README install lines equal the root README; clean `.gitignore` comments; `ported/` written | unit + gate + diff | `node --test tools/evals/identity.test.ts`; `selfcheck-red` and `.gitignore` gates exit 1; `capture.ts --check baseline/ported` | yes | green |
| 26-08-T1..T2 | PORT-02, D-08 | every Workspace mutation row finishes with a score; Evals workflows green | CI | `gh run view <id> --json jobs`; `--log-failed \| rg -a 'Final mutation score'` | n/a | green (note 2) |
| 26-09-T1..T3 | PORT-02 | red `evasions` row 100 | unit + CI | `node --test` on the evasion tests; CI job conclusion `success` | yes | green (note 2) |
| 26-10-T1..T3 | PORT-02 | red `builders` row 100 | unit + CI | builder and check-variants tests; CI | yes | green (note 2) |
| 26-11-T1..T3 | PORT-02 | `shared` rows of both workspaces 100; shared test regions guarded as copies | unit + copy guard + CI | both workspaces' check-evals and extract-samples tests; `tools/evals/copies.test.ts`; CI | yes | green (note 2) |
| 26-12-T1..T3 | PORT-02, D-23 | red `rest` row 100; red test-code survivor killed; selfcheck-routing's start-attempt check proven | unit + CI | red rest tests; CI | yes | green (note 2) |
| 26-13-T1..T3 | PORT-02 | red `references` and `grading` rows 100 | unit + CI | red-references and grading tests; CI | yes | green (note 2) |
| 26-14-T1..T3 | PORT-02 | red `routing` and `gate` rows 100 | unit + CI | routing and routing-gate tests; red check (gate and evasion suite); CI | yes | green (note 2) |
| 26-15-T1..T3 | PORT-02 | refactor `catalog` row 100 | unit + CI | catalog checker and walk tests; capture `--check ported`; CI | yes | green (note 2) |
| 26-16-T1..T3 | PORT-02 | refactor `links` row 100 | unit + CI | links checker tests; capture `--check ported`; CI | yes | green (note 2) |
| 26-17-T1..T3 | PORT-02, D-23 | refactor `e2e` row 100; every spawning test uses a missing path and asserts the `spawn error` / `ENOENT` kill signal | unit + CI | e2e-nx tests; CI | yes | green (note 2) |
| 26-18-T1..T3 | PORT-01, PORT-02 | refactor `rest` and both `test-code` rows 100; every row green on one commit; no `.mjs` | unit + CI + gate | hygiene, no-new-js, verify-scaffold, erasable-fences tests; final CI table; `.mjs` gate exits 1 | yes | green (note 2) |

Notes:

1. The 26-04 plan's gate glob `-g '!lib/**'` does not exclude `tools/lib/catalog-walk.ts` under this machine's rg, so
   it reports the walk module itself (4 matches) and exits 0. With `-g '!**/lib/**'` it exits 1: no checker outside
   `lib/` keeps its own walk. The requirement holds; only the gate's spelling was wrong.
2. Mutation evidence: Workspace mutation run 48675271298 on 6b9b6dcd read 15/15 rows at 100. The review-fix commits
   after it (through b0763b6e) are covered by Workspace mutation run 48687976726 and Evals mutation run 48687976523,
   both in progress at audit time; Evals check and Names check on b0763b6e are `success`. The orchestrator reads
   those two runs before closing the phase.

---

## Wave 0 Requirements

- [x] Capture tool, its test and committed `before/` outputs, before any `git mv` (26-01-T1)
- [x] `tools/evals/is-main.test.ts` (26-01-T1)
- [x] Refactor `tools/workspace-layout.test.ts` with a shared region compared to the red guard (26-01-T2)
- [x] `.test.ts` beside every ported script (each port task; enforced from 26-01-T2 by the layout guard)
- [x] Refactor src rows sized for the port: rest (26-01), catalog (26-02), links (26-03), e2e (26-06)

---

## Manual-Only Verifications

None. The per-row mutation score is an automated CI check (the Workspace mutation workflow), read with
`gh run view`; it is not manual.

---

## Validation Audit 2026-12-11

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

Run on HEAD 9e2a4d3e (02:26 local, 2026-12-11):

- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0 (29 unit test files plus 14 checker
  runs, scaffold, samples and check-evals).
- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0 (routing selfcheck 6/6, samples, check-evals).
- `capture.ts --check baseline/ported`: `capture: 40 same, 0 differ`.
- `node --test` on capture.test.ts and tools/evals is-main, guards, copies, identity tests: 101 pass, 0 fail.
- `node --test` on the seven is-main importers' tests (check-provenance, check-names, check-citations, check-cases,
  port-cases, eval, check-skills): 368 pass, 0 fail.
- Gates: `.mjs`/`.js` tracked under `.claude/skills` exit 1; `is-main` under `.claude/skills` exit 1; `selfcheck-red`
  exit 1; bare-spawn exit 1; duplicate-walk exit 1 (note 1); `run-e2e.mjs` only in dated records.

No test was added: every requirement (PORT-01/02/03/05/07/09, SRC-03) and every plan must-have maps to an existing
automated check that passed.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [ ] Feedback latency < 15s: not met for the full chain (the capture check runs 40 child processes; the seven
  tools/evals importer tests take about 75 s); per-file `node --test` stays under it
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-11 (Nyquist audit, HEAD 9e2a4d3e)
