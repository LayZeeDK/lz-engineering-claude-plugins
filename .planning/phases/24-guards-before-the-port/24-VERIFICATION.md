---
phase: 24-guards-before-the-port
verified: 2026-12-09T20:00:00Z
status: passed
score: 4/4 must-haves verified
covered_files:
  - .claude/skills/tddux-red-workspace/check-evals.mjs
  - .claude/skills/tddux-red-workspace/package.json
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs
  - .claude/skills/tddux-refactor-workspace/check-evals.mjs
  - .claude/skills/tddux-refactor-workspace/package.json
  - .github/workflows/evals-mutation.yml
  - .planning/phases/24-guards-before-the-port/24-01-PLAN.md
  - .planning/phases/24-guards-before-the-port/24-01-SUMMARY.md
  - .planning/phases/24-guards-before-the-port/24-02-PLAN.md
  - .planning/phases/24-guards-before-the-port/24-02-SUMMARY.md
  - .planning/phases/24-guards-before-the-port/24-03-PLAN.md
  - .planning/phases/24-guards-before-the-port/24-03-SUMMARY.md
  - tools/evals/copies.test.ts
  - tools/evals/identity.test.ts
  - tools/evals/package.json
covered_digest: "v4:sha256:22150d973bdb2a3ca5ecef7600f2b1c245326248bb6d60985847ef12c97fda8b"
behavior_unverified: 0
overrides_applied: 0
re_verification: false
---

# Phase 24: Guards before the port Verification Report

**Phase Goal:** Before any script is ported or any evasion closed, every recorded count and every copy the port touches has a check that fails when it goes stale.
**Verified:** 2026-12-09
**Status:** passed (one item, mutation score 100, is pending CI and is not counted as passed or failed here)
**Re-verification:** No, initial verification

The verifier edited no repository file. Every "mutate and run" control below ran against a scratch copy of HEAD
(`git archive` into the session scratchpad), never the working tree. `git status` after verification shows only the
four pre-existing untracked or modified `.planning` entries.

## Goal Achievement

### Observable Truths (the four ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The evasion suite exits non-zero when a recorded open evasion becomes caught | VERIFIED | Real suite exit 0, `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained`. Scratch controls C1-C4, C6 below all exit 1 naming the entry. Code read at `check-rgr-routing.evasions.mjs` 616-636 and 701-732. |
| 2 | Every copied file has one source or a test that fails when copies differ; editing one copy alone turns `npm run check` red | VERIFIED | `copies.test.ts` and its 25 rows pass; 8 scratch one-copy edits each exit 1 naming the file. The test is in the `tools/evals` `check` hand list (see observation 1 in Gaps Summary). |
| 3 | `npm run check` in each workspace runs the e2e sweep; a non-ASCII byte or foreign email in an e2e prompt fails it | VERIFIED | Both `check` chains end in `node check-evals.mjs`; both `npm.cmd run check` exit 0; scratch controls: non-ASCII exit 1 and foreign email exit 1 in each workspace, approved contact exit 0. |
| 4 | Skill list written once; other places checked against it; renaming a skill in one place fails a test | VERIFIED | `identity.test.ts` reads the `plugins/tddux/skills` folders as the one source; 32 rows pass; 7 scratch rename controls each exit 1 naming the place. |

**Score:** 4/4 truths verified (0 present, behavior-unverified)

### Criterion 1 commands and output

| Command | Output |
|---------|--------|
| `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` | exit 0; `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained` |
| same, `--list` | `33 entries -- 22 caught, 8 open, 3 ceiling.` |
| Scratch C1: M6 given E1's mutation, kept `verdict: "open"`, `--only M6` | exit 1; `[VERDICT ] M6 (OPEN-8c) -- recorded open, measured caught: the gate now catches this entry; ...` |
| Scratch C2: E1 recorded as open, `--only E1` | exit 1; `[VERDICT ] E1 (closed) -- recorded open, measured caught ...` |
| Scratch C3: net-zero swap (E1 open, M6 ceiling), full suite | exit 1; `[VERDICT ] E1 ...`; `SUMMARY: EVASIONS RED -- 1 problem(s); 21 CAUGHT, 8 OPEN, 4 unclosable CEILING` (count unchanged at 8 OPEN, so the old count ratchet could not see it) |
| Scratch C4: M6 verdict line removed | exit 1; `[SHAPE   ] M6 -- verdict undefined is not one of caught, open, ceiling`; `nothing was run` (no `baseline gate:` line) |
| Scratch C6: M6 verdict misspelled, `--list` | exit 1; `[SHAPE   ] M6 -- verdict "opne" ...` (the shape check runs before `--list`) |

The caught-evades direction (`[EVADED  ]`) is the pre-existing branch, read in code (lines 734-746), not re-run.
The ratchet is gone: `EXPECTED_OPEN` and `[RATCHET` do not appear in the file.

### Criterion 2 commands and output

Real tree: `node --test tools/evals/copies.test.ts tools/evals/identity.test.ts tools/evals/stryker-base.test.ts` exit 0,
58 pass, 0 fail. `npx.cmd tsc --noEmit -p tools/evals/tsconfig.json` exit 0.

Independent measurement of same-named tracked files across the three trees (hashes after line-ending normalisation)
matches the D-03 table: only `scaffold-phrases.mjs`, `tsconfig.json` and `tsconfig.tools.json` are byte-identical; every
other shared name is a near-copy with a row, or unrelated content with none. No shared name is unclassified.

Scratch controls (copy of HEAD, `@muirjs/madrox-node-test` replaced by a local stand-in `muirTestEach`; baseline 57 pass, 0 fail):

| Edit | Exit | Failing test and message |
|------|------|--------------------------|
| red `scaffold-phrases.mjs` appended a line | 1 | `... agree on their shared part`: `.claude/skills/tddux-refactor-workspace/tools/lib/scaffold-phrases.mjs drifted from ...red...` |
| refactor `tsconfig.json` `"strict": true` changed to false | 1 | `tsconfig.json ... drifted` |
| refactor `check-evals.mjs` region: `\|\| []` changed to `?? []` | 1 | `check-evals.mjs ... drifted` |
| refactor `check-evals.mjs` begin marker renamed | 1 | `check-evals.mjs` row fails (region throws) |
| red `extract-samples.mjs` `statSync` changed to `lstatSync` in the shared region | 1 | row fails naming `extract-samples.mjs` |
| `tools/evals/stryker.config.ts` extra line | 1 | `tools/evals/stryker.config.ts drifted from ...red...` |
| refactor `package.json` `engines.node` changed | 1 | the `package.json` shared-engines test fails |
| refactor `section-body.mjs` non-comment line changed | 1 | `section-body.mjs ... drifted` |

The `check` script of `tools/evals/package.json` lists `copies.test.ts` by name right after `stryker-base.test.ts`; no glob.

### Criterion 3 commands and output

| Command | Output |
|---------|--------|
| `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | exit 0; last line `check-evals: OK - 24 queries ... 31 authored file(s) across 5 suite dir(s) (e2e-*) swept ...` |
| `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` | exit 0; last line `check-evals: OK - 30 queries ... 79 authored file(s) across 4 suite dir(s) (e2e-*) swept ...` |
| `diff` of the two `// shared e2e sweep` regions | exit 0, no output (byte-identical, non-empty) |
| Scratch: red `e2e-rgr-srvx/prompts/zz-control.md` with one non-ASCII byte | exit 1; `check-evals: FAIL - ... contains a non-ASCII byte (> 0x7F)` |
| Scratch: same file with a foreign email-shaped token (assembled from parts, reserved `.invalid` domain) | exit 1; `... contains a disallowed email-shaped token` |
| Scratch: same file with the approved public contact | exit 0 (allowlist, not a blanket ban) |
| Scratch: same three in refactor `e2e-gilded-rose/prompts/zz-control.md` | exit 1, exit 1, exit 0 |
| Scratch: refactor `e2e-reference/aggregate.json` holding a non-ASCII byte | exit 0 (git-ignored rollup skipped, as designed) |

`e2e-rgr-srvx`, skipped by the old red sweep, is now reached (5 dirs).

### Criterion 4 commands and output

Scratch controls (same stand-in setup), each a rename of `tddux-coach` to `tddux-guide` in one place:

| Place | Exit | Failing test |
|-------|------|--------------|
| README.md (first occurrence) | 1 | `README.md names exactly the skill folders` |
| README install bullet only | 1 | `README install bullets names exactly the skill folders` (plus whole-file rule and rename fixture) |
| README `## What ... does` heading only | 1 | `README section headings names exactly the skill folders` |
| `plugins/tddux/README.md` | 1 | `plugins/tddux/README.md names exactly the skill folders` |
| `.claude-plugin/marketplace.json` | 1 | `marketplace.json names exactly the skill folders` |
| `plugins/tddux/.claude-plugin/plugin.json` | 1 | `plugin.json names exactly the skill folders` |
| CHANGELOG.md, every occurrence | 1 | `CHANGELOG.md names every skill folder` |

The hardcoded four-name list is gone from `identity.test.ts`; the folder read is `readdirSync(join(repo, 'plugins', 'tddux', 'skills'), ...)`.
Other repo files that mention `tddux-coach` are routing references in skill text, eval graders and per-skill contract data, not listings.

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` | VERIFIED | 33 entries with `verdict`; shape check, compare, ratchet removed |
| both `check-evals.mjs` files | VERIFIED | marked shared region, byte-identical |
| both workspace `package.json` | VERIFIED | `check` ends `&& node check-evals.mjs` |
| `tools/evals/copies.test.ts` | VERIFIED | 9 groups, fixture rows, `region` throws on a missing marker, `package.json` rule |
| `tools/evals/package.json` | VERIFIED | `copies.test.ts` in the hand list |
| `tools/evals/identity.test.ts` | VERIFIED | folder-set guard, CHANGELOG subset, fixture rows |
| `.github/workflows/evals-mutation.yml` | VERIFIED | `rg -o` count of the nine workspace pathspecs is 18 (push paths and key list); `CHANGELOG.md` in both; `git ls-files` over the nine pathspecs gives 18 files |

### Key Link Verification

| From | To | Status | Details |
|------|----|--------|---------|
| red `package.json` check | evasions suite | CONNECTED | `... && node tools/check-rgr-routing.evasions.mjs && ...` |
| both workspace `package.json` check | `check-evals.mjs` | CONNECTED | last step; both runs exit 0 |
| `tools/evals/package.json` check | `copies.test.ts` | CONNECTED | named in the list |
| `copies.test.ts` | red and refactor `check-evals.mjs` region | CONNECTED | scratch region edit fails the row |
| `identity.test.ts` | `plugins/tddux/skills` | CONNECTED | `readdirSync` is the expected set for every row |
| `evals-mutation.yml` | workspace copies | CONNECTED | pathspecs in `paths` and in the key `git ls-files` |

### Data-Flow Trace (Level 4)

Not applicable: no rendered or dynamic-data artifact; all deliverables are checks.

### Behavioral Spot-Checks and Probes

The controls above are the behavioral evidence for every behavior-dependent truth (a check that must fail on a stale
record). Probe execution: no `probe-*.sh` declared or present; skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| GATE-01 | 24-01 | Evasion suite fails when a recorded open evasion becomes caught | SATISFIED | criterion 1 controls |
| PORT-06 | 24-03 | Copied files have one source or a failing-on-drift test | SATISFIED | criterion 2 controls; classification re-measured |
| PORT-08 | 24-02 | e2e prompt sweep runs in each workspace `npm run check` | SATISFIED | criterion 3 |
| SRC-01 | 24-03 | Skill list written once; others generated or checked | SATISFIED | criterion 4 |

All four IDs from the PLAN frontmatter match REQUIREMENTS.md (lines 28, 33, 40, 68) and the traceability table maps
each to Phase 24. No orphaned requirement: no other ID is mapped to Phase 24. Bookkeeping left for the orchestrator:
REQUIREMENTS.md still shows these four as `[ ]` / `Pending`, and the ROADMAP.md plan checkboxes for 24-01 to 24-03 are unticked.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| changed files (6 scanned) | - | TBD / FIXME / XXX / TODO / HACK | none | `rg` exit 1, no marker |
| changed files and the three SUMMARYs | - | non-ASCII byte; email-shaped token other than the approved gmail | none | both scans exit 1 (clean); every commit since phase start carries the approved identity |

### Pending CI (not counted as passed or failed)

- Mutation score 100 for the test-code row on `copies.test.ts` and `identity.test.ts`, and a green Evals check run on
  PR #5: measured in CI by the orchestrator. Stryker and the full `tools/evals` `npm run check` were not run here
  (shared machine). The roadmap allows a phase to close below 100; the milestone may not.

### Human Verification Required

None.

### Gaps Summary

No gaps. Observations, none blocking:

1. Criterion 2 is met through the `tools/evals` `check` (and Evals check CI), where `copies.test.ts` is listed. A
   workspace's own `npm run check` does not run that test, so editing one workspace copy leaves that workspace's check
   green and turns the `tools/evals` check red. This is the plan's stated design (24-RESEARCH Pitfall 6).
2. A swap between `open` and `ceiling` alone (both still evading) is not measurable and stays green (24-01 SUMMARY,
   notes). Only caught versus not caught is measured, which is what the criterion states.
3. `--only <unknown id>` visits nothing and prints GREEN (accepted threat T-24-04; `npm run check` never passes `--only`).
4. The verifier's `copies` and `identity` controls used a local stand-in for `muirTestEach`, because the dependency
   folder is unreadable from the shell here. The assertions run are the committed ones; the stand-in only fans a table
   into `test()` calls. The real-tree run with the real package passes 58 of 58.

---

_Verified: 2026-12-09_
_Verifier: Claude (gsd-verifier)_
