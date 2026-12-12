---
phase: 26-refactor-workspace-port
plan: 18
subsystem: workspace-mutation-ci
status: complete
tags: [stryker, mutation-testing, refactor-rest, node-test, port-02, port-01]
requires: [26-17]
provides:
  - "every Workspace mutation row of both workspaces at score 100 on one commit (run 48675271298 on 6b9b6dcd)"
affects: []
requirements-completed: [PORT-02, PORT-01]
tech-stack:
  added: []
  patterns:
    - "an entry's main block is pinned by running the script twice: on the real tree (GREEN, exit 0) and from a copy staged at the same folder depth with its imports beside it (RED, exit 1), each compared with the lines checkHygiene returns"
    - "a mutant that only ever timed out can be equivalent: read the statusReason of every Timeout, since a faster CI runner turns it into a survivor"
key-files:
  created:
    - .planning/phases/26-refactor-workspace-port/26-18-SUMMARY.md
  modified:
    - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.ts
    - .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.test.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.test.ts
decisions:
  - "the refactor rest row's survivors were in three files only (check-hygiene, erasable-fences, verify-scaffold); both test-code rows were already at 100 in run 48648512660, so no test-code copy changed"
  - "fenceOf takes the rest of the line by slicing after the marker; the pattern lost its (.*)$ tail, so only a line holding U+2028, U+2029 or a lone CR after the marker now opens a fence (none exists in the ASCII-only plugin tree)"
  - "the erasable-fences compiler host keeps only getSourceFile: the fileExists and readFile overrides were never asked about a fence, and noEmit and setParentNodes changed nothing"
  - "mutants that only timed out in earlier rounds (noResolve, skipLibCheck, startsWith on the closing marker) are equivalent and carry reasoned disable comments"
  - "Evals mutation counts as green on 6b9b6dcd through run 48597112531 on 4ff19060: no path in its on.push.paths changed between the two commits"
metrics:
  duration: "~1h35m"
  started: 2026-12-10T22:50:00Z
  completed: 2026-12-11T00:25:00Z
  tasks: 3
  files: 6
actuals:
  tokens: 15000
  tasks: 3
  commits: 4
plan_head_before: 77a6b5bb15adaead1beb26149578f162e379fe00
plan_head_after: 6b9b6dcdc7a9ec7ac3a5301ff6ff503b63a59da7
coverage:
  - deliverable: "the refactor rest row concludes success at 100"
    human_judgment: false
    verification:
      - { kind: command, ref: "gh run view 48675271298 jobs: tddux-refactor-workspace src rest -> success; report: Killed 642, Timeout 13, Ignored 12, CompileError 174, no Survived or NoCoverage", status: pass }
  - deliverable: "every Workspace mutation row of both workspaces, Evals check and Names check succeed on one commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48675271298 on 6b9b6dcd: 15 of 15 jobs success, each log line 'Final mutation score of 100.00'; Evals check 48675271558 and 48675278626, Names check 48675271288 and 48675278501 -> success", status: pass }
  - deliverable: "Evals mutation green for the final commit"
    human_judgment: false
    verification:
      - { kind: command, ref: "run 48597112531 on 4ff19060 -> success (10 of 10 jobs); git diff --name-only 4ff19060 6b9b6dcd lists no path in evals-mutation.yml on.push.paths", status: pass }
  - deliverable: "PORT-01: no .js or .mjs, empty grandfather list, 0 new 0 stale"
    human_judgment: false
    verification:
      - { kind: command, ref: "git ls-files .claude/skills | rg -c '\\.(mjs|js)$' exits 1; grandfathered-js.txt holds no entry; check-no-new-js prints 'check-no-new-js: 0 new, 0 stale'", status: pass }
  - deliverable: "printed outputs unchanged; thresholds unchanged"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported -> capture: 40 same, 0 differ; git diff 9ba378ad on the three stryker.base.ts files shows no thresholds line", status: pass }
---

# Phase 26 Plan 18: last refactor rest survivors and the one-commit gate Summary

The refactor `rest` row went from 93.57 to 100.00 in three CI rounds, and on commit 6b9b6dcd all 15 Workspace
mutation rows of both workspaces read `Final mutation score of 100.00` (run 48675271298). Evals check and Names
check succeeded on the same commit. Evals mutation still counts through its run 48597112531, because nothing it
watches has changed since. The phase's mutation gate (PORT-02) and the no-`.mjs` gate (PORT-01) both hold on
6b9b6dcd.

## Tasks

| Task | Name | Commit | Result |
|------|------|--------|--------|
| 1 (tracer) | Kill check-hygiene's survivors | 97abde3f | entry run GREEN/RED, 0x7f/0x80 bytes, separators, three simplifications |
| 2 | Kill the remaining rest survivors | ac2ac75e, 1449780b, 6b9b6dcd | verify-scaffold folding, fence closing and indentation, host and option simplifications, 7 disable comments |
| 3 | Confirm the whole gate on one commit | none (pushes of the above) | round 3: 15 of 15 rows success |

The tracer gate after Task 1 re-ran its `<verify>` (the check-hygiene test file, 16 tests; the refactor check; the
email scan of the test file) and passed.

## Starting point

Run 48648512660 on 69b500a1, artifact `mutation-report-tddux-refactor-workspace-src-rest` (score 93.57). The red and
refactor `test-code` rows had already concluded `success` in that run, so they started with no survivors.

| File | Survived | NoCoverage | Total |
|------|----------|------------|-------|
| tools/check-hygiene.ts | 10 | 15 | 25 |
| tools/lib/erasable-fences.ts | 9 | 5 | 14 |
| tools/verify-scaffold.ts | 4 | 1 | 5 |
| total | 23 | 21 | 44 |

The row also mutates check-no-new-js.ts, report.ts, section-body.ts and scaffold-phrases.ts; none of them had a
survivor.

## Survivor groups and what killed them

- **check-hygiene main block (NoCoverage 147-155, Survived 147):** a run of the script on the checked-out tree
  prints every line `checkHygiene` returns plus the GREEN summary and exits 0. A copy staged four folders below a
  temp root has ATTRIBUTION.md removed. Its run prints the failing rows and `SUMMARY: hygiene RED -- 2 hard
  failure(s)` and exits 1.
- **ASCII boundary (92):** a byte 0x7f passes, the 0x80 after it is reported at its offset, and a 0xff in LICENSE
  is listed second (`, ` separator).
- **separators (126, 131):** two failing files on the ASCII row, quoted runs of 120 and 121 characters on the
  no-verbatim row.
- **rel (63):** `replaceAll("\\", "/")` became `split(path.sep).join("/")`. On Linux the old mutant was equivalent;
  the new join is pinned by the expected `plugins/tddux/ATTRIBUTION.md`.
- **equivalent forms removed (105, 127):** quoted run length is `match[0].length - 2` (no unreachable `?? ""`); the
  email row joins the set directly (an empty set joins to the same empty detail).
- **verify-scaffold (36, 130):** a block description that runs to the closing fence keeps its last line; a block a
  key follows at once is empty. The pointer list maps `String(pm[1])` (the group is always set).
- **erasable-fences:** a closing run followed only by spaces closes; a fence left open keeps every line; a mid-line
  backtick run opens nothing; an opener and closer indented differently still pair (round 2's survivor, the marker
  must not keep the indentation). The host lost its unused `fileExists`/`readFile` overrides and the
  `setParentNodes` argument, and the options lost `noEmit`.

## Source changes (output unchanged)

| File | Change | Why |
|------|--------|-----|
| check-hygiene.ts | `split(path.sep).join("/")`; `match[0].length - 2` over `/"[^"\n]{1,}"/g`; email detail `[...offending].join(", ")` | equivalent mutants on Linux, an unreachable default, a ternary whose arms agree |
| verify-scaffold.ts | `.map((pm) => String(pm[1]))` | the `undefined` arm was unreachable |
| erasable-fences.ts | `fenceOf` slices the rest after the match; host keeps only `getSourceFile`; no `setParentNodes` argument; no `noEmit` | each removed form was the surviving mutant itself |

Differential checks: `erasableFences` on the real tree (287 fences, 0 findings) gives the same result from the source
at 77a6b5bb, from the final source, and from the final source with `noResolve` and `skipLibCheck` turned off. A
fixture with a relative import, a bare import, an enum and a namespace gives the same two findings from all three.
`tsFences` from HEAD before the rewrite and after it agreed on 100000 generated line mixes (fence markers of both
characters, indents, info strings, trailing spaces, CRLF). A broken copy without the `trim` differed on 15704 of
them.

Before the first push I ran 32 hand-written mutants against copies: check-hygiene and verify-scaffold in a copy at
sandbox depth under `.stryker-tmp/manual/m26-18`, and erasable-fences in a sibling folder of `tools/lib`. Both copies
were deleted afterwards. 28 were killed. The anchor-drop mutant survived, so I added the mid-line test, which kills
it. The three known-equivalent controls (types, setParentNodes, the message separator) survived.

## Stryker disable comments added

| File:line | Mutator | Reason |
|-----------|---------|--------|
| tools/lib/erasable-fences.ts:69 (comment on 68) | MethodExpression | both markers are runs of one character, so a run that starts with the other also ends with it |
| tools/lib/erasable-fences.ts:91 (comment on 90) | BooleanLiteral | a fence's import resolves to no file under /erasable-fences, so resolving adds only TS2307, which the TS1294 filter drops |
| tools/lib/erasable-fences.ts:93 (comment on 92) | ArrayDeclaration | a missing type package adds only TS2688, which the TS1294 filter drops |
| tools/lib/erasable-fences.ts:95 (comment on 94) | BooleanLiteral | the lib files declare everything ambiently, which TS1294 never flags, so checking them adds only time |
| tools/lib/erasable-fences.ts:123 (comment on 122) | StringLiteral | a TS1294 message is one plain string, not a chain, so no separator is inserted |
| tools/lib/erasable-fences.ts:130 (comment on 129) | StringLiteral, MuirProteusJsNumericLiteral | the program checks only the fences (noResolve, no types, skipLibCheck), so every TS1294 has a fence entry and this row is never built |
| tools/lib/erasable-fences.ts:134 (comment on 133) | MuirProteusJsNumericLiteral | a TS1294 diagnostic points at the syntax it rejects, so start is always set |

Seven disable comments were added in this plan. At 6b9b6dcd the red workspace has 24 and the refactor workspace 10
(`rg -o 'Stryker disable'`, node_modules excluded); `rg -n 'Stryker disable' ... | rg -v ': \S'` prints nothing.

## CI rounds

| Round | Commit | Workspace mutation run | refactor rest | Survivors left |
|-------|--------|------------------------|---------------|----------------|
| baseline | 69b500a1 | 48648512660 | 93.57 (failure) | 44 |
| 1 | ac2ac75e | 48659347397 | 99.85 (failure) | 1 (fence marker `match[0]`) |
| 2 | 1449780b | 48666151494 | 99.55 (failure) | 3 (startsWith, noEmit, noResolve; each was a Timeout in rounds 0 and 1) |
| 3 | 6b9b6dcd | 48675271298 | 100.00 (success) | none |

Every other row concluded `success` in all three rounds.

## Final gate on 6b9b6dcd

| Workflow | Job | Conclusion | Score | Duration |
|----------|-----|------------|-------|----------|
| Workspace mutation 48675271298 | tddux-red-workspace src rest | success | 100.00 | 13m57s |
| | tddux-red-workspace src builders | success | 100.00 | 13m49s |
| | tddux-red-workspace src shared | success | 100.00 | 10m22s |
| | tddux-red-workspace src references | success | 100.00 | 6m14s |
| | tddux-red-workspace src routing | success | 100.00 | 21m42s |
| | tddux-red-workspace src gate | success | 100.00 | 32m20s |
| | tddux-red-workspace src evasions | success | 100.00 | 37m46s |
| | tddux-red-workspace src grading | success | 100.00 | 6m19s |
| | tddux-red-workspace test-code all | success | 100.00 | 6m33s |
| | tddux-refactor-workspace src rest | success | 100.00 | 31m51s |
| | tddux-refactor-workspace src catalog | success | 100.00 | 15m57s |
| | tddux-refactor-workspace src links | success | 100.00 | 10m27s |
| | tddux-refactor-workspace src e2e | success | 100.00 | 10m20s |
| | tddux-refactor-workspace src shared | success | 100.00 | 19m19s |
| | tddux-refactor-workspace test-code all | success | 100.00 | 5m25s |
| Evals check 48675271558, 48675278626 | all | success | n/a | |
| Names check 48675271288, 48675278501 | all | success | n/a | |
| Evals mutation 48597112531 (on 4ff19060) | src a-i, test-code t (10 jobs) | success | 100 (break 100) | |

No row was split in plans 08-18 beyond the 15 listed. Evals mutation did not run on 6b9b6dcd. Its latest run,
48597112531 on 4ff19060, succeeded. `git diff --name-only 4ff19060 6b9b6dcd` lists 42 files: refactor-workspace
`e2e-nx/`, `tools/*.ts`, `tools/lib/catalog-walk*` and `tools/lib/erasable-fences*`, plus `.planning/phases/`. None
of them matches a path in `evals-mutation.yml`'s `on.push.paths`, so that run stands for the final commit (CI loop
step 7).

## Verification

- `node --test` on check-hygiene.test.ts (16 tests), and on check-no-new-js, verify-scaffold and erasable-fences
  (70 tests after Task 2); `node --test tools/evals/copies.test.ts` 43 pass.
- Before each of the three pushes I ran `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` and then
  `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` (430 tests). Both exited 0 each time, and
  `capture.ts --check baseline/ported` printed `capture: 40 same, 0 differ`.
- PORT-01 on 6b9b6dcd: `git ls-files .claude/skills | rg -c '\.(mjs|js)$'` exits 1; `grandfathered-js.txt` holds
  no non-comment line; `node tools/check-no-new-js.ts` prints `check-no-new-js: 0 new, 0 stale`; both layout guards
  pass inside the workspace checks.
- `git diff 9ba378ad -- <the three stryker.base.ts files> | rg thresholds` exits 1.
- The staged-diff allowlist scan printed nothing before each commit, and the staged diffs held no non-ASCII byte.
- No local Stryker run. The rule change relayed mid-plan allowed targeted local runs under the shared lock, but the
  hand-written mutant pass covered every survivor and CI stayed the done-check, so I took no lock slot and sent no
  acquire or release lines. No full tools/evals check and no `claude` session ran on this machine.

## Deviations from Plan

**1. [Rule 3 - plan wording] Sources changed in a test-focused plan**
- **Issue:** several survivors were equivalent forms or unreachable defaults (Linux backslash replace, `?? ""` on a
  required group, the email ternary, the pointer `undefined` arm, the compiler host overrides, `noEmit`,
  `setParentNodes`).
- **Fix:** the simplifications listed above; printed output is byte-identical (capture, both checks), and the fence
  rewrites were compared on generated inputs and the real tree.
- **Commits:** 97abde3f, ac2ac75e, 6b9b6dcd.

**2. [Rule 1 - edge behaviour] fenceOf on a line with U+2028, U+2029 or a lone CR after the marker**
- The old pattern's `(.*)$` refused such a line as a fence; the slice accepts it. The shipped tree is ASCII-only
  (hygiene gate) and CRLF pairs are split first, so no real input changes (real-tree differential equal).

**3. [Plan wording] Plan files listed but unchanged**
- check-no-new-js, workspace-layout and the report, scaffold-phrases and section-body test copies had no survivor
  (test-code rows already 100), so they did not change and the copy groups stay identical.

**4. [Process] Three CI rounds, not one**
- Round 1's last survivor came from my own rewrite (marker from `match[0]`). Round 2 turned up three mutants that
  had only ever timed out and were in fact equivalent. Round 3, the last one the brief allows, read 100.

**5. [Commit message] ac2ac75e says three disable comments in erasable-fences.ts; it added four**
- The fallback row's line and the `start ?? 0` line each got their own comment. The table above lists all seven
  from this plan.

**6. [Process] SUMMARY commit not pushed**
- The docs commit is local, so it starts no Workspace mutation round. The gate is read on 6b9b6dcd, the phase's
  last code commit.

**Total deviations:** 6. **Impact:** none on the gate; no threshold, `mutate` pattern or check script changed.

## Known Stubs

None.

## Threat Flags

None. T-26-51: the foreign email is built from parts at run time, and the Task 1 scan of the test file finds no
other email-shaped token. T-26-52: thresholds unchanged since 9ba378ad, and every row is read on one commit.
T-26-53: only `git push origin gsd/tddux-0.1.1`.

## Self-Check: PASSED

- Commits 97abde3f, ac2ac75e, 1449780b and 6b9b6dcd are ancestors of HEAD and on origin/gsd/tddux-0.1.1.
- `git rev-list --count 77a6b5bb..6b9b6dcd` = 4, matching `commits: 4`.
- Every file in key-files exists.
