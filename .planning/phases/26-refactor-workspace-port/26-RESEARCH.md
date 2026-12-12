# Phase 26: Refactor workspace port - Research

**Researched:** 2026-12-10
**Domain:** Erasable TypeScript port of the tddux-refactor eval workspace, Stryker mutation to 100 in CI, e2e runner arm
table, compiler-judged sample fences
**Confidence:** HIGH (nearly every claim below was measured on the tree at 3cee0625 or on CI run data; inferred claims
are marked)

Every claim carries one tag: `[measured]` (a command was run this session and its output is summarised here) or
`[inferred]` (read from code or docs, not executed). No external package is added by this phase.

## Summary

The refactor workspace has 15 tracked `.mjs` files with 4,791 lines (not 16 / about 4,400 as 26-CONTEXT.md says), and
the red workspace has none `[measured]`. Eleven of the 15 run in the `check` chain, two are libraries the checkers
import, and two (`e2e-nx/run-e2e.mjs`, `e2e-nx/selfcheck-code-review.mjs`) run only by hand or from the red
workspace's `selfcheck-routing.ts` `[measured]`. Seven checkers carry byte-identical copies of `report`, `isDir`,
`walkMd`, and three variants of `collectLeaves` and `readmeRowsBySlug`; one walk module removes about 100 lines from
`check-functional` (530 lines today, over the 500 bar) `[measured]`.

Four findings change the plan's shape. (1) Deleting `check-erasable-ts.ts` loses coverage of 18 `ts` fences in
`tddux-tpp/references/` that neither `extract-samples.ts` copy compiles; those fences are snippets that fail a full
compile (36 x TS2304) but carry no TS1294, so a TS1294-only compile of them keeps the gate's reach `[measured]`.
(2) `extract-samples.ts` spawns `tsc` through the shell from PATH: run directly it gets the global TypeScript 7.0.2,
under `npm run` the pinned 6.0.3 `[measured]`. (3) A `--dry-run` with `--arm code_review` prints a commit SHA that
changes every run unless the git author and committer dates and identity are pinned, so the before-port capture must
pin them `[measured]`. (4) The shared `isMain` belongs in `tools/evals/guards.ts`, where it already lives and is
mutated by Evals mutation src shard c: a repo-level `tools/lib/` file has no `package.json` with `"type": "module"`
above it and fails the workspace type check with TS1295/TS1287 `[measured]`.

Mutation: the newest data is run 48436827544 on b56dfbf9 (8 of 9 shards done; `src rest` still running at 00:25Z, so
rest comes from run 48428319729 on c242498b). Red src survivors plus no-coverage total 1,526, led by `src rest` 707 and
`src evasions` 427 (two data tables account for 394 of those); the refactor src shard has 147 today, before about
4,500 newly ported lines enter it `[measured]`.

**Primary recommendation:** capture first, move `isMain` to `tools/evals/guards.ts` second, port the libraries and
checkers one commit at a time with `stryker.config.ts` switched to folder patterns, then extract the catalog walk,
then port and split `run-e2e` around a typed arm table, then swap the tokenizer for `erasableSyntaxOnly`, then add the
refactor layout guard with four src shards, and close with per-shard mutation plans read from CI.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Catalog checkers (`tools/check-*.ts`) | Repo-only Node.js CLI scripts | `tools/lib/catalog-walk.ts` | Read shipped Markdown, print PASS/FAIL, exit code; nothing ships |
| Catalog walk (files, H1 identity, README rows, anchors) | `tools/lib/catalog-walk.ts` (refactor workspace) | -- | Only refactor checkers read the catalogs (D-12) |
| Sample-fence verdict | TypeScript compiler (`erasableSyntaxOnly`) | `extract-samples.ts` (extraction only) | D-13: the compiler judges, the script extracts |
| E2E arm definition | `e2e-nx/arms.ts` (one table) | argument parser, command builder read it | PORT-03 |
| Paid session start | `e2e-nx/run-one.ts` | -- | The only `spawnSync(claude, ...)` site; tests never reach it |
| Entry-point test (`isMain`) | `tools/evals/guards.ts` | both workspaces import it | D-14; already mutated in Evals shard c |
| Mutation score | Workspace mutation CI | `workspace-layout.test.ts` guards | D-08: Stryker only in CI |

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Carried forward from Phase 25 (apply unchanged)

- **D-01:** Port before changing behaviour, proven by committed before-port captures of every ported checker's
  stdout and exit code, compared after each step (Phase 25 D-01, D-14; reuse
  `.planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts` or a sibling for this workspace).
- **D-02:** Port by `git mv` to `.ts` and typing the logic; erasable syntax; no casts except `as const`; parsed input
  checked at run time (lars-type-safety).
- **D-03:** Every script gets a `.test.ts` beside it; scripts that are checks are driven on fixtures or temp copies.
- **D-04:** Guards, check chains, `copies.test.ts`, `guard-controls.test.ts`, both mutation workflows and the
  `check-no-new-js.ts` grandfather list move with each rename in the same commit.
- **D-05:** Plans run one at a time on the main checkout when a plan's check runs another plan's output.

#### Mutation to 100 (PORT-02)

- **D-06:** Port first, then raise the score: the port plans keep each file's printed output byte-identical; separate
  plans then kill survivors shard by shard, reading the CI report of each shard. Tests assert observable output,
  not internals.
- **D-07:** A mutant that no test can kill because it does not change behaviour (an equivalent mutant) may be
  disabled with a `// Stryker disable next-line <mutator>: <reason>` comment naming why it is equivalent, as
  `tools/evals` already does (about 20 such comments). Each one is listed in its plan's SUMMARY so review can check
  the reason. Lowering `thresholds.break` or narrowing `mutate` to dodge a file is never allowed.
- **D-08:** Stryker stays in CI (shared machine). A local check of a single shard's tests is fine; a plan's done-check
  for mutation is the CI score of its shards, so plans that raise the score end with a push and a CI read.
- **D-09:** Real-tree tests read the checked-out workspace, not the Stryker sandbox copy (Phase 25 lesson, b56dfbf9):
  any new test that measures source text resolves it through the repository path.

#### The e2e runner (PORT-03)

- **D-10:** `run-e2e.mjs` is ported and split by concern into files under 500 lines (as Phase 25 D-05): arguments,
  the arm table, command building, suite loading, the run loop, and output. The arm table is the one place each arm
  is defined (name, whether it loads a plugin and which tree); the argument parser and the command builder both read
  it, and an arm missing from the table fails at argument parsing with exit 2 before any session starts. A test
  proves it, and `--dry-run` output stays byte-identical to the before-port capture for every arm.
- **D-11:** `selfcheck-code-review.mjs` becomes `.test.ts` checks where it only tests the runner, following Phase 25
  D-13 (the red `--selfcheck` flags); docs that name it change in the same commit.

#### Catalog walk and sample fences (PORT-05, PORT-07)

- **D-12:** One module under `tools/lib/` owns walking the catalog (files, headings, sections); `check-catalog`,
  `check-gof`, `check-smells`, `check-kerievsky`, `check-functional`, `check-extra-patterns`, `check-crossrefs` and
  `check-principles` import it. The existing `heading-scan` and `github-slug` libraries fold into it or stay beside it
  as the planner sees fit.
- **D-13:** The samples `tsconfig` sets `erasableSyntaxOnly` (TypeScript 6.0.3 is installed), the sample check runs
  the compiler on the extracted fences, and `check-erasable-ts.ts` with its test is deleted. Two fixtures prove the
  compiler takes over the tokenizer's known misses: a nested-paren decorator and a `.tsx` apostrophe.

#### Shared sources (PORT-09)

- **D-14:** One `isMain` file at a repository-level path that both workspaces and `tools/evals` import by relative
  path. The Stryker sandbox sits three folders below the repository root, as the workspaces do, so the same relative
  import resolves in both (measured for `.github` reads in Phase 25). The research confirms the path resolves in each
  sandbox and names which mutation run covers the file; the per-workspace copies and their drift checks go.
  Phase 27 (`isMain` in `stubs.ts`) builds on this.
- **D-15:** Every script that starts Node.js uses `process.execPath`, never a bare `node` looked up on `PATH`.
- **D-16:** The hygiene file-count floor is set to the count measured on the tree at plan time, with the measurement
  in the plan; `selfcheck-red` names are removed wherever they remain.

#### README and .gitignore (SRC-03)

- **D-17:** The plugin README gets the marketplace add and install lines as the root README states them, checked by a
  test that compares the two; `.gitignore` comments lose retired script names and planning ids (this includes the
  stale `check-hygiene.mjs:213-214` comment owed from Phase 25 and the `check-evals.mjs` mention at `.gitignore`
  line 88).

### Claude's Discretion

- Plan split, order of scripts and the names of split modules, within D-01, D-04 and D-05.
- Where exactly the shared `isMain` and catalog-walk modules live, within D-12 and D-14.

### Deferred Ideas (OUT OF SCOPE)

- Reviewer-B finding 1 (FUT-RED-ASKS) waits on Lars (Phase 25 D-11).
- The trigger eval suite drift found by plan 25-07 (`port-cases.ts` regenerates trigger-tddux-red and
  trigger-tddux-refactor differently from what is committed) waits on Lars; this phase does not regenerate them.
- A `spawnGate` timeout and the ` -- ` label shape check (left open by the Phase 25 review fixes) are not in this
  phase's requirements.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PORT-01 | No `.mjs` left in either workspace; erasable TS with a `.test.ts` beside each | Inventory and port order (Q1); `tsconfig.tools.json` must add `e2e-nx/*.ts` in both copies |
| PORT-02 | Inside `mutate` scope, score 100 in Workspace mutation CI, `@muirjs/*` | Mutation data (Q6); folder-pattern `mutate`; four refactor src shards; layout guard |
| PORT-03 | Each arm defined once; unknown arm fails before any session | Arm spellings and table shape (Q2); dry-run measured zero-spawn for all 13 tokens |
| PORT-05 | Catalog checkers read through one walk module | Walk survey and API (Q3) |
| PORT-07 | `erasableSyntaxOnly` replaces the tokenizer | Compiler verdicts on both fixtures; tpp coverage gap; tsc resolution (Q4) |
| PORT-09 | One `isMain`, `process.execPath`, current hygiene floor, no `selfcheck-red` | Sandbox geometry (Q5); spawn inventory and floor counts (Q7) |
| SRC-03 | Plugin README install lines; `.gitignore` comments clean | README and `.gitignore` audit (Q8) |
</phase_requirements>

## Project Constraints (from CLAUDE.md / AGENTS.md)

- Public repo: the only email-shaped token in committed content and identity is `larsbrinknielsen@gmail.com`; detect
  by allowlist inversion, never write another address or domain as a needle.
- Every executed GSD phase gets `/gsd-code-review` (the `gsd-code-reviewer` agent decides); then secure, validate,
  extract learnings.
- Commits: Conventional, staged by name, `git mv` for renames, no AI attribution, multi-line messages via
  `git commit -F`.
- TypeScript style: braces on every body, blank lines around control flow, lowerCamelCase consts (no new
  UPPER_SNAKE_CASE; the ported `.mjs` files use `HERE`, `REPO_ROOT`, `SKILL_DIR` etc., which the port renames),
  no catch-all utility file names, no casts except `as const` (lars-type-safety).
- No file under `plugins/` changes except the plugin README install lines (milestone rule, 26-CONTEXT.md).
- Never run `claude -p`, Stryker, or the full `tools/evals` check locally without the gates in the brief; heavy runs
  go to CI (shared machine, D-08).
- ASCII only in committed artifacts. Windows arm64 local, Linux in CI.
- Search with `rg`; Git Bash path conversion rewrites leading slashes (use `MSYS_NO_PATHCONV=1` with `gh -q`).

## Standard Stack

### Core (all already installed; versions measured from the workspace `package.json` files)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js | 26.13.0 local, 24 in CI, engines `^22.18.0 \|\| ^24.11.0 \|\| ^26.13.0` | Runs `.ts` directly (type stripping) | `[measured]` `node -v`; workflows pin 24 |
| typescript | 6.0.3 (both workspaces, tools/evals) | `tsc -p tsconfig.tools.json`, sample compile | `[measured]` from `node_modules/typescript/package.json` |
| node:test + `@muirjs/siryn-node-test` 0.0.2 | -- | Stryker test runner over node:test | Lars ruling 2026-12-08 (PORT-02) |
| `@muirjs/proteus-js`, `proteus-node`, `proteus-node-test` 0.0.2 | -- | Extra mutators per config | Already in both workspace configs |
| `@stryker-mutator/core`, `api`, `typescript-checker` | 10.1.1 | Mutation testing | Already pinned in all three trees |

`@muirjs/madrox-node-test` (`muirTestEach`) is only in `tools/evals`, not in either workspace `[measured]`. The red
workspace reached 636 tests without it; the refactor workspace does not need it. Adding it would be a new install
and must match `tools/evals`'s version (`copies.test.ts` `packageFindings`).

### Package Legitimacy Audit

No package is installed by this phase. **Packages removed due to [SLOP] verdict:** none. **Flagged [SUS]:** none.

## Q1. Inventory and port order

### Tracked `.mjs` files `[measured]` (`git ls-files ... | rg '\.(mjs|js|cjs)$' | xargs wc -l`)

| File | Lines | Read by |
|------|------:|---------|
| `e2e-nx/run-e2e.mjs` | 1208 | red `selfcheck-routing.ts` (spawn `--dry-run` at line 533 and dynamic import at 542-555, path at 42); `selfcheck-code-review.mjs` (import); docs (e2e READMEs, red RUN-GATE.md command lines, result records, suite/targets notes, `grade.ts` messages, `build-variants.ts` comment, `fixtures.json` note); `grandfathered-js.txt` |
| `e2e-nx/selfcheck-code-review.mjs` | 264 | run by hand only; named in `run-e2e.mjs` comments (374, 1135, 1197) and `grandfathered-js.txt`; no README names it |
| `tools/check-backing.mjs` | 125 | `check` chain, grandfather list, comments in `check-crossrefs` |
| `tools/check-catalog.mjs` | 338 | `check` chain, grandfather list, sibling comments |
| `tools/check-crossrefs.mjs` | 263 | `check` chain, grandfather list, sibling comments, `lib/github-slug.mjs` comment |
| `tools/check-extra-patterns.mjs` | 276 | `check` chain, grandfather list, `lib/heading-scan.mjs` comment |
| `tools/check-functional.mjs` | 530 | `check` chain, grandfather list |
| `tools/check-gof.mjs` | 345 | `check` chain, grandfather list |
| `tools/check-hygiene.mjs` | 302 | `check` chain, grandfather list, comment in `tools/evals/check-skills.ts:37` |
| `tools/check-kerievsky.mjs` | 415 | `check` chain, grandfather list |
| `tools/check-principles.mjs` | 71 | `check` chain, grandfather list |
| `tools/check-smells.mjs` | 354 | `check` chain, grandfather list |
| `tools/lib/github-slug.mjs` | 22 | imported by crossrefs, functional, kerievsky, smells |
| `tools/lib/heading-scan.mjs` | 38 | imported by catalog, extra-patterns, functional, gof, kerievsky, smells |
| `tools/verify-scaffold.mjs` | 240 | `check` chain; `stryker.config.ts` mutate list (explicit); `verify-scaffold.test.ts` spawns it (lines 23, 56); `workspace-mutation.yml` comment line 9; grandfather list |
| **Total** | **4791** | |

- Red workspace: `git ls-files .claude/skills/tddux-red-workspace | rg '\.(mjs|js|cjs)$'` exit 1; on-disk
  `rg --files -uu -g '*.mjs'` over both workspaces lists only the 15 refactor files `[measured]`.
- `tools/check-no-new-js.ts` prints `check-no-new-js: 0 new, 0 stale` at HEAD `[measured]`. When the list reaches
  zero entries the file keeps only its comment line; `parseGrandfatherList` already ignores comment lines, so an empty
  list works unchanged `[inferred from tools/check-no-new-js.ts:32-37]`.
- Refactor `check` takes 7 s and passes: 11 catalog/scaffold summaries GREEN, `extract-samples: 259 module(s)`,
  hygiene `199 files` / `196 files` `[measured]`.
- `.planning/phases/25-.../baseline/capture.ts:9` imports `.claude/skills/tddux-refactor-workspace/tools/is-main.ts`,
  so moving `isMain` must update it in the same commit `[measured]`.
- Planning ids in comments (red layout guard's regex, comment lines only): run-e2e 22, check-hygiene 19, check-gof 16,
  check-kerievsky 12, check-functional 10, check-extra-patterns 9, check-backing 8, check-smells 4, check-catalog 3,
  check-principles 3, check-crossrefs 2, heading-scan 1, verify-scaffold 1, selfcheck-code-review 1 `[measured]`.
  Printed labels such as `FWL-01`, `KRV`, `GOF-01` are output, so D-06 keeps them; only comments lose ids.

### Port order that keeps every guard green

Each step is one commit that moves its guards with it (D-04). Steps 1-4 change no printed output.

0. **Capture before anything moves.** A sibling of Phase 25's `capture.ts` in this phase folder (`baseline/`), for
   this workspace: the 11 chain checkers plus `extract-samples.ts`, `check-evals.ts`, and `run-e2e --dry-run` for every
   arm token (see Q2 for the pinned environment). Record `selfcheck-code-review` only if Lars's nx and kata clones are
   present (it touches them).
1. **Shared `isMain`** (Q5): delete both workspace copies and their tests, repoint imports, update `copies.test.ts`,
   `evals-mutation.yml`, both check chains, both `stryker.config.ts` lists, the two red builder tests' copy lists and
   `capture.ts`. Done first so every later port imports the final path once.
2. **Switch `stryker.config.ts` `mutate` to folder patterns** (`'*.ts', 'tools/*.ts', 'tools/lib/*.ts', 'e2e-nx/*.ts',
   '!**/*.test.ts', '!stryker*.ts'`) in the same commit that ports `verify-scaffold.mjs` (the only `.mjs` in the
   explicit list today), so the scope never shrinks.
3. **Libraries**: `lib/heading-scan` and `lib/github-slug` to `.ts` with tests; the `.mjs` checkers that import them
   switch specifiers in the same commit (`.mjs` importing `.ts` already works: the checkers import
   `./lib/scaffold-phrases.ts` today, and the check passes `[measured]`).
4. **Checkers**, one per commit or small groups: catalog, gof, extra-patterns, kerievsky (one family), then functional,
   smells, crossrefs, principles, backing, hygiene. Each: `git mv`, type, `.test.ts` driving it on a temp copy or
   fixtures, chain entry, grandfather line removed, capture compare `same`.
5. **Catalog walk extraction** (PORT-05) once all eight importers are TypeScript; capture compare must stay `same`.
6. **Hygiene floor, `.gitignore`, plugin README** (independent, small).
7. **`run-e2e` port and split, arm table, `selfcheck-code-review` into tests** (PORT-03); red `selfcheck-routing.ts`
   path in the same commit; red check must pass too (D-05: run red and refactor checks serially).
8. **`erasableSyntaxOnly`** (PORT-07) in both `tsconfig.json` copies (a whole-file copy group), `extract-samples`
   compiler resolution in both copies (shared tail region), fixtures, tpp fence decision, delete `check-erasable-ts`.
9. **Refactor layout guard and CI shards** (mirror red `tools/workspace-layout.test.ts`), after comments are clean.
10. **Mutation plans per shard**, red and refactor, each ending with a push and a CI read (D-08).

## Q2. run-e2e.mjs: arms, table, split, dry-run

### Every place the arm set is spelled today `[measured]` (line numbers in `e2e-nx/run-e2e.mjs`)

| Where | Lines | What |
|-------|-------|------|
| Header comment and usage | 8-10, 21-26 | `with_skill`, `no_skill`, `both` |
| Parser allow-list | 210 | `['with_skill', 'no_skill', 'invoke_skill', 'invoke_treatment', 'invoke_forcing', 'code_review', 'both', 'all', 'd12', 'variant_a', 'variant_b', 'variant_c', 'placement']` |
| Parser error message | 212 | the same list joined with `\|` |
| Synthetic-base rule | 217-219 | `code_review` requires `--synthetic-base` |
| `composePrompt` | 271, 287 | `code_review` composition; `invoke_skill`/`invoke_treatment`/`invoke_forcing` force the slash command |
| `buildCmd` tools | 314-322 | `code_review` blocks edit tools only |
| `buildCmd` plugin dir | 324-340 | per-arm `--plugin-dir`; any arm not named falls through with **no** plugin (`no_skill` relies on this) |
| `skillFlag` | 644 | `no_skill` prints `baseline` |
| Group expansion | 1090-1099 | `both`, `all`, `d12`, `placement` |
| End summary | 1186 | `with_skill` fired count |
| `selfcheck-code-review.mjs` | its first check | `code_review`, `invoke_skill` |
| red `selfcheck-routing.ts` | 7, 42, 542-555, 579 | `placement` and `VARIANT_B_DIR` / `VARIANT_C_DIR` exports |
| Docs | e2e READMEs, red RUN-GATE.md, `targets.json` notes | prose |

The G1 risk is the fall-through at 324-340: a new arm added to the parser list but not to `buildCmd` runs with no
plugin and prints nothing about it `[inferred from code]`.

### Recommended arm table shape (`e2e-nx/arms.ts`, no side effects at import)

```ts
// Sketch only: names are the planner's; values come from run-e2e.mjs lines 40-81 and 132-133.
export interface ArmSpec {
  readonly pluginDir: string | null; // null is the deliberate baseline, never a default
  readonly prompt: 'natural' | 'forced-skill' | 'code-review';
  readonly needsSyntheticBase: boolean;
  readonly blocksBashInRecommend: boolean; // false only for code_review
}

export const arms = {
  with_skill: { pluginDir: pluginDir, prompt: 'natural', needsSyntheticBase: false, blocksBashInRecommend: true },
  no_skill: { pluginDir: null, prompt: 'natural', needsSyntheticBase: false, blocksBashInRecommend: true },
  invoke_skill: { pluginDir: pluginDir, prompt: 'forced-skill', needsSyntheticBase: false, blocksBashInRecommend: true },
  invoke_treatment: { pluginDir: treatmentDir, prompt: 'forced-skill', needsSyntheticBase: false, blocksBashInRecommend: true },
  invoke_forcing: { pluginDir: forcingDir, prompt: 'forced-skill', needsSyntheticBase: false, blocksBashInRecommend: true },
  code_review: { pluginDir: mattpocockDir, prompt: 'code-review', needsSyntheticBase: true, blocksBashInRecommend: false },
  variant_a: { pluginDir: pluginDir, prompt: 'natural', needsSyntheticBase: false, blocksBashInRecommend: true },
  variant_b: { pluginDir: variantBDir, prompt: 'natural', needsSyntheticBase: false, blocksBashInRecommend: true },
  variant_c: { pluginDir: variantCDir, prompt: 'natural', needsSyntheticBase: false, blocksBashInRecommend: true },
} as const satisfies Record<string, ArmSpec>;

export const armGroups = {
  both: ['with_skill', 'no_skill'],
  all: ['with_skill', 'no_skill', 'invoke_skill'],
  d12: ['invoke_skill', 'invoke_treatment', 'invoke_forcing'],
  placement: ['variant_a', 'variant_b', 'variant_c'],
} as const satisfies Record<string, readonly (keyof typeof arms)[]>;
```

- The parser accepts `Object.hasOwn(arms, token) || Object.hasOwn(armGroups, token)` and builds its usage line from the
  two tables in the order they are declared. To keep the error text byte-identical, keep the current message order
  (`with_skill|no_skill|invoke_skill|invoke_treatment|invoke_forcing|code_review|both|all|d12|variant_a|variant_b|variant_c|placement`)
  in an explicit order list, or accept that the message is new (exit 2 is new anyway).
- `buildCmd` reads `arms[name].pluginDir`; `composePrompt` switches on `prompt` with an exhaustive `never` check;
  `skillFlag`'s `no_skill` test becomes `pluginDir === null`.
- `VARIANT_B_DIR` / `VARIANT_C_DIR` move to `arms.ts`; red `selfcheck-routing.ts` can import them statically (its
  `unknown`/`isRecord` loader at 542-555 goes). The relative import climbs to the repository root, which resolves in
  the red Stryker sandbox too (Q5 geometry).
- `MATTPOCOCK_DIR` and `CODE_REVIEW_COMMAND` stay exported from wherever the table is (selfcheck-code-review uses them).

### Exit codes `[measured]`

`--arm bogus_arm --dry-run` exits **1** today (an uncaught `throw` with a stack trace on stderr), not 2. Exit 2 for an
unknown arm is new behaviour (D-10), so it lands after the byte-identical port, with its own test, and the capture
compares only the valid arms.

### `--dry-run` covers every arm without spending `[measured]`

With a preload that logs every `child_process` call, a scratch suite (one prompt, a scratch git repo) and
`CLAUDE_BIN` set to a name that does not exist, every token exits 0 and starts no `claude`:

| Token | Exit | `--plugin-dir` tail | Child processes |
|-------|------|---------------------|-----------------|
| with_skill | 0 | `plugins\tddux` | none |
| no_skill | 0 | (none) | none |
| invoke_skill | 0 | `plugins\tddux` | none |
| invoke_treatment | 0 | `out\tddux-treatment` | none |
| invoke_forcing | 0 | `out\tddux-forcing` | none |
| variant_a / variant_b / variant_c | 0 | `plugins\tddux` / `out\tddux-variant-b` / `out\tddux-variant-c` | none |
| both / all / d12 / placement | 0 | expanded per arm | none |
| code_review `--synthetic-base` | 0 | mattpocock cache `1.2.0` | `git rev-parse`, `git commit-tree` only |
| bogus_arm | 1 | -- | none |

Determinism `[measured]`: two `code_review` dry runs printed `code-review 22e0240f49` then `facbeae56d`; with
`GIT_AUTHOR_DATE`, `GIT_COMMITTER_DATE`, `GIT_AUTHOR_NAME/EMAIL`, `GIT_COMMITTER_NAME/EMAIL` pinned, both printed
`23b0413e80`. The `claude   :` line prints `CLAUDE_BIN` or the resolved path, and paths are absolute, so captures pin
`CLAUDE_BIN` and are compared on the same machine only.

### Split into files under 500 lines (measured line ranges of the current file)

| Module (suggested name) | Holds | Current lines |
|---|---|---|
| `e2e-nx/arms.ts` | arm table, groups, tree dirs, mattpocock dir, code-review command | 40-87, 132-133 (about 60 after comments trim) |
| `e2e-nx/args.ts` | `parseArgs`, `argVal` | 92-96, 166-230 |
| `e2e-nx/suite.ts` | `loadSuite(dir)`: suite.json, targets.json, prompts, preambles, track skills, model/effort env | 98-164 |
| `e2e-nx/command.ts` | `resolveClaude`, `composePrompt`, `buildCmd` | 232-343 |
| `e2e-nx/transcript.ts` | `matchesSkillName`, `extractResult` | 345-541 |
| `e2e-nx/synthetic-base.ts` | `git`, `buildSyntheticBase` | 543-636 |
| `e2e-nx/run-one.ts` | `skillFlag`, `runOne` | 638-916 |
| `e2e-nx/report.ts` | `comb`, `passAtK`, `passHatK`, `report`, `countModelFired` | 918-1042 |
| `e2e-nx/run-e2e.ts` | `main`, dry-run print, `isMain` entry | 1044-1203 |

The current file reads `suite.json` at import time from `process.argv` (lines 92-112), so any importer (including
red `selfcheck-routing.ts` today) triggers file reads. The split turns that into `loadSuite(dir)` passed to the
functions that use it; this changes signatures, not output.

### `selfcheck-code-review.mjs` into tests (D-11)

Its first check (prompt composition) and third check (transcript parse) become `command.test.ts` and
`transcript.test.ts` with fixtures (the third check reads a gitignored transcript today and SKIPs when it is absent).
The second check builds branches and worktrees in the nx and kata clones; as a test it runs `buildSyntheticBase`
against a scratch git repo made in `os.tmpdir()`, as the probe above did. No live doc names the script except
`run-e2e.mjs` comments and the grandfather list `[measured]`.

## Q3. Catalog walk

### What each checker walks today `[measured]`

| Checker | Walks | Leaf filter | README rows link regex |
|---------|-------|-------------|------------------------|
| check-catalog | `refactorings-catalog` (recursive `walkMd`) | not README | `/\]\(([a-z0-9][a-z0-9-]*)\.md\)/g` |
| check-gof | `patterns-catalog` | not README | same as catalog |
| check-extra-patterns | `extra-patterns-catalog` | not README | same as catalog |
| check-kerievsky | `pattern-refactorings-catalog` | not README, not `*-walkthrough.md` | accepts leading `./` and any `#anchor` |
| check-functional | `functional-catalog`, plus flat walk of patterns, pattern-refactorings, extra-patterns (`collectOoLeafFiles`) | not README (OO: not walkthrough) | accepts `#[a-z0-9-]+` anchor |
| check-smells | `smells/` (flat), `smells.md` index, heading anchors (`slugsFor`, `anchorsOf`) | not README | -- |
| check-crossrefs | flat leaf files of all five catalogs + `smells/`, plus `smells.md`, SKILL.md, principles.md, red-green-refactor.md, tidying.md, refactoring-without-tests.md; anchors | not README | -- |
| check-principles | `principles.md` only | -- | -- |
| check-backing | explicit `FILES` list | -- | -- |
| check-hygiene, verify-scaffold | their own `walkMd` (same body) | -- | -- |

Identical copies by hash `[measured]`: `report` in 11 files; `isDir` in 9; `walkMd` in 7 (`extract-samples.ts`
differs by types only); `slugFor` in 5; `collectLeaves` in catalog/extra-patterns/gof (one body), with functional,
kerievsky and smells variants; `readmeRowsBySlug` in catalog/extra-patterns/gof, with functional and kerievsky
variants; `slugsFor` and `anchorsOf` identical in crossrefs and smells. No catalog folder has a subfolder today, so the
recursive and flat walks list the same files: refactorings 63 `.md` (1 README), pattern-refactorings 31 (1 README,
3 walkthroughs), patterns 24 (1 README), extra-patterns 6 (1 README), functional 20 (1 README), smells 28 `[measured]`.

### Shared walk API (`.claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.ts`)

- `leafFiles(dir, { skipWalkthrough })`: `.md` files, README skipped, readdir order kept (output order depends on it).
- `readLeaves(dir, repoRoot, opts)`: `{ name, tag, file, base, text, h1Count }` per leaf, using `collectH1Lines`;
  **returns** the H1-count problem instead of calling `report` inside, and each checker reports
  `leaf <base>.md has exactly one level-1 heading` (smells: `smell leaf ...`) right after the call, so the line order
  stays byte-identical.
- `readmeRowsBySlug(readmePath, linkPattern)`: the three regex variants become named exports
  (`plainLink`, `anchoredLink`, `relativeOrAnchoredLink`) so each checker keeps its exact current regex.
- `headingAnchors(text)` (today `slugsFor`) and a cached `anchorsOf(file)`; `githubSlug` and `slugFor` exported.
- `collectH1Lines` and `githubSlug` fold in (D-12 allows either); folding removes two files and two tests.
- Optional, smallest win outside D-12: `report` is one body in 11 files; the red workspace already has
  `tools/lib/report.ts`, but its shape differs, so a refactor-side `report` export is the planner's call.

Removing the duplicated functions takes about 106 lines out of `check-functional` (530 now), bringing it under 500
`[inferred from the measured function lengths]`.

## Q4. `erasableSyntaxOnly`

### Fixtures and verdicts `[measured]` (TypeScript 6.0.3 from the workspace `node_modules`, scratch folder)

Samples tsconfig used: the current `tsconfig.json` plus `"erasableSyntaxOnly": true`, `"jsx": "preserve"` and
`samples/**/*.tsx` in `include`.

| Fixture | Tokenizer (`findParameterProperties`) | `tsc` with the flag | `tsc` without the flag |
|---------|----------------------------------------|---------------------|------------------------|
| `constructor(@Inject(forwardRef(() => Dep)) private readonly dep: Dep) {}` | 0 hits | `(6,15) TS1206` + `(6,15) TS1294` | `(6,15) TS1206` only |
| same, with `experimentalDecorators: true` | -- | `(6,15) TS1294` only | -- |
| `.tsx`: `<p>Don't panic</p>` then `constructor(private size: number) {}` | 0 hits | `(12,15) TS1294` | -- |
| plain class without parameter properties | 0 hits | clean | clean |

The global TypeScript 7.0.2 gives the same TS1294 lines (exit 1 instead of 2). A fixture test must assert on TS1294 at
the parameter line, not on any failure, because the decorator fixture also fails TS1206 without the flag.
`ts.transpileModule` with `erasableSyntaxOnly` reports **nothing** for any fixture: TS1294 comes from the checker, so
only a program compile catches it `[measured]`.

### Current fences under the flag `[measured]`

The workspaces' current samples compile clean with the flag on: refactor 259 modules, red 10 modules, exit 0.

### Coverage gap the planner must close or record `[measured]`

| Scope | `ts` fences | Compiled today by | Read by `check-erasable-ts` |
|-------|------------:|-------------------|----------------------------|
| tddux-refactor five catalogs | 259 | refactor `extract-samples.ts` | yes |
| tddux-red SKILL.md + references | 10 | red `extract-samples.ts` | yes |
| tddux-tpp references (`typescript-and-tco.md` 11, `fibonacci-worked-example.md` 7) | 18 | **nothing** | yes |
| tsx / mts / cts / tilde fences anywhere in `plugins/` | 0 | -- | yes |

The 18 tpp fences are snippets: a full compile gives 36 x TS2304 and 0 x TS1294. Deleting `check-erasable-ts`
without replacement narrows the gate (never allowed: never loosen a gate to get green). Recommended: the refactor
`extract-samples.ts` (or a sibling step in the same check) compiles the tpp fences in a second program with the
flag and fails only on TS1294 diagnostics, reported with the fence's file and line. Alternative: record the loss
with a reason (a planner call that needs Lars, see Open Questions).

### What replaces `check-erasable-ts.ts` in the check chain

Delete `tools/check-erasable-ts.ts`, `tools/check-erasable-ts.test.ts`, the chain entries `node --test
tools/check-erasable-ts.test.ts` and `node tools/check-erasable-ts.ts`, and its `stryker.config.ts` entry. The verdict
moves into `node extract-samples.ts` (already in both chains). `extract-samples` must also extract `tsx` (and `mts`,
`cts` if kept in scope) fences, write `.tsx` files, and the samples `tsconfig.json` must include them and set `jsx`.
Both `tsconfig.json` copies are a whole-file group in `copies.test.ts`, so both change in one commit.

### Compiler resolution (D-15) `[measured]`

`extract-samples.ts:168` (refactor) and `:174` (red) run `spawnSync("tsc", [...], { shell: true })`. Run as `node
extract-samples.ts`, that is the `tsc.cmd` in `~/.local/bin` -> **TypeScript 7.0.2**; under `npm exec`/`npm run` it is
the pinned **6.0.3**. The `shell: true` call also prints Node.js DEP0190. Replace with
`spawnSync(process.execPath, [<workspace>/node_modules/typescript/bin/tsc, ...])` in both copies (the shared tail region
of `copies.test.ts` covers both), or call the TypeScript API from the installed package.

## Q5. Shared `isMain`

### Today `[measured]`

Three copies of the same function: red `tools/lib/is-main.ts`, refactor `tools/is-main.ts` (both 10 lines, a
`copies.test.ts` whole-file group with their tests), and `tools/evals/guards.ts:32-39` (tested in `guards.test.ts:42-44`);
`tools/evals/stubs.ts:233-238` inlines the check (Phase 27 HRN-01). Importers: 8 red files, 2 refactor files, 7
`tools/evals` files, and `.planning/phases/25-.../baseline/capture.ts`.

### Sandbox geometry `[measured]`

A scratch tree with the repository's folder depths and Stryker's (`tempDirName` values: red
`'../../../.stryker-tmp/tddux-red-workspace'`, refactor `'../../../.stryker-tmp/tddux-refactor-workspace'`,
`tools/evals` `'../../.stryker-tmp'`; each Stryker run puts `sandbox-<id>` under it). Every probe imported
`tools/evals/guards.ts` by a path that climbs to the root and descends:

| Probe location | Import | Resolved to |
|---|---|---|
| refactor `tools/`, refactor `e2e-nx/` | `../../../../tools/evals/guards.ts` | `<repo>/tools/evals/guards.ts` |
| refactor root, red root | `../../../tools/evals/guards.ts` | `<repo>/tools/evals/guards.ts` |
| refactor sandbox `tools/`, `e2e-nx/`, root; red sandbox root | same strings | `<repo>/tools/evals/guards.ts` (the real file) |
| `tools/evals`, evals sandbox | `./guards.ts` | its own folder (in the evals sandbox: the instrumented copy) |

All printed `isMain=true`. So a workspace Stryker run reads the real, uninstrumented `guards.ts` and never mutates
it; the Evals mutation **src shard c** (`mutate: 'eval.ts,guards.ts'`) mutates it, and `guards.test.ts` covers it.

### Why not a new repo-level `tools/lib/is-main.ts` `[measured]`

There is no `package.json` at the repository root or in `tools/`. In the scratch tree without a
`"type": "module"` package.json above the shared file, `tsc -p` with the refactor `tsconfig.tools.json` failed on the
shared file (TS1295, TS1287) and on its importers (TS1470); with `tools/evals/package.json` copied in, the same check
passed (exit 0). Node.js 26.13 itself ran the probes either way (syntax detection). A repo-level `tools/lib/` file
would also sit in no Stryker `mutate` scope, against PORT-02.

### Recommendation

Keep `isMain` in `tools/evals/guards.ts` as the one source. Delete both workspace copies, their tests and the two
`copies.test.ts` groups; drop the `is-main` lines from `evals-mutation.yml` (paths at 25-26 and key inputs at 120);
add `tools/evals/guards.ts` to `workspace-mutation.yml` `on.push.paths` so a change to it still runs the workspace
gates `[inferred]`. The two red builder tests (`variants/build-variants.test.ts:38`,
`treatment/build-treatment.test.ts:34`) copy `tools/lib/is-main.ts` into a temp repo at the same depth; they must copy
`tools/evals/guards.ts` (and `tools/evals/package.json` so a type check of the copy would agree) instead.
Phase 27 HRN-01 then needs only `import { isMain } from './guards.ts'` in `stubs.ts`. If the planner reads "one
`isMain` file" literally, the alternative is `tools/evals/is-main.ts` split from `guards.ts`: it lands in shard i
automatically but needs a new test file in the evals check chain, seven importer edits, and a `seen` entry for row i.

## Q6. Mutation 100: CI data

Runs on branch `gsd/tddux-0.1.1` `[measured]` (times UTC as recorded):

- **48436827544** on b56dfbf9 (the layout guard fix): 8 of 9 shards complete at 00:25Z; `red src rest` still in
  progress. Used for every shard except rest.
- **48428319729** on c242498b: completed; used for `red src rest` (code before the review fixes, so rest numbers are
  approximate for HEAD).

Scores computed from the uploaded `src.json` / `test-code.json` reports, killed plus timeout over killed, timeout,
survived and no-coverage; the refactor src figure 86.34 matches the job log the Phase 25 verifier read.

| Shard | Score | Survived | NoCov | Worst files (score, survived+noCov) | Survivors by mutator |
|-------|------:|---------:|------:|-------------------------------------|----------------------|
| red src rest (c242498b) | 73.35 | 469 | 238 | variants/build-variants 62.24 (185); treatment/build-treatment 66.91 (89); check-evals 43.35 (132); selfcheck-routing 74.80 (129); extract-samples 67.88 (53); pipe-table 82.57 (38); provenance-honesty 55.88 (15); package-links 89.42 (22); row-guards 84.17 (22); check-red-references 67.80 (19) | StringLiteral 252, ConditionalExpression 117, BlockStatement 86, NumericLiteral 81, Regex 46, MethodExpression 29 |
| red src evasions | 52.77 | 423 | 4 | attack-entries 20.83 (285); surface-entries 35.12 (109); run 91.24 (17); evasions entry 76.00 (12); shape 96.85 (4) | StringLiteral 253, Regex 145 |
| red src references | 72.69 | 133 | 0 | files 33.96 (105); shipped-tree 91.77 (13); provenance 70.97 (9) | StringLiteral 99, Regex 29 |
| red src routing | 83.04 | 112 | 3 | destinations 70.77 (38); vocabulary 75.00 (35); regions 81.17 (29); case-routing 92.21 (12) | Regex 55, NumericLiteral 18, StringLiteral 17 |
| red src gate | 93.90 | 75 | 7 | citations 93.67 (14); single-axis 92.02 (13); mode-gates 89.29 (12); contradictions 86.49 (10); intro 89.53 (9) | StringLiteral 31, Regex 29, ConditionalExpression 10 |
| red src grading | 87.37 | 62 | 0 | extract 68.75 (45); judge-blinding 93.75 (7); artifact 93.62 (6) | Regex 24, NumericLiteral 10, ConditionalExpression 7, EqualityOperator 7 |
| red test-code all | 99.88 | 1 | 0 | `tools/lib/package-links.test.ts` (1 MuirProteusNodeTestAssertValidator) | -- |
| refactor src all | 86.34 | 100 | 47 | check-evals 49.17 (92); extract-samples 66.04 (54); section-body 93.75 (1) | StringLiteral 39, ConditionalExpression 24, BlockStatement 18, NumericLiteral 17, Regex 13 |
| refactor test-code all | 100.00 | 0 | 0 | -- | -- |

Totals: red src 1,526 survivors plus no-coverage, red test-code 1, refactor src 147 (before the port).

What the numbers say:

- **Data tables dominate evasions**: 394 of 427 are `""` replacements of entry fields (`what`, `claim`, `find`,
  `repl`, `expect`, `open`) in `attack-entries.ts` and `surface-entries.ts`. Static mutants run every test file (the
  workflow comment says so), and no test file runs the evasion suite, so these need either a test that runs the real
  suite once and asserts the per-entry verdict list (the suite takes 9.6 s locally `[measured]`), plus a `--list`
  output test for printed-only fields, or per-entry tests. This is the largest and slowest piece of work.
- **The shared copies count twice**: `check-evals.ts` and `extract-samples.ts` exist in both workspaces with
  near-identical survivors (red 132 + 53, refactor 92 + 54); their tests are per workspace, so the killing tests are
  written twice unless the tests become a shared module.
- **Regex and StringLiteral survivors in parsers** (routing, grading/extract, references/files) need fixture inputs
  that tell each alternative of a pattern apart; equivalent regex mutants (for example a `^` that a preceding split
  already guarantees) qualify for a D-07 disable comment with the reason.

### Work estimate `[inferred]`

At about the red evasions rate, a plan clears 100-200 survivors in one shard. Rough plan count: red rest 3-4,
evasions 2-3, references 1, routing 1, gate 1, grading 1, test-code 0-1 (fold into another), refactor 4-6 after the
port (the port adds roughly 4,100-6,400 mutants: measured densities 1.41 per line for `verify-scaffold.mjs` and 1.51
for `check-erasable-ts.ts`, 0.67-0.88 for comment-heavier files). Each plan ends with a push and a CI read (D-08), and
the matrix runs every row on every push, so pushes should batch.

### Refactor shard boundaries

Today one `src all` row took 13 min (00:08:20-00:21:25) for 1,076 mutants `[measured]`. With 5,000-7,500 mutants after
the port, one row would run well past an hour against the 90-minute job timeout. Suggested rows (the checkers sit flat
in `tools/`, so rows list files; the layout guard's `shardFindings` handles lists):

| Row | Mutates | Source lines today |
|-----|---------|-------------------:|
| `e2e` | `e2e-nx/*.ts,!**/*.test.ts` | 1,208 (+ selfcheck logic moved to tests) |
| `catalog` | `tools/check-catalog.ts,tools/check-gof.ts,tools/check-extra-patterns.ts,tools/check-kerievsky.ts,tools/lib/*.ts,!**/*.test.ts` | about 1,450 |
| `links` | `tools/check-functional.ts,tools/check-smells.ts,tools/check-crossrefs.ts,tools/check-principles.ts,tools/check-backing.ts` | about 1,340 |
| `rest` | `*.ts,tools/check-hygiene.ts,tools/check-no-new-js.ts,tools/verify-scaffold.ts,!**/*.test.ts,!stryker*.ts` | about 1,080 |

Mirror red's guard so a new file lands in exactly one row: a refactor `tools/workspace-layout.test.ts` with the
test-beside, 500-line, planning-id, mutate-scope and one-row-per-source legs, reading the checked-out tree through the
repository path (D-09: `join(import.meta.dirname, '..', '..', '..', '..', '.claude', 'skills',
'tddux-refactor-workspace')`, as red `workspace-layout.test.ts:177` does). Red's `redSrcShards` filters on
`workspace: tddux-red-workspace`; the refactor copy filters on its own name (a shared module or a `copies.test.ts`
group keeps the two in step).

## Q7. Hygiene floor, `node` resolution, `selfcheck-red`

- **Hygiene counts** at HEAD: `files: 199`; `wide 199 / verbatim 196`; ASCII `199 files clean`; no-verbatim `196 files
  clean` `[measured]`. The checker has no numeric floor: its `[cls] hygiene scope floor` is path-keyed, and the detail
  prints the stale history `(197 / 190 before the D-21 widen)` (`check-hygiene.mjs` line 240). D-16 sets the floor to
  the plan-time count (199 wide, 196 verbatim if nothing under `plugins/` changes before then) and drops the history.
  The owed comment at lines 213-214 quotes the old `check-evals` failure message (`found N dirs but scanned 0 authored
  files ... a SKIP is not a pass`); the current message is `found no e2e-* suite dir; the hygiene sweep has nothing to
  cover (a SKIP is not a pass)` (`check-evals.ts:239`) `[measured]`.
- **Scripts that start a Node.js program without `process.execPath`** `[measured]` (`rg` over both workspaces,
  `tools/`, and the Phase 25 baseline): only the two `extract-samples.ts` `tsc` spawns (Q4). Every `node` child
  elsewhere already uses `process.execPath`; `git`, `tar`, `taskkill`, `bash` and `claude` spawns are not Node.js.
  `run-e2e.mjs` resolves `claude` from `CLAUDE_BIN` or PATH by design.
- **`selfcheck-red` names** outside `.planning` `[measured]`, 26 lines in 12 files:
  `.gitignore:78`; refactor `e2e-nx/run-e2e.mjs:78,148`; red `e2e-red-gilded-rose/EVAL-RESULTS.md:11,692`,
  `RUN-GATE.md:46,53,315,527,586`, `targets.json:20,24,48`; `e2e-red-radix-ng/suite.json:13`, `targets.json:17,30,60,80,93,123,134,151`;
  `e2e-red-srvx/suite.json:13`, `targets.json:28,57,81,122,145,188`; `e2e-rgr-routing/RUN-GATE.md:328,461`,
  `suite.json:3`; `fixtures/transcripts/README.md:1`. Most are `*_note` fields in suite and targets JSON and dated
  records; see Open Questions for whether a suite's recorded inputs may change.

## Q8. README and `.gitignore`

- Root `README.md` lines 32-39 `[measured]`: a `## Installation` heading, the sentence "In Claude Code, add the
  marketplace and install the plugin:", and a bare fenced block holding exactly two lines,
  `/plugin marketplace add tddux/tddux` and `/plugin install tddux@tddux`. `plugins/tddux/README.md` is 8 lines and
  only links to the repository README `[measured]`.
- Readers of the plugin README `[measured]`: `tools/evals/shipped-contract.test.ts` (lines 49, 61), `identity.test.ts:173`,
  red `package-links.test.ts:15`, `check-hygiene` scope. The install-line comparison test fits in
  `shipped-contract.test.ts`, which already reads both READMEs through `evalRepo(process.env)` (sandbox-safe); the
  `coach` test at line 61 forbids the word `coach` without `tddux-coach` in the plugin README, so new prose must keep it.
- `.gitignore` comments to change `[measured]`:

  | Line | Content to remove |
  |------|-------------------|
  | 44 | `FWL-04`, `extract-samples.mjs` (now `.ts`) |
  | 55 | `Phase 20, Pitfall 8` |
  | 63 | `Phase 21` |
  | 71 | `tabulate-mechanical-red.mjs` (not tracked) |
  | 77-78 | `Phase 22`, `D-22`, `selfcheck-red.mjs` (retired) |
  | 88-89 | `D-25`, `check-evals.mjs` (now `.ts`; `check-evals.ts:218` still skips `mechanical-routing.json`) |
  | 91 | `EVL-01` |
  | 98-99 | `D-09` (the file pattern `heldout-d09-*` is a real name and stays) |
  | 102 | `quick 260714-nxp` |
  | 107 | `Phase 22.1` |
  | 124 | `DST-04` |

  A test (for example in `tools/evals`) that reads `.gitignore` comment lines and fails on a planning-id pattern or on
  a `*.mjs|*.ts` name that `git ls-files` does not list makes SRC-03 checkable and keeps it true `[inferred]`.

## Common Pitfalls

### Pitfall 1: A mutant turns a dry-run test into a paid run
**What goes wrong:** a run-e2e test passes `--dry-run`; Stryker flips `if (args.dryRun)`; `main` reaches `runOne`
and spawns `claude -p` with the real prompt. In CI no `claude` exists, but a local Stryker run on Lars's machine
would resolve `claude.exe` and spend.
**How to avoid:** every run-e2e test sets `CLAUDE_BIN` to a path that does not exist (spawn fails with ENOENT, no
session) and a scratch `--suite` whose `repo` is a scratch git repo; never pass `--mode apply` with a real checkout.
**Warning signs:** a test that leaves `CLAUDE_BIN` unset or points `--suite` at a tracked suite.

### Pitfall 2: Real-tree tests read Stryker's instrumented copy
Phase 25's layout guard counted lines of an instrumented file. Any new size, comment or capture test resolves source
through the repository path (D-09).

### Pitfall 3: Deleting the tokenizer silently drops the tpp fences
See Q4; the replacement must cover the 18 fences or the loss must be a recorded decision.

### Pitfall 4: `tsc` from PATH
`node extract-samples.ts` uses TypeScript 7.0.2 on this machine; captures and checks must not depend on PATH order.

### Pitfall 5: Non-deterministic dry-run output
`code_review` prints a `commit-tree` SHA that depends on the clock; pin git dates and identity in the capture env.

### Pitfall 6: Copy groups move together
`tsconfig.json`, `tsconfig.tools.json` (adding `e2e-nx/*.ts` to `include`), the `extract-samples.ts` tail, and the
`check-evals.ts` regions are compared across workspaces by `copies.test.ts`; a one-sided edit fails the Evals check.

### Pitfall 7: Temp-copy tests break when an import moves
The red builder tests copy their imports into a temp repo; moving `isMain` changes what they must copy.

### Pitfall 8: Folder-pattern `mutate` drops a still-`.mjs` file
Switching `stryker.config.ts` to `tools/*.ts` before `verify-scaffold.mjs` is ported removes it from scope; do both in
one commit.

### Pitfall 9: Stale counts in validation
Phase 25 learned that plan-time counts go stale after review fixes; checks assert exit codes and `0 ... differ` style
lines, not totals, except the hygiene floor, which D-16 wants as a number.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Erasable-syntax detection | A tokenizer over fences | `tsc` with `erasableSyntaxOnly` (program compile, TS1294) | The tokenizer missed both fixtures; `transpileModule` reports nothing |
| Finding the TypeScript binary | PATH lookup with `shell: true` | `process.execPath` + the workspace's `typescript/bin/tsc` | PATH gave 7.0.2 |
| Arm validation | A second allow-list | `Object.hasOwn` on the arm table | One definition (PORT-03) |
| Mutation scope checks | Hand reading of workflow rows | Red `workspace-layout.test.ts` functions (`shardFindings`, `mutateScopeFindings`) | Already tested with fixtures |
| Before/after proof | Ad hoc diffing | Phase 25 `baseline/capture.ts` pattern | Measured `7 same, 0 differ` last phase |

## Code Examples

Compiler-judged erasable check over snippet fences (shape only; run with the workspace TypeScript):

```ts
// Source: measured behaviour of TypeScript 6.0.3 in this session (TS1294 is a checker diagnostic).
import ts from 'typescript';

export function erasableViolations(files: readonly string[]): readonly ts.Diagnostic[] {
  const program = ts.createProgram(files, { erasableSyntaxOnly: true, noEmit: true, jsx: ts.JsxEmit.Preserve, strict: true });

  return ts.getPreEmitDiagnostics(program).filter((d) => d.code === 1294);
}
```

Root-climbing import that resolves in the checkout and in every sandbox (measured in Q5):

```ts
import { isMain } from '../../../../tools/evals/guards.ts'; // from a workspace's tools/ or e2e-nx/ folder
```

## State of the Art

| Old Approach | Current Approach | Impact |
|--------------|------------------|--------|
| Hand tokenizer for parameter properties | `erasableSyntaxOnly` (TS 5.8+, here 6.0.3) | Catches decorators with nested parens and JSX text |
| `spawnSync('tsc', ..., { shell: true })` | `process.execPath` + package bin; Node.js DEP0190 warns on shell args | Same compiler everywhere |
| Arm names in four places | One typed table + `satisfies` + exhaustive switch | Unknown arm caught at parse and at compile |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Rough survivor-per-plan rate and plan count | Q6 | Too few or too many mutation plans |
| A2 | 4,100-6,400 new mutants after the port | Q6 | Shard sizes off; a row may time out |
| A3 | Removing the duplicated functions brings `check-functional` under 500 | Q3 | It needs its own split |
| A4 | Node.js 22/24 in CI run a `.ts` outside a `"type": "module"` package by syntax detection, as 26.13 did | Q5 | Only matters if a shared file moves outside `tools/evals` |
| A5 | Adding `tools/evals/guards.ts` to workspace-mutation paths is wanted | Q5 | Missed reruns after a guards.ts change |

## Open Questions (RESOLVED)

1. **The 18 tpp fences.** Known: only `check-erasable-ts` reads them; they fail a full compile but have no TS1294.
   Recommendation: a TS1294-only compile of them in the refactor `extract-samples` step. If Lars prefers to drop
   them, record it as his decision.
   RESOLVED by D-18: the 18 fences keep a check, a compile with `erasableSyntaxOnly` that fails only on TS1294.
2. **`selfcheck-red` and `run-e2e.mjs` names in suite/targets JSON notes and dated records.** D-16 says remove
   `selfcheck-red` names wherever they remain, but `suite.json`/`targets.json` note fields are suite inputs and some
   files are dated result records. Recommendation: rewrite notes and live docs (RUN-GATE commands, READMEs) in the
   port commits; check first whether any hash or run-set records suite JSON bytes (the eval harness records inputs for
   measured runs); keep dated `*-RESULTS.md` records as history only if Lars agrees.
   RESOLVED by D-19: live notes and docs change with the rename; dated result records and run artifacts stay as
   written.
3. **Exit 2 for every argument error or only an unknown arm.** Recommendation: every parse error exits 2 with one line
   on stderr (usage error), added after the byte-identical port.
   RESOLVED by D-20: every argument error, an unknown arm included, exits 2 with the usage line, and the change is
   tested.
4. **Grandfather list at zero.** Recommendation: keep `grandfathered-js.txt` with its comment line (D-04 wording);
   deleting the file and the stale leg is a later simplification.
   RESOLVED by D-21: `check-no-new-js.ts` stays with an empty grandfather list, so a new `.js` or `.mjs` file still
   fails.
5. **`isMain` home.** D-14 says "a repository-level path"; the measurement favours the existing
   `tools/evals/guards.ts`. If Lars wants a dedicated file, use `tools/evals/is-main.ts`, never a folder without a
   `"type": "module"` package.json.
   RESOLVED by D-22: the one `isMain` lives in its own `tools/evals/is-main.ts` with a test, imported by relative
   path from both workspaces and the rest of `tools/evals`.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | everything | yes | 26.13.0 (CI 24) | -- |
| TypeScript (workspace) | type check, samples | yes | 6.0.3 | -- |
| Global `tsc` | nothing (avoid) | yes | 7.0.2 | -- |
| gh CLI | reading CI | yes | authenticated (run data fetched) | -- |
| git | captures, synthetic base tests | yes | -- | -- |
| nx and GildedRose clones | `selfcheck-code-review` second check today | `D:/projects/github/nrwl/nx` present | -- | scratch git repo in tests |
| Stryker | mutation | CI only by rule | 10.1.1 | -- |

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | `node:test` (Node.js built-in), Stryker 10.1.1 with `@muirjs/siryn-node-test` |
| Config file | `package.json` `scripts.check` (the test list Stryker reads), `stryker.config.ts`, `stryker.test-code.config.ts` |
| Quick run command | `node --test <file>.test.ts` from the workspace |
| Full suite command | `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` (7 s today) and the red one |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PORT-01 | no `.mjs` in either workspace | guard | `node tools/check-no-new-js.ts` + `git ls-files ... \| rg '\.mjs$'` exit 1 | yes (guard) |
| PORT-01 | test beside every source | guard | refactor `node --test tools/workspace-layout.test.ts` | no, Wave 0 |
| PORT-01 | output unchanged by the port | capture | `node .planning/phases/26-refactor-workspace-port/baseline/capture.ts --check <dir>` | no, Wave 0 |
| PORT-02 | score 100 per shard | CI | Workspace mutation run, every row `Final mutation score 100.00` | workflow exists |
| PORT-03 | unknown arm exits 2, no spawn | unit | `node --test e2e-nx/args.test.ts` | no |
| PORT-03 | every arm's dry-run unchanged | capture | capture `--check` | no |
| PORT-05 | eight checkers import the walk | unit + capture | `node --test tools/lib/catalog-walk.test.ts`; capture `--check` | no |
| PORT-07 | fixtures judged TS1294 | unit | `node --test extract-samples.test.ts` | file exists, cases new |
| PORT-09 | one `isMain`, `process.execPath`, floor | unit + search | `node --test` copies/guards tests; `rg 'spawnSync\("tsc"'` exit 1 | partly |
| SRC-03 | README lines equal, `.gitignore` clean | unit | `node --test tools/evals/shipped-contract.test.ts` | file exists, cases new |

### Sampling Rate
- Per task commit: the touched workspace's `npm.cmd --prefix <ws> run check` and capture `--check`.
- Per wave merge: both workspace checks (serially, D-05), `node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts tools/evals/shipped-contract.test.ts`.
- Phase gate: Workspace mutation and Evals mutation CI green at 100 on the final push.

### Wave 0 Gaps
- [ ] `.planning/phases/26-refactor-workspace-port/baseline/capture.ts` (+ test) and committed `before/` captures
- [ ] refactor `tools/workspace-layout.test.ts`
- [ ] scratch-suite fixture builder for run-e2e tests (temp git repo, pinned git env, `CLAUDE_BIN` to a missing path)

## Security Domain

`security_enforcement` is absent from `.planning/config.json`, so it is treated as enabled.

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | -- |
| V3 Session Management | no | -- |
| V4 Access Control | no | -- |
| V5 Input Validation | yes | parse `suite.json`, `targets.json` and Stryker JSON with runtime checks (lars-type-safety); arm names only from the table |
| V6 Cryptography | no | -- |
| V12 Files and resources | yes | `extract-samples` deletes only its own `samples/`; apply mode keeps its protected-branch and ahead-of-base refusals |

| Pattern | STRIDE | Mitigation |
|---------|--------|------------|
| PATH-planted `tsc` runs with the check's rights | Tampering | `process.execPath` + package bin, no `shell: true` |
| Paid session from a test or mutant | Elevation of cost | `CLAUDE_BIN` to a missing path in tests; dry-run spawn spy test |
| `git reset --hard` on a real branch | Tampering | keep the protected-branch and `APPLY_BASE..HEAD` refusals byte-identical; test them on a scratch repo |
| Maintainer work address in committed text or identity | Information disclosure | allowlist inversion (only the approved gmail), hygiene and check-evals sweeps |

## Sources

### Primary (HIGH confidence)
- Repository files read this session: `26-CONTEXT.md`, ROADMAP Phase 26, REQUIREMENTS PORT/SRC rows, Phase 25
  CONTEXT/LEARNINGS/REVIEW-FIX/VERIFICATION, `run-e2e.mjs`, `selfcheck-code-review.mjs`, `extract-samples.ts`
  (both), `check-erasable-ts.ts`, `check-no-new-js.ts`, `check-hygiene.mjs`, catalog checkers, stryker configs,
  tsconfigs, `copies.test.ts`, `shipped-contract.test.ts`, `guards.ts`, `stubs.ts`, both workflows, `.gitignore`,
  both READMEs.
- Commands run this session: refactor `npm run check`; tokenizer and `tsc` on fixtures; dry-run spawn spy over all
  arm tokens; sandbox-geometry import probes and `tsc -p` with and without `"type": "module"`; CI job listings and
  JSON report artifacts for runs 48436827544 and 48428319729.

### Secondary / Tertiary
- None used.

## Metadata

**Confidence breakdown:**
- Inventory, arms, walk, erasable verdicts, isMain geometry: HIGH (measured).
- Mutation numbers: HIGH for the runs named; rest shard is from c242498b, not HEAD.
- Work and shard estimates: LOW (inferred, see Assumptions Log).

**Research date:** 2026-12-10
**Valid until:** the next push to `gsd/tddux-0.1.1` that touches a workspace (counts and CI data move)

Scratch evidence (not committed): `C:\Users\LARSGY~1\AppData\Local\Temp\claude\2ab0ddc7f3bc9bac\eb5dc786-46cb-4f54-ba2f-01195618b0f1\scratchpad\research-26\`
(`erasable\`, `dry\`, `geo\`, `mut\` with `summarize.ts` and `detail.txt`).
