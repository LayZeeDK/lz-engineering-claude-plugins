# Phase 27: Eval harness and security debt - Pattern Map

**Mapped:** 2026-12-11
**Files analyzed:** 24 new or changed files (plus 10 new apply suite folders counted once)
**Analogs found:** 24 / 24 (every item has an in-repo analog; RESEARCH.md already pins most line numbers)

All analog paths below are git-tracked source (checked with `git ls-files`). Follow the RESEARCH.md plan sequence
(1 Q12 guard ... 13 SEC-03) and its RESOLVED Open Questions.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `tools/evals/mutation-rows.test.ts` (new, Q12 guard; name is discretion) | test / guard | transform (text parse) | `.claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts:82-131` (`mutateFolders`, `srcShards`, `inShard`) | exact |
| `.github/workflows/evals-mutation.yml` (`seen` rows a, i; `npm ci`) | config | batch | itself, lines 69-88, 103 | exact |
| `tools/evals/spawn.ts` (new, Q1) | utility module | process I/O | `tools/evals/run-set.ts:485-611` (moved byte for byte) | exact |
| `tools/evals/spawn.test.ts` (new) | test | process I/O | `tools/evals/run-set.test.ts` (`killTree`, `detachedFor`, `spawnLogged` tests) | exact |
| `tools/evals/run-set.ts` (re-export, then drop; HRN-05 alias use; Q10) | CLI module | batch | itself | n/a |
| `tools/evals/guards.ts` (`errorMessage`, Q3) | utility | transform | `tools/evals/guards.ts:33-40` (`readJson` error text) | exact |
| `tools/evals/cases.ts` (`listSuites`, Q4) | utility | file-I/O | `check-cases.ts:177-196`, `check-skills.ts:229-243` | exact |
| `tools/evals/eval.ts` (backend table Q2, `isStubBinary` Q6) | CLI | request-response | `eval.ts:87-89,169-214`; `aggregate.ts:255-257` | role-match |
| `tools/evals/check-names.ts` (alias table HRN-05, `gitIn` Q5) | guard + data | transform | `check-names.ts:84-100` (exceptions), `stage.ts` `gitIn` | exact |
| `tools/evals/stubs.ts` (Q9) | CLI entry | -- | `tools/evals/is-main.ts:1-8` | exact |
| `tools/evals/slim.ts` (Q7 guard, HRN-02 key, resume cwd) | CLI module | file-I/O | `slim.ts:142-160` | exact |
| `tools/evals/templates.ts` (Q7 guard, SEC-02 link walk) | CLI module | file-I/O | `templates.ts:513-536`; `stage.test.ts:299` link fixture | exact |
| `tools/evals/stage.ts` (HRN-03 keep-first) | CLI module | file-I/O | `stage.ts:177-185` (`buildCaseTarget`) | exact |
| `tools/evals/grade.ts` (`readRecordedGraders` recorded path, fail loudly) | module | file-I/O (git) | `grade.ts:136-163` | exact |
| `tools/evals/aggregate.ts` (recorded-name pairing) | module | batch | `aggregate.ts:227-233,383` | exact |
| `tools/evals/port-cases.ts` (boundary + flip table, combined export, header) | generator | batch / transform | `port-cases.ts:147-155,219-233,269-286` | exact |
| `tools/evals/port-cases.test.ts` (drift test, new counts) | test (real tree) | file-I/O | `port-cases.test.ts:215-242` | exact |
| `tools/evals/*.test.ts` HRN-04 targets (shipped-contract :51-54, templates :550, :673) | test | transform | `guards.ts:5-15`; `run-set.test.ts:356` | exact |
| `evals/tddux-apply/<suite>-v2[-invoke]/` (10 new folders) | data | config | `evals/tddux-apply/apply-tddux-red/suite.json:5` and its case folders | exact |
| SEC-01 pin test (new file or section; e.g. `apply-suites.test.ts`) | test (real tree) | file-I/O | `identity.test.ts:8-18` (repo via `import.meta.dirname`, `read`) + `node:crypto` | role-match |
| `tools/evals/identity.test.ts` (`npm ci` rule) | test / guard | transform | `identity.test.ts:21-44, 96-108` | exact |
| `.github/workflows/evals-check.yml:67,91`, `workspace-mutation.yml:105` | config | batch | `templates.ts:245` (kata `--ignore-scripts`) | exact |
| `tools/evals/package.json` `scripts.check` (new test files, optional `&& node` space) | config | -- | itself, line 10 | exact |
| `tools/evals/check-names.test.ts`, `run-set.test.ts`, `aggregate.test.ts`, `slim.test.ts`, `stage.test.ts`, `templates.test.ts` (extended) | test | various | `stage.test.ts:288-303` temp-folder pattern | exact |

## Pattern Assignments

### `tools/evals/mutation-rows.test.ts` (Q12 guard)

**Analog:** `.claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts`

Read the config's `mutate:` line as text, never import the config (importing runs the mutator setup;
stryker.config.ts:7-8). Lines 82-93:
```typescript
function mutateFolders(strykerConfig: string): ReadonlySet<string> | null {
  const line = strykerConfig.split(/\r?\n/).find((text) => /^\s*mutate:/.test(text));

  if (line === undefined) {
    return null;
  }

  return new Set([...line.matchAll(/'((?:[^'!/]+\/)*)\*\.ts'/g)].map((match) => (match[1] ?? '').replace(/\/$/, '')));
}
```
Row reader (lines 114-124) splits matrix items on `- ` and reads flow-style `mutate: '...'`. It misses evals row i
(block style, double-quoted, backslash-continued at evals-mutation.yml:81-87): extend the reader for that shape or
convert row i to flow style. Glob match, lines 126-131:
```typescript
function inShard(path: string, patterns: readonly string[]): boolean {
  const excluded = patterns.filter((p) => p.startsWith('!')).some((p) => matchesGlob(path, p.slice(1)));

  return !excluded && patterns.filter((p) => !p.startsWith('!')).some((p) => matchesGlob(path, p));
}
```
Findings style: return `string[]` findings and assert `deepEqual(findings, [])` on the real tree, plus a
`muirTestEach` of broken fixtures (copy the identity.test.ts shape below). Three findings per RESEARCH Q12:
partition, `seen` == mutated files per row, test-code row `seen` empty. Copy the function rather than import across
trees; the workspace file is a copies-guarded region (see Shared Patterns: copies guard) and must not change.

### `tools/evals/spawn.ts` + `spawn.test.ts` (Q1)

**Analog:** `tools/evals/run-set.ts:485-611` and the `RunSync` type at :539-540.
Move lines byte for byte (D-08): first commit adds `export { ... } from './spawn.ts'` in run-set.ts so run-set.test.ts
passes unchanged; a later commit moves the tests and drops the re-export. Importers to update: plugin-eval.ts:10-20,
slim.ts:11-22. The three Stryker disables move with their lines (run-set.ts:579, :603, :608), e.g.:
```typescript
    // Stryker disable next-line MuirProteusNodeListenerOnce: a child emits error again only when child.kill or child.send fails, and this code calls neither (killTree stops it by pid)
```
Keep `killTree(pid, platform = process.platform, ...)` (run-set.ts:542-557) as the injected-platform shape. Update
evals-mutation.yml row a and row i `seen` in the same unit (the Q12 guard fails otherwise). D-04: spawn tests use a
never-created binary and a restricted PATH, as run-set.test.ts does today.

### `tools/evals/guards.ts` `errorMessage` (Q3)

**Analog:** guards.ts:33-40, whose inline form is the body to extract:
```typescript
    throw new Error(`${path} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
```
-> `export function errorMessage(error: unknown): string { return error instanceof Error ? error.message : String(error); }`
Replace sites listed in RESEARCH Q3 (check-cases.ts:65-67, check-skills.ts:219-221, run-set.ts:264,:526, slim.ts:254,
:465, grade.ts:112,:363, templates.ts:501-502, cases.ts:321, guards.ts:38).

### `tools/evals/cases.ts` `listSuites` (Q4)

**Analog:** check-cases.ts:177-196 `readSuites` and check-skills.ts:236-243. Carry the sort disable with the code
(check-skills.ts:231):
```typescript
  // Stryker disable next-line MethodExpression: on Linux Node.js lists a folder through libuv's scandir, which sorts the names ...
```

### `tools/evals/eval.ts` (Q2 backend table, Q6)

**Analog:** call sites eval.ts:87-89 (`isSlim`), :169-181 (`lockMode`), :185-214 (`startRuns`); key type
`Backend` at cases.ts:159. Q6: replace eval.ts:173 basename compare with `isStubBinary` from aggregate.ts:255-257.
Expect object-literal survivors (Pitfall 5): run targeted local Stryker under the shared lock (D-03).

### `tools/evals/stubs.ts` (Q9)

**Analog:** `tools/evals/is-main.ts:1-8`:
```typescript
export function isMain(main: unknown, file: string): boolean {
  if (typeof main !== 'boolean') {
    throw new Error(`${file} needs Node.js >= 22.18.0 (import.meta.main)`);
  }

  return main;
}
```
Use `if (isMain(import.meta.main, import.meta.filename))` replacing stubs.ts:233-248. D-05: plan names the changed
error text.

### `tools/evals/slim.ts` + `templates.ts` runs-root guard (Q7) and HRN-02

**Analog (two copies to merge, keep both verbs):** slim.ts:150-157 and templates.ts:516-520:
```typescript
  const runsRoot = `${forwardSlashes(slimRoot)}/runs/`;

  if (!forwardSlashes(cwd).startsWith(runsRoot)) {
    throw new Error(`${cwd} is not below ${runsRoot}; refusing to delete it`);   // templates: "refusing to fill it"
  }
```
HRN-02 key, slim.ts:144-148 today:
```typescript
export function slimCwd(slimRoot: string, run: PlannedRun): string {
  const key = `${run.arm}/${run.model}/${run.caseInfo.name}/run-${String(run.k)}`;

  return `${slimRoot}/runs/${run.runSetName}-${createHash('sha256').update(key).digest('hex').slice(0, 12)}`;
}
```
Prefix the key with the checkout root (`evalRepo(process.env)`, cases.ts:262-264) passed in via `SlimContext`
(built at eval.ts:352-361). Resume: `readStarted(run.runDir)?.cwd ?? input.cwd` in `resumeSlimRun` (slim.ts:475-484).
Existing regex test slim.test.ts:164-170 must keep passing.

### `tools/evals/templates.ts` SEC-02 link walk

**Analog:** copyTemplate, templates.ts:513-536 (guards in order, then `cpSync` with `dereference: true` and the
`filter: () => true` comment). Insert the hand walk after the `markerOf` check and before `cpSync`; update the doc
comment at :513-514 ("links followed"). Rules from RESEARCH SEC-02: `readdirSync(p, { withFileTypes: true })`, never
recursive; `realpathSync.native` on both sides; separator-suffixed `startsWith`; injectable platform for case folding
(Pattern 2: `bashOf(env, platform = process.platform)` slim.ts:404-406, `tarCommand(platform, env)` stage.ts:77-79).
Test link fixture, stage.test.ts:298-300:
```typescript
  const dangling = `${dir}/dangling`;
  symlinkSync(`${root}/nowhere`, dangling, 'junction');
  assert.throws(() => buildCaseTarget(repo, dir, dangling), { syscall: 'rename' });
```
`'junction'` is ignored off Windows, so the same leg runs on ubuntu. Skip with reason only on `EPERM` (D-16).

### `tools/evals/stage.ts` HRN-03

**Analog:** buildCaseTarget, stage.ts:177-185:
```typescript
  try {
    renameSync(tmp, target);
  } catch (error) {
    rmSync(tmp, { recursive: true });

    if (!existsSync(target)) {
      throw error;
    }
  }
```
Apply to the `renameSync` at stage.ts:203-215 (extract `buildPlugin(repo, dir, sha, folder)` for the test seam), with a
one-line comment on the 12-hex prefix argument (Open Question 6). Test: copy stage.test.ts:288-303 verbatim shape
(stage once, call the extracted function again, then the dangling-junction rethrow leg).

### `tools/evals/check-names.ts` alias table (HRN-05) and Q5

**Analog:** check-names.ts:84-100 own-file exception (the only file that may spell old names):
```typescript
function isOwnFile({ file }: Hit): boolean {
  return file === 'tools/evals/check-names.ts' || file === 'tools/evals/check-names.test.ts';
}
```
Export the old-to-new skill map and one `currentName(name)` function here; `run-set.ts`, `grade.ts` and tests import
it. Tests must read old names from the export (Pitfall 3). Keep `assertName('suite', ...)` on the mapped name
(cases.ts:288). Q5: replace check-names.ts:110-126 spawn with `gitIn` from stage.ts, keeping the line
`git ls-files failed in ${repo}: ...` (D-05).

### `tools/evals/grade.ts` / `aggregate.ts` / `run-set.ts` (HRN-05 consumers)

**Analogs:** `planRuns` run-set.ts:312-329 (findSuite, case check, runDir), `readRecordedGraders` grade.ts:136-163,
record match aggregate.ts:227-233, twin pairing aggregate.ts:383. Planned runs keep recorded names; only the folder
lookup aliases. `readRecordedGraders` throws naming the path when the recorded tree lacks it (Open Question 3).
Aggregate tests run on a temp copy (Pitfall 7).

### `tools/evals/port-cases.ts` + `port-cases.test.ts` (HRN-06)

**Analog (generator):** baseline selection port-cases.ts:147-155 (flips go after it), grader text :219-233
(`graderText(skill, quiet)` already gives `coach-fired`/`coach-quiet`), writer :269-286. Keep `triggerCases`
unchanged; add one exported combined function used by the CLI and the drift test; update header :4-5.

**Analog (test):** port-cases.test.ts:221-242 real-set table:
```typescript
const realSets: ReadonlyArray<[string, number, number, number, string]> = [
  ['tddux-red', 36, 18, 12, 'rec-8cd13a8'],
  ['tddux-tpp', 28, 14, 27, 'rec-5f586da'],
  ['tddux-refactor', 30, 16, 20, 'rec-f23c7f8'],
];
```
Leave it pinned to `triggerCases`; add a row set for the combined function (red 41/20, refactor 34/15). Drift test:
`writeSuite` into a `mkdtempSync` folder, compare sorted file lists then bytes against
`join(import.meta.dirname, '..', '..', 'evals', 'tddux', suite)` (Pitfall 8), fail on the first file and line.

### HRN-04 test JSON

**Analog:** guards.ts:5-15 (`isRecord`, `requireRecord`), used in run-set.test.ts:356, slim.test.ts:248,
plugin-eval.test.ts:385. RESEARCH "Code Examples: Narrowing a parsed manifest" is the shape for
shipped-contract.test.ts:51-54. Write borderline sites as `const value: unknown = JSON.parse(...)`.

### `evals/tddux-apply/<suite>-v2[-invoke]/` (SEC-01)

**Analog:** `evals/tddux-apply/apply-tddux-red/suite.json:5`:
```json
  "allow": "Edit Write Read({plugin}/**) Bash(npx vitest:*) Bash(npx tsc:*) Bash(npm test:*) Bash(npm run:*) Bash(cd:*) Bash(grep:*)",
```
Copy each suite folder, rename case folders to start with the new suite name (cases.ts:310-312), set `invokeTwin` per
check-cases.ts:217-255, and replace `allow` with `Edit(<scope>) Read({plugin}/**) Bash(npx vitest *) Bash(npx tsc *)`
using the scope table in RESEARCH SEC-01 (no `Write(...)`, no `npm run`/`npm test`). `node check-cases.ts` validates.

### SEC-01 pin test

**Analog:** identity.test.ts:8-18 for reaching the repo and reading files:
```typescript
const repo = join(import.meta.dirname, '..', '..');
...
function read(...parts: readonly string[]): string {
  return readFileSync(join(repo, ...parts), 'utf8').replaceAll('\r\n', '\n');
}
```
Hash each old suite folder's files with `createHash('sha256')` (as slim.ts:147) against a pinned table; add a
`muirTestEach` over the new suites asserting no bare `Edit`/`Write`, no `Bash(npm run`, no `Bash(npm test`. Read bytes
raw (no CRLF fold) if the pin is byte-level; note `.gitattributes` behaviour on Windows checkout.

### `tools/evals/identity.test.ts` `npm ci` rule (SEC-03)

**Analog:** itself, `workflowFindings` lines 21-44 (line loop + `findings.push`) and broken-fixture table 96-108:
```typescript
  for (const line of text.split('\n')) {
    const uses = /^\s*(?:- )?uses: (\S+)/.exec(line);

    if (uses && !/@[0-9a-f]{40}$/.test(uses[1] ?? '')) {
      findings.push(`action not pinned to a commit: ${uses[1]}`);
    }
  }
```
```typescript
muirTestEach([
  { change: 'a write token', from: '  contents: read', to: '  contents: write', finding: /permissions/ },
  ...
])('a workflow with $change is flagged', ({ from, to, finding }) => {
  const broken = goodWorkflow.replace(from, to);

  assert.notEqual(broken, goodWorkflow);
  assert.match(workflowFindings(broken).join('\n'), finding);
});
```
Add an `npm ci --ignore-scripts` line to `goodWorkflow` (lines 73-89) so the fixture row can drop the flag.

### Workflows (SEC-03)

Lines to change: workspace-mutation.yml:105, evals-check.yml:67 and :91, evals-mutation.yml:103. Precedent for the
flag: templates.ts:245 (kata install). Fallback recorded in the plan: `npm rebuild nx` (D-17). Batch with the row
`seen` edits where possible (Pitfall 6: any workflow edit re-runs every evals-mutation row).

## Shared Patterns

### Test file skeleton and temp folders
**Source:** `tools/evals/stage.test.ts:1-6, 21-23, 36`
```typescript
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
const root = mkdtempSync(join(tmpdir(), 'tddux-evals-stage-')).replaceAll('\\', '/');
after(() => rmSync(root, { recursive: true, force: true }));
git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', message]);
```
**Apply to:** every new or extended test. Table tests use `muirTestEach` from `@muirjs/madrox-node-test`.

### Real-tree access
**Source:** identity.test.ts:8 `join(import.meta.dirname, '..', '..')`. **Apply to:** drift, pin, Q12 guard tests
(Stryker sandbox, Pitfall 8).

### Findings-list guard
**Source:** identity.test.ts:21-44 and workspace-layout.test.ts:96-107: a pure function returns `string[]`, real
tree asserts `[]`, fixtures assert a matching finding. **Apply to:** Q12 guard, SEC-03 rule, SEC-01 pin.

### Stryker disable comment form
**Source:** run-set.ts:579, :603, :608; check-skills.ts:231; templates.ts:498.
`// Stryker disable next-line <Mutator>: <why no test can see it>` on its own line directly above. Only after
simplifying fails (D-02).

### Copies guard
**Source:** copies.test.ts:27 `region(...)`, :55-56 markers `// shared layout rules: begin|end`, :163-168
`withoutLines(text, /^\s*\/\/|mutate:|incrementalFile:/)` for stryker.config.ts. **Apply to:** do not add exports or
non-comment lines to any `stryker*.ts`; do not edit the workspace layout region. New guard code lives in
`tools/evals` only.

### New test file registration
**Source:** tools/evals/package.json:10 `scripts.check`. Add each new `*.test.ts` by name (no glob; d1eb083c).

### Injected platform
**Source:** run-set.ts:542-557 `killTree(pid, platform = process.platform, ...)`. **Apply to:** SEC-02 path compare.

## No Analog Found

None. Closest-to-new: the SEC-01 version-pin hash table (no pinned-hash test exists yet; built from identity.test.ts
shape plus `createHash`).

## Metadata

**Analog search scope:** tools/evals, .claude/skills/tddux-refactor-workspace/tools, .github/workflows,
evals/tddux-apply
**Files scanned:** 14 read directly; remaining line refs carried from 27-RESEARCH.md (read this day)
**Pattern extraction date:** 2026-12-11
