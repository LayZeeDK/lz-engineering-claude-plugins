---
created: 2026-11-29
title: Settle the tddux-refactor items the 23-05 reviewer gate left open
area: planning
files:
  - plugins/tddux/skills/tddux-refactor/SKILL.md
  - plugins/tddux/skills/tddux-refactor/references/refactoring-without-tests.md
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.mjs
  - .planning/phases/23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact/23-05-SUMMARY.md
---

## Problem

The 23-05 reviewer gate (2026-11-29) left these open. No phase owns them yet; the milestone audit
must place or close each one. Ids are from the two review reports summarized in 23-05-SUMMARY,
"Reviewer gate (G1)".

- U5-5, "characterization tests have no report line": tddux-refactor's step 5 adds characterization
  tests but its only report line is REFACTOR; tddux-red reports a pinning test as `PIN:`, and tddux-red's
  branch (a) also claims tests for code that already works.
- U5-6, "seam order": SKILL.md says pin behavior first, then refactor; the no-tests reference breaks
  dependencies first when no seam exists.
- U5-13, "Sprout and Wrap inside the refactor step": the no-tests reference suggests techniques that
  add behavior.
- U5-9, "branch (c) wording": "before any test covers it" leaves a behavior change to code that is
  already tested without a branch; the wording is shared by the three step-1 procedures and pinned by
  the routing corpus, so a change needs its own routing round.
- D-12 deviation: dca3670 added two label-presence conditions to the existing
  `check-rgr-routing.mjs`, which D-12 counts as an edit beyond a selector change. The gate is still
  `.mjs`; porting it to TypeScript with a test was outside 23-05.

## Solution

Decide each item at the milestone audit: fix, fold into a later phase, or close with a reason.

## Resolution (2026-12-09)

Lars's PR #3 review asked to resolve this todo. Claude fixed the four wording items in
tddux@0.1.0 after review by the thermos bug and quality reviewers and plugin-dev:skill-reviewer
(two rounds), with the routing gate, evasion suite (22 caught / 8 open, baseline) and plugin
validation green:

- U5-5: tddux-refactor reports each characterization test with a `PIN:` line before its
  REFACTOR line, and before the stop sentence when the step stops.
- U5-6: step 5 follows the reference's change algorithm: break only the dependencies that keep a
  test out, pin, then refactor.
- U5-13: Sprout and Wrap are red-step moves in both the refactor and red references.
- U5-9: branch (c) drops the coverage clause in all five copies, so a behavior change to tested
  code also starts in tddux-red, which then updates the existing tests' expected results.
- D-12 deviation: moved with the other `.mjs` gates under Lars's D-05 ruling (2026-12-09):
  "Defer migrating .mjs scripts to the user-scope quality bar to a milestone after the repo
  transfer."
