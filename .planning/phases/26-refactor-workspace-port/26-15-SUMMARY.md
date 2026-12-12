---
phase: 26-refactor-workspace-port
plan: 15
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, refactor-catalog, node-test]
requires: [26-14]
provides:
  - "refactor `catalog` Workspace mutation row at score 100 (run 48609946475 on 6871a845)"
affects: [26-16, 26-17, 26-18]
requirements-completed: [PORT-02]
tech-stack:
  added: []
  patterns:
    - "each catalog checker's real-tree leg compares every printed line with an expected list of PASS rows in the test"
    - "each checker entry is spawned twice: on the real tree (GREEN, exit 0) and from a copy of the entry, tools/lib and is-main.ts in a temp repository without the catalog (RED, exit 1)"
    - "one temp catalog copy per near-miss family: a label after other text plus a longer name (`x ## H` then `## Hs`) fails; two spaces before and after a name, tabs around a value and a second README row pass"
    - "hand-written mutants applied to a copy of the tools at Stryker's sandbox depth (.stryker-tmp/manual/m26-15/tools), with an unmutated baseline run and a known-equivalent control that must survive; no Stryker run on this machine"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-15-SUMMARY.md
  modified:
    - .claude/skills/tddux-refactor-workspace/tools/check-catalog.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-gof.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-gof.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-kerievsky.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-kerievsky.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/catalog-walk.test.ts
decisions:
  - "check-kerievsky builds its GoF and extra pattern sets from the `names` lists check-gof and check-extra-patterns export, so the Pattern gate and the leaf checkers name one list each; the 12 unused-name survivors went with the copies"
  - "equivalent mutants were removed by simplifying the code instead of disable comments; old and new forms agree on 1000000 selector and empty-Consequences comparisons and 203000 walk comparisons (collectH1Lines, slugFor, readLeaves names), and capture.ts stays at 40 same, 0 differ"
  - "the GoF family-heading row tests the README only when it exists (`readmeText !== null && ...`): any fallback string was an equivalent mutant, and every mutant of the guard is a TypeScript compile error or killed by the missing-folder leg"
metrics:
  duration: "~1h15m (about 35 min of it one CI round)"
  started: 2026-12-10T17:32:18Z
  completed: 2026-12-10T18:47:00Z
  tasks: 3
  files: 9
actuals:
  tokens: 10500
  tasks: 3
  commits: 2
plan_head_before: f1f668e5f5a6a8f9bce7720e6bae1715ec613528
plan_head_after: 6871a845bc699446ed22f70d6b6bd7d59da955cc
coverage:
  - deliverable: "the refactor catalog row concludes success at 100 on the plan's last pushed commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48609946475 jobs: tddux-refactor-workspace src catalog -> success; job log: Final mutation score of 100.00; report: Killed 1001, CompileError 198, no Survived or NoCoverage", status: pass }
  - deliverable: "no test-code survivor in a refactor test file this plan touched"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48609946475: tddux-refactor-workspace test-code all -> success", status: pass }
  - deliverable: "rows earlier plans closed and the other workflows still succeed"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48609946475: red rest, shared, builders, routing, gate, evasions, references, grading, test-code all; refactor shared, test-code all -> success. Evals check 48609945637 and 48609962033, Names check 48609945674 and 48609962012 -> success; no Evals mutation run on 6871a845", status: pass }
  - deliverable: "printed outputs unchanged"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ; red and refactor workspace checks exit 0 (805 and 370 tests)", status: pass }
---

# Phase 26 Plan 15: refactor catalog row to mutation score 100 Summary

The refactor `catalog` row went from 279 survivors (189 Survived, 90 NoCoverage; 790 killed) to 100.00 in one CI
round: run 48609946475 on 6871a845 killed 1001 mutants with 198 compile errors and no survivor.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Pin each checker's printed lines on the real tree | 373db4cf | full-line legs for 62 + 23 (and 3 family rows) + 5 + 27 PASS rows; GREEN and RED entry legs for all four checkers |
| 2 | Kill the failure-path and walk survivors | 6871a845 | temp-copy legs per checker, four walk tests, six source simplifications |
| 3 | Push, read the catalog row and iterate to 100 | none (push of 6871a845) | round 1: 100.00, success |

The tracer gate after Task 1 re-ran its `<verify>` (the four tests and the refactor check) and passed.

## Starting point

Run 48597112454 on 4ff19060, artifact `mutation-report-tddux-refactor-workspace-src-catalog`:

| File | Survivors (Survived + NoCoverage) |
|------|-----------------------------------|
| tools/check-catalog.ts | 51 |
| tools/check-extra-patterns.ts | 68 |
| tools/check-gof.ts | 72 |
| tools/check-kerievsky.ts | 72 |
| tools/lib/catalog-walk.ts | 16 |
| total | 279 (score 73.90) |

## Survivor groups and what killed them

- **Entry blocks (NoCoverage in all four checkers):** the entry spawned on the real tree must print exactly its lines
  and the GREEN summary and exit 0; the entry copied with tools/lib and is-main.ts into a temp repository without
  the catalog must print its lines and the RED summary and exit 1.
- **Empty detail of a passing row:** the real-tree legs compare every formatted line, so `missing: ` on a PASS row
  fails them.
- **Section and label patterns (`^`, `\s+`, `\s*$`):** one leaf per checker gets `x ## H` followed by `## Hs` for
  every contract section, `x ` before Direction, Pattern and Composed refactorings, `x Use when: zzz` and a
  trailing empty `Use when: `; another leaf gets `##  H  ` and `Use when:\t\t<value>\t\t` and `Direction:  To`, and
  must still pass.
- **README mirror:** a second README row for a leaf (`some` vs `every`); a first Applicability line with trailing
  spaces (trim); a first line starting `. ` that the row does not hold but whose first character it does (`+` on
  the capture); a leaf without a matching Applicability line and without a README row (the `selector !== ""` guard
  and the `?? ""` fallback).
- **GoF Away links and Kerievsky de-patterning cases:** the Composite and Iterator links removed; Move Accumulation
  to Visitor with `x Direction: Away` and `away from  Iterator`; Encapsulate Composite with Builder with
  `Direction:  Away` and no callout.
- **Pattern field:** `Pattern:Decorator (To)` (no space), `Pattern: Strategy  (To)` (untrimmed token) and
  `[ Command ]( ../patterns-catalog/command.md#command )` (untrimmed link parts, must pass).
- **catalog-walk:** a fence run after other text and one before a lone carriage return open no fence; a closing run
  with trailing spaces closes it; `# A [x] B` and `# B [x]yz` keep their tag and `#\tC [x]` loses it; `##  Spaced`
  gives the anchor `spaced`.

## Source simplifications (equivalent mutants removed, output unchanged)

| File | Change | Equivalent mutant it removed |
|------|--------|------------------------------|
| check-gof.ts, check-extra-patterns.ts | selector `/^##\s+Applicability\s*\n([^\r\n]+)/m` | `$`, `\r?` and `\n+` -> `\n`: the `\s*` run already takes them |
| check-gof.ts, check-extra-patterns.ts | `conseqBody.trim() === ""` | the `/\r\n/` split |
| check-gof.ts | `readmeText !== null && new RegExp(...).test(readmeText)` | the `?? ""` fallback (no fallback text holds a family heading) |
| check-kerievsky.ts | sets from check-gof and check-extra-patterns `names`; `String(...)` group reads | 12 unused-name string mutants; three `?? ""` fallbacks a match always fills |
| lib/catalog-walk.ts | fence state is the opening run, closed by `run.includes(fence)` | `charAt(0)` -> `charAt(1)` (a run repeats one character) |
| lib/catalog-walk.ts | `slugFor` trims `/^-|-$/g` | `-+` -> `-` (a run collapse leaves one hyphen) |
| lib/catalog-walk.ts | leaf name `h1.replace('#', '').replace(/\[[^\]]+\]\s*$/, '').trim()` | the `^`, `\s+` and middle `trim()` mutants the final `trim()` made equivalent |
| lib/catalog-walk.ts | `String(match[1])` in readmeRowsBySlug | the never-read `?? ''` (NoCoverage) |

## Stryker disable comments added

None. `rg -n 'Stryker disable'` over the five row files prints nothing.

## CI rounds

| Round | Commit | Workspace mutation run | catalog | Survivors left |
|-------|--------|------------------------|---------|----------------|
| baseline | 4ff19060 | 48597112454 | 73.90 (failure) | 279 |
| 1 | 6871a845 | 48609946475 | 100.00 (success) | none |

In round 1 every row an earlier plan closed concluded `success` (red rest, shared, builders, routing, gate,
evasions, references, grading, test-code all; refactor shared, test-code all). The failing rows (refactor rest,
links, e2e) belong to plans 16-18. Evals check 48609945637 and 48609962033 and Names check 48609945674 and
48609962012 succeeded; Evals mutation did not run on this push.

### Row durations (job start to end, round 1)

| Row | Duration |
|-----|----------|
| refactor src catalog | 11m30s |
| refactor src shared | 16m08s |
| refactor src links | 10m12s |
| refactor src rest | 33m13s |
| refactor src e2e | 9m12s |
| refactor test-code all | 5m47s |
| red src gate | 50m41s |
| red src evasions | 32m35s |
| red src routing | 22m04s |
| red src rest | 18m25s |
| red src shared | 10m45s |
| red src builders | 10m13s |
| red src references | 7m07s |
| red test-code all | 8m33s |
| red src grading | 4m18s |

The catalog row ran 11m30s (15m19s in the baseline run). red src gate took 50m41s, up from 32m21s with no change to
its files; still under 75 minutes.

## Verification

- `node --test` over catalog-walk and the four checker tests: 85 pass, 0 fail.
- Before the push: `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` (805 tests) and then
  `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` (370 tests), both exit 0; `capture.ts --check
  baseline/ported` printed `capture: 40 same, 0 differ`; `rg -c '&&node'` exits 1 in both workspace package.json
  files (neither changed).
- Differential checks of old against new code: 1000000 comparisons of the selector and empty-Consequences forms on
  generated texts, 203000 of collectH1Lines, slugFor and readLeaves names on generated texts and leaf files; 0
  differ. A deliberately broken copy of the walk gave 673 differences, so the check can fail.
- 265 hand-written mutants (the CI survivors mapped to the new code plus the mutants the rewrites could add) all
  failed their tests on a sandbox-depth copy; the unmutated copy passed and a known-equivalent control survived.
- The staged-diff allowlist scan printed nothing before each commit.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Rule 3 - plan wording] A test-focused plan changed sources**
- **Issue:** many survivors were equivalent: the selector's `$`, `\r?` and `\n+`, the Consequences split, the
  family-row fallback, the fence `charAt` index, the slug hyphen quantifiers, the leaf-name `^`, `\s+` and middle
  trim, the `?? ""` group fallbacks, and Kerievsky's private copies of the pattern names.
- **Fix:** simplified each so the mutant disappears; printed output is byte-identical (capture, both workspace
  checks) and the old and new forms were compared on generated inputs.
- **Files:** check-gof.ts, check-extra-patterns.ts, check-kerievsky.ts, lib/catalog-walk.ts. **Commit:** 6871a845.

**2. [Plan wording] Task 3 made no commit**
- **Issue:** round 1 reached 100, so the CI loop needed no fix commit.
- **Fix:** none needed.

**Total deviations:** 2 (one Rule 3, one plan wording). **Impact:** none on the gate; no threshold, `mutate` pattern
or check script changed.

## Known Stubs

None.

## Threat Flags

None. T-26-41: line-by-line real-tree legs and temp-copy failure legs; T-26-42: no narrowing, no disable comment;
T-26-43: allowlist scan before each commit, only gsd/tddux-0.1.1 pushed.

## Self-Check: PASSED

- Commits 373db4cf and 6871a845 are ancestors of HEAD and on origin/gsd/tddux-0.1.1.
- `git rev-list --count f1f668e5..6871a845` = 2, matching `commits: 2`.
- Every file in key-files exists.
