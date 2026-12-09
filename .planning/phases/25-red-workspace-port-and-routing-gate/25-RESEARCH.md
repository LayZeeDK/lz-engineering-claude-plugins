# Phase 25: Red workspace port and routing gate - Research

**Researched:** 2026-12-09
**Domain:** Erasable TypeScript port of a node:test/Stryker script workspace; a deterministic Markdown routing gate
**Confidence:** HIGH (every rule candidate, count and runtime fact below was measured on the tree this session unless
tagged otherwise)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Order of work

- **D-01:** Port and split first with no behaviour change, then close evasions, then add the GATE-03 case. The port
  is proven by the gate, its self-test and the evasion suite giving the same results on the same corpus before and
  after (success criterion 2); evasion work then lands in the ported code once, not twice. -- **Reversibility:**
  reversible.

#### How the port is done

- **D-02:** Port by `git mv` to `.ts` and typing the existing logic, not by rewrite. Erasable syntax only (Node.js runs
  the files directly); no casts except `as const`; JSON and other parsed input checked at run time (lars-type-safety).
  The split (D-05) is the one restructure. -- **Reversibility:** reversible.
- **D-03:** Every `*.selftest.mjs` becomes a `node:test` `.test.ts` beside the script it tests, using the `@muirjs/*`
  packages already in the workspace (Lars, 2026-12-08). Scripts that are themselves checks (the evasion suite,
  `selfcheck-routing`, `check-evals`, `extract-samples`, the builders under `variants/` and `treatment/`) also get a
  `.test.ts` beside them that drives them on fixtures or temp copies, following `tools/evals/guard-controls.test.ts`.
- **D-04:** The workspace `check` chain, `tools/evals/copies.test.ts`, `tools/evals/guard-controls.test.ts`,
  `.github/workflows/evals-mutation.yml` (paths and key) and the refactor workspace's `check-no-new-js.ts`
  grandfather list move to the new paths in the same commit as each rename, so no guard ever reads a missing file
  (Phase 24 D-04: a renamed file the guard no longer finds fails, and that failure is fixed by updating the path).
  Each ported file leaves the grandfather list, so it cannot regress to `.js`.

#### Splitting the routing checkers (PORT-04)

- **D-05:** `check-rgr-routing`, `check-red-references`, `routing-parse` and `grade-routing` are split by concern
  into files under 500 lines each: reading (Markdown sections, tables, frontmatter), one module per rule family, the
  report and exit code, and a thin entry point. Planning ids (`OPEN-*`, `D-*`, phase and plan numbers) leave the
  comments; a comment keeps only what the code cannot say. The planner picks the file names and folder.

#### Mutation in this phase

- **D-06:** The ported scripts go inside the workspace Stryker `mutate` scope, and the Workspace mutation CI workflow
  reports the score (success criterion 1). Phase 25 may close below 100; the milestone may not, and PORT-02 closes
  in Phase 26 at 100 (Lars ruling 2026-11-28, phases below 100, milestone at 100). Heavy Stryker runs go to CI.

#### Routing-gate evasions (GATE-02)

- **D-07:** Each of the 8 open entries is decided by research: caught when a deterministic rule reads the surface
  without turning the clean tree red and without a false positive on the real corpus; ceiling when catching it needs
  judgment of meaning the gate cannot make, with the reason written on the entry. Each catch lands with its entry's
  recorded verdict changed to `caught`, so the suite's record matches what it measures (Phase 24 GATE-01).
- **D-08:** The auditor's note from 24-SECURITY.md lands here: the shape check also rejects an empty `expect` on a
  caught entry, since an empty label matches any FAIL line.

#### Files shared with the refactor workspace

- **D-09:** The shared files (`tools/lib/scaffold-phrases`, `tools/lib/section-body`, `check-evals`,
  `extract-samples`, and the `tsconfig*.json` and `stryker*` configs they sit beside) are ported in both workspaces in
  this phase, so the `copies.test.ts` byte and region compares keep comparing like with like. One shared source for
  them stays with PORT-05/PORT-09 in Phase 26. -- **Reversibility:** reversible.

#### The pins clause (GATE-03)

- **D-10:** Add routing eval case c10 with a prompt and graders that pin the "pins" clause of branch (a), and raise
  the port test's case count (`tools/evals/port-cases.test.ts`) to include it; the control is removing the clause from
  `plugins/tddux/skills/tddux-tpp/SKILL.md` in a scratch copy and showing the gate turns red. No paid `claude -p` run
  is part of this phase (the eval-run gate holds).

### Claude's Discretion

- Plan split and order of scripts within the port, as long as D-01 and D-04 hold; plans run on the main checkout one
  at a time if a plan's check runs another plan's output (as in Phase 24).
- Names and folder of the split modules.

### Deferred Ideas (OUT OF SCOPE)

- One shared module for the files copied between workspaces (PORT-05, PORT-09; Phase 26).
- Mutation score 100 for the red workspace (PORT-02 closes in Phase 26).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PORT-04 | The red-workspace checkers (`check-rgr-routing`, `check-red-references`, `routing-parse`, `grade-routing`) are split by concern into files under 500 lines each, with no planning ids in their comments | Split map (Pattern 3), comment-scan guard (Pattern 6), behaviour-equality capture (Pattern 1) |
| GATE-02 | Each open routing-gate evasion (F2/OPEN-10, F4/OPEN-12, F5 with M14b, OPEN-8b, 8c, 8e and 8f, reviewer-B finding 1) is caught or recorded as a ceiling, with the reason | Rule candidates A-G measured against the clean tree and each of the 8 mutations (GATE-02 table); OPEN-8e/8f and reviewer-B finding 1 traced to their records |
| GATE-03 | A routing eval case pins the "pins" clause of branch (a): prompt and graders, port-test count includes it, removing the clause turns the gate red | c10 measured green on the clean tree and red with the clause removed from each SKILL.md; the beck-seam gap and its fix; the files GATE-03 touches |
| PORT-01 (red half) | Every red-workspace `.mjs` is erasable TypeScript with a `.test.ts` beside it | Port inventory (20 files), consumer map, typing-risk table, Node.js runtime probes |
| PORT-02 (red half) | Ported scripts inside the Stryker `mutate` scope, score reported by Workspace mutation CI | Stryker config facts, siryn child-process coverage rules, mutant estimate vs the 60-minute job timeout |
</phase_requirements>

## Project Constraints (from CLAUDE.md / AGENTS.md)

- ASCII only in committed artifacts; Windows 11 arm64, Git Bash; `npm` (here `npm.cmd` under fnm).
- Public-repo hygiene: the only email-shaped token allowed is `larsbrinknielsen@gmail.com`; detect by allowlist
  inversion, never write a forbidden value as a needle; build email-shaped control samples from parts at run time
  (`['probe', 'example.invalid'].join('@')`, as `guard-controls.test.ts` does).
- No AI attribution in commits; stage files by name; `git mv` for renames (D-02 requires it); `git commit -F <file>`.
- Every phase gets `/gsd-code-review` before it closes (AGENTS.md); run order verify -> code review -> secure ->
  validate -> learnings.
- Mutation: phases may close below 100, the milestone may not; heavy Stryker runs go to CI, never local (memory and
  D-06). The `tools/evals` full `npm run check` is heavy-lock work under `/lars-shared-machine`.
- TypeScript: erasable syntax only, no `as` except `as const`, no `!`, no `any`, parse JSON at the boundary,
  lowerCamelCase `const`/`let` names (Lars's global rule), `readonly` members in declared types, array methods over
  loops except in performance-critical code, braces on every control body, blank lines around control flow.
- Permanent scripts are TypeScript with a `.test.ts` beside them; never `.mjs`/`.js` for a script that stays.
- No paid `claude -p` eval without Lars's explicit yes (GATE-03 needs none).
- Agent/skill instruction edits (any `SKILL.md`) need the thermos reviewers plus `plugin-dev:skill-reviewer`
  (memory); this phase is planned to change no `SKILL.md`.
- Files are edited with Edit/Write, never `sed -i` or a `node -e` rewrite (the session's shell-edit guard enforces it).

## Summary

The red workspace holds 20 tracked `.mjs` files, 10,228 lines, 6,035 of them code (the rest comments and blanks)
[VERIFIED: `git ls-files` + `wc -l` + a comment/blank filter this session]. Two `.ts` scripts already show the house
pattern: `cycle-logs.ts` (pure exported function, in-process tests) and `tools/check-variants.ts` (exported logic,
`isMain(import.meta.main, import.meta.filename)` entry at line 267, a `.test.ts` that runs copies of the script in an
OS temp tree with the test's own environment so the mutation runner still records coverage). Every baseline check is
green and deterministic today: gate 151 PASS lines, red-references 121, routing selftest 108, row-guards 45,
package-links 75, provenance-honesty 3, evasion suite `22 CAUGHT, 8 OPEN, 3 unclosable CEILING`, selfcheck-routing
`6/6 cruxes PASS`, the whole workspace `npm run check` exit 0 in 13.7 s; two gate runs give byte-identical stdout
(same md5) [VERIFIED: runs this session].

GATE-02 is solvable for all eight open evasions with deterministic rules that are clean on the shipped tree: a
whole-section test-state scan of every `## ` section of the three SKILL.md files (M6), a step-to-skill binding rule
with a consistency check and a per-file binding floor (M14b, F2, F6), a "the step-1 lead-in names no skill" rule
(F5), a forward-handoff rule (M11), and two literal phrase lists (F4, M10) that, by this repo's own M2/M2b
precedent, should each be paired with a paraphrase `ceiling` entry. Each rule was run on the clean tree (no hit) and
on each mutation (hit) this session. Reviewer-B finding 1 is not an evasion but a live gap in shipped text (three
stance/shape/right-reason asks route nowhere in any step-1 table, measured), and closing it needs `SKILL.md` edits,
which this debt milestone excludes; it needs Lars's call. GATE-03's c10 is green on today's tree and turns the gate red
when the clause is removed from any of the three SKILL.md tables, but NOT when removed from
`references/red-green-refactor.md`, because `COVERAGE_FLOOR` does not list c10; adding c10 to the `beck-seam` and
`laws-classify` floors closes that.

The largest planning risk is mutation runtime, not typing: today the red `src` row runs 363 mutants in about 3.5
minutes; the port brings roughly 4,800 code lines of non-test source into scope (an estimated 5,000-7,000 mutants),
which will not fit the Workspace mutation job's `timeout-minutes: 60` as one row. The second risk is that guard tests
in `tools/evals` anchor on exact source text (`verdict: "caught",\n    expect: "beck-seam",`, `function
scanEmails(label, raw)`, `fs.statSync(p)`), which typing and reformatting break unless updated in the same commit.

**Primary recommendation:** Six sequential plans on the main checkout: (1) baseline capture + the D-09 shared files in
both workspaces + CI sharding; (2) the reference-checker family; (3) the routing gate family (parser, gate, selftest,
evasion suite); (4) the grading and builder scripts, finishing with zero `.mjs`; (5) GATE-02 rules plus D-08; (6)
GATE-03 c10. Prove D-01 by byte-diffing captured stdout and exit codes before and after each port plan.

## Architectural Responsibility Map

This phase is repository tooling only; "tiers" here are the workspace's layers.

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Markdown reading (sections, frontmatter folds, intro, numbered/lettered items, pipe tables) | Library modules (`tools/lib/**`) | -- | Pure functions over text; the most-tested, most-mutated code |
| Rule families (exhaustive, single-axis, citations, bindings, ...) | Rule modules (per checker folder) | Library modules | Each returns report rows; no IO, no exit |
| Report rows, PASS/FAIL printing, exit code | One reporter module | Entry points | One owner for the `  [PASS] label -- detail` format both checkers print |
| File IO, root resolution (`RGR_ROUTING_ROOT`), corpus parse | Entry/context module | -- | Boundary: parse JSON once into typed values |
| Process exit, argv | Thin entry (`if (isMain(...))`) | -- | Keeps everything else importable by tests (seams-node-scripts) |
| Evasion mutations against a temp copy | Evasion suite module | Gate entry (spawned) | The suite must run the real gate in a child; inject the runner for unit tests |
| Copy and anchor drift guards | `tools/evals` tests | Workflow path lists | Cross-tree guards live outside both workspaces (Phase 24 D-04) |

## Standard Stack

### Core (all already installed; no new runtime dependency)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js | `^22.18.0 \|\| ^24.11.0 \|\| ^26.13.0` (engines); local 26.13.0; CI workspace jobs Node 24; tools/evals check Node 22/24/26 | Runs `.ts` by type stripping | Repo standard [VERIFIED: red workspace `package.json` engines; `.github/workflows/evals-check.yml`, `workspace-mutation.yml`] |
| TypeScript | `6.0.3` | `tsc -p tsconfig.tools.json` type check only | Pinned in workspace devDependencies [VERIFIED: package.json] |
| `node:test` + `node:assert/strict` | built in | Test runner | House pattern (`cycle-logs.test.ts`, `check-variants.test.ts`) |
| `@muirjs/siryn-node-test` | `0.0.2` | Stryker test runner for node:test | `stryker.base.ts`: `testRunner: 'muir-siryn-node-test'` [VERIFIED: stryker.base.ts] |
| `@muirjs/proteus-js`, `-node`, `-node-test` | `0.0.2` | Mutators | [VERIFIED: package.json] |
| `@stryker-mutator/core`, `api`, `typescript-checker` | `10.1.1` | Mutation testing | [VERIFIED: package.json] |
| `@types/node` | `22.20.5` | Types incl. `import.meta.main` | [VERIFIED: package.json] |

### Supporting (optional)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@muirjs/madrox-node-test` | `0.0.2` | `muirTestEach` table tests | Only if a plan wants table tests in the workspace; already a devDependency of `tools/evals` at 0.0.2 [VERIFIED: `tools/evals/package.json`]. Adding it must keep the same version, or the `copies.test.ts` shared-devDependencies test fails [VERIFIED: copies.test.ts]. Not required: plain `for` + `test()` works, as `check-variants.test.ts` does. |

**Installation (only if madrox is chosen):** `npm.cmd --prefix .claude/skills/tddux-red-workspace install -D -E @muirjs/madrox-node-test@0.0.2`
on the main checkout (never in a worktree whose `node_modules` links to the main checkout).

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@muirjs/madrox-node-test` (optional) | npm | versions 0.0.0-stage, 0.0.1, 0.0.2 | not measured | github.com/muirjs/muir (the maintainer's own org; local clone at `D:/projects/github/muirjs/muir`) | no postinstall script (`npm view ... scripts.postinstall` empty) | Approved; already locked in `tools/evals` |

**Packages removed due to [SLOP] verdict:** none. **Packages flagged [SUS]:** none. The `gsd-tools package-legitimacy`
seam was not run; the one optional package is the maintainer's own and already installed in another tree of this repo.

## Port Inventory (question 1)

Line counts and code lines (non-blank, non-comment) measured this session.

| File | Lines | Code | Imported by | Path read by (must move with the rename, D-04) |
|------|------:|-----:|-------------|-------------------------------------------------|
| `check-evals.mjs` | 329 | 209 | -- | red `package.json` check; `copies.test.ts` (group `check-evals.mjs`, regions + probes); `guard-controls.test.ts` (`sweepRun` copies `check-evals.mjs` from BOTH workspaces); `evals-mutation.yml` paths + key; grandfather list |
| `extract-samples.mjs` | 180 | 117 | -- | red `package.json` `typecheck` and check; copies.test.ts group + probes `fs.statSync(p)`, `result.status === 0`, region `const isDir`..`let extracted = 0;`, tail `console.log(\`extract-samples:`; evals-mutation paths + key; grandfather |
| `grade-routing.mjs` | 1034 | 669 | `selfcheck-routing.mjs` (`extractDestination, expectedLabelFor, loadCorpus`) | grandfather; docs (`fixtures-routing/fixtures.json`, `e2e-rgr-routing/RUN-GATE.md`) |
| `selfcheck-routing.mjs` | 573 | 366 | -- | red check; grandfather; `RUN-GATE.md` |
| `tools/check-red-references.mjs` | 1142 | 484 | -- | red check; grandfather; `provenance/principle-backing-sources.md` prose |
| `tools/check-rgr-routing.evasions.mjs` | 828 | 662 | -- | red check + `check:evasions`; guard-controls (`evasions` const, anchors `m14Caught`, `m14bOpen`, output regexes); grandfather |
| `tools/check-rgr-routing.mjs` | 1305 | 659 | spawned by evasions (`GATE = path.join(here, "check-rgr-routing.mjs")`) | red check; grandfather; `rgr-cases.json` `provenance_note` prose |
| `tools/check-rgr-routing.selftest.mjs` | 937 | 621 | -- | red check; grandfather |
| `tools/lib/package-links.mjs` | 204 | 148 | check-red-references, package-links.selftest | grandfather |
| `tools/lib/pipe-table.mjs` | 365 | 221 | row-guards, package-links, check-red-references, selftests | grandfather |
| `tools/lib/provenance-honesty.mjs` | 37 | 17 | check-red-references, selftest | grandfather; provenance md prose |
| `tools/lib/routing-parse.mjs` | 970 | 433 | gate, selftest, `tools/check-variants.ts` (dynamic import of `keysOnTestState`) | grandfather; `check-variants.ts:47`; `check-variants.test.ts:491` writes a stand-in `routing-parse.mjs` |
| `tools/lib/row-guards.mjs` | 295 | 172 | check-red-references, selftest | grandfather |
| `tools/lib/scaffold-phrases.mjs` | 8 | 1 | check-red-references (refactor side: six checkers) | copies.test.ts byte group; evals-mutation paths + key; grandfather |
| `tools/lib/section-body.mjs` | 23 | 9 | gate, routing-parse (refactor side: four checkers) | copies.test.ts group (comment-filtered); evals-mutation paths + key; grandfather |
| `tools/package-links.selftest.mjs` | 381 | 289 | -- | red check; grandfather |
| `tools/provenance-honesty.selftest.mjs` | 58 | 41 | -- | red check; grandfather |
| `tools/row-guards.selftest.mjs` | 472 | 275 | -- | red check; grandfather |
| `treatment/build-treatment.mjs` | 400 | 219 | -- | grandfather; a comment in refactor `e2e-nx/run-e2e.mjs` |
| `variants/build-variants.mjs` | 687 | 423 | `tools/check-variants.ts` (dynamic import), `selfcheck-routing.mjs` (static) | `check-variants.ts:13` `const builderPath = join(here, '..', 'variants', 'build-variants.mjs');`; `check-variants.test.ts:345,392` |

Cross-cutting consumers [VERIFIED: files read this session]:

- `package.json` check, quoted verbatim: `"check": "tsc -p tsconfig.tools.json && node --test cycle-logs.test.ts tools/check-variants.test.ts && node ../tddux-refactor-workspace/tools/check-no-new-js.ts && node tools/provenance-honesty.selftest.mjs && node tools/row-guards.selftest.mjs && node tools/package-links.selftest.mjs && node tools/check-red-references.mjs && node tools/check-rgr-routing.selftest.mjs && node tools/check-rgr-routing.mjs && node tools/check-rgr-routing.evasions.mjs && node tools/check-variants.ts build && node tools/check-variants.ts && node selfcheck-routing.mjs && node extract-samples.mjs && node check-evals.mjs"`, plus `"typecheck": "node extract-samples.mjs"` and `"check:evasions": "node tools/check-rgr-routing.evasions.mjs"` [VERIFIED: package.json].
- `stryker.base.ts` reads its test list from that check script with `check.match(/\S+\.test\.ts/g)`; every new `.test.ts` must be named in the check string or Stryker never runs it [VERIFIED: stryker.base.ts].
- `stryker.config.ts` mutate today, verbatim: `mutate: ['cycle-logs.ts', 'tools/check-variants.ts'],` [VERIFIED: stryker.config.ts].
- `tsconfig.tools.json` include, verbatim: `"include": ["*.ts", "tools/**/*.ts"],` -- `variants/` and `treatment/` are NOT type-checked after the port unless the include grows [VERIFIED]. This file is byte-compared with the refactor copy by `copies.test.ts` (group `tsconfig.tools.json`), so both copies must change identically [VERIFIED: copies.test.ts].
- `grandfathered-js.txt` lists all 20 red files plus 19 refactor files; a listed file that is gone fails the guard as stale [VERIFIED: grandfathered-js.txt, check-no-new-js.ts].
- `evals-mutation.yml` paths (lines 17-27) and key (lines 110-117) name `tools/lib/scaffold-phrases.mjs`, `tools/lib/section-body.mjs`, `extract-samples.mjs`, `check-evals.mjs` under `.claude/skills/*-workspace/` [VERIFIED].
- Docs that name red scripts (update in the same unit, docs-follow-the-change): `e2e-rgr-routing/RUN-GATE.md` (selfcheck-routing, grade-routing), `e2e-rgr-routing/suite.json` notes, `fixtures-routing/fixtures.json` (`grade-routing.mjs --selfcheck`), `tools/rgr-cases.json` `provenance_note` (check-rgr-routing.mjs, routing-parse.mjs), `provenance/principle-backing-sources.md` (row-guards, provenance-honesty, check-red-references). `e2e-red-gilded-rose/RUN-GATE.md` already names retired scripts and is a frozen record; leave it. `.gitignore` comments are SRC-03 (Phase 26).

House pattern files: `cycle-logs.ts` + `cycle-logs.test.ts` (in-process), `tools/check-variants.ts` +
`tools/check-variants.test.ts` (exported logic, `isMain` entry, temp-copy CLI tests with `env: { ...process.env }`),
`tools/evals/guard-controls.test.ts` (copy script + inputs to `mkdtempSync(join(tmpdir(), ...))`, edit, assert exit
code and named line, `t.after` cleanup), refactor `tools/is-main.ts` (shared `isMain`).

## Runtime facts measured this session

| Probe | Result |
|-------|--------|
| A `.ts` file with ESM `import` in a temp folder with NO `package.json`, run as `node main.ts` | Runs as ESM on 22.23.1, 24.22.0 and 26.13.0; `import.meta.main` is `true`; `process.exitCode = 3` gives exit 3; nothing on stderr [VERIFIED: probe]. So `guard-controls.test.ts`-style copies of a `.ts` script into `os.tmpdir()` keep working on the CI Node matrix. |
| A `.mjs` importing `./lib/a.ts` | Works on 22.23.1, 24.22.0, 26.13.0 [VERIFIED: probe]. The refactor workspace's `.mjs` checkers can import the ported `scaffold-phrases.ts` / `section-body.ts` (D-09) before Phase 26 ports them; only the import specifier changes. |
| `tsc` (6.0.3, the workspace's strict flags) on assigning `statSync` through a computed `fs[name]` | TS2540 "Cannot assign to 'statSync' because it is a read-only property" [VERIFIED: probe]. `package-links.selftest.mjs` assigns `fs[name] = ...` for its fs entry points, so its direct port fails the type check. |
| `t.mock.method(fs, name, impl)` over an `as const` list incl. `statSync` | Type-checks clean [VERIFIED: probe]. Use it, then `syncBuiltinESMExports()`; node:test restores the methods after the test, so call `syncBuiltinESMExports()` again in `t.after`. |
| `.ts` importing a `.mjs` with no declarations | Not probed; under `strict` without `allowJs` TypeScript reports TS7016 [ASSUMED]. The house answer is already in `check-variants.ts` lines 39-47: dynamic `import()` into `unknown` plus runtime guards. `selfcheck-routing` needs this for the refactor workspace's `run-e2e.mjs` until Phase 26. |

## Architecture Patterns

### System Architecture Diagram

```
                 plugins/tddux/**/*.md   tools/rgr-cases.json   (or a temp copy via RGR_ROUTING_ROOT)
                          |                      |
                          v                      v
  entry (check-rgr-routing.ts) --> context: resolve root, read files fail-closed, parse corpus (unknown -> Case[])
                          |
                          v
            readers (tools/lib/routing/*): surfaces, regions (fold, intro, items, lead-in), destinations
                          |
                          v
       rule families (one module each) -> ReportRow[] { ok, label, detail }
                          |
                          v
            reporter: print "  [PASS]/[FAIL] label -- detail", count failures --> SUMMARY line, exit code
                          ^
                          | spawned per entry (child process, env passed on)
  evasion suite: copy tree to tmp -> apply entry.find/repl -> run gate -> compare FAIL labels with entry verdict
```

### Recommended Project Structure

```
tools/
|-- check-rgr-routing.ts            # thin entry: read context, run rule families, print, exit
|-- check-rgr-routing.test.ts       # in-process rule tests + one CLI test on a temp copy
|-- check-rgr-routing.evasions.ts   # evasion data + runner (runner injectable)
|-- check-rgr-routing.evasions.test.ts
|-- check-red-references.ts         # thin entry
|-- check-red-references.test.ts
|-- routing-gate/                   # rule families of the routing gate (one per file)
|-- red-references/                 # file spec table + rule families of the reference checker
'-- lib/
    |-- report.ts                   # shared reporter (rows, print, failure count, emitted labels)
    |-- routing/                    # the routing-parse split
    |-- pipe-table.ts, row-guards.ts, package-links.ts, provenance-honesty.ts (+ .test.ts each)
    '-- scaffold-phrases.ts, section-body.ts (+ .test.ts; byte-guarded copies of the refactor side)
grading/                            # the grade-routing split (or keep at workspace root; planner's call)
```

Keep the four entry points at their current paths with only the extension changed, so `package.json`, the evasion
suite's `GATE` path, `guard-controls.test.ts` and the docs change one token each. `guard-controls.test.ts` copies the
whole `tools/` folder into its temp tree, so any new folder under `tools/` travels with it [VERIFIED:
guard-controls.test.ts]; a module placed outside `tools/` that the gate imports would break that test.

### Pattern 1: Behaviour-equality capture (D-01, success criterion 2)

**What:** Before the first port commit, run every entry and save `stdout+stderr` and the exit code; after each port
plan, run again and `diff`. The outputs are deterministic (two gate runs gave the same md5) and contain no absolute
paths except `check-variants: stamp written to <abs path>` [VERIFIED: search over captured outputs].

Capture set and today's values [VERIFIED: runs this session]:

| Command (from the red workspace) | Exit | Count to compare |
|---|---|---|
| `node tools/check-rgr-routing.mjs` | 0 | 151 `[PASS]`, 0 `[FAIL]`, last line `SUMMARY: RGR-ROUTING GREEN -- 9 corpus cases ...` |
| `node tools/check-red-references.mjs` | 0 | 121 `[PASS]`; roster `EXPECTED_CHECKS = 120` must still hold |
| `node tools/check-rgr-routing.selftest.mjs` | 0 | 108 `[PASS]` |
| `node tools/row-guards.selftest.mjs` | 0 | 45 `[PASS]` |
| `node tools/package-links.selftest.mjs` | 0 | `75/75 assertions pass` |
| `node tools/provenance-honesty.selftest.mjs` | 0 | `3/3 assertions pass` |
| `node tools/check-rgr-routing.evasions.mjs` | 0 | `SUMMARY: EVASIONS GREEN -- 22 CAUGHT, 8 OPEN, 3 unclosable CEILING, 0 unexplained`; per-entry lines in order |
| `node tools/check-rgr-routing.evasions.mjs --list` | 0 | 33 entry lines |
| `node selfcheck-routing.mjs` | 0 | `6/6 cruxes PASS` |
| `node grade-routing.mjs --selfcheck` | 0 | `grade-routing --selfcheck: OK -- ...` (not in the check chain today) |
| `node extract-samples.mjs` | 0 | `RED-SAMPLES GREEN -- 10 module(s)` |
| `node check-evals.mjs` | 0 | `check-evals: OK - 24 queries ...; 31 authored file(s) across 5 suite dir(s)` |
| `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | 0 | 13.7 s wall |

Self-tests that become `node:test` files cannot keep byte-identical stdout; compare their assertion count instead
(108 / 45 / 75 / 3 PASS lines -> at least that many reachable assertions in the test files) and keep every named
fixture leg. The gate, red-references, evasion suite and selfcheck-routing stdout must stay byte-identical through
plans 1-4; only plans 5-6 change gate output on purpose.

Identifier renames (lowerCamelCase, Lars's rule) are fine during the port, but printed text that names constants
(`TEST_STATE_TOKENS`, `ROUTING_SURFACES`, `COVERAGE_FLOOR`, `CATCHALL_CONDITION_RE`, `SELF_CLAIM_PHRASES`,
`OLD_NEEDLES`, `RETIRED_LABELS`, `ROW_SCOPED_GUARDS`, `SKILL_RELS`, `ARTIFACT_REL` appear in today's outputs
[VERIFIED: search over captured outputs]) stays verbatim until equality is proven; a later commit may update the
prose. Output labels such as `[cls-01]`, `[2ig]`, `[wev G17]` are printed output that evasion `expect` labels and the
roster (`NEW_LABELS`, `RETIRED_LABELS`) match on; D-05 removes planning ids from comments only, so keep labels.

### Pattern 2: Testable entry (seams-node-scripts)

```typescript
// Source: lars-type-safety references/seams-node-scripts.md; house: tools/check-variants.ts:259-267
export function runGate(context: GateContext): readonly ReportRow[] { /* rule families, no IO, no exit */ }

if (isMain(import.meta.main, import.meta.filename)) {
  const rows = runGate(readContext(process.env['RGR_ROUTING_ROOT']));
  process.exitCode = printReport(rows);   // returns 0 or 1; never process.exit() inside library code
}
```

Today `fail()` in `selfcheck-routing.mjs` and `build-variants.mjs`, and the gate's top-level code, call
`process.exit()`; an in-process test of such a function would end the test file. Replace those with a thrown error or
a returned code at the entry (counts in Typing Risk below). `grade-routing.mjs:1030` and `build-variants.mjs:675`
detect the entry with `process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href`; switch both to
`isMain`.

### Pattern 3: Split map (PORT-04, question 3)

Line ranges are in today's files; estimates are total lines after D-05 comment trimming (comments are 36-50% of each
file today).

**`tools/check-rgr-routing.mjs` (1305 lines)** -> folder `tools/routing-gate/`:

| Module | From lines | Concern | Est. lines |
|---|---|---|---|
| `context.ts` | 100-275 | root (`RGR_ROUTING_ROOT`), fail-closed reads, corpus parse, constants (`SKILLS`, caps), surface partition, parsed-surface map | ~150 |
| `floors.ts` | 276-372, 441-470 | scan floor, corpus floor (shape), coverage floor | ~170 |
| `exhaustive.ts` | 375-440, 471-490, 666-705 | per-surface exhaustive, non-step-1 routers, at-most-one | ~170 |
| `mode-gates.ts` | 491-594 | mode-gate admission | ~110 |
| `claims.ts` | 595-665 | no bare catch-all, no self-claiming branch | ~90 |
| `single-axis.ts` | 706-735, 1123-1215 | branch single-axis, step-1 lead-in, whole-section single-axis | ~150 |
| `citations.ts` | 147-205, 736-881 | behaviour-change tokens, sweep citation, doing-step anchor | ~170 |
| `intro.ts` | 882-966 | intro single-axis + two-hop | ~90 |
| `contradictions.ts` | 967-1075 | contradiction sweep | ~110 |
| `tie-break.ts` | 1077-1121 | tie-break rules present | ~50 |
| `descriptions.ts` | 1218-1290 | description char cap + single-axis | ~80 |
| `../check-rgr-routing.ts` (entry) | 1290-1305 | run families, summary, exit | ~50 |

**`tools/lib/routing-parse.mjs` (970 lines)** -> folder `tools/lib/routing/`:

| Module | From lines | Concern | Est. lines |
|---|---|---|---|
| `surfaces.ts` | 40-188 | skill names, `ROUTING_SURFACES` (11 entries) | ~140 |
| `vocabulary.ts` | 189-276, 441-525 | test-state tokens, residual marker, catch-all RE, self-claim phrases, `keysOnTestState`, `affirmedPhrasesIn`, `selfClaimsIn` | ~170 |
| `destinations.ts` | 277-440 | skill-name RE, negation/contrast/hedge clause logic, `destinationsIn` | ~160 |
| `regions.ts` | 526-647, 823-865 | `foldedBlock`, `foldedDescription`, `introBody`, `numberedItem`, `letteredChunks`, `step1LeadIn`, `sentenceChunks` | ~170 |
| `case-routing.ts` | 648-822 | `covers`, `owns`, `isDeclaredResidual`, `routesCase` | ~170 |
| `branches.ts` | 866-970 | `parseRoutingBranches` | ~100 |

Update `tools/check-variants.ts` to import `keysOnTestState` statically from the typed module; its `loadModule` /
`exported` guard for `routing-parse.mjs` (lines 39-47) and the matching tests in `check-variants.test.ts` (the
stand-in `routing-parse.mjs` at line 491, the shape-error message at line 465 naming `.mjs`) then lose their reason
and go (one truth). Same for `build-variants` once it is `.ts`: a static typed import replaces the runtime shape
checks, and the stand-in builder tests (lines 345-437) change with it. A thin `routing-parse.ts` barrel is optional;
direct imports are fewer indirections.

**`tools/check-red-references.mjs` (1142 lines)** -> folder `tools/red-references/`:

| Module | From lines | Concern | Est. lines |
|---|---|---|---|
| `files.ts` | 101-375 | the `FILES` spec table (10 surfaces, topics, fences, cross-links) | ~250 (data) |
| `per-file.ts` | 376-492 | per-file checks over `FILES` | ~110 |
| `cross-skill.ts` | 493-540 | tddux-tpp reverse pointers, tddux-refactor return pointer | ~60 |
| `provenance.ts` | 541-613, 904-1053 | provenance topics, two-IG guards, honesty gate | ~200 |
| `shipped-tree.ts` | 614-903 | plugin walk, bare qualifier (G17), ragged tables, dead links, taxonomy copy | ~260 |
| `roster.ts` | 1054-1135 | exact emitted-check count (120), new/retired labels | ~90 |
| `../check-red-references.ts` (entry) | 81-100, 1136-1142 | paths, run, summary | ~50 |

The reference checker's `report()` also counts emitted checks and their labels for the roster; the gate's `report()`
only counts failures. One `tools/lib/report.ts` that keeps rows (label included) serves both and gives tests a value
to assert instead of stdout.

**`grade-routing.mjs` (1034 lines)** -> folder `grading/` (or `tools/grading/`):

| Module | From lines | Concern | Est. lines |
|---|---|---|---|
| `extract.ts` | 92-286 | name/phrase REs, negation clause logic, `extractDestination`, `classifyCardinality` | ~180 |
| `judge-blinding.ts` | 287-413 | `shippedSectionHeadings`, `normalizeForJudge` | ~120 |
| `grade.ts` | 414-588 | JSON reads (parse at boundary), `loadCorpus`, `expectedLabelFor`, `assertGradeable`, `gradeOne` | ~180 |
| `artifact.ts` | 589-711 | `finalOutPath`, `assembleArtifact`, writes, run-dir collection | ~130 |
| `grade-routing.ts` (entry) | 960-1034 | argv, `main` | ~80 |
| `grade-routing.test.ts` | 712-959 | today's `--selfcheck` fixtures as node:test | ~280 |

`grade-routing.mjs` restates the negation/contrast clause logic of `routing-parse.mjs` (clause, sentence, hedge and
first-affirmed functions in both files), "COPIED, not imported" by its own header. Merging them is not required by
PORT-04 and would change grading behaviour if the copies differ; leave both, and note them for PORT-06's "every copy
has a guard" (their signatures differ, so a region guard is not a byte compare).

Dropping the `--selfcheck` flag when its body moves to `grade-routing.test.ts` is a CLI change; `fixtures.json` and
`RUN-GATE.md` name the flag. Either keep a `--selfcheck` that runs the same fixtures through exported functions, or
remove it and update both docs in the same commit (recommended: remove; the test is the one source).

### Pattern 4: Evasion suite runner injection

`check-rgr-routing.evasions` spawns the gate 35 times per run (baseline, 33 entries, final) and takes 4.2 s
[VERIFIED: timed]. Make the per-entry loop a function that takes `runGate: () => { code, out }` so unit tests drive
the verdict logic, rules 1-9 and the D-08 shape check in-process with a fake gate, and keep one or two end-to-end
tests that spawn the real gate on a temp copy (guard-controls already covers C1-C4 and `--only` from `tools/evals`).

### Pattern 5: Parse JSON at the boundary

Hand-written parse functions over `unknown` (no schema library in the workspace): `parseCorpus` for `rgr-cases.json`
(`id`, `request`, `expectedOwner`, `expectedSecondHop`, `matchTokens`), the routing `suite.json` (`prompts[]` with
`id`, `file`), run `meta.json` in grade-routing, `fixtures-routing/fixtures.json`, build-treatment's JSON, and the
eval JSON files in `check-evals`. Throw with the file name on a malformed required input. Today the gate silently
treats a non-array `cases` as `[]` and relies on the corpus floor to fail; keep that observable behaviour (the floor
FAIL) when the parse is added, or list it as a behaviour change.

### Pattern 6: No planning ids in comments, guarded

D-05 is a property of the split files. A small test that scans `//` comment lines of the PORT-04 files for an id
pattern (`OPEN-\d`, `D-\d{2}`, `CLS-\d`, `TD-\d`, `Phase \d`, `\d{2}-\d{2}-PLAN`, quick ids `2\d{5}-[a-z0-9]{3}`) turns
the criterion into a check that fails, instead of a one-time sweep. Scan comments only: output labels such as
`[cls-01]` are behaviour (Pattern 1).

### Anti-Patterns to Avoid

- **Rewriting while porting:** D-02 is `git mv` + types. Rename in one commit and edit in the next where a reviewer
  needs to see the type diff; `git mv` alone keeps history.
- **`process.exit()` in library code:** ends an in-process test file; return a code.
- **Reformatting the evasion data:** `guard-controls.test.ts` anchors on `verdict: "caught",\n    expect: "beck-seam",`
  and `verdict: "open",\n    ceiling:\n      "FOUND while re-anchoring M14` [VERIFIED: guard-controls.test.ts]. A
  Prettier pass with `singleQuote` changes both. Update the anchors in the same commit or keep the data's formatting.
  If M14b becomes `caught` (plan 5), the guard-controls tests that flip M14b need another open entry or new anchors.
- **Reaching the sibling workspace by `../tddux-refactor-workspace` relative to the script:** inside the Stryker
  sandbox (`tempDirName: '../../../.stryker-tmp/tddux-red-workspace'`) that path names a folder that does not exist.
  `selfcheck-routing.mjs` does this twice (its static import of the refactor `run-e2e.mjs` and its `RUN_E2E` path).
  Resolve from the repo root (`<workspace>/../../..`), which the sandbox keeps at the same depth [VERIFIED:
  stryker.base.ts comment and tempDirName; ASSUMED: the sandbox folder is one level below tempDirName, as Stryker's
  default layout].
- **Starting a child process with its own environment:** a child given `env: { PATH: ... }` reports no coverage to
  the siryn runner; pass `{ ...process.env, ... }` [CITED: muir `packages/siryn-node-test/README.md` at tag v0.0.2].

## Typing Risk (question 2)

| File | JSON.parse | `catch` blocks | `process.exit(` | Notes |
|---|---:|---:|---:|---|
| check-evals | 1 | 2 | 2 | eval JSON arrays of `{query, should_trigger}` |
| grade-routing | 1 | 8 | 3 | meta.json, corpus; `argv` |
| selfcheck-routing | 2 | 3 | 2 | suite.json, corpus; `.mjs` import from refactor workspace |
| check-rgr-routing | 1 | 1 | 3 | corpus objects read as `c.matchTokens` etc. |
| check-red-references | 0 | 5 | 3 | |
| evasions | 0 | 1 | 6 | `e.status`, `e.stdout` on the caught error; entries mix `string` and `RegExp` `find` |
| build-treatment, build-variants | 1 each | -- | -- | write and `rmSync` under `<repo>/out/` |
| package-links selftest | 0 | -- | -- | assigns `fs[name] = ...` (TS2540, see probe) |
| pipe-table, provenance-honesty, routing-parse | 0 | 0 | 0 | regex match arrays: `m[1]` is `string \| undefined` under `noUncheckedIndexedAccess` |

[VERIFIED: search counts this session.] What lars-type-safety requires instead:

- `JSON.parse` -> `const value: unknown = JSON.parse(text)` and a parse function building a new object from checked
  fields (boundaries.md); never a typed binding on `JSON.parse`.
- Caught errors -> `error instanceof Error`, plus `'status' in error` before reading a child-process status
  (narrowing.md, caught errors).
- Match arrays -> check `m?.[1]` (`string | undefined`), or `?? ''` where the old code relied on JS coercion; note
  any behaviour change.
- Index access on records (`COVERAGE_FLOOR[surface.id] ?? []`) already has a fallback; `noPropertyAccessFromIndexSignature`
  needs bracket access on index-signature types.
- No enums (string unions; `as const` objects); no parameter properties; `import type` for type-only imports
  (`verbatimModuleSyntax`); relative imports name `.ts` (`allowImportingTsExtensions`).
- `exactOptionalPropertyTypes`: evasion entries carry `expect` OR `ceiling`; model them as a discriminated union on
  `verdict` (Code Examples). The type then makes the shape rule a compile-time fact for literal entries, but keep the
  run-time shape check: it is GATE-01's failing control and the D-08 check (tests build malformed entries through
  `unknown`).
- Mutable module state (`let failures = 0`, label arrays pushed by `report()`) becomes the reporter's local state.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Entry-point detection | another `process.argv[1]` check (grade-routing:1030, build-variants:675 today) | `isMain(import.meta.main, import.meta.filename)` (`tools/check-variants.ts:259` or refactor `tools/is-main.ts`) | Fails loudly on a Node.js without `import.meta.main`; PORT-09 unifies the copies in Phase 26 |
| Replacing fs functions in a test | `fs[name] = ...` | `t.mock.method(fs, name, impl)` + `syncBuiltinESMExports()` | Type-checks (probe) and restores itself |
| Temp trees for script tests | hand cleanup in `finally` | `mkdtempSync(join(tmpdir(), ...))` + `t.after(() => rmSync(...))` | guard-controls pattern |
| Table tests | loops of `test()` with string-built names in a new style | plain `for` + `test()` (house) or `muirTestEach` if madrox is added | do not add a third style |
| Copy drift between workspaces | a second guard script | add the new `.ts` (and any copied `.test.ts`) to `tools/evals/copies.test.ts` groups | one place for every copy guard (Phase 24) |

## Shared files (question 7, D-09)

[VERIFIED: copies.test.ts read in full; refactor importers via search.]

| Group in copies.test.ts | Compare | Probes / markers that the port must keep or update |
|---|---|---|
| `scaffold-phrases.mjs` | byte equal | probe `Single source of truth` |
| `tsconfig.json` | byte equal | -- |
| `tsconfig.tools.json` | byte equal | include list must change in both copies together |
| tsconfig near-copy (both workspaces + `tools/evals/tsconfig.json`) | lines without `"include":` | -- |
| `section-body.mjs` | lines without `//` comments | probe `export const sectionBody` |
| `extract-samples.mjs` | region `const isDir`..`let extracted = 0;` + tail from `console.log(\`extract-samples:` | probes `fs.statSync(p)`, `result.status === 0` -- typing a parameter does not touch them, but renaming `fs` imports or `result` does |
| `check-evals.mjs` | regions `// shared eval checks: begin/end` + `// shared e2e sweep: begin/end` | probes `process.exit(1);`, `function scanEmails(label, raw)` -- typing makes the second `function scanEmails(label: string, raw: string)`, so the probe must change in the same commit |
| `stryker.config.ts`, `stryker.test-code.config.ts` | without comments, `mutate:`, `incrementalFile:` | red's growing `mutate` list is outside the compare |

Refactor-side importers that change their specifier when the shared libs become `.ts`: `tools/check-extra-patterns.mjs`,
`check-catalog.mjs`, `check-gof.mjs`, `check-functional.mjs` (both libs), `check-backing.mjs`, `check-kerievsky.mjs`
(scaffold-phrases only) [VERIFIED: search]. A `.mjs` importing `.ts` works on the CI Node matrix (probe). The refactor
`package.json` check runs `node extract-samples.mjs && node check-evals.mjs`, and its `typecheck` script names
`extract-samples.mjs`; rename both. `guard-controls.test.ts` `sweepRun` copies `check-evals.mjs` from both workspaces
into a temp folder without a `package.json`; the `.ts` copy runs there (probe). The new tests beside the shared files
are copies too: add them to `copies.test.ts` as byte groups, or give each workspace distinct tests.

Group names in `copies.test.ts` (`'scaffold-phrases.mjs'` etc.) are test titles; rename them with the files.

## Mutation (question 8)

[VERIFIED: stryker.base.ts, stryker.config.ts, stryker.test-code.config.ts, workspace-mutation.yml, CI run
48384835305.]

- `mutate` is a hand list in `stryker.config.ts`; test files come from the check script regex. Each port plan adds
  its source files to `mutate` and its `.test.ts` files to the `node --test` part of the check string.
- `stryker.test-code.config.ts` mutates `testFiles` (every `.test.ts` in the check string) automatically.
- `workspace-mutation.yml` runs one `src` and one `test-code` row per workspace, `timeout-minutes: 60`, Node 24,
  `--concurrency 4`, and fails a run whose report has zero mutants.
- Last run 48384835305: red `src` 363 mutants (247 killed, 116 compile errors) in about 3.5 minutes for 358 lines
  (cycle-logs.ts 49 + check-variants.ts 309); red `test-code` 58 mutants in under a minute; refactor `src` 801 mutants
  in about 8.5 minutes.
- Estimate after the port: ~4,800 code lines of non-test source (6,035 code lines minus about 1,226 in the four
  selftests), at today's ~1.4 mutants per code line -> roughly 6,700 mutants [ASSUMED: density carries over]. At
  today's ~1.8 mutants/s that is about an hour before slower tests are counted; the evasion tests spawn 35 gate
  processes each. One `src` row will likely exceed 60 minutes. Shard the red `src` row by folder with `--mutate` per
  row (the `evals-mutation.yml` matrix is the house model), or raise the timeout; add a shard only once its folder has
  ported files, since an empty shard fails the zero-mutant step.
- Child processes count when they inherit the test's environment: the siryn runner loads its hook through
  `NODE_OPTIONS`, so code a child runs counts for the test that started it [CITED: muir siryn-node-test README
  v0.0.2]. The child must run the sandbox copy (resolve the script relative to the test file, as
  `check-variants.test.ts` does), not the repository copy.
- Static mutants (module-level code such as the test-state tokens, the surface table, the evasion list, the `FILES`
  table) run every test file in a fresh process [CITED: same README]. Prose fields (`what`, `claim`, `ceiling`,
  rationale strings) will survive as StringLiteral mutants unless a test asserts the printed text. Phase 25 may close
  below 100 (D-06); Phase 26 owns how these are killed or excluded at break 100.
- `evals-mutation.yml` (the `tools/evals` workflow) must rename its four shared-file `.mjs` entries in both the
  `paths` list and the key list in the same commit (Phase 24 lesson: a test that reads a file must be in the mutation
  workflow's paths and key).

## GATE-02: open evasions (question 5)

Probe: each rule run on the clean tree and on the tree with each open entry's exact `find`/`repl` applied (scratchpad
`probe-gate02.mjs`, `probe-bind-all.mjs`, reads only) [VERIFIED: this session]. "Clean" = no hit on today's tree.

| Entry (id) | Surface the edit touches | Candidate rule | Clean tree | On the mutation | Recommendation |
|---|---|---|---|---|---|
| M6 (OPEN-8c) | tddux-tpp `## Transformations vs refactorings`, not a declared surface | **A:** `keysOnTestState` over every `## ` section body of the three SKILL.md files, fenced code removed | `[]` | `tddux-tpp ## Transformations vs refactorings: [tests are green]` | **Catch.** Scope to the three SKILL.md files: the same scan over whole reference files hits `the bar is green` in `references/red-green-refactor.md` and `tddux-refactor/references/tidying.md` (measured), so do not widen it. Paraphrases stay under the existing E5 ceiling. |
| M14b (OPEN-9) | `references/red-green-refactor.md` intro above the first `## ` | **B1 consistency:** every match of `\b(red\|green\|refactor) step(?:,)?( is\| and its sibling skill\|; use\| is the\| belongs to\| goes to)\s+(tddux-[a-z]+)` in whitespace-flattened text must pair red->tddux-red, green->tddux-tpp, refactor->tddux-refactor | 23 bindings, 0 wrong, across all 195 plugin `.md` files | 1 wrong: green -> tddux-refactor | **Catch.** |
| F2 (OPEN-10) | tddux-tpp description (frontmatter fold) | **B2 binding floor:** per file, the multiset of `step->slug` bindings measured today may not shrink (like `COVERAGE_FLOOR`: more is fine, less fails) | floor holds | tddux-tpp loses `refactor -> tddux-refactor` (5 -> 4 bindings) | **Catch.** No description edit needed (the floor passes on the shipped text). Measured per-file floor: tddux-red 6, tddux-tpp 5, tddux-refactor 3, red-green-refactor.md 6, three-laws-and-test-selection.md 3. |
| F6 (OPEN-14) | tddux-red intro | **B2** | floor holds | tddux-red loses `green ... sibling skill -> tddux-tpp` (6 -> 5) | **Catch.** (The entry's note that a case-coverage floor misses it stays true; the binding floor is a different measurement.) |
| F5 (OPEN-13) | tddux-red `## Decision procedure` before item 1 | **C:** the region from a step-1 heading to its item `1.` names no `tddux-*` slug | all three step-1 surfaces: no slug | red-step1 region names `tddux-refactor` | **Catch.** Matches the entry's own stated fix (this region may not route at all). |
| M11 (OPEN-8c) | tddux-red item 6 | **D:** every `hand(s) (off) forward to <slug>` in skill S names S's next skill (red->tpp, tpp->refactor, refactor->red) | one occurrence (red step 6 -> tddux-tpp), ok | `tddux-red -> tddux-refactor`, wrong | **Catch,** narrow: it reads one phrase shape. Optionally record a paraphrase entry (e.g. "6. Pass the test on to tddux-refactor.") as `ceiling`. |
| F4 (OPEN-12) | tddux-red step-1 branch (a) | **E:** refactoring-ask phrases (`extract a method/function/variable/class`, `rename a symbol/variable/...`, `inline a variable/...`, `simplify a (nested) conditional`, `decompose a conditional`, `move a method/function`) inside a step-1 branch whose destinations exclude tddux-refactor | no hit in any step-1 branch | `red-step1 -> tddux-red: [extract a method \| rename a symbol \| inline a variable \| simplify a nested conditional]` | **Catch the demonstrated wording and add a `ceiling` sibling (F4b) for an unlisted paraphrase**, the M2/M2b pattern: it is a literal list like the test-state tokens, and "the corpus samples the classifier, it does not bound it" stays true for wording outside the list. |
| M10 (OPEN-8b) | tddux-refactor `## Doing the step` body | **F:** advise-only phrases (`advise only`, `never act`, `not to change it`, `only advise`, `do not act`) in that section | `[]` (the section's quoted `"just suggest"`, `"don't change the code"` are not in the list) | `Advise only`, `never act`, `not to change it` | **Catch + `ceiling` sibling (M10b)** for the same reason. Pure ceiling is the alternative if the planner rejects new literal lists; D-07 admits the catch. |
| G (revocation phrases, alternative for F2/F6) | intros, descriptions | `never hand`, `catalog lookup only`, `reference catalogs only` | `[]` | hits on F2 and F6 | Not needed if B2 lands; B2 is not a word list. |

Records that are not evasion-suite entries:

- **OPEN-8e** (selftest hand-restates `corpusFloorOk`, `scanFloorOk`, `hopsOrderedOk`, `flatten`; no leg drives
  `numberedItem` for n != 1) [VERIFIED: `.planning/quick/260804-jay-per-surface-routing-assertions/260804-jay-deferred-items.md`]:
  closed by the split itself when the gate's floor functions become exported and the routing tests import them; add a
  `numberedItem(body, 2)` leg.
- **OPEN-8f** (two stale comments in routing-parse: the test-state token seed comment's "MEASURED live sites" and the
  "house self-reference form ... parse to zero destinations" note) [VERIFIED: same file; still present at
  routing-parse.mjs lines 179 and 398]: closed by the D-05 comment pass; verify both are gone or corrected.
- **Reviewer-B finding 1** ("lz-red branch (a) omits stance / test-shape / right-reason asks its own description
  promises. Needs NEW corpus cases. Body work is fine; do NOT touch the description.") [VERIFIED: `git show
  a7ee3fa4^:.planning/.continue-here.md`]. Measured: adding corpus cases for "How do I match how this codebase
  already writes its tests?", "How should I structure this test ...?" and "Does this test fail for the right reason?"
  turns the gate red on all three step-1 tables today (no branch routes them; `laws-classify` also misroutes the third)
  [VERIFIED: probe-revb.mjs]. So the gap is in shipped text, not in the gate: closing it needs branch (a) wording in
  three `SKILL.md` files plus new corpus cases (and their routing eval prompts, as c10). CONTEXT allows a skill-text
  change only if a GATE-02 catch needs a wording fix, while the milestone excludes "New or changed skill behaviour".
  This needs Lars's call (Open Question 1); the recommended record is a written ceiling-for-this-milestone with the
  measurement, deferred to a future requirement.

D-08: today's shape check, quoted verbatim from `tools/check-rgr-routing.evasions.mjs:629-630` [VERIFIED]:
`} else if (ev.verdict === "caught" && typeof ev.expect !== "string") {` /
``shapeProblems.push(`${ev.id} -- a caught entry needs an \`expect\` label`);``. Add a check that `ev.expect.trim()` is
not empty (an empty label matches every FAIL line because the suite tests `includes(ev.expect)`), and the same for an
empty `ceiling` reason. Control: a test that builds a caught entry with `expect: ""` and asserts the shape problem and
exit 1.

After plan 5 the expected tally is 22 + 8 = 30 caught, 0 open, 3 + (F4b, M10b, optional M11b) ceilings; plus the
GATE-03 entry in plan 6. The suite fails until every flipped entry's record says `caught` with its FAIL label, so each
rule lands in the same commit as its entry flips (D-07).

New FAIL labels must be unique substrings: the suite matches `expect` with `includes`. Pick labels that contain the
surface id (`-- tddux-tpp`, `-- red-step1`), as the existing ones do.

## GATE-03: the pins clause (question 6)

History [VERIFIED: `.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md`; `git show 0ff49512`, `git show a5fef9e2`]:
c177f87f (now 0ff49512) added c10 to the corpus (`"request": "Which tests should I add to this code that already
works?"`, `"expectedOwner": "tddux-red"`, `"matchTokens": ["already works"]`), extended tddux-red's Doing-mode bullet
and re-anchored M12; 5424804c (now a5fef9e2) reverted only the corpus case because `port-cases.ts` ports every corpus
case into the routing eval suite and failed with "routing case c10: expected one prompt file, found 0". The Doing-mode
bullet and the M12 anchor stayed.

Measured this session with c10 added to a temp copy of the corpus (probe-c10.mjs):

| Tree | Gate |
|---|---|
| c10 added, shipped text | exit 0; c10 routed by all three step-1 tables (`#1a`), by `laws-classify` and `beck-seam`; red-modes admits it |
| clause removed from tddux-tpp | exit 1: `[FAIL] [cls-01] exhaustive -- tpp-step1 routes c10 -- no branch on this surface routes it to tddux-red; tokens [already works]` |
| clause removed from tddux-red | exit 1: `... red-step1 routes c10 ...` |
| clause removed from tddux-refactor | exit 1: `... refactor-step1 routes c10 ...` |
| clause removed from `references/red-green-refactor.md` | **exit 0** -- `COVERAGE_FLOOR` lists `beck-seam: ["c1","c3","c4","c5","c6"]`, so losing c10 there is not checked |

What GATE-03 touches:

1. `tools/rgr-cases.json`: append c10 (0ff49512's object; refresh `defectRef` to name the milestone review, and the
   `provenance` / `provenance_note` text that says "nine").
2. `e2e-rgr-routing/prompts/c10-<slug>.md`: the request text plus a trailing newline (format of `c2-what-test-next.md`).
   `routingCases` picks the one file whose name starts with `c10-` and ends `.md`; `c1-` does not match `c10-` (the
   port test already has a `c10-other.md` decoy) [VERIFIED: port-cases.ts, port-cases.test.ts].
3. `e2e-rgr-routing/suite.json`: add `{ "id": "c10", "file": "c10-<slug>.md", "target": "RGR" }`; update
   `prompts_note` ("Nine entries") and `repo_note` ("the nine questions"). selfcheck-routing's check 5 (printed as
   `[crux 5]`) fails if the suite and corpus id sets differ [VERIFIED: selfcheck-routing.mjs].
4. `evals/tddux/routing/routing-c10/`: regenerate with `node tools/evals/port-cases.ts` from the repo root; it rewrites
   all four suites, so confirm `git diff --stat` shows only the new `routing-c10/` (prompt.md with
   `tags: [routing, owner-tddux-red]`, an `owner-fired` grader and a quiet grader per other skill).
5. `tools/evals/port-cases.test.ts:245`: title "nine" -> "ten", `Array.from({ length: 9 }, ...)` -> 10.
6. The gate's `COVERAGE_FLOOR`: add `c10` to `laws-classify` and `beck-seam` (both cover it today), so the fourth copy of
   the clause is pinned too [ASSUMED from the gate's coverage-floor code: the floor reports missing ids as FAIL; not
   re-probed with c10].
7. The control, made permanent: an evasion entry (verdict `caught`, `expect: "tpp-step1 routes c10"`) whose `find` is a
   RegExp removing `, or which tests to add to code that already works (each\n      such test is a pin)` from tddux-tpp
   (the clause wraps across SKILL.md lines 166-167, so a single-line string anchor cannot hold it). This puts D-10's
   control in the battery instead of a one-off scratch run.

No paid run: the eval suite gains a case but nothing runs it in this phase. The routing e2e A/B results were measured on
nine prompts; note in the suite or results file that c10 was added after.

## Common Pitfalls

### Pitfall 1: A guard anchors on source text the port changes
**What goes wrong:** `copies.test.ts` probes (`function scanEmails(label, raw)`, `fs.statSync(p)`), regions
(`const isDir`, `let extracted = 0;`) and `guard-controls.test.ts` anchors (`verdict: "caught",\n    expect: "beck-seam",`)
stop matching, and the `tools/evals` check fails.
**How to avoid:** Run `node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts tools/evals/port-cases.test.ts`
(76 tests, 40 s) after every rename; update probes/anchors in the same commit (D-04).

### Pitfall 2: Mutation run times out
**What goes wrong:** the red `src` row passes 60 minutes and CI reports no score, so success criterion 1 is unmet.
**How to avoid:** shard before the mutant count grows (plan 1 or 2); keep spawn-heavy end-to-end tests to one or two per
script; inject runners (Pattern 4).

### Pitfall 3: Stryker sandbox paths
**What goes wrong:** code that climbs `../tddux-refactor-workspace` from its own folder fails inside the sandbox, and
the dry run fails.
**How to avoid:** derive the repo root first, then descend (selfcheck-routing is the one case today).

### Pitfall 4: `.ts` imports of untyped `.mjs`
**What goes wrong:** `tsc` fails on `selfcheck-routing.ts` importing refactor `run-e2e.mjs`.
**How to avoid:** the `check-variants.ts` dynamic-import pattern until Phase 26 ports run-e2e.

### Pitfall 5: Behaviour drift hidden in a typed parse
**What goes wrong:** a parse function that throws on a malformed corpus changes a corpus-floor FAIL into a different
exit path.
**How to avoid:** keep the gate's existing outcomes (exit 2 on unreadable/unparseable JSON, floor FAIL on an empty or
malformed `cases`), and list any intended change in the plan.

### Pitfall 6: `tsconfig.tools.json` include
**What goes wrong:** `variants/build-variants.ts`, `treatment/build-treatment.ts` and a root-level `grading/` folder are
not type-checked (`"include": ["*.ts", "tools/**/*.ts"]`), and the Stryker TypeScript checker sees no project file for
them.
**How to avoid:** widen the include in both workspaces' identical copies (e.g. add `"variants/**/*.ts"`,
`"treatment/**/*.ts"`, and the grading folder); keep fixture and sample folders out (they hold sample TypeScript that
is not tool code).

### Pitfall 7: Builders write generated trees
`node tools/check-variants.ts build` (part of the check chain) runs the builder and writes `variants/out/` and
`<repo>/out/tddux-variant-*`; build-treatment writes under `<repo>/out/` after a recursive delete of hardcoded folders.
Tests must run builders on temp copies (they locate the repo four folders above themselves), never against the real
tree.

### Pitfall 8: Plans that share files cannot run in parallel
Every port plan edits `package.json` (check chain), `grandfathered-js.txt`, `stryker.config.ts` and often
`copies.test.ts`; GATE-02 and GATE-03 both edit the evasion suite and the gate. Run plans one at a time on the main
checkout (Phase 24 did the same; worktrees also lack `node_modules`).

## Code Examples

### Fs recorder in node:test (replaces `fs[name] = ...`)

```typescript
// Source: probe this session (tsc 6.0.3, workspace flags) + node:test mock API
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { test } from 'node:test';

const fsEntryPoints = ['statSync', 'lstatSync', 'realpathSync', 'readdirSync', 'readFileSync'] as const;

test('a UNC target never reaches the file system', (t) => {
  const calls: string[] = [];

  fsEntryPoints.forEach((name) => {
    t.mock.method(fs, name, (...args: readonly unknown[]): never => {
      calls.push(`${name}(${String(args[0])})`);
      throw new Error(`ENOENT: recorder, ${name}`);
    });
  });
  t.mock.method(fs, 'existsSync', () => false);
  syncBuiltinESMExports();
  t.after(() => syncBuiltinESMExports());
  // ... call the core, assert calls is empty
});
```

Take the exact list of fs entry points from `package-links.selftest.mjs` when porting; the list above is illustrative
[ASSUMED].

### Evasion entry type (discriminated union)

```typescript
type EvasionBase = {
  readonly id: string;
  readonly open: string;
  readonly what: string;
  readonly claim: string;
  readonly file: string;
  readonly find: string | RegExp;
  readonly repl: string;
};

type Evasion =
  | (EvasionBase & { readonly verdict: 'caught'; readonly expect: string })
  | (EvasionBase & { readonly verdict: 'open' | 'ceiling'; readonly ceiling: string });
```

The verdict values are quoted from `const VERDICTS = ["caught", "open", "ceiling"];` in the evasion suite
[VERIFIED: tools/check-rgr-routing.evasions.mjs]; the other field names come from the entries read this session.

## State of the Art

| Old Approach | Current Approach | Impact |
|--------------|------------------|--------|
| Assert-based `*.selftest.mjs` scripts printing `[PASS]` | `node:test` `.test.ts` run by `node --test`, mutated by Stryker via siryn | Assertions become mutation-checked; stdout counts no longer the measure |
| `process.argv[1] === pathToFileURL(...)` entry check | `isMain(import.meta.main, import.meta.filename)` | Fails loudly below Node 22.18 |
| Dynamic import + runtime shape guards for `.mjs` neighbours | Static typed imports between `.ts` modules | The guards and their tests in check-variants go |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Mutant density (~1.4 per code line) carries over to the ported scripts, giving ~6,700 mutants and a >60 min `src` row | Mutation | Sharding may be unnecessary (low risk: sharding is cheap) or still too coarse |
| A2 | `.ts` importing an untyped `.mjs` fails `tsc` with TS7016 under `strict` | Runtime facts | If it passes, a static import would do; the dynamic pattern is still correct |
| A3 | Adding `c10` to `COVERAGE_FLOOR` for `beck-seam` and `laws-classify` makes removal of the clause from red-green-refactor.md fail | GATE-03 | Re-measure in plan 6 before relying on it |
| A4 | The Stryker sandbox sits one folder below `tempDirName` | Anti-patterns | If deeper, root-relative paths in workspace scripts also break; the existing comment in stryker.base.ts asserts the depth |
| A5 | The fs entry-point list in the recorder example | Code Examples | Illustrative only; copy the real list from the selftest |

## Open Questions

1. **Reviewer-B finding 1 (branch (a) omits stance / test-shape / right-reason asks).**
   - What we know: measured live; closing it needs `SKILL.md` routing-table edits in three skills plus corpus cases and
     eval prompts; the milestone excludes changed skill behaviour; CONTEXT allows a wording fix only when a GATE-02
     catch needs one; any `SKILL.md` edit needs the instruction-file review.
   - What's unclear: whether Lars wants it closed in 0.1.1 or recorded and deferred.
   - Recommendation: record it as a ceiling for this milestone with the measurement (the gate's coverage boundary
     comment and the GATE-02 status in REQUIREMENTS.md), and add a future requirement. High impact on scope, so it is
     Lars's decision, not an auto-pick.
2. **Paraphrase ceilings for F4, M10 (and M11).** Recommend adding them (M2/M2b precedent) so a reader cannot take the
   new literal lists for closed axes. The planner may decide without Lars.
3. **`grade-routing --selfcheck`.** Remove the flag (tests are the one source) or keep it; recommend remove and update
   `fixtures.json` and `RUN-GATE.md` in the same commit.
4. **Committed baseline outputs.** Store the D-01 captures in the phase folder (deterministic ASCII text, useful to the
   verifier) or keep them in a scratch folder; recommend the phase folder.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | all scripts and tests | yes | 26.13.0 default; fnm has 22.23.1, 24.22.0 | -- |
| npm | workspace scripts | yes (`npm.cmd`) | -- | -- |
| TypeScript | `tsc -p tsconfig.tools.json` | yes (workspace node_modules) | 6.0.3 | -- |
| git | `check-no-new-js`, `git mv`, port-cases | yes | -- | -- |
| gh CLI | reading CI runs | yes (used read-only this session) | -- | -- |
| Stryker | mutation | installed, but local runs are not allowed (D-06) | 10.1.1 | CI Workspace mutation workflow |

Missing dependencies with no fallback: none.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | `node:test` (built in), `node:assert/strict`; Stryker 10.1.1 with `@muirjs/siryn-node-test` 0.0.2 in CI |
| Config file | `.claude/skills/tddux-red-workspace/package.json` (check chain = test list), `stryker.base.ts`, `tsconfig.tools.json` |
| Quick run command | `node --test <file>.test.ts` from the red workspace (single file, seconds) |
| Workspace full | `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` (13.7 s today; the evasion suite is 4.2 s of it) |
| Cross-tree guards | `node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts tools/evals/port-cases.test.ts` from the repo root (76 tests, 40 s) |
| Full harness | `npm.cmd --prefix tools/evals run check` -- heavy-lock work under `/lars-shared-machine`; run once per plan that touches `tools/evals`, under the lock |
| Refactor workspace | `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` (D-09 plans) |
| Mutation | CI only: Workspace mutation (both workspaces) and Evals mutation (tools/evals) on push |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PORT-01 (red) | No `.mjs` left; each script has a `.test.ts` | guard | `node ../tddux-refactor-workspace/tools/check-no-new-js.ts` (0 new, 0 stale) + `git ls-files .claude/skills/tddux-red-workspace \| rg '\.mjs$'` empty | partly (guard exists; per-script tests are Wave 0) |
| PORT-01 (red) | Ported scripts type-check | type | `tsc -p tsconfig.tools.json` with widened include | tsconfig needs include change |
| PORT-02 (red) | Ported files in `mutate`; CI reports a score | CI | Workspace mutation run on the pushed commit; zero-mutant step | config edit per plan |
| PORT-04 | Each split file < 500 lines | guard | a test asserting line count < 500 for the split folders | Wave 0 |
| PORT-04 | No planning ids in comments | guard | comment-scan test (Pattern 6) | Wave 0 |
| PORT-04 / SC2 | Same results before and after the split | diff | capture script + `diff` against the baseline captures (Pattern 1) | Wave 0 (capture) |
| GATE-02 | Each former open entry caught; ceilings recorded with reasons; record matches measurement | integration | `node tools/check-rgr-routing.evasions.ts` -> `0 OPEN`, `0 unexplained` | suite exists |
| GATE-02 | Each new rule clean on the shipped tree | integration | `node tools/check-rgr-routing.ts` exit 0 | exists |
| GATE-02 | Each new rule fires on its evasion and on in-memory fixtures | unit | `node --test tools/routing-gate/<rule>.test.ts` | Wave 0 |
| D-08 | Empty `expect` fails the shape check | unit + control | evasions `.test.ts` leg; a `tools/evals/guard-controls.test.ts` control | Wave 0 |
| GATE-03 | c10 routed; port test counts ten; clause removal turns the gate red | unit + integration | `node --test tools/evals/port-cases.test.ts`; the new pins-clause evasion entry reported caught; `node selfcheck-routing.ts` check 5 | port-cases test exists (count edit) |

### Sampling Rate

- **Per task commit:** the test file(s) of the touched module + `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`.
- **Per plan:** the three cross-tree `tools/evals` test files; the refactor workspace check when D-09 files move; the
  full `tools/evals` check under the heavy lock when a plan touches `tools/evals`.
- **Phase gate:** workspace checks green in both workspaces, tools/evals check green, CI Workspace mutation and Evals
  mutation runs finished and reporting, before `/gsd-verify-work`.

### Wave 0 Gaps

- [ ] Baseline capture script and stored outputs for the Pattern 1 table (before any `git mv`).
- [ ] `.test.ts` beside every ported script (the 4 selftests become tests of the modules they test).
- [ ] Line-count (< 500) and comment planning-id guards for the PORT-04 folders.
- [ ] `tsconfig.tools.json` include widened in both workspaces.
- [ ] Workspace mutation shard rows sized for the ported scripts.

## Security Domain

`security_enforcement` is absent from `.planning/config.json`, so it is treated as enabled.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | -- |
| V3 Session Management | no | -- |
| V4 Access Control | no | -- |
| V5 Input Validation | yes | hand-written parse functions over `unknown` for every JSON file read (corpus, suite.json, meta.json, eval sets) |
| V6 Cryptography | no (hashes only for change detection, `node:crypto`) | -- |
| V12 Files and Resources | yes | temp work in `mkdtempSync(os.tmpdir())` with cleanup; destructive `rmSync` only under hardcoded `<repo>/out/...` paths; never mutate the tracked tree (evasion suite rule) |
| V14 Configuration | yes | CI keeps `persist-credentials: false` and pinned action SHAs; SEC-03 (`--ignore-scripts`) is Phase 27 |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Maintainer work email or domain committed in test samples or prose | Information disclosure | allowlist inversion in the check-evals sweep; build email-shaped samples from parts at run time; scan the diff before commit |
| A killed evasion or builder run leaving a planted defect in a shipped `SKILL.md` | Tampering | mutate only temp copies (`RGR_ROUTING_ROOT`); tests copy scripts to temp trees |
| Child processes started with a scrubbed environment hide coverage (a false mutation score) | Repudiation of test evidence | pass `{ ...process.env }` |
| Path traversal in package-link checks (UNC/absolute targets) | Tampering / information disclosure | keep the `package-links` fs-free core and its UNC test (fs recorder) |

## Recommended plan sequence (question 9)

All plans run one at a time on the main checkout (Pitfall 8). Each ends with the workspace check green, the three
cross-tree tools/evals tests green, and a push so CI reports mutation.

| Plan | Content | Ends green because |
|------|---------|-------------------|
| 25-01 | Capture the D-01 baselines. Port the D-09 shared files in both workspaces (`scaffold-phrases`, `section-body`, `check-evals`, `extract-samples`) with tests; refactor `.mjs` importers switch specifiers; widen `tsconfig.tools.json` in both; update `copies.test.ts` (names, probes), `guard-controls.test.ts` (`check-evals.ts`), `evals-mutation.yml` paths + key, both `package.json` check chains, grandfather list; shard `workspace-mutation.yml` for the red `src` row; add a shared `tools/lib/report.ts` if chosen | check-evals/extract-samples outputs byte-identical; copies guard compares `.ts` to `.ts` |
| 25-02 | Reference-checker family: `pipe-table`, `row-guards`, `provenance-honesty`, `package-links` + their selftests -> `.test.ts`; split `check-red-references` into `tools/red-references/`; line-count and comment-id guards for it | red-references stdout byte-identical (121 PASS, roster 120) |
| 25-03 | Routing gate family: split `routing-parse` into `tools/lib/routing/`, split the gate into `tools/routing-gate/`, the routing selftest -> tests (closes OPEN-8e; OPEN-8f by the comment pass), port the evasion suite with an injectable runner + D-08; `check-variants.ts` static import; guard-controls anchors | gate stdout byte-identical (151 PASS); evasions `22 CAUGHT, 8 OPEN, 3 CEILING` unchanged; tests import the gate's floor functions |
| 25-04 | Grading and builders: split `grade-routing` (+ selfcheck -> test), port `selfcheck-routing` (repo-root-relative sibling path, dynamic import of run-e2e.mjs), `build-variants`, `build-treatment` with temp-copy tests; `check-variants` builder path and tests; docs that name the scripts; confirm zero `.mjs` in the red workspace and every source file in `mutate` (SC1) | selfcheck-routing `6/6 cruxes PASS` byte-identical; `check-no-new-js` 0 new / 0 stale |
| 25-05 | GATE-02: rules A, B1, B2, C, D, E, F each with unit tests and the entry flipped to `caught` in the same commit; paraphrase ceilings F4b, M10b (and M11b if chosen); record reviewer-B finding 1 per Lars's answer | evasions `0 OPEN`, `0 unexplained`; gate green on the shipped tree |
| 25-06 | GATE-03: c10 in the corpus, prompt file, suite.json, regenerated `evals/tddux/routing/routing-c10/`, port test count 10, `COVERAGE_FLOOR` c10 for beck-seam and laws-classify, the pins-clause evasion entry | gate green; new entry caught; port-cases test green; selfcheck-routing check 5 green |

D-01 puts evasions (25-05) before GATE-03 (25-06). With coarse granularity, 25-02..25-04 may merge if the executor's
context allows, but keeping them apart keeps each D-01 diff small and reviewable.

## Sources

### Primary (HIGH confidence)
- Files read this session: red workspace `package.json`, `tsconfig*.json`, `stryker*.ts`, the four routing checkers
  (outlines and key regions), the evasion suite, `check-variants.ts`/`.test.ts`, `cycle-logs.ts`; refactor
  `check-no-new-js.ts`, `grandfathered-js.txt`, `is-main.ts`; `tools/evals/copies.test.ts`, `guard-controls.test.ts`,
  `port-cases.ts`, `port-cases.test.ts`; `.github/workflows/workspace-mutation.yml`, `evals-mutation.yml`,
  `evals-check.yml`; `.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md`; `git show 0ff49512`, `a5fef9e2`,
  `a7ee3fa4^:.planning/.continue-here.md`; `260804-jay-deferred-items.md`.
- Runs: every check in the red check chain, the evasion suite, `grade-routing --selfcheck`, three tools/evals test
  files, CI run 48384835305 logs; probes `probe-c10.mjs`, `probe-gate02.mjs`, `probe-bind-all.mjs`, `probe-revb.mjs`,
  `tsprobe/*` (scratchpad, not committed).
- lars-type-safety skill: SKILL.md, `references/seams-node-scripts.md`, `boundaries.md`, `enforcement.md` (erasable syntax).

### Secondary (MEDIUM confidence)
- muir `packages/siryn-node-test/README.md` at tag v0.0.2 (local clone `D:/projects/github/muirjs/muir`): child-process
  coverage, static mutants, environment rules.

### Tertiary (LOW confidence)
- Mutant-count and runtime estimate after the port (A1).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all versions read from package.json; no new dependency required.
- Architecture / split map: HIGH for line ranges and concerns (read), MEDIUM for post-trim line estimates.
- GATE-02 / GATE-03: HIGH - every recommended rule measured clean on the tree and firing on its mutation.
- Pitfalls: HIGH for anchors/paths (read), MEDIUM for mutation runtime (estimate).

**Research date:** 2026-12-09
**Valid until:** 2027-01-08 (stable tooling; re-measure the evasion tally and line counts if Phase 25 starts more than
a week after this date or the shipped `SKILL.md` text changes)
