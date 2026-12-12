---
phase: 27-eval-harness-and-security-debt
reviewed: 2026-12-11T17:43:16Z
depth: standard
files_reviewed: 24
files_reviewed_list:
  - .github/workflows/evals-check.yml
  - .github/workflows/evals-mutation.yml
  - .github/workflows/names-check.yml
  - .github/workflows/workspace-mutation.yml
  - tools/evals/aggregate.ts
  - tools/evals/cases.ts
  - tools/evals/check-cases.ts
  - tools/evals/check-names.ts
  - tools/evals/check-skills.ts
  - tools/evals/eval.ts
  - tools/evals/grade.ts
  - tools/evals/guards.ts
  - tools/evals/names.ts
  - tools/evals/package.json
  - tools/evals/plugin-eval.ts
  - tools/evals/port-cases.ts
  - tools/evals/run-set.ts
  - tools/evals/slim.ts
  - tools/evals/spawn.ts
  - tools/evals/stage.ts
  - tools/evals/stryker.base.ts
  - tools/evals/stubs.ts
  - tools/evals/templates.ts
  - tools/evals/trace.ts
findings:
  critical: 1
  warning: 3
  info: 6
  total: 10
  necessity: 0
status: issues_found
---

# Phase 27: Code Review Report (part A: harness source and CI workflows)

**Reviewed:** 2026-12-11T17:43:16Z
**Depth:** standard
**Files Reviewed:** 24
**Status:** issues_found

## Summary

Scope: the non-test files of Phase 27 (base 09d1d8e9, head f2902dc0), each read against
`git diff 09d1d8e9..HEAD -- <file>` and its callers. `tools/evals/package-lock.json` is a lockfile and was left out
under the review rules. On request, the SEC-01 `-v2` suite files under `evals/tddux-apply/` were also read (IN-05).
Part B (test files) is reviewed separately.

What was checked and holds:

- **Zod parse path (HRN-07).** Every deleted hand check was compared with its schema. No validation was lost: the
  run-set, cell, recorded-cell, suite, recipe, recheck and verdict schemas enforce the same rules, and three are
  stricter (fixture top level, `readResultFacts` now requires the full result shape, `writeRecheck` now throws on a
  malformed recheck.json instead of merging into it). The stricter `resultSchema` was measured against all 684
  local recorded `result.json` files: all parse. Recipe key order (the template folder hash) is unchanged: the
  schema's shape order and its `default(null)` / absent-optional behaviour reproduce the old object exactly.
  `npmProject` and `mergeRecheck` keep key order on write-back. The `.nullable().catch(null)` pairs are needed by
  the types (`catch(null)` on a non-nullable schema does not type-check), so they are not dead code.
- **HRN-05 alias table.** Every committed pre-rename run set with local results plans and aggregates in process
  through `currentName` / `oldName` (baseline-22.1 456/464, pilot-22.1 58/58, repro-22.1 84/84,
  trace-graders-22.1 3/3). trace-graders-22.1 and rename-23.2-isolate re-render byte-identical to their committed
  RESULTS.md. repro-22.1 does not (CR-01).
- **HRN-02.** `forwardSlashes` resolves the path, so the `assertBelowRuns` prefix check cannot be passed with `..`
  segments in a recorded `started.json` cwd. The checkout is part of the run folder hash.
- **HRN-03.** `buildPlugin`'s catch keeps an existing `<dir>/plugin` only after a failed rename; that folder only
  appears through an atomic rename, so it is always complete.
- **SEC-02.** On this machine `Dirent.isSymbolicLink()` is true for a junction (measured), and both sides of the
  containment check go through `realpathSync.native`, so 8.3 names and junctions are handled. The gap is a link to
  the template root or one of its folders (WR-01), and the check and the copy are separate walks (IN-02).
- **SEC-03.** Every `npm ci` in `.github/workflows` carries `--ignore-scripts`.
- No `as` casts other than `as const`, no `any`, no non-null `!` in added lines. Braces on every control body.

How the findings were checked: the cpSync recursion (WR-01) and the repro-22.1 drop (CR-01) were reproduced with
probe scripts in the session scratchpad that import the harness modules and write nothing in the repository. No
Stryker, no full check, no `claude` command was run.

## Critical Issues

### CR-01: Re-aggregating a pre-rename run set silently drops recorded results whose case tags changed since

**File:** `tools/evals/run-set.ts:216-236`, `tools/evals/aggregate.ts:399-402`, `tools/evals/eval.ts:10-11,336`
**Issue:** HRN-05 makes old run sets readable, and the eval.ts usage text now tells the user to copy a recorded run
set and run `aggregate` on it again. `planRuns` selects each cell's cases by the tags in the *current working tree*
(`listCases(found)` then `selected(caseInfo, select)`), while the graders are read from the *recorded* cases tree.
`aggregate` then only reads results for planned runs (`plan.filter((run) => existsSync(resultPath(run.runDir)))`),
so a recorded `result.json` whose case no longer matches the tags is skipped without a word.

Measured on `evals/results/repro-22.1` (selects `trigger-lz-refactor` with `tags: ["rec-f23c7f8", "fire"]`):
4e9b39dc relabelled trigger-tddux-refactor-06/07/09 from `fire` to `quiet`, so the re-render plans 7 cases instead
of the 10 recorded ones. The arm reads `claude-opus-4-8: 21 runs` instead of 30, `skill-fired 17/21` instead of
23/30, and the reproduction row `refactor-recall` changes from `8/10 inside` to `6/7 inside`. The 9 run folders
`trigger-lz-refactor-{06,07,09}/run-{1,2,3}/result.json` exist on disk. `aggregate` writes RESULTS.md into the run
set folder (eval.ts:336), so running it in place replaces committed evidence with these numbers. The tag selection
predates this phase, but HRN-05 is what makes these run sets reachable.
**Fix:** Make `aggregate` refuse, or at least name, every recorded result the plan does not cover, so a changed
selection can never shrink a recorded figure without a word:

```ts
// aggregate.ts, before building rows
const planned = new Set(plan.map((run) => resultPath(run.runDir)));
const recorded = readdirSync(runSetDir, { recursive: true, encoding: 'utf8' })
  .filter((path) => /(^|[\\/])run-\d+[\\/]result\.json$/.test(path))
  .map((path) => resultPath(dirname(join(runSetDir, path))));
const outside = recorded.filter((file) => !planned.has(file));

if (outside.length > 0) {
  throw new Error(`${String(outside.length)} recorded results are outside the plan (their cases' tags or names changed since): ${outside.join(', ')}`);
}
```

The more complete fix selects cases from the recorded `casesTree` (the same tree `readRecordedGraders` already
reads) instead of the working tree.

## Warnings

### WR-01: copyTemplate recurses without bound through a link to the template root or one of its folders

**File:** `tools/evals/templates.ts:464-476`, `tools/evals/templates.ts:480-495`, `tools/evals/templates.ts:512-517`
**Issue:** `assertLinkInside` accepts a link whose real path equals the template root (`resolved !== root` lets it
through) or a folder that contains the link. The walk never enters a link, so `assertLinksInside` ends, and
templates.test.ts:964-970 pins that. But `copyTemplate` then calls `cpSync(..., { dereference: true })`, which
does enter the link and copies the folder into itself again and again. Measured with Node.js 26.13 and the same
cpSync options (`recursive`, `dereference`, a `filter`) on a junction `kata/root -> kata`: the copy went past 20
nested `root` levels before the probe stopped it. Without a stop it runs until ENAMETOOLONG or a full disk under
`D:/tmp/slim-claude-p/runs`. The comment at 478-479 ("a link loop cannot hold it up") is true for the walk only.
**Fix:** Refuse a link whose target contains the link, which covers the root and every folder above the link:

```ts
const parent = realpathSync.native(dirname(path));

if (resolved === parent || parent.startsWith(`${resolved}${sep}`)) {
  throw new Error(`${link} links to ${target}, a folder that holds the link; refusing to copy it`);
}
```

Then change the loop test to expect `copyTemplate` to throw for `root -> .` and `src/again -> src`.

### WR-02: buildTemplate deletes and replaces a live template folder that another run or checkout may be copying

**File:** `tools/evals/templates.ts:101-103`, `tools/evals/templates.ts:342-346`, `tools/evals/templates.ts:425-426`, `tools/evals/eval.ts:274`
**Issue:** HRN-02 gives each checkout its own run folder and HRN-03 makes the stage keep the first copy, but
templates are still shared: every checkout defaults to the same slim root (`D:/tmp/slim-claude-p`, eval.ts:274),
`templateDir` hashes only the recipe, and two checkouts whose overlay trees differ fail `sameRecipe` on each
other's marker. Each build then runs `rmSync(dir)` and `renameSync(tmp, dir)`. Two concurrent builds of the same
template (one checkout, or two) also both rename. A run in `copyTemplate` from `dir` while the other process runs
`rmSync(dir)` copies a partial tree or fails mid-copy. This is the F2/F3 race on the template folder, which this
phase left as it was (pre-existing code, same class of failure).
**Fix:** Put the overlay trees in the folder key and keep the first complete copy, as `buildPlugin` does:

```ts
// templateDir: hash JSON.stringify({ template, overlayTrees }) instead of the recipe alone
try {
  renameSync(tmp, dir);
} catch (error) {
  if (!sameRecipe(dir, template, overlayTrees)) {
    throw error;
  }

  rmSync(tmp, { recursive: true, force: true });
}
```

and drop the `rmSync(dir, ...)` before the rename.

### WR-03: Two files the harness writes itself fall back silently when they fail their schema

**File:** `tools/evals/slim.ts:90-94`, `tools/evals/stage.ts:115-123`
**Issue:**
- `readStarted` reads `started.json` through `slimStartedSchema.nullable().catch(null)`. `resumeSlimRun`
  (slim.ts:466-468) then uses `readStarted(...)?.cwd ?? computed.cwd`. A started.json that exists but does not
  parse makes resume silently use the computed folder. Since HRN-02 changed the hash key, that is never the folder
  a pre-HRN-02 run started in, so `claude --resume` starts in the wrong (usually missing or empty) folder, and the
  session is either not found or resumed somewhere it never worked. A missing file is a legitimate fallback; a
  corrupt one is not.
- `committedPluginEvalSuites` reads each committed suite.json through `suiteSchema.nullable().catch(null)`. The old
  code needed only `backend === 'plugin-eval'`; the strict schema now also rejects an unknown key, a bad
  `timeoutMinutes` or a `target` on a plugin-eval suite. Such a suite is silently left out of the staged cases tree
  and its runs fail later with a missing staged case, not with the suite's problem. check-cases reports the suite
  in CI, but `eval.ts run` stages from HEAD locally before CI has seen the commit.
**Fix:** Let a parse failure throw where the file exists, so the error names the file:

```ts
// slim.ts
return existsSync(file) ? readJson(file, slimStartedSchema) : null;

// stage.ts
return parseJson(git(repo, ['show', path]), suiteSchema, path).backend === 'plugin-eval';
```

## Info

### IN-01: Old-spelling detection is per run set and keyed only on the selected suite and case names

**File:** `tools/evals/run-set.ts:228-236`
**Issue:** `recordedOld` is true only when some selected suite or listed case name carries an old token. A
pre-rename run set whose cells select only suites without one (`advice-only`, `harness-probes`, `routing`,
`apply-loop`) gets current case names, although `advice-only`'s cases were recorded as `advice-only-lz-red` and so
on; such a run set would find none of its results and `run` would plan them as new paid runs. No committed run set
hits this today: every pre-rename one also selects a suite with an old token (checked across the 12 committed
run-set.json files).
**Fix:** Decide the spelling from the run set itself, for example from which spelling has run folders under
`<run set>/<arm>/<model>/`, or document the limit beside `recordedOld`.

### IN-02: The link check and the copy are two separate walks

**File:** `tools/evals/templates.ts:511-517`
**Issue:** `assertLinksInside(dir)` walks the template, then `cpSync` walks it again. A template rebuilt in
between (WR-02) is copied without a check, links followed. The window is small and needs WR-02's race.
**Fix:** Check each entry inside the cpSync `filter` (it already exists to force the JavaScript copy path): lstat
`src`, and run `assertLinkInside` when it is a link. That makes the check and the copy one walk, and keeps the
refusal before the entry is copied.

### IN-03: The marketplace schema comment overstates its per-field fallback

**File:** `tools/evals/check-names.ts:48-55`
**Issue:** "Each field falls back on its own, so one bad field hides no other" does not hold for `plugins`: one
entry that is not an object turns the whole list into `[]`. identity.test.ts and shipped-contract.test.ts still
fail, but on a missing tddux entry rather than on the malformed one.
**Fix:** Correct the comment, or parse entries one by one
(`z.array(z.unknown()).catch([]).transform((entries) => entries.flatMap(...safeParse...))`).

### IN-04: The names guard now installs the whole tools/evals dev toolchain on every push and pull request

**File:** `.github/workflows/names-check.yml:26-31`
**Issue:** check-names reaches Zod through `cases.ts`, `guards.ts` and `stage.ts`, so the job that used to run
with no install now runs `npm ci` of every tools/evals devDependency (Stryker, TypeScript, the Muir runners) on
every push and on fork pull requests, to use one package at run time. `--ignore-scripts` keeps install-time code
from running, so the added exposure is small, but the old-name guard now depends on that tree resolving and
installing.
**Fix:** Acceptable as is. To keep the guard lean, read the one manifest field it needs (`renames`) without Zod in
check-names.ts and keep Zod for the test-only schemas, or note the dependency in the workflow comment as done.

### IN-05: The v2 grants narrow edits but not what a session can run, and their parsing is not yet proven

**File:** `evals/tddux-apply/*-v2*/suite.json`, `tools/evals/slim.ts:43-55,61-68`
**Issue:** SEC-01 holds as specified (no bare `Edit` or `Write`, no npm rule, path-scoped `Edit(...)`, which
Claude Code applies to every file-editing tool). Two limits are worth recording next to it. First,
`Bash(npx vitest *)` together with `Edit(test/**)` or `Edit(app/**)` still lets a session run any Node.js code it
writes into a test with the user's full rights, so the grant narrows accidental edits, not what a session can
reach. Second, the v2 rules are the first in the repo with a space inside the parentheses, and they reach Claude
Code as one `--allowedTools` string (run-slim's slim-args.ts:307), so they depend on the CLI splitting that string
only outside parentheses. 27-10-SUMMARY records the bare `npx vitest` / `npm test` denial risk but not this one.
Either way a mistake fails closed (denied calls), so this is about trusting the next measured run, not about
security.
**Fix:** Before trusting the first measured v2 run, check that it has no denied `npx vitest` / `npx tsc` calls
(`raw/refused.txt`, the denied flag on its tool calls).

### IN-06: Test-only exports in production modules

**File:** `tools/evals/trace.ts:169-171`, `tools/evals/plugin-eval.ts:93`, `tools/evals/check-names.ts:48-58`
**Issue:** `slimOutput` is now only called by trace.test.ts (production reads `slimOutputSchema`), so it is a
second entry point into the same parse, where D-18 asked for one way to narrow. `pluginEvalStartedSchema` is read
only by plugin-eval.test.ts. `pluginManifestSchema` and the `name` / `description` / `plugins` fields of
`marketplaceSchema` are read only by identity.test.ts and shipped-contract.test.ts; check-names itself uses
`renames` alone.
**Fix:** Have trace.test.ts call `slimOutputSchema.parse` and delete `slimOutput`; consider moving the manifest
schemas the guard does not use next to the tests that read them.

---

_Reviewed: 2026-12-11T17:43:16Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
