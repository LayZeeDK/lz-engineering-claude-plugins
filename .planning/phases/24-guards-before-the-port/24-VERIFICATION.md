---
phase: 24-guards-before-the-port
verified: 2026-12-09T21:00:00Z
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
covered_digest: "v4:sha256:80da5d5de3c0d06ce024dd2b576770ca3ff0f65bedd8ee8a8f185f96c8b05e8d"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 4/4
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 24: Guards before the port Verification Report

**Phase Goal:** Before any script is ported or any evasion closed, every recorded count and every copy the port touches has a check that fails when it goes stale.
**Verified:** 2026-12-09 (HEAD fb59e7b1)
**Status:** passed (mutation score 100 is pending CI on PR #5 and is counted neither as passed nor failed here)
**Re-verification:** Yes, after the five code-review fix commits (92f234a5, 6e863941, 1cb7cee5, aa5e9dee, 3a8460e0)

The verifier edited no repository file. Every mutate-and-run control ran on a scratch `git archive` copy of HEAD, never
on the working tree; `git status` afterwards shows only the five pre-existing `.planning` entries. Stryker and the full
`tools/evals` `npm run check` were not run.

## Goal Achievement

### Observable Truths (the four ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The evasion suite exits non-zero when a recorded open evasion becomes caught | VERIFIED | Real suite exit 0, `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained`. Scratch: E1 recorded open (with a ceiling reason), `--only E1` exit 1, `SUMMARY: EVASIONS RED -- 1 problem(s); 0 CAUGHT, 1 OPEN, ...`. WR-02: `--only NOPE` and bare `--only` now exit 1. |
| 2 | Every copied file has one source or a test that fails when copies differ; editing one copy alone turns the check red | VERIFIED | `copies.test.ts` passes on the real tree; 9 scratch one-copy edits each exit 1 naming the file (table below), including the two WR-03 cases and the new `check-evals.mjs` shared eval checks region. |
| 3 | `npm run check` in each workspace runs the e2e prompt sweep; a non-ASCII byte or foreign email in an e2e prompt fails it | VERIFIED | Both `npm.cmd --prefix <ws> run check` exit 0 and end in `check-evals: OK ... swept`. Scratch controls: non-ASCII exit 1 and foreign email exit 1 in each workspace, approved contact exit 0. WR-01: empty `e2e-*` folder and no `e2e-*` folder both exit 1 in each workspace. |
| 4 | Skill list written once; other places checked against it; renaming a skill in one place fails a test | VERIFIED | `identity.test.ts` reads the `plugins/tddux/skills` folders as the one source; 5 scratch rename controls each exit 1 naming the place; the WR-05 runtime checks fail on a wrong manifest shape. |

**Score:** 4/4 truths verified (0 present, behavior-unverified)

### Real-tree commands (HEAD fb59e7b1)

| Command | Output |
|---------|--------|
| `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` | exit 0; `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained` |
| same, `--list` | `33 entries -- 22 caught, 8 open, 3 ceiling.` |
| same, `--only NOPE` | exit 1; `SUMMARY: EVASIONS RED -- --only NOPE names no entry; nothing was run` |
| same, bare `--only` | exit 1; `SUMMARY: EVASIONS RED -- --only (no id) names no entry; nothing was run` |
| same, `--only E1` | exit 0; `SUMMARY: EVASIONS GREEN -- 1 CAUGHT, 0 OPEN, 0 unclosable CEILING, 0 unexplained` (a valid id still runs) |
| `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | exit 0; last line `check-evals: OK - 24 queries ... 31 authored file(s) across 5 suite dir(s) (e2e-*) swept for non-ASCII bytes and disallowed email-shaped tokens` |
| `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` | exit 0; last line `check-evals: OK - 30 queries ... 79 authored file(s) across 4 suite dir(s) (e2e-*) swept ...` |
| `node --test copies.test.ts identity.test.ts stryker-base.test.ts` (from `tools/evals`) | exit 0; `tests 62`, `pass 62`, `fail 0` |
| `npx.cmd tsc --noEmit -p tools/evals/tsconfig.json` | exit 0, no output |
| `node .../gsd-tools.cjs query verification.status <phase_dir> --pick status` | `passed`, exit 0 |

The ratchet stays gone: `EXPECTED_OPEN` and `[RATCHET` do not occur in the evasion suite.

### Scratch controls (copy of HEAD; the table-test package replaced by a local stand-in that fans a table into `test()` calls)

Baselines on the scratch copy first: copies + identity tests exit 0, both `check-evals.mjs` exit 0, evasion suite exit 0.
Every row below ran as a mutation of one place, one run, then the file was restored.

| Control | Review item | Exit | Observed failure |
|---------|-------------|------|------------------|
| E1 recorded `open` plus a ceiling reason, `--only E1` | GATE-01 | 1 | `EVASIONS RED -- 1 problem(s); 0 CAUGHT, 1 OPEN` (recorded open, measured caught) |
| `--only NOPE` | WR-02 | 1 | `names no entry; nothing was run` |
| bare `--only` | WR-02 | 1 | `--only (no id) names no entry` |
| `--only E1` unmodified | WR-02 | 0 | still runs |
| empty `e2e-zz-control-empty` folder, red | WR-01 | 1 | `holds no authored .json or .md file` |
| empty `e2e-zz-control-empty` folder, refactor | WR-01 | 1 | same message |
| `isSweptSuiteDir` matches nothing, red | WR-01 | 1 | `found no e2e-* suite dir; ... (a SKIP is not a pass)` |
| `isSweptSuiteDir` matches nothing, refactor | WR-01 | 1 | same message |
| e2e prompt with an accented letter (red, refactor) | PORT-08 | 1, 1 | `contains a non-ASCII byte (> 0x7F)` |
| e2e prompt with a foreign email-shaped token on the reserved `.invalid` domain (red, refactor) | PORT-08 | 1, 1 | `contains a disallowed email-shaped token` |
| e2e prompt with the approved public contact (red) | PORT-08 | 0 | allowlist, not a blanket ban |
| refactor `fail()` loses `process.exit(1);` | WR-03 | 1 | `tddux-refactor-workspace/check-evals.mjs drifted from ...red.../check-evals.mjs` |
| refactor `extract-samples.mjs` `result.status === 0` becomes `!== 1` | WR-03 | 1 | `extract-samples.mjs drifted from ...` |
| red `check-evals.mjs` clause (4) `b > 0x7f` becomes `b > 0xff` | WR-03 | 1 | `check-evals.mjs drifted from ...` |
| refactor `check-evals.mjs` clause (1) `!Array.isArray(data)` edited | WR-03 | 1 | `check-evals.mjs drifted from ...` |
| refactor `isSweptSuiteDir` prefix changed (sweep region) | WR-03 | 1 | `check-evals.mjs drifted from ...` |
| red `extract-samples.mjs` tail marker line edited | WR-03 | 1 | the extract-samples row fails |
| red `scaffold-phrases.mjs` one line changed | PORT-06 | 1 | `scaffold-phrases.mjs drifted from ...` |
| refactor `tsconfig.json` `"strict": true` to false | PORT-06 | 1 | `tsconfig.json drifted from ...` |
| `tools/evals/stryker.config.ts` extra non-comment property | PORT-06 | 1 | `stryker.config.ts drifted from ...` |
| same file, comment-only change | PORT-06 | 0 | stays green by design (`withoutLines` drops comment lines from the shared part) |
| `field(marketplace, 'plugins')` read as `'name'` in `identity.test.ts` | WR-05 | 1 | `the marketplace carries the TDDux identity and migrates the old plugin name` fails |
| `plugins` in `marketplace.json` turned into an object | WR-05 | 1 | the same test fails |
| `tddux-coach` renamed in README.md | SRC-01 | 1 | `README.md names exactly the skill folders` |
| renamed in `plugins/tddux/README.md` | SRC-01 | 1 | `plugins/tddux/README.md names exactly ...` |
| renamed in `marketplace.json` | SRC-01 | 1 | `marketplace.json names exactly ...` |
| renamed in `plugin.json` | SRC-01 | 1 | `plugin.json names exactly ...` |
| renamed everywhere in CHANGELOG.md | SRC-01 | 1 | `CHANGELOG.md names every skill folder` |

Weakened guards: none found. The fixes only added failure cases (empty folder, no folder, unknown `--only` id, two more
copy regions, a runtime shape check). Two behavior changes to note: (a) the refactor `check-evals.mjs` now reads
`trigger-eval.json` through the shared `readJson()`, so its read-error text changed, and clause (4) moved ahead of the
seam clause in both copies, so a file failing both reports clause (4) first; the checks themselves are unchanged and both
copies pass. (b) `copies.test.ts` ignores comment-only edits in `stryker.config.ts`; that was already the design.

### WR-04 (workflow trigger and key), measured as far as local runs go

| Command | Output |
|---------|--------|
| `git ls-files -s -- '.github/workflows/*.yml'` | `evals-check.yml`, `evals-mutation.yml`, `names-check.yml`, `workspace-mutation.yml` |
| `python -c "import yaml; ..."` on `evals-mutation.yml` | parses; push `paths` ends with `'.github/workflows/*.yml'`; the key step's `git ls-files` list contains `'.github/workflows/*.yml'` |
| identity.test.ts workflow rows (`readdirSync` of `.github/workflows`, `.yml` only) | in the 62-pass run above |

The old exact entry `.github/workflows/evals-mutation.yml` is covered by the glob, so nothing narrower than before.
That this trigger and key work on a real push is seen only in CI (see Pending CI).

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` | VERIFIED | 33 entries with a `verdict`; shape check; `--only` unknown-id guard |
| both `check-evals.mjs` | VERIFIED | two marked shared regions (eval checks, e2e sweep), compared by `copies.test.ts` |
| both workspace `package.json` | VERIFIED | `check` ends in `node check-evals.mjs`; both `npm run check` exit 0 |
| `tools/evals/copies.test.ts` | VERIFIED | `probes` per group, `region()` and `from()` throw on a missing marker |
| `tools/evals/identity.test.ts` | VERIFIED | folder-set guard, CHANGELOG subset, runtime-checked manifests |
| `.github/workflows/evals-mutation.yml` | VERIFIED | glob in trigger and key, parses as YAML |

### Key Link Verification

| From | To | Status | Details |
|------|----|--------|---------|
| red `package.json` check | evasions suite | CONNECTED | the red `check` exit 0 includes `EVASIONS GREEN` |
| both workspace `package.json` check | `check-evals.mjs` | CONNECTED | last step; both runs print the `check-evals: OK` line |
| `tools/evals/package.json` check | `copies.test.ts` | CONNECTED | named in the list (unchanged since the first verification; the full check was not run) |
| `copies.test.ts` | both `check-evals.mjs` regions | CONNECTED | scratch edits in the checks region and the sweep region fail the row |
| `identity.test.ts` | `plugins/tddux/skills` | CONNECTED | rename controls fail |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| GATE-01 | 24-01 | Evasion suite fails when a recorded open evasion becomes caught | SATISFIED | criterion 1 |
| PORT-06 | 24-03 | Copied files have one source or a failing-on-drift test | SATISFIED | criterion 2 |
| PORT-08 | 24-02 | e2e prompt sweep runs in each workspace `npm run check` | SATISFIED | criterion 3 |
| SRC-01 | 24-03 | Skill list written once; others generated or checked | SATISFIED | criterion 4 |

No orphaned requirement. REQUIREMENTS.md checkboxes and ROADMAP plan checkboxes are orchestrator bookkeeping.

### Anti-Patterns Found

| Scope | Pattern | Severity | Result |
|-------|---------|----------|--------|
| the eight files changed since 09c0b533 | TBD / FIXME / XXX / TODO / HACK | none | `rg` exit 1, no marker |
| same files | non-ASCII byte | none | `rg -P` finds none |
| same files | email-shaped token other than the approved gmail (allowlist inversion) | none | none found; author and committer identity of every commit since 09c0b533 is the approved gmail |

### Pending CI (not counted as passed or failed)

- Mutation score 100 for the test-code rows on `copies.test.ts` and `identity.test.ts` (the fix commits added rows and
  regions, so the score is unmeasured until CI), and the first push run that shows the WR-04 trigger and key working:
  pending CI on PR #5. The roadmap allows a phase to close below 100; the milestone may not.

### Human Verification Required

None.

### Gaps Summary

No gaps. Observations, none blocking:

1. Criterion 2 is met through the `tools/evals` `check` (and the Evals check CI), where `copies.test.ts` is listed. A
   workspace's own `npm run check` does not run that test (plan design, 24-RESEARCH Pitfall 6).
2. A swap between `open` and `ceiling` alone (both still evading) is not measurable and stays green. Only caught
   versus not caught is measured, which is what criterion 1 states.
3. The first verification's observation that `--only <unknown id>` read GREEN is closed by WR-02.
4. `field()` now exists in `copies.test.ts` and `identity.test.ts`; the fixer left it duplicated on purpose (a shared
   module would join mutation shard i). Not a gap.
5. `check-hygiene.mjs` lines 213-214 quote the old sweep failure message in a comment; the message changed in WR-01. A stale
   comment, not a guard failure.
6. The controls for `copies` and `identity` used a local stand-in for the table-test package (its folder is unreadable from
   this shell); the assertions run are the committed ones. The real-tree run with the real package passes 62 of 62.

---

_Verified: 2026-12-09_
_Verifier: Claude (gsd-verifier)_
