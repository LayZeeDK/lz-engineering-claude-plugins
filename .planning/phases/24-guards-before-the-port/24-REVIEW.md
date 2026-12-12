---
phase: 24-guards-before-the-port
reviewed: 2026-12-09T19:10:23Z
depth: deep
files_reviewed: 9
files_reviewed_list:
  - .claude/skills/tddux-red-workspace/check-evals.mjs
  - .claude/skills/tddux-red-workspace/package.json
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs
  - .claude/skills/tddux-refactor-workspace/check-evals.mjs
  - .claude/skills/tddux-refactor-workspace/package.json
  - .github/workflows/evals-mutation.yml
  - tools/evals/copies.test.ts
  - tools/evals/identity.test.ts
  - tools/evals/package.json
findings:
  critical: 0
  warning: 5
  info: 5
  total: 10
  necessity: 0
status: issues_found
---

# Phase 24: Code Review Report

**Reviewed:** 2026-12-09T19:10:23Z
**Depth:** deep
**Files Reviewed:** 9
**Status:** issues_found

## Summary

Reviewed the phase diff `4e4da0c0..HEAD` for the nine files: the per-entry verdict in the routing-gate evasion suite
(GATE-01), the shared e2e sweep in both workspace `check-evals.mjs` files and their `check` chains (PORT-08), the copy
drift guard `tools/evals/copies.test.ts` (PORT-06), the skill-list guard in `tools/evals/identity.test.ts` (SRC-01),
and the widened Evals mutation path filter and cache key. The cross-file checks covered the D-03 classification against
`git ls-files` over all three trees, the Evals check workflow's path filter (it covers both workspaces whole, so the
guards run in CI), and every file the two real-tree tests read compared with the mutation key.

Measured during the review:

- `node --test copies.test.ts identity.test.ts` (from `tools/evals`): 57 pass, 0 fail.
- Both `node check-evals.mjs` runs: exit 0 (red: 31 files across 5 dirs; refactor: 79 files across 4 dirs).
- `node tools/check-rgr-routing.evasions.mjs --only NOPE`: exit 0, `SUMMARY: EVASIONS GREEN -- 0 CAUGHT, 0 OPEN, 0
  unclosable CEILING, 0 unexplained` (see WR-02).
- The D-03 classification is complete for same-path files across the three trees. The only unlisted names are
  `EVAL-RESULTS.md` and `package-lock.json` (unrelated content or lockfiles) and `stryker.base.ts` (guarded by
  `stryker-base.test.ts`). `tddux-tpp-workspace` holds no scripts.
- No casts, no `!`, and no `any` annotation in the new TypeScript. `tools/evals` has no ESLint config, so nothing
  enforces the lars-type-safety rules there.

No finding blocks the merge. Every guard fails loudly on the change it was built for. The warnings are cases where a
guard still passes after the thing it guards has gone: the sweep's input folders, an `--only` id, the shared code
outside the compared region, and one test input that the mutation key leaves out.

## Warnings

### WR-01: The e2e sweep passes when no e2e-* folder exists, and an empty folder is hidden by the others

**File:** `.claude/skills/tddux-red-workspace/check-evals.mjs:277-298` (same code in
`.claude/skills/tddux-refactor-workspace/check-evals.mjs:209-230`)
**Issue:** The only guard against an empty sweep is `if (suiteDirs.length > 0 && suiteFileCount === 0)`. When no
folder matches `e2e-*` (for example after the Phase 25-26 port renames or moves the suites), `suiteDirs.length` is 0,
the guard is skipped, and the script prints `OK ... 0 authored file(s) across 0 suite dir(s)` with exit 0. PORT-08's
criterion ("an e2e prompt holding a non-ASCII character ... fails it") then holds only because no prompt is checked.
The count is also summed across folders, so a folder whose prompts all stop matching `.json`/`.md` passes as long as
any other folder still has files. Red had the same gap before this phase. The phase copied it into refactor and made
it the PORT-08 guard in both workspaces.
**Fix:** Inside the shared region, in both copies:
```js
if (suiteDirs.length === 0) {
  fail('found no e2e-* suite dir; the hygiene sweep has nothing to cover (a SKIP is not a pass)');
}

for (const suiteDir of suiteDirs) {
  const files = authoredSuiteFiles(suiteDir);

  if (files.length === 0) {
    fail(`${suiteDir.slice(here.length + 1)} holds no authored .json or .md file to sweep`);
  }

  // ... existing per-file scan over `files`
}
```

### WR-02: `--only` with an id that matches no entry reads GREEN

**File:** `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs:613, 670-673, 754-757, 813-817`
**Issue:** `--only <id>` skips every entry whose id differs. A typo or a renamed id therefore visits nothing, and
`failures` stays 0. The run ends with `SUMMARY: EVASIONS GREEN -- 0 CAUGHT, 0 OPEN, 0 unclosable CEILING, 0
unexplained` and exit 0, which the review measured. Rule 1 in the header says a test that applies nothing "must never
read as a pass", and D-01 says a partial run "checks only the entry it visits". A run that visits nothing checks
nothing and still prints GREEN. 24-01-SUMMARY records this as accepted threat T-24-04 because `npm run check` never
passes `--only`. The partial run is the mode a developer uses while closing an evasion in Phase 25, and that is when a
false GREEN costs most. The fix is two lines.
**Fix:** After argument parsing:
```js
if (only && !EVASIONS.some((e) => e.id === only) && !STAY_GREEN.some((e) => e.id === only)) {
  console.log(`SUMMARY: EVASIONS RED -- --only ${only} names no entry; nothing was run`);
  process.exit(1);
}
```
Also reject a bare `--only` with no id, which today falls back to a full run.

### WR-03: Two near-copy guards compare less than the code the copies share

**File:** `tools/evals/copies.test.ts:82-95`
**Issue:** D-03 says the guard for a near-copy "compares the shared part". Two groups compare only a slice of it:
- `extract-samples.mjs` compares only `const isDir` .. `let extracted = 0;` (red lines 29-102). The tail is also
  shared: the `extracted === 0` early exit, the `spawnSync("tsc", ...)` call and the exit-code handling (red lines
  159-180, refactor 153-174). It differs only in the `RED-SAMPLES` / `FWL-04` labels and one comment. Changing the
  exit-code handling in one copy (for example `result.status === 0` to `result.status !== 1`) leaves `copies.test.ts`
  green.
- `check-evals.mjs` compares only the marked sweep region. `fail()` (red 33-36, refactor 25-28) and clauses (1),
  (2) and (4) (red 60-89 and 122-129, refactor 46-75 and 88-95) are identical text in both files and outside every
  guard. The sweep calls `fail()`, so a one-copy change to `fail()` (for example dropping `process.exit(1)`) turns
  that workspace's sweep into a printer that never fails, and the region test stays green.
**Fix:** Widen each `shared` function to cover the whole shared code and normalize the per-workspace labels, for
example:
```ts
shared: (text) =>
  [region(text, 'const isDir', 'let extracted = 0;'), text.slice(text.indexOf('console.log(`extract-samples:'))]
    .map((part) => withoutLines(part, /^\s*\/\//).replaceAll(/RED-SAMPLES|FWL-04/g, 'LABEL'))
    .join('\n'),
```
Make the tail lookup throw when the marker is missing, as `region()` does. For `check-evals.mjs`, move `fail()` into
the marked region, or add a second marked region around `fail()` and clauses (1), (2) and (4). Add a probe row for
each new part.

### WR-04: The mutation filter and key leave out the workflow files that identity.test.ts reads

**File:** `.github/workflows/evals-mutation.yml:5-30, 110-119` (reader: `tools/evals/identity.test.ts:64-72, 109-111`)
**Issue:** The comment on line 5 says the filter lists "Every input the key step hashes, so a push that can change a
real-tree test's outcome starts a run", and this phase widened both lists to cover the files the touched tests read.
`identity.test.ts` also reads every `.github/workflows/*.yml` and `names-check.yml` specifically. Neither the push
`paths` (only `evals-mutation.yml`) nor the `git ls-files` key covers them. A push that changes only `evals-check.yml`
or `names-check.yml` starts no mutation run. A later run then reuses an incremental file keyed without them, so a
mutant whose status depends on workflow text can keep a stale result. The gap predates this phase, and the
`workflow_dispatch` milestone gate runs `--force`, which limits the damage. It is still an input the phase's "every
input" list misses.
**Fix:** Add `'.github/workflows/**'` to the push `paths` and `.github/workflows` to the `git ls-files -s --` list
(the key step already hashes `evals-mutation.yml` through the filter). Update the key comment to name the workflow
files.

### WR-05: JSON parsed into a declared type without a runtime check (lars-type-safety)

**File:** `tools/evals/identity.test.ts:138, 153`
**Issue:** `const marketplace: Marketplace = JSON.parse(...)` and `const plugin: { readonly name?: unknown } =
JSON.parse(...)` annotate an `any`. The lars-type-safety table lists exactly this pattern (`const x: T =
JSON.parse(raw)`) as an unchecked claim. `Marketplace.plugins` is typed `readonly PluginEntry[]`, so line 144 calls
`.map` on a value nothing has checked. These lines predate this phase, but they sit in a file the phase extended, and
the brief asks for JSON to be parsed through runtime checks. The phase's own new code, `copies.test.ts:140-158`, does
it correctly with `field()`, `Reflect.get` and `typeof`.
**Fix:** Parse into `unknown` and read through the same `field()` approach `copies.test.ts` uses, for example
`const marketplace: unknown = JSON.parse(read(...))`, then `field(marketplace, 'name')`, and `Array.isArray(plugins)`
before mapping. Moving `field()` into a small shared module both tests import avoids a second copy.

## Info

### IN-01: packageFindings treats a missing engines.node as a matching value and skips dependencies

**File:** `tools/evals/copies.test.ts:145-169`
**Issue:** If all three `package.json` files drop `engines`, every `node` is `undefined`, they match each other, and
the test passes. The rule "every tree runs on the same Node.js range" then holds without any range being checked.
Only `devDependencies` are compared. None of the trees has `dependencies` today, but one added later would not be
checked.
**Fix:** Add a finding when `typeof node !== 'string'`, and include `dependencies` in the version comparison.

### IN-02: The skill list counts any folder and nothing asserts it is non-empty

**File:** `tools/evals/identity.test.ts:11-14, 200-209`
**Issue:** `skills` is every directory under `plugins/tddux/skills`, whether or not it holds a `SKILL.md`. Claude Code
discovers a skill by its `SKILL.md`. A folder left behind in a local checkout (ignored files keep it alive after a
branch switch) fails the test locally. If the path ever resolved to an empty listing, `CHANGELOG.md names every skill
folder` and the README `skills.forEach` loop would pass with no assertions. The listing-place rows would still fail,
so this is not a silent pass for the suite as a whole.
**Fix:** Filter to `existsSync(join(dir, entry.name, 'SKILL.md'))` and add `assert.ok(skills.length > 0)` in a test
of its own.

### IN-03: The sweep's extension allowlist leaves tracked e2e files unchecked

**File:** `.claude/skills/tddux-refactor-workspace/check-evals.mjs:179` (same in red at 247)
**Issue:** `SUITE_SCAN_EXTS` is `.json` and `.md`, so three tracked files in refactor e2e folders get no ASCII or
email check: `e2e-nx/run-e2e.mjs`, `e2e-nx/selfcheck-code-review.mjs` and
`e2e-gilded-rose/golden-master/approvals.spec.ts.snap`. A prompt saved as `.txt` would also be skipped without a
warning. The comment says "a wider scope is the safe direction", but the extension filter narrows the scope.
**Fix:** Scan every file outside the skip folders and the skip names (the email and ASCII checks are cheap), or state
in the comment which tracked extensions are excluded and why.

### IN-04: The refactor workspace's eval JSON files get no email check

**File:** `.claude/skills/tddux-refactor-workspace/check-evals.mjs:22-23, 140-231`
**Issue:** Red runs `scanEmails` over `trigger-eval.json`, `d07-chunks/negatives.json`, `reciprocal-red.json` and
`evals.json` (red lines 303-309). Refactor now has `scanEmails` in scope but runs it only over the e2e folders, so its
committed `evals/*.json` files have no allowlist check. This is outside PORT-08's wording, but it is a one-line gap
that the shared region now makes easy to close.
**Fix:** After the end marker, add `scanEmails('trigger-eval.json', raw); scanEmails('d07-chunks/negatives.json',
specRaw);` and an `existsSync`-guarded scan of `evals/evals.json`.

### IN-05: A missing space in the tools/evals check script

**File:** `tools/evals/package.json:10`
**Issue:** `copies.test.ts &&node check-cases.ts` has no space after `&&`. Both sh and cmd.exe parse it, so it runs,
but it breaks the chain's formatting and any text match on ` && node `.
**Fix:** `copies.test.ts && node check-cases.ts`.

---

_Reviewed: 2026-12-09T19:10:23Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
