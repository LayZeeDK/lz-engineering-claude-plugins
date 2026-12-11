---
phase: 27-eval-harness-and-security-debt
reviewed: 2026-12-11T17:55:04Z
depth: standard
files_reviewed: 23
files_reviewed_list:
  - tools/evals/aggregate.test.ts
  - tools/evals/apply-suites.test.ts
  - tools/evals/cases.test.ts
  - tools/evals/check-cases.test.ts
  - tools/evals/check-names.test.ts
  - tools/evals/check-skills.test.ts
  - tools/evals/copies.test.ts
  - tools/evals/dry-run.test.ts
  - tools/evals/eval.test.ts
  - tools/evals/grade.test.ts
  - tools/evals/guards.test.ts
  - tools/evals/identity.test.ts
  - tools/evals/mutation-rows.test.ts
  - tools/evals/plugin-eval.test.ts
  - tools/evals/port-cases.test.ts
  - tools/evals/run-set.test.ts
  - tools/evals/shipped-contract.test.ts
  - tools/evals/slim.test.ts
  - tools/evals/spawn.test.ts
  - tools/evals/stage.test.ts
  - tools/evals/stubs.test.ts
  - tools/evals/templates.test.ts
  - tools/evals/trace.test.ts
findings:
  critical: 0
  warning: 7
  info: 8
  total: 15
  necessity: 0
status: issues_found
---

# Phase 27: Code Review Report (part B: tests and fixtures)

**Reviewed:** 2026-12-11T17:55:04Z
**Depth:** standard
**Files Reviewed:** 23
**Status:** issues_found

## Summary

Part B of 2 covers the 23 `tools/evals` test files changed between `09d1d8e9` and `f2902dc0`. Each one was read
against its `git diff` and the harness code it tests. Part A (harness source and workflows) was reviewed separately
and is touched here only where a test claims to cover it.

Ran singly with `node --test` on Windows (Node.js 26.13): `apply-suites`, `mutation-rows`, `stage`, `spawn`,
`port-cases` and `templates` all pass. No `templates` leg was skipped, so this machine can create file links. Stryker,
the full check and `claude` were not run.

Overall the tests are strong. Most assertions pin exact values, the new security tests (link refusal, sibling-prefix,
`assertBelowRuns`, scoped grants) would fail if the feature were removed, and the alias-on-read tests run against the
committed run sets. None of the findings is a BLOCKER. Seven Warnings:

- The byte-exact tests depend on an LF checkout that only CI configures (WR-01).
- One link test passes, and pins as valid, a template that `copyTemplate` cannot copy. This was measured: the copy
  fails with ELOOP (WR-02).
- The grandchild-kill test cannot tell "killed" apart from "never started" (WR-03).
- The mutation-rows guard leaves out `stryker.test-code.config.ts` (WR-04).
- The install-scripts workflow guard checks only `npm ci` (WR-05).
- Writer tests read the written files through lenient schemas whose `.catch()` defaults hide missing fields (WR-06).
- Six changed error messages are pinned only by unanchored partial regexes (WR-07).

Specific checks from the brief:

- **Drift test (port-cases):** sound. It compares bytes, names the first differing file and line, and the CLI test ties
  the test's mirror of `main` to the real command line. See WR-01 for line endings, and IN-03.
- **sha256 pin (apply-suites):** the pinned folders are untouched in the phase diff (`git diff --name-status` shows
  only `A` entries under `evals/`), and the hash covers paths and bytes. It breaks under `core.autocrlf=true` (WR-01).
- **Link tests (templates):** correct on both OSes. `junction` is ignored off Windows, the file-link leg skips only on
  EPERM, and the expected messages use the same `readlinkSync` value the code uses. See WR-02.
- **buildPlugin race:** the test plants the winner's copy and then calls `buildPlugin`, so it simulates the race rather
  than running two stages. It covers the keep, rethrow and cleanup branches. See IN-02.
- **Mutation-rows reader:** it handles the real YAML (flow maps, a block row, escaped line breaks) and has
  negative-control rows. See WR-04 and IN-06.
- **Error-message pins:** most new texts are pinned exactly (the `readRunSet` table, the templates `bad(` table, the
  port-cases, aggregate and check-cases tables). The exceptions are in WR-07.

No test starts a paid `claude` session. No test title carries a temporary path. No new loops, and no casts other than
`as const`, appear in the changed lines.

## Warnings

### WR-01: The byte-exact suite tests fail on a Windows checkout with Git's default `core.autocrlf=true`

**File:** `tools/evals/apply-suites.test.ts:56-66`, `tools/evals/port-cases.test.ts:504`, `tools/evals/port-cases.test.ts:532-540`
**Issue:** `folderHash` hashes the bytes in the working tree, and `firstDifference` compares bytes with `Buffer.equals`
against `evals/tddux/<suite>`. The repository has no `.gitattributes`, and `git ls-files --eol` shows the suites as
`i/lf w/lf attr/` (no attribute). Git for Windows installs with `core.autocrlf=true`, which checks these files out with
CRLF. On such a checkout, all ten `the earlier suite version %s hashes to %s` legs fail with "`<suite>` changed", and
all four drift legs report `line 1: generated "...", committed "...\r"`, even though nothing changed. CI passes only
because `evals-check.yml:55-56` runs `git config --global core.autocrlf false` before checkout. That works around the
problem on the runner instead of fixing the repository. `mutation-rows.test.ts:84` already normalises CRLF for the same
reason, so the suite is inconsistent. A related gap: `folderHash` walks the working tree, so an untracked file in an old
suite folder (an editor backup, `.DS_Store`) also fails the pin while `git status` for tracked files is clean.
**Fix:** Make the line endings a property of the repository, not of the runner:
```gitattributes
# .gitattributes
evals/** text eol=lf
```
Or pin each old suite by its committed tree id, which ignores both line endings and untracked files:
```ts
const pinnedTrees = [['apply-loop', '<40-hex tree id>'] /* ... */] as const;
muirTestEach(pinnedTrees)('the earlier suite version %s is tree %s', (suite, tree) => {
  assert.equal(git(repo, ['rev-parse', `HEAD:evals/tddux-apply/${suite}`]), tree, `${suite} changed`);
});
```
With a `.gitattributes` in place, the CI-only `core.autocrlf false` step is no longer required.

### WR-02: A link test pins as valid a self-link that `copyTemplate` then fails on with ELOOP

**File:** `tools/evals/templates.test.ts:964-970` (code under test: `tools/evals/templates.ts:464-476`, `500-518`)
**Issue:** `the link walk accepts a link to the template folder itself and never enters a link, so a loop ends` calls
only `assertLinksInside`. It asserts that a junction `root -> <template>` is accepted, because
`resolved === root` passes `assertLinkInside`. But `copyTemplate` then runs `cpSync(..., { dereference: true })`, which
follows that link into itself. Measured with a scratch script that builds the same kata and calls `copyTemplate`: it
throws `ELOOP: too many symbolic links encountered, stat '...\kata\root\root\root\...'` after partly filling the run
folder. So the loop does end in the walk, as the title says, but the copy fails. The test makes this input look
supported, and the SEC-02 check lets it through to a crash.
**Fix:** Refuse a link whose resolved target is the template root or contains the link itself (an ancestor), and change
the test to match:
```ts
// templates.ts, assertLinkInside, after `resolved` is known
if (resolved === root || `${realPathOf(join(dir, posix.dirname(link)))}${sep}`.startsWith(`${resolved}${sep}`)) {
  throw new Error(`${link} links to ${target}, which holds the link itself; refusing to copy it`);
}
```
```ts
// templates.test.ts
assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: `root links to ${readlinkSync(`${k.dir}/root`)}, which holds the link itself; refusing to copy it` });
assert.equal(existsSync(k.cwd), false);
```
If self-links are meant to be accepted, add a `copyTemplate` leg on the same kata and make the copy itself survive
the loop.

### WR-03: The grandchild-kill test passes when the grandchild never started

**File:** `tools/evals/spawn.test.ts:35-46`
**Issue:** The only assertion is `existsSync(marker) === false`. If the child is killed at 1000 ms before its `spawn`
call runs (slow Node.js start on a loaded Windows runner), there is no grandchild and no marker. The test then passes
even with tree-kill removed, because nothing proves that the process it means to kill ever existed.
**Fix:** Add a positive control. Have the grandchild write a start marker at once, and assert both markers:
```ts
const started = `${root}/spawn-tree/grandchild-started`;
const grandchild = `require('node:fs').writeFileSync(${JSON.stringify(started)}, 'x'); setTimeout(() => require('node:fs').writeFileSync(${JSON.stringify(marker)}, 'x'), 3000)`;
// ...
assert.deepEqual([existsSync(started), existsSync(marker)], [true, false]);
```

### WR-04: The mutation-rows guard does not check `stryker.test-code.config.ts`

**File:** `tools/evals/mutation-rows.test.ts:52-79`, `87`
**Issue:** D-07(e) asks for a guard that keeps "each Stryker config's `mutate` list" and the `seen` list in step. The
guard reads only `stryker.config.ts`. For test-code rows it checks only that `seen` is empty (lines 74-76), so their
`mutate` lists are never compared with `stryker.test-code.config.ts` (`mutate: ['*.test.ts']`). If the `t` row were
narrowed to, say, `'a*.test.ts'`, or if test-code were split into two rows that overlap or leave a gap, every leg would
still pass. The workflow's "Fail a run without mutants" step catches only a pattern that matches nothing.
**Fix:** Read the test-code config the same way and apply the placement check to test-code rows:
```ts
const realTestConfig = read('tools', 'evals', 'stryker.test-code.config.ts');
// in rowFindings(strykerConfig, testCodeConfig, workflow, files):
const testMutated = files.filter((file) => selects(configPatterns(testCodeConfig), file));
const testRows = rows.filter(({ config }) => config === 'test-code');
const testPlacement = testMutated.flatMap((file) => {
  const shards = testRows.filter(({ mutate }) => selects(mutate, file)).map(({ shard }) => shard);

  return shards.length === 1 ? [] : [`${file}: in ${String(shards.length)} test-code rows`];
});
```
Add a negative-control leg (a `t` row that mutates only part of `*.test.ts`).

### WR-05: The install-scripts workflow guard checks only `npm ci`

**File:** `tools/evals/identity.test.ts:38-41`, `78`
**Issue:** The title promises `no install scripts`, but the rule flags only lines that contain `npm ci` without
`--ignore-scripts`. `npm install`, `npm i`, `npm install-ci-test` and `npm rebuild` also run install scripts and pass
unflagged. So does `npm ci --ignore-scripts=false`, because the substring is present. The SEC-03 regression guard
therefore misses the most common way to bring the risk back.
**Fix:** Match every npm install verb and require the flag in its true form:
```ts
const install = /\bnpm\s+(?:ci|cit|install|i|install-ci-test|rebuild)\b/;

if (install.test(line) && !/--ignore-scripts(?!=false)\b/.test(line)) {
  findings.push(`npm install runs install scripts: ${line.trim()}`);
}
```
Add legs for `npm install` and for `--ignore-scripts=false`.

### WR-06: Writer tests read the written files through lenient schemas, so missing fields read as defaults

**File:** `tools/evals/stubs.test.ts:25-32`, `42`; `tools/evals/eval.test.ts:126-130`; `tools/evals/slim.test.ts:285-293`, `315-317`
**Issue:** Since 27-13 these tests parse the file under test through the harness reader schema:
`pluginEvalSchema`, or `resultSchema` via `verdictListSchema`. In that schema `graderVerdictSchema` has
`scored: z.boolean().catch(true)` (`run-set.ts:86`), and `z.object` drops keys it does not declare. So
`[{ name: 'stub', passed: true, scored: true }]` still passes if the writer leaves out `scored` or writes
`scored: "x"`, and the stub's `weight: 1` (`stubs.ts:107`) is no longer checked at all; the summary records it as
"drops `weight`". These tests are about what a writer puts in a file, and parsing through the reader's fallbacks hides
exactly that. `run-set.test.ts:694` already does it the right way with `readJson(file, z.json())`.
**Fix:** Where the bytes or fields written are what the test checks, read with `z.json()`, or with a strict schema that
has no `.catch`, and compare the whole value:
```ts
assert.deepEqual(readJson(`${dir}/raw/plugin-eval.json`, z.json()), { /* full expected stub output, weight included */ });
```
Keep the reader schemas for tests whose subject is the reader.

### WR-07: Changed error messages pinned only by unanchored partial regexes

**File:** `tools/evals/templates.test.ts:185`, `186`, `189`, `534`, `535`, `598`
**Issue:** The 27-13 table of old and new messages lists these as changed. Only a substring regex covers each one, so
a change to the rest of the message passes (and these texts are printed output, D-05):
- `:185` `/arm\.blob must be 40/`: the full text `... arm.blob must be 40 lowercase hex digits` is pinned nowhere.
- `:186` `/red unknown keys reporter/`: the `<file> bad: ` prefix and everything after are unpinned.
- `:189` `/overlay must be a relative path of plain names/` for `['overlays/a', 1]`: the tail (`, not ...`) and whether
  the path reads `overlay` or `overlay.1` are unpinned. The exact table has `overlay.1 ...` only for a string entry.
- `:534`, `:535` `/bad: lockfile\.from must be a relative path/`: the end of the message is pinned nowhere.
- `:598` `/templates\.json bad: npm must be true/`: unanchored, so anything after it passes.
**Fix:** Move these legs into the exact `bad(...)` table at `templates.test.ts:601-634`, which asserts
`{ message: `${file} bad${message}` }`, for example:
```ts
bad({ arm: { spec: 'a.spec.ts', snapshot: 's.snap' } }, ': arm.blob must be 40 lowercase hex digits');
bad({ red: { spec: 'r.spec.ts', reporter: 'json' } }, ': red unknown keys reporter');
bad({ npm: 'yes' }, ': npm must be true');
```
`committedLock` legs need the same exact form.

## Info

### IN-01: The log-file-closing test passes without checking anything on Windows

**File:** `tools/evals/spawn.test.ts:120-129`
**Issue:** `open()` returns 0 when `/proc/self/fd` is missing, so on Windows and macOS `before === after === 0` and the
test passes without checking anything. Only the ubuntu CI leg proves the claim.
**Fix:** `if (!existsSync(fds)) { t.skip('no /proc/self/fd on this system'); return; }`, so a reader sees the leg is
not run instead of seeing a pass.

### IN-02: The stage tests depend on the internal temp-folder name

**File:** `tools/evals/stage.test.ts:324`, `336-339`, `350`
**Issue:** The race, staged-once and dangling tests assert on `${dir}.tmp-${process.pid}`, which is an implementation
detail of `buildPlugin`. If the temp name changes, `existsSync(...) === false` passes trivially (lines 324 and 350),
and the planted `untouched.txt` (line 336) sits where no build ever looks. All three would then pass even if the
behaviour broke.
**Fix:** Export the temp-path function from `stage.ts`, so the tests and the code share one name, or observe the build
by another effect, such as a counting `git` seam.

### IN-03: The drift test mixes two repository roots and duplicates the CLI's main

**File:** `tools/evals/port-cases.test.ts:476-490`, `536-538`
**Issue:** The drift legs read the records through `evalRepo(process.env)`, which honours `_TDDUX_INTERNAL_EVAL_REPO`,
but compare against `import.meta.dirname/../../evals/tddux`. That breaks the "real-tree tests read the repo through
`import.meta.dirname`" rule whenever the variable is set. `writeAsCommandLine` also re-implements `port-cases.ts:349-365`.
The CLI test ties the two together, but there are still two copies of the suite list and settings.
**Fix:** Export one `writeAllSuites(repo, root)` from `port-cases.ts`, call it from the `isMain` block and from the
test, and pass the `import.meta.dirname` root to both sides.

### IN-04: The committed-run-set test lists failures in directory order

**File:** `tools/evals/run-set.test.ts:290-305`
**Issue:** `failed` is built in `readdirSync(results)` order, which is hash order on ext4. With one expected failure
the result is stable. With two or more, the diff order differs between systems ("tests never depend on directory
order").
**Fix:** `readdirSync(results).sort()`.

### IN-05: `forbiddenRules` recognises only the old grant shapes

**File:** `tools/evals/apply-suites.test.ts:45-50`, `96`
**Issue:** `forbiddenRules` flags bare `Edit` or `Write`, any `Write(...)` and `Bash(npm...`. It does not flag broad
path-scoped grants (`Edit(**)`, `Edit(package.json)`, `Edit(vitest.config.ts)`), bare `Bash`, or `Bash(npx *)`. Today
the exact `allow` strings in `versions` carry the property, and line 96 runs the function on the test's own constant,
not on the file. A v3 suite that copies this pattern is not protected by it.
**Fix:** Flag any `Edit(`/`Write(` path pattern that matches `package.json`, `package-lock.json` or `vitest.config.*`
(using `matchesGlob`), and flag bare `Bash` and `Bash(npx *)`.

### IN-06: The mutation-rows reader treats `!` patterns as order-free and reads any quoted text on the `mutate:` line

**File:** `tools/evals/mutation-rows.test.ts:16-27`
**Issue:** `selects` applies every `!` pattern regardless of where it sits in the list. Stryker applies patterns in
list order, so a positive pattern after a `!` would re-include files there. `configPatterns` also takes every
single-quoted string on the line, including one in a trailing comment. Both give the same result for today's
configuration.
**Fix:** Fold the patterns left to right (`reduce`) as Stryker does, and stop reading at the closing `]`.

### IN-07: A missing space in a test title call

**File:** `tools/evals/identity.test.ts:78`
**Issue:** `'... no install scripts',({ name }) =>` has no space after the comma, and the repository has no formatter
to catch it.
**Fix:** `'...', ({ name }) =>`.

### IN-08: Test call-log readers drop malformed lines silently

**File:** `tools/evals/eval.test.ts:289`, `326`, `747`; `tools/evals/slim.test.ts:354`, `649`; `tools/evals/dry-run.test.ts:144`
**Issue:** `jsonLines(text, argvSchema)` skips any line that is not a string array. A malformed or truncated log line
disappears instead of failing the test. The summary records this as a behaviour change for the dry-run reader.
**Fix:** In tests, parse every non-empty line with `parseJson(line, argvSchema, log)`, so a bad line throws.

---

_Reviewed: 2026-12-11T17:55:04Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
