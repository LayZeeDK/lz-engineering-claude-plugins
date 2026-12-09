# Phase 24: Guards before the port - Research

**Researched:** 2026-12-09
**Domain:** Drift guards in a repository-only Node.js test harness (node:test, erasable TypeScript, Stryker at 100) and
two legacy `.mjs` check scripts
**Confidence:** HIGH (every finding below was read or run in this repository this session; no external library is
introduced)

## Summary

The phase adds four guards and changes no shipped text. All four are small, and all of them fit patterns the repo
already has: `tools/evals/stryker-base.test.ts` (cross-tree compare), `tools/evals/identity.test.ts` (reads README and
both manifests, uses `muirTestEach` with broken fixtures to prove a check can fail), and the workspace `check` `&&`
chains. No package is installed.

Three measured facts change what the plan must do, compared with what CONTEXT.md assumed:

1. **GATE-01 is worse than CONTEXT.md says.** The evasion suite does NOT fail at all when a recorded open entry becomes
   caught. Its `opens` counter is incremented from the *declared* state of each entry, not from the gate's result
   (`unclosable ? ceilings++ : opens++;`, line 672, runs before the result is looked at), and the "now caught" branch
   prints a note and `continue`s without `failures++`. So the `EXPECTED_OPEN = 8` ratchet only notices edits to the
   `EVASIONS` declarations, never a change in gate behavior. D-01 (per-entry recorded verdict compared with the
   measured one) closes exactly this hole.
2. **PORT-08 cannot be met by adding the scripts "as they stand" (D-06).** The refactor workspace's `check-evals.mjs`
   sweeps no e2e prompt at all: it checks only `evals/trigger-eval.json` queries for ASCII and has no email check. The
   red one sweeps `e2e-red-*` and `e2e-rgr-routing` but skips `e2e-rgr-srvx` (4 tracked prompts). Success criterion 3
   needs the refactor script to gain the red script's prompt sweep and the red sweep to reach every `e2e-*` dir. Both
   widened sweeps were simulated on the current tree and pass (0 non-ASCII, 0 disallowed email-shaped tokens).
3. **The Evals mutation workflow's cache key and paths filter must grow.** The new `tools/evals` tests read files the
   key does not hash today (`CHANGELOG.md`, the workspace copies). Without adding them, a push run can keep a stale
   mutation status for the new tests.

**Primary recommendation:** Four units in this order: (1) GATE-01 in `check-rgr-routing.evasions.mjs` with a `verdict`
field per entry; (2) PORT-08 widen both `check-evals.mjs` sweeps and append `node check-evals.mjs` to both `check`
scripts; (3) PORT-06 new `tools/evals/copies.test.ts` (after PORT-08, because PORT-08 creates the check-evals shared
region it guards); (4) SRC-01 in `tools/evals/identity.test.ts` (or a new `skill-list.test.ts`), replacing the
hardcoded skill list at its line 162. Register any new test file in `tools/evals/package.json`'s `check` list and in
the Evals mutation key and paths filter.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### GATE-01: what "fails when an evasion closes" means

Measured 2026-12-09: `tools/check-rgr-routing.evasions.mjs` already exits 1 when the OPEN count moves either way
against `EXPECTED_OPEN = 8` (rule 8, lines 96-99 and 765-777). The B3 finding stands for a different case: one evasion
closes while another opens, the count stays 8, and the suite reads GREEN over a changed backlog.

- **D-01:** Replace the count ratchet with a per-entry expected verdict. Each `EVASIONS` entry records the verdict it
  must produce (`caught`, `open` or `ceiling`); any entry whose measured verdict differs fails the suite and names
  the entry. The count stays in the summary line as information. A partial `--only` run checks only the entry it
  visits. -- **Reversibility:** reversible -- one file plus its self-test.
- **D-02:** Positive control in the phase: flip one entry's recorded verdict and show the suite exits 1 naming it;
  and show the net-zero swap (one closes, one opens) now fails, where the count ratchet passed it.

#### PORT-06: drift guards for copied files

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

#### PORT-08: the e2e prompt sweep in `npm run check`

- **D-06:** Add `node check-evals.mjs` to each workspace's `check` script as it stands (both copies exist and differ;
  D-03 classifies them). The port to TypeScript is Phase 25/26 work.
- **D-07:** Positive control: a temporary e2e prompt holding a non-ASCII character, and one holding an email-shaped
  token other than the public contact, each turn `npm run check` red; then removed. Build the email sample from
  parts at run time so no forbidden-looking literal is committed (allowlist inversion, AGENTS.md).

#### SRC-01: one source for the skill list

- **D-08:** The source of truth is the set of folders under `plugins/tddux/skills/` (Claude Code discovers skills
  from there, so it is already the real source). No generated text and no new list file.
- **D-09:** A TypeScript test in `tools/evals` reads that folder set and fails when a listing place names a skill that
  is not in it, or leaves one out: the root `README.md` (both places), `.claude-plugin/marketplace.json`,
  `plugins/tddux/.claude-plugin/plugin.json`, and `plugins/tddux/README.md`. The planner confirms the exact places
  with a search; the roadmap counted eight on 2026-12-08. -- **Reversibility:** reversible.
- **D-10:** `CHANGELOG.md` is history: its released sections stay as they shipped, so the test does not require them
  to match today's folders. It checks only that every skill folder is named somewhere in the CHANGELOG (each skill
  was announced in a release). This narrows the roadmap's "CHANGELOG" place to a weaker check, on purpose.

### Claude's Discretion

- Test file names and how the D-03 classification is stored (inline table in the test or a small data file).
- Whether D-01's expected verdict is a new field or replaces `expect: null` / `unclosable: true`, as long as rule 7's
  fail-safe direction survives: an entry that forgets its verdict must fail, not pass.

### Deferred Ideas (OUT OF SCOPE)

- Shared modules in place of the copies (PORT-05, PORT-09; Phases 25-26).
- Porting `check-evals.mjs` and the evasion suite to TypeScript (PORT-01; Phases 25-26).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description (REQUIREMENTS.md) | Research Support |
|----|-------------------------------|------------------|
| GATE-01 | The evasion suite fails when a recorded open evasion becomes caught, as well as when a new one opens, so its recorded open count cannot go stale [B3] | Findings G1-G5: the suite today never fails on open -> caught; D-01 design and skeleton; 33 entries, 22/8/3 split; 4.2 s run time |
| PORT-06 | Every file copied between the two workspaces, or between a workspace and `tools/evals`, either has one source or a test that fails when the copies differ [G5] | D-03 classification table (measured hashes and diffs), shared-part rules each verified equal today, copies under other names |
| PORT-08 | The e2e prompt sweep (ASCII and email allowlist, today `check-evals.mjs`) runs in each workspace's `npm run check` [B4] | Both scripts pass today (229 ms / 207 ms); refactor script sweeps no prompt; red script misses `e2e-rgr-srvx`; widened sweeps simulated clean |
| SRC-01 | The list of the plugin's skills is written once; the other places (eight on 2026-12-08) are generated from it or checked against it by a test [TD-07] | Every listing place found by search; token sets measured equal to the folder set in all five files; region regexes; identity.test.ts line 162 is a further hardcoded copy |
</phase_requirements>

## Project Constraints (from CLAUDE.md and AGENTS.md)

- ASCII only in committed artifacts; no emojis.
- Public-repo hygiene: the only email-shaped token the maintainer may commit is `larsbrinknielsen@gmail.com`. Detect by
  allowlist inversion; never write a forbidden address or domain, not even as a search needle or test sample. Build
  samples from parts, for example `'x' + '@' + 'example.invalid'`. Outside contributors are never blocked.
- Every GSD phase gets `/gsd-code-review <phase>` before it closes (AGENTS.md). Run order after execute: verify ->
  code review -> secure -> validate -> extract learnings.
- JavaScript/TypeScript style: blank line before and after `if`/`for`/`while`/`try`/`switch`/`return` (except first or
  last in a block); braces on every control-flow body; lowerCamelCase `const`/`let` unless the file's own convention is
  UPPER_SNAKE_CASE (the evasion suite's is, so follow it there); name each function for what it does; single quotes in
  new TS (house style in `tools/evals`).
- New permanent scripts are erasable TypeScript with a `.test.ts` beside them; never new `.mjs`/`.js`. The repo enforces
  this: `check-no-new-js.ts` fails on any tracked or untracked-not-ignored `.mjs`/`.cjs`/`.js` under
  `.claude/skills/*-workspace/` that `grandfathered-js.txt` does not list. Editing an existing listed `.mjs` is allowed.
- Comments: none by default; keep only what the code cannot say; no planning ids in new comments.
- Mutation testing: score 100 with `break: 100`, run in CI only. Do not run Stryker locally (shared machine). The
  `tools/evals` full `npm run check` is heavy-lock work under `/lars-shared-machine`; single test files are light.
- Commits: stage files by name, Conventional Commits, `git commit -F <file>`, no AI attribution; `git config
  user.email` is the approved gmail (checked this session: matches).
- Never call AskUserQuestion; ask in plain text under "Blocked on Lars".

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Evasion verdict check (GATE-01) | Red workspace script (`check-rgr-routing.evasions.mjs`) | Red workspace `npm run check` | The suite already owns mutation, gate runs and the summary; the verdict compare belongs where the result is measured |
| E2E prompt hygiene sweep (PORT-08) | Each workspace's `check-evals.mjs` | Each workspace `npm run check`, Evals check CI `workspaces` job | Each workspace owns its own e2e dirs; CI already runs both workspace checks |
| Copy drift guards (PORT-06) | `tools/evals` node:test file | Evals check CI + Evals mutation CI | D-04; `tools/evals` is the only tree whose tests reach all three trees and run under mutation |
| Skill-list guard (SRC-01) | `tools/evals` node:test file | Evals check CI + Evals mutation CI | D-09; `identity.test.ts` already reads README and both manifests |

## Standard Stack

No new dependency. Everything below is already installed and pinned in the repo.

| Tool | Version (pinned, read this session) | Use in this phase |
|------|-------------------------------------|-------------------|
| Node.js | local v26.13.0; CI 22/24/26 (`engines` `"^22.18.0 \|\| ^24.11.0 \|\| ^26.13.0"`, all three package.json files) | Runs `.ts` tests by type stripping; `import.meta.dirname` |
| node:test + node:assert/strict | built in | New tests |
| `@muirjs/madrox-node-test` `muirTestEach` | 0.0.2 (`tools/evals/package.json`) | Table rows of broken fixtures, as `identity.test.ts:92-102` does |
| TypeScript | 6.0.3 | `tsc -p tsconfig.json` in `tools/evals` check (strict, `erasableSyntaxOnly`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) |
| Stryker | 10.1.1 + muir proteus/siryn 0.0.2 | CI only; a new `*.test.ts` lands in the `test-code` row (`mutate: '*.test.ts'`) |

**Installation:** none.

## Package Legitimacy Audit

Not applicable: the phase installs no package. **Packages removed:** none. **Packages flagged:** none.

## Findings

### GATE-01: the evasion suite

File: `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` (790 lines, grandfathered `.mjs`).

**G1. Entry shape.** [VERIFIED: check-rgr-routing.evasions.mjs:101-103, 104-590] Fields: `id`, `open` (tracking label,
e.g. `"closed"`, `"OPEN-8c"`), `what`, `claim`, `file`, `find` (string or RegExp), `repl`, `expect`, optional
`unclosable: true`, optional `ceiling` (reason text). Quoted:

```
// `find` may be a string (literal, safest) or a RegExp. `expect` is the substring that must appear in
// a FAIL line, or null for an entry the gate does not catch. A non-caught entry is OPEN work unless it
// carries `unclosable: true`, which marks the axis as closed by construction (rule 7).
```

`STAY_GREEN` [VERIFIED: :592-594] is `const STAY_GREEN = [];` with entries shaped `{ id, what, file, find, repl }`;
none recorded.

**G2. How states are derived today.** [VERIFIED: :601-602]

```
const stateOf = (ev) => (ev.expect !== null ? "must-catch" : ev.unclosable ? "ceiling" : "open");
```

`--list` output measured this session: `33 entries -- 22 must-catch, 8 OPEN (real work), 3 unclosable ceiling.`
The 8 OPEN entries: `M6 (OPEN-8c)`, `M14b (OPEN-9)`, `F2 (OPEN-10)`, `F4 (OPEN-12)`, `F5 (OPEN-13)`, `F6 (OPEN-14)`,
`M10 (OPEN-8b)`, `M11 (OPEN-8c)`. The 3 ceilings: `M16 (OPEN-5)`, `E5 (OPEN-5)`, `M2b (OPEN-4)`. Several must-catch
entries still carry an `OPEN-n` tracking label (`M5`, `M14`, `M4`, `M2`, `M12`, `M8b`, `M9`); the label is history,
not state.

**G3. The hole (the B3 finding, measured by reading).** [VERIFIED: :668-688, :765-776] For `expect === null`:

```
    const unclosable = stateOf(ev) === "ceiling";
    unclosable ? ceilings++ : opens++;
    const stillGreen = result.code === 0;
    ...
      : " (now caught -- update this entry to must-catch)";
```

followed by `continue;` with `failures++` only on a failed restore. The ratchet then compares the declared count:
`if (!only && opens !== EXPECTED_OPEN) {` with `const EXPECTED_OPEN = 8;` (:99). Consequences:

- A gate change that starts catching an OPEN or CEILING entry prints "now caught" and the suite exits 0. Success
  criterion 1 is not met today in any form.
- The ratchet fires only when someone edits the declarations so the declared OPEN count changes.
- A declared net-zero swap passes today: mark a caught entry `expect: null` (OPEN +1) and an OPEN entry
  `unclosable: true` (OPEN -1). The count stays 8, the first entry prints "now caught", exit 0. This is the D-02
  "net-zero swap" control to reproduce against the new code.
- A must-catch entry that evades already fails (`[EVADED  ]`, :697-701). That half needs no change.

CONTEXT.md's line "already exits 1 when the OPEN count moves either way" is true only of the declared count. The plan's
must-haves should be worded against the measured result, not the declaration.

**G4. Self-test coverage.** [VERIFIED: repo search for `evasions`; read of `check-rgr-routing.selftest.mjs:1-40`]
No self-test covers the evasion suite. `check-rgr-routing.selftest.mjs` tests the parser (`lib/routing-parse.mjs`) with
in-memory fixtures; `row-guards.selftest.mjs` uses the word "evasions" for its own fixtures. The suite is run by the red
`check` chain and by `npm run check:evasions`. D-01's "one file plus its self-test" therefore means the D-02 positive
controls, run by hand and recorded in the SUMMARY, unless the planner chooses to add a test. A committed test would need
the suite split into an importable module (it runs everything at top level and copies the plugin tree on import), which
is Phase 25's port work. Recommendation: no new test file here; D-02 controls recorded in SUMMARY.

**G5. Run time.** Measured this session: `node tools/check-rgr-routing.evasions.mjs` exit 0 in 4175 ms, last line
`SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN (baseline 8), 3 unclosable CEILING, 0 unexplained`. Light; safe to run
in every task.

### PORT-06: same-named files across the three trees

Measured with `git ls-files` (tracked only) over `.claude/skills/tddux-red-workspace/` (136 files),
`.claude/skills/tddux-refactor-workspace/` (144) and `tools/evals/` (50); sha256 prefixes and line counts per file; then
`git diff --no-index` per pair and a scratch script that applied each proposed shared-part rule.

### D-03 classification table (for the plan)

| File | Trees | Class | Measured difference | Guard (shared part) |
|------|-------|-------|---------------------|---------------------|
| `tools/lib/scaffold-phrases.mjs` | red, refactor | (a) | identical (`dd9f746ca6`, 9 lines) | byte equality |
| `tsconfig.tools.json` | red, refactor | (a) | identical (`9945794922`, 30 lines) | byte equality |
| `tsconfig.json` | red, refactor | (a) | identical (`74f8b76a26`, 14 lines; compiles `samples/**/*.ts`) | byte equality |
| `tools/evals/tsconfig.json` vs workspace `tsconfig.tools.json` | evals vs both (different names) | (b) | only the `"include"` line differs: workspace `["*.ts", "tools/**/*.ts"]`, evals `["*.ts"]` | all lines except the one holding `"include":` (verified equal) |
| `tools/evals/tsconfig.json` vs workspace `tsconfig.json` | same name | (c) | different purpose: harness compiler options vs sample-fence compile (es2021, bundler) | none |
| `tools/lib/section-body.mjs` | red, refactor | (b) | red has 3 extra comment lines on the routing gate's `null` semantics | all non-comment lines (verified equal) |
| `extract-samples.mjs` | red, refactor | (b) | header, paths, single tree vs five catalogs, sample naming, summary labels (`RED-SAMPLES` vs `FWL-04`) | the region from `const isDir` up to `let extracted = 0;` (74 lines: `isDir`, `walkMd`, `extractFences`; verified byte-equal) |
| `stryker.base.ts` | all three | (b) | `tsconfigFile:` and `tempDirName:` | already guarded by `stryker-base.test.ts` |
| `stryker.config.ts` | all three | (b) | comments, `mutate:`, evals adds `incrementalFile:` | all lines except comments, `mutate:`, `incrementalFile:` (verified equal across all three) |
| `stryker.test-code.config.ts` | all three | (b) | comments, `mutate:`, `incrementalFile:`, and the import line (`{ base, testFiles }` in workspaces, `{ base }` in evals) | all lines except comments, `mutate:`, `incrementalFile:`, and the `import { base` line (verified equal across all three) |
| `package.json` | all three | (b) | scripts, description, extra devDependencies differ | `engines.node` equal, and every devDependency present in more than one tree has one version: `@muirjs/proteus-js`, `@muirjs/proteus-node`, `@muirjs/proteus-node-test`, `@muirjs/siryn-node-test`, `@stryker-mutator/api`, `@stryker-mutator/core`, `@stryker-mutator/typescript-checker`, `@types/node`, `typescript` (verified: no drift today) |
| `package-lock.json` | all three | (c) | generated from package.json; covered through the package.json versions | none |
| `check-evals.mjs` | red, refactor | (b) after PORT-08 | today written separately (red 323 lines: both seams, reciprocal set, email allowlist, suite sweep; refactor 142 lines: one seam, ASCII queries only) | after PORT-08 copies the sweep into refactor verbatim: the region between two marker comments (Pattern 3) |
| `evals/evals.json`, `evals/trigger-eval.json`, `evals/d07-chunks/negatives.json`, `meta.sample.json`, `suite.json`, `targets.json` | red, refactor | (c) | per-skill eval data | none |
| `README.md`, `RESULTS.md`, `EVAL-RESULTS.md` | red, refactor | (c) | per-suite docs | none |
| `rules-ab-kata/template/{package.json,package-lock.json,tsconfig.json}` | red only | (c) | kata fixture, unrelated to the workspace files of the same name | none |

**Copies under other names (not same-named files):**

| Copy | Places | Recommendation |
|------|--------|----------------|
| `isMain(main, file)` | `tools/evals/guards.ts:33-39`, `tddux-refactor-workspace/tools/is-main.ts:4-10`, `tddux-red-workspace/tools/check-variants.ts:259-265` (function text verified identical) | Not guarded here. All three are already TypeScript, so the port does not touch them, and PORT-09 ("one `isMain` source") removes the copies. Price of skipping: a divergence before PORT-09 lands is unguarded; the function is 6 lines. |
| Public contact + email regex | `tools/evals/check-cases.ts:33-34` (`publicContact`, `emailShaped`), red `check-evals.mjs:211-212` (`APPROVED_EMAIL`, `EMAIL_RE`), refactor `tools/check-hygiene.mjs:63-64` (`APPROVED_EMAILS`, `EMAIL_RE`) | The red and refactor `check-evals.mjs` copies are guarded by the Pattern 3 region once PORT-08 copies the block. `check-hygiene.mjs` stays unguarded in this phase (not a cross-tree file copy); note for Phase 26. |
| `walkMd`, `escapeRe` | many refactor checkers, `section-body.mjs` | Within one workspace: PORT-05 (G4) territory, out of scope. |

### PORT-08: the e2e prompt sweep

**P1. Neither check script runs `check-evals.mjs` today.** [VERIFIED: both package.json files read; `rg check-evals`
over them exits 1] Red `check` and refactor `check` are single `&&` chains (quoted in full in Code Examples).

**P2. Both pass at HEAD, fast.** Measured: red `exit=0 ms=229`, output ends `... 26 authored file(s) across 4 suite
dir(s) (e2e-red-* + e2e-rgr-routing) swept for non-ASCII bytes and disallowed email-shaped tokens`; refactor
`exit=0 ms=207`, output `check-evals: OK - 30 queries (16 trigger / 14 near-miss; 5 tddux-tpp-seam negatives),
ASCII-clean`.

**P3. The refactor script sweeps no e2e prompt.** [VERIFIED: refactor check-evals.mjs:1-142] It reads only
`evals/trigger-eval.json` and `evals/d07-chunks/negatives.json`; its ASCII check covers `el.query` only (:84-91); it has
no email check at all. The refactor workspace has 43 tracked prompt files under `e2e-angular`, `e2e-gilded-rose`,
`e2e-nx`, `e2e-reference`. Adding the script unchanged leaves success criterion 3 false for this workspace.

**P4. The red script skips one e2e dir.** [VERIFIED: red check-evals.mjs:262-263]

```
const ROUTING_SUITE_DIR = 'e2e-rgr-routing';
const isSweptSuiteDir = (name) => name.startsWith('e2e-red-') || name === ROUTING_SUITE_DIR;
```

`e2e-rgr-srvx` (tracked: `README.md`, `prompts/T1.md`, `prompts/T2.md`, `prompts/T3.md`, `prompts/control.md`) is not
swept. The comment at :259-261 argues against a bare `e2e-` prefix; that argument is about scope creep, and for an
ASCII and email sweep a wider scope is the safe direction. Recommend widening to every `e2e-*` dir.

**P5. Both widened sweeps are clean today.** A scratch simulation of the red walk (same skip rules: dirs matching
`/^(?:results|outputs|node_modules)|^run-/`, files `mechanical-red.json`, `mechanical-routing.json`) over every `e2e-*`
dir, run against the working tree including git-ignored local run output, reported: red `files=31`, refactor
`files=80`, zero failures. Over tracked files only: red 31, refactor 79, zero non-ASCII, zero disallowed email-shaped
tokens. (The extra refactor file is the git-ignored `e2e-reference/aggregate.json`, which the walk does not skip; it is
clean today, but see Pitfall 4.)

**P6. What the red sweep catches already.** [VERIFIED: red check-evals.mjs:211-225, 283-289] `scanEmails` fails on any
`/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g` match whose lower case is not `'larsbrinknielsen@gmail.com'`;
`scanNonAscii` fails on any byte `> 0x7f`. Both apply to every authored `.json`/`.md` file the walk finds, tracked or
not, so a temporary untracked prompt is swept (what the D-07 control needs).

**P7. CI already runs both workspace checks.** [VERIFIED: .github/workflows/evals-check.yml, `workspaces` job] `run: npm
--prefix ".claude/skills/$WORKSPACE" run check` for `tddux-red-workspace` and `tddux-refactor-workspace`, on
ubuntu-latest, Node 24. Appending to the `check` script is enough to put the sweep in CI.

### SRC-01: where the skill list is written

Source of truth (D-08), measured: `plugins/tddux/skills/` holds the folders `tddux-coach`, `tddux-red`,
`tddux-refactor`, `tddux-tpp`.

Search: every tracked file outside `.planning/`, `.claude/skills/` and `evals/` that names at least three of the four.
Measured listing places:

| # | Place | Shape | In D-09? |
|---|-------|-------|----------|
| 1 | `README.md` lines 7-12 | intro prose naming all four | yes ("README") |
| 2 | `README.md` lines 21-24 | `- **Skill:** \`tddux-red\` -- invoked as \`/tddux:tddux-red\`` bullets | yes ("both places") |
| 3 | `README.md` lines 44-47 | command block, one `/tddux:<skill>` per line | yes ("both places") |
| 4 | `README.md` lines 82, 131, 173, 220 | `## What <skill> does` section headings | not named; recommend |
| 5 | `README.md` lines 77-80 | rename table, two old -> new rows plus a line naming the two new skills | covered by the whole-file rule |
| 6 | `plugins/tddux/README.md` lines 6-8 | prose naming all four | yes |
| 7 | `.claude-plugin/marketplace.json` `plugins[0].description` (line 14) | prose naming all four | yes |
| 8 | `plugins/tddux/.claude-plugin/plugin.json` `description` (line 5) | prose naming all four | yes |
| 9 | `CHANGELOG.md` `[tddux@0.1.0]` section | release notes | D-10 weak check |
| 10 | `tools/evals/identity.test.ts` line 162 | `for (const skill of ['tddux-red', 'tddux-tpp', 'tddux-refactor', 'tddux-coach'])` | not named; it is itself a hardcoded copy, replace with the folder read |
| 11 | `tools/evals/check-skills.ts` lines 33, 71-74, 540 | per-skill contracts (`doingSkills`, `coachSkill`) and the CLI's `known` list | no: contract data, not a listing |
| 12 | `tools/evals/port-cases.ts` line 15 | `export const skills = ['tddux-red', 'tddux-tpp', 'tddux-refactor'] as const;` (doing skills only) | no: per-skill port data |
| 13 | `CLAUDE.md` lines 11-17, `.planning/PROJECT.md` | planning prose | no: not shipped, GSD-managed |

The roadmap's "eight" (23.2-RULINGS: "README twice, both manifests, the plugin README, CHANGELOG" = six names) does not
enumerate to eight; the measured count of shipped listing places is places 1-9 above.

**Token sets measured.** Extracting `tddux-[a-z0-9-]+` from each file gives exactly the folder set in every one:
README.md, plugins/tddux/README.md, marketplace.json, plugin.json and CHANGELOG.md each contain exactly
`tddux-coach`, `tddux-red`, `tddux-refactor`, `tddux-tpp` and no other `tddux-` token. So a whole-file rule ("every
`tddux-` token names a folder") holds today with no exceptions list.

**Existing tests reading these files.** [VERIFIED: identity.test.ts:132-165] `identity.test.ts` reads
`.claude-plugin/marketplace.json`, `plugins/tddux/.claude-plugin/plugin.json` and `README.md`; it does not read
`CHANGELOG.md` or `plugins/tddux/README.md`. `check-skills.ts` reads each skill's `SKILL.md`, not the listings.
Neither is a skill-list guard. `check-hygiene.mjs` (refactor workspace) reads the same files for ASCII and email only.

### How the `tools/evals` check list and Stryker connect

[VERIFIED: tools/evals/package.json `scripts.check`; tools/evals/stryker.base.ts:7-13]

```
// The test files are the ones `npm run check` runs, read from its script so the two lists cannot drift.
const check: unknown = Reflect.get(Reflect.get(JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8')), 'scripts') ?? {}, 'check');
export const testFiles = typeof check === 'string' ? (check.match(/\S+\.test\.ts/g) ?? []) : [];
```

The `check` script lists 25 test files by hand after `node --test`. A new `copies.test.ts` (or `skill-list.test.ts`) must
be added to that list, or the runner and Stryker both skip it. Do not replace the list with a glob: the milestone review
records that `adcb7473` did and broke Evals mutation run 48183780491 ("No test files match"), restored in `a78fd980`.

Mutation rows [VERIFIED: .github/workflows/evals-mutation.yml:50-69]: `{ config: test-code, shard: t, mutate:
'*.test.ts', seen: '' }` picks up any new test file automatically. A new non-test `.ts` module would land in src
shard `i` (`"*.ts,!*.test.ts,!stubs.ts,!stryker*.ts,..."`) and must reach 100 there too. Keeping all guard logic inside
the test file avoids a src module.

## Architecture Patterns

### System Architecture Diagram

```
developer edit (one copy / one listing / an evasion entry / an e2e prompt)
        |
        v
  push or PR ------------------------------------------------------------+
        |                                                                |
        v                                                                v
 Evals check CI (paths filter: tools/evals, plugins, README,      Evals mutation CI (paths filter +
 CHANGELOG, .claude-plugin, both workspaces, ...)                 incremental key must list every file
        |                                   |                     the new tests read)
        v                                   v                            |
 job "check": npm --prefix tools/evals   job "workspaces":               v
 run check                               npm --prefix <ws> run check   test-code row mutates *.test.ts
        |                                   |                          (break 100)
        v                                   +--> check-evals.mjs  (PORT-08: ASCII + email over e2e-*)
 node --test <hand list>                    +--> evasions.mjs      (GATE-01: recorded vs measured verdict)
        |
        +--> copies.test.ts       (PORT-06: shared part of each copy equal)
        +--> identity.test.ts     (SRC-01: listing places vs plugins/tddux/skills/ folders)
        +--> stryker-base.test.ts (existing)
        |
        v
  any mismatch -> non-zero exit naming the file / entry / skill
```

### Recommended file layout (changes only)

```
.claude/skills/tddux-red-workspace/
|-- package.json                          # check: append node check-evals.mjs
|-- check-evals.mjs                       # widen clause 8 to every e2e-* dir; mark the shared sweep region
'-- tools/check-rgr-routing.evasions.mjs  # verdict field per entry; ratchet replaced
.claude/skills/tddux-refactor-workspace/
|-- package.json                          # check: append node check-evals.mjs
'-- check-evals.mjs                       # gains the red sweep region, verbatim
tools/evals/
|-- package.json                          # add copies.test.ts (and skill-list.test.ts if split out) to check
|-- copies.test.ts                        # NEW: PORT-06 guards
'-- identity.test.ts                      # SRC-01 tests; line 162 list replaced by the folder read
.github/workflows/evals-mutation.yml      # paths filter + key list gain the files the new tests read
```

### Pattern 1: per-entry recorded verdict (GATE-01, D-01)

**What:** each `EVASIONS` entry carries `verdict: "caught" | "open" | "ceiling"`. `expect` (the FAIL label) is required
when `verdict` is `"caught"`; `ceiling` (the reason) is required otherwise. `expect: null` and `unclosable: true` are
removed. Shape is validated before the baseline gate runs; an entry with a missing or unknown verdict fails, naming
the entry. After each gate run the measured verdict is `caught` when the gate exits non-zero (and, for a `caught`
entry, a FAIL line contains `expect`), else `evades`. Recorded `caught` must measure `caught`; recorded `open` or
`ceiling` must measure `evades`. `open` vs `ceiling` is a declared distinction the gate cannot measure; it only changes
the label and the tally.

**Why this replaces the ratchet:** every closure (open -> caught) and every regression (caught -> evades) now fails at
the entry, so a count adds nothing as a gate. Keep the count in the summary line (D-01).

```js
// Skeleton, not final code. Names follow the file's existing UPPER_SNAKE_CASE convention.
const VERDICTS = ["caught", "open", "ceiling"];

const shapeProblems = EVASIONS.flatMap((ev) => {
  if (!VERDICTS.includes(ev.verdict)) {
    return [`${ev.id}: verdict must be one of ${VERDICTS.join(", ")}`];
  }

  if (ev.verdict === "caught" && typeof ev.expect !== "string") {
    return [`${ev.id}: a caught entry names the FAIL label it expects`];
  }

  if (ev.verdict !== "caught" && typeof ev.ceiling !== "string") {
    return [`${ev.id}: an open or ceiling entry says why the gate cannot catch it`];
  }

  return [];
});

// ... inside the loop, after runGate() and the restore:
const labelled = ev.verdict !== "caught" || failLines.some((l) => l.includes(ev.expect));
const measured = result.code !== 0 && labelled ? "caught" : "evades";
const wanted = ev.verdict === "caught" ? "caught" : "evades";

if (measured !== wanted) {
  failures++;
  console.log(`  [VERDICT ] ${ev.id} (${ev.open}) -- recorded ${ev.verdict}, measured ${measured}`);
}
```

Keep the existing `[EVADED  ]` detail lines for a `caught` entry that evades (they print the claim it defeats), and
keep `--only` skipping all entries but one (the compare is per entry, so a partial run checks only that entry, D-01).
Update rule 6-8 comments and the `--list` output (`stateOf` becomes `ev.verdict`). Leave rule 5 and the restore logic
unchanged (CONTEXT code_context). The 33 entries map one to one: the 22 with a string `expect` become `"caught"`, the 8
with `expect: null` and no `unclosable` become `"open"`, the 3 with `unclosable: true` become `"ceiling"`.

### Pattern 2: cross-tree shared-part compare (PORT-06, D-04)

Model: `tools/evals/stryker-base.test.ts` [VERIFIED: :1-25]: `const repo = join(import.meta.dirname, '..', '..');`, a
`read(...parts)` that normalizes `\r\n` to `\n`, a line filter for the parts that differ on purpose, `assert.equal` per
copy with a message naming the drifted file.

```ts
// tools/evals/copies.test.ts -- skeleton
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

const repo = join(import.meta.dirname, '..', '..');
const red = '.claude/skills/tddux-red-workspace';
const refactor = '.claude/skills/tddux-refactor-workspace';

function read(path: string): string {
  return readFileSync(join(repo, path), 'utf8').replaceAll('\r\n', '\n');
}

function withoutLines(text: string, drop: RegExp): string {
  return text
    .split('\n')
    .filter((line) => !drop.test(line))
    .join('\n');
}

function region(text: string, start: string, end: string): string {
  const from = text.indexOf(start);
  const to = text.indexOf(end, from);

  if (from === -1 || to === -1) {
    throw new Error(`region ${start} .. ${end} not found`);
  }

  return text.slice(from, to);
}

// One row per copy group: the paths, and the rule that keeps only the shared part.
const copies = [
  { name: 'scaffold-phrases.mjs', paths: [`${red}/tools/lib/scaffold-phrases.mjs`, `${refactor}/tools/lib/scaffold-phrases.mjs`], shared: (t: string) => t },
  // ... the rest of the D-03 table
];

muirTestEach(copies)('the copies of $name agree on their shared part', ({ paths, shared }) => {
  const [first, ...rest] = paths.map((path) => shared(read(path)));

  for (const [index, text] of rest.entries()) {
    assert.equal(text, first, `${paths[index + 1]} drifted from ${paths[0]}`);
  }
});
```

Add one fixture row per rule proving it can fail (house pattern, `identity.test.ts:92-102`: change one character of a
real copy in memory, assert the compare now differs). That is the committed evidence for criterion 2 ("editing one
copy alone turns `npm run check` red"); the execution-time control is a scratch edit of a real copy plus a run of
`node --test tools/evals/copies.test.ts`, then revert.

### Pattern 3: marker-delimited shared region (check-evals, after PORT-08)

PORT-08 copies the red sweep (the `APPROVED_EMAIL` / `EMAIL_RE` constants, `scanEmails`, the suite constants,
`authoredSuiteFiles`, `scanNonAscii`, and the suite loop) into the refactor script verbatim, between two plain marker
comments, for example `// shared e2e sweep: begin` and `// shared e2e sweep: end`. `copies.test.ts` compares the text
between the markers byte for byte. Parts that must differ per workspace (the per-workspace rollup file names) live
outside the region as constants the region reads. Phases 25-26 replace this with one module (PORT-09); D-05 keeps it
a guard here.

### Pattern 4: skill list vs folders (SRC-01, D-08..D-10)

```ts
// in identity.test.ts (or skill-list.test.ts) -- skeleton
const skills = readdirSync(join(repo, 'plugins', 'tddux', 'skills'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

function named(text: string, pattern: RegExp): string[] {
  return [...new Set([...text.matchAll(pattern)].map((match) => match[1] ?? ''))].sort();
}

const anyToken = /\b(tddux-[a-z0-9]+(?:-[a-z0-9]+)*)/g;
```

Rules, each one assertion:

| Place | Assertion |
|-------|-----------|
| `README.md` install bullets | `named(readme, /^- \*\*Skill:\*\* \`([^\`]+)\`/gm)` deep-equals `skills` |
| `README.md` command block | `named(readme, /^\/tddux:(\S+)$/gm)` deep-equals `skills` (only lines 44-47 start with `/tddux:`; measured) |
| `README.md` sections | `named(readme, /^## What (\S+) does$/gm)` deep-equals `skills` (recommended; one section per skill today) |
| `README.md`, `plugins/tddux/README.md`, both manifest descriptions | `named(text, anyToken)` deep-equals `skills` (names none outside the set, leaves none out) |
| `CHANGELOG.md` (D-10) | every entry of `skills` is in `named(changelog, anyToken)` (subset only) |

Replace `identity.test.ts:162`'s literal array with `skills`. Add fixture rows that rename one skill in one place in
memory and assert the rule fails (criterion 4's committed evidence), and assert `skills.length > 0` so an empty read
cannot pass.

### Anti-Patterns to Avoid

- **A count as the gate.** A count hides a swap; compare per entry (G3).
- **Adding `check-evals.mjs` unchanged to the refactor `check`.** It passes and proves nothing about e2e prompts (P3).
- **A glob in place of the hand list in `tools/evals` `check`.** Broke mutation once (adcb7473 / a78fd980).
- **A filter term that removes nothing.** Under test-code mutation a filter alternative that drops only lines that are
  equal in every copy can be deleted by a mutant without any test failing, which costs the 100 score. Keep each filter
  term to a part that really differs (each term in the D-03 table targets a part measured to differ).
- **Writing a forbidden address or domain as a sample.** Build samples from parts; use `example.invalid`.
- **A new `.mjs` file in a workspace**, even a scratch one during a control: `check-no-new-js.ts` fails on untracked
  ones too. Controls use `.md` or `.json` files.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Table-driven negative cases | a loop of `test()` calls | `muirTestEach` from `@muirjs/madrox-node-test` | House pattern; readable `$field` titles; already a devDependency |
| Repo root under Stryker | `process.cwd()` | `join(import.meta.dirname, '..', '..')` | `stryker.base.ts` sets `tempDirName: '../../.stryker-tmp'` so the sandbox sits two folders below the repo root and `../..` still names the real repository |
| Email detection | a list of forbidden values | the allowlist regex already in red `check-evals.mjs:211-212` | AGENTS.md: allowlist inversion only |
| Shared module for copies | a new `lib` imported across workspaces | a drift test (D-05) | PORT-05/PORT-09 own the move in Phases 25-26 |

## Runtime State Inventory

Not a rename or migration phase. No stored data, live service config, OS registration, secret or build artifact
carries anything this phase changes. One adjacent item: the Evals mutation incremental cache is keyed on hashed input
files (Pitfall 3); that is a CI config edit, not runtime state.

## Common Pitfalls

### Pitfall 1: reading the ratchet as a closure guard
**What goes wrong:** a plan keeps `EXPECTED_OPEN` and adds per-entry checks beside it, or believes the ratchet already
catches closures. **Why:** the ratchet counts declarations (G3). **How to avoid:** remove the ratchet as a gate (keep
the number in the summary). **Warning sign:** a control that changes gate behavior, not declarations, still exits 0.

### Pitfall 2: the refactor sweep reaches nothing
**What goes wrong:** PORT-08 "done" with an unchanged refactor `check-evals.mjs`. **How to avoid:** the D-07 control
must put the temporary prompt in a refactor `e2e-*/prompts/` dir as well as a red one, and in `e2e-rgr-srvx`
specifically for red. **Warning sign:** the refactor OK line does not mention authored files or suite dirs.

### Pitfall 3: stale mutation cache for the new tests
**What goes wrong:** Evals mutation on push reuses an incremental result although a file the new tests read changed.
**Why:** the key step hashes `git ls-files -s -- tools/evals plugins evals README.md .claude-plugin ...` plus a fixed
workspace list (`rgr-cases.json`, `e2e-rgr-routing/prompts`, both `stryker.base.ts`) [VERIFIED:
evals-mutation.yml:96-104]; `CHANGELOG.md` and the workspace copies are not in it, nor in the `on.push.paths` filter
(:5-19). **How to avoid:** add to both the paths filter and the key's pathspec list exactly the files the new tests
read: `CHANGELOG.md`; both workspaces' `tools/lib/scaffold-phrases.mjs`, `tools/lib/section-body.mjs`,
`extract-samples.mjs`, `check-evals.mjs`, `tsconfig.json`, `tsconfig.tools.json`, `stryker.config.ts`,
`stryker.test-code.config.ts`, `package.json` (`plugins/tddux/README.md` is already under `plugins`). Listing whole
workspace folders would also work but churns the cache on every evasion edit in Phase 25. The workflow's own comment
says: "Every input the key step hashes, so a push that can change a real-tree test's outcome starts a run."

### Pitfall 4: local-only false red from git-ignored run output
**What goes wrong:** the fs walk in `check-evals.mjs` reads untracked files, including git-ignored run output that sits
at a suite root where `SUITE_SKIP_DIR` cannot reach (today `e2e-reference/aggregate.json` in the refactor workspace).
Model text there could fail the sweep locally while CI passes. **How to avoid:** add such root-level rollups to the
skip-file set, or list files with `git ls-files --cached --others --exclude-standard` (what git would commit, which
still includes an untracked temporary prompt for the D-07 control). Prefer the skip-set edit: it is the smaller change
to a file the port rewrites anyway.

### Pitfall 5: `--only` with an unknown id reads GREEN
**What goes wrong:** `node tools/check-rgr-routing.evasions.mjs --only XYZ` visits nothing and exits 0. **How to avoid:**
optional, small: fail when `--only` matches no entry. Not required by GATE-01; mention in the plan if touched.

### Pitfall 6: the red signal for a copy edit is in `tools/evals`, not the workspace
**What goes wrong:** a verifier edits a workspace copy and runs the workspace `npm run check`, which stays green.
**Why:** D-04 puts the guards in `tools/evals`. **How to avoid:** criterion 2's control runs
`node --test tools/evals/copies.test.ts` (or `npm --prefix tools/evals run check` under the heavy lock). CI's Evals
check runs it on any workspace change (its paths filter covers both workspaces).

## Code Examples

Current `check` scripts [VERIFIED: both package.json files, read this session]:

Red:
```
"check": "tsc -p tsconfig.tools.json && node --test cycle-logs.test.ts tools/check-variants.test.ts && node ../tddux-refactor-workspace/tools/check-no-new-js.ts && node tools/provenance-honesty.selftest.mjs && node tools/row-guards.selftest.mjs && node tools/package-links.selftest.mjs && node tools/check-red-references.mjs && node tools/check-rgr-routing.selftest.mjs && node tools/check-rgr-routing.mjs && node tools/check-rgr-routing.evasions.mjs && node tools/check-variants.ts build && node tools/check-variants.ts && node selfcheck-routing.mjs && node extract-samples.mjs",
```

Refactor:
```
"check": "tsc -p tsconfig.tools.json && node --test tools/check-erasable-ts.test.ts tools/check-no-new-js.test.ts tools/is-main.test.ts tools/verify-scaffold.test.ts && node tools/check-erasable-ts.ts && node tools/check-no-new-js.ts && node tools/check-catalog.mjs && node tools/check-kerievsky.mjs && node tools/check-gof.mjs && node tools/check-extra-patterns.mjs && node tools/check-smells.mjs && node tools/check-crossrefs.mjs && node tools/check-principles.mjs && node tools/check-hygiene.mjs && node tools/check-functional.mjs && node tools/check-backing.mjs && node tools/verify-scaffold.mjs && node extract-samples.mjs"
```

Append ` && node check-evals.mjs` to each (or insert it early, after `tsc`, so a control fails fast; order is
discretion). Adding a non-`.test.ts` step does not change the workspace Stryker `testFiles` list (the regex picks only
`\S+\.test\.ts`).

D-07 email sample, built from parts so no address literal is committed or typed into a file:

```ts
const sample = ['probe', '@', 'example', '.invalid'].join('');
```

Write the temporary prompt from a value assembled at run time (for example a scratch `.ts` outside the repo that writes
the file), run `npm --prefix .claude/skills/<ws> run check`, confirm the exit code is non-zero and the message names
the file, then delete the file and confirm `git status` is clean. For the non-ASCII control, build the character with
`String.fromCharCode(0xe9)` (the Edit tool decodes `\u` escapes into the real character; see project memory).

## State of the Art

| Old approach | Current approach | When changed | Impact |
|--------------|------------------|--------------|--------|
| Count ratchet `EXPECTED_OPEN` over declared states | per-entry recorded verdict vs measured | this phase | closures and swaps fail at the entry |
| E2E prompt hygiene checked by hand, red only, not in `check` | both workspaces, every `e2e-*` dir, in `check` and CI | this phase | criterion 3 |
| Skill list hardcoded in tests (`identity.test.ts:162`) | read from `plugins/tddux/skills/` | this phase | a fifth skill or a rename fails until every listing agrees |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The test-code Stryker row applies Stryker's default mutators (including regex and method-expression mutators) to test files as well as the muir node-test mutators, so every filter term and regex in a new test must be required for a test to fail | Anti-Patterns, Pattern 2 | Low: if only the muir mutators run, the guidance is stricter than needed, not wrong. Confirm on the first CI mutation run. |
| A2 | Widening the red sweep from `e2e-red-*` plus `e2e-rgr-routing` to every `e2e-*` dir does not conflict with `selfcheck-routing.mjs`'s own scoping (that script is separate and unchanged) | P4 | Low: only `check-evals.mjs`'s constant changes. |
| A3 | Lars accepts the D-06 deviation: the refactor `check-evals.mjs` gains the red sweep, and the red sweep widens, instead of both being added as they stand | P3, P4 | Medium: without it criterion 3 is false for the refactor workspace and for `e2e-rgr-srvx`. The edit stays inside two grandfathered `.mjs` files and is not a port. |

## Open Questions

1. **Separate `skill-list.test.ts` or extend `identity.test.ts`?**
   - Known: `identity.test.ts` already reads three of the five files and holds the hardcoded list; extending it needs no
     `package.json` change.
   - Recommendation: extend `identity.test.ts` (smaller change, one home for identity and listing), unless the plan
     wants per-requirement files; then add `skill-list.test.ts` to the `check` list.
2. **Does the D-02 "net-zero swap" control need the old code?**
   - Known: the old behavior is established by reading (G3); reproducing it needs a scratch edit of the suite.
   - Recommendation: record the old behavior from G3 in the SUMMARY and run the swap only against the new code
     (mark a caught entry `open` and an open entry `ceiling`; expect exit 1 naming the first).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | all checks | yes | v26.13.0 local; CI 22/24/26 | - |
| git | `check-no-new-js.ts`, D-03 survey | yes | - | - |
| `tools/evals/node_modules` | node:test runs with madrox | yes (installed) | as pinned | `npm ci --prefix tools/evals` |
| workspace `node_modules` | workspace `check` (`tsc`) | yes (both) | as pinned | `npm ci --prefix .claude/skills/<ws>` |
| Stryker | mutation 100 | CI only | 10.1.1 | none locally, by rule |

No missing dependency.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | node:test (built in), `@muirjs/madrox-node-test` 0.0.2 for tables; TypeScript 6.0.3 type check |
| Config file | `tools/evals/package.json` `scripts.check` (hand list); `tools/evals/tsconfig.json` |
| Quick run command | `node --test tools/evals/copies.test.ts tools/evals/identity.test.ts` (existing `stryker-base` + `identity` pair measured: 17 tests, 491 ms) |
| Full suite command | `npm --prefix tools/evals run check` (heavy lock), `npm --prefix .claude/skills/tddux-red-workspace run check`, `npm --prefix .claude/skills/tddux-refactor-workspace run check` |
| Mutation | Evals mutation CI (`workflow_dispatch` with `force` for the milestone gate); never local |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| GATE-01 | suite green at HEAD with recorded verdicts | script | `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` (exit 0, about 4 s) | yes (edited) |
| GATE-01 | an entry whose recorded verdict differs from the measured one fails, named | control (manual, recorded) | flip one entry's `verdict` in place, run the command above, expect exit 1 and `[VERDICT ] <id>`; revert | - |
| GATE-01 | an entry with no verdict fails before any gate run | control | delete one entry's `verdict`, run, expect exit 1 naming it; revert | - |
| GATE-01 | net-zero swap fails | control | caught entry -> `open`, open entry -> `ceiling`, run, expect exit 1; revert | - |
| PORT-06 | every (a)/(b) copy agrees on its shared part | unit | `node --test tools/evals/copies.test.ts` | no - Wave 0 |
| PORT-06 | a one-copy edit is flagged | unit (fixture rows) + control | same command; control: edit one real copy, run, expect fail naming the file; revert | no - Wave 0 |
| PORT-06 | a renamed or missing copy fails | unit | same command (the read throws) | no - Wave 0 |
| PORT-08 | sweep runs in each workspace check | script | `npm --prefix .claude/skills/tddux-red-workspace run check`; same for refactor | yes (edited) |
| PORT-08 | non-ASCII or non-approved email in an e2e prompt fails | control (D-07) | temporary prompt in red `e2e-rgr-srvx/prompts/` and in a refactor `e2e-*/prompts/` dir; `node .claude/skills/<ws>/check-evals.mjs` exits 1; then full `npm run check` red; remove | - |
| PORT-08 | red and refactor sweep regions stay identical | unit | `node --test tools/evals/copies.test.ts` | no - Wave 0 |
| SRC-01 | every listing place equals the folder set; CHANGELOG names every folder | unit | `node --test tools/evals/identity.test.ts` | yes (edited) |
| SRC-01 | renaming a skill in one place fails | unit (fixture rows) + control | same command; control: rename in one README region, run, expect fail; revert | partly |
| all | new tests reach mutation 100 | CI | Evals mutation workflow, test-code row | CI |

### Sampling Rate
- **Per task commit:** the quick command for the touched requirement (each under 5 s).
- **Per wave merge:** both workspace `npm run check` runs and `npm --prefix tools/evals run check` (heavy lock).
- **Phase gate:** all green locally, then Evals check CI green on push; Evals mutation at 100 before the milestone
  closes (project memory: phases may close below 100, the milestone may not).

### Wave 0 Gaps
- [ ] `tools/evals/copies.test.ts` - PORT-06 (and the check-evals region once PORT-08 lands)
- [ ] `tools/evals/package.json` `check` list - add the new test file name(s)
- [ ] `.github/workflows/evals-mutation.yml` - paths filter and key pathspecs for the files the new tests read

## Security Domain

`security_enforcement` is absent from `.planning/config.json`, so it is treated as enabled.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | - |
| V3 Session Management | no | - |
| V4 Access Control | no | - |
| V5 Input Validation | yes (narrow) | the checks parse repo-owned JSON and Markdown; fail closed on read or parse errors (existing `fail()` pattern) |
| V6 Cryptography | no | - |
| V8 Data Protection / privacy | yes | email allowlist inversion over committed e2e content (AGENTS.md) |
| V14 Configuration | yes | workflow edits keep `permissions: contents: read`, SHA-pinned actions, `persist-credentials: false` (enforced by `identity.test.ts:59-67`) |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Maintainer work address leaks through a test sample or control prompt | Information disclosure | samples from parts with `example.invalid`; never write the forbidden value even as a needle; delete control files before commit; `git status` check |
| A guard that cannot fail (empty set, missing file read as pass) | Tampering (silent bypass) | non-empty assertions; reads that throw on a missing path; fixture rows proving each rule fails |
| A control mutation left in a shipped file | Tampering | evasion suite mutates a temp copy only (rule 2, unchanged); manual controls reverted and confirmed with `git diff --exit-code` |
| Workflow change widens the token | Elevation of privilege | `identity.test.ts` workflow findings stay green |

## Sources

### Primary (HIGH confidence, read or run in this repo this session)
- `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` (full read), `--list` and full run output
- `.claude/skills/tddux-red-workspace/check-evals.mjs`, `.claude/skills/tddux-refactor-workspace/check-evals.mjs`
  (full read) and runs
- Both workspace `package.json`, `tools/evals/package.json`, `tools/evals/stryker.base.ts`,
  `tools/evals/stryker-base.test.ts`, `tools/evals/identity.test.ts`, parts of `tools/evals/check-skills.ts`,
  `tools/evals/check-cases.ts`, `tools/evals/guards.ts`, refactor `tools/check-hygiene.mjs`, `tools/check-no-new-js.ts`
- `.github/workflows/evals-check.yml`, `.github/workflows/evals-mutation.yml`, `.github/workflows/names-check.yml`
- `git ls-files` surveys, sha256 hashes, `git diff --no-index` of every same-named pair; scratch scripts applying each
  shared-part rule and simulating the widened sweeps (scratchpad only, nothing written to the repo)
- `.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md` (B3, B4, G5, Q8 correction), `23.2-RULINGS.md` (the
  "eight places" ruling), `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`

### Secondary / Tertiary
- None. No web source was needed: the phase uses only in-repo tooling.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - nothing new; versions read from package.json files.
- Architecture: HIGH - every pattern has a working model in the repo (`stryker-base.test.ts`, `identity.test.ts`).
- Pitfalls: HIGH for 1-4 and 6 (measured or read); A1 (mutator set on test files) is the one assumption.

**Research date:** 2026-12-09
**Valid until:** until Phase 25 starts editing the workspaces (copies and the evasion list change then); about 2 weeks.
