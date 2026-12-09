---
phase: "24"
slug: "guards-before-the-port"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-09"
---

# Phase 24 - Security

> Per-phase security contract: threat register, accepted risks, and audit trail. Verdict from the
> gsd-security-auditor agent on fb59e7b1 (SECURED, 16/16 closed); this file records it.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| entry record -> verdict | a hand-written `EVASIONS` entry decides what counts as a pass | test verdicts (integrity) |
| suite -> shipped skill files | each evasion entry mutates plugin text in a temp copy | plugin text (integrity) |
| authored e2e prompt -> public repo | prompt files are committed to a public repository | text; must hold no non-ASCII or foreign address |
| control sample -> working tree | the D-07 email sample exists on disk for one run | a synthetic address (disclosure) |
| copied file -> its other copies | a one-sided edit must fail a check | checker source (integrity) |
| listing text -> skill folders | public README and manifest text must name only shipped skills | public docs (integrity) |
| CI workflow -> repository token | the workflow edit must not widen what the job can do | token scope (privilege) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-24-01 | Tampering | recorded-vs-measured compare in the evasion suite | high | mitigate | `[VERDICT ]` and `[EVADED  ]` both increment failures; controls C1-C3 exit 1 | closed |
| T-24-02 | Tampering | entry shape (missing or misspelled verdict) | medium | mitigate | shape check before every mode, `[SHAPE   ]`, exit 1; control C4 | closed |
| T-24-03 | Tampering | a control edit left in the suite file | medium | mitigate | suite file clean against HEAD; only fcf31567 and 6e863941 touch it | closed |
| T-24-04 | Tampering | `--only <unknown id>` reads GREEN | low | accept in plan; mitigated by WR-02 | 6e863941: unknown or missing id exits 1 with `nothing was run` | closed |
| T-24-05 | Information disclosure | D-07 email control sample | high | mitigate | allowlist-inversion scan of phase files, diffs and commit messages finds only the approved contact; no control file tracked or on disk | closed |
| T-24-06 | Tampering | sweep reaching no file | medium | mitigate | WR-01: no e2e-* dir or an empty dir fails; OK lines print 5 and 4 dirs | closed |
| T-24-07 | Tampering | the two sweep copies drifting | medium | mitigate | both marked regions byte-identical; `copies.test.ts` compares them | closed |
| T-24-08 | Denial of service | false red from git-ignored run output | low | mitigate | per-workspace `SUITE_SKIP_FILES` and skipped run dirs | closed |
| T-24-09 | Tampering | a control file left in an e2e dir | medium | mitigate | `git status --porcelain` empty; no `zz-control` file anywhere | closed |
| T-24-10 | Tampering | a missing copy or marker passing silently | high | mitigate | `read()` has no try/catch; `region()` and `from()` throw; fixture rows pass | closed |
| T-24-11 | Tampering | a filter term hiding drift | medium | mitigate | every term matches a measured difference; one-copy-edit probe per shared part; test in the Stryker hand list | closed (mutation 100 pending CI) |
| T-24-12 | Tampering | skill-list rules that cannot fail | medium | mitigate | `deepEqual` against the folder set; one rename fixture per place and for CHANGELOG | closed |
| T-24-13 | Tampering | stale Evals mutation cache | medium | mitigate | push paths and key cover CHANGELOG.md, nine workspace pathspecs and `.github/workflows/*.yml` | closed |
| T-24-14 | Elevation of privilege | evals-mutation.yml edit | medium | mitigate | only paths, key list and comment changed; `identity.test.ts` keeps asserting read-only token and pinned actions | closed |
| T-24-15 | Information disclosure | test fixtures | low | accept | fixtures hold only skill names and repo text | closed |
| T-24-SC | Tampering | package installs | low | accept | no dependency added, no lockfile changed | closed |

*Status: open, closed, or open below the block_on threshold (non-blocking)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-24-01 | T-24-15 | fixtures use only skill names and file text already in the repository; no email-shaped sample | Claude (plan disposition, auditor confirmed) | 2026-12-09 |
| AR-24-02 | T-24-SC | the phase adds no package; the three package.json changes are `check` script lines only | Claude (plan disposition, auditor confirmed) | 2026-12-09 |

*Accepted risks do not resurface in future audit runs.*

Not registered, noted by the auditor: the shape check accepts `expect: ""` on a caught entry, and an empty label
matches any FAIL line. No entry has an empty `expect` today. Carried to Phase 25, which edits the evasion entries.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-09 | 16 | 16 | 0 | gsd-security-auditor |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-09
