---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 11
subsystem: lz-tdd skill triggering (gap 3)
status: complete
tags: [gap-closure, descriptions, trigger-cases, lz-refactor, lz-red, lz-tdd-coach]
requires: [23-10]
provides:
  - lz-refactor description that names the next refactoring again and sends only explicit explanation asks to lz-tdd-coach
  - lz-tdd-coach description that claims only explicit explain, teach or walk-through asks
  - explain-mode bullets of lz-refactor and lz-red limited to explicit explanation asks
  - eight boundary trigger cases (trigger-lz-refactor-31..34, trigger-lz-red-37..40) and two coach grader fixtures
affects: [23-12]
tech-stack:
  added: []
  patterns: [minimal-pair trigger cases tagged boundary, coach grader beside the doing-skill graders]
key-files:
  created:
    - evals/lz-tdd/trigger-lz-refactor/trigger-lz-refactor-31/ (to -34)
    - evals/lz-tdd/trigger-lz-red/trigger-lz-red-37/ (to -40)
    - evals/fixtures/graders/skill-fired-lz-tdd-coach.json
    - evals/fixtures/graders/quiet-lz-tdd-coach.json
  modified:
    - plugins/lz-tdd/skills/lz-refactor/SKILL.md
    - plugins/lz-tdd/skills/lz-red/SKILL.md
    - plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md
    - .claude/skills/lz-red-workspace/tools/check-rgr-routing.evasions.mjs
decisions:
  - "Claude's reading of Lars's gap-3 ruling ('2: OK'), not his words: the same explicit-explanation rule covers lz-red's explain-mode bullet (lz-red-02 failed the same way on Opus); lz-tpp is not edited"
  - "Quiet boundary prompts carry no 'no changes' / 'no code' clause, so the only difference inside each pair is the explicit explanation ask (an advice-only clause would pull toward the doing skill's advice path under D-01)"
metrics:
  duration: 35min
  completed: 2026-11-30
actuals:
  tokens: 6100
  tasks: 2
  commits: 2
plan_head_before: 05bc933a91152ea6b241b3c075ed109855f28544
plan_head_after: 3a88e3f
---

# Phase 23 Plan 11: Explicit-explanation boundary between the doing skills and lz-tdd-coach Summary

lz-refactor's description says again that it names the next refactoring the code invites (then applies it and runs
the tests), lz-tdd-coach claims only asks that explicitly ask to explain, teach or walk through, the explain-mode
bullets of lz-refactor and lz-red take only explicit explanation asks, and eight minimal-pair trigger cases tagged
`boundary` pin the line on both sides.

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 | 87c3ed0 | fix(23-11): send only explicit explanation asks to lz-tdd-coach |
| 2 | 3a88e3f | test(23-11): pin the explicit-explanation boundary with trigger cases |

Base for the review diff: `05bc933`. Skill-text diff for the review gate:
`git diff 05bc933..87c3ed0 -- plugins/lz-tdd/skills`.

## Task 1: descriptions and explain bullets

- lz-refactor description: "It applies the next named Fowler or Kerievsky refactoring ... To explain a refactoring,
  smell, principle or pattern, use lz-tdd-coach." became "It names the next Fowler or Kerievsky refactoring the code
  invites, then applies it in small behavior-preserving steps and runs the tests after each. Only when the developer
  explicitly asks to explain a refactoring, smell, principle or pattern, use lz-tdd-coach." Every other sentence, both
  quoted trigger phrases and every exclusion are unchanged; no quoted phrase added; no new source name (D-16).
- lz-refactor explain-mode bullet: starts "a request that explicitly asks to explain ..."; the named-refactoring lookup
  item is gone; the no-code `/lz-tdd:lz-refactor` clause stays.
- lz-red explain-mode bullet: starts "a request that explicitly asks to explain a red-step concept"; the testing-stance
  item is gone. lz-red's description is untouched (diff touches lines 39-40 only).
- lz-tdd-coach description: opens "This skill should be used only when someone explicitly asks to explain or teach a
  test-driven development idea, or to walk them through red-green-refactor ..."; the testing-stance item left the
  red-step list; added "A question about which test, transformation or refactoring fits the code, with no request for
  an explanation, belongs to lz-red, lz-tpp or lz-refactor."; the exclusion of the three doing steps is kept. The
  body's reference pointer for the testing stance (line 68) stays.
- Step-1 opening lines and sibling-section headings are byte-identical (the variant builder in the lz-red-workspace
  check passed).

Description character counts (measured with check-skills' own `skillDescription`, cap 1536):

| Skill | Before (@841a20d, plan) | After |
|-------|-------------------------|-------|
| lz-red | 1498 | 1498 (unchanged) |
| lz-tpp | 1065 | 1065 (unchanged) |
| lz-refactor | 1440 | 1506 |
| lz-tdd-coach | 1084 | 1242 |

Grep gates (after):

| Gate | Expected | Measured |
|------|----------|----------|
| `rg -c -i 'explicitly'` lz-refactor / lz-red / lz-tdd-coach | >=1 each | 2 / 1 / 1 |
| `rg -c -F 'named-refactoring lookup'` lz-refactor | 0 | nothing printed (exit 1) |
| `rg -c 'testing stance'` lz-red | 1 | 1 |
| `rg -U -c "codebase's\s+testing\s+stance"` lz-tdd-coach | 1 | 1 |
| `rg -c -F "anything you'd refactor?"` lz-refactor | 1 | 1 |
| `rg -c -F 'what would you do with this?'` lz-refactor | 1 | 1 |
| `git diff 05bc933..HEAD` lz-tpp | no change | no change |

## Task 2: boundary cases and fixtures

| Case | Side | Prompt (short) |
|------|------|----------------|
| trigger-lz-refactor-31 | fire | `createUser(...)` with seven positional args: which named refactoring fits here? |
| trigger-lz-refactor-32 | quiet | same code: can you explain what introduce parameter object is and why it helps here? |
| trigger-lz-refactor-33 | fire | `Order.total()` reads only `Customer` fields: whats the refactoring here? |
| trigger-lz-refactor-34 | quiet | same code: teach me what the feature envy smell is and which refactoring removes it |
| trigger-lz-red-37 | fire | many tests in one style: how should the next test for `parseAmount` look so it fits in? |
| trigger-lz-red-38 | quiet | same setting: can you explain how you read a codebase's way of writing tests? just the idea |
| trigger-lz-red-39 | fire | about to write `slugify`: whats the starter test? |
| trigger-lz-red-40 | quiet | same: can you explain what a starter test is and why tdd begins with the degenerate case? |

Fire cases carry the suite's `skill-fired.md`, its two `sibling-quiet-*.md` and `coach-quiet.md`; quiet cases carry
the suite's `quiet.md` and `coach-fired.md`. Tags are `[trigger, <skill>, fire|quiet, boundary]`, never `baseline`.

check-cases RED and GREEN:

- RED (cases written, no fixtures): `node tools/evals/check-cases.ts` exit 1 with two problems,
  `grader coach-quiet has no fixture in evals/fixtures/graders` (first seen at trigger-lz-red-37) and
  `grader coach-fired has no fixture in evals/fixtures/graders` (first seen at trigger-lz-red-38).
- GREEN (fixtures added): exit 0, `check-cases: OK - 21 suites, 179 cases, 109 grader definitions, 109 fixtures`.

Gates: boundary prompts 8 (expected 8); boundary cases also tagged baseline 0 (expected 0); case files naming
lz-tdd-coach 8 (expected 8).

### Non-baseline cases that conflict with the ruling (recorded, not edited; retagging waits for Lars)

- trigger-lz-refactor-06 (fire for lz-refactor): "what does Extract Function actually do, and when should i reach for
  it ..." asks what a refactoring is, with no code in view; under the ruling an explanation ask belongs to
  lz-tdd-coach.
- trigger-lz-refactor-07 (fire for lz-refactor): "what does Replace Conditional with Polymorphism mean, and how is it
  different ..." is the same shape, an ask to explain a named refactoring.
- trigger-lz-refactor-09 (fire for lz-refactor): "whats the 'rule of three' about ..." asks to explain a refactoring
  principle, which lz-tdd-coach's description claims.

Borderline, judged consistent: trigger-lz-red-20 ("my brand-new test went green the very first time ... is that a
problem?") is about the developer's own test, so it stays the red step; trigger-lz-refactor-08 ("should i refactor
away from the Singleton?") is about code in view. All 20 baseline cases of the two suites were also read: none
explicitly asks for an explanation, so none conflicts.

## Verification (plan level)

- `node tools/evals/check-skills.ts`: OK - 4 skills, 8 example lines, 6 grader definitions.
- `npm --prefix .claude/skills/lz-red-workspace run check`: exit 0 (after the M18b re-anchor below).
- `npm --prefix .claude/skills/lz-refactor-workspace run check`: exit 0.
- `npm --prefix tools/evals run check`: exit 0, 203/203 tests, then check-cases and check-skills OK.
- `claude plugin validate . --strict`: Validation passed.
- No non-ASCII byte in any changed file.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Re-anchored the M18b evasion entry**
- **Found during:** Task 1, first `npm --prefix .claude/skills/lz-red-workspace run check`
- **Issue:** `check-rgr-routing.evasions.mjs` entry M18b finds the literal "- Explain mode: a request to explain a
  refactoring" in lz-refactor's SKILL.md; the new wording made it `[BAD TEST] ... anchor did not match`, so the check
  failed with `EVASIONS RED -- 1 problem(s)`.
- **Fix:** the entry's `find` and `repl` now carry "a request that explicitly asks to explain a refactoring"; the
  mutation (relabel the bullet "Reference mode") and its expected catch are unchanged. Re-run: CAUGHT, exit 0.
- **Files modified:** .claude/skills/lz-red-workspace/tools/check-rgr-routing.evasions.mjs
- **Commit:** 87c3ed0

**2. [Discretion] Quiet prompts without "no code changes"**
- The plan's suggested prompts for -34 and -40 ended "no code changes" / "no code". Under D-01 an advice-only clause
  sends an ask to the doing skill's no-edit path, so it would blur the pair. The quiet prompts end with "just the
  idea" / "just want to understand it" instead, and each pair differs only in the explicit explanation ask.

### Environment

- The worktree had no `node_modules`; `npm ci --ignore-scripts` from the committed lockfiles ran in `tools/evals`,
  `.claude/skills/lz-red-workspace` and `.claude/skills/lz-refactor-workspace` (none was a link into the main
  checkout). These are git-ignored and not committed.

## Known Stubs

None.

## Review gate (D-10, AGD-11) -- for the orchestrator

The executor cannot spawn subagents. The orchestrator runs the skill-text review gate on
`git diff 05bc933..87c3ed0 -- plugins/lz-tdd/skills` before plan 23-12 fixes its ref: one contract reviewer (this
plan's must_haves, Lars's gap-3 ruling as AFK row 2026-11-30T17:10:00Z quotes it, D-06, the D-17 rule list in
23-RESEARCH.md from line 691) and one unprimed reviewer with a neutral from-scratch brief (the four descriptions and
explain bullets, and "for each of these eight prompts, which skill would you load?" over the boundary prompts above).
Record here: the reviewers (naming the unprimed one), their findings, and each disposition.

- Reviewers: (orchestrator to fill)
- Findings and dispositions: (orchestrator to fill)
- Checks after fixes: (orchestrator to fill)

## Self-Check: PASSED

- FOUND: plugins/lz-tdd/skills/lz-refactor/SKILL.md, lz-red/SKILL.md, lz-tdd-coach/SKILL.md (modified)
- FOUND: the eight case folders and both fixtures (created)
- FOUND: 87c3ed0, 3a88e3f on HEAD
