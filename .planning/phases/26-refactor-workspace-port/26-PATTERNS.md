# Phase 26: Refactor workspace port - Pattern Map

**Mapped:** 2026-12-10
**Files analyzed:** about 45 new, renamed or changed files (15 `.mjs` ports plus tests, split e2e modules, shared libs, configs, docs)
**Analogs found:** all files have an in-repo analog; none rely on RESEARCH.md sketches alone

Paths below are relative to the repository root. `R` = `.claude/skills/tddux-red-workspace`, `F` =
`.claude/skills/tddux-refactor-workspace`. All analogs are git-tracked source (no install mirrors).

Note on D-22 vs RESEARCH Q5: RESEARCH recommends keeping `isMain` in `tools/evals/guards.ts`; CONTEXT D-22 (added
after research, binding) puts it in its own `tools/evals/is-main.ts` with a test. The patterns below follow D-22.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `.planning/phases/26-refactor-workspace-port/baseline/capture.ts` (+ `capture.test.ts`, `before/`, `ported/`) | utility (planning) | batch / file-I/O | `.planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts` | exact |
| `tools/evals/is-main.ts` + `is-main.test.ts` | utility | transform | `F/tools/is-main.ts` (same body), `tools/evals/guards.ts:32-39` | exact |
| delete `F/tools/is-main*.ts`, `R/tools/lib/is-main*.ts`; repoint importers | config/refactor | -- | `tools/evals/copies.test.ts:76-85` groups to drop | exact |
| `F/tools/check-{catalog,gof,smells,kerievsky,functional,extra-patterns,crossrefs,principles,backing,hygiene}.ts` (git mv from `.mjs`) + `.test.ts` each | checker CLI | file-I/O, batch | `R/tools/check-red-references.ts` + `.test.ts` | exact |
| `F/tools/verify-scaffold.ts` (from `.mjs`) | checker CLI | file-I/O | same file's existing `F/tools/verify-scaffold.test.ts` (temp-copy runner) | exact |
| `F/tools/lib/catalog-walk.ts` + test (folds `heading-scan.mjs`, `github-slug.mjs`) | library | transform | `R/tools/lib/report.ts`, `R/tools/lib/section-body.ts`, existing `F/tools/lib/heading-scan.mjs` | role-match |
| optional `F/tools/lib/report.ts` | library | transform | `R/tools/lib/report.ts` | exact |
| `F/e2e-nx/{arms,args,suite,command,transcript,synthetic-base,run-one,report,run-e2e}.ts` + tests | CLI split modules | request-response (spawns sessions) | `R/tools/routing-gate/*` split + `R/tools/check-rgr-routing.ts` entry | role-match |
| `F/e2e-nx/command.test.ts`, `transcript.test.ts` (replace `selfcheck-code-review.mjs`) | test | transform | `R/tools/grading/*.test.ts`; Phase 25 D-13 selfcheck-to-test | role-match |
| `F/e2e-nx/run-e2e.test.ts` (arm table, exit 2, dry-run, CLAUDE_BIN stub) | test | request-response | `R/tools/check-red-references.test.ts` (spawn entry, import-is-not-run) | role-match |
| `R/selfcheck-routing.ts` (follow rename, static import of `arms.ts`) | checker CLI | request-response | itself, lines 529-555 | exact |
| `F/extract-samples.ts`, `R/extract-samples.ts` (compiler via `process.execPath`, tsx fences, tpp fences) | checker CLI | batch | itself line 168; `capture.ts` `childEnv`/`spawnSync(process.execPath)` | exact |
| `F/tsconfig.json`, `R/tsconfig.json` (`erasableSyntaxOnly`, `jsx`) | config | -- | `F/tsconfig.tools.json` (already sets `erasableSyntaxOnly`) | exact |
| `F/tsconfig.tools.json` (+ `e2e-nx/*.ts`) | config | -- | itself, `include` | exact |
| delete `F/tools/check-erasable-ts.ts` + test | -- | -- | -- | n/a |
| `F/tools/workspace-layout.test.ts` | test (guard) | file-I/O | `R/tools/workspace-layout.test.ts` | exact |
| `F/stryker.config.ts` (folder patterns) | config | -- | `R/stryker.config.ts` | exact |
| `.github/workflows/workspace-mutation.yml` (refactor src shards; `tools/evals/is-main.ts` in paths) | config (CI) | batch | same file lines 33-56 (red rows) | exact |
| `.github/workflows/evals-mutation.yml` (drop is-main lines 25-26, 120) | config (CI) | batch | same file line 79 catch-all row | exact |
| `F/tools/grandfathered-js.txt`, `F/tools/check-no-new-js.ts` (empty list) | config | -- | `F/tools/check-no-new-js.test.ts` | exact |
| `F/package.json` `check` chain | config | -- | `F/package.json:11` | exact |
| `tools/evals/copies.test.ts`, `tools/evals/guard-controls.test.ts` | test | file-I/O | themselves | exact |
| `plugins/tddux/README.md` install lines + test comparing to root README | doc + test | file-I/O | `README.md:37-38,58-59`; `tools/evals/shipped-text.test.ts` style | role-match |
| `.gitignore` comments (lines 44, 71, 78, 88) | config | -- | -- | n/a |
| Stryker disable comments (D-07) | convention | -- | `tools/evals/check-skills.ts:231`, `check-cases.ts:302` | exact |

## Pattern Assignments

### `.planning/phases/26-refactor-workspace-port/baseline/capture.ts` (utility, batch)

**Analog:** `.planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts` (159 lines). Copy whole,
change `workspace`, the two run sets and the `isMain` import.

Import and root (lines 5-13) -- after D-22 the import becomes `../../../../tools/evals/is-main.ts`:
```ts
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { delimiter, join, resolve } from 'node:path';

import { isMain } from '../../../../.claude/skills/tddux-refactor-workspace/tools/is-main.ts';

// baseline -> phase -> phases -> .planning -> repo root
const repoRoot = resolve(import.meta.dirname, '..', '..', '..', '..');
const workspace = join(repoRoot, '.claude', 'skills', 'tddux-red-workspace');
```

Run table (lines 15-31): `{ id, base, args } as const satisfies readonly Run[]`; `resolveScript` (58-60) already
tries `.ts` then `.mjs`, so one capture survives each `git mv`. For this workspace list the 11 chain checkers, plus
`extract-samples`, `check-evals`, and `e2e-nx/run-e2e` `--dry-run --arm <each token>` (D-10, D-23: set `CLAUDE_BIN`
stub and pinned git env in `childEnv`).

PATH/env (lines 62-68) and spawn (70-81): `spawnSync(process.execPath, argv, { cwd: workspace, encoding: 'utf8', env:
childEnv() })`, CRLF normalised, `exit: <code>` appended. `firstDifference` (41-56) and `--write`/`--check` main with
usage exit 2 (144-158) copy unchanged. Phase 25 also has `capture.test.ts` beside it -- copy its shape.

---

### `tools/evals/is-main.ts` + `is-main.test.ts` (utility)

**Analog:** `F/tools/is-main.ts` (whole file, 10 lines) and its test `F/tools/is-main.test.ts`:
```ts
// Below Node.js 22.18.0 import.meta.main is undefined, which would skip a command line's check and exit 0.
export function isMain(main: unknown, file: string): boolean {
  if (typeof main !== 'boolean') {
    throw new Error(`${file} needs Node.js >= 22.18.0 (import.meta.main)`);
  }

  return main;
}
```
Remove the duplicate from `tools/evals/guards.ts:32-39` and repoint `tools/evals` importers to `./is-main.ts`
(move its `guards.test.ts:42-44` cases into the new test). Workspace importers use
`../../../../tools/evals/is-main.ts` (from `tools/`, `e2e-nx/`) or `../../../tools/evals/is-main.ts` (workspace root)
-- RESEARCH Q5 table, measured to resolve in both Stryker sandboxes. Same commit: drop `copies.test.ts:76-85` groups,
`evals-mutation.yml:25-26,120`, both `stryker.config.ts` entries, both check chains, the red builder tests'
copy lists (`R/variants/build-variants.test.ts:38`, `R/treatment/build-treatment.test.ts:34`) and the Phase 25
`capture.ts:9` import. The new file is not excluded in the catch-all row `evals-mutation.yml:79`, so it lands there.

---

### Ported catalog checkers `F/tools/check-*.ts` (checker CLI, file-I/O)

**Analog:** `R/tools/check-red-references.ts` (entry) + `R/tools/check-red-references.test.ts`.

Header and imports (entry lines 1-17): purpose comment, "Repository-only; nothing here ships", usage line; then
`isMain` and `report` imports; no planning ids in comments (layout guard regex). Source being ported starts like
`F/tools/check-principles.mjs:1-14`; drop `#!/usr/bin/env node`, `fileURLToPath` (use `import.meta.dirname`), the
`FWL-03`/`Phase 2/3`/`D-05` comment ids, and UPPER_SNAKE names (`PRINCIPLES`, `TOPICS` -> lowerCamelCase).

Test pattern (`R/tools/check-red-references.test.ts:9-38`):
```ts
const workspaceRoot = path.resolve(import.meta.dirname, "..");
const entry = path.join(import.meta.dirname, "check-red-references.ts");

test("the entry exits 0 and ends with the GREEN summary line", () => {
  const { status, stdout } = spawnSync(process.execPath, [entry], { encoding: "utf8", env: { ...process.env } });
  assert.deepEqual([status, stdout.trimEnd().split(/\r?\n/).at(-1)?.startsWith("SUMMARY: RED-REFS GREEN")], [0, true]);
});

// An import is not a run: importing the entry prints nothing.
test("importing check-red-references.ts runs no check", () => {
  const { status, stdout } = spawnSync(process.execPath,
    ["--input-type=module", "--eval", `await import(${JSON.stringify(pathToFileURL(entry).href)});`],
    { encoding: "utf8", env: { ...process.env } });
  assert.deepEqual([status, stdout], [0, ""]);
});
```
Red-path tests on a temp copy: `F/tools/verify-scaffold.test.ts:8-26` (`runOnCopy` stages the script at the same
depth in `mkdtempSync` and copies the skill, then edits one file):
```ts
const repo = join(import.meta.dirname, '..', '..', '..', '..');
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-verify-scaffold-'));
after(() => rmSync(root, { recursive: true, force: true }));
// verify-scaffold.mjs reads the skill four folders above itself, so a copy at the same depth checks a copied skill.
function runOnCopy(change: (text: string) => string): { status: number | null; stdout: string } { ... }
```
Note: with `isMain` at `tools/evals/is-main.ts`, `runOnCopy` must also copy `tools/evals/is-main.ts` (and a
`tools/evals/package.json` for `"type": "module"`) into the temp repo, as the red builder tests do.

If a checker exceeds 500 lines (`check-functional` 530), split like `R/tools/red-references/*.ts` (rule-family modules
returning `ReportLine[]`, entry prints) -- see `R/tools/check-red-references.ts` imports lines 9-17.

---

### `F/tools/lib/catalog-walk.ts` (library, transform) -- D-12

**Analogs:** `F/tools/lib/heading-scan.mjs` (`collectH1Lines`, fence tracking, fold in), `F/tools/lib/github-slug.mjs`
(fold in), shape of a pure IO-light lib from `R/tools/lib/report.ts` (no exit, returns values). API per RESEARCH Q3:
`leafFiles`, `readLeaves` (returns the H1-count problem, caller reports to keep line order), `readmeRowsBySlug` with
named regex exports, `headingAnchors`, `anchorsOf`, `githubSlug`. Directory walk shape: `R/tools/check-red-references.ts`
`collectFiles` (lines 28-39) -- `readdirSync(dir, { withFileTypes: true }).flatMap(...)`, readdir order kept.

### optional `F/tools/lib/report.ts`

**Analog:** `R/tools/lib/report.ts` (46 lines): `row(ok, label, detail)`, `text(line)`, `formatLine` printing
`  [PASS] <label> -- <detail>`, `failureCount`, `rowLabels`. Only adopt if each checker's printed bytes stay identical
(D-06); RESEARCH notes the current refactor `report` shape differs.

---

### `F/e2e-nx/*.ts` split of `run-e2e.mjs` (D-10, D-20, D-23)

**Analog for split layout:** `R/tools/check-rgr-routing.ts` entry + `R/tools/routing-gate/*.ts` (each module with
its `.test.ts`, under 500 lines, guarded by `splitCheckers` in the layout test). Module list and line ranges:
RESEARCH Q2 "Split into files under 500 lines". Arm table sketch: RESEARCH Q2 (`as const satisfies Record<string,
ArmSpec>`; `pluginDir: null` for `no_skill`; exhaustive `never` switch on `prompt`).

Entry/usage/exit-2 pattern: Phase 25 `capture.ts:144-158`:
```ts
if (isMain(import.meta.main, import.meta.filename)) {
  ...
  } else {
    console.log('usage: ...');
    process.exitCode = 2;
  }
}
```
`loadSuite(dir)` replaces import-time reads (current lines 92-112), so the "import is not a run" test from
`check-red-references.test.ts:30-38` applies to `run-e2e.ts` and `arms.ts`.

Tests that spawn the runner: copy `run()` from `tools/evals/guard-controls.test.ts:27-31`
(`spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' })`) and add `env: { ...process.env, CLAUDE_BIN:
<stub that writes a marker / exits 99> }` plus pinned `GIT_AUTHOR_DATE`, `GIT_COMMITTER_DATE`, name/email (use only
larsbrinknielsen@gmail.com or a non-address placeholder) for `code_review`. Strip inherited `GIT_DIR` etc. as
`F/tools/check-no-new-js.test.ts:11-15` does.

### `R/selfcheck-routing.ts` (follow rename)

**Analog:** itself. Line 42 path, `dryRun` (529-537) stays; replace the `unknown` dynamic loader `driverDirs`
(539-555) with a static `import { variantBDir, variantCDir } from '../tddux-refactor-workspace/e2e-nx/arms.ts'`.

---

### `extract-samples.ts` (both) -- D-13, D-15, D-18

**Analog:** current `F/extract-samples.ts:168-172`:
```ts
const result = spawnSync("tsc", ["--strict", "--noEmit", "-p", "tsconfig.json"], { cwd: here, stdio: "inherit", shell: true });
```
Replace with `spawnSync(process.execPath, [join(here, 'node_modules', 'typescript', 'bin', 'tsc'), ...], { cwd: here })`
(the `process.execPath` form of `capture.ts:71`; no `shell`). Second program for the 18 tpp fences: pass only on
error codes other than TS1294 absent (D-18). Both copies change in one commit (`copies.test.ts` group).
Printed `FWL-04` labels are output and stay (D-06); comment ids go.

### `F/tsconfig.json`, `R/tsconfig.json`

Add `"erasableSyntaxOnly": true` (as `F/tsconfig.tools.json` already does), `"jsx": "preserve"`, include
`samples/**/*.tsx`. Whole-file copy group in `copies.test.ts` -- both in one commit.

---

### `F/tools/workspace-layout.test.ts` (guard)

**Analog:** `R/tools/workspace-layout.test.ts` (380 lines). Copy whole; change:
- `splitCheckers` (lines 8-18) to the refactor split modules (`e2e-nx`, `tools/lib`, any `tools/<checker>/` folder).
- `isSource` (34-39): placed = root, `tools/`, `e2e-nx/` (not `variants|treatment`).
- `redSrcShards` (120-130): filter `workspace: tddux-refactor-workspace` (rename to `refactorSrcShards`).
- `sourceRoot` (172-173) -> `'tddux-refactor-workspace'`; keep the "walk reads the checked-out workspace" test
  (175-177) -- D-09, b56dfbf9 lesson.
- Expected shard names in the deepEqual (204-208) to the new refactor rows.
Keep `planningId` regex (26), `lineLimit = 500`, `mutateScopeFindings` (91-104), `shardFindings`/`inShard`
(132-153) and the `skippedFolders` walk (157-169) unchanged.

### `F/stryker.config.ts`

**Analog:** `R/stryker.config.ts`:
```ts
mutate: ['*.ts', 'tools/*.ts', 'tools/lib/*.ts', ..., '!**/*.test.ts', '!stryker*.ts'],
```
Refactor list: `'*.ts', 'tools/*.ts', 'tools/lib/*.ts', 'e2e-nx/*.ts', '!**/*.test.ts', '!stryker*.ts'` (RESEARCH
step 2), switched in the same commit that ports `verify-scaffold.mjs`.

### `.github/workflows/workspace-mutation.yml`

**Analog:** red rows lines 33-56:
```yaml
          - workspace: tddux-red-workspace
            config: src
            shard: references
            mutate: 'tools/red-references/*.ts,!**/*.test.ts'
```
Replace the refactor `{ ..., config: src, shard: all, mutate: '' }` (line 58) with block rows whose patterns cover
each source exactly once (the layout guard fails a row with empty `mutate`). Keep `thresholds.break: 100` (D-07).
Add `tools/evals/is-main.ts` to `on.push.paths`.

### `.github/workflows/evals-mutation.yml`

Drop lines 25-26 and the is-main paths in line 120; `tools/evals/is-main.ts` falls in the catch-all at line 79
(not in its `!` list). Shard c (line 71, `eval.ts,guards.ts`) unchanged.

### `F/tools/grandfathered-js.txt` / `check-no-new-js.ts` (D-21)

Remove each entry in the commit that ports the file; end with comment line only.
`F/tools/check-no-new-js.test.ts:19-24` already proves a new `.mjs` fails with an empty list -- keep it.

### `F/package.json` `check` (line 11)

Each `node tools/check-x.mjs` -> `node tools/check-x.ts`, add each new `.test.ts` to the `node --test` list, drop
`check-erasable-ts` and `is-main` entries. Order of checker runs stays (captures compare the chain).

### `tools/evals/guard-controls.test.ts`, `tools/evals/copies.test.ts`

Update paths in the same commit as each rename (D-04). `guard-controls.test.ts:41-50` `evasionRun` is the temp-copy
pattern to reuse if a refactor guard control is added.

### `plugins/tddux/README.md` + comparison test (D-17)

Source lines: `README.md:37-38`
```
/plugin marketplace add tddux/tddux
/plugin install tddux@tddux
```
Test: read both files via repo path (`join(import.meta.dirname, '..', '..')` as in `guard-controls.test.ts:8`), extract
`/plugin ...` lines, assert the plugin README holds the root's pair. Place in `tools/evals/` beside
`shipped-text.test.ts`.

### `.gitignore`

Lines 44 (`FWL-04`, `extract-samples.mjs`), 71 (`tabulate-mechanical-red.mjs`), 78 (`D-22`, `selfcheck-red.mjs`),
88 (`D-25`, `check-evals.mjs`): rewrite without retired names or ids; rules unchanged.

## Shared Patterns

### Entry guard
**Source:** `tools/evals/is-main.ts` (new). Every CLI ends `if (isMain(import.meta.main, import.meta.filename)) { ... }`
and sets `process.exitCode` rather than `process.exit` where output must flush (capture.ts 144-158).

### Spawning Node
**Source:** `capture.ts:71`, `guard-controls.test.ts:28`. Always `spawnSync(process.execPath, [...])` (D-15); never
`shell: true` or bare `node`/`tsc`.

### Real-tree reads under Stryker
**Source:** `R/tools/workspace-layout.test.ts:170-177`. Resolve source text through the repository path, not
`import.meta.dirname` of the sandbox copy (D-09).

### Equivalent-mutant disables (D-07)
**Source:** `tools/evals/check-skills.ts:231`, `check-cases.ts:302`:
```ts
// Stryker disable next-line MethodExpression: <why no test can see the difference>
```
List each in the plan SUMMARY.

### Comment hygiene
No planning ids in comments (regex `R/tools/workspace-layout.test.ts:26`); printed labels stay.

## No Analog Found

None outright. The arm table (`e2e-nx/arms.ts`) has no existing single-table analog; use the RESEARCH Q2 sketch.

## Metadata

**Analog search scope:** `R/`, `F/`, `tools/evals/`, `.github/workflows/`, `.planning/phases/25-*/baseline/`
**Files scanned:** about 25
**Pattern extraction date:** 2026-12-10
