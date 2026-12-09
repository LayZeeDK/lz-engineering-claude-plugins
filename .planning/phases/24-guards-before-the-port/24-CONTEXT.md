# Phase 24: Guards before the port - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning
**Mode:** `/gsd-discuss-phase 24 --analyze --auto` (Lars's command). Every decision below was picked by Claude as the
recommended option and logged; none sits in the high-impact, not-high-confidence quadrant, so none is left
UNRESOLVED.

<domain>
## Phase Boundary

Before Phases 25-26 port the workspace `.mjs` scripts and Phase 25 closes routing-gate evasions, every recorded count
and every copied file they touch gets a check that fails when it goes stale. Four requirements: GATE-01 (the evasion
suite fails when an open evasion closes), PORT-06 (copies between the workspaces and `tools/evals` have one source or
a drift test), PORT-08 (the e2e prompt sweep runs in each workspace's `npm run check`), SRC-01 (the skill list has one
source). No script is ported here, no evasion is closed here, and no shipped skill text changes.

</domain>

<decisions>
## Implementation Decisions

### GATE-01: what "fails when an evasion closes" means

Measured 2026-12-09: `tools/check-rgr-routing.evasions.mjs` already exits 1 when the OPEN count moves either way
against `EXPECTED_OPEN = 8` (rule 8, lines 96-99 and 765-777). The B3 finding stands for a different case: one evasion
closes while another opens, the count stays 8, and the suite reads GREEN over a changed backlog.

- **D-01:** Replace the count ratchet with a per-entry expected verdict. Each `EVASIONS` entry records the verdict it
  must produce (`caught`, `open` or `ceiling`); any entry whose measured verdict differs fails the suite and names
  the entry. The count stays in the summary line as information. A partial `--only` run checks only the entry it
  visits. -- **Reversibility:** reversible -- one file plus its self-test.
- **D-02:** Positive control in the phase: flip one entry's recorded verdict and show the suite exits 1 naming it;
  and show the net-zero swap (one closes, one opens) now fails, where the count ratchet passed it.

### PORT-06: drift guards for copied files

Measured 2026-12-09 (git-tracked files present in both workspaces): `tools/lib/scaffold-phrases.mjs`, `tsconfig.json`
and `tsconfig.tools.json` are byte-identical; `tools/lib/section-body.mjs`, `check-evals.mjs`, `extract-samples.mjs`,
the three `stryker*.ts` configs, `package.json` and the eval JSON files differ. `stryker.base.ts` is already guarded
across all three trees by `tools/evals/stryker-base.test.ts`.

- **D-03:** The planner classifies every same-named file in the two workspaces and `tools/evals` as (a) a true copy,
  (b) a near-copy that differs on purpose, or (c) a same name with unrelated content. For (a) the guard is a
  byte-equality test; for (b) a test that compares the shared part (the reason it differs is written next to the
  test); (c) needs nothing and is listed as such. The classification table goes in the plan.
- **D-04:** The guards live in one TypeScript test in `tools/evals` (beside `stryker-base.test.ts`, which already reads
  across the trees), so they run in the Evals check CI and fall under mutation testing. They are path-based, so
  Phases 25-26 update the paths when the port renames `.mjs` to `.ts`; a renamed file that the guard no longer finds
  fails the test rather than passing silently. -- **Reversibility:** reversible.
- **D-05:** One source (a shared module imported across workspaces) is NOT built in this phase: Phases 25-26 rewrite
  these files anyway, and PORT-05/PORT-09 own the shared-module moves. This phase only guards.

### PORT-08: the e2e prompt sweep in `npm run check`

- **D-06:** (amended by Claude after research, 2026-12-09) Add `node check-evals.mjs` to each workspace's `check`
  script, and first make each script meet success criterion 3: copy the red workspace's e2e prompt sweep (ASCII plus
  email allowlist) into the refactor workspace's `check-evals.mjs`, and widen the red sweep to every `e2e-*` folder
  (it skips `e2e-rgr-srvx` today). The original "as it stands" pick left criterion 3 false: the refactor script
  checks no e2e prompt and no email (24-RESEARCH.md, finding 2). The port to TypeScript is Phase 25/26 work.
- **D-07:** Positive control: a temporary e2e prompt holding a non-ASCII character, and one holding an email-shaped
  token other than the public contact, each turn `npm run check` red; then removed. Build the email sample from
  parts at run time so no forbidden-looking literal is committed (allowlist inversion, AGENTS.md).

### SRC-01: one source for the skill list

- **D-08:** The source of truth is the set of folders under `plugins/tddux/skills/` (Claude Code discovers skills
  from there, so it is already the real source). No generated text and no new list file.
- **D-09:** A TypeScript test in `tools/evals` reads that folder set and fails when a listing place names a skill that
  is not in it, or leaves one out: the root `README.md` (both places), `.claude-plugin/marketplace.json`,
  `plugins/tddux/.claude-plugin/plugin.json`, and `plugins/tddux/README.md`. Research measured nine shipped places
  (README.md four times, the plugin README, both manifest descriptions, CHANGELOG.md) plus a hardcoded copy in
  `tools/evals/identity.test.ts` line 162; the test extends `identity.test.ts` and replaces that copy with the folder
  read. -- **Reversibility:** reversible.
- **D-10:** `CHANGELOG.md` is history: its released sections stay as they shipped, so the test does not require them
  to match today's folders. It checks only that every skill folder is named somewhere in the CHANGELOG (each skill
  was announced in a release). This narrows the roadmap's "CHANGELOG" place to a weaker check, on purpose.

### Claude's Discretion

- Test file names and how the D-03 classification is stored (inline table in the test or a small data file).
- Whether D-01's expected verdict is a new field or replaces `expect: null` / `unclosable: true`, as long as rule 7's
  fail-safe direction survives: an entry that forgets its verdict must fail, not pass.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and findings
- `.planning/REQUIREMENTS.md` -- GATE-01, PORT-06, PORT-08, SRC-01
- `.planning/ROADMAP.md` -- Phase 24 goal and success criteria
- `.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md` -- findings B3, B4, G5 (and the Q8 correction: the check
  script's hand list of test files is the one source `stryker.base.ts` reads, so test files are added to that list,
  not replaced by a glob)
- `.planning/milestones/tddux@0.1.0-MILESTONE-AUDIT.md` -- TD-07 (skill list written in eight places)

### Code
- `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` -- rules 7-9, `EXPECTED_OPEN`, `EVASIONS`
- `.claude/skills/tddux-red-workspace/check-evals.mjs`, `.claude/skills/tddux-refactor-workspace/check-evals.mjs`
- `.claude/skills/tddux-*-workspace/package.json` -- the `check` scripts
- `tools/evals/stryker-base.test.ts` -- the existing cross-tree drift guard to model D-04 on
- `tools/evals/identity.test.ts`, `tools/evals/check-skills.ts` -- existing tests that read the manifests and READMEs
- `tools/evals/package.json` -- the `check` script and its hand-listed test files

### Project rules
- `AGENTS.md` -- allowlist inversion for emails; every phase gets `/gsd-code-review`
- Mutation testing runs in CI, score 100 with `break: 100` (`.planning/PROJECT.md`, Key Decisions and Constraints)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `tools/evals/stryker-base.test.ts`: reads files across the three trees and compares them; the pattern for D-04.
- `tools/evals/identity.test.ts`: already reads README, CHANGELOG and both manifests; the home or model for D-09.
- The evasion suite's rule 5 (refuse a red baseline) and restore logic stay as they are.

### Established Patterns
- `tools/evals` tests are `node:test` in erasable TypeScript, listed by hand in the `check` script, which Stryker
  also reads; a new test file must be added to that list.
- Workspace `check` scripts are one `&&` chain; a new step is appended to it.

### Integration Points
- Evals check CI (`.github/workflows/evals-check.yml`) runs `tools/evals` and, since 6400df72, both workspace checks.
- Evals mutation CI covers new `tools/evals` code; new tests must keep mutation at 100.

</code_context>

<deferred>
## Deferred Ideas

- Shared modules in place of the copies (PORT-05, PORT-09; Phases 25-26).
- Porting `check-evals.mjs` and the evasion suite to TypeScript (PORT-01; Phases 25-26).

</deferred>
