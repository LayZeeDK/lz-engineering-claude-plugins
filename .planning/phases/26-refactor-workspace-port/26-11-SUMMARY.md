---
phase: 26-refactor-workspace-port
plan: 11
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, check-evals, extract-samples, node-test, copies-guard]
requires: [26-10]
provides:
  - "red and refactor `shared` Workspace mutation rows (check-evals.ts, extract-samples.ts) at score 100 (run 48518301533 on f01fed04)"
  - "shared test regions in both check-evals.test.ts and both extract-samples.test.ts files, compared by tools/evals/copies.test.ts"
affects: [26-12, 26-13, 26-14, 26-15, 26-16, 26-17, 26-18]
requirements-completed: [PORT-02]
tech-stack:
  added: []
  patterns:
    - "a shared test region uses per-workspace constants declared above its markers (walked folder, summary label, sample prefix, baseline name), so one identical block tests both copies"
    - "check-evals legs run the script copy on a synthetic eval fixture that passes both workspaces' checks, with exactly two of each seam and one edge case per regex alternative"
    - "a byte threshold with an equivalent neighbour (> 0x7f vs > 128 on UTF-8 bytes) becomes a character-class regex whose every range mutant has a killing character (NUL, DEL, U+0080)"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-11-SUMMARY.md
  modified:
    - .github/workflows/workspace-mutation.yml
    - .github/workflows/evals-mutation.yml
    - .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/workspace-layout.test.ts
    - .claude/skills/tddux-red-workspace/check-evals.ts
    - .claude/skills/tddux-red-workspace/check-evals.test.ts
    - .claude/skills/tddux-red-workspace/extract-samples.ts
    - .claude/skills/tddux-red-workspace/extract-samples.test.ts
    - .claude/skills/tddux-refactor-workspace/check-evals.ts
    - .claude/skills/tddux-refactor-workspace/check-evals.test.ts
    - .claude/skills/tddux-refactor-workspace/extract-samples.ts
    - .claude/skills/tddux-refactor-workspace/extract-samples.test.ts
    - tools/evals/copies.test.ts
decisions:
  - "non-ASCII detection in check-evals uses /[^\\x00-\\x7f]/ (query test, and raw.search for the sweep offset): every character before the first non-ASCII one is one UTF-8 byte, so the printed offset equals the old byte offset"
  - "the sweep label is file.slice(...).replaceAll(sep, '/'): on POSIX the old split('\\\\').join('/') made join's argument unobservable"
  - "extractFences keeps the body in the open fence, splits the trimmed info string on /\\s/ with destructuring, and closes on marker.includes(open.marker); each removed form had a mutant no output could show"
  - "the samples folder is removed with force unconditionally and made without recursive; red keeps written names in a Set; refactor's written list, never read, is deleted"
  - "no Stryker disable comment was needed"
metrics:
  duration: "~2h05m (about 75 minutes of it two CI rounds)"
  started: 2026-12-10T08:29:00Z
  completed: 2026-12-10T10:35:00Z
  tasks: 3
  files: 13
actuals:
  tokens: 18800
  tasks: 3
  commits: 3
plan_head_before: bb507893f80eabed3797d017dc191e2ebd0ede01
plan_head_after: f01fed041f50ae6f9fab6310ab66dca647360f37
coverage:
  - deliverable: "both `shared` rows conclude success at 100 on the plan's last commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48518301533 --json jobs: red src shared and refactor src shared -> success; log: Final mutation score of 100.00 (both)", status: pass }
  - deliverable: "each source in exactly one row per workspace"
    human_judgment: false
    verification:
      - { kind: test, ref: "both tools/workspace-layout.test.ts shard tests (expected lists include shared)", status: pass }
  - deliverable: "shared test regions compared; a one-copy edit fails"
    human_judgment: false
    verification:
      - { kind: test, ref: "tools/evals/copies.test.ts groups check-evals.test.ts and extract-samples.test.ts", status: pass }
      - { kind: command, ref: "scratch control: one renamed test in the red check-evals region -> copies.test.ts fails naming check-evals.test.ts; restored with git checkout", status: pass }
  - deliverable: "no test-code survivor in a test file this plan touched; earlier rows and Evals workflows green"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48518301533: red test-code all only survivor tools/lib/package-links.test.ts:342 (predates this plan); refactor test-code all 100; red builders and evasions success; Evals mutation 48518301427, Evals check 48518301424 and 48518309904 success", status: pass }
  - deliverable: "printed outputs unchanged"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ", status: pass }
---

# Phase 26 Plan 11: shared check-evals and extract-samples rows to mutation score 100 Summary

check-evals.ts and extract-samples.ts got a `shared` src row in both workspaces. Both rows reached 100.00 in CI
round 2 (run 48518301533 on f01fed04). Refactor was already at 100 in round 1. Red had one survivor in round 1: the
`mkdirSync(samples)` call, which red's per-sample `mkdir -p` hides unless a run finds no fences.

The killing tests sit once, as identical `// shared tests: begin` ... `// shared tests: end` regions in both
check-evals.test.ts files and both extract-samples.test.ts files. copies.test.ts fails when the copies drift. Each
workspace keeps its own checks outside the markers.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Open both `shared` rows and the shared test regions, with the check-evals legs | 03a7ff55 | rows, layout guards, copies group, Evals mutation paths; every check-evals leg |
| 2 | Kill the check-evals and extract-samples survivors in both copies | b7c6d642 | source simplifications, extract-samples regions, copies group |
| 3 | Push, read both shared rows and the Evals rows, iterate to 100 | f01fed04 | round 1: refactor 100, red 99.74 (1 survivor); round 2: both 100 |

## Starting point

At the start the survivors and no-coverage mutants of the two files came from run 48499508029, where they sat in each
rest row. Red: check-evals 132, extract-samples 40 (172). Refactor: check-evals 96, extract-samples 35 (131).

## Survivor groups and what killed them

- **check-evals, shared regions (both copies):** a synthetic fixture passes both workspaces' checks: 8 positives, 8
  negatives, exactly two green-step and two refactor-step negatives. Each seam negative matches through one regex
  alternative only (`make this test pass`, `cleanup`, `Deduplicate`, `test passes`, `tests  pass` with two spaces).
  The suite folder holds a nested prompt, a `results/` file and a `.txt` file, each with a non-ASCII byte, plus the
  approved address in upper case, DEL and NUL. Legs cover a missing, unparsable, non-array or malformed
  trigger-eval.json, 7/7 counts, U+0080 in a query, the dual-write length and index mismatches, no suite folder, a
  suite folder with no authored file, a nested non-ASCII offset, a foreign address in suite.json, and the
  `old-results` and `pre-run-1` folders, which are swept and not skipped. Each failure leg compares the whole
  printed line.
- **check-evals, per workspace:** the exact OK line (it kills the summary literals and `suiteFileCount -= 1`). Red
  adds: both seam shortfalls (the refactor one needs both cues, which kills `||` and `true`), the negatives and
  reciprocal read and shape failures, a reciprocal entry that should trigger, the reciprocal length and index
  mismatches, the two rollup skip names, and a foreign address in each of the four eval files. Refactor adds: its
  seam shortfall, the spec-list read and parse failures by path, and the `aggregate.json` skip.
- **extract-samples, shared regions:** each test tree is built from its own temp files. The legs cover Markdown
  outside the walk with a missing walked folder, a subfolder and a `.txt` file, a stale nested samples folder, and
  the exact contents of two samples (a plain fence and one whose `reexport` line must not count as an export). They
  also cover an indented pseudo-fence, a closer with trailing spaces, a marker line ending in U+2028, and an empty
  samples folder after a fence-free run.
- **extract-samples, per workspace:** red: a later `// sum-of.ts` comment names nothing. Refactor: one leaf in each
  of the five catalogs gives exactly the five prefixed sample names.

## Equivalent mutants removed by simplifying (no disable)

- `Buffer.from(x).some/findIndex(b => b > 0x7f)` became `/[^\x00-\x7f]/`. `b > 128` could never differ because UTF-8
  lead bytes are at least 0xC2. Each range mutant of the regex is killed by NUL, DEL or U+0080.
- `split('\\').join('/')` became `replaceAll(sep, '/')`.
- `fence.info.length ? split(/\s+/) : []`, `tokens[0] || ""` and `tokens.slice(1)` became
  `const [lang, ...rest] = fence.info.split(/\s/)`. Only the first token and an `ignore` token are read, and the
  info string is trimmed.
- `marker.startsWith(open.marker)` became `includes`, because the endsWith mutant is the same on runs of one
  character. The body moved into `open`, so the reset `body = []` assignments are gone.
- `if (isDir(samples)) rmSync(...)` became an unconditional `rmSync` with force, and `mkdirSync(samples, { recursive:
  true })` became `mkdirSync(samples)`.
- Red `written` became a `Set`. Refactor's `written` was never read and is deleted.

## Stryker disable comments added

None.

## CI rounds

| Round | Commit | Workspace mutation run | red shared | refactor shared | Survivors left |
|-------|--------|------------------------|------------|-----------------|----------------|
| baseline (in rest rows) | 210e2eb1 | 48499508029 | n/a | n/a | red 172, refactor 131 |
| 1 | b7c6d642 | 48511351595 | 99.74 (failure) | 100.00 (success) | red extract-samples.ts:121 CallExpression (mkdirSync) |
| 2 | f01fed04 | 48518301533 | 100.00 (success; 381 killed, 100 CE) | 100.00 (success; 262 killed, 71 timeout, 101 CE) | none |

Other workflows on f01fed04: Evals mutation 48518301427, Evals check 48518301424 and 48518309904, and Names check
48518301658 and 48518309973 all concluded `success`. On b7c6d642: Evals mutation 48511351453 and Evals check
48511351454 also concluded `success`. In 48518301533, the rows earlier plans closed (red builders, red evasions,
refactor test-code all) are `success`. Red test-code all is at 99.89, and its one survivor is
tools/lib/package-links.test.ts:342, which predates this plan. The other failing rows belong to later plans.

### Row durations (job start to end)

| Row | Round 1 | Round 2 |
|-----|---------|---------|
| red src shared | 12m23s | 10m21s |
| refactor src shared | 24m01s | 14m27s |
| red src rest | 15m54s | 16m00s |
| red src builders | 10m30s | 10m57s |
| red src routing | 32m18s | 24m37s |
| red src gate | 35m35s | 36m37s |
| red src evasions | 36m19s | 37m39s |
| refactor src rest | 21m18s | 32m38s |

The check-evals legs spawn only the check-evals copy (about 160 ms each) and never the routing gate. The
extract-samples legs start tsc as before.

## Verification

- `node --test` on both check-evals and extract-samples test files: red 51 pass and refactor 42 pass before the last
  commit, 0 fail. copies.test.ts and guard-controls.test.ts: 58 pass.
- Before each push, `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` and then
  `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` ran one after the other, and both exit 0.
- `capture.ts --check baseline/ported`: `capture: 40 same, 0 differ`.
- Acceptance: `rg -c 'shard: shared'` on workspace-mutation.yml prints 2. `rg -c 'shared tests: (begin|end)'` prints
  2 for each extract-samples.test.ts. The email scan of both check-evals.test.ts files prints nothing, and the
  staged-diff allowlist scan printed nothing before each commit. Foreign and upper-case addresses are built at run
  time.
- `rg -c '&&node'` exits 1 in both workspace package.json files, and neither file changed.
- No Stryker run, no full tools/evals check and no `claude` session on this machine.

## Deviations from Plan

**1. [Plan wording] Task 1 wrote every check-evals leg, not the first ones**
- The fixture design covered the whole file in one pass, so Task 2 covered extract-samples and the source
  simplifications.

**2. [Rule 3 - plan wording] A test-focused plan changed the source of both copies**
- **Issue:** several survivors were equivalent: byte thresholds, the POSIX `join` argument, the empty-info branch,
  `startsWith`/`endsWith` on runs of one character, the body resets, the guarded `rmSync`, and the recursive
  `mkdirSync`.
- **Fix:** simplified as listed above, the same way in both copies inside the compared source regions. Printed output
  is byte-identical: capture shows 40 same, and every exact-line test passed on the old code first.
- **Files:** both check-evals.ts and both extract-samples.ts. **Commit:** b7c6d642.

**3. [Plan wording] The plan names the workspace @muirjs node:test packages**
- No workspace test imports a @muirjs package, and the workspaces do not install `@muirjs/madrox-node-test`, so the
  table legs use `forEach` over rows with plain node:test, as the other workspace tests do.

**Total deviations:** 3. **Impact:** none on outputs or gates.

## Known Stubs

None.

## Threat Flags

None. T-26-29: non-approved and upper-case addresses are assembled at run time, and both scans found no other
email-shaped token. T-26-30: the two copies.test.ts region groups fail on drift, which the scratch control proved.
T-26-31: each new row lists exactly the two files its rest row drops, both layout guards pass, and there is no
disable.

## Self-Check: PASSED

- FOUND: all 13 modified files and this SUMMARY.
- Commits 03a7ff55, b7c6d642 and f01fed04 are ancestors of HEAD.
- Run 48518301533 `headSha` = f01fed041f50ae6f9fab6310ab66dca647360f37 = the plan's last code commit. Both shared
  jobs are `success`, and each printed `Final mutation score of 100.00`.
