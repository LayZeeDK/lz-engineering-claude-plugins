---
phase: "23"
slug: "agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-01"
---

# Phase 23 -- Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register built by `gsd-security-auditor` from the `<threat_model>` blocks of all 12 plans (authored at plan time),
verified at HEAD b4f8613 on 2026-12-01. 57 threats: T-23-01 to T-23-45 plus one supply-chain entry per plan
(T-23-SC-01 to T-23-SC-12). block_on: high. Evidence paths are relative to the repo root.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Shipped skill text -> agent session | The doing skills tell an agent to edit files and run the project's test command | Instructions with write and run authority in a user's project |
| Public repo | Skill text, eval records and planning files are published | Maintainer identity, run records, local paths |
| Eval harness -> paid model runs | `tools/evals` starts metered `claude plugin eval` and slim `claude -p` sessions | Spend, shared-machine load |
| Fixture templates -> eval workspaces | Pinned OSS repos are installed into eval workspaces | Third-party code and lockfiles |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-23-01 | Tampering | check-skills input handling | medium | mitigate | `tools/evals/check-skills.ts:208-228`, `:274-278`, `:497-502`; `grade.ts:94-115`, `cases.ts:198-234` throw on malformed input | closed |
| T-23-02 | Repudiation | check-skills rules | high | mitigate | RED baseline at efb6c11 (`23-01-SUMMARY.md:68-150`); 40 tests in `check-skills.test.ts`; mutation shard in `evals-mutation.yml` | closed |
| T-23-03 | Info disclosure | check-skills | high | mitigate | No email literal; imports `publicContact` (`check-cases.ts:36`); allowlist scans clean | closed |
| T-23-SC-01 | Tampering | dependencies | high | transfer | No dependency change in the phase; Stryker audit `22.1-RESEARCH.md:441-442` | closed |
| T-23-04 | Elevation of privilege | lz-red runs commands | high | mitigate | `lz-red/SKILL.md:63-68` (own command, one plain command, never install); reviewer gate `23-AFK-LOG.md:65` | closed |
| T-23-05 | Tampering | lz-red edits | medium | mitigate | `lz-red/SKILL.md:54-61`, `:95-96`; 50 `production-untouched-*` graders | closed |
| T-23-06 | Info disclosure | lz-red text | high | mitigate | Allowlist and ASCII scans; reviewer gate | closed |
| T-23-SC-02 | Tampering | shipped tree | high | mitigate | `git ls-files plugins/lz-tdd`: no manifest or lockfile | closed |
| T-23-07 | Elevation of privilege | lz-tdd-coach | medium | mitigate | `lz-tdd-coach/SKILL.md:7`, `:16-19`, `:24-27`, `:146-147` (never edits); unprimed reviewer | closed |
| T-23-08 | Info disclosure | lz-tdd-coach text | high | mitigate | `check-skills.ts:401-425`; `check-red-references.mjs:622-762` | closed |
| T-23-09 | Tampering | plugin paths | low | mitigate | `check-skills.ts:440-462` resolves `${CLAUDE_PLUGIN_ROOT}` and relative links | closed |
| T-23-SC-03 | Tampering | dependencies | high | mitigate | Nothing installed | closed |
| T-23-10 | Elevation of privilege | lz-tpp runs commands | high | mitigate | `lz-tpp/SKILL.md:52-60`, `:69`; reviewer gate | closed |
| T-23-11 | Repudiation | lz-tpp report line | medium | mitigate | No-shell example `lz-tpp/SKILL.md:94`, `:104`; `check-skills.ts:372-374`; green-line grader | closed |
| T-23-12 | Info disclosure | lz-tpp text | high | mitigate | Scans; reviewer gate | closed |
| T-23-SC-04 | Tampering | dependencies | high | mitigate | Nothing installed | closed |
| T-23-13 | Tampering | lz-refactor public API | high | mitigate | `lz-refactor/SKILL.md:87-88`, `:198-201`, `:237-238` (stop before public API change) | closed |
| T-23-14 | Tampering | lz-refactor behaviour | high | mitigate | `lz-refactor/SKILL.md:70-73`, `:85-87`, `:196-198` | closed |
| T-23-15 | Repudiation | routing labels | medium | mitigate | `check-rgr-routing.mjs:553-563`; evasions M18a/M18b `check-rgr-routing.evasions.mjs:216-233` | closed |
| T-23-16 | Info disclosure | lz-refactor text | high | mitigate | Scans; `check-hygiene.mjs` GREEN | closed |
| T-23-SC-05 | Tampering | dependencies | high | mitigate | Nothing installed | closed |
| T-23-17 | Tampering | variant builder | medium | mitigate | `check-variants.ts:270` execFileSync without shell; `build-variants.mjs:487-493` | closed |
| T-23-18 | Repudiation | variant trees | high | mitigate | workspace `check` builds then verifies; `RUN-GATE.md:65-71`; `check-variants.ts:171-176` | closed |
| T-23-19 | Repudiation | variant minimums | medium | mitigate | `check-variants.ts:150-156`, `:201-204`; tests | closed |
| T-23-SC-06 | Tampering | dependencies | high | transfer | `22.1-RESEARCH.md:441-442` | closed |
| T-23-20 | Info disclosure | docs and manifests | high | mitigate | Scans; `check-hygiene.mjs:146` | closed |
| T-23-21 | Spoofing | README claims | low | mitigate | Reviewer gate `23-07-SUMMARY.md:229-248` | closed |
| T-23-22 | Tampering | smell links | medium | mitigate | Original wording; `check-hygiene.mjs:155-161` | closed |
| T-23-SC-07 | Tampering | dependencies | high | mitigate | Nothing installed | closed |
| T-23-23 | Elevation of privilege | 23-08 paid run | high | mitigate | Lars's pre-approval quoted `23-08-SUMMARY.md:369-372` | closed |
| T-23-24 | Denial of service | 23-08 spend | high | mitigate | Per-unit budget lines `23-08-SUMMARY.md:411-525`; 47.97 of 60 USD | closed |
| T-23-25 | Info disclosure | results files | high | mitigate | `check-cases.ts:84-113`; results files read clean | closed |
| T-23-26 | Tampering | 23-08 measured tree | medium | mitigate | Ref fdf02b4, tree 24fdb3c8 verified; 360/360 (`23-08-SUMMARY.md:180`) | closed |
| T-23-27 | Denial of service | shared machine | medium | mitigate | `eval.ts:164-176`, `:192-207`; `slim.ts:357-388` | closed |
| T-23-28 | Repudiation | figure provenance | medium | mitigate | `23-08-SUMMARY.md:57-81`, `:654` | closed |
| T-23-29 | Repudiation | grading drift | medium | mitigate | `crosscheck` 1038 agree, 0 disagree | closed |
| T-23-SC-08 | Tampering | fixture installs | high | mitigate | Lockfile sha256 `templates.ts:447-451`; slim `--offline` (`slim.ts:72`) | closed |
| T-23-30 | Tampering | templates | medium | mitigate | `templates.ts:117`, `:447-451`, `:397-402`, `:425-427`, `:304-307`; `templates.test.ts:421` | closed |
| T-23-31 | Info disclosure | eval cases | medium | mitigate | `check-cases.ts:84-113` | closed |
| T-23-32 | Denial of service | template builds | low | mitigate | Expected a shared-machine lock check before each template build; `eval.ts:249-250` takes no lock and 23-09 records none | open -- below high threshold (non-blocking) |
| T-23-SC-09 | Tampering | fixture installs | high | mitigate | `templates.ts:245` `npm ci --ignore-scripts` on the checked lockfile | closed |
| T-23-33 | Tampering | lz-tpp prior red | high | mitigate | `lz-tpp/SKILL.md:73-80`; `prior-red-untouched-{edit,write}` max 0 both arms | closed |
| T-23-34 | Tampering | doing by default | medium | accept | AR-01 below | closed |
| T-23-35 | Repudiation | new graders | medium | mitigate | `check-cases.ts:326-366`; `23-10-SUMMARY.md:102` | closed |
| T-23-36 | Info disclosure | eval cases | medium | mitigate | check-cases scan | closed |
| T-23-SC-10 | Tampering | dependencies | high | mitigate | Nothing installed | closed |
| T-23-37 | Tampering | coach boundary | medium | mitigate | `lz-red/SKILL.md:39-42`, `lz-refactor/SKILL.md:47-50`, coach description; quiet boundary cases with `coach-fired` | closed |
| T-23-38 | Repudiation | trigger phrases | medium | mitigate | Phrases present once; 23-12 rerun `after-23-gaps/RESULTS.md:7-14` (caught the Sonnet gap, deferred to 23.1.1) | closed |
| T-23-39 | Info disclosure | eval cases | medium | mitigate | check-cases scan | closed |
| T-23-SC-11 | Tampering | dependencies | high | mitigate | Nothing installed | closed |
| T-23-40 | Elevation of privilege | 23-12 paid run | high | mitigate | Lars "1: OK" to `gaps, cap 55` (`23-AFK-LOG.md:67`, `23-12-SUMMARY.md:463-466`) | closed |
| T-23-41 | Denial of service | 23-12 spend | high | mitigate | Per-unit budget lines; 32.84 of 55 USD | closed |
| T-23-42 | Info disclosure | results files | high | mitigate | check-cases scan; results read clean | closed |
| T-23-43 | Tampering | 23-12 measured tree | medium | mitigate | Ref d1e342f, tree b30c8d89 verified; 280/280 | closed |
| T-23-44 | Denial of service | shared machine | medium | mitigate | Lock code as T-23-27; owner gsd-23-12 | closed |
| T-23-45 | Repudiation | fixture-change rows | medium | mitigate | `(fixture changed 23-09)` labels; Question A ruled; crosscheck 512 agree | closed |
| T-23-SC-12 | Tampering | fixture installs | high | mitigate | As T-23-SC-08 | closed |

*Status: open, closed, open -- below high threshold (non-blocking)*
*Severity: critical > high > medium > low -- only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required), accept (documented risk), transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-01 | T-23-34 | The doing skills edit code and run the tests by default, and never ask permission inside their own step (D-01, D-02; `23-CONTEXT.md:30-38`). Lars approved: "D-01, what a plain question does: OK". Stops on unsafe steps remain (D-02). | Lars | 2026-11-24 |

*Accepted risks do not resurface in future audit runs.*

---

## Auditor notes (closed threats where the plan claims more than the code checks)

1. T-23-04, T-23-10: no check-skills rule asserts the "own command, one plain command, no install" sentence; it is
   present in all three doing skills and was reviewed, so closed at L1. A small check-skills rule would guard it.
2. T-23-38: its guards were plan-time `rg -c` checks, not a committed check.
3. T-23-02, T-23-24, T-23-41: the mutation config has `break: null` (100 owed at milestone end); the budget checks
   used an uncommitted scratch script, evidenced by the recorded per-unit lines.
4. T-23-26, T-23-43: result.json files are not committed; plugin-tree matches rest on the SUMMARY records plus the
   verified hashes.
5. Informational, outside the register: committed planning records hold local absolute paths with the Windows
   account short-name and a Claude session id (for example `23-01-SUMMARY.md:170`). Not an email; not a gap against
   T-23-20.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-01 | 57 | 56 | 1 (low, non-blocking) | gsd-security-auditor |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-01
