---
phase: 25-red-workspace-port-and-routing-gate
fixed_at: 2026-12-09T23:51:25Z
review_path: .planning/phases/25-red-workspace-port-and-routing-gate/25-REVIEW.md
iteration: 1
findings_in_scope: 13
fixed: 13
skipped: 0
status: all_fixed
---

# Phase 25: Code Review Fix Report

**Fixed at:** 2026-12-09T23:51:25Z
**Source review:** .planning/phases/25-red-workspace-port-and-routing-gate/25-REVIEW.md (findings in 25-REVIEW-A.md and 25-REVIEW-B.md)
**Iteration:** 1

**Summary:**
- Findings in scope: 13 (CR-01, CR-02, WR-01..WR-09, plus part B IN-03 and IN-05)
- Fixed: 13
- Skipped: 0

Scope came from the orchestrator brief: critical and warning findings, plus part B IN-03 and IN-05. No file under
`plugins/` changed. The other twelve info findings stay open in the part files.

## Verification

Every fix ran in an isolated git worktree on a temporary branch: the changed test files with `node --test`,
`tsc -p tsconfig.tools.json` using the main checkout's TypeScript (only the expected Stryker-config import errors,
because the worktree has no `node_modules`), `node tools/check-rgr-routing.ts` (exit 0) and the evasion suite
(`0 OPEN ... 0 unexplained`). After the branch was fast-forwarded, the final checks ran in the main checkout:

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0 (636 tests pass; gate, evasions,
  variants, selfcheck, samples and check-evals GREEN).
- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0 (123 tests pass).
- `node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts tools/evals/port-cases.test.ts`:
  85 pass, 0 fail.
- Evasion suite at the end: `SUMMARY: EVASIONS GREEN -- 38 CAUGHT, 0 OPEN, 7 unclosable CEILING, 0 unexplained`.

Not run: Stryker and the full `npm --prefix tools/evals run check` (shared machine; CI runs them).

## Fixed Issues

### CR-01: The forward-handoff rule passes when no handoff exists

**Files modified:** `.claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.ts`, `.../routing-gate/handoffs.test.ts`, `.../tools/check-rgr-routing.evasions.ts`
**Commit:** 0da8caed
**Applied fix:** Added `handoffFloor` (tddux-red 1, tddux-tpp 0, tddux-refactor 0), the forward handoffs each
SKILL.md carries today. A row now passes only when every handoff names the next skill and the count meets the floor.
A floor-0 skill prints "no forward handoff carried today (floor 0), so nothing to hold" instead of a PASS that read
like a check. The test that pinned the hole now asserts that the floor holds and that a lost handoff fails
(`0 forward handoff(s) found; floor 1`). M11b turned out to be caught by the new rule and is now recorded as caught. A new M11c entry takes the
paraphrase ceiling: a second, wrong-target handoff in other words while the correct phrase stays.
Status: fixed: requires human verification (logic change).

### CR-02: The refactoring-ask rule exempts a branch that names tddux-refactor anywhere

**Files modified:** `.../routing-gate/claims.ts`, `.../routing-gate/claims.test.ts`, `.../tools/check-rgr-routing.evasions.ts`
**Commit:** 49c7c01e
**Applied fix:** The filter is now `b.destinations[0] !== "tddux-refactor"`, the same position the routing verdict
judges. The passing test fixture routes to tddux-refactor first. A new test fails the "tddux-red first, then
tddux-refactor" form. New evasion F4c is caught on the shipped tree and measured to evade the old rule.
Status: fixed: requires human verification (logic change).

### WR-01: Evasion `expect` labels a different rule's FAIL line can satisfy

**Files modified:** `.../tools/check-rgr-routing.evasions.ts`, `tools/evals/guard-controls.test.ts`
**Commit:** f2aff375
**Applied fix:** Each broad label now names the full label of its own rule, measured against the real FAIL lines
of each entry. M17 and M1 use the char cap label, M7b `sweep-rule citation PAIRS each ask`, M5 and M14
`non-step-1 router -- <surface> routes c6`, M2 `exhaustive -- refactor-step1 routes c9 -- residual-marked
branch(es)`, F1 and M12 `mode gate admission -- <surface>`, F7 `tie-break rules -- red-step1`, and M9
`corpus floor`. M17 named two rules, so M17b holds the single-axis rule on the same edit. The guard-controls
M14 anchor follows the new label in the same commit. The optional ` -- ` shape check was not added.

### WR-02: F5's closure reads only literal slugs before item 1

**Files modified:** `.../routing-gate/single-axis.ts`, `.../routing-gate/single-axis.test.ts`, `.../tools/check-rgr-routing.evasions.ts`
**Commit:** 643f46cf
**Applied fix:** The heading-region rule now also reads the step names (`red|green|refactor step`). The shipped
preambles carry none, so the gate stays green. New evasion F5b ("belongs to the refactor step") is caught. New
evasion F5c records the ceiling: a dispatch that names neither a skill nor a step. F5c has no tracking id, so its
`open` field reads `untracked`.
Status: fixed: requires human verification (logic change).

### WR-03: whole-skill single-axis prints PASS for an empty or unreadable SKILL.md

**Files modified:** `.../routing-gate/single-axis.ts`, `.../routing-gate/single-axis.test.ts`
**Commit:** a51ca1b2
**Applied fix:** When a SKILL.md has no `## ` section, the row fails with `no "## " section found in <file>`. A
test covers an empty file and a file whose headings are all demoted.

### WR-04: `firstAffirmedIndex` loops forever on a non-global RegExp

**Files modified:** `.../lib/routing/destinations.ts`, `.../lib/routing/destinations.test.ts`
**Commit:** 650c3507
**Applied fix:** The function throws `firstAffirmedIndex needs a global RegExp, got <re>`, and a test covers it.
No timeout was added to `spawnGate` (the review left that optional).

### WR-05: The evasion suite is 996 lines

**Files modified:** `.../tools/check-rgr-routing.evasions.ts`, `.../tools/check-rgr-routing.evasions.test.ts`, new `.../tools/evasions/{targets,shape,run,surface-entries,attack-entries}.ts` each with a `.test.ts`, `.claude/skills/tddux-red-workspace/package.json`, `.../stryker.config.ts`, `.../tools/workspace-layout.test.ts`, `.github/workflows/workspace-mutation.yml`, `tools/evals/guard-controls.test.ts`
**Commit:** fd6f1a65
**Applied fix:** The suite is split by concern. `targets.ts` names the files the entries edit. `shape.ts` holds the
entry shape and the pre-run checks. `run.ts` applies entries and prints verdicts. The entries live in two tables,
`surface-entries.ts` (233 lines) and `attack-entries.ts` (362 lines). The entry file (93 lines) keeps the nine
rules, the joined table and the command line. The moved code was diffed against the original. The only change in
it is one comment that used a banned word. `--list` and the full run were byte-compared before and after the split:
identical. The layout guard now covers the entry file and `tools/evasions/`. The Stryker config and the evasions CI
shard now name `tools/evasions/*.ts`. The check script runs the new tests, and the test list still equals the
test files on disk. guard-controls now edits the entry tables, where they live now. evals-mutation.yml already
covers `tools/**` and needed no change.

### WR-06: Planning ids, history and stale claims in the evasion suite's comments

**Files modified:** `.../tools/check-rgr-routing.evasions.ts`
**Commit:** 8084cbb5
**Applied fix:** The header now states nine rules (it said six). Rule 8 no longer claims an open entry gated on a
metered round. The re-anchoring stories, the review date, `.planning/` paths and OPEN-n/history notes are gone;
one-line anchor reasons stay. The change touches comments only, and the printed output is unchanged. Printed
`open` and ceiling strings (part A IN-02 and IN-03) were out of scope and are unchanged.

### WR-07: `parsedOf` re-parses a surface that `buildContext` always parsed

**Files modified:** `.../routing-gate/context.ts`, `.../routing-gate/context.test.ts`
**Commit:** 0eaf16b4
**Applied fix:** `parsedOf` returns the parse `buildContext` already made and throws
`surface <id> is not one of the gate's declared surfaces` for any other surface. The test asserts both legs.
Status: fixed: requires human verification (necessity finding; removes a fallback).

### WR-08: Nothing ties the Workspace mutation CI shards to the source tree

**Files modified:** `.../tools/workspace-layout.test.ts`, `.github/workflows/workspace-mutation.yml`
**Commit:** e83f8fa5
**Applied fix:** `redSrcShards` reads every red `config: src` row of the workflow, in block or flow style.
`shardFindings` expands each row's `mutate` the way Stryker does (positive patterns, then `!` exclusions, using
`path.matchesGlob`) against the walked sources. It requires exactly one row per source and reports a row with no
list. Fixture tests cover an unlisted file in a new subfolder, a file in two rows, an excluded file and a row
without a list. Measured: a planted `tools/foo/bar.ts` failed the real-tree test with
`tools/foo/bar.ts: mutated by 0 red src shard(s) in CI, expected exactly 1`, and the test passed again once the
plant was removed. The workflow comment now names the guard.

### WR-09: Planning ids survive in the comments of four ported files

**Files modified:** both workspaces' `check-evals.ts` and `extract-samples.ts`, `.../tools/workspace-layout.test.ts`
**Commit:** 881374d5
**Applied fix:** Each comment keeps its reason and loses the id. The shared comment in both `extract-samples.ts`
copies changed the same way in one commit (`copies.test.ts` passes). The red layout guard now runs the planning-id
scan over every red workspace source, not only the split list; the 500-line bar still applies to the split list
only. Measured: with the old red `check-evals.ts`, the widened scan reports `check-evals.ts:2: planning id EVL-01
in a comment`. The refactor workspace has no layout guard, so nothing guards its two files yet.

### B IN-03: Stale script names in edited docs and comments

**Files modified:** `.../e2e-rgr-routing/RUN-GATE.md`, `.../e2e-rgr-routing/suite.json`, `.../tools/grading/grade.ts`, `.../tools/grading/artifact.ts`
**Commit:** f171606c
**Applied fix:** The three missing `--selfcheck` commands are out of the battery. The note under it names the
commits that retired them (70db6a1, f814630, 076e05b). `name_note` now says `check-evals.ts`. The two grading
comments no longer name `merge-judge.mjs`.

### B IN-05: Missing space in port-cases.test.ts

**Files modified:** `tools/evals/port-cases.test.ts`
**Commit:** 62b16ae4
**Applied fix:** `Array.from({ length: 10 }, (_, i) => ...)`.

## Notes

- The guard-controls anchor that WR-01 broke was folded into the WR-01 commit with a fixup and autosquash on the
  unpushed temporary branch. The WR-01 commit message does not mention that file.
- REVIEW-FIX.md is left uncommitted: the gsd-code-fixer definition leaves that commit to the orchestrator, although
  the brief asked for it.

---

_Fixed: 2026-12-09T23:51:25Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
