---
phase: 28-one-source-for-the-step-ownership-paragraph
audited: 2026-12-12
head: 4cdc1849
status: SECURED
asvs_level: 1
block_on: high
threats_total: 16
threats_closed: 16
threats_open: 0
unregistered_flags: 0
---

# Phase 28: One source for the step-ownership paragraph - Security Audit

**Closed:** 16/16 | **Open:** 0/16 | **ASVS Level:** 1 (defaults; no `security` block in .planning/config.json, so
block_on is high)

Audit by the `gsd-security-auditor` agent at HEAD 4cdc1849, which equals origin/gsd/tddux-0.1.1. The agent has no Write
tool, so the orchestrator saved its returned report here. The audited range is f3796b70..4cdc1849: 44 commits, taken
after the code review and instruction review fix rounds.

The register is the union of the `<threat_model>` blocks in 28-01..28-03-PLAN.md: T-28-01 to T-28-15, plus T-28-SC.
T-28-SC appears in all three plans with the same accept disposition and is counted once. Evidence is file:line at
4cdc1849.

## Local checks run by the auditor (Node.js v26.13.0)

| Check | Result |
|-------|--------|
| `node --test` drift.test.ts, context-edits.test.ts, check-rgr-routing.test.ts, check-rgr-routing.evasions.test.ts | 48 pass, 0 fail |
| `node --test tools/evals/port-cases.test.ts` | 41 pass, 0 fail (the `routing` suite byte-for-byte leg passes) |
| `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts` | exit 0, 206 rows, 0 FAIL; 7 `[cls-05] ask-class drift` PASS rows and the registry row PASS; description rows 1507 / 1073 / 1510 |
| `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts` | EVASIONS GREEN -- 39 CAUGHT, 0 OPEN, 7 CEILING, 0 unexplained; CLS5 CAUGHT |
| `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | exit 0, 861 pass, 0 fail; check-evals OK, 35 authored files across 5 e2e-* dirs swept |
| `node tools/evals/check-skills.ts` | OK - 4 skills, 9 example lines, 6 grader definitions |

No Stryker run, no full tools/evals check, no `claude` command.

## Pushed-commit evidence (T-28-05, T-28-12, T-28-15)

- f3796b70..4cdc1849 holds 44 commits. The author and committer of all 44 are the approved gmail and nothing else, and
  `git config user.email` prints it.
- Email-shaped tokens, found by allowlist inversion with every token listed:
  - The phase diff (3891 lines) holds none, and the commit message bodies hold none.
  - The identity fields hold only the approved gmail, 88 times (44 x 2).
  - The other `@` tokens in added lines are the milestone labels `tddux@0.1.0` and `tddux@0.1.1` and a bare `@`; none
    is an address.
  - A control line with an address in it is extracted by the pattern, so the pattern works.
  - At HEAD the phase folder holds only the approved gmail, 3 times, in the plans' scan command.
- There is no non-ASCII byte in the diff, the commit messages or the phase folder; a control line with one is caught.
  No message carries AI attribution.
- `git ls-remote origin` shows that only refs/heads/gsd/tddux-0.1.1 (4cdc1849) contains the phase's first commit,
  3fe58db8. No other head and no tag contains it.

## Paid-run evidence (T-28-09, T-28-13)

- `git log f3796b70..HEAD -- evals/results` is empty (exit 1). The same command on evals/tddux/routing lists a commit,
  so the command works.
- No file under evals/results is newer than the phase start, and `git status --porcelain -- evals` is empty.
- evals/tddux/routing-forced does not exist, and no run folder under D:/tmp/slim-claude-p is newer than the phase
  start.
- The only evals/ changes are the twelve generated files of routing-c11, routing-c12 and routing-c13: a prompt and
  three graders each.

## CI evidence (read by the auditor with `gh run view`)

| Run | Workflow | Event | Head | Conclusion |
|-----|----------|-------|------|------------|
| 48882256964 | Workspace mutation | workflow_dispatch | a0755d12 (28-01 last) | success, 15/15 jobs |
| 48882257471 | Evals check | push | a0755d12 | success |
| 48882257560 | Evals mutation | push | a0755d12 | success |
| 48882257609 | Names check | push | a0755d12 | success |
| 48895382471 | Workspace mutation | workflow_dispatch | 1776d1ed (28-02 last) | success, 15/15 jobs |
| 48895387417 | Evals mutation | workflow_dispatch | 1776d1ed | success, 10/10 jobs |
| 48895383778 | Evals check | push | 1776d1ed | success |
| 48895383987 | Names check | push | 1776d1ed | success |
| 48903173258 | Names check | push | fd8c0693 (28-03) | success |
| 48931097810 | Workspace mutation | workflow_dispatch | 5b33e585 (last code commit) | success, 15/15 jobs |
| 48931100867 | Evals mutation | workflow_dispatch | 5b33e585 | success, 10/10 jobs |
| 48931088976 | Evals check | push | 5b33e585 | success |

On HEAD 4cdc1849, Evals check (push and pull_request) and Names check succeeded. The forced Workspace mutation run
48936499921 and the forced Evals mutation run 48936502378 were still queued at audit time (05:36Z); the orchestrator
reads them before the phase closes (see VERIFICATION). Break is 100 in all three stryker.base.ts files. The phase
changed no stryker config, workflow, threshold or Stryker disable comment.

## Threat Register

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-28-01 | Tampering | medium | mitigate | CLOSED | drift.ts:135-157 (`driftOf`: MISSING, EXTRA, OWNER, DANGLING); :217-229 (`askClassDrift`, one row per router copy); check-rgr-routing.ts:21, :60. Controls in drift.test.ts: :110, :364, :166, :79, :91, :175, :259. drift.test.ts runs in the red `check` script; gate GREEN with 7 drift PASS rows |
| T-28-02 | Repudiation | medium | mitigate | CLOSED | Rows come from `context.routerSurfaces` (drift.ts:219). FAIL rows, never skips: absent or unparsed source (:165-175); source failure, missing omission list or unparsed copy (:184-194); an omission key naming no router copy (:220, :225); registry row (:206-215). Fixture legs drift.test.ts:385, :398, :416, :449; evasion entry CLS5 CAUGHT |
| T-28-03 | Denial of service | low | mitigate | CLOSED | drift.ts:106 holds the rule's only regex, `/\bis \(([a-z])\)/`: a fixed literal with one character class and no nested quantifier. Token matching is `covers` (case-routing.ts:30-34, `String.includes`); the sentence split reuses `sentenceChunks` (drift.ts:7, :92) |
| T-28-04 | Repudiation | medium | mitigate | CLOSED | Forced Workspace mutation 48882256964 (workflow_dispatch on a0755d12, 15/15 jobs success); 28-01-SUMMARY.md:158-177 gives every row by name at 100.00 |
| T-28-05 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-28-06 | Tampering | medium | mitigate | CLOSED | Diff gates measured; F4 anchor in 3 tables, M12 anchor once; description rows 1507/1073/1510; every SKILL.md frontmatter block byte-identical to f3796b70; no manifest change; check-skills OK; gate, evasions (39/0/7) and drift guard GREEN. The D-07 review ran eight rounds over the later shipped commits (28-INSTRUCTION-REVIEW.md, status closed) |
| T-28-07 | Tampering | low | mitigate | CLOSED | selfcheck-routing GREEN ("13 cases map one-to-one to prompts"); port-cases.test.ts:531-539 regenerates the committed `routing` suite byte-identical; Evals check runs it (evals-check.yml:70) |
| T-28-08 | Information disclosure | medium | mitigate | CLOSED | check-evals.ts:222-239 (email allowlist); :241-310 sweep every e2e-* dir for non-ASCII bytes and email tokens, in the red `check` script; the auditor's whole-diff scan is clean |
| T-28-09 | Elevation of privilege | high | mitigate | CLOSED | Paid-run evidence; 28-02-SUMMARY.md:262-263, 28-03-SUMMARY.md:154-155, 28-REVIEW-FIX.md:168-169 and 28-INSTRUCTION-FIX.md record that no `claude` command ran |
| T-28-10 | Tampering | low | accept | CLOSED (accepted) | Each of the three prompts is one plain sentence with no file pointer or instruction; `allowed_tools: [Read, Glob, Grep, Skill]`. See Accepted Risks |
| T-28-11 | Repudiation | medium | mitigate | CLOSED | Forced Workspace mutation 48895382471 (15/15) and forced Evals mutation 48895387417 (10/10) on 1776d1ed; re-runs on 5b33e585 (48931097810, 48931100867); 28-02-SUMMARY.md:184-215 gives every row by name |
| T-28-12 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence |
| T-28-13 | Elevation of privilege | high | mitigate | CLOSED | 28-EVAL-PROPOSAL.md is a proposal only; case files are created only after Lars's yes; one numbered `Blocked on Lars` item names arms, cases, models, sessions and cost. No routing-forced folder and no run folder exist |
| T-28-14 | Repudiation | medium | mitigate | CLOSED | 28-EVAL-PROPOSAL.md labels the cost an estimate and cites RESULTS.md lines with the arithmetic; the reading rule is written down, and no run exists yet |
| T-28-15 | Information disclosure | high | mitigate | CLOSED | Pushed-commit evidence; 28-EVAL-PROPOSAL.md has no non-ASCII byte and no email token |
| T-28-SC | Tampering | low | accept | CLOSED (accepted) | The only package.json change is the red `check` script line, which adds drift.test.ts and context-edits.test.ts. No lockfile, dependency, stryker config or workflow changed |

## Accepted Risks

| Threat ID | Risk | Why accepted |
|-----------|------|--------------|
| T-28-10 | Prompt-injection-shaped text in an eval prompt | The prompts are the three plain RED-01 requests, with no file pointer and no instruction; nothing runs them without Lars's yes |
| T-28-SC | npm/pip/cargo installs | None of the three plans added or installed a package |

Both risks were accepted at plan time in the 28-01..28-03 threat models; the auditor checked that the stated
conditions hold.

## Unregistered Flags

None. No 28 SUMMARY has a `## Threat Flags` section. The added code makes no process, network or file-write call. The
test-support module routing-gate/context-edits.ts escapes every pattern it builds with `escapeRegExp`
(context-edits.ts:22, :36), and only test files import it.

## Auditor notes (informational, not threats)

1. The forced mutation runs on HEAD were pending at audit time; the last completed forced pair at 100 is on 5b33e585.
2. The shipped diff covers five files; WR-02 (d5dfbf04) added three-laws-and-test-selection.md after 28-03-SUMMARY's
   SC3 record (four files). Every frontmatter block is still byte-identical.
3. The last shipped commit, 2c4388a0 (round 8 fix for IR-50, six lines in tddux-red/SKILL.md), was not reviewed again;
   28-INSTRUCTION-REVIEW.md closes the loop at round 8.
4. 28-EVAL-PROPOSAL.md disagreed with itself after 0812ccb5 (88 vs 72 sessions); the orchestrator reconciled it after
   this audit.
5. ws-refactor ($0.138 per run) is dearer than base-refactor ($0.130); the proposal's high end moves accordingly.
6. IR-11 (two registries) and IR-13 (closed registry) are recorded for the milestone round.

## Security Audit

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-12 | 16 | 16 | 0 | gsd-security-auditor |
