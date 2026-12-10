---
phase: 26-refactor-workspace-port
plan: 16
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, refactor-links, node-test]
requires: [26-15]
provides:
  - "refactor `links` Workspace mutation row at score 100 (run 48627298418 on e301b21e)"
affects: [26-17, 26-18]
requirements-completed: [PORT-02]
tech-stack:
  added: []
  patterns:
    - "each links checker's real-tree leg compares every printed line with an expected list; check-functional's OO rows follow directory order and are compared sorted, and check-crossrefs reads its moving link counts from the result and its source-file count from the tree"
    - "absolute counts come from small repositories built in the test (two files: `source files: 2`, `1 link(s)`) and from the entry run in a repository without the references, so a mutant that shifts a counter on both sides of a relative comparison still fails"
    - "a near-miss leg per regex family: one temp leaf that must pass (tab and double-space separators, `##  Heading  ` directly followed by text, a one-character residual line) and one that must fail (the label after other text, a heading with a suffix, an empty selector as the last line of the file)"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-16-SUMMARY.md
  modified:
    - .claude/skills/tddux-refactor-workspace/tools/check-functional.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-functional.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-smells.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-smells.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-crossrefs.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-crossrefs.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-principles.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-principles.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-backing.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-backing.test.ts
decisions:
  - "equivalent mutants were removed by simplifying the code instead of disable comments; the old and new forms agree on 1200000 generated inputs, each deliberately broken copy differs, and capture.ts stays at 40 same, 0 differ"
  - "a functional idiom is one-to-one when its `served` list is empty (it was: fewer than two entries); no idiom has exactly one served pattern, so the output is unchanged, and the 13 `served: []` mutants now fail the real tree"
  - "check-functional reads the Correspondence value through one function for both the leaf check and the OO back-link check, so the back-link regex's equivalent mutants went with the second copy"
metrics:
  duration: "~1h30m (about 10 min of it the links row in CI; the done-check waited for the whole run)"
  started: 2026-12-10T18:50:00Z
  completed: 2026-12-10T20:20:00Z
  tasks: 3
  files: 10
actuals:
  tokens: 15300
  tasks: 3
  commits: 2
plan_head_before: 61d563794b8e8d45c7516937baa22f981e5a8d7e
plan_head_after: e301b21e4df2ce4686c3c57eee743c79d26dd221
coverage:
  - deliverable: "the refactor links row concludes success at 100 on the plan's last pushed commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48627298418 jobs: tddux-refactor-workspace src links -> success; report: Killed 989, CompileError 237, no Survived or NoCoverage", status: pass }
  - deliverable: "no test-code survivor in a refactor test file this plan touched"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48627298418: tddux-refactor-workspace test-code all -> success", status: pass }
  - deliverable: "rows earlier plans closed and the other workflows still succeed"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48627298418: red rest, shared, builders, routing, gate, evasions, references, grading, test-code all; refactor shared, catalog, test-code all -> success (refactor rest 92.98 and e2e 78.77 belong to plans 17 and 18). Evals check 48627298321 and 48627318253, Names check 48627298148 and 48627318279 -> success; no Evals mutation run on e301b21e", status: pass }
  - deliverable: "printed outputs unchanged"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ; red and refactor workspace checks exit 0 (805 and 390 tests)", status: pass }
---

# Phase 26 Plan 16: refactor links row to mutation score 100 Summary

The refactor `links` row went from 227 survivors (146 Survived, 81 NoCoverage; 787 killed, score 77.61) to 100.00
in one CI round: run 48627298418 on e301b21e killed 989 mutants with 237 compile errors and no survivor.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Pin each checker's printed lines on the real tree | 75aea9ac | full-line legs for all five checkers; GREEN and RED entry legs for each |
| 2 | Kill the failure-path survivors | e301b21e | temp-copy legs per checker, a two-file crossrefs repository, seven source simplifications |
| 3 | Push, read the links row and iterate to 100 | none (push of 75aea9ac and e301b21e) | round 1: 100.00, success |

The tracer gate after Task 1 re-ran its `<verify>` (the five tests and the refactor check, 380 tests) and passed.

## Starting point

Run 48609946475 on 6871a845, artifact `mutation-report-tddux-refactor-workspace-src-links`:

| File | Survived | NoCoverage | Total |
|------|----------|------------|-------|
| tools/check-backing.ts | 24 | 14 | 38 |
| tools/check-crossrefs.ts | 13 | 17 | 30 |
| tools/check-functional.ts | 81 | 19 | 100 |
| tools/check-principles.ts | 3 | 14 | 17 |
| tools/check-smells.ts | 25 | 17 | 42 |
| total | 146 | 81 | 227 (score 77.61) |

tools/lib/functional-idioms.ts does not exist (plan 04 did not create it), so the row holds the five checkers.

## Survivor groups and what killed them

- **Entry blocks (NoCoverage in all five):** the entry spawned on the real tree prints exactly its lines and the
  GREEN summary and exits 0; the entry copied with tools/lib and is-main.ts into a repository without the references
  prints a hard-coded list of lines and the RED summary and exits 1.
- **Row labels and PASS details (backing labels, `""` details, crossrefs header lines, functional C4/C7 lines):** the
  real-tree legs compare every formatted line.
- **Counters (crossrefs `links`, `unresolved--`, the smells index in the source list, the listed-file filter):** a
  repository holding only smells.md and principles.md must print `source files: 2` and `1 link(s)`; the principles
  and anchor legs assert `unresolved` exactly; the real-tree leg counts the source files from the tree.
- **Link and anchor rules:** bare `refactorings-catalog/` links and a lone `seam` pass (backing); an empty anchor
  (`x.md##`) is not checked (crossrefs, smells); an inverse line from a catalog leaf to a smell records no edge; the
  scan floor lists two or more empty catalogs joined by `, `.
- **Smells index rows:** a cue on the first line of the index covers the first row; a cue right after the previous
  link line covers the next row; two rows without their own cue are listed trimmed and joined by ` | `, one with an
  anchored link (`loops.md#loops`), one whose `Recognize` and `by:` sit on two lines, one followed by a cue line.
- **Template regexes (smells and functional):** one leaf that must fail (the label after other text, `## HeadingZ`,
  an empty `Use when:` or `Keep the OO form when:` as the last line, fences after other text, `see
  alternative-to`) and one that must pass (`Use when:\t\t<value>\t\t`, `Correspondence:  ...`, `##  Idiom  `
  directly followed by text, a residual of one character followed by a whitespace-only line).
- **Functional alternative and its link:** a line with no space after the colon and a text line right after it,
  a link with spaces inside its parentheses, a second line starting `x Functional alternative:`, an anchor with a
  trailing `_x`, a link starting `./../`; an OO leaf file named `command.v2.md` is linked back by its literal name.
- **The rest of check-functional:** an empty idiom leaf leaves its OO back-link unchecked; a duplicate leaf prints
  `2 leaves (expected exactly 1)`; a note item on a second README line with an anchored leaf link fails; a residual
  line `x ### y` inside a section is content, not a heading.

## Source simplifications (equivalent mutants removed, output unchanged)

| File | Change | Equivalent mutant it removed |
|------|--------|------------------------------|
| check-backing.ts, check-principles.ts | topic lines split on `'\n'` | `/\r?\n/` -> `/\r\n/` (no topic pattern can match across a line or a carriage return) |
| check-crossrefs.ts, check-smells.ts | `String(match[1])`, `[head, anchor] = target.split('#')`, `rel = String(head)` | the never-read `?? ""` and `rel = ""` fallbacks (NoCoverage) |
| check-smells.ts | `String(indexLines[idx]).trim()` | the never-read `?? ""` (NoCoverage) |
| check-functional.ts | one-to-one is `served.length === 0`; residuals run over `served` without a length guard | the 13 `served: []` -> `["Stryker was here"]` mutants and both `>= 2` -> `>= 1` / `true` mutants |
| check-functional.ts | residual reads `String(...[1])`, `String(after.split(/^###\s/m)[0])` | two `?? ""` fallbacks (NoCoverage) and `\s+` -> `\s` (the split keeps only the text before the separator) |
| check-functional.ts | one `correspondenceOf` for the leaf check and the back-link check | the back-link copy's `\s`, `\S*` and `[1]` -> `[0]` mutants |
| check-functional.ts | direction `/^(?:dissolves-from|alternative-to)\b/` read as `[0]` | `[1]` -> `[0]` (the group was the whole match) |
| check-functional.ts | Functional alternative values read with `.map(([, value]) => value)` and `String(all[0])` | `[1]` -> `[0]` (the whole line holds the same first link) and the `?? ""` fallback |
| check-functional.ts | README lines `null` when the README is missing, notes `readmeLines?.filter(...) ?? []` | the `""` fallback text (any text without a note item read as a missing README) |

A first rewrite matched the Functional alternative line without a capture group and searched the whole match; it
made the trailing `\s*$` -> `\S*$` mutant equivalent, so the group stayed and the value is read by destructuring.

## Stryker disable comments added

None. `rg -n 'Stryker disable'` over the five row files prints nothing.

## CI rounds

| Round | Commit | Workspace mutation run | links | Survivors left |
|-------|--------|------------------------|-------|----------------|
| baseline | 6871a845 | 48609946475 | 77.61 (failure) | 227 |
| 1 | e301b21e | 48627298418 | 100.00 (success) | none |

In round 1 every row an earlier plan closed concluded `success` (red rest, shared, builders, routing, gate,
evasions, references, grading, test-code all; refactor shared, catalog, test-code all). The failing rows belong to
plans 17 and 18: refactor rest (92.98) and e2e (78.77). Evals check 48627298321 and 48627318253 and Names check
48627298148 and 48627318279 succeeded; Evals mutation did not run on this push.

### Row durations (job start to end, round 1)

| Row | Duration |
|-----|----------|
| refactor src links | 9m22s |
| refactor src catalog | 11m26s |
| refactor src shared | 16m27s |
| refactor src rest | 25m08s |
| refactor src e2e | 9m07s |
| refactor test-code all | 5m01s |
| red src gate | 53m04s |
| red src evasions | 28m53s |
| red src routing | 28m38s |
| red src rest | 18m50s |
| red src shared | 10m25s |
| red src builders | 9m27s |
| red test-code all | 8m14s |
| red src references | 4m52s |
| red src grading | 4m43s |

The links row ran 9m22s (10m12s in the baseline run). red src gate took 53m04s, still under the 90-minute job
timeout.

## Verification

- `node --test` over the five checker tests: 77 pass, 0 fail.
- Before the push: `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` (805 tests) and then
  `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` (390 tests), both exit 0; `capture.ts --check
  baseline/ported` printed `capture: 40 same, 0 differ`; `rg -c '&&node'` exits 1 in both workspace package.json
  files (neither changed).
- Differential checks of old against new code on generated inputs: 1200000 comparisons over the topic-line split,
  the rel and anchor split, the residual content lines, the Correspondence direction, the Functional alternative
  count and target, and the README note lines; 0 differ. A deliberately broken copy of each form differed (8497,
  73206, 1306, 30065, 2614 and 52280 times), so the check can fail.
- 204 hand-written mutants (the CI survivors mapped to the new code, the entry blocks of all five checkers and the
  mutants the rewrites could add) all failed their checker's test file on a copy of tools/ at the sandbox depth
  (`.stryker-tmp/manual/m26-16/tools`, deleted afterwards); the unmutated copy passed and two known-equivalent
  controls (`split('\n')` -> `split(/\n/)`, `/^###\s/m` -> `/^###\s+/m`) survived. The first pass left two survivors
  (a whitespace-only residual line the heading regex swallowed, and the fence `^` mutant hidden behind a broken
  Example heading); both legs were fixed and all 95 check-functional mutants re-ran killed.
- The staged-diff allowlist scan printed nothing before each commit; the staged diff holds no non-ASCII byte.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Rule 3 - plan wording] A test-focused plan changed sources**
- **Issue:** many survivors were equivalent: the CRLF split, the never-read `??` fallbacks, the one-element
  `served` lists and the `>= 2` guards, the second Correspondence regex, the `[1]` -> `[0]` group reads, the
  residual split's `\s+`, and the missing-README fallback text.
- **Fix:** simplified each so the mutant disappears; printed output is byte-identical (capture, both workspace
  checks) and the old and new forms were compared on generated inputs.
- **Files:** check-backing.ts, check-principles.ts, check-crossrefs.ts, check-smells.ts, check-functional.ts.
  **Commit:** e301b21e.

**2. [Rule 1 - test design] Real-tree crossrefs counts read from the result, absolute counts pinned elsewhere**
- **Issue:** the plan asks for every printed line on the real tree; the crossrefs link and inverse counts change
  with every edit to the shipped references, so hard-coding them would fail on content work.
- **Fix:** the real-tree leg compares every line, with the two counts read from the result and the source-file count
  read from the tree; a two-file repository and the RED entry leg pin the counts absolutely.
- **Commit:** 75aea9ac, e301b21e.

**3. [Plan wording] Task 3 made no commit**
- **Issue:** round 1 reached 100, so the CI loop needed no fix commit.

**Total deviations:** 3 (one Rule 3, one Rule 1, one plan wording). **Impact:** none on the gate; no threshold,
`mutate` pattern or check script changed.

## Known Stubs

None.

## Threat Flags

None. T-26-44: line-by-line real-tree legs and temp-copy failure legs; T-26-45: no narrowing, no disable comment;
T-26-46: allowlist scan before each commit, only gsd/tddux-0.1.1 pushed.

## Self-Check: PASSED

- Commits 75aea9ac and e301b21e are ancestors of HEAD and on origin/gsd/tddux-0.1.1.
- `git rev-list --count 61d56379..e301b21e` = 2, matching `commits: 2`.
- Every file in key-files exists.
