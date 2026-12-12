---
phase: 26-refactor-workspace-port
plan: 13
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, red-references, grading, extract, node-test]
requires: [26-12]
provides:
  - "red `references` Workspace mutation row at score 100 (runs 48563664147 on d3385cea and 48572655464 on e1d1d5db)"
  - "red `grading` Workspace mutation row at score 100 (run 48572655464 on e1d1d5db)"
affects: [26-14, 26-15, 26-16, 26-17, 26-18]
requirements-completed: [PORT-02]
tech-stack:
  added: []
  patterns:
    - "every surface of a spec table present but empty prints each row, so one exact-output test pins every label of the table"
    - "clause and sentence cuts as past(text, through) / upTo(text, stop): slicing by a match's length or index leaves no replacement or fallback literal to mutate"
    - "a directory lister parameter with the fs lister as default, so a test can list folders in descending order and prove the sort without depending on directory order"
    - "hand-written mutants applied to an untracked sibling copy of the folder (removed after each check) tested each new test before the push; no Stryker run on this machine"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-13-SUMMARY.md
  modified:
    - .claude/skills/tddux-red-workspace/tools/red-references/files.ts
    - .claude/skills/tddux-red-workspace/tools/red-references/files.test.ts
    - .claude/skills/tddux-red-workspace/tools/red-references/per-file.test.ts
    - .claude/skills/tddux-red-workspace/tools/red-references/provenance.ts
    - .claude/skills/tddux-red-workspace/tools/red-references/provenance.test.ts
    - .claude/skills/tddux-red-workspace/tools/red-references/roster.test.ts
    - .claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.ts
    - .claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.test.ts
    - .claude/skills/tddux-red-workspace/tools/grading/extract.ts
    - .claude/skills/tddux-red-workspace/tools/grading/extract.test.ts
    - .claude/skills/tddux-red-workspace/tools/grading/artifact.ts
    - .claude/skills/tddux-red-workspace/tools/grading/artifact.test.ts
    - .claude/skills/tddux-red-workspace/tools/grading/grade.test.ts
    - .claude/skills/tddux-red-workspace/tools/grading/judge-blinding.test.ts
decisions:
  - "the extractor's clause and sentence scans became past()/upTo() slices instead of index loops; the loops' bounds mutants were equivalent because ''.includes('') is true at index 0 and an extra leading character plus a mark can form no cue word. Labels are identical on 200008 inputs (the eight fixture answers plus 200000 generated ones) run through the old and new extractor"
  - "the first rewrite used String.replace with '' and left six equivalent StringLiteral survivors (round 1); the slice form removed them"
  - "the house test idiom needle is /idiom/i, the provenance topics match the whole text, the bare-word group is non-capturing, the redundant lastIndex reset, name escaping, optional `at first` words and a duplicate writeArtifact check are gone; each change keeps every printed line (capture 40 same)"
  - "collectRunDirs takes the folder lister as a parameter defaulting to the fs lister, so the sort is proved with a descending lister"
  - "three Stryker disable comments, each on a mutant no input can tell apart"
metrics:
  duration: "~1h45m (about 1h20m of it two CI rounds)"
  started: 2026-12-10T13:46:00Z
  completed: 2026-12-10T15:31:00Z
  tasks: 3
  files: 14
actuals:
  tokens: 10400
  tasks: 3
  commits: 3
plan_head_before: d14c1821e304a656f56ca88bc3d35c845874b150
plan_head_after: e1d1d5db95b0255ce4e34b391e9b142dc6951bec
coverage:
  - deliverable: "the red references and grading rows conclude success at 100 on the plan's last pushed commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48572655464 jobs: tddux-red-workspace src references -> success, src grading -> success; log: Final mutation score of 100.00 for both", status: pass }
  - deliverable: "no test-code survivor in a red test file this plan touched"
    human_judgment: false
    verification:
      - { kind: command, ref: "runs 48563664147 and 48572655464: red test-code all -> success", status: pass }
  - deliverable: "rows earlier plans closed and the Evals workflows still succeed"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48572655464: red rest, shared, builders, evasions, test-code all; refactor shared, test-code all -> success. Evals mutation 48572655410, Evals check 48572655428 and 48572671637, Names check 48572655406 and 48572671580 -> success", status: pass }
  - deliverable: "printed outputs unchanged"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ (before each push)", status: pass }
---

# Phase 26 Plan 13: red references and grading rows to mutation score 100 Summary

The red `references` row went from 133 survivors to 100.00 in CI round 1 (run 48563664147 on d3385cea) and stayed
there in round 2. The red `grading` row went from 62 survivors to 98.63 in round 1 (six equivalent StringLiteral
survivors that the first rewrite of the extractor added) and to 100.00 in round 2 (run 48572655464 on e1d1d5db).

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Read both rows' survivors and kill files.ts's | d024b38c | exact output of the whole spec table on empty surfaces; one line per pattern alternative |
| 2 | Kill the remaining references and grading survivors | d3385cea | shipped-tree, provenance, per-file, roster; extract rewrite, judge-blinding, artifact, grade |
| 3 | Push, read both rows and iterate to 100 | e1d1d5db | round 1: references 100, grading 98.63; round 2: both 100 |

## Starting point

Run 48548990904 on 0f5c3311 (the same counts as the 26-08 baseline):

| Row | File | Survivors |
|-----|------|-----------|
| references | tools/red-references/files.ts | 105 (StringLiteral labels 85, Regex 20) |
| references | tools/red-references/shipped-tree.ts | 13 |
| references | tools/red-references/provenance.ts | 9 |
| references | tools/red-references/per-file.ts | 4 |
| references | tools/red-references/roster.ts | 2 |
| grading | tools/grading/extract.ts | 45 |
| grading | tools/grading/judge-blinding.ts | 7 |
| grading | tools/grading/artifact.ts | 6 |
| grading | tools/grading/grade.ts | 4 |

No row had a NoCoverage mutant.

## Survivor groups and what killed them

- **files.ts labels:** every surface present but empty prints each topic and fence row as FAIL and each scaffold and
  absent row as PASS, so one exact-output test (106 lines) pins every label and detail.
- **files.ts patterns:** one line per alternative, optional part and anchor (`one step`, `evident data`,
  `##  Match ...` and `see ## Match ...`, `no doubles` and `no double`, `expect-to-send`, `multiple big asserts`,
  `neverred`, `12. Route the stance` and `see 1. Route ...`, four `return total;` lines). The house-idiom needle
  `/house .*idiom|test idiom|idiom/i` became `/idiom/i`: its bare alternative matched every line the others did.
- **per-file.ts:** a fence after text on the line, an indented fence with trailing spaces, and an exemption with the
  same flags but another source.
- **provenance.ts:** literal labels of every topic and guard row; two book-citing rows joined by a comma. The topic
  check reads the whole text (each topic is one term, so this equals the per-line match), which removed the split
  and its CRLF regex.
- **roster.ts and shipped-tree.ts:** two missing and two retired labels; two taxonomy copies; literal gate labels;
  the qualifier and meta-mention anchors (`production-side x stub`, double spaces, `the word stub`). The bare-word
  group no longer captures (match[1] equalled match[0]) and the lastIndex reset went (each exec loop ends at null,
  which resets it).
- **extract.ts:** the clause and sentence scans became `past()` and `upTo()` slices; tests tell each mark, contrast
  word, boundary word and the hedge's sentence apart (`a, no x, tddux-red`, `never x but not y yet tddux-red`,
  `Fine. You might think ...`, `You might think tddux-tpp. Really.`) and give every hedge and contrast phrase a
  double space. The unused name escaping, the optional words after `at first` and the -1 sentinel went
  (`firstAffirmedIndex` returns undefined).
- **judge-blinding.ts:** a padded heading, a heading with a double space, a six-character heading, `##  ` and `#  `
  headings, a bold title mid-line and one without a period.
- **artifact.ts:** a requested folder without suite.json; the sort proved with a descending lister. The
  `judge_required.length > 0` check went: with no judge item outPath equals outArg, so the next check already fails.
- **grade.ts:** the literal judge question; a string meta refused as "has no meta object".

## Stryker disable comments added

| File:line | Mutator | Reason (as written) |
|-----------|---------|---------------------|
| tools/red-references/provenance.ts:59 | StringLiteral | any text without a pipe table gives every guard the same found-0 verdict as "" |
| tools/red-references/shipped-tree.ts:128 | AssignmentOperator | table counts are never negative and the sum is only compared with 0, which subtracting them reaches exactly when adding them does |
| tools/grading/artifact.ts:57 | ConditionalExpression | when outArg is outPath the file is removed and written again just below, the same end state |

The artifact.ts disable sits on a line holding only the `outArg !== outPath` operand, so the if-test's own
ConditionalExpression mutants (on the line above) are still generated and killed. Every disable carries a reason
(`rg -n 'Stryker disable' ... | rg -v ': \S'` prints nothing).

## CI rounds

| Round | Commit | Workspace mutation run | references | grading | Survivors left |
|-------|--------|------------------------|------------|---------|----------------|
| baseline | 0f5c3311 | 48548990904 | failure | failure | 133 + 62 |
| 1 | d3385cea | 48563664147 | 100.00 (success) | 98.63 (failure) | extract.ts:42, 47, 52, 53: the `''` replacement strings (StringLiteral, six) |
| 2 | e1d1d5db | 48572655464 | 100.00 (success) | 100.00 (success) | none |

In both rounds the rows earlier plans closed concluded `success`: red rest, shared, builders, evasions, test-code
all; refactor shared, test-code all. The failing rows in run 48572655464 (red routing and gate; refactor rest, e2e,
links, catalog) belong to later plans. Evals workflows: round 1 Evals mutation 48563664342, Evals check 48563664179
and 48563682714, Names check 48563664195 and 48563682658; round 2 Evals mutation 48572655410, Evals check 48572655428
and 48572671637, Names check 48572655406 and 48572671580; all `success`.

### Row durations (job start to end)

| Row | Round 1 | Round 2 |
|-----|---------|---------|
| red src references | 7m01s | 6m49s |
| red src grading | 4m32s | 5m47s |
| red test-code all | 8m29s | 6m57s |
| red src rest | 14m25s | 17m52s |
| red src shared | 13m30s | 10m43s |
| red src builders | 10m59s | 14m06s |
| red src evasions | 37m42s | 37m59s |
| red src routing | 28m10s | 35m50s |
| red src gate | 35m45s | 37m07s |
| refactor src rest | 25m25s | 26m54s |
| refactor src shared | 19m14s | 16m13s |
| refactor test-code all | 4m16s | 4m38s |

No new test spawns the gate, a session or any child process.

## Verification

- `node --test` over every changed test file passed before each commit (references 46 tests, grading plus
  selfcheck-routing and grade-routing 125 tests).
- Before each push: `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`, then
  `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`, one after the other, both exit 0;
  `capture.ts --check baseline/ported` printed `capture: 40 same, 0 differ`.
- The old and new extractor gave the same `extractDestination` result on 200008 inputs, after each rewrite.
- 124 hand-written mutants (the CI survivors plus the mutants the rewrites could add) all failed the tests before
  each push; the two no-op controls (a comment change) passed, as they should.
- The staged-diff allowlist scan printed nothing before each commit. Neither workspace package.json changed.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Rule 3 - plan wording] A test-focused plan changed sources**
- **Issue:** many survivors were equivalent: the extractor's loop bounds, the house-idiom alternatives, the
  provenance split, the bare-word capture group, the lastIndex reset, the name escaping, the duplicate writeArtifact
  check and the -1 sentinel.
- **Fix:** simplified each so the mutant disappears; printed output is byte-identical (capture 40 same) and the
  extractor was compared on 200008 inputs.
- **Files:** files.ts, provenance.ts, shipped-tree.ts, extract.ts, artifact.ts. **Commits:** d024b38c, d3385cea,
  e1d1d5db.

**2. [Rule 1 - equivalent mutants added by a fix] Round 1 left six StringLiteral survivors in extract.ts**
- **Issue:** the first rewrite cut text with `replace(re, '')`; a replacement text holding no cue word grades the same.
- **Fix:** `past()` and `upTo()` slice by the match's length or index. **Commit:** e1d1d5db. One CI round was spent.

**3. [Rule 2 - testability] collectRunDirs takes a folder lister**
- **Issue:** the `.sort()` mutant survived because readdir happened to return sorted names; a test may not depend on
  directory order.
- **Fix:** a `list` parameter defaulting to the fs lister; the test lists in descending order. **Commit:** d3385cea.

**4. [Plan wording] cross-skill.test.ts was listed but not changed**
- cross-skill.ts had no survivor, so its test is unchanged.

## Known Stubs

None.

## Self-Check: PASSED

- Commits d024b38c, d3385cea and e1d1d5db are ancestors of HEAD and on origin/gsd/tddux-0.1.1.
- `git rev-list --count d14c1821..e1d1d5db` = 3, matching `commits: 3`.
- Every file in key-files exists; the three disable lines were re-read with rg at e1d1d5db.
