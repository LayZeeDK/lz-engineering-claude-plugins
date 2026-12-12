---
phase: 27-eval-harness-and-security-debt
reviewed: 2026-12-11
depth: standard
status: issues_found
findings:
  critical: 1
  warning: 9
  info: 14
parts:
  - 27-REVIEW-A.md (harness source and workflows, 24 files)
  - 27-REVIEW-B.md (test files and fixtures, 23 files)
---

# Phase 27 code review (merged)

Two `gsd-code-reviewer` runs at standard depth over the phase range 09d1d8e9..f2902dc0. This file merges them with
phase-wide ids; each row names its source finding. Evidence, reproduction and suggested fixes are in the part files.

## Critical

| Id | Source | Finding | Disposition |
|----|--------|---------|-------------|
| CR-01 | A CR-01 | Re-aggregating a pre-rename run set silently drops recorded results whose case tags changed since (repro-22.1: refactor arm 21 runs instead of 30, recall 6/7 instead of 8/10); aggregating in place would overwrite committed RESULTS.md | Fix: aggregate refuses when a recorded result falls outside the plan, naming it |

## Warning

| Id | Source | Finding | Disposition |
|----|--------|---------|-------------|
| WR-01 | A WR-01 + B WR-02 | `assertLinksInside` accepts a link to the template root or to a folder holding the link; `copyTemplate` then recurses (ELOOP after a partial copy); the test pins the walk only | Fix: refuse a link whose target contains the link; test through `copyTemplate` |
| WR-02 | A WR-02 | Templates are still shared across checkouts (folder name hashes the recipe only); concurrent builds can delete each other's folder | Record: code predates the phase, not in any Phase 27 requirement; carried to the milestone review round |
| WR-03 | A WR-03 | Silent fallbacks: a corrupt `started.json` resumes in the computed folder; a suite.json failing `suiteSchema` is dropped from staged cases without naming it | Fix: fail loudly naming the file |
| WR-04 | B WR-01 | Byte-exact tests (apply-suites sha256 pins, port-cases drift) fail on a Windows checkout with `core.autocrlf=true`; CI passes only because it turns autocrlf off | Fix: `.gitattributes` forcing LF for the compared trees |
| WR-05 | B WR-03 | Grandchild-kill test has no positive control: passes if the grandchild never started | Fix: assert the grandchild ran before asserting it was killed |
| WR-06 | B WR-04 | Mutation-rows guard ignores `stryker.test-code.config.ts` (D-07(e) says each config) | Fix: check the test-code row's `mutate` list too |
| WR-07 | B WR-05 | Install-scripts guard catches only `npm ci`; `npm install`, `npm i`, `npm rebuild`, `--ignore-scripts=false` pass | Fix: widen the rule to every npm install command and refuse the `=false` form |
| WR-08 | B WR-06 | Writer tests read their output through lenient reader schemas (`.catch(true)`, unknown keys dropped), so a writer that omits `scored` or `weight` still passes | Fix: read written files strictly in those tests |
| WR-09 | B WR-07 | Six changed error messages pinned only by partial regexes (templates.test.ts:185, 186, 189, 534, 535, 598) | Fix: exact pins |

## Info (recorded, not fixed in this phase)

| Id | Source | Finding |
|----|--------|---------|
| IN-01 | A IN-01 | Old spelling detected only from selected names; a run set selecting only advice-only or harness-probes would miss results (none committed) |
| IN-02 | A IN-02 | Link check and copy are separate walks; could move into cpSync's `filter` |
| IN-03 | A IN-03 | `marketplaceSchema` comment overstates: one malformed entry empties the `plugins` list |
| IN-04 | A IN-04 | names-check installs the whole tools/evals dev toolchain for Zod |
| IN-05 | A IN-05 | v2 grants limit edits, but vitest runs written code; space-in-parentheses rules unproven until a measured run |
| IN-06 | A IN-06 | Test-only exports: `slimOutput`, `pluginEvalStartedSchema`, unread manifest schema fields |
| IN-07 | B IN-01 | fd-closing test checks nothing off Linux |
| IN-08 | B IN-02 | Stage tests depend on the internal `${dir}.tmp-<pid>` name |
| IN-09 | B IN-03 | Drift test reads records through `evalRepo(process.env)` but compares against `import.meta.dirname`, and repeats CLI logic |
| IN-10 | B IN-04 | Committed-run-set test lists failures in directory order |
| IN-11 | B IN-05 | `forbiddenRules` misses broad scoped grants |
| IN-12 | B IN-06 | Mutation-rows reader ignores `!` pattern order |
| IN-13 | B IN-07 | Formatting typo, identity.test.ts:78 |
| IN-14 | B IN-08 | `jsonLines` silently drops malformed call-log lines in tests |

Fix scope for `gsd-code-fixer`: CR-01, WR-01, WR-03 .. WR-09. WR-02 and every Info item stay open with the reasons
above.
