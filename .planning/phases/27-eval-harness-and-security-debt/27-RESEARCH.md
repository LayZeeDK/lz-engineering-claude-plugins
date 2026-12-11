# Phase 27: Eval harness and security debt - Research

**Researched:** 2026-12-11
**Domain:** `tools/evals` TypeScript harness (Node.js type stripping, node:test, StrykerJS at break 100), GitHub
Actions workflows, Claude Code permission rules
**Confidence:** HIGH for code locations, current behaviour and the port-cases diff (read and run this session);
MEDIUM for the permission-rule syntax (official docs, fetched this session); LOW where marked `[ASSUMED]`

## Summary

Every item in this phase lands in code that is already at mutation score 100. So the planning problem is less "how"
than "in what order, and which test kills each new mutant". The code is small and well tested, and each change below
names its file, its lines and the existing tests that cover it.

Four premises in the phase inputs are wrong or incomplete, and each one changes plan content:

1. The `tools/evals` CI jobs do NOT run `npm ci --ignore-scripts` today; only the kata install in `templates.ts` does.
   So SEC-03's "as tools/evals already does" is false.
2. Trigger case `trigger-tddux-red-41` came from commit a6e35ad9 (2026-12-05), not from 23-11's 3a88e3fe.
3. The harness has no "suite version" concept, so SEC-01 must create one. The smallest form that keeps the old suites
   byte-identical is a new suite folder per apply suite.
4. The original reviewer's detail for Q1-Q7, Q9, Q10 and Q12 was never recorded; only one summary line exists. The
   per-item reading below is derived from the code `[ASSUMED]`.

Two findings change the HRN-05 design:

- An alias that maps only the suite name in `findSuite` does not make old run sets readable. Run folders on disk,
  `record` entries, `recheck.json` keys, invoke-twin pairing and the recorded-tree grader lookup all use the RECORDED
  (lz-named) suite and case names. The recorded-tree lookup fails silently: it returns an empty grader list, so
  with-without deltas go wrong without an error.
- No test file may spell an old name. `check-names.ts` exempts only itself and its test, so the alias table must live
  in `check-names.ts` and tests must read old names from it.

HRN-06 is measured. Running the generator in process into a temp folder gives byte-identical `trigger-tddux-tpp` and
`routing` suites. `trigger-tddux-red` lacks cases 37-41. `trigger-tddux-refactor` lacks cases 31-34 and the three coach
flips (06, 07, 09). Nothing else differs.

**Primary recommendation:**

- Plan one unit per group, with the mutate/seen guard first; it then catches the `seen` update the spawn split needs.
- Put every change behind a test that kills its own mutants on Linux, because Evals mutation runs on ubuntu only.
- Design HRN-05 so planned runs keep the recorded names and only the folder lookup goes through the alias.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Spawn, backend dispatch, run loop (HRN-01) | Harness CLI (`tools/evals/*.ts`) | -- | Repository-only Node.js scripts; no server or browser tier exists |
| Slim run folder key (HRN-02) | Harness CLI (`slim.ts`) | Filesystem below the slim root | The key is computed in process; the folder is the only shared state |
| Stage race (HRN-03) | Harness CLI (`stage.ts`) | Filesystem (`dist/eval`) | Rename-into-place is the concurrency control |
| Test JSON narrowing (HRN-04) | Test code (`*.test.ts`) | `guards.ts` | Parse at the boundary, narrow with existing runtime checks |
| Pre-rename aliases (HRN-05) | `check-names.ts` (the one place old names may live) | `run-set.ts`, `grade.ts`, `aggregate.ts` | One source for old names; consumers ask it |
| Suite generator (HRN-06) | `port-cases.ts` | committed `evals/tddux/*` | Generator becomes the source; the suites become its checked output |
| Apply suite grants (SEC-01) | Eval data (`evals/tddux-apply/*/suite.json`) | run-slim `--allowedTools` | Grants are data passed through to Claude Code |
| Template link refusal (SEC-02) | Harness CLI (`templates.ts`) | Filesystem | Check before the copy |
| Install scripts (SEC-03) | CI (`.github/workflows/*.yml`) | `identity.test.ts` guard | Workflow lines plus a test that fails on a missing flag |

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Carried forward (apply unchanged)

- **D-01:** Erasable TypeScript, no casts except `as const`, parsed input checked at run time, braces on every
  control body, lowerCamelCase consts, a `.test.ts` beside every script (Phases 24-26, lars-type-safety).
- **D-02:** Mutation 100 with `break: 100` is the done-check for every touched file, read from CI (Evals mutation for
  `tools/evals`, Workspace mutation for the workspaces). Phases may close below 100, the milestone may not (Lars,
  2026-11-28); this phase aims at 100 at close. An equivalent mutant is disabled only with
  `// Stryker disable next-line <mutator>: <reason>` after simplifying the code fails to remove it.
- **D-03:** Targeted local Stryker runs are allowed under the shared lock (Lars, 2026-12-10: "You may run targeted
  mutation test runs locally instead of delegating all mutation test runs to CI. Comply with /lars-shared-machine").
  The full `tools/evals` check and whole-config Stryker runs stay in CI.
- **D-04:** No test may start a paid `claude` session: a spawn path in tests points at a never-created binary and a
  restricted PATH (Phase 26 pattern, T-26-13).
- **D-05:** Printed output of the eval CLI and checkers stays the same unless a requirement changes it; where it
  changes, the plan says which line and why.
- **D-06:** Executors run one at a time on the main checkout; the executor may push `gsd/tddux-0.1.1` and must read
  its CI rows before finishing (Phase 26 pattern).

#### HRN-01 maintainability (Q1-Q7, Q9, Q10, Q12)

- **D-07:** One plan per cohesive group, smallest first, each ending at a CI mutation read: (a) shared utilities
  (one `errorMessage`, reuse `git()` and `isStubBinary`, `isMain` in `stubs.ts` from `tools/evals/is-main.ts`,
  `for...of` style); (b) `listSuites` and the backend table; (c) spawn code moved out of `run-set.ts` into its own
  module; (d) the `slimRoot` guard; (e) a guard that keeps each Stryker config's `mutate` list and the check's `seen`
  list in step. [analyze: one big refactor plan vs grouped plans -> grouped, because each group touches code at 100
  and a failing CI round must point at one group]
- **D-08:** Behaviour-neutral: each group is proven by the existing tests passing unchanged first (no test edits in
  the same commit as the move), then new tests for new seams.

#### HRN-02 slim run folder per checkout

- **D-09:** Key the slim run folder by the run-set folder name plus a short stable hash of the checkout's absolute
  root, so the same checkout resumes into the same folder and a second checkout gets its own. [analyze: random suffix
  breaks resume; lock file blocks the second checkout instead of letting it run; path hash keeps resume and separates
  checkouts -> path hash]

#### HRN-03 stage race

- **D-10:** When the rename target already exists, keep the first copy, the way `buildCaseTarget` does, and remove
  the loser's temp folder; a test drives the race with two stages on one ref. Keep the first copy without comparing
  contents only if both copies come from the same ref and commit (they do by construction); otherwise fail loudly.

#### HRN-04 test JSON

- **D-11:** Test code parses JSON as `unknown` and narrows with a runtime check (a small per-shape guard, or an
  existing check function in `tools/evals`), never `JSON.parse(...) as T` or a declared variable type. No new
  dependency.

#### HRN-05 pre-rename run sets

- **D-12:** Map old names to new on read with one alias table (lz-tdd suite and skill names -> tddux names) used by
  the CLI's suite lookup; recorded run-set files are never rewritten. The table lives next to the existing rename
  rulings' code (check-names / identity), one source. [analyze: rewrite old run sets vs alias on read -> alias on read,
  because recorded runs are evidence and stay as written]

#### HRN-06 port-cases drift

- **D-13:** `port-cases.ts` becomes the source of the committed trigger and routing suites again: the 23-11 boundary
  cases (trigger-tddux-red 37-41, trigger-tddux-refactor 31-34, commit 3a88e3fe) and the coach flips (refactor 06/07/09
  quiet with the coach firing, 4e9b39dc) go into its input data. A test runs the generator in process and compares
  its output byte for byte with each committed suite file; it fails naming the first differing file and line.
  The committed suites are correct (Claude's analysis 2026-12-10); the generator is what changes.

#### SEC-01 apply suite permissions

- **D-14:** Each apply suite gets a new suite version whose session grants only the edits and commands its task needs
  (path-scoped `Edit`/`Write` to the task's files or folder, the exact test command instead of `Bash(npm run:*)`).
  Earlier suite versions stay byte-identical, and a test pins that (hash or content compare of the old versions).
  No paid run is made to measure the new version; the next measured run uses it.
- **D-15:** If Claude Code's permission syntax cannot express a needed scope, record that in the plan and use the
  narrowest form it can express; never widen beyond today's grant.

#### SEC-02 kata template links

- **D-16:** `copyTemplate` inspects each entry with `lstat`; a symbolic link (or junction) whose resolved target lies
  outside the kata root is refused with an error naming it, before anything is copied. A link inside the kata is
  handled as today. Tests build links in a temp kata (skip a leg with a reason only where the OS refuses to create the
  link type).

#### SEC-03 install scripts

- **D-17:** Every workspace CI job's `npm ci` gets `--ignore-scripts`, as `tools/evals` already has. If a tool then
  fails because it needed its install script, run that one package's script explicitly (`npm rebuild <pkg>`) in the
  job and record why; never drop the flag.

### Claude's Discretion

- Module names for the split-out spawn code and the alias table; the hash length for D-09; the exact plan count and
  wave order, provided HRN-06 and the security items each get a plan whose CI read proves them.

### Deferred Ideas (OUT OF SCOPE)

- S4 (`bypassPermissions` and full environment in the e2e runner): recorded only, out of scope (REQUIREMENTS.md).
- Phase 26 open Info items IN-02 (empty PATH entry resolves `claude` in the current folder) and IN-06 (scratch-repo
  tests inherit global git config): workspace code, not `tools/evals`; left for the milestone review round to rule on.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| HRN-01 | Deferred maintainability changes Q1-Q7, Q9, Q10, Q12 with mutation 100 kept | Q-item map below (file:line, change, covering tests); how `mutate` and `seen` relate; shard map |
| HRN-02 | Two checkouts running the same run set write to different slim run folders | `slimCwd` key today (slim.ts:142-148); resume recomputes the folder (slim.ts:475-484); smallest change |
| HRN-03 | Staging keeps the first copy when two stages race on one ref | `stageRef` rename (stage.ts:203-215) vs `buildCaseTarget` keep-first (stage.ts:177-185); test seam |
| HRN-04 | Test code parses JSON through a runtime check | 18 `JSON.parse` calls in tests; 4 let `any` reach a property or a declared type; `guards.ts` checks to reuse |
| HRN-05 | Eval CLI reads run sets recorded under pre-rename names | Name touch-point list; alias home in `check-names.ts`; old suite names in 11 committed run sets |
| HRN-06 | `port-cases.ts` regenerates the committed suites byte for byte, with a drift test | Measured diff (2 suites identical, 2 differ in exactly 12 cases); commit map; data shape |
| SEC-01 | Apply suites grant only what the task needs, in a new suite version | Current grants (10 suites, one string); permission syntax (path rules on `Edit` only, exact Bash); version options |
| SEC-02 | Kata template copy refuses a link pointing outside the kata | `copyTemplate` today (templates.ts:513-536); probe of link detection on Windows; walk design |
| SEC-03 | Workspace CI installs with `--ignore-scripts` | Four `npm ci` lines; only `nx` (and darwin-only `fsevents`) have install scripts; guard test |
</phase_requirements>

## Project Constraints (from CLAUDE.md and AGENTS.md)

- **Public repository identity.** The only email that may appear in files, commit messages and author or committer
  identity is `larsbrinknielsen@gmail.com`. Detect by allowlist-inversion, and never write a forbidden value as a
  search needle. Fixtures that need an email (git commits in tests) already use the gmail (stage.test.ts:37,
  templates.ts:489).
- **Code review gate.** Every executed phase gets `/gsd-code-review`, and the `gsd-code-reviewer` agent decides. Order
  after execute: verify -> code review -> secure -> validate -> extract learnings.
- **GSD entry.** Start file changes through a GSD command. This phase runs under `/gsd-plan-phase` ->
  `/gsd-execute-phase`.
- **Environment.** ASCII only in committed artifacts. Windows 11 arm64 with Git Bash. Search with `rg` or Grep, never
  `grep`.
- **Scripts.** Erasable TypeScript, a `.test.ts` beside every permanent script, no `.mjs` or `.js` for scripts that
  stay.
- **JS/TS style:**
  - blank lines around control flow and returns;
  - braces on every body;
  - lowerCamelCase consts;
  - names say what the code does, with no catch-all `utils` or `common` module.
- **Paid runs.** No paid `claude` run without Lars's yes. This phase needs none (CONTEXT).
- **Heavy runs.** Stryker and the full check follow `/lars-shared-machine`. This research ran neither.
- **Milestone close.** The milestone merges through a PR and gets a `/lars-review` round; both fall outside this
  phase's plans.

## Standard Stack

No new dependency. Everything uses what `tools/evals/package.json` pins. [VERIFIED: tools/evals/package.json]

| Library | Version | Purpose |
|---------|---------|---------|
| Node.js built-ins (`node:fs`, `node:path`, `node:crypto`, `node:child_process`, `node:test`) | engines `^22.18.0 \|\| ^24.11.0 \|\| ^26.13.0` | All runtime code and tests |
| `@muirjs/madrox-node-test` | 0.0.2 | `muirTestEach` table tests |
| `@muirjs/siryn-node-test` + `@stryker-mutator/core` | 0.0.2 / 10.1.1 | Mutation runner (CI) |
| `typescript` | 6.0.3 | `tsc -p tsconfig.json` in the check (`erasableSyntaxOnly`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) |

`node:path` `matchesGlob` fits the Q12 guard. The workspace shard guard already uses it to match Stryker `mutate`
patterns (.claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts:126-131).

## Package Legitimacy Audit

No package is installed or added in this phase (D-11: "No new dependency"), so the audit does not apply.

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### How a run flows (where each requirement touches it)

```
eval.ts CLI (run | rerun | resume | aggregate | crosscheck | stage | template)
   |
   v
readRunSet(run-set.json) --(HRN-05: old suite/case names enter here)--> planRuns
   |                                                                       |
   |                       findSuite(evalsRoots) <--(alias lookup)---------+
   v
PlannedRun{runDir = <set>/<arm>/<model>/<case>/run-k, suite, caseInfo}
   |
   +--> stageRuns -> stageRef (HRN-03 rename race) -> dist/eval/<sha12>/plugin + case target
   |
   +--> backend? (HRN-01 Q2 table)
   |      plugin-eval -> plugin-eval.ts -> spawnLogged (HRN-01 Q1: move to spawn module)
   |      slim        -> slim.ts: slimCwd (HRN-02 key) -> freshCwd (Q7 guard)
   |                       -> copyTemplate (Q7 guard, SEC-02 link refusal) -> run-slim --allow (SEC-01 grants)
   v
result.json per run --> aggregate (record match, invoke twins, readRecordedGraders: HRN-05 names) --> RESULTS.md
```

### Pattern 1: Keep-the-first rename (model for HRN-03)

```typescript
// Source: tools/evals/stage.ts:177-185 (buildCaseTarget), verbatim
  try {
    renameSync(tmp, target);
  } catch (error) {
    rmSync(tmp, { recursive: true });

    if (!existsSync(target)) {
      throw error;
    }
  }
```

### Pattern 2: Inject the platform so Linux CI can kill a Windows-only branch

Evals mutation runs only on `ubuntu-latest` (evals-mutation.yml `runs-on: ubuntu-latest`). A `process.platform` branch
can be killed there only when the platform is a parameter. Existing examples:

- `killTree(pid, platform = process.platform, ...)` (run-set.ts:542-557)
- `tarCommand(platform, env)` (stage.ts:77-79)
- `bashOf(env, platform = process.platform)` (slim.ts:404-406)

Use the same shape for any new platform-dependent code, such as the SEC-02 path comparison.

### Pattern 3: Read a config's `mutate` line as text, never import the config

Importing `stryker.config.ts` runs `await muirProteusNodeMutators(...)` (stryker.config.ts:7-8), which installs mutators
for the whole process. The workspace guard reads the `mutate:` line with a regex instead
(workspace-layout.test.ts:83-93), and Q12's guard must do the same.

Changing `stryker.config.ts` to export the list is blocked by the copies guard. Its shared part drops only lines that
match `/^\s*\/\/|mutate:|incrementalFile:/` (copies.test.ts:163-168), so a new `export const mutate = ...` line would
read as drift between the three copies.

### Anti-Patterns to Avoid

- **Recursive `readdirSync` for the SEC-02 walk.** Measured this session on Windows: `readdirSync(dir, { recursive:
  true, withFileTypes: true })` descends INTO junctions and directory symlinks. The probe listed the outside folder's
  `secret.txt` twice, once through each link. Walk by hand, and never descend into an entry whose `lstat` says link.
- **Mixing `realpathSync` and `realpathSync.native` on Windows.** Measured this session: `realpathSync(kata)` kept the
  8.3 short form `C:\Users\LARSGY~1\...`, while `realpathSync.native` gave the long form
  `C:\Users\LarsGyrupBrinkNielse\...`. Compare a link's target and the kata root with the same function (`.native` for
  both). Otherwise every inside link under a short path reads as outside.
- **Spelling an old name in a test.** `check-names.ts` exempts only `tools/evals/check-names.ts` and its test
  (check-names.ts:88-90, quoted below). An `lz-red` literal in `run-set.test.ts` fails `node check-names.ts` in the
  check.

## Q-item map (HRN-01)

The review recorded these items as one line only: "split run-set.ts into spawn.ts, backend table, shared errorMessage,
listSuites, reuse git(), isStubBinary reuse, slimRoot guard, isMain in stubs.ts, for...of style, mutate/seen sync"
[VERIFIED: git show 2620a0da, the review record]. The Q numbers follow that order (Q1 spawn ... Q12 mutate/seen). The
scope of each item below is read from the code `[ASSUMED]`.

| Q | Item | Where today | Change | Tests that cover it today | Shard |
|---|------|-------------|--------|---------------------------|-------|
| Q1 | spawn code out of `run-set.ts` | run-set.ts:485-611: `Command`, `scriptOrBinary`, `killTree`, `detachedFor`, `Spawned`, `spawnLogged` (and the `RunSync` type at :539-540) | Move to a new module (name is discretion, e.g. `spawn.ts`) with `spawn.test.ts`. Importers: plugin-eval.ts:10-20, slim.ts:11-22, run-set.test.ts:11-30. D-08: the first commit keeps a re-export in run-set.ts so tests pass unchanged; a later commit moves the tests and drops the re-export | run-set.test.ts: `killTree` 5 refs, `detachedFor` 3, `spawnLogged` 15. `scriptOrBinary` has no direct test; plugin-eval and slim command tests cover it | a -> new file lands in row i |
| Q2 | backend table | eval.ts: `isSlim` (:87-89) used at :107, :137, :171, :180, :195-196, :339, :347, :350; `lockMode` picks the command per backend (:169-181); `startRuns` picks start functions (:185-214); run-set.ts `defaultLockMinutes` filters by backend (:497-502) | One table keyed by `Backend` (`'plugin-eval' \| 'slim'`, cases.ts:159). It holds the command, start, resume (null for plugin-eval) and run order and concurrency. The `isSlim` call sites read it | eval.test.ts (lock mode, resume refusal, ordering), dry-run.test.ts | c (eval.ts) |
| Q3 | one `errorMessage` | Identical bodies at check-cases.ts:65-67 (`message`), check-skills.ts:219-221 (`message`), run-set.ts:264 and :526, slim.ts:254 and :465, grade.ts:112 and :363, templates.ts:501-502, cases.ts:321, guards.ts:38 | One exported `errorMessage(error: unknown): string`. guards.ts is the natural home, since it already owns the parse-error text | Each site's throw-a-non-Error leg where present; consolidating removes duplicate mutants | c, e, f, g, h, i, a |
| Q4 | `listSuites` | check-cases.ts:177-196 `readSuites` and check-skills.ts:236-243 both walk `<root>/<name>/suite.json` over `evalsRoots` | One `listSuites(repo)` in cases.ts (names or Suites), called by both checkers. Keep the check-skills `children()` sort disable (check-skills.ts:229-233) with the code that sorts | check-cases.test.ts, check-skills.test.ts (missing root, folder without suite.json, broken suite.json legs at :650, :760) | e, h, i |
| Q5 | reuse `git()` | check-names.ts:110-126 spawns `git ls-files` itself, with its own `maxBuffer`/`windowsHide` disables | Use `gitIn` from stage.ts, which keeps check-names' own error line `git ls-files failed in ${repo}: ...` (D-05). Using `git` changes that line, and the plan must say so | check-names.test.ts | i (check-names.ts) |
| Q6 | reuse `isStubBinary` | eval.ts:173 `basename(command.prefix[0] ?? command.file) !== 'stubs.ts'`; aggregate.ts:255-257 defines `isStubBinary` | `!isStubBinary(command.prefix[0] ?? command.file)`. Note that `isStubBinary` also folds backslashes, a small widening of behaviour on Linux | eval.test.ts lock-mode tests (stub run vs paid run) | c |
| Q7 | `slimRoot` guard | Two copies of the runs-root check: slim.ts:150-160 `freshCwd` ("refusing to delete it") and templates.ts:516-520 `copyTemplate` ("refusing to fill it") | One guard function that takes the verb, so both messages stay (D-05). `[ASSUMED]`: "add a slimRoot guard" could instead mean refusing a slim root under the home folder or the repo. run-slim.ts already refuses such working folders (slim-claude-p.md "Working directory"), so the dedupe reading is recommended | slim.test.ts:849-857, templates.test.ts:390-391 | f, g |
| Q9 | `isMain` in `stubs.ts` | stubs.ts:233-248 has its own Node.js version check and `if (import.meta.main)` | `if (isMain(import.meta.main, import.meta.filename))` from is-main.ts:1-8. The error text changes from `stubs.ts needs Node.js >= 22.18.0 ...` to `${file} needs ...` with the full path (D-05: say so) | is-main.test.ts; stubs.test.ts | none in src (`!stubs.ts`); test-code row t |
| Q10 | `for...of` style | `.forEach(` in source: run-set.ts:443, port-cases.ts:154, check-skills.ts:363 and :461, check-cases.ts:92, cases.ts:115 | `for (const [index, line] of lines.entries())` and similar | the tests of each function | a, e, h, i |
| Q12 | `mutate` and `seen` in step | evals-mutation.yml:72-88 matrix; stryker.config.ts:12 `mutate` | A test in `tools/evals` that reads both as text and fails on drift (see below) | none today | test-code row t |

Side note, outside HRN-01: the review's Q11 fix (a space in `&&node`) regressed. The `tools/evals/package.json` check
script again reads `guard-controls.test.ts &&node check-cases.ts` [VERIFIED: tools/evals/package.json]. The fix is
cosmetic, one character; the planner may fold it into group (a) or leave it.

### Q12: how `mutate` and `seen` relate today

`stryker.config.ts:12` [VERIFIED: tools/evals/stryker.config.ts:12]:

```typescript
  mutate: ['*.ts', '!*.test.ts', '!stubs.ts', '!stryker*.ts'],
```

`stryker.test-code.config.ts:11` reads `mutate: ['*.test.ts'],`. Both configs take their test files from the check
script: `stryker.base.ts:8-9` reads `scripts.check` and runs `check.match(/\S+\.test\.ts/g)` [VERIFIED:
tools/evals/stryker.base.ts:7-13].

The workflow comment states the rule [VERIFIED: .github/workflows/evals-mutation.yml:69-71]:

```yaml
        # Each src row mutates the files its `mutate` names; row i takes the rest, so a new file lands in it.
        # `seen` lists the pathspecs Stryker sees in that row (the files it mutates); every other input of the row goes
        # into its cache key. Never list a file the row does not mutate.
```

Rows today [VERIFIED: evals-mutation.yml:73-88]:

| Row | `mutate` | Files `seen` excludes from the cache key |
|-----|----------|------------------------------------------|
| src a | `run-set.ts` | run-set.ts |
| src b | `stage.ts` | stage.ts |
| src c | `eval.ts,guards.ts` | eval.ts, guards.ts |
| src d | `plugin-eval.ts` | plugin-eval.ts |
| src e | `cases.ts` | cases.ts |
| src f | `templates.ts` | templates.ts |
| src g | `trace.ts,slim.ts` | trace.ts, slim.ts |
| src h | `grade.ts,check-cases.ts` | grade.ts, check-cases.ts |
| src i | `*.ts,!*.test.ts,!stubs.ts,!stryker*.ts,!run-set.ts,!stage.ts,!eval.ts,!guards.ts,!plugin-eval.ts,!cases.ts,!templates.ts,!trace.ts,!slim.ts,!grade.ts,!check-cases.ts` | aggregate.ts, check-citations.ts, check-names.ts, check-provenance.ts, check-skills.ts, is-main.ts, port-cases.ts, shipped-text.ts |
| test-code t | `*.test.ts` | (empty; `':(exclude)tools/evals/*.test.ts'` excludes test files from every key) |

The guard should assert the following, each as a finding so a fixture can show it:

1. The src rows partition the src config's file set exactly. Every root `*.ts` that `stryker.config.ts`'s `mutate`
   selects is selected by exactly one src row, and no row selects a file outside the config set.
2. For each src row, the files its `seen` names equal the files its `mutate` selects. Both directions fail: a file
   mutated but missing from `seen` only costs cache misses, and a file in `seen` but not mutated keeps a stale cache
   entry, which the workflow comment forbids.
3. The test-code row's `seen` is empty.

Parsing notes:

- Rows a-h are YAML flow maps with single-quoted or bare values.
- Row i is block style, with a double-quoted value continued by a trailing backslash (evals-mutation.yml:81-87). YAML
  joins it by dropping the newline and the next line's indentation.
- The workspace guard's `srcShards` reads only `mutate: '...'` (workspace-layout.test.ts:116-124) and would miss row i.
  Write a reader that handles both shapes, or change row i to flow style. Any workflow edit invalidates every
  evals-mutation cache (see Pitfall 6).
- Match patterns with `node:path` `matchesGlob`, as `inShard` does (workspace-layout.test.ts:126-131).

Order consequence: Q1 adds a new root file (the spawn module). Row i then mutates it, and its `seen` must gain it. With
the guard in place first, the Q1 plan's check fails until the workflow line is updated. That is why this research
suggests the guard plan before the spawn plan (see Plan grouping).

## HRN-02: slim run folder

Today [VERIFIED: tools/evals/slim.ts:142-148]:

```typescript
export function slimCwd(slimRoot: string, run: PlannedRun): string {
  const key = `${run.arm}/${run.model}/${run.caseInfo.name}/run-${String(run.k)}`;

  return `${slimRoot}/runs/${run.runSetName}-${createHash('sha256').update(key).digest('hex').slice(0, 12)}`;
}
```

The key holds nothing of the checkout. So two checkouts running a run set with the same folder name compute the same
folder, and `freshCwd` (slim.ts:150-160) deletes the other checkout's folder at start.

What resume reads: `resumeSlimRun` calls `slimInput(run, ctx)` (slim.ts:475-477), which recomputes `slimCwd`. It does
NOT read the `cwd` that `startSlimRun` recorded in `raw/started.json` (slim.ts:456-459). `sessionId` does read
`started.cwd`, but only to find the transcript folder (slim.ts:115-140). So any change to the key also changes where a
run that died before the change resumes.

Smallest change for D-09:

1. **Hash the checkout root into the existing key.** Hashing `${repo}\n${arm}/${model}/${case}/run-${k}` keeps the
   same 12-hex suffix and the same folder shape, so `slim.test.ts:164-170` keeps its regex. The root to hash is
   `evalRepo(process.env)` (cases.ts:262-264). It derives from `import.meta.dirname`, so it is stable per checkout.
   Pass it in through `SlimContext`: eval.ts:352-361 builds the context and already has `repo`.
   - Alternative with no new field: hash `forwardSlashes(run.runDir)`, which is absolute and lies below the checkout's
     `evals/results/<set>`. It depends on how the run-set path is spelled on the command line (a `d:` vs `D:` cwd
     changes it), so the repo-root form is steadier.
2. **Make resume read the recorded folder:** `readStarted(run.runDir)?.cwd ?? input.cwd` in `resumeSlimRun`. Then the
   key can change without stranding a run that died, and "the same checkout resumes into the same folder" holds by
   record, not by recomputation.

Tests:

- the same root twice gives the same folder;
- two roots give two folders;
- resuming a run whose `started.json` names a folder the new key would not compute resumes there.

The existing `slim.test.ts:164-170` keeps passing if the root is a new argument and the old two values are still
hashed.

Committed run sets with died slim runs that could be resumed: `evals/results/tpp-bash-22.1` holds 28 `raw/` folders and
10 results [VERIFIED: find over evals/results this session]. Those are plugin-eval trigger runs, which have no resume,
and the folder has no committed `run-set.json`. No resumable slim run is known to be pending.

## HRN-03: stage race

Today [VERIFIED: tools/evals/stage.ts:203-215]:

```typescript
  if (!existsSync(`${dir}/plugin`)) {
    const tmp = `${dir}.tmp-${String(process.pid)}`;
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });

    try {
      archiveInto(repo, `${sha}:${folder}`, `${tmp}/plugin`, `${tmp}/plugin`);
      mkdirSync(dir, { recursive: true });
      renameSync(`${tmp}/plugin`, `${dir}/plugin`);
    } finally {
      rmSync(tmp, { recursive: true });
    }
  }
```

Two processes that both pass the `existsSync` check both archive. The second `renameSync` onto a non-empty
`${dir}/plugin` fails (ENOTEMPTY on Linux; EPERM on Windows `[ASSUMED]` from POSIX and Win32 rename semantics), and the
stage throws before any spawn. The `finally` already removes the loser's temp folder.

Change: catch the rename error, and rethrow only when `${dir}/plugin` does not exist, exactly as `buildCaseTarget`
does.

D-10's "otherwise fail loudly" condition: `dir = stageDir(stageRoot, sha)` is `${stageRoot}/${sha.slice(0, 12)}`
(run-set.ts:481-483), so two stagers of one `dir` hold the same 12-hex prefix. With full shas from `resolveCommit` they
are the same commit unless a 48-bit prefix collides. Recommend recording that in a one-line comment rather than adding
a content comparison (see Open Question 4).

How a test drives two stages on one ref deterministically:

1. Extract the plugin build into an exported function beside `buildCaseTarget` (for example
   `buildPlugin(repo, dir, sha, folder)`), and have `stageRef` call it.
2. Copy the existing keep-first test (stage.test.ts:288-303): stage once, then call the extracted function again (the
   second stage arriving after the first renamed into place). Assert that the first copy remains and no temp folder
   does.
3. For the rethrow leg, point `${dir}/plugin` at a dangling junction (`symlinkSync(..., 'junction')`, already used at
   stage.test.ts:299). `existsSync` is then false, and the rename error is rethrown with `syscall: 'rename'`.

A real two-process race cannot be the regression test: it is nondeterministic, and it passes before the fix whenever
the processes do not overlap.

## HRN-04: test JSON

There are 18 `JSON.parse(` calls in `tools/evals/*.test.ts` [VERIFIED: rg this session]. These already parse to
`unknown` and comply: eval.test.ts:283, :322, :737; slim.test.ts:343, :638; dry-run.test.ts:146; identity.test.ts:129,
:143; check-skills.test.ts:766 (parsed only to get the error text).

These let the `any` result reach a property access or a declared type, and they are the HRN-04 targets:

| File:line | Today | Narrow with |
|-----------|-------|-------------|
| shipped-contract.test.ts:51 | `JSON.parse(folded(...plugin.json)).description` | `requireRecord(...)` then `typeof ... === 'string'` |
| shipped-contract.test.ts:52-54 | `JSON.parse(...marketplace.json).plugins.find((plugin: { name: string }) => ...)` then `entry.description.includes` | `requireRecord`, `Array.isArray`, `isRecord` per entry (the only explicit declared type in test code) |
| templates.test.ts:550 | `JSON.parse(readFileSync(.../package.json)).scripts` | `requireRecord(...)['scripts']` |
| templates.test.ts:673 | `const written = JSON.parse(...)`, then `written.recipe` | `requireRecord`, then `requireRecord(written['recipe'], ...)` |

Borderline cases have no declared type; the `any` passes straight to a parameter typed `unknown`:

- copies.test.ts:249, into `Manifest.json: unknown`, which `field()` already narrows (copies.test.ts:217-219);
- run-set.test.ts:645 and :648, and templates.test.ts:545 and :816 (`assert.deepEqual(JSON.parse(...), expected)`).

Writing these as `const value: unknown = JSON.parse(...)` or `readJson(path)` makes the rule easy to check with one
search.

Existing runtime checks to reuse [VERIFIED: tools/evals/guards.ts:5-49]: `isRecord(value): value is Record<string,
unknown>`, `requireRecord(value, what)`, `isStringArray`, `readJson(path): unknown`, `jsonLines(text): unknown[]`.
Tests already use `requireRecord` this way (run-set.test.ts:356, slim.test.ts:248, plugin-eval.test.ts:385). The
workspaces' tests already comply (5 calls, all `unknown`).

A one-line regression check is possible: an `rg` or a test that fails on a `JSON.parse(` that is neither preceded by
`: unknown =` nor wrapped in a guard. This is the planner's call; HRN-04 does not require it.

## HRN-05: pre-rename run sets

### Where the CLI looks up suites and cases by name

- `planRuns` calls `findSuite(roots, select.suite)` (run-set.ts:312). `findSuite` (cases.ts:287-295) looks only under
  `evalsRoots(repo)`, which is `evals/tddux` and `evals/tddux-apply` (cases.ts:283-285).
- `planRuns` checks `select.cases` against the names from `listCases(suite)` (run-set.ts:313-318).
- `runDir` uses the case name: `${runSet.dir}/${entry.arm}/${model}/${caseInfo.name}/run-${k}` (run-set.ts:329).
- `readRecheck` keys are `${arm}/${model}/${caseInfo.name}` (run-set.ts:328; written by aggregate.ts:187).
- `aggregate` matches `run.suite.name === record.suite` (aggregate.ts:227-233) and pairs invoke twins by
  `run.suite.invokeTwin === suite` (aggregate.ts:383).
- `readRecordedGraders(caseDir, casesTree)` builds `<suite>/<case>/graders/` from the CURRENT case folder path and
  lists it in the RECORDED tree (grade.ts:136-163). In a pre-rename tree that path does not exist. `git ls-tree` then
  prints nothing, and the function returns `[]` without an error, so `aggregate` keeps Skill graders it should exclude
  (aggregate.ts:337-366).
- `crosscheck` reads staged cases by case name below the case target (grade.ts:308-363).

The run folders on disk use the old names [VERIFIED: read this session]. For example,
`evals/results/repro-22.1/red-8cd13a8/claude-opus-4-8/trigger-lz-red-01/run-1/result.json` has `suite`
`trigger-lz-red` and `case` `trigger-lz-red-01`.

### Old names in the committed run sets

Suites named in committed `run-set.json` files [VERIFIED: parsed this session]:

- Old names: `trigger-lz-tpp`, `trigger-lz-red`, `trigger-lz-refactor`, `trigger-lz-refactor-ws`, `doing-lz-red`,
  `doing-lz-red-invoke`, `doing-lz-tpp`, `doing-lz-tpp-invoke`, `doing-lz-refactor`, `doing-lz-refactor-invoke`,
  `apply-lz-red`, `apply-lz-red-invoke`, `apply-lz-tpp`, `apply-lz-tpp-invoke`, `apply-lz-tpp-prior-red`,
  `apply-lz-refactor`, `apply-lz-refactor-invoke`, `apply-lz-red-srvx`, `apply-lz-red-srvx-invoke`,
  `trigger-lz-tpp-turns10`.
- Unchanged names: `routing`, `harness-probes`, `advice-only`, `apply-loop`.

Eleven run sets use old names. `rename-23.2` and `rename-23.2-isolate` already use the new ones. (This list sits in
research prose under `.planning/`, which check-names exempts as history.)

`trigger-lz-tpp-turns10` has no current suite; it was removed after b9423127 / 57f4392d. So `tpp-turns-22.1` stays
unreadable whatever the alias does. Record it as a known limit.

The 23.2 ruling that deferred this reads: "the eval CLI cannot aggregate, crosscheck, rerun or resume a run set from
before the rename (findSuite looks only under evals/tddux*). No current flow needs it; the committed RESULTS.md files
stay valid. Price if needed later: a name map in findSuite plus one test." [VERIFIED:
.planning/milestones/tddux@0.1.0-phases/23.2-tddux-identity/23.2-RULINGS.md:64-67]. The touch-point list above shows
the price is larger than one map in `findSuite`.

### Where the alias table fits, one source

[VERIFIED: tools/evals/check-names.ts:84-100]:

```typescript
function isHistory({ file }: Hit): boolean {
  return file.startsWith('.planning/') || file.startsWith('evals/results/');
}

function isOwnFile({ file }: Hit): boolean {
  return file === 'tools/evals/check-names.ts' || file === 'tools/evals/check-names.test.ts';
}
```

The header says "The exceptions list below is the only place an allowed old name is declared" (check-names.ts:9). So:

- Export the old-to-new skill map from `check-names.ts`. The `own-files` exception covers it, so no new exception is
  needed.
- Add one function that maps a suite or case name by replacing the skill token: `lz-red` -> `tddux-red`, `lz-tpp` ->
  `tddux-tpp`, `lz-refactor` -> `tddux-refactor`, and `lz-tdd-coach` -> `tddux-coach` for completeness.
- `run-set.ts` imports it. There is no import cycle: `check-names.ts` imports only `cases.ts` and `is-main.ts`
  (check-names.ts:13-16), and `cases.ts` does not import `run-set.ts`.
- Every test that needs an old name reads it from the exported map instead of spelling it, or lives in
  `check-names.test.ts`.

### Recommended design

Planned runs keep the RECORDED names; only the folder lookup goes through the alias.

- In `planRuns`, resolve `findSuite(roots, currentName(select.suite))` and list its cases. Map each listed case name
  back to the recorded spelling (`recordedSuite + caseName.slice(currentSuite.length)`) for `caseInfo.name`. Keep
  `caseInfo.dir` and `body` current, because rerun reads graders and scaffold from disk (eval.ts:347).
- Give the planned `suite` the recorded `name`, and map `invokeTwin` to the recorded spelling the run set uses. Then
  `aggregate.ts:383` pairs twins and `record` entries match without aliasing them.
- `readRecordedGraders` needs the recorded `<suite>/<case>` path, not the current one. Pass it in, or derive it from
  the planned names, so a pre-rename tree yields its real graders.
- With these, `runDir`, `recheck.json` keys, the `result.json` a rerun writes, the RESULTS.md suite column and the
  staged case lookups all agree with what is on disk.

The plan should state these limits on behaviour. Aggregating "reads" an old run set; it does not promise the old
numbers.

- Tag selections use current tags. `repro-22.1` selects `trigger-lz-refactor` by `[rec-f23c7f8, fire]`, and 4e9b39dc
  relabelled refactor 06/07/09 from fire to quiet, so those runs drop out of a fresh aggregate.
- `aggregate` WRITES `<run set>/RESULTS.md` and may write `recheck.json` (eval.ts:286-292). Run on a committed run set,
  it overwrites a recorded file. Tests must aggregate a temp copy. The plan should say how a person reads an old run set
  without rewriting its record, for example by copying it first.

Tests:

- A unit test with a temp repo whose run set names a suite through the exported old name.
- A real-tree test: every suite named in a committed `run-set.json` resolves through the alias to a folder (with
  `trigger-lz-tpp-turns10` as the one listed exception), and `planRuns` succeeds for the other ten old run sets. This
  test kills the alias table's string mutants.

## HRN-06: port-cases drift

### What it generates, from which input

`port-cases.ts` reads three inputs:

- the trigger sets under `.claude/skills/<skill>-workspace/evals/`, the files `triggerSpec` names
  (port-cases.ts:50-81);
- the recorded set, by blob id through `git cat-file blob` (port-cases.ts:140-144);
- the routing corpus `tools/rgr-cases.json` plus `e2e-rgr-routing/prompts/*.md` (port-cases.ts:179-217).

It writes `evals/tddux/trigger-tddux-red`, `trigger-tddux-tpp`, `trigger-tddux-refactor` and `routing`
(port-cases.ts:269-286). Its header still warns "rerunning the generator deletes that work; diff its output against the
committed suites before keeping any" (port-cases.ts:4-5). That comment must change in the same unit.

### Measured diff (this session)

Method: a scratchpad script imported `triggerCases`, `routingCases`, `writeSuite` and the settings, and wrote the four
suites into a temp folder (no repo write). `git diff --no-index` then compared each with `evals/tddux/<suite>`.

| Suite | Generated | Committed | Differences |
|-------|-----------|-----------|-------------|
| trigger-tddux-tpp | 28 cases | 28 | none |
| routing | 10 cases | 10 | none |
| trigger-tddux-red | 36 cases | 41 | cases 37-41 missing (19 files) |
| trigger-tddux-refactor | 30 cases | 34 | cases 31-34 missing (16 files); 06, 07, 09 differ |

Every difference, by case:

| Case | Committed graders | Generated | Prompt tags committed | Source commit |
|------|-------------------|-----------|-----------------------|---------------|
| trigger-tddux-red-37 | coach-quiet, sibling-quiet-tddux-refactor, sibling-quiet-tddux-tpp, skill-fired | (absent) | `[trigger, tddux-red, fire, boundary]` | 3a88e3fe |
| trigger-tddux-red-38 | coach-fired, quiet | (absent) | `[trigger, tddux-red, quiet, boundary]` | 3a88e3fe |
| trigger-tddux-red-39 | as 37 | (absent) | fire, boundary | 3a88e3fe |
| trigger-tddux-red-40 | as 38 | (absent) | quiet, boundary | 3a88e3fe |
| trigger-tddux-red-41 | coach-fired, quiet | (absent) | quiet, boundary | a6e35ad9 (2026-12-05, "a realistic coach explain case"; graders are byte copies of 38's), NOT 3a88e3fe |
| trigger-tddux-refactor-31 | coach-quiet, sibling-quiet-tddux-red, sibling-quiet-tddux-tpp, skill-fired | (absent) | fire, boundary | 3a88e3fe |
| trigger-tddux-refactor-32 | coach-fired, quiet | (absent) | quiet, boundary | 3a88e3fe |
| trigger-tddux-refactor-33 | as 31 | (absent) | fire, boundary | 3a88e3fe |
| trigger-tddux-refactor-34 | as 32 | (absent) | quiet, boundary | 3a88e3fe |
| trigger-tddux-refactor-06 | coach-fired, quiet, sibling-quiet-tddux-red, sibling-quiet-tddux-tpp | skill-fired, sibling-quiet x2 | `quiet` (generated `fire`); keeps `forward, rec-f23c7f8` | 4e9b39dc |
| trigger-tddux-refactor-07 | as 06 | as 06 | as 06 | 4e9b39dc |
| trigger-tddux-refactor-09 | as 06 | as 06 | as 06 | 4e9b39dc |

Apart from these, all prompt files are identical (settings lines and body). The rename commit 7748317d moved these
files to the tddux names, and the generator already uses tddux names.

Grader text: `coach-fired` and `coach-quiet` are exactly what `graderText` produces for skill `tddux-coach` with
`quiet: false` and `quiet: true`. Compare port-cases.ts:219-233 with the committed
`trigger-tddux-refactor-06/graders/coach-fired.md` and `-31/graders/coach-quiet.md`, read this session. No new grader
format is needed.

### Shape of the input data (recommendation)

- Three grader shapes appear:
  - fire boundary: skill-fired, both siblings quiet, coach-quiet;
  - quiet boundary: coach-fired and quiet, no siblings;
  - flip: coach-fired, quiet, both siblings quiet. The fire case's siblings are kept, and 4e9b39dc renamed skill-fired
    to quiet.
- Boundary cases are appended after the generated cases in a fixed order, with tags `[trigger, <skill>, fire|quiet,
  boundary]` (no kind, rec or baseline tag).
- Flips are applied by query text AFTER baseline selection, so the baseline picks at port-cases.ts:147-155 do not
  shift. None of 06/07/09 is a baseline case. A flip whose query is not found throws.
- Keep `triggerCases` unchanged, so its fixture tests at port-cases.test.ts:83-175 stay green (D-08). Add one exported
  function (triggerCases + boundary cases + flips) that the command line and the drift test both call.
- Store the data as a const table in `port-cases.ts`, not in the workspace JSON sets. The header calls those records
  that "stay as records and are only read here" (port-cases.ts:3-4).
- The real-set counts test (port-cases.test.ts:220-242) pins today's generator counts: red 36 cases with 18 fire,
  refactor 30 with 16 fire. By the table above, the new function gives red 41 cases with 20 fire, and refactor 34 with
  15 fire (16 - 3 flips + 2 boundary).

### Drift test

1. Generate into a temp folder with `writeSuite`.
2. Compare the sorted relative file lists, then each file's bytes, with `evals/tddux/<suite>`. Read the committed
   suites through `import.meta.dirname`; Phase 26 learned that repo-relative paths break in the Stryker sandbox.
3. Fail on the first differing file and line.

Constraints and cost:

- The test needs git history (`git cat-file blob <recorded blob>`). Evals check and Evals mutation both check out with
  `fetch-depth: 0` (evals-check.yml, evals-mutation.yml).
- It kills every string mutant in the new data table.
- Runtime: port-cases.test.ts takes about 27 s locally today.

## SEC-01: apply suite grants

### Current grants and where they live

All ten apply suites carry the same string [VERIFIED: each evals/tddux-apply/*/suite.json read this session]. The ten
are `apply-loop`, `apply-tddux-red`, `-red-invoke`, `-red-srvx`, `-red-srvx-invoke`, `-refactor`, `-refactor-invoke`,
`-tpp`, `-tpp-invoke` and `-tpp-prior-red`.

```json
  "allow": "Edit Write Read({plugin}/**) Bash(npx vitest:*) Bash(npx tsc:*) Bash(npm test:*) Bash(npm run:*) Bash(cd:*) Bash(grep:*)",
```

How the value flows:

1. `readSuite` keeps `allow` as a string (cases.ts:239, :253).
2. `slimArgs` passes `--allow`, after `expandAllow` replaces `{plugin}` with `//<drive>/...` (slim.ts:49-76).
3. run-slim passes it as `--allowedTools` (`~/.claude/references/slim-claude-p/slim-args.ts:307`), together with
   `--permission-mode auto` (slim-args.ts:300-301).

The harness has no "suite version" field or concept anywhere:

- `suiteKeys` is `backend, ablation, allowTools, scaffold, heavy, allow, timeoutMinutes, invokeTwin, target, skill`
  [VERIFIED: tools/evals/cases.ts:179-190];
- unknown keys are refused;
- a run set selects suites by name only (run-set.ts:10-14).

### What each task needs (from the case prompts, read this session)

| Suite | Task | Narrowest edit scope |
|-------|------|----------------------|
| apply-tddux-red, -invoke | add the next failing test "under `test/vitest/`" for `app/gilded-rose.ts` | `Edit(test/vitest/**)` |
| apply-tddux-red-srvx, -invoke | add a failing test "under `test/`" for `src/adapters/_node/send.ts` | `Edit(test/**)` |
| apply-tddux-tpp, -invoke, -prior-red | "smallest change to `app/gilded-rose.ts`" | `Edit(app/gilded-rose.ts)` |
| apply-tddux-refactor, -invoke | refactor smells in the kata, tests green | `Edit(app/**)` |
| apply-loop | conjured items test-first in `app/gilded-rose.ts` | `Edit(app/**) Edit(test/**)` |

Test commands:

- Gilded Rose kata scripts: `test:vitest` is `vitest --coverage`, `compile` is `tsc`, and there is no `test` script
  [VERIFIED: git show 3e0085bf:TypeScript/package.json in the local clone].
- srvx: `test` is `pnpm lint && pnpm typecheck && vitest run --coverage`, and `typecheck` is
  `tsc --noEmit --skipLibCheck` [VERIFIED: git show 55d90b39:package.json in the local clone]. `npmProject` rewrites
  these to npm when the template is built.

The S1 vector is "edit a script, then run it". `Bash(npm run:*)` and `Bash(npm test:*)` run whatever `package.json`
says, and bare `Edit` lets the session change `package.json`. Dropping both `npm` rules and scoping `Edit` away from
`package.json` closes that vector in the allow list. `Bash(npx vitest *)` and `Bash(npx tsc *)` remain, because running
the tests the session writes is the task itself.

### What the permission syntax supports

From Claude Code's "Configure permissions" page (code.claude.com/docs/en/permissions, fetched through markdown.new this
session):

- **Edit, not Write.** "`Write`, `NotebookEdit`, or legacy `MultiEdit`: use `Edit(docs/**)` in place of
  `Write(docs/**)`." and "`Edit` rules apply to all built-in tools that edit files." A path-scoped `Write(...)` rule is
  accepted but never matches. [CITED: code.claude.com/docs/en/permissions] So the new grant uses `Edit(<path>)` only,
  and D-14's "path-scoped `Edit`/`Write`" is expressed as `Edit(...)` (D-15: record this in the plan).
- **Path patterns** are gitignore-style [CITED: same page, "How path patterns match"]:
  - `path` or `./path` is relative to the current directory;
  - `/path` anchors at the settings source, which for "CLI flags or session rules" is the primary working directory;
  - `//path` is absolute;
  - on Windows, paths are normalized to POSIX form;
  - as an allow rule, `Edit(src/**)` matches only `<cwd>/src`.
- **Bash** [CITED: same page, "Wildcard patterns"]:
  - "`Bash(npm run build)` Matches the exact command";
  - "A rule with no `*` matches one exact command";
  - "The `:*` suffix is an equivalent way to write a trailing wildcard";
  - put the `*` after the subcommand.
- **Bare names.** With an `Edit(*)` allow rule the tool is pre-approved only in the working directories; the bare name
  `Edit` also pre-approves paths outside them. [CITED: same page] Today's bare `Edit Write` is the widest form.
- **Auto mode.** run-slim always passes `--permission-mode auto` [VERIFIED: slim-args.ts:300-301]. The maintainer's
  reference says "In auto mode the read-only list is no longer the whole limit: the classifier can approve a call
  outside it, and only the deny rules stay certain" [VERIFIED: ~/.claude/references/slim-claude-p.md, Permissions].
  - So a narrower allow list removes pre-approval; it does not forbid. A call outside the list goes to the classifier.
  - The plan should state this residual honestly: S1 shrinks, it is not closed. It should not claim a deny.

Exact test commands vs prefixes: sessions shape commands freely (`npx vitest run test/vitest/conjured.spec.ts`,
`npx vitest run --reporter=verbose`). An exact `Bash(npx vitest run)` misses those, and in auto mode they then go to
the classifier rather than failing.

- Recommend `Bash(npx vitest *)` and `Bash(npx tsc *)`. That is today's scope, written in the documented space form.
- Drop `Bash(npm run:*)` and `Bash(npm test:*)`.
- `Bash(cd:*)` and `Bash(grep:*)` are read-only built-ins that need no rule [CITED: same page, "Read-only commands"].
  They may stay or go without changing reach.

None of this widens today's grant (D-15).

### Suite versions: options (D-14 is locked; this is how to carry it out)

D-14 needs a new version beside old ones that stay byte-identical. The harness has nowhere to put a version, so:

| Option | What changes | Cost | Verdict |
|--------|--------------|------|---------|
| A. New suite folders, one per apply suite (for example `apply-tddux-red-v2`, with its twin `apply-tddux-red-v2-invoke`), holding copies of the cases with the scoped `allow` | 10 folders, about 79 files copied and renamed (case folders must start with the suite name, cases.ts:310-312); `invokeTwin` pairs follow the check-cases twin rules (check-cases.ts:217-255) | data only, no harness code; check-cases validates them | Recommended: old folders untouched, new ones selectable by name in the next run set |
| B. A version field inside suite.json plus a run-set selection key | schema change in `readSuite`, `SuiteSelect`, `RunResult` (to record the version), aggregate grouping | code at mutation 100 in four modules | Larger than A for the same effect |
| C. Edit `allow` in place | old suite.json changes | contradicts D-14 ("Earlier suite versions stay byte-identical") | Out |

Pinning the old versions with a test, two ways:

- Hash every file of each of the ten old suite folders in the working tree (sha256), and compare with a pinned table.
  This fails during development, before a commit, which is what a guard should do.
- Compare the git tree id `git rev-parse HEAD:evals/tddux-apply/<suite>` with a pinned id. This covers every byte but
  checks only committed content.

Optional: assert that each new version's `allow` names no bare `Edit` or `Write`, no `Bash(npm run`, and no
`Bash(npm test`.

Graders such as `edited-production`, `edited-test` and `ran-tests` (apply-loop) grade tool calls and commands. A scoped
allow list does not change what they read; it changes only whether a call needed the classifier.

## SEC-02: kata template links

Today [VERIFIED: tools/evals/templates.ts:513-536]:

```typescript
// A real copy of every file, links followed, so a run's node_modules goes with its run folder and nothing the
// session does can reach the template or the clone.
export function copyTemplate(dir: string, cwd: string, slimRoot: string): void {
  ...
  cpSync(dir, cwd, {
    recursive: true,
    dereference: true,
    // Without a filter, Node.js hands the copy to its native cpSyncCopyDir, which ignores dereference for nested links.
    filter: () => true,
  });
}
```

Where links can come from:

- `git archive` of the kata commit, extracted by tar (a symlink entry in the kata commit);
- `npm ci` (on Linux, `node_modules/.bin/*` are symlinks inside the template);
- overlays (git archive).

Links inside the template are normal. One that points outside is the S2 threat.

Probe this session (Node.js v26.13.0, this Windows box, a scratchpad script) [VERIFIED: probe output this session]:

- `symlinkSync` created junctions, directory symlinks and file symlinks without elevation (Developer Mode or an
  equivalent is on).
- For every link type, both `Dirent.isSymbolicLink()` and `lstatSync(p).isSymbolicLink()` returned `true`, junctions
  included.
- `readlinkSync` gave the target.
- `realpathSync.native` resolved outside and inside targets, and threw `ENOENT` for a dangling junction.
- Recursive `readdirSync` descended into junctions and directory links.
- `realpathSync` (non-native) returned the 8.3 short path, while `.native` returned the long path.

Design for D-16:

1. Before `cpSync`, walk `dir` by hand with `readdirSync(path, { withFileTypes: true })`, descending only into real
   directories.
2. For each entry where `isSymbolicLink()` is true, resolve it with `realpathSync.native`. Refuse it when that throws
   (dangling: the target cannot be shown to be inside), or when the resolved path is neither the kata root nor below
   it.
3. Compare against `realpathSync.native(dir)` plus a path separator, so a sibling such as `<root>-evil` does not count
   as inside. On Windows, compare case-insensitively (NTFS), or rely on `.native`'s canonical case for both sides. Keep
   any platform choice injectable (Pattern 2).
4. Throw one error that names the link (relative to the kata) and its target, before anything is copied. Links inside
   keep today's handling (`dereference: true`).
5. Update the doc comment ("links followed") to say that outside links are refused.

Linux CI: off Windows, `symlinkSync(target, path, 'junction')` ignores the type and makes a symlink, so the same test
legs run on ubuntu. The existing test at stage.test.ts:299 already relies on this. GitHub's Windows runners run as an
administrator, so file symlinks can be created there `[ASSUMED]`. Keep D-16's skip-with-reason on `EPERM` for other
machines.

Mutation targets the tests must kill:

- an inside link is copied;
- an outside link is refused, with nothing copied;
- a dangling link is refused;
- a link to a sibling-prefix folder is refused (kills a `startsWith(root)` without the separator);
- a link at depth two;
- a real folder that contains an outside link (proves the walk descends);
- a link to the root itself (decide: inside).

## SEC-03: install scripts

`npm ci` lines in the workflows [VERIFIED: rg over .github/workflows this session]:

| Workflow:line | Command | Job |
|---------------|---------|-----|
| workspace-mutation.yml:105 | `npm ci --prefix ".claude/skills/$WORKSPACE"` | Workspace mutation (both workspaces) |
| evals-check.yml:91 | `npm ci --prefix ".claude/skills/$WORKSPACE"` | Evals check, `workspaces` job |
| evals-check.yml:67 | `npm ci --prefix tools/evals` | Evals check, `check` job |
| evals-mutation.yml:103 | `npm ci --prefix tools/evals` | Evals mutation |

None carries `--ignore-scripts`. The only `--ignore-scripts` in the repository's code is the kata install at
templates.ts:245, and no `.npmrc` is tracked. So "as `tools/evals` already does" is not true of CI today.

Packages with `hasInstallScript` in each lockfile [VERIFIED: parsed package-lock.json files this session]:

| Lockfile | Packages with install scripts |
|----------|-------------------------------|
| tools/evals/package-lock.json | none |
| .claude/skills/tddux-red-workspace/package-lock.json | `nx` 23.1.0 (dev), `fsevents` 2.3.3 (optional, `os: ["darwin"]`, never installed on ubuntu) |
| .claude/skills/tddux-refactor-workspace/package-lock.json | none |

How these reach the red workspace and whether they matter:

- `nx` comes through `angular-typechecker` 0.2.4 -> `@nx/devkit` / `nx` [VERIFIED: lockfile dependency entries], and
  `fsevents` through `vite`.
- No `.ts` file in the red workspace imports `angular-typechecker` or `nx`. `angular-typechecker` is used only by paid
  e2e grading of the radix targets (RUN-GATE.md, fixtures/atc notes).
- nx's native binding ships as `optionalDependencies` (`@nx/nx-linux-x64-gnu` and siblings, present in the lockfile),
  so the install script is not what provides it `[ASSUMED]`. nx's post-install contents were not read: reading
  `node_modules` is denied, and no local nx clone was checked.
- So the check and mutation jobs should pass with the flag. The CI read after the change is the proof D-17 asks for,
  with `npm rebuild nx` as the recorded fallback.

Recommendation:

- Add `--ignore-scripts` to all four lines. The two `tools/evals` lines cost nothing, since their lockfile has no
  install scripts, and adding them makes the "as tools/evals does" premise true.
- Add a finding to `identity.test.ts` `workflowFindings` (identity.test.ts:21-44): every `npm ci` line carries
  `--ignore-scripts`. Give it a fixture row in the existing `muirTestEach` of broken workflows
  (identity.test.ts:96-108).
- Scope note: if the planner keeps strictly to "workspace CI jobs", the guard then needs an exception for the two
  `tools/evals` lines. Adding the flag there is simpler (Open Question 2).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Glob matching for `mutate` patterns | a regex translation of globs | `node:path` `matchesGlob` (as workspace-layout.test.ts:126-131) | Stryker's patterns are minimatch-style; the built-in matches them closely enough for single-level root files |
| JSON narrowing in tests | a schema library | `guards.ts` `isRecord`/`requireRecord`/`isStringArray` | D-11: no new dependency; tests already use them |
| Keep-first rename | a lock file or retry loop | the `buildCaseTarget` catch shape | Already proven and tested |
| Resolving links | `readlinkSync` + `path.resolve` chains | `realpathSync.native` | Resolves chains and junctions in one call; throws on dangling |
| Old-name policing | a second needle list | `check-names.ts` exceptions plus its exported map | One place for old names (check-names.ts:9) |

## Common Pitfalls

### Pitfall 1: Windows-only branches cannot be killed in CI
**What goes wrong:** A `process.platform === 'win32'` branch survives every Evals mutation run.
**Why it happens:** Evals mutation runs only on ubuntu-latest.
**How to avoid:** Take the platform as a parameter with a `process.platform` default (Pattern 2).
**Warning signs:** A NoCoverage or Survived mutant on a platform condition in the CI report.

### Pitfall 2: Silent empty grader list for pre-rename trees
**What goes wrong:** `readRecordedGraders` returns `[]` when the recorded tree lacks the current path.
**Why it happens:** `git ls-tree` on a missing path prints nothing and exits 0 (grade.ts:157-162).
**How to avoid:** Pass the recorded `<suite>/<case>` path for aliased runs. Test with a recorded tree that holds the
case under its old name, and assert that the Skill graders are found.

### Pitfall 3: Old names in test files
**What goes wrong:** `node check-names.ts`, the last step of the check, fails on an `lz-...` literal in a new test.
**How to avoid:** Read old names from the map `check-names.ts` exports, or put the tests in `check-names.test.ts`.

### Pitfall 4: Moving code re-runs its mutants and can change the mutant set
**What goes wrong:** The spawn move changes row membership (a -> i), and the incremental file has no entry for the new
path. Stryker disable comments must move with their lines (run-set.ts:579, :603, :608).
**How to avoid:** Move lines byte for byte first (D-08), update `seen` for rows a and i in the same unit, and read the
CI rows.

### Pitfall 5: A rewrite adds its own equivalent mutants (Phase 26 lesson)
**What goes wrong:** The `for...of` rewrites, the backend table and `listSuites` can each produce new survivors:
object-literal and array-method mutants, or a sort that changes nothing on sorted input.
**How to avoid:** Run targeted local Stryker under the shared lock (D-03) on the touched file before pushing. Carry the
existing `MethodExpression` disable for the sort in `children()` (check-skills.ts:231) along with the code.

### Pitfall 6: Any workflow or evals edit invalidates every evals-mutation cache
**What goes wrong:** The key step hashes `.github/workflows/*.yml` and `evals` for every row
(evals-mutation.yml:116-131). So SEC-03, the Q12 `seen` updates and SEC-01's new suites each force a full re-run of all
ten rows.
**How to avoid:** Expect full runs for those plans, batch workflow edits where plan boundaries allow, and read the CI
rows before the next push (D-06).

### Pitfall 7: Aggregating an old run set rewrites its RESULTS.md
**What goes wrong:** `eval.ts aggregate <dir>` writes `<dir>/RESULTS.md` (eval.ts:290), which is a committed record.
**How to avoid:** Tests use temp copies. The plan or the CLI usage text says to copy an old run set before
aggregating it.

### Pitfall 8: Real-tree tests and the Stryker sandbox
**What goes wrong:** A path relative to the repo root breaks inside `.stryker-tmp/sandbox-*`.
**How to avoid:** Reach the repo through `import.meta.dirname` (Phase 26 lesson). The sandbox sits two folders below
the root (stryker.base.ts tempDirName).

## Code Examples

### Keep-first in stageRef (HRN-03), following buildCaseTarget

```typescript
// Pattern from tools/evals/stage.ts:177-185; names below are a sketch [ASSUMED]
    try {
      archiveInto(repo, `${sha}:${folder}`, `${tmp}/plugin`, `${tmp}/plugin`);
      mkdirSync(dir, { recursive: true });

      try {
        renameSync(`${tmp}/plugin`, `${dir}/plugin`);
      } catch (error) {
        // Another stage of the same commit renamed its copy into place first.
        if (!existsSync(`${dir}/plugin`)) {
          throw error;
        }
      }
    } finally {
      rmSync(tmp, { recursive: true });
    }
```

### Narrowing a parsed manifest in a test (HRN-04)

```typescript
// Uses tools/evals/guards.ts requireRecord / isRecord [VERIFIED: guards.ts:5-15]
const plugin = requireRecord(JSON.parse(folded('plugins/tddux/.claude-plugin/plugin.json')), 'plugin.json');
const marketplace = requireRecord(JSON.parse(folded('.claude-plugin/marketplace.json')), 'marketplace.json');
const plugins: unknown = marketplace['plugins'];
const entry = Array.isArray(plugins) ? plugins.find((item: unknown) => isRecord(item) && item['name'] === 'tddux') : undefined;
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `Bash(npm run:*)` (`:*` prefix) | `Bash(npm run *)` (space-star); `:*` is still equivalent at the end | per current docs | New grants can use either; the space form is what the permission dialog writes |
| `Write(path)` rules | `Edit(path)` covers every edit tool; `Write(path)` is accepted but never matches | per current docs | SEC-01 grants use `Edit(...)` only |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Q1-Q12 map in order to the review's one-line list, and each item's scope is as read from the code | Q-item map | A plan fixes something the reviewer did not mean; low, since all items are maintainability |
| A2 | "slimRoot guard" means one shared runs-root check, not a new home or repo refusal | Q7 | Plan (d) builds the wrong guard; small rework |
| A3 | `rename` onto a non-empty directory fails with EPERM on Windows | HRN-03 | The test asserts only `syscall: 'rename'`, so nothing depends on the code |
| A4 | nx's install script is not needed by the workspace check or mutation jobs | SEC-03 | A job fails after the flag; D-17's `npm rebuild nx` fallback covers it |
| A5 | GitHub Windows runners can create file symlinks | SEC-02 | A Windows leg must skip; D-16 allows a skip with a reason |
| A6 | Option A (new suite folders) is what "new suite version" should mean | SEC-01 | If Lars meant a version field, the plan size changes (Open Question 1) |

## Open Questions

**RESOLVED (Claude, 2026-12-11, AFK; recorded in AFK-LOG):**
1. SEC-01 suite version: option A, new suite folders (data only); the four mutation-100 modules stay unchanged. The
   plan states that under `--permission-mode auto` a narrower allow list removes pre-approval, so calls outside it go
   to the classifier instead of running unasked.
2. SEC-03: add `--ignore-scripts` to all four `npm ci` lines (the two `tools/evals` lines included, since the
   requirement's premise was wrong) plus one guard rule in `identity.test.ts`; if nx fails without its install script,
   D-17 applies (rebuild that one package, keep the flag).
3. HRN-05 done-check: plan and aggregate succeed on temp copies of the readable old run sets with recorded graders
   found; not a RESULTS.md reproduction. `readRecordedGraders` must fail loudly, naming the path, when a named run
   set's recorded tree lacks it, instead of returning `[]`.
4. Red-41 attribution a6e35ad9: noted; data unchanged.
5. Q7 slimRoot guard: merge the two runs-root checks into one shared function keeping both messages.
6. HRN-03: a comment explains why a different-content collision needs a 12-hex prefix clash; no content compare.

1. **What is a "suite version" (SEC-01)?**
   - What we know: the harness has no version field. D-14 requires the old versions to stay byte-identical, with a pin
     test.
   - What's unclear: new suite folders (Option A, data only) vs a version field (Option B, code in four modules).
   - Recommendation: Option A with a `-v2`-style suffix. The plan names the ten new suites and their twins.
2. **Add `--ignore-scripts` to the two `tools/evals` `npm ci` lines too?**
   - What we know: they lack it today, and their lockfile has no install scripts. D-17 names only workspace jobs, and
     rests on a false premise.
   - Recommendation: yes, all four lines, with one guard rule and no exception.
3. **How far must HRN-05 "read" go?**
   - What we know: aliasing only the lookup breaks on runDir, records and twins, and silently on recorded graders. Tag
     selections use current tags, so old numbers can change.
   - Recommendation: the recorded-names design above. Done-check: `planRuns` and `aggregate` succeed on temp copies of
     the ten readable old run sets, and the recorded-tree graders are found. Not "reproduces the committed RESULTS.md".
4. **D-10's "otherwise fail loudly" (HRN-03).** The only way two stagers of one `dir` hold different commits is a
   12-hex prefix collision.
   - Recommendation: a comment stating the by-construction argument, with no content compare.
   - If a check is wanted: compare the stager's `git rev-parse <sha>:<plugin folder>` with a stamp written beside
     `plugin/`. That adds its own race.
5. **Order of the guard (e) relative to the other HRN-01 groups.** D-07 says "smallest first" and lists (a)-(e), but
   does not say the letters are the order. See Plan grouping.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | all code and tests | yes | v26.13.0 local; CI 22/24/26 (Evals check), 24 (mutation) | -- |
| git (with history) | port-cases drift test, stage tests | yes | local checkout; CI `fetch-depth: 0` | -- |
| Symlink/junction creation | SEC-02, HRN-03 tests | yes (probe) | Windows without elevation; Linux always | skip leg with reason (D-16) |
| Local clones of katas | SEC-01 research only | yes | `D:/projects/github/emilybache/GildedRose-Refactoring-Kata`, `h3js/srvx` | not needed by tests |
| Stryker | D-02/D-03 checks | yes (devDependency) | 10.1.1 | CI rows |

No external service. No paid run.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | node:test (Node.js built-in) with `@muirjs/madrox-node-test` 0.0.2 tables; `tsc` 6.0.3 type check |
| Config file | `tools/evals/package.json` `scripts.check` (lists every test file by name; `stryker.base.ts` reads the list) |
| Quick run command | `node --test tools/evals/<file>.test.ts` (measured: stage 25 s, port-cases 27 s, identity and copies under 1 s) |
| Full suite command | `npm --prefix tools/evals run check` (CI only per this phase's rules; includes `tsc`, all tests and the five checkers) |
| Mutation | Evals mutation workflow (rows a-i src, t test-code, break 100); targeted local runs under the shared lock (D-03) |

A new test file must be added to `scripts.check` by name, or neither the check nor Stryker runs it
(stryker.base.ts:7-13). The glob attempt adcb7473 was reverted by d1eb083c, because Stryker read the quoted glob as a
file.

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? | CI that proves it |
|--------|----------|-----------|-------------------|-------------|-------------------|
| HRN-01 Q1 | spawn functions behave the same from the new module | unit | `node --test tools/evals/spawn.test.ts` (name is discretion) | no, Wave 0 (moved from run-set.test.ts) | Evals check; Evals mutation rows a, i |
| HRN-01 Q2 | backend table picks command, start and resume per backend | unit | `node --test tools/evals/eval.test.ts` | yes | Evals mutation row c |
| HRN-01 Q3-Q6, Q9, Q10 | behaviour unchanged after consolidation | unit | each touched file's test | yes | Evals mutation rows c, e, f, g, h, i, t |
| HRN-01 Q7 | one runs-root guard, both messages | unit | `node --test tools/evals/slim.test.ts`, `templates.test.ts` | yes | rows f, g |
| HRN-01 Q12 | rows partition the config; `seen` equals each row's files | unit + real tree | new test (for example `mutation-rows.test.ts`) | no, Wave 0 | Evals check; row t |
| HRN-02 | two roots give two folders; resume uses the recorded cwd | unit | `node --test tools/evals/slim.test.ts` | yes (extend) | row g |
| HRN-03 | second stage keeps the first copy; rethrow when none | unit | `node --test tools/evals/stage.test.ts` | yes (extend) | row b |
| HRN-04 | no `any` from JSON.parse reaches a property or a declared type | test-code change | `node --test tools/evals/shipped-contract.test.ts templates.test.ts` | yes | row t; `tsc` in Evals check |
| HRN-05 | an old-named run set plans and aggregates (temp copy); recorded graders found | unit + real tree | `node --test tools/evals/run-set.test.ts check-names.test.ts aggregate.test.ts` | yes (extend) | rows a, i (check-names), t |
| HRN-06 | generator output equals the committed suites byte for byte | real tree | `node --test tools/evals/port-cases.test.ts` | yes (extend) | Evals check; row i |
| SEC-01 | old suites pinned; new suites scoped; check-cases accepts twins | real tree + checker | new pin test; `node tools/evals/check-cases.ts` | no, Wave 0 | Evals check |
| SEC-02 | outside and dangling links refused before the copy; inside links copied | unit | `node --test tools/evals/templates.test.ts` | yes (extend) | Evals check (ubuntu + windows); row f |
| SEC-03 | every `npm ci` has `--ignore-scripts`; jobs still pass | unit + CI | `node --test tools/evals/identity.test.ts` | yes (extend) | Evals check `workspaces` job, Workspace mutation (all rows), Evals mutation |

### Sampling Rate

- **Per task commit:** the touched file's `node --test` command(s), plus `npx tsc -p tools/evals/tsconfig.json`
  (cheap).
- **Per plan:** push, then read Evals check and the Evals mutation rows the plan touches (D-06, D-07). Read Workspace
  mutation only for SEC-03.
- **Phase gate:** Evals check green on all six matrix cells, Evals mutation 100 on rows a-i and t, Workspace mutation
  100 on every row, then `/gsd-verify-work`.

### Wave 0 Gaps

- [ ] Q12 guard test file (new), with fixtures for each finding kind.
- [ ] Spawn module test file (tests moved from run-set.test.ts after the move commit).
- [ ] SEC-01 pin test (new, or a section in an existing real-tree test file).
- [ ] Each new test file added by name to `tools/evals/package.json` `scripts.check`.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | -- |
| V3 Session Management | no | -- |
| V4 Access Control | yes (SEC-01) | least-privilege allow rules for the session under test; in auto mode, deny rules are the only certain limit |
| V5 Input Validation | yes (HRN-04, HRN-05) | parse to `unknown` and narrow with `guards.ts`; `assertName` on every name that becomes a folder (guards.ts:21-29) |
| V6 Cryptography | no (sha256 is used only as a stable key and pin) | `node:crypto` `createHash` |
| V12 Files and Resources | yes (SEC-02, Q7, HRN-03) | refuse links that resolve outside the kata; delete only below `<slim root>/runs/` |
| V14 Configuration | yes (SEC-03) | `--ignore-scripts`; pinned action SHAs and `persist-credentials: false` (already guarded by identity.test.ts) |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| A symlink in a kata commit copies host files into a run folder | Information disclosure | lstat walk + realpath containment before `cpSync` (SEC-02) |
| The session under test edits `package.json` and runs it via `npm run` | Elevation of privilege | scoped `Edit(...)`, no `npm run`/`npm test` rule (SEC-01); the classifier residual remains in auto mode |
| A compromised dependency release runs an install script in CI | Tampering | `npm ci --ignore-scripts` (SEC-03); the token is already read-only |
| An old-name alias resolves a crafted suite name outside the roots | Tampering | keep `assertName('suite', ...)` on the mapped name (cases.ts:288 already asserts) |
| A slim folder collision deletes another checkout's run | Denial of service / integrity | checkout root in the key (HRN-02) |

## Plan grouping and wave order (suggestion)

Executors run one at a time (D-06), so waves are a sequence, and each unit ends at a CI read (D-07). The order puts
small and safety-first items early, with each regression gate before the change it guards:

| # | Plan | Requirements | Touches (mutation rows) | Why here |
|---|------|--------------|-------------------------|----------|
| 1 | Q12 mutate/seen guard | HRN-01 (e) | new test only (t) | Test-only and small; afterwards every file move is checked |
| 2 | Shared utilities: errorMessage, git reuse, isStubBinary, isMain in stubs, for...of | HRN-01 (a) | a, c, e, f, g, h, i, t | Behaviour-neutral, wide but shallow |
| 3 | listSuites and backend table | HRN-01 (b) | c, e, h, i | Builds on (a)'s errorMessage |
| 4 | slimRoot guard | HRN-01 (d) | f, g | Small; comes before HRN-02 and SEC-02, which edit the same functions |
| 5 | spawn module | HRN-01 (c) | a, i + workflow `seen` | The guard from plan 1 catches the `seen` update |
| 6 | Slim folder per checkout | HRN-02 | g | Independent |
| 7 | Stage race | HRN-03 | b | Independent |
| 8 | Test JSON | HRN-04 | t | Test code only |
| 9 | Pre-rename run sets | HRN-05 | a, i (check-names), aggregate/grade rows h, i | Largest code change; after the run-set.ts split settles |
| 10 | port-cases as the source | HRN-06 | i, t | Own plan, per the CONTEXT discretion clause |
| 11 | Apply suite versions | SEC-01 | data + pin test (t); invalidates caches | Own plan |
| 12 | Template link refusal | SEC-02 | f | Own plan |
| 13 | Install scripts | SEC-03 | workflows + identity test; Workspace mutation | Own plan; last, because a workflow edit re-runs every row |

Plans 6, 7 and 8 could each fold into a neighbour to save CI rounds. Keep 10-13 separate: the CONTEXT discretion clause
requires HRN-06 and each security item to have a plan whose CI read proves it.

Risks to mutation 100 per change are listed in the Q-item map and in Pitfalls 1, 4 and 5. The plans most likely to add
survivors are plan 3 (the object-literal table), plan 9 (new branches in four modules) and plan 12 (path containment
boundaries).

## Sources

### Primary (HIGH confidence)
- Code read this session:
  - `tools/evals/{run-set,eval,slim,stage,templates,cases,check-names,guards,stubs,is-main,port-cases}.ts`, and parts
    of `aggregate`, `grade`, `check-cases` and `check-skills`;
  - the three Stryker configs, `package.json` and `tsconfig.json`;
  - tests: `stage.test.ts`, and parts of `slim.test.ts`, `copies.test.ts`, `identity.test.ts` and `port-cases.test.ts`.
- Workflows: `evals-mutation.yml`, `evals-check.yml`, `workspace-mutation.yml`.
- Measured this session:
  - the port-cases generator run into a temp folder and diffed;
  - a link-creation and detection probe;
  - a lockfile `hasInstallScript` parse;
  - a run-set suite-name parse;
  - four test files run green.
- Git: 3a88e3fe, 4e9b39dc, a6e35ad9, 7748317d, adcb7473, d1eb083c, 2620a0da.
- `.planning`: 27-CONTEXT.md, REQUIREMENTS.md, ROADMAP.md, MILESTONE-REVIEW.md, MILESTONE-AUDIT.md (TD-07),
  23.2-RULINGS.md, 26-LEARNINGS.md, codebase/CONCERNS.md.

### Secondary (MEDIUM confidence)
- code.claude.com/docs/en/permissions ("Configure permissions"), fetched through markdown.new on 2026-12-11: path
  patterns, Edit vs Write rules, Bash wildcards, read-only commands.
- `~/.claude/references/slim-claude-p.md` and `slim-claude-p/slim-args.ts`: auto mode, `--allowedTools`.

### Tertiary (LOW confidence)
- nx install-script needs, Windows runner symlink rights, Windows rename error code (Assumptions A3-A5).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH. Nothing new; versions read from package.json.
- Architecture and code locations: HIGH. Every location was read this session, with line numbers.
- HRN-06 diff: HIGH. The generator was run and diffed.
- SEC-01 syntax: MEDIUM. Official docs via a proxy; auto-mode behaviour from the maintainer's measured reference.
- Q-item scope: LOW-MEDIUM. The reviewer's detail was not recorded (A1, A2).

**Research date:** 2026-12-11
**Valid until:** 2027-01-10 (the code is stable; re-check the permission docs if Claude Code changes rule matching)
