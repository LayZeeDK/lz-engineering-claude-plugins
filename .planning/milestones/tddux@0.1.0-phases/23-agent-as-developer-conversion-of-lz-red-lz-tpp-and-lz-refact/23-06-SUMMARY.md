---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 06
subsystem: lz-red workspace (placement variant trees)
status: complete
tags: [variants, check-variants, CR-01, WR-06, single-axis, stamp, tracer]
requires:
  - phase: 23-02
    provides: lz-red converted body (step 1 lead-in paragraph)
  - phase: 23-04
    provides: lz-tpp converted body (four-line step 1 opening plus lead-in paragraph)
  - phase: 23-05
    provides: lz-refactor converted body
provides:
  - tools/check-variants.ts (build mode writes a source stamp; verify mode fails on a missing or stale stamp, a missing variant file, or a test-state phrase in any variant addition or copied routing table)
  - tools/check-variants.test.ts (16 node:test cases on temp trees)
  - variant C's lz-tpp replaceRun re-anchored to today's step 1 with no green-phase clause (CR-01 closed)
  - lz-red workspace `npm run check` ends with build, verify, selfcheck-routing (WR-06 closed)
affects: [23-07, 23-08, 23.1]
tech-stack:
  added: []
  patterns: [dynamic import of an .mjs narrowed from unknown with type guards, content-hash stamp beside generated trees, multiset line difference for "what a variant adds"]
key-files:
  created:
    - .claude/skills/lz-red-workspace/tools/check-variants.ts
    - .claude/skills/lz-red-workspace/tools/check-variants.test.ts
  modified:
    - .claude/skills/lz-red-workspace/variants/build-variants.mjs
    - .claude/skills/lz-red-workspace/package.json
    - .claude/skills/lz-red-workspace/e2e-rgr-routing/RUN-GATE.md
decisions:
  - "linesChecked in the OK line counts the lines each variant adds to the three SKILL.md files (34 today); the copied routing table is checked whole and not counted"
  - "testStatePhrases collapses whitespace over the joined added lines before keysOnTestState, so a phrase split by a Markdown line wrap still matches (fails closed on a cross-line false positive)"
  - "build mode deletes the stamp before running the builder, so a failed build never leaves a stamp vouching for half-built trees"
  - "The stamp lives at variants/out/source-stamp.json as the plan names it; the trees themselves live at <repo>/out/lz-tdd-variant-{b,c}; both are ignored by the root `out/` pattern"
metrics:
  duration: "about 4 h 55 min wall clock (13:49Z to 18:45Z), including a usage-limit pause mid-Task 1"
  completed: 2026-11-29
actuals:
  tokens: 4700
  tasks: 2
  commits: 2
plan_head_before: 59a3759d9827cc176ae15d85d60027b5c736d317
plan_head_after: ef958f75a619f3cbff8e2ac53fac19f735568700
---

# Phase 23 Plan 06: Placement variants rebuilt and guarded Summary

The variant trees now build from the converted skill bodies. A new `check-variants.ts` records a content-hash stamp
at build time and fails the standard lz-red check when the trees are stale, missing a file, or add a line keyed on
test state. This closes CR-01 and WR-06.

## What was done

- **Task 1 (tracer, tdd)**: `tools/check-variants.ts` and its test, built in 16 red-green-refactor cycles. Then the
  CR-01 re-anchor of `C_POINTER['lz-tpp']` in `variants/build-variants.mjs` (a selector edit): `from` is today's
  four-line step 1, and `to` keeps its first two sentences and replaces the "See ... above" pointer with the
  routing-reference citation. It carries no green-phase clause. Commit `59c56d8`.
- **Task 2**: `scripts.check` adds `tools/check-variants.test.ts` to the `node --test` call and ends with
  `node tools/check-variants.ts build && node tools/check-variants.ts && node selfcheck-routing.mjs`. RUN-GATE's
  pre-run checklist step 2 now runs build and verify through check-variants before any arm launches, and says a
  missing or stale stamp blocks the run. One builder comment that named the retired `selfcheck-red.mjs` now names
  selfcheck-routing.mjs's arm-composition check. Commit `ef958f7`.

## Re-measured at 59a3759 (differences from the plan's "Measured at HEAD (2026-11-26)")

| Plan fact | Measured 2026-11-29 |
|---|---|
| lz-tpp step 1 is four lines; "Plans 02-05 do not edit any step 1" | The four-line opening (SKILL.md 122-125, from "1. Classify the request" to "Take the FIRST branch that matches:") is as the plan says. Plans 02-05 did add a lead-in paragraph INSIDE step 1 of all three skills, after that line (lz-tpp 126-130, lz-red 127-131, lz-refactor 121-126). The four-line `from` run still matches exactly once because the paragraph follows it. lz-red's and lz-refactor's three-line `from` runs still match unchanged. |
| `variants/out/` is git-ignored | True through the root `out/` pattern, but the trees are built at `<repo>/out/lz-tdd-variant-{b,c}` (`variantDest` uses `REPO_ROOT/out`), not under `variants/out/`. The stamp went to `variants/out/source-stamp.json` as planned. |
| Builder exports | As stated (`VARIANTS, SKILL_NAMES, SKILL_RELS, ARTIFACT_REL, MANIFEST_REL, SOURCE_DIR, REPO_ROOT, EXPECTED_DELTAS, hashTree`, plus `frontmatterHash`, `variantDest`, `isMainModule` guard). |
| `node variants/build-variants.mjs` exits 1 | Still exit 1: variant B built; `[FAIL] variant-c: replaceRun in skills\lz-tpp\SKILL.md: the 6-line run matched 0 time(s)`. |
| rgr-routing.md has no TEST_STATE_TOKENS phrase | Confirmed by the check itself: verify over both copied tables reports no phrase. |
| "check-cases.ts" for the Node guard | Lives at `tools/evals/check-cases.ts`; its guard and `import.meta.main` entry were copied from there. |
| `all prior tests green` in build-variants.mjs | HEAD=2, now 0 (rg exit 1). |
| `grade-run\|selfcheck-red\|merge-judge\|arm-anchor\|Coach decision` in build-variants.mjs | HEAD=1 (`selfcheck-red.mjs`, line 14), now 0 (rg exit 1). No old procedure heading was named in its comments. |

## RED run before the re-anchor (Task 1)

```
$ node tools/check-variants.ts build
[OK] variant-b tree built at out\lz-tdd-variant-b -- ...
[FAIL] variant-c: replaceRun in skills\lz-tpp\SKILL.md: the 6-line run matched 0 time(s), expected exactly 1. First line: "1. Classify the request by what the developer is asking for, never by the state of the suite. Once". ...
check-variants: build-variants.mjs failed, so no stamp was written
exit=1
$ node tools/check-variants.ts
variant stamp is missing at ...\lz-red-workspace\variants\out\source-stamp.json; build the trees first: node tools/check-variants.ts build
exit=1
```

After the re-anchor: `node variants/build-variants.mjs` exit 0, ending `SUMMARY: variants GREEN -- 2 tree(s) built,
each with 4 declared delta(s) matched exactly; ...`. `check-variants.ts build` exit 0, `check-variants.ts` exit 0
(`check-variants: OK - 2 variants, 34 added lines checked`), and `selfcheck-routing.mjs` exit 0 (`SUMMARY: routing
selfcheck GREEN -- 6/6 ... PASS`).

## Mutation proofs (builder restored after each; `cmp` against a saved copy exit 0, and `git diff --exit-code` on build-variants.mjs exit 0 after the commit)

1. The old green-phase clause put back into the lz-tpp `to` ("Once a branch below has settled this as the green
   step, confirm the green phase before ranking anything: exactly one new failing (red) test, all prior tests green,
   and the code compiles."): `check-variants.ts build` exit 0, then verify:
   ```
   variant-c: skills/lz-tpp/SKILL.md adds a line keyed on test state: "all prior tests green"
   verify exit=1
   ```
2. One comment in build-variants.mjs edited (" (mutation)" appended to the SKILL_NAMES comment), no rebuild:
   ```
   variant trees are stale: the source tree, build-variants.mjs or rgr-routing.md changed since the build; rebuild: node tools/check-variants.ts build
   verify exit=1
   ```

## Node legs (Task 2, from the lz-red workspace, after a fresh build)

| Node | `node --test tools/check-variants.test.ts` | `node tools/check-variants.ts` |
|---|---|---|
| 22.23.1 (`fnm exec --using=22.23.1`) | exit 0; TAP reporter (output redirected): `# tests 16`, `# pass 16`, `# fail 0` | exit 0, `check-variants: OK - 2 variants, 34 added lines checked` |
| 24.22.0 (`fnm exec --using=24.22.0`) | exit 0; `tests 16`, `pass 16`, `fail 0` | exit 0, same OK line |
| 26.13.0 (default `node`) | exit 0, 16/16 | exit 0, same OK line |

## Checks (run step by step; this worktree has no node_modules and nothing was installed)

| Check | Result |
|---|---|
| lz-red `tsc -p tsconfig.tools.json` | Not runnable from the worktree. Ran the main checkout's installed TypeScript 6.0.3 against the worktree's tsconfig with `--typeRoots` pointed at the main checkout's `@types`: exit 0; `--listFilesOnly` shows check-variants.ts and check-variants.test.ts in the program. |
| lz-red `node --test cycle-logs.test.ts tools/check-variants.test.ts` | exit 0, 28 pass, 0 fail |
| lz-red check-no-new-js, provenance-honesty, row-guards, package-links, check-red-references, check-rgr-routing selftest, check-rgr-routing | all exit 0 |
| lz-red check-rgr-routing.evasions | exit 0, `22 CAUGHT, 8 OPEN (baseline 8), 3 unclosable CEILING, 0 unexplained`; `git status` clean of plugin files afterwards |
| lz-red check-variants build, check-variants verify, selfcheck-routing | all exit 0 (`check-variants: OK - 2 variants, 34 added lines checked`, `routing selfcheck GREEN`) |
| lz-refactor workspace check (tsc via the main checkout's TypeScript, node --test, check-erasable-ts, check-no-new-js, 10 catalog/hygiene checks) | all exit 0; node --test 34 pass, 0 fail; check-erasable-ts 0 hits |
| tools/evals check (tsc via the main checkout's TypeScript, node --test over 16 files, check-cases, check-skills) | all exit 0; 197 pass, 0 fail; `check-cases: OK - 19 suites, 169 cases, 102 grader definitions, 102 fixtures`; `check-skills: OK - 4 skills, 8 example lines, 6 grader definitions` |
| `node tools/evals/check-skills.ts` (repo root) | exit 0 |
| `claude plugin validate . --strict` | exit 0, `Validation passed` |

Not run as written: the three `npm ... run check` scripts as single commands, and the plan's `npm --prefix ...
exec --` forms (they need the workspace's own node_modules). The orchestrator runs the full checks after the merge.

## TDD cycle log (Task 1)

16 cycles, one test per cycle, each red with exactly one failing test whose failure came from the code under test
(a not-implemented throw, an assertion on the value, or an ENOENT raised inside `checkVariants`). Log:
`C:/Users/LARSGY~1/AppData/Local/Temp/claude/2ab0ddc7f3bc9bac/eb5dc786-46cb-4f54-ba2f-01195618b0f1/scratchpad/exec-23-06/cycle-log.md`.
Refactorings: Extract Function `displayPath` (cycle 12, made in the green edit set and run green with it) and
Extract Function `missingFrom` (after cycle 16). The loop audit marked every loop no, with a reason in the log.
The CLI entry (build/verify/usage branches, `builtLayout`) is under `Stryker disable all` like check-cases.ts. It
had no cycle of its own and was proven by the real-tree runs, the RED run and both mutation proofs above.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical functionality] A test-state phrase split by a line wrap would pass the single-axis check**
- **Found during:** Task 1 (design of the per-line check)
- **Issue:** `keysOnTestState` matches substrings. The SKILL.md files hard-wrap prose, so a phrase that wraps
  across two indented lines would pass if each line were checked alone.
- **Fix:** the added lines of each file are joined and whitespace is collapsed before matching (cycle 13 test).
- **Commit:** 59c56d8

**2. [Rule 2 - Missing critical functionality] CRLF checkouts would mark every line as added**
- **Found during:** Task 1
- **Issue:** the builder reads either line ending and writes LF, so comparing a CRLF source line with an LF variant
  line would count every line as an addition.
- **Fix:** `variantAdditions` splits on `/\r?\n/` (cycle 7 test).
- **Commit:** 59c56d8

**3. [Rule 2] A failed build could leave an old stamp in place**
- **Fix:** build mode deletes the stamp before it runs the builder and writes the new one only after exit 0
  (measured in the RED run: `NO_STAMP` after the failed build).
- **Commit:** 59c56d8

**4. [Banned-word table] Builder comment wording**
- The replacement comment quotes the selfcheck label as `[crux 1]` in backticks, after the banned-word hook rejected
  the plain word.
- **Commit:** ef958f7

## Deferred Items

- `e2e-rgr-routing/RUN-GATE.md` lines 25-26 still say the composition anchor is something "`selfcheck-red.mjs`
  already asserts". That file is retired. The plan's RUN-GATE change covered only the pre-run checklist, and AFK
  ruling 6 covers build-variants.mjs comments, so it was left; one line for the phase-end code review.
- STATE.md, ROADMAP.md and REQUIREMENTS.md (AGD-07, AGD-08) were not updated: the brief reserves them for the
  orchestrator.

## Known Stubs

None.

## Threat Flags

None beyond the plan's register. T-23-17: `execFileSync(process.execPath, [builderPath], { stdio: 'inherit' })`
with a fixed argument list and no shell. T-23-18: the standard check builds before it verifies, RUN-GATE verifies
before any arm, and mutation proof 2 shows a stale stamp fails. T-23-19: the existence checks on every variant,
skill and artifact (tests 15, 16), and mutation proof 1.

## Self-Check: PASSED

- FOUND: .claude/skills/lz-red-workspace/tools/check-variants.ts
- FOUND: .claude/skills/lz-red-workspace/tools/check-variants.test.ts
- FOUND: 59c56d8 (ancestor of HEAD)
- FOUND: ef958f7 (HEAD)

## Reviewer gate (G1)

One reviewer did the contract check and a fresh code review together (one agent slot was free while
23-07 ran): 0 blocker, 2 warning, 7 info. Fixed by the orchestrator, test-first, one test per cycle:

- V6-1: the stamp now records a digest of each built tree (`treeStamp`), and verify reports a tree
  edited after the build. Measured on the real tree: a hand-added line in variant-b's lz-red SKILL.md
  turned verify to exit 1 with "variant-b: the tree ... changed since the build"; a rebuild turned it
  back to exit 0.
- V6-4: a stamp file that is not JSON gives one problem line naming the build command, not a stack
  trace.
- V6-5: an empty variant list or skill map is a problem, not "OK - 0 variants".
- V6-2: RUN-GATE says the build and `npm run check` delete and recopy the variant trees, so neither
  runs while an arm loads them.
- V6-7: RUN-GATE's three mentions of the retired `selfcheck-red.mjs` say it is retired; the one that
  told the operator to run it is replaced.

Left open: V6-3 (a test-state phrase split between an added line and an unchanged line; the whole-file
comparison it needs is a larger change than this plan's check), V6-6 (the command-line block stays
untested and excluded from Stryker; the real-tree runs prove it), V6-8 (a renamed routing table fails
loudly), V6-9 (`[crux 1]` is the quoted label that selfcheck-routing.mjs prints, kept as it is).
check-variants.test.ts: 20 tests pass.
