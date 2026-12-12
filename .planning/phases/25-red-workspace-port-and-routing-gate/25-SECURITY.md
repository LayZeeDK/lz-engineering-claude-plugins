---
phase: "25"
slug: "red-workspace-port-and-routing-gate"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-10"
---

# Phase 25 - Security

> Per-phase security contract: threat register, accepted risks, and audit trail. Verdict from the
> gsd-security-auditor agent on 2f6d3cdb (SECURED, 27/27 closed); this file records it.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| committed files -> public repo | ported scripts, baseline captures, eval prompts | text; must hold no foreign address or machine path |
| JSON on disk -> checker | corpus, eval specs, fixtures, run metas read by the ported scripts | parsed data (integrity) |
| evasion suite -> shipped skill files | each entry edits plugin text in a temp copy, then restores | plugin text (integrity) |
| workflow file -> CI mutation scope | shard patterns decide which sources Stryker mutates | coverage claim (integrity) |
| link target -> file system | package-links resolves links found in shipped Markdown | paths (disclosure, traversal) |

---

## Threat Register

| Threat ID | Category | Severity | Disposition | Evidence | Status |
|-----------|----------|----------|-------------|----------|--------|
| T-25-01 | Info disclosure | high | mitigate | allowlist scan over every added line, message and identity in `65fd5d53..HEAD`: only the approved gmail; baselines hold no machine path; email samples built at run time (check-evals.test.ts:57, guard-controls.test.ts:109-110) | closed |
| T-25-02 | Tampering | medium | mitigate | check-evals.ts parses JSON as `unknown`, checks fields, fails naming the file (red 50-96, refactor 42-90, 137-146) | closed |
| T-25-03 | Repudiation | medium | mitigate | zero-mutant `jq -e` step kept (workspace-mutation.yml:84-89); workspace-layout.test.ts requires exactly one red src shard per source | closed |
| T-25-04 | Tampering | medium | mitigate | tests write only under `mkdtempSync(tmpdir())` with cleanup; capture.ts writes only to the folder named on its command line | closed |
| T-25-05 | Repudiation | low | mitigate | no spawn passes a reduced environment (four Node spawns omit `env`, which inherits `process.env`) | closed |
| T-25-06 | Tampering / Info disclosure | medium | mitigate | package-links.ts:89-92 refuses absolute targets with no fs call, 101-119 checks the walk boundary; zero-fs-call legs for UNC, drive-letter and `file:` targets | closed |
| T-25-07 | Repudiation | medium | mitigate | roster.ts:21 `expectedChecks = 120`; test asserts 121 rows with the roster last | closed |
| T-25-08 | Tampering | low | mitigate | a git failure in package-links becomes a FAIL row (shipped-tree.ts:149-158, tested) | closed |
| T-25-09 | Tampering | medium | mitigate | corpus parsed as `unknown`; invalid JSON gives ERROR and exit 2 (check-rgr-routing.test.ts:52-70) | closed |
| T-25-10 | Repudiation | high | mitigate | at 74e9ac22 gate, evasion and `--list` outputs byte-identical to `baseline/before`; `baseline/ported` equals `before` on all 7 outputs | closed |
| T-25-11 | Repudiation | medium | mitigate | floor and hop predicates defined once and imported by their tests; the plan's restatement `rg` exits 1 at HEAD | closed |
| T-25-12 | Tampering | low | accept | `RGR_ROUTING_ROOT` set only by the evasion runner and one test; the gate writes no file | closed (accepted) |
| T-25-13 | Tampering | high | mitigate | evasion runner restores every edited file in `finally`, verifies by sha, reports RESTORE failures, runs a final gate; tested including a throwing runner | closed |
| T-25-14 | Repudiation | medium | mitigate | `refusal` (shape and `--only` checks) runs before every mode; guard-controls C4 passes | closed |
| T-25-15 | DoS | low | accept | temp plugin copy removed on process exit (check-rgr-routing.evasions.ts:78) | closed (accepted) |
| T-25-16 | Tampering | medium | mitigate | grading reads JSON as `unknown`, refuses a meta without boolean `routing_table_read` (grade.ts:147-176, tested) | closed |
| T-25-17 | Spoofing | low | mitigate | selfcheck-routing checks the imported names at run time and fails naming the missing export | closed |
| T-25-18 | DoS | medium | mitigate | builders throw `BuildFailure`; only the guarded entry sets `exitCode`; import legs tested | closed |
| T-25-19 | Tampering | medium | mitigate | builder tests write only under a removed temp root | closed |
| T-25-20 | Repudiation | high | mitigate | shape.ts rejects empty or blank `expect` and `ceiling`; guard-controls C5 edits a real copy and passes | closed |
| T-25-21 | Repudiation | medium | mitigate | F4b, M10b, M11c ceilings measured to evade at HEAD; a ceiling the gate starts catching fails the suite (M11b became caught by the CR-01 fix; M11c replaces it) | closed |
| T-25-22 | Tampering | medium | mitigate | gate on the shipped tree: 180 PASS, 0 FAIL, asserted in check-rgr-routing.test.ts | closed |
| T-25-23 | Repudiation | low | mitigate | reviewer-B finding 1 recorded beside the floor table (floors.ts:94-97) and as FUT-RED-ASKS in REQUIREMENTS.md | closed |
| T-25-24 | Tampering | medium | mitigate | under `evals/` only `routing/routing-c10/` (4 files, 4b5dd50a) changed | closed |
| T-25-25 | Tampering | high | mitigate | `git diff --stat 850c9cba HEAD -- plugins` empty; positive control on an older commit prints a diffstat | closed |
| T-25-26 | Elevation of privilege | medium | mitigate | no `claude -p` call added outside comments; selfcheck runs only `--dry-run` ("Zero spend") | closed |
| T-25-SC | Tampering | low | accept | no lockfile changed; workflow diffs change file lists and mutation rows only, pinned SHAs and `persist-credentials: false` kept | closed (accepted) |

---

## Accepted Risks Log

| Threat | Risk accepted | Why |
|--------|---------------|-----|
| T-25-12 | an env var points the gate at another root | only the suite and one test set it, and the gate only reads |
| T-25-15 | a killed suite run leaves a temp copy behind | the copy sits in the OS temp folder and is removed on normal exit |
| T-25-SC | supply chain of the workspace dev dependencies | no dependency or lockfile changed in this phase |

---

## Security Audit Trail

| Date | Auditor | Commit | Result |
|------|---------|--------|--------|
| 2026-12-10 | gsd-security-auditor | 2f6d3cdb | SECURED, 27/27 closed, no unregistered flags |

Notes from the audit (non-blocking): T-25-05's plan wording says every spawn passes `env`, but four inherit it by
omission, with the same effect; T-25-11's check is the plan's one-time `rg`, not a standing guard; T-25-22's row count
is 180, not the plan's 174, because the review fixes added rules.

---

## Sign-Off

- [x] All threats have a disposition and evidence
- [x] Accepted risks logged
- [x] threats_open: 0
- [x] status: verified
