# Phase 24: Guards before the port - Pattern Map

**Mapped:** 2026-12-09
**Files analyzed:** 9 (2 new-or-extended tests, 7 modified)
**Analogs found:** 9 / 9 (every file has an in-repo model; most models are the file itself or its sibling)

All paths below are git-tracked source. No mirror paths.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` | test (mutation suite script) | batch | itself (lines 95-103, 600-602, 668-705, 765-790) | exact (in-place edit) |
| `.claude/skills/tddux-red-workspace/check-evals.mjs` | test (lint script) | file-I/O sweep | itself (lines 207-305) | exact |
| `.claude/skills/tddux-refactor-workspace/check-evals.mjs` | test (lint script) | file-I/O sweep | red `check-evals.mjs` lines 207-305 (region copied verbatim) | exact |
| `.claude/skills/tddux-red-workspace/package.json` | config | - | its own `check` `&&` chain | exact |
| `.claude/skills/tddux-refactor-workspace/package.json` | config | - | its own `check` `&&` chain | exact |
| `tools/evals/copies.test.ts` (NEW) | test | file-I/O compare | `tools/evals/stryker-base.test.ts` (whole file) + `identity.test.ts` 92-102 | exact |
| `tools/evals/identity.test.ts` (extend) | test | file-I/O compare | itself, lines 1-13, 92-102, 153-165 | exact |
| `tools/evals/package.json` | config | - | its `check` hand list (line 10) | exact |
| `.github/workflows/evals-mutation.yml` | config (CI) | - | its own `paths` (lines 4-20) and key step (lines 98-102) | exact |

## Pattern Assignments

### `tools/check-rgr-routing.evasions.mjs` (red workspace; GATE-01, D-01/D-02)

**Analog:** itself. Conventions: double quotes, UPPER_SNAKE_CASE constants, `RULE n` comments, `failures++` then
one SUMMARY line and `process.exit`.

**Ratchet to remove as a gate** (lines 95-99):
```js
// THE RATCHET (rule 8). ...
const EXPECTED_OPEN = 8;
```
and its check (lines ~765-776) `if (!only && opens !== EXPECTED_OPEN) { ... [RATCHET ] ... failures++; }`. Keep a
count in `tally` (line ~780: `${caught} CAUGHT, ${opens} OPEN (baseline ${EXPECTED_OPEN}), ...`) minus the baseline.

**State derivation to replace** (lines 600-602):
```js
// Rule 7 -- the three states. `unclosable` is an ALLOWLIST, so a new entry that forgets it reads OPEN.
const stateOf = (ev) => (ev.expect !== null ? "must-catch" : ev.unclosable ? "ceiling" : "open");
```
Replace with `ev.verdict` validated against `["caught", "open", "ceiling"]` before the baseline gate runs (fail-safe:
missing verdict fails, naming the entry). `--list` (lines 604-609) prints `ev.verdict`.

**The hole** (lines ~668-688): non-caught branch increments from the declaration and never fails on "now caught":
```js
  if (ev.expect === null) {
    const unclosable = stateOf(ev) === "ceiling";
    unclosable ? ceilings++ : opens++;
    const stillGreen = result.code === 0;
    ...
      : " (now caught -- update this entry to must-catch)";
    ...
    continue;
  }
```
Change: when `stillGreen` is false for a recorded `open`/`ceiling` entry, `failures++` and print
`[VERDICT ] ${ev.id} (${ev.open}) -- recorded ${ev.verdict}, measured caught`. Keep the restore check
(`[RESTORE ]` + `failures++`) and the caught branch (lines ~690-705, `[CAUGHT  ]` / `[EVADED  ]` with claim lines)
unchanged. Full skeleton: 24-RESEARCH.md Pattern 1.

**Entry migration:** 22 entries with string `expect` -> `verdict: "caught"`; 8 with `expect: null` -> `"open"`;
3 with `unclosable: true` -> `"ceiling"`. Update the field comment at lines 101-103.

No committed test (RESEARCH G4); D-02 controls recorded in SUMMARY.

---

### `check-evals.mjs` (red; PORT-08 widen + shared region markers)

**Analog:** itself. Imports (lines 26-30):
```js
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
```
**Scope constant to widen** (lines ~262-263):
```js
const ROUTING_SUITE_DIR = 'e2e-rgr-routing';
const isSweptSuiteDir = (name) => name.startsWith('e2e-red-') || name === ROUTING_SUITE_DIR;
```
-> every `name.startsWith('e2e-')`; rewrite the comment at ~259-261 and the `(e2e-red-* + ${ROUTING_SUITE_DIR})`
text in the zero-files `fail` (~306) and OK line (~318).

**Region to mark with plain begin/end comments** (lines 207-305): `APPROVED_EMAIL`, `EMAIL_RE`, `scanEmails`,
`SUITE_SCAN_EXTS`, `SUITE_SKIP_DIR`, `SUITE_SKIP_FILES`, `isSweptSuiteDir`, `authoredSuiteFiles`, `scanNonAscii`, the
`suiteDirs` loop and the zero-files `fail`. Core of it:
```js
const APPROVED_EMAIL = 'larsbrinknielsen@gmail.com';
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
...
const suiteDirs = readdirSync(here, { withFileTypes: true })
  .filter((e) => e.isDirectory() && isSweptSuiteDir(e.name))
  .map((e) => join(here, e.name));
let suiteFileCount = 0;

for (const suiteDir of suiteDirs) {
  for (const file of authoredSuiteFiles(suiteDir)) {
    const label = file.slice(here.length + 1).split('\\').join('/');
    const raw = readFileSync(file, 'utf8');
    scanNonAscii(label, raw);
    scanEmails(label, raw);
    suiteFileCount += 1;
  }
}
```
Keep outside the region: the `scanEmails('trigger-eval.json', ...)` calls (lines ~226-233, red-only files) and
`SUITE_SKIP_FILES` if its rollup names differ per workspace (RESEARCH Pattern 3: per-workspace values as constants
before the region). Pitfall 4: add refactor's `aggregate.json` to the skip set.

---

### `check-evals.mjs` (refactor; PORT-08)

**Analog:** red region above, pasted verbatim. Required import change (refactor lines 13-15 today):
```js
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
```
-> add `readdirSync` and `extname`. Refactor has its own `fail(msg)` (lines 20-23, `console.error` + `process.exit(1)`),
same contract the region calls. Insert the region before the final OK `console.log` (line ~137) and extend that line
with the swept-file count, as red's OK line does (Pitfall 2 warning sign).

---

### Workspace `package.json` files (PORT-08)

**Analog:** the existing `&&` chains (RESEARCH Code Examples, quoted in full). Append ` && node check-evals.mjs`. No
`.test.ts` added, so workspace Stryker `testFiles` is unaffected.

---

### `tools/evals/copies.test.ts` (NEW; PORT-06, D-03/D-04)

**Analog:** `tools/evals/stryker-base.test.ts` (whole file, 25 lines):
```ts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = join(import.meta.dirname, '..', '..');

function read(...parts: readonly string[]): string {
  return readFileSync(join(repo, ...parts), 'utf8').replaceAll('\r\n', '\n');
}

// tsconfigFile and tempDirName differ per location; every other non-comment line is shared.
function shared(...parts: readonly string[]): string {
  return read(...parts)
    .split('\n')
    .filter((line) => !/^\s*\/\/|tsconfigFile:|tempDirName:/.test(line))
    .join('\n');
}

test('the workspace Stryker bases match tools/evals apart from tsconfigFile and tempDirName', () => {
  const evals = shared('tools', 'evals', 'stryker.base.ts');

  assert.equal(shared('.claude', 'skills', 'tddux-red-workspace', 'stryker.base.ts'), evals, 'tddux-red-workspace/stryker.base.ts drifted');
  ...
});
```
Copy: `repo` via `import.meta.dirname` (required under Stryker sandbox), CRLF-normalizing `read` (throws on a missing
path, which satisfies D-04's "renamed file fails"), a per-group line filter whose comment states why the copies
differ, `assert.equal` with a message naming the drifted file. Table rows via `muirTestEach` (import from
`@muirjs/madrox-node-test`, as `identity.test.ts` line 6). Rows and filter terms: RESEARCH D-03 table; skeleton:
RESEARCH Pattern 2. Do not re-guard `stryker.base.ts`.

**Negative fixtures pattern** (`identity.test.ts` lines 92-102):
```ts
muirTestEach([
  { change: 'a write token', from: '  contents: read', to: '  contents: write', finding: /permissions/ },
  ...
])('a workflow with $change is flagged', ({ from, to, finding }) => {
  const broken = goodWorkflow.replace(from, to);

  assert.notEqual(broken, goodWorkflow);
  assert.match(workflowFindings(broken).join('\n'), finding);
});
```
One row per shared-part rule: alter a real copy in memory, `assert.notEqual` on the shared parts. Keep every filter
term to a part that really differs (mutation 100, RESEARCH Anti-Patterns).

---

### `tools/evals/identity.test.ts` (extend; SRC-01, D-08..D-10)

**Analog:** itself. Imports already include `readdirSync` (line 2) and `muirTestEach` (line 6); `read` at lines 11-13.
**Hardcoded copy to replace** (lines 162-164):
```ts
  for (const skill of ['tddux-red', 'tddux-tpp', 'tddux-refactor', 'tddux-coach']) {
    assert.match(readme, new RegExp(`/tddux:${skill}\\b`));
  }
```
-> iterate `skills` read from `plugins/tddux/skills/` (`readdirSync(..., { withFileTypes: true })`, directories,
sorted), same shape as the module-level `workflows` read at line 59 plus its non-empty guard test at lines 61-63
(`assert.ok(skills.length > 0)`). Listing assertions and regexes: RESEARCH Pattern 4 table. Broken-place fixture rows:
lines 92-102 pattern above. If split into `skill-list.test.ts` instead, add it to the check list.

---

### `tools/evals/package.json` (config)

Line 10 `check`: hand list `node --test ... identity.test.ts stryker-base.test.ts && ...`. Append `copies.test.ts`
(and `skill-list.test.ts` if split) after `stryker-base.test.ts`. Never a glob (adcb7473 / a78fd980).

---

### `.github/workflows/evals-mutation.yml` (CI config; Pitfall 3)

Add the files the new tests read to both lists, in the existing per-file style:
- `on.push.paths` (lines 6-20), pattern: `      - '.claude/skills/tddux-red-workspace/stryker.base.ts'`
- key step `git ls-files -s -- ...` (lines 98-102), pattern: continuation lines ending `\`, before
  `':(exclude)tools/evals/*.test.ts' $SEEN`.
Files: `CHANGELOG.md`; per workspace `tools/lib/scaffold-phrases.mjs`, `tools/lib/section-body.mjs`,
`extract-samples.mjs`, `check-evals.mjs`, `tsconfig.json`, `tsconfig.tools.json`, `stryker.config.ts`,
`stryker.test-code.config.ts`, `package.json`. Update the comment at lines 86-88 that lists what the key hashes.
`identity.test.ts` lines 59-67 keep checking permissions / SHA pins, so touch nothing else.

## Shared Patterns

### Repo root and file reads (all `tools/evals` tests)
**Source:** `tools/evals/stryker-base.test.ts` lines 6-10 (same in `identity.test.ts` 8-13). `join(import.meta.dirname, '..', '..')`, never `process.cwd()`; `replaceAll('\r\n', '\n')`.

### Table-driven negative proof
**Source:** `tools/evals/identity.test.ts` lines 92-102. Every new rule gets an in-memory broken fixture asserting it fails.

### Fail-closed script exit
**Source:** red/refactor `check-evals.mjs` `fail(msg)` (`console.error` + `process.exit(1)`); evasion suite `failures++` + `SUMMARY: ... RED` + `process.exit(1)`.

### Email allowlist inversion
**Source:** red `check-evals.mjs` lines ~211-225 (`APPROVED_EMAIL`, `EMAIL_RE`, `scanEmails`). Test samples built from parts with `example.invalid`; non-ASCII via `String.fromCharCode(0xe9)`.

### Style
`tools/evals` TS: single quotes, blank lines around control flow, braces always. Evasion suite: keep its double quotes and UPPER_SNAKE_CASE. No new `.mjs` (`check-no-new-js.ts`).

## No Analog Found

None. GATE-01 has no committed self-test analog by design (RESEARCH G4); its proof is the recorded D-02 controls.

## Metadata

**Analog search scope:** `tools/evals/`, both workspace roots, `.github/workflows/`
**Files scanned:** 8
**Pattern extraction date:** 2026-12-09
