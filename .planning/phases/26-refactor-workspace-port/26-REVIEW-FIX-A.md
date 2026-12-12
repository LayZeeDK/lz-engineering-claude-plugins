---
phase: 26-refactor-workspace-port
part: A
fixed_at: 2026-12-11T00:55:00Z
review_path: .planning/phases/26-refactor-workspace-port/26-REVIEW-A.md
iteration: 1
findings_in_scope: 2
fixed: 2
skipped: 0
status: all_fixed
---

# Phase 26: Code Review Fix Report (part A, refactor workspace port)

**Fixed at:** 2026-12-11T00:55:00Z
**Source review:** .planning/phases/26-refactor-workspace-port/26-REVIEW-A.md
**Iteration:** 1

**Summary:**
- Findings in scope: 2 (WR-01, WR-02; scope critical_warning, the eight Info findings stay open in REVIEW-A.md)
- Fixed: 2
- Skipped: 0

## Fixed Issues

### WR-01: The compiler fence check misses a constructor shown outside its class, which the deleted tokenizer caught

**Files modified:** `.claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.ts`,
`.claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.test.ts`
**Commits:** b2cf19e4 (fix), 9de72ed1 (test correction found by the mutation run)
**Applied fix:** A new `compiledCode` step wraps a fence in `class Fence { ... }` before compiling when the fence has
no `class ` text and some line opens (after indentation) with `constructor(`. The class opens on the fence's first
line, so finding line numbers do not move. Only such fences are wrapped, because a probe on `ts` fences showed that
inside a class body an export assignment (`export = 5`) no longer raises TS1294, while enum, namespace,
`import = require`, a type assertion and parameter properties still do. Tests came first: the bare-constructor fence
(a leading comment line, an indented constructor, a following member) is reported on its constructor line; an
export assignment in a fence with no constructor, and one after a class with a constructor, are still reported. The
first version of that guard test used a type assertion alone, from a probe that had run as `tsx` (where `<number>w`
is JSX); the local Stryker run showed three survivors (wrap every fence), and 9de72ed1 swapped in the export
assignment and corrected the code comment. The reviewer's probe now reports all nine fences (eight before). The
real tree is unchanged: `erasable-fences: 287 fence(s) compiled, 0 TS1294 finding(s)`.

### WR-02: Malformed runner arguments are accepted without an error, and `--runs --dry-run` starts paid sessions

**Files modified:** `.claude/skills/tddux-refactor-workspace/e2e-nx/args.ts`,
`.claude/skills/tddux-refactor-workspace/e2e-nx/args.test.ts`,
`.claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.ts`,
`.claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.test.ts`
**Commit:** 7d7927f7
**Applied fix:**
- `parseArgs` first scans for a value flag (`--mode`, `--arm`, `--prompt`, `--run`, `--runs`, `--cwd`, `--suite`)
  with nothing after it, an empty value or a value starting with `--`, and returns `<flag> needs a value`. So
  `--runs --dry-run` is an error and never a paid run, and a bare `--suite` or `--cwd` no longer falls back.
- `--runs` takes only a positive integer (`--runs must be a positive integer, got <value>`); `abc`, `0` and `2.5`
  are rejected, as `--run` already rejected them.
- `main` parses the arguments before it loads the suite, and a suite that fails to load (a missing folder) exits 2
  with `cannot load suite <dir>: <error>` and the usage line, not a stack trace with exit 1.
- Tests: every value flag bare, before `--dry-run` and with an empty value; the three bad `--runs` values; and in
  `run-e2e.test.ts`, `--arm both --runs --dry-run`, a bare `--cwd`, `--runs abc`, a missing `--suite` folder and a
  bare `--suite` each exit 2 with the usage line and start nothing (CLAUDE_BIN points at a never-created path in the
  test's temp folder, PATH holds only an empty folder).
- Behaviour that changed on purpose: a bare `--mode`, `--arm`, `--run`, `--prompt` or `--cwd` used to give
  `got undefined`, `unknown arm: undefined`, `got NaN`, an empty prompt name or no cwd; each now gives
  `<flag> needs a value`. The old tests that pinned those fallbacks were replaced.

Not fixed with it: IN-03 (`--mode apply --synthetic-base`). Rejecting it in `parseArgs` would leave the
`!args.syntheticBase` operand in `run-e2e.ts` main unreachable, so the fix also has to change `main`; it fails closed
and spends nothing today, so it stays an open Info finding.

## Verification

All gates ran in the main checkout (`workflow.use_worktrees` is not set; the brief named the main checkout, and the
hand-made worktree has no `node_modules`), so the numbers reproduce from the tree at 9de72ed1.

- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0 (tsc, all 29 test files, every
  checker; `287 fence(s) compiled, 0 TS1294 finding(s)`).
- `node .planning/phases/26-refactor-workspace-port/baseline/capture.ts --check .../baseline/ported`:
  `capture: 40 same, 0 differ`. No fix changed a captured output.
- Mutation (local, targeted, `stryker.config.ts` with `--mutate`, concurrency 8, under the shared-machine lock as
  owner `tddux-26-fix-a`): part 1 `tools/lib/erasable-fences.ts,e2e-nx/args.ts` gave args.ts 100.00 (157 killed,
  9 timeouts) and erasable-fences.ts 95.89 (3 survivors on the wrap condition, fixed by 9de72ed1); part 2
  `e2e-nx/run-e2e.ts,tools/lib/erasable-fences.ts` gave 100.00 for both (run-e2e.ts 86 killed; erasable-fences.ts
  72 killed, 1 timeout). Each part took about 4 minutes. The Workspace mutation workflow in CI stays the done-check
  for the `src` row.

---

_Fixed: 2026-12-11T00:55:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
