---
phase: "26"
slug: "refactor-workspace-port"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-11"
---

# Phase 26 - Security

> Per-phase security contract: threat register, accepted risks, and audit trail. Verdict from the
> gsd-security-auditor agent on b0763b6e (SECURED, 56/56 closed); this file records it.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| captured output -> committed record | stdout of local checks and dry runs becomes baseline files in a public repo | text; must hold no foreign address or machine path |
| runner argv, tests, mutants -> paid `claude -p` session | run-e2e and selfcheck-routing can start metered sessions | process start (cost) |
| tests -> local clones and scratch repositories | the code_review dry run and synthetic-base tests write git objects | repository state (integrity) |
| workflow matrix -> CI mutation score | row patterns and `seen` lists decide what CI mutates | coverage claim (integrity) |
| shipped catalog Markdown -> checkers | ported checkers and the shared walk decide what can ship | parse results (integrity) |
| shipped plugin files and eval prompts -> hygiene gates | ASCII and maintainer email allowlist | text (disclosure) |
| script -> child process | how a script finds the compiler | binary choice (tampering) |
| local branch -> GitHub | pushes publish commits; merging waits for Lars | commits, identity (disclosure) |
| CI artifacts -> local scratchpad | downloaded reports | data, never code |

---

## Threat Register

| Threat ID | Category | Severity | Disposition | Evidence | Status |
|-----------|----------|----------|-------------|----------|--------|
| T-26-01 | Info disclosure | high | mitigate | capture.ts:136-147 `normalize` replaces scratch, repo root and home (applied 233-238); baseline/before and baseline/ported hold no home or user path and no email-shaped token; the only absolute paths are OSS clone paths already committed in suite.json at 8ec24bc2 | closed |
| T-26-02 | Elevation of privilege (cost) | high | mitigate | all 26 run-e2e rows in capture.ts start with `--dry-run` (45-102); CLAUDE_BIN is a never-created file in the run's temp folder (170); E2E_* removed (163-164); `startAttempt` (149-153) turns `spawn error`/`ENOENT` into SPAWNED and exit 1 (266-269, 287, 303-305); capture.test.ts:47 | closed |
| T-26-03 | Tampering | medium | mitigate | code_review row uses `scratchSuite` (98-103); repo and suite built under `mkdtemp(tmpdir())` (186-212, 220) and removed in `finally` (241-243) | closed |
| T-26-04 | Tampering | medium | mitigate | one tracked copy, tools/evals/is-main.ts; all 21 workspace importers point at it; evals-mutation.yml row i mutates it (83-87); is-main.test.ts covers true, false and a non-boolean | closed |
| T-26-05 | Repudiation | medium | mitigate | refactor workspace-layout.test.ts:133-146 `shardFindings` (exactly one row), 95-106 `mutateScopeFindings`; real-tree legs 183-198; control legs 224-275 | closed |
| T-26-06 | Tampering | medium | mitigate | baseline/ported equals before on 38 of 40 outputs; the two differences are the intended 26-07 changes (26-07-SUMMARY:127-136); every ported checker test has temp-copy failure legs (e.g. check-catalog.test.ts:157-273) | closed |
| T-26-07 | Repudiation | medium | mitigate | same guard as T-26-05; control leg workspace-layout.test.ts:224-250 | closed |
| T-26-08 | Info disclosure | high | mitigate | check-hygiene.ts:19-21 approved set and email pattern, 98-100 subtraction, 127 row; same logic as the deleted .mjs; temp-copy leg check-hygiene.test.ts:149-158 | closed |
| T-26-09 | Info disclosure | high | mitigate | check-hygiene.test.ts:63-64 builds the foreign token from parts with `String.fromCharCode(64)`; scan of the file finds only the approved gmail | closed |
| T-26-10 | Tampering | medium | mitigate | check-crossrefs.test.ts:157 (missing file), 165 (missing anchor); captures unchanged | closed |
| T-26-11 | Tampering | medium | mitigate | catalog-walk.test.ts:144-206 (README skip in any case, walkthrough skip, readdir order, h1Count 0/1/2); captures unchanged | closed |
| T-26-12 | Elevation of privilege (cost) | high | mitigate | arms.ts:69-79 one table; `isArm`/`isGroup` accept own keys only (96-102); args.ts:114-116; run-e2e.ts:116-120 exits 2 before the suite loads or anything spawns; command.ts:72, 115 read the same table; arms.test.ts:87-113 | closed |
| T-26-13 | Elevation of privilege (cost) | high | mitigate | run-e2e.test.ts:38-44 sentinel and 70-81 env (missing CLAUDE_BIN, PATH an empty folder, E2E_* removed) on every runner call, `assertNothingStarted` 96-100; run-loop.ts takes `claude` as a parameter (177, 208, 288) and every runOne/runLoop call in run-loop.test.ts passes setup()'s never-created path (36-60); selfcheck-routing.ts:553-561, 591-594 | closed |
| T-26-14 | Tampering | medium | mitigate | synthetic-base.test.ts:37-50 scratch repositories under `mkdtemp(tmpdir())`, removed in `after`, inherited GIT_DIR etc. deleted (13-15); no test loads a real suite; MATTPOCOCK_DIR read only as a string (arms.test.ts:37, command.test.ts:228-239) | closed |
| T-26-15 | Repudiation | low | accept | REQUIREMENTS.md:106 records it (S4); command.ts:113 unchanged | closed (accepted) |
| T-26-16 | Tampering | medium | mitigate | both extract-samples.ts start `node_modules/typescript/bin/tsc` with `process.execPath` and no shell (red 191, refactor 198); erasable-fences.ts uses the TypeScript API in process; spawn gate re-run at HEAD finds no `node`/`tsc`/`npm`/`npx` spawn by name and no `shell: true` | closed |
| T-26-17 | Tampering | medium | mitigate | erasable-fences.ts:1-3, 109 scope is every ts-family fence under plugins, ignore fences included; 287 fences, as before; tests 26-70 cover both known misses, the bare constructor (WR-01) and an ignore fence | closed |
| T-26-18 | Spoofing | medium | mitigate | identity.test.ts:187-200 pins the plugin README install lines to the root README's Installation section | closed |
| T-26-19 | Info disclosure | low | mitigate | only comment lines of .gitignore changed; identity.test.ts:205-226 flags a planning id or `.mjs` name in a comment; allowlist scan clean | closed |
| T-26-20 | Info disclosure | high | mitigate | allowlist scan of every added line in `8ec24bc2..HEAD`: only the approved gmail (one false hit, the filename `tddux@0.1.0-REQUIREMENTS.md`); no other token in 92 commit messages; all 92 author and committer identities are the approved gmail; no non-ASCII byte added; phase commits only on origin/gsd/tddux-0.1.1 | closed |
| T-26-21 | Tampering | high | mitigate | `git diff 9ba378ad HEAD` on the three stryker.base.ts files is empty (thresholds 100/100/100, line 34 each); refactor stryker.config.ts mutate widened to folder globs; long rows split, none narrowed; zero-mutant `jq -e` step kept (workspace-mutation.yml:119) | closed |
| T-26-22 | Tampering | low | mitigate | no report or artifact file in the phase diff; report folders ignored (.gitignore:118-119) | closed |
| T-26-23 | Tampering | high | mitigate | no threshold or pattern narrowed; all 33 Stryker disables added in the phase carry a reason | closed |
| T-26-24 | Tampering | medium | mitigate | check-rgr-routing.evasions.ts:72-99 works on a temp copy removed in `finally`; evasions/run.ts:184, 208 print `[RESTORE ]`; check-rgr-routing.evasions.test.ts:610-632 asserts exact stdout with no such line and an empty temp folder | closed |
| T-26-25 | Info disclosure | high | mitigate | same evidence as T-26-20 | closed |
| T-26-26 | Tampering | medium | mitigate | build-variants.test.ts:304-356 compares every file of both trees and the untouched source; build-treatment.test.ts:302 | closed |
| T-26-27 | Tampering | high | mitigate | red `builders` row lists exactly what the rest row dropped; red workspace-layout.test.ts:198 passes; disables carry reasons | closed |
| T-26-28 | Info disclosure | high | mitigate | same evidence as T-26-20 | closed |
| T-26-29 | Info disclosure | high | mitigate | both check-evals.test.ts:41 build the foreign token with `String.fromCharCode(64)`; scan of both files finds only the approved gmail | closed |
| T-26-30 | Tampering | medium | mitigate | copies.test.ts region groups for extract-samples.test.ts, check-evals.test.ts and workspace-layout.test.ts | closed |
| T-26-31 | Tampering | high | mitigate | `shared` rows (`check-evals.ts,extract-samples.ts`) in both workspaces, excluded from each rest row; both layout guards pass; no disable | closed |
| T-26-32 | Elevation of privilege (cost) | high | mitigate | selfcheck-routing.ts:533-551 `checkDryRun` fails on a non-zero exit, `spawn error`, `ENOENT` or a missing CLAUDE_BIN line; 591-594 sentinel in its own temp folder, removed with `rmdirSync` (616); leg selfcheck-routing.test.ts:369-381 | closed |
| T-26-33 | Tampering | high | mitigate | same evidence as T-26-23 | closed |
| T-26-34 | Info disclosure | high | mitigate | same evidence as T-26-20 | closed |
| T-26-35 | Tampering | medium | mitigate | extract.test.ts:19-113 (negation and prefix decoys, order of names, linear time); selfcheck check 6 rejects decoys and keeps the reversed pair a different label (selfcheck-routing.ts:495-500) | closed |
| T-26-36 | Tampering | high | mitigate | same evidence as T-26-23 | closed |
| T-26-37 | Info disclosure | high | mitigate | same evidence as T-26-20 | closed |
| T-26-38 | Tampering | medium | mitigate | vocabulary.test.ts:22-69 phrase and near-miss legs, destinations, regions and routing-gate tests; the real evasion suite still gives 38 CAUGHT, 7 CEILING (check-rgr-routing.evasions.test.ts:610-632) | closed |
| T-26-39 | Tampering | high | mitigate | same evidence as T-26-23 | closed |
| T-26-40 | Info disclosure | high | mitigate | same evidence as T-26-20 | closed |
| T-26-41 | Tampering | medium | mitigate | real-tree PASS rows and temp-copy failure legs in the catalog, GoF, extra-patterns and Kerievsky tests (e.g. check-kerievsky.test.ts:103-307) | closed |
| T-26-42 | Tampering | high | mitigate | same evidence as T-26-23 | closed |
| T-26-43 | Info disclosure | high | mitigate | same evidence as T-26-20 | closed |
| T-26-44 | Tampering | medium | mitigate | real-tree rows and temp-copy failure legs in the functional, smells, crossrefs, principles and backing tests (check-crossrefs.test.ts:93-252, check-backing.test.ts:85-186) | closed |
| T-26-45 | Tampering | high | mitigate | same evidence as T-26-23 | closed |
| T-26-46 | Info disclosure | high | mitigate | same evidence as T-26-20 | closed |
| T-26-47 | Elevation of privilege (cost) | high | mitigate | same evidence as T-26-13; the one non-dry leg (run-e2e.test.ts:253-264) starts only the missing path | closed |
| T-26-48 | Tampering | medium | mitigate | command.test.ts:98-143 exact argv per arm and mode; arms.test.ts:100 | closed |
| T-26-49 | Tampering | high | mitigate | same evidence as T-26-23 | closed |
| T-26-50 | Info disclosure | high | mitigate | same evidence as T-26-20 | closed |
| T-26-51 | Info disclosure | high | mitigate | same evidence as T-26-09 | closed |
| T-26-52 | Tampering | high | mitigate | thresholds unchanged since 9ba378ad (empty diff); 26-18-SUMMARY reads every row on one commit | closed |
| T-26-53 | Elevation of privilege | medium | accept | AGENTS.md:56-67; HEAD is not in origin/main; phase commits only on origin/gsd/tddux-0.1.1 | closed (accepted) |
| T-26-54 | Elevation of privilege (cost) | high | mitigate | run-e2e.test.ts:266-317: no `--dry-run`, missing CLAUDE_BIN, PATH an empty folder, `assertNothingStarted` on each leg, `--arm both --runs --dry-run` among them (286); args.ts:44-57 | closed |
| T-26-55 | Tampering | medium | mitigate | grandfathered-js.txt holds only its comment line; check-no-new-js.test.ts:209-224; no tracked `.mjs`/`.cjs`/`.js` under .claude/skills | closed |
| T-26-SC | Tampering | low | accept | no lockfile changed; package.json diffs change only the `check` scripts; action pins and `persist-credentials: false` kept | closed (accepted) |

---

## Accepted Risks Log

| Threat | Risk accepted | Why |
|--------|---------------|-----|
| T-26-15 | the e2e runner starts sessions with permission checks skipped and the full environment | recorded in REQUIREMENTS.md (S4): predates 0.1.0, dev-only, Lars-approved evals; the port keeps it unchanged |
| T-26-53 | merging the milestone branch | out of this phase; only `gsd/tddux-0.1.1` is pushed, and the PR merge waits for Lars (AGENTS.md) |
| T-26-SC | supply chain of the workspace dev dependencies | no dependency or lockfile changed in this phase |

---

## Security Audit Trail

| Date | Auditor | Commit | Result |
|------|---------|--------|--------|
| 2026-12-11 | gsd-security-auditor | b0763b6e | SECURED, 56/56 closed, no unregistered flags |

Notes from the audit (non-blocking): both workspace checks pass at b0763b6e (red 807 tests, refactor 433). IN-02
(empty PATH entry resolves `claude` in the current folder) and IN-06 (scratch-repository tests inherit the global git
config) stay open as Info findings in 26-REVIEW.md; both predate the phase and map to no threat. T-26-16's spawn check
is a one-time search, re-run at HEAD, not a standing guard. Six SUMMARYs (26-01, 02, 03, 12, 13, 14) have no Threat
Flags section; their threats were verified from the code. The auditor agent has no write tool, so Claude saved this
file from its returned content.

---

## Sign-Off

- [x] All threats have a disposition and evidence
- [x] Accepted risks logged
- [x] threats_open: 0
- [x] status: verified
