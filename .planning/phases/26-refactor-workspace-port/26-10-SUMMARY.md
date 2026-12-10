---
phase: 26-refactor-workspace-port
plan: 10
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, builders, node-test]
requires: [26-09]
provides:
  - "the red `builders` Workspace mutation row (variants/*.ts, treatment/*.ts, tools/check-variants.ts) at score 100 (run 48499508029 on 210e2eb1)"
  - "exact-tree tests: both variant trees and both lever trees compared file by file with the shipped tree and the inserted text written out"
affects: [26-11, 26-12, 26-13, 26-14, 26-15, 26-16, 26-17, 26-18]
requirements-completed: [PORT-02]
tech-stack:
  added: []
  patterns:
    - "a builder's fail-closed guards become testable by passing the source tree and the repo root as parameters, then building a five-file source tree in-process"
    - "a post-build check moved into a function that returns the line main prints: removing the call removes the line, so the exact-stdout test kills it, and the function's own test reaches its failure"
    - "an equivalent mutant on a redundant operand or index is removed by simplifying the code (basename-only destination check, [0] instead of at(0), === -1) rather than disabled"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-10-SUMMARY.md
  modified:
    - .github/workflows/workspace-mutation.yml
    - .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-red-workspace/variants/build-variants.ts
    - .claude/skills/tddux-red-workspace/variants/build-variants.test.ts
    - .claude/skills/tddux-red-workspace/treatment/build-treatment.ts
    - .claude/skills/tddux-red-workspace/treatment/build-treatment.test.ts
decisions:
  - "both builders export buildVariant with the source tree as a parameter; main passes the shipped tree and the repo root, so the built trees and printed lines are unchanged"
  - "the destination guard's second check is `path.basename(dest) !== outName`: a resolved path ends in outName only when outName is one plain folder name, so the old parent-is-out operand was implied and its mutant equivalent; the message is unchanged"
  - "deleteSection's post-assert was deleted: its pre-assert finds the heading exactly once and the delete removes that line, so the post-assert could never fail"
  - "main's post-build checks in build-variants and the distinct-arms check in build-treatment moved into exported functions that return their OK line"
  - "check-variants.ts needed no change: it was already at 163 killed, 0 survivors in the rest row"
metrics:
  duration: "~1h25m (about 50 minutes of it one CI round)"
  started: 2026-12-10T07:20:00Z
  completed: 2026-12-10T08:46:00Z
  tasks: 3
  files: 6
actuals:
  tokens: 15600
  tasks: 3
  commits: 7
plan_head_before: e1f4f30efe4473a7a4ca16785fcfe4505ed7afbf
plan_head_after: 7e1aeeb939b93aeef38363446e7a07278417bb3d
coverage:
  - deliverable: "red builders row concludes success at 100 on the plan's last code commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48499508029 --json jobs | tddux-red-workspace src builders -> success; log: Final mutation score of 100.00", status: pass }
  - deliverable: "each source in exactly one red row"
    human_judgment: false
    verification:
      - { kind: test, ref: ".claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts#every red workspace source is mutated by exactly one src shard", status: pass }
  - deliverable: "no test-code survivor in a red test file this plan touched"
    human_judgment: false
    verification:
      - { kind: command, ref: "jq over mutation-report-tddux-red-workspace-test-code-all of run 48499508029: only tools/lib/package-links.test.ts:342", status: pass }
  - deliverable: "rows earlier plans closed still green; Evals check, Evals mutation, Names check green"
    human_judgment: false
    verification:
      - { kind: command, ref: "red src evasions and refactor test-code all success in 48499508029; runs 48499507995, 48499508000, 48499508076 success on 210e2eb1", status: pass }
  - deliverable: "printed outputs unchanged"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ", status: pass }
---

# Phase 26 Plan 10: red builders row to mutation score 100 Summary

The variant and treatment builders got their own red `builders` row, and it reached 100.00 in the first CI round
(run 48499508029). At the start these files held 274 of the red rest row's survivors and no-coverage mutants
(build-variants 185, build-treatment 89; check-variants already had none). The tests now compare each built tree file
by file with the shipped tree, with the inserted rationale, pointer, forcing and taxonomy text written out in the
test, and they compare the builders' full stdout. Each fail-closed guard is reached in-process on a five-file source
tree. One reasoned Stryker disable covers the one mutant left that no output can show.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Open the `builders` row, kill the build-treatment survivors | 00d453d2 | new row, layout guard updated, build-treatment pinned |
| 2 | Kill the build-variants and check-variants survivors | 210e2eb1 | build-variants pinned; check-variants needed nothing |
| 3 | Push, read the row, iterate to 100 | (no commit) | round 1: builders 100.00, `success` |

## Survivor groups and what killed them

Baseline (run 48489746985, red rest row): build-treatment 57 survived + 32 no coverage, build-variants 121 + 64.

- **Inserted text (StringLiteral):** variant B's rationale, variant C's three pointer runs and the forcing block die
  in the exact-tree legs. The two child-process success tests compare every file of out/tddux-variant-b,
  out/tddux-variant-c, out/tddux-treatment and out/tddux-forcing with the shipped tree plus the expected edit.
- **Section and run arithmetic:** the `slice` bounds, the `startsWith('## ')` section end and the `next === -1`
  fallback die in in-process tests on a small source. These cover a section in the middle and at the end of the file,
  and a run at the very end. CRLF splitting dies through the same tree comparison.
- **Fail-closed guards (NoCoverage):** every guard message is now asserted exactly. These are the destination
  guards (`../../x`, `..`, `a/../b`), the smuggled taxonomy, a missing copied skill or manifest, a `null` manifest,
  a wrong marker count, two anchors, a taxonomy copy in the active tree, each addFile, replaceSection, deleteSection
  and replaceRun failure, the missing target, and the delta mismatch.
- **Delta matching:** sort, join and the added/removed/edited branches die through crafted `before` maps. Two removed
  entries come in reverse order, an added manifest and an edited file give expected lists, and a mismatch with two
  expected and two actual entries shows both separators.
- **main's post-build checks:** moved into `untouchedLine`, `distinctLine`, `sharedTableLine`, `stagingLine` and
  `frontmatterLines` (build-variants) and `distinctArmsLine` (build-treatment). Each has its own failing-input test,
  and main prints what they return, which the exact-stdout leg checks.
- **Other:** `rmSync`'s `recursive: true` dies on a rebuild over a stale nested file. `hashTree`'s `isFile()` branch
  dies on a junction, which a file read would follow into a folder. Empty frontmatter (`---\n---`) kills the
  `indexOf('---', 1)` start. The `[ERROR]` exit-2 path dies on an unparsable manifest in a child run.

## Equivalent mutants removed by simplifying (no disable)

- `lastTwo[0] !== 'out' || lastTwo[1] !== outName` became `path.basename(dest) !== outName` in both builders. The first
  operand was implied by the second, so its mutant could not change any outcome. The message is unchanged.
- `at.at(0)` became `at[0]` (sectionRange, replaceRun, the treatment anchor): `at(-1)` read the same one-element array.
- `closeAt < 0` became `closeAt === -1`: `indexOf(..., 1)` never returns 0.
- runIndexes dropped `i + run.length <= lines.length`, because `lines[i + k]` past the end is undefined and never
  equals a wanted line.
- `isRecord(manifest) ? manifest['name'] : undefined` became `Reflect.get(Object(manifest), 'name')`. JSON primitives
  have no `name`, so the `typeof` operand was equivalent.
- The frontmatter line reads `distinct[0]` once the set has one entry: `join('')` on one entry ignored its separator.
- deleteSection's post-assert was deleted (see decisions). The header comment now says why no post-assert is needed.

## Stryker disable comments added

| File:line | Mutator | Reason (as written) |
|-----------|---------|---------------------|
| variants/build-variants.ts:572 | StringLiteral | main prints this id only when the shipped tree equals a generated SKILL.md or differs in frontmatter, and every variant edits each SKILL.md body (its declared deltas) and no frontmatter line |

That line holds only the `'variant-a'` literal and `sourceDir`, so no killable sibling mutant is hidden. Thresholds,
`mutate` patterns and the check chain are unchanged. The rest row's patterns lost exactly the files the builders row
gained, and the layout guard proves each source sits in one row.

## CI rounds

| Round | Commit | Workspace mutation run | Builders score | Survived / NC |
|-------|--------|------------------------|----------------|---------------|
| baseline (in rest row) | 79d28274 | 48489746985 | n/a | 178 / 96 (builders' files) |
| 1 | 210e2eb1 | 48499508029 | 100.00 (success) | 0 / 0 (455 killed in build-variants, 254 build-treatment, 163 check-variants; 1 ignored) |

Other workflows on 210e2eb1: Evals check 48499507995, Evals mutation 48499508000 and Names check 48499508076, all
`success`. In 48499508029, red src evasions and refactor test-code all are `success`. Red test-code all is at 99.89, and
its one survivor is tools/lib/package-links.test.ts:342, which predates this plan. The other failing rows (red rest,
references, routing, gate, grading; refactor rest, catalog, links, e2e) belong to later plans and failed before.

**Red rest row for plan 12:** 75.26, with 282 survived and 153 no coverage (435) over check-evals, extract-samples,
grade-routing, selfcheck-routing and tools/ files. Before the split it held 709.

### Red row durations in round 1 (job start to end)

| Row | Plan 09 round 3 | This round |
|-----|-----------------|------------|
| red src rest | 33m41s | 15m58s |
| red src builders | (in rest) | 13m30s |
| red src references | 5m41s | 4m05s |
| red src routing | 32m46s | 26m29s |
| red src gate | 36m19s | 43m05s |
| red src evasions | 23m04s | 28m54s |
| red src grading | 5m58s | 4m26s |
| red test-code all | 5m19s | 7m15s |

This plan's tests do not spawn the gate. The gate row's rise to 43m05s comes from rows sharing runners, not from this
change, and stays 32 minutes under the 90-minute limit. refactor src rest took 50m18s.

## Verification

- `node --test` on build-variants, build-treatment and check-variants tests: 71 pass, 0 fail. The layout test: 13 pass.
- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` (675 pass at the end) and then
  `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`, one after the other: both exit 0 before the push.
- `capture.ts --check baseline/ported`: `capture: 40 same, 0 differ`.
- `rg -c '&&node'` exits 1 in both workspace package.json files (neither changed).
- Disable-reason check: `rg -n 'Stryker disable' ... | rg -v ': \S'` prints nothing.
- Acceptance: `rg -c 'shard: builders' .github/workflows/workspace-mutation.yml` prints 1.
- Scratch controls (not committed, restored with `git checkout`): an extra space in one forcing line failed the
  treatment tree test, and a reworded variant-C pointer line failed the variant tree test.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Rule 3 - plan wording] A test-focused plan changed both builders' structure**
- **Issue:** most no-coverage mutants sat in guards that the fixed variants can never trip through `main`. Several
  survivors were equivalent: redundant operands, `at(0)`/`at(-1)` on a one-element array, a post-assert that could
  not fail.
- **Fix:** `buildVariant` is exported with a `source` parameter, main's checks return their lines from exported
  functions, and the equivalent mutants were removed by the simplifications listed above. The built trees and stdout
  are byte-identical: the exact-tree and exact-stdout tests passed on the old code's output, and capture shows
  40 same.
- **Files:** variants/build-variants.ts, treatment/build-treatment.ts. **Commits:** 00d453d2, 210e2eb1.

**2. [Plan wording] Task 1 killed every build-treatment survivor, not the first few**
- One pass covered the whole file. Task 2 then only widened one treatment mismatch test so it shows both separators.

**3. [Plan wording] No check-variants test changed**
- check-variants.ts had 0 survivors before the move and 0 in the new row.

**Total deviations:** 3. **Impact:** none on outputs or gates.

## Commit count note

`commits: 7` is measured from `e1f4f30e..HEAD`. Two of those commits are this plan's (00d453d2, 210e2eb1). The
other five (6140aa7b, 9dcec163, fe7b9804, 7618873c, 7e1aeeb9) are docs-only planning commits the orchestrating
session made locally while CI ran. CI ran on 210e2eb1, this plan's last code commit.

## Deferred

- The red src gate row reached 43m05s with no gate change. Plans that own it should watch the 75-minute mark.

## Known Stubs

None.

## Threat Flags

None. T-26-26: both builders' trees are compared file by file with written expectations. T-26-27: the builders row
lists exactly what the rest row dropped, the layout guard passes, and the one disable carries a reason. T-26-28: the
allowlist scan ran on both staged diffs, and only gsd/tddux-0.1.1 was pushed.

## Self-Check: PASSED

- FOUND: all 6 modified files; this SUMMARY.
- Commits 00d453d2 and 210e2eb1 are ancestors of HEAD.
- Run 48499508029 `headSha` = 210e2eb1a53616b26ace26271f3859cd4ae87d86 = the plan's last code commit; builders job
  `success`, `Final mutation score of 100.00`.
