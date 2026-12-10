---
phase: 26-refactor-workspace-port
plan: 07
subsystem: refactor-and-red-workspace-checks
status: complete
tags: [typescript, erasableSyntaxOnly, samples, hygiene, readme, gitignore, captures]
requires: [26-06]
provides:
  - "both samples tsconfig.json files set erasableSyntaxOnly and jsx preserve and include .ts/.tsx/.mts/.cts samples"
  - "both extract-samples.ts read tilde fences, close a fence only on a bare marker of its own character at least as long, extract ts/typescript/tsx/mts/cts fences under the matching extension, and start node_modules/typescript/bin/tsc with process.execPath and no shell"
  - "tools/lib/erasable-fences.ts: erasableFences(repoRoot) compiles every TypeScript fence in plugins/**/*.md (ignore fences included) in one in-memory program and returns only TS1294 findings with file and Markdown line; tsFences(markdown) is the fence reader"
  - "the refactor sample check prints `erasable-fences: N fence(s) compiled, M TS1294 finding(s)` before its first `extract-samples:` line and fails on a finding"
  - "check-hygiene exports scopeFloor { wide: 199, verbatim: 196 } and adds a below-the-floor gap per scan set"
  - "plugins/tddux/README.md has an Install section; identity.test.ts compares its /plugin lines with the root README's Installation section and guards .gitignore comments"
  - "baseline/ported: the 40 post-port captures plus record/workspace-check.txt"
affects: [26-08, 26-09, 26-10, 26-11, 26-12, 26-13, 26-14, 26-15, 26-16, 26-17, 26-18]
requirements-completed: [PORT-07, PORT-09, SRC-03, PORT-01]
tech-stack:
  added: []
  patterns:
    - "a compiler-judged check over Markdown snippets: in-memory source files behind a wrapped CompilerHost, filtered to one diagnostic code"
    - "a temp-copy test that starts the workspace compiler links the real node_modules as a junction and unlinks it before removing the temp tree"
key-files:
  created:
    - .claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.ts
    - .claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.test.ts
    - .planning/phases/26-refactor-workspace-port/baseline/ported/
  modified:
    - .claude/skills/tddux-red-workspace/tsconfig.json
    - .claude/skills/tddux-refactor-workspace/tsconfig.json
    - .claude/skills/tddux-red-workspace/extract-samples.ts
    - .claude/skills/tddux-red-workspace/extract-samples.test.ts
    - .claude/skills/tddux-refactor-workspace/extract-samples.ts
    - .claude/skills/tddux-refactor-workspace/extract-samples.test.ts
    - .claude/skills/tddux-refactor-workspace/package.json
    - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.test.ts
    - .claude/skills/tddux-red-workspace/e2e-red-gilded-rose/RUN-GATE.md
    - .claude/skills/tddux-red-workspace/e2e-red-gilded-rose/targets.json
    - .claude/skills/tddux-red-workspace/e2e-red-radix-ng/suite.json
    - .claude/skills/tddux-red-workspace/e2e-red-radix-ng/targets.json
    - .claude/skills/tddux-red-workspace/e2e-red-srvx/suite.json
    - .claude/skills/tddux-red-workspace/e2e-red-srvx/targets.json
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/RUN-GATE.md
    - .claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json
    - .claude/skills/tddux-red-workspace/fixtures/transcripts/README.md
    - .gitignore
    - plugins/tddux/README.md
    - tools/evals/identity.test.ts
    - .github/workflows/evals-mutation.yml
    - .planning/phases/26-refactor-workspace-port/baseline/capture.ts
  deleted:
    - .claude/skills/tddux-refactor-workspace/tools/check-erasable-ts.ts
    - .claude/skills/tddux-refactor-workspace/tools/check-erasable-ts.test.ts
decisions:
  - "the erasable pass keeps the old tokenizer's fence rules (any indentation, first [\\w+-]* token of the info string, a TypeScript fence left open runs to EOF) so its scope is at least the old one: 287 fences, the same count the old tsBlocks reads"
  - "a TS1294 diagnostic that maps to no fence still becomes a finding under the compiler's file name, so nothing is dropped silently"
  - "the extract-samples fence reader now closes only on a bare run of the opening character at least as long as the opener; extraction counts stayed 259 (refactor) and 10 (red)"
  - "the install-line test compares the plugin README with the root README's Installation section, because the root README's migration section has /plugin lines of its own"
  - "in the superseded gilded-rose RUN-GATE.md the retired script's command lines are removed and its timing paragraph now says the battery was retired; nothing else in that record changed"
metrics:
  duration: "~18 min"
  started: 2026-12-10T03:41:32Z
  completed: 2026-12-10T03:58:52Z
  tasks: 3
  files: 27
actuals:
  tokens: 37000
  tasks: 3
  commits: 3
plan_head_before: 546220a4e446f524bb015143368d2e6e90526c94
plan_head_after: c04a2c3d95904bf12d5e42c1bd12b15d38f23ce8
coverage:
  - deliverable: "samples compile with erasableSyntaxOnly through process.execPath in both workspaces"
    human_judgment: false
    verification:
      - { kind: test, ref: ".claude/skills/tddux-refactor-workspace/extract-samples.test.ts", status: pass }
      - { kind: test, ref: ".claude/skills/tddux-red-workspace/extract-samples.test.ts", status: pass }
      - { kind: command, ref: "D-15 spawn gate rg (exit 1)", status: pass }
  - deliverable: "TS1294-only compile of every shipped fence replaces check-erasable-ts"
    human_judgment: false
    verification:
      - { kind: test, ref: ".claude/skills/tddux-refactor-workspace/tools/lib/erasable-fences.test.ts", status: pass }
      - { kind: command, ref: "node .claude/skills/tddux-refactor-workspace/extract-samples.ts", status: pass }
  - deliverable: "hygiene floor, no live selfcheck-red name, README install lines, clean .gitignore comments"
    human_judgment: false
    verification:
      - { kind: test, ref: ".claude/skills/tddux-refactor-workspace/tools/check-hygiene.test.ts", status: pass }
      - { kind: test, ref: "tools/evals/identity.test.ts", status: pass }
      - { kind: command, ref: "selfcheck-red gate rg (exit 1)", status: pass }
  - deliverable: "post-port captures"
    human_judgment: false
    verification:
      - { kind: command, ref: "capture.ts --check baseline/ported (40 same, 0 differ)", status: pass }
---

# Phase 26 Plan 07: compiler-judged samples, hygiene floor and install lines Summary

The TypeScript compiler now decides erasable syntax: both sample checks compile with `erasableSyntaxOnly` through the
workspace's own `typescript/bin/tsc` started with `process.execPath`, and a new `tools/lib/erasable-fences.ts`
compiles all 287 TypeScript fences under `plugins/` in memory and fails only on TS1294. The tokenizer is gone, the
hygiene check has a numeric floor, the plugin README carries the install lines, `.gitignore` comments are clean, and
`baseline/ported/` holds the captures later plans compare against.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 (tracer) | Compile every extracted sample with erasableSyntaxOnly through process.execPath | 92a09ff2 | both tsconfig.json, both extract-samples.ts and their tests |
| 2 | Replace check-erasable-ts with a TS1294-only compile of every shipped fence | 013d1766 | tools/lib/erasable-fences.ts + test, refactor extract-samples.ts + test, package.json, capture.ts; check-erasable-ts.ts + test deleted |
| 3 | Hygiene floor, stale names, README install lines, .gitignore comments; post-port captures | c04a2c3d | check-hygiene.ts + test, nine red suite notes and docs, .gitignore, plugins/tddux/README.md, identity.test.ts, evals-mutation.yml, baseline/ported/ |

## What changed

- **Task 1.** The tracer gate re-ran its verify commands (both sample checks, both workspace checks, copies.test.ts,
  the D-15 gate) before Task 2 started; all passed. Scratch control: with `samples/probe-enum.ts` holding
  `export enum Color { Red }` in the refactor workspace, `node node_modules/typescript/bin/tsc --strict --noEmit -p
  tsconfig.json` printed `samples/probe-enum.ts(1,13): error TS1294: This syntax is not allowed when
  'erasableSyntaxOnly' is enabled.` and exited 2; the file was then deleted (`samples/` is git-ignored).
- **Task 2.** Fence counts: the old `check-erasable-ts` `tsBlocks` reads 287 fences over `plugins/**/*.md`
  (refactor 259, red 10, tpp 18, measured with a scratch probe before the deletion); the new line reads
  `erasable-fences: 287 fence(s) compiled, 0 TS1294 finding(s)`. A second probe found 0 of the 287 fences with a parse
  error, so no fence hides a TS1294 behind a syntax error. Tests: a parameter property after
  `@Inject(forwardRef(() => Dep))` is reported at its line; a `tsx` fence with `<p>Don't panic</p>` and
  `constructor(private size: number) {}` is reported; an enum in a `ts ignore` fence is reported; clean and
  undeclared-name fences give nothing; findings follow sorted path order and only `plugins/**/*.md` is read.
- **Task 3.** `capture.ts --check baseline/before` printed exactly:

  ```
  DIFFERS hygiene at line 6: expected "  [PASS] [cls] hygiene scope floor -- plugin-wide references + README + ATTRIBUTION.md + tddux-tpp reached -- wide 199 / verbatim 196 (197 / 190 before the D-21 widen)" got "  [PASS] [cls] hygiene scope floor -- plugin-wide references + README + ATTRIBUTION.md + tddux-tpp reached -- wide 199 / verbatim 196"
  DIFFERS extract-samples at line 1: expected "extract-samples: 259 module(s) extracted, 0 fence(s) skipped (ts ignore)" got "erasable-fences: 287 fence(s) compiled, 0 TS1294 finding(s)"
  capture: 38 same, 2 differ
  ```

  Then `capture.ts --write baseline/ported` wrote 40 captures and `record/workspace-check.txt` (no SPAWNED line), and
  `--check baseline/ported` printed `capture: 40 same, 0 differ`. The scan of `ported/` found no email-shaped token and
  no home path; the only absolute paths are the public suite checkouts under `D:/projects/github/...`, the same lines
  `baseline/before` already holds.

## Verification

- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0 after each task (338, 324, 327 pass),
  then the red workspace check: exit 0 (643 pass); always one after the other.
- `node --test tools/evals/identity.test.ts tools/evals/copies.test.ts .../tools/check-hygiene.test.ts`: 95 pass, 0 fail.
- `tsc -p tools/evals/tsconfig.json` and `tsc -p tsconfig.tools.json` (refactor) through each tree's own TypeScript:
  exit 0.
- D-15 gate: exit 1 (positive control: 2 hits in HEAD's red extract-samples.ts). selfcheck-red gate: exit 1 (positive
  control without the RESULTS exclusion lists `e2e-red-gilded-rose/EVAL-RESULTS.md`). `.gitignore` comment gate: exit
  1 (13 hits at the plan base). `git ls-files .claude/skills | rg -c check-erasable-ts`: exit 1.
- `rg -c '"erasableSyntaxOnly": true'` prints 1 for each tsconfig.json; `rg -c '^[/]plugin (...)$' plugins/tddux/README.md`
  prints 2; `before the D-21 widen` absent from check-hygiene.ts; `git diff --stat 9ba378ad -- plugins` lists only
  `plugins/tddux/README.md`; 40 `ported/*.txt` files; `rg -c '&&node'` in the refactor package.json exits 1.
- No `claude` session, no Stryker run, no full tools/evals check, no push. The allowlist scan of each staged diff
  printed nothing.

## Deviations from Plan

**1. [Rule 1 - Bug] The refactor check chain did not run e2e-nx/args.test.ts or e2e-nx/suite.test.ts**
- **Found during:** Task 2, editing the same `check` script.
- **Issue:** a missing space (`e2e-nx/args.test.tse2e-nx/suite.test.ts`, from a6f006f3) joined two test paths into
  one that matched no file, and `node --test` ran neither.
- **Fix:** split the two paths. **Commit:** 013d1766.

**2. [Rule 3 - Blocking] The extract-samples temp-copy tests link the workspace node_modules**
- **Issue:** the copied script now starts `node_modules/typescript/bin/tsc` beside itself, which a bare temp tree
  lacks. **Fix:** each test makes a junction to the real `node_modules` and unlinks it before removing the temp tree, so
  the removal never reaches the real folder; the refactor copy also gets `tools/lib/erasable-fences.ts` and
  `catalog-walk.ts`. **Commits:** 92a09ff2, 013d1766.

**3. [Plan wording] The install-line test reads the root README's Installation section, not the whole file**
- **Issue:** the root README's "Moving an existing install" section has three more `/plugin` lines, so "the `/plugin`
  lines of both READMEs are equal" cannot hold. **Fix:** the test compares the plugin README with the lines of the
  `## Installation` section, pins them to the two expected lines, and tests the section reader. **Commit:** c04a2c3d.

**4. [Scope] Extra extract-samples tests beyond the three the plan names**
- Added legs for a non-erasable enum, a fence nested in a longer fence, an info-string marker that does not close, a
  tilde fence not closed by backticks, and (red) a file-naming fence keeping its extension, so the new fence rule is
  pinned in both copies.

**Total deviations:** 4 (one pre-existing bug fixed, one test-harness need, one plan wording, one test addition).
**Impact:** no behaviour change beyond the two intended capture differences.

## Known Stubs

None.

## Threat Flags

None new. T-26-16: both sample checks start `typescript/bin/tsc` under the workspace with `process.execPath` and no
shell; the D-15 gate covers both workspaces and tools/evals. T-26-17: the erasable scope is the old checker's (287 =
287) and fixtures prove both known tokenizer misses. T-26-18: identity.test.ts pins the plugin README's lines to the
root README's Installation section. T-26-19: the rewritten comments passed the staged-diff scan and identity.test.ts
now fails on a planning id or `.mjs` name in a `.gitignore` comment.

## Self-Check: PASSED

- FOUND: tools/lib/erasable-fences.ts, tools/lib/erasable-fences.test.ts, baseline/ported/extract-samples.txt
  (contains `exit: 0`), plugins/tddux/README.md (contains `/plugin install tddux@tddux`)
- FOUND commits: 92a09ff2, 013d1766, c04a2c3d (ancestors of HEAD)
- `capture.ts --check baseline/ported`: 40 same, 0 differ
