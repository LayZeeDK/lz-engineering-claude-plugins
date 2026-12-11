---
phase: 26-refactor-workspace-port
part: A
reviewed: 2026-12-11T00:37:59Z
depth: standard
diff_base: 8ec24bc2
files_reviewed: 63
files_reviewed_list:
  - .claude/skills/tddux-refactor-workspace/check-evals.test.ts
  - .claude/skills/tddux-refactor-workspace/check-evals.ts
  - .claude/skills/tddux-refactor-workspace/e2e-gilded-rose/README.md
  - .claude/skills/tddux-refactor-workspace/e2e-nx/README.md
  - .claude/skills/tddux-refactor-workspace/e2e-nx/args.test.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/args.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/arms.test.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/arms.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/command.test.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/command.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/output.test.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/output.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.test.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/run-loop.test.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/run-loop.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/suite.test.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/suite.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/synthetic-base.test.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/synthetic-base.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/transcript.test.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/transcript.ts
  - .claude/skills/tddux-refactor-workspace/e2e-reference/README.md
  - .claude/skills/tddux-refactor-workspace/extract-samples.test.ts
  - .claude/skills/tddux-refactor-workspace/extract-samples.ts
  - .claude/skills/tddux-refactor-workspace/grading/head-to-head/summary.template.json
  - .claude/skills/tddux-refactor-workspace/package.json
  - .claude/skills/tddux-refactor-workspace/stryker.config.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-backing.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-backing.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-catalog.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-catalog.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-crossrefs.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-crossrefs.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-functional.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-functional.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-gof.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-gof.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-kerievsky.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-kerievsky.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-no-new-js.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-no-new-js.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-principles.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-principles.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-smells.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-smells.ts
  - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
  - .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.ts
  - .claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.ts
  - .claude/skills/tddux-refactor-workspace/tools/lib/report.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/lib/report.ts
  - .claude/skills/tddux-refactor-workspace/tools/lib/section-body.ts
  - .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.ts
  - .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts
  - .claude/skills/tddux-refactor-workspace/tsconfig.json
  - .claude/skills/tddux-refactor-workspace/tsconfig.tools.json
findings:
  critical: 0
  warning: 2
  info: 8
  total: 10
  necessity: 1
status: issues_found
---

# Phase 26: Code Review Report (part A, refactor workspace port)

**Reviewed:** 2026-12-11T00:37:59Z
**Depth:** standard
**Files Reviewed:** 63
**Status:** issues_found

## Summary

Scope: the 63 files of the tddux-refactor-workspace port (`git diff 8ec24bc2..HEAD`), read as they stand now. Each
ported checker and runner module was compared against its deleted `.mjs` original at `8ec24bc2`
(`git show 8ec24bc2:<path>`).

The simplifications made during the mutation work hold up on real inputs. These forms were traced against the
originals and agree on every input that occurs: the Applicability selector `\s*\n` versus the old `\s*$\r?\n+`; the
`run.includes(fence)` fence close; the leaf-name `replace('#','')` form; the `served.length === 0` one-to-one test
(no idiom has exactly one served pattern); the `'\n'` topic split; `sectionBody` `^##\s`; the `[^\x00-\x7f]` offset
in check-evals; the hygiene quote length; and transcript, output and suite parsing. In synthetic-base.ts, dropping
`read-tree --empty` is safe because the index file name is new on each call. Dropping `worktree prune` only loses
the cleanup of leftovers from earlier crashed runs (IN-07). Every `Stryker disable` reason in scope was checked
against the mutator it disables, and each one is correct.

Spend safety: every test that reaches a spawn passes a claude path that does not exist (`run-loop.test.ts:37-61`)
or sets `CLAUDE_BIN` to one with PATH cut down to an empty folder (`run-e2e.test.ts:67-81`). The dry-run leg with
`CLAUDE_BIN=''` cannot resolve a binary, and if a mutant flipped the dry-run branch, `resolveClaude` would throw.
Nothing in the tests calls `main()` in-process. The `--dry-run` path makes no spawn; it only writes a loose
`commit-tree` object into the borrowed repository, which the code already documents. The CLI parser still has one
way to start paid sessions by mistake (WR-02).

No casts other than `as const`, no `any`, no non-null `!`, no braceless control body and no UPPER_SNAKE const were
found in any source or test. `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` exited 0 (run
once).

Two problems need fixing. The compiler-based fence check misses a case the deleted tokenizer caught (WR-01). The
runner accepts several malformed arguments without an error, contrary to D-20, and one of them can turn an intended
dry run into paid sessions (WR-02).

Necessity rubric (`necessity-review.md`) read and applied; one Info finding (IN-08).

## Warnings

### WR-01: The compiler fence check misses a constructor shown outside its class, which the deleted tokenizer caught

**File:** `.claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.ts:99-139` (replaces the deleted
`tools/check-erasable-ts.ts`, `findParameterProperties` at `8ec24bc2`)
**Issue:** D-13 and D-18 say the compiler takes over from the tokenizer and that "no fence loses coverage". The old
tokenizer matched `\bconstructor\s*\(` anywhere in a fence, class or no class, and flagged a parameter with a
modifier. The compiler parses a fence that shows only the constructor, outside a class body, as a call expression.
That is a syntax error, not TS1294, so the TS1294 filter drops it. A probe through `erasableFences` on a temporary
`plugins/a.md` (written to the scratchpad; nothing in the repo changed) showed this. Nine fences went in:
`enum`, `namespace`, `import = require`, `export =`, `<T>x` and three class-wrapped parameter properties were
reported. The fence `constructor(private readonly x: number) {}`, a common shape for a refactoring snippet, was not.
So a shipped example of that shape passes the check, yet it still cannot run under Node.js type stripping once
pasted into a class. The current tree has no such fence (0 findings on 287 fences), so this gap has not been hit
yet.
**Fix:** Close the gap in one of two ways. Either wrap each fence in a class body before compiling when it opens
with a bare `constructor(` member, or keep a narrow syntactic pass beside the compiler for parameter properties
outside a class. Add a fixture beside the two D-13 fixtures in `erasable-fences.test.ts`:

```ts
test('a parameter property in a constructor shown without its class is reported', (t) => {
  // fence body: constructor(private readonly x: number) {}
  // expect one finding on the constructor line
});
```

### WR-02: Malformed runner arguments are accepted without an error, and `--runs --dry-run` starts paid sessions

**File:** `.claude/skills/tddux-refactor-workspace/e2e-nx/args.ts:33-38, 72-85`; `e2e-nx/run-e2e.ts:116`
**Issue:** D-20 says every argument error exits 2 with the usage line. A probe of `parseArgs`/`argVal` shows
several cases that do not:
- `--runs abc`, `--runs 0` and a bare `--runs` all become `runs: [1]` (the loop `k <= NaN` adds nothing, and the
  empty list then defaults to `[1]`). `--runs 2.5` becomes `[1, 2]`. `--run 0` is rejected, so the two flags check
  the same input differently.
- `--runs --dry-run` reads `--dry-run` as the count, so `dryRun` stays false and the run spends. For example,
  `node run-e2e.ts --arm both --runs --dry-run` is meant to print a plan but starts two paid `claude -p` sessions.
- A bare `--cwd` gives `cwd: null`. A bare `--suite` silently falls back to the nx suite (`argVal` returns the
  default), so a run meant for another suite spends on the wrong one.
- `--suite <missing dir>` throws from `loadSuite` in `main` (`run-e2e.ts:116`) before `parseArgs` runs. It exits
  1 with a stack trace, not 2 with the usage line.

The parser in the deleted `run-e2e.mjs` had the same gaps, so the port preserved them rather than adding them.
They still contradict D-20, and this parser guards a paid runner.
**Fix:** Reject a value-taking flag whose value is missing or starts with `--`, and validate `--runs` the way
`--run` is validated:

```ts
const value = (flag: string): string | ArgsError =>
  argv[i + 1] === undefined || String(argv[i + 1]).startsWith('--') ? { error: `${flag} needs a value` } : String(argv[++i]);
// --runs: const n = Number(v); if (!Number.isInteger(n) || n < 1) return { error: `--runs must be a positive integer, got ${v}` };
```

In `main`, parse the arguments before `loadSuite`, and turn a suite that fails to load into `usageError(...)`.
Add an `args.test.ts` case for each line above, and a `run-e2e.test.ts` case asserting that `--runs --dry-run`
exits 2 and starts nothing.

## Info

### IN-01: The workspace has three fence grammars that do not agree

**File:** `tools/lib/catalog-walk.ts:24` (fence only at column 0); `extract-samples.ts:70-74` (0-3 leading spaces,
info split on whitespace); `tools/lib/erasable-fences.ts:40-62` (any indentation, language read as `[\w+-]*`, so
`ts{1,3}` counts as `ts`)
**Issue:** D-12 gives walking the catalog one owner, yet the three fence parsers differ. An indented fence inside a
list item is a fence to erasable-fences and not to `collectH1Lines`, so a `# comment` inside it counts as a level-1
heading. A `ts{1,3}` fence is compiled by the erasable pass but is not extracted as a sample. Per the 26-18
deviation note, a marker followed by U+2028 or a lone CR opens a fence in erasable-fences but not in extract-samples.
None of these shapes occurs in the tree today.
**Fix:** Move one `fenceOf`/`tsFences` into `catalog-walk.ts` and have all three call it, or record the
deliberate differences next to each parser.

### IN-02: `resolveClaude` turns an empty PATH entry into a lookup in the current folder, and a test pins it

**File:** `e2e-nx/command.ts:44-58`; `e2e-nx/command.test.ts:200-212`
**Issue:** An empty PATH segment (an unset PATH, a `;;` or a trailing `;`) gives `path.join('', 'claude.exe')`,
a bare name, which `existsSync` checks against the current folder. That lets a binary planted in the current folder
be picked. Without a separator, `spawnSync` then searches PATH, not the current folder, so the binary that was
resolved and the one that starts can differ. The deleted `.mjs` behaved the same way. The new test makes the
behaviour look intended.
**Fix:** Skip empty PATH segments (`dirs.filter((dir) => dir !== '')`) and return `path.resolve(full)`, then
update the test to expect the throw.

### IN-03: `--mode apply --synthetic-base` is accepted but can never run

**File:** `e2e-nx/run-e2e.ts:139`; `e2e-nx/run-loop.ts:51`
**Issue:** `main` lets apply mode run without `--cwd` when `--synthetic-base` is given. The cell then runs in the
review worktree, whose HEAD sits on the synthetic empty root, a history unrelated to `applyBase`.
`git rev-list <applyBase>..HEAD` is never empty there, so `resetForApply` always refuses, after the worktree was
built. This fails closed and spends nothing, but the path is dead. The old code behaved the same way.
**Fix:** Reject `apply` together with `--synthetic-base` in `parseArgs` with exit 2, or document the combination as
unsupported.

### IN-04: Docs next to the edited lines still name retired scripts

**File:** `e2e-reference/README.md:76-77` (`grade-reference.mjs`, deleted in 6a2f9af3);
`grading/head-to-head/summary.template.json:16` (says `comb/passAtK/passHatK` live in `run-e2e.ts`; they are now in
`e2e-nx/output.ts`)
**Issue:** This phase edited the lines right beside these, so the stale names now read as current.
**Fix:** Point the README at the current grading entry, or mark those lines as historical, and name `output.ts` in
the template.

### IN-05: check-gof and check-extra-patterns repeat the same contract code

**File:** `tools/check-gof.ts:89-159`; `tools/check-extra-patterns.ts:44-104`
**Issue:** The five-section contract, the Example-fence check, the empty-Consequences check, the scaffold check and
the Applicability mirror are line-for-line copies; the two differ only in the Singleton and Away assists. A fix to
one copy (for example the selector regex the 26-15 simplification changed in both) has to be repeated by hand.
**Fix:** Export one `patternLeafContract(name, leaf, readmeRows)` from a shared module and add the GoF-only assists
in check-gof.

### IN-06: The tests that commit in scratch repositories inherit the developer's global git config

**File:** `e2e-nx/run-loop.test.ts:17-27`; `e2e-nx/run-e2e.test.ts:16-27` (also `synthetic-base.test.ts`)
**Issue:** These tests pin author, committer and dates, but not the config. A global `commit.gpgsign=true`, a
`core.hooksPath` or `init.templateDir` hooks would make `git commit` or `git commit-tree` prompt, fail or run hooks
inside the test.
**Fix:** Also set `GIT_CONFIG_GLOBAL` to an empty temp file (or the null device) and `GIT_CONFIG_NOSYSTEM=1` in
the env blocks.

### IN-07: Teardown ignores git failures, and the end-of-run line claims a clean teardown regardless

**File:** `e2e-nx/synthetic-base.ts:121-124`; `e2e-nx/run-loop.ts:316`
**Issue:** `teardown` calls `git` without checking its status. A Windows file lock held by a surviving grandchild,
which `endSession` itself documents, can make `worktree remove` fail; `branch -D` then fails too, because the
branch is still checked out. The runner prints "Borrowed repo torn down (worktree + review-* branch removed)"
anyway. With `worktree prune` gone, nothing cleans up entries left by an earlier crashed run either.
**Fix:** Collect the teardown statuses and print a warning naming any leftover worktree or branch. Optionally put
`git worktree prune` back as a best-effort first step.

### IN-08: Impossible-state guard: the protected-branch check on a generated review branch name

**File:** `e2e-nx/synthetic-base.ts:81-85`
**Category:** necessity
**Issue:** `branchName` is `review-<target>-<pid>-<Date.now()>`, built one line earlier. It can only equal a
protected branch if a suite's `protectedBranches` lists that exact pid and millisecond. The defaults are `main` and
`master` (`suite.ts:138`), and no committed suite lists a `review-*` name. The test reaches this branch only by
mocking `Date` to 1234. This is a judgment call, because `suite.json` is input that is technically open-ended.
**Fix:** Remove the check, or keep it and note that it is a guard against a deliberately hostile suite file.

---

_Reviewed: 2026-12-11T00:37:59Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
