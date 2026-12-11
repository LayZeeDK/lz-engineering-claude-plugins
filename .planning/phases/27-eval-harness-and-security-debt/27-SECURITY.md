---
phase: 27-eval-harness-and-security-debt
audited: 2026-12-11
head: 4733cb69
status: SECURED
asvs_level: 1
block_on: high
threats_total: 53
threats_closed: 53
threats_open: 0
unregistered_flags: 0
---

# Phase 27: Eval harness and security debt - Security Audit

**Closed:** 53/53 | **Open:** 0/53 | **ASVS Level:** 1 (defaults; no `security` block in .planning/config.json)

Audit by the `gsd-security-auditor` agent at HEAD 4733cb69; the agent has no Write tool, so the orchestrator saved its
returned report here. The auditor returned OPEN_THREATS with 0 blocking threats and one low, non-blocking open item
(T-27-51: per-row Evals mutation durations not recorded). The orchestrator closed T-27-51 by recording the durations
in 27-13-SUMMARY.md ("Row durations"), which is the mitigation the auditor named; no code changed.

The register is the union of the `<threat_model>` blocks in 27-01..27-13-PLAN.md. T-27-SC appears in all 13 plans;
twelve accept it (no package added) and 27-13 mitigates it for zod, so it is counted once, with the 27-13
disposition. Evidence is file:line at 4733cb69 (after the 27-REVIEW-FIX commits).

## Local checks run by the auditor (Node.js v26.13.0, one file at a time)

| File | Result |
|------|--------|
| templates.test.ts | 53 pass, 0 fail, 0 skipped (junction legs ran) |
| slim.test.ts | 65 pass, 0 fail |
| apply-suites.test.ts | 22 pass, 0 fail |
| identity.test.ts | 54 pass, 0 fail |
| mutation-rows.test.ts | 19 pass, 0 fail |
| aggregate.test.ts | 44 pass, 0 fail |
| check-names.test.ts | 63 pass, 0 fail |
| stage.test.ts | 23 pass, 0 fail |
| spawn.test.ts | 14 pass, 0 fail |
| grade.test.ts | 37 pass, 0 fail |
| guards.test.ts | 8 pass, 0 fail |
| node check-cases.ts / check-skills.ts / check-names.ts | exit 0 each (check-names: OK, 3273 files) |

No Stryker run, full check or `claude` command. Mutation evidence: forced Evals mutation 48860994421 on e6e657a3, every
row 100.00 (read by the orchestrator and the verifier with `gh run view`).

## Pushed-commit evidence (T-27-03, 07, 10, 12, 16, 21, 23, 28, 31, 35, 39, 43, 52)

- Range a356dc23..4733cb69: 72 commits; author and committer of all 72 are the approved gmail only.
- Email-shaped tokens in added lines: only the approved gmail (two milestone archive file names contain an
  `@<version>` tag, which is not an address). Commit messages contain no email-shaped token.
- Only `origin/gsd/tddux-0.1.1` holds these commits, and it matches local HEAD.

## Threat Register

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-27-01 | Repudiation | medium | mitigate | CLOSED | mutation-rows.test.ts:53-93 (`placementFindings`, `rowFindings`), :108-113 (ten rows read), :115-118 (real tree), negative legs :163-203; in `scripts.check` |
| T-27-02 | Tampering | low | mitigate | CLOSED | mutation-rows.test.ts:22-27 (`configPatterns` parses text), :97-103; never imports a Stryker config (:1-6) |
| T-27-03 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-04 | Elevation of privilege | medium | mitigate | CLOSED | aggregate.ts:209-211 (`isStubBinary` basename `stubs.ts`); eval.ts:216-228 (`lockMode`); eval.test.ts:252-301, :303, :552 |
| T-27-05 | Tampering | low | mitigate | CLOSED | check-names.ts:20, :124-129 (`gitIn`, refusal on git failure); check-names.test.ts:342 |
| T-27-06 | Denial of service | low | accept | CLOSED (accepted) | guards.ts:18-20; see Accepted Risks |
| T-27-07 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-08 | Elevation of privilege | high | mitigate | CLOSED | eval.ts:100-113 (`backends satisfies Record<Backend, BackendEntry>`); dry-run.test.ts:62-80 (stub env only); eval.test.ts paid and stub legs; row c at 100 |
| T-27-09 | Repudiation | medium | mitigate | CLOSED | cases.ts:232-241 (`listSuites`); cases.test.ts:129-153; check-cases.ts:177 and check-skills.ts:236 use it |
| T-27-10 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-11 | Tampering | high | mitigate | CLOSED | templates.ts:447-453 (`assertBelowRuns`; run-set.ts:138-140 `forwardSlashes` resolves `..` first); slim.ts:136-140; templates.test.ts:412-413, :421-435; slim.test.ts:926-935; auditor probe refused every `..` escape |
| T-27-12 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-13 | Elevation of privilege | high | mitigate | CLOSED | spawn.test.ts:17, 25, 43-45, 103, 126 start only `process.execPath`; :116-117 a never-created program path |
| T-27-14 | Repudiation | medium | mitigate | CLOSED | evals-mutation.yml:81-88 (row i mutates and sees spawn.ts); mutation-rows.test.ts:115-118 |
| T-27-15 | Denial of service | medium | mitigate | CLOSED | spawn.ts:19-34 (injected platform, run, kill); spawn.test.ts:68-78 |
| T-27-16 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-17 | Denial of service | medium | mitigate | CLOSED | slim.ts:130-134 (checkout root in the hash key); slim.test.ts:171-183 |
| T-27-18 | Tampering | medium | mitigate | CLOSED | slim.ts:456-464 (guard before write and spawn); slim.ts:88-94 strict `readStarted` (WR-03); slim.test.ts:870-898 |
| T-27-19 | Tampering | low | accept | CLOSED (accepted) | stage.ts:201-202 (48-bit prefix-collision argument, D-10) |
| T-27-20 | Denial of service | low | mitigate | CLOSED | stage.ts:178-186, :196-205 rethrow with no copy in place; stage.test.ts:315-318, :349-358 |
| T-27-21 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-22 | Tampering | low | mitigate | CLOSED | guards.ts:28-59 (`parseValue`, `parseJson`, `readJson`, `exactObject`); guards.test.ts:42-90; `JSON.parse` only at guards.ts:40, :65 and the two documented exceptions; no `as` casts |
| T-27-23 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-24 | Tampering | medium | mitigate | CLOSED | names.ts:10-15 (whole-token respell); run-set.ts:149-158, :234; cases.ts:243-251 |
| T-27-25 | Repudiation | medium | mitigate | CLOSED | grade.ts:157-160 (throws naming the recorded path); grade.test.ts:151-166 |
| T-27-26 | Tampering | medium | mitigate | CLOSED | eval.ts:9-11 (copy first); aggregate.ts:399-410 (CR-01 refusal before the RESULTS.md write at eval.ts:336); aggregate.test.ts:654-658; evals tree clean |
| T-27-27 | Elevation of privilege | low | accept | CLOSED (accepted) | eval.ts:154-161 refuses missing cases before any spawn |
| T-27-28 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-29 | Tampering | medium | mitigate | CLOSED | port-cases.test.ts:492-541 (comparator, drift legs per suite); evals tree clean |
| T-27-30 | Repudiation | low | mitigate | CLOSED | port-cases.ts:227-232; port-cases.test.ts:452-458 |
| T-27-31 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-32 | Elevation of privilege | medium | mitigate | CLOSED | Ten `-v2` suite.json grants: `Edit(<scoped path>) Read({plugin}/**) Bash(npx vitest *) Bash(npx tsc *)`, no Write or npm rule; apply-suites.test.ts:45-52, :92-97, :99-107 (exact allow string per suite) |
| T-27-33 | Elevation of privilege | medium | accept | CLOSED (accepted) | 27-10-SUMMARY.md:146-150; 27-RESEARCH.md:753-757 |
| T-27-34 | Tampering | medium | mitigate | CLOSED | apply-suites.test.ts:17-28, :88-90 (sha256 pins); :55-60 plus root .gitattributes `evals/** text=auto eol=lf` (WR-04) |
| T-27-35 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-36 | Information disclosure | medium | mitigate | CLOSED | templates.ts:464-481 (`realpathSync.native` both sides, `root + sep`), :485-500 (walk), :516 before :517 (`cpSync`); templates.test.ts:903-959 |
| T-27-37 | Tampering | low | mitigate | CLOSED | templates.ts:467-471 (dangling link refused); templates.test.ts:923-932 |
| T-27-38 | Denial of service | low | mitigate | CLOSED | templates.ts:488-496 (never descends through a link); :477-480 (WR-01 link to a holding folder refused); templates.test.ts:965-987 |
| T-27-39 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-40 | Elevation of privilege | medium | mitigate | CLOSED | `--ignore-scripts` on all five installs: evals-check.yml:69, :93; evals-mutation.yml:104; names-check.yml:30; workspace-mutation.yml:105. identity.test.ts:38-41 (npm/pnpm add, ci, cit, i, install, install-ci-test, install-test, it, rebuild; refuses `=false`), :78-80, :118-138; `permissions: contents: read` in all four workflows |
| T-27-41 | Tampering | low | mitigate | CLOSED | No rebuild step; identity.test.ts:39, :127; 27-12-SUMMARY.md:137-139 |
| T-27-42 | Repudiation | low | mitigate | CLOSED | 27-12-SUMMARY.md:126-130 |
| T-27-43 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-44 | Repudiation | medium | mitigate | CLOSED | evals-mutation.yml:87 (row i sees names.ts); mutation-rows.test.ts:115-118 |
| T-27-45 | Tampering | low | mitigate | CLOSED | check-names.ts:102-104 (exact-path list); check-names.test.ts:266-271 |
| T-27-46 | Tampering | medium | mitigate | CLOSED | `exactObject` strict readers: run-set.ts:16-61, cases.ts:180-191, templates.ts:31-46, check-cases.ts:260-296; recheck cap run-set.ts:187-214; forced mutation 100 |
| T-27-47 | Tampering | medium | mitigate | CLOSED | templates.ts:57-78 (`z.record` read-modify-write); templates.test.ts:585-587; eval.ts:205-213 (C8); eval.test.ts:524 |
| T-27-48 | Elevation of privilege | low | accept | CLOSED (accepted) | Probe on zod 4.6.7: `__proto__` dropped, prototype unchanged |
| T-27-49 | Repudiation | medium | mitigate | CLOSED | 27-13-SUMMARY.md:215-309 (CompileErrors on changed lines per round) |
| T-27-50 | Repudiation | medium | mitigate | CLOSED | evals-mutation.yml:39-44, :145 (forced dispatch); 27-13-SUMMARY.md:192-201; 27-REVIEW-FIX.md:26-30 |
| T-27-51 | Denial of service | low | mitigate | CLOSED | No `ignoreStatic` in either Stryker config; 90-minute row limit at evals-mutation.yml:65; per-row durations of forced runs 48795881269 and 48828474530 now in 27-13-SUMMARY.md "Row durations" (longest row 39 min) |
| T-27-52 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-27-SC | Tampering | medium | mitigate | CLOSED | tools/evals/package.json `"zod": "4.6.7"` exact; package-lock.json:2553-2562 integrity identical to the pre-phase lock (zod was already transitive via mutation-server-protocol); no dependencies, no `hasInstallScript` in the lock; every CI install uses `--ignore-scripts` |

## Accepted Risks

| Threat ID | Risk | Why accepted |
|-----------|------|--------------|
| T-27-06 | `errorMessage` changes a thrown text | It only formats text; tests prove messages are byte-identical |
| T-27-19 | A stage keeps a first copy of a different commit | Needs a 48-bit sha prefix collision |
| T-27-27 | Paying for a rerun of an old run set | Not a supported flow; refused before spawn; every paid run needs Lars's yes |
| T-27-33 | Auto mode approves a call outside the v2 allow list | run-slim uses `--permission-mode auto`; the narrower list removes pre-approval, not a deny. Run-time sufficiency is the human item in 27-VERIFICATION.md |
| T-27-48 | A `__proto__` key in parsed JSON | Zod 4.6.7 drops it |
| T-27-SC (27-01..27-12) | npm installs | Those plans added no package |

## Unregistered Flags

None. The only `## Threat Flags` sections (27-08, 27-11, 27-12 SUMMARY) say "None".

## Auditor notes (informational, not threats)

1. `assertBelowRuns` does normalize: `forwardSlashes` calls `path.resolve`, so `..` escapes are refused. The check is
   lexical: a link placed under `<slim root>/runs/` is not resolved; the harness creates that folder itself.
2. IN-11: `forbiddenRules` misses broad scoped grants such as `Edit(**)`; for the ten v2 suites the exact allow-string
   pin catches any widening. A future v3 suite would rely on `forbiddenRules` alone.
3. IN-05: vitest runs code the session writes; inherent to an apply eval, outside T-27-32.
4. T-27-49: the review-fix rounds record only the test-code CompileError total (37, unchanged), not a changed-line list.
5. T-27-SC: zod's provenance attestation was not re-checked online; the locked integrity is unchanged from before the
   phase.
6. S4 (permission checks skipped in the e2e runner): recorded only, out of scope for this phase.
