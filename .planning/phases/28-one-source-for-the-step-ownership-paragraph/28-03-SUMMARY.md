---
phase: 28-one-source-for-the-step-ownership-paragraph
plan: 03
subsystem: evals
tags: [paid-eval-proposal, forced-sibling, routing, sc3, red-01]

requires:
  - phase: 28-02
    provides: "RED-01 routing in branch (a) and the committed, never-run routing eval folders routing-c11..c13"
provides:
  - "28-EVAL-PROPOSAL.md: RED-01's paid eval for Lars's decision (Arm A natural routing-c11..c13, Arm B six forced-sibling cases, both models, 72 sessions, about $10 to $16, reading rule fixed before any run)"
  - "SC3 evidence for the whole phase: four shipped files, no description change, no paid run"
affects: [milestone close (the RED-01 run and the -v2 grants smoke run, both behind Lars's yes)]

actuals:
  tokens: 2754
  tasks: 2
  commits: 1
plan_head_before: 01aace40f0c2c0f9f1851f1a5189f8ec61f3cca3
plan_head_after: fd8c06933587ae09784f0ce400a07e3f339c24cb

tech-stack:
  added: []
  patterns:
    - "Forced-sibling eval arm: start the prompt with the sibling's slash command so its step-1 table routes, grade on the target skill firing"

key-files:
  created:
    - .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-EVAL-PROPOSAL.md
  modified: []

key-decisions:
  - "Sessions follow rename-23.2's form (5 Sonnet, 3 Opus per case): 24 natural + 48 forced = 72 sessions"
  - "Cost band from rename-23.2: routing arm $0.083 per run (low) to base-refactor $0.130 (high), with a 2x margin per forced session"
  - "Reading rule (Claude's proposal): Arm B owner-fired per model against a 0.60 floor on the 95% Wilson interval; Arm A is a trigger check, not the verdict"
  - "No baseline arm at the phase base proposed; priced as an option (another 48 runs, about $8 to $12)"

requirements-completed: [RED-01]

coverage:
  - id: D1
    description: "RED-01 paid eval written as a proposal with arms, cases, models, sessions, cost, reading rule and one question for Lars"
    requirement: RED-01
    verification:
      - kind: other
        ref: "rg gates on 28-EVAL-PROPOSAL.md: 7 sections, 7 forced prompt lines, both model ids, rename-23.2 cited, one Blocked on Lars heading, ASCII only; git status --porcelain evals empty"
        status: pass
    human_judgment: true
    rationale: "Lars approves or declines the exact run; nothing has run"
  - id: D2
    description: "SC3: no description change and no paid run during the phase"
    requirement: RED-01
    verification:
      - kind: other
        ref: "git diff f3796b70..HEAD -- plugins (4 files, all SKILL.md hunks below the frontmatter); check-rgr-routing description rows 1507/1073/1510; check-skills OK; git log f3796b70..HEAD -- evals/results empty"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-12-12
status: complete
---

# Phase 28 Plan 03: RED-01 paid eval proposal and SC3 evidence Summary

**28-EVAL-PROPOSAL.md puts RED-01's paid eval to Lars: Arm A runs the natural routing-c11..c13 cases, and Arm B forces
`/tddux:tddux-tpp ` or `/tddux:tddux-refactor ` before each of the three asks and grades on tddux-red firing. It runs
72 sessions on Sonnet 5.5 and Opus 5.5, costs about $10 to $16 by rename-23.2's per-run cost, and has a reading rule
fixed before any run. Nothing ran. The SC3 checks over the whole phase show four shipped files, no description change
and no recorded run.**

## Performance

- **Duration:** about 5 min (00:03Z to 00:08Z)
- **Started:** 2026-12-12T00:03:45Z
- **Completed:** 2026-12-12T00:08Z
- **Tasks:** 2 of 2
- **Files modified:** 2 (the proposal and this SUMMARY)
- **phase-base:** f3796b70e10cd042ea91a859cb1a119fe9181a8a (28-01's plan-base; the parent of 3fe58db8, "guard the
  routing copies against ask-class drift")

## Accomplishments

- The proposal has seven sections in Lars's reading order: what the run shows (and why only the forced-sibling arm
  measures branch (a)), the suite design with every case's prompt and grader and the folder it would go in
  (`evals/tddux/routing-forced/`), models and sessions with the run set as a fenced JSON block, the cost estimate with
  the cited RESULTS.md lines and arithmetic, the reading rule, when it runs, and one `Blocked on Lars` question.
- The proposal also names what the run does not show (the lift over the old wording, which needs a baseline arm at
  `f3796b70`) and prices that arm as an option. Claude does not recommend it for this run.

## Task Commits

1. **Task 1: RED-01 paid eval proposal** - `fd8c0693` (docs)
2. **Task 2: SC3 evidence** - no code commit; read-only checks recorded below, then a push

## Task 1 gates

| Gate | Result |
|------|--------|
| `rg -c '^## '` | 7 |
| non-ASCII byte | none (exit 1) |
| `routing-c1[123]` lines | 8 |
| `/tddux:tddux-(tpp\|refactor) ` lines | 7 (the six prompt lines plus the Arm B summary line) |
| model id lines | 5 |
| `rename-23\.2` lines | 6 |
| `^## Blocked on Lars` | 1 |
| `git status --porcelain evals \| rg -c .` | exit 1 (no eval file created) |
| banned-word scan (global CLAUDE.md table) | exit 1 |
| staged-diff email allowlist scan | no output |

## SC3 evidence (phase base `f3796b70` to HEAD `fd8c0693`)

(a) `git diff --name-only f3796b70 -- plugins`:

```
plugins/tddux/references/red-green-refactor.md
plugins/tddux/skills/tddux-red/SKILL.md
plugins/tddux/skills/tddux-refactor/SKILL.md
plugins/tddux/skills/tddux-tpp/SKILL.md
```

The plan's verify form (`git diff --name-only "$(git log --format=%H -1 --grep='guard the routing copies against
ask-class drift')~1" -- plugins`) resolves to the same base and lists the same four files.

(b) `git diff --unified=0 f3796b70 -- plugins/tddux/skills | rg '^(\+\+\+|@@)'`:

```
+++ b/plugins/tddux/skills/tddux-red/SKILL.md
@@ -33,2 +33,3 @@ and its sibling skill tddux-refactor.
@@ -170,0 +172,2 @@ reference leaf that carries the detail; do not restate a leaf's content here.
+++ b/plugins/tddux/skills/tddux-refactor/SKILL.md
@@ -163,0 +164,2 @@ request and no skill in this loop owns it; say so plainly and answer directly.
+++ b/plugins/tddux/skills/tddux-tpp/SKILL.md
@@ -165,0 +166,2 @@ plainly and answer directly.
```

Closing frontmatter line (`rg -n '^---$'`, second match): tddux-red 19, tddux-refactor 20, tddux-tpp 17 (tddux-coach
20, unchanged). Every changed SKILL.md hunk starts below its file's frontmatter: tddux-red at 33 and 170 (> 19),
tddux-refactor at 163 (> 20), tddux-tpp at 165 (> 17). No skill description changed.

(c) `node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts` (exit 0):

```
  [PASS] [cls] description char cap -- tddux-red -- 1507 chars, 29 of headroom
  [PASS] [cls] description char cap -- tddux-tpp -- 1073 chars, 463 of headroom
  [PASS] [cls] description char cap -- tddux-refactor -- 1510 chars, 26 of headroom
SUMMARY: RGR-ROUTING GREEN -- 13 corpus cases ...
```

The acceptance count `rg -c 'description char cap -- tddux-(red -- 1507|tpp -- 1073|refactor -- 1510) chars'` printed
3. `node tools/evals/check-skills.ts` printed `check-skills: OK - 4 skills, 9 example lines, 6 grader definitions`
(exit 0).

(d) `git log --oneline f3796b70..HEAD -- evals/results | rg -c .` printed nothing and exited 1: no paid run was
recorded. No `claude`, `claude -p` or `claude plugin eval` command ran in this plan.

## CI

Pushed `01aace40..fd8c0693` to gsd/tddux-0.1.1.

| Run | Workflow | Event | Head | Conclusion |
|-----|----------|-------|------|------------|
| 48903173258 | Names check | push | fd8c0693 | success |

No mutation row applies: this plan changes no code path. Evals check (48903183535) and Names check (48903183475)
also started on the pull_request event for `fd8c0693`.

## Stryker disable comments

None.

## Lock slots

None. No local Stryker run.

## Deviations from Plan

**1. The forced-prompt gate counts 7, not 6.** The `/tddux:tddux-(tpp|refactor) ` pattern also matches the Arm B
summary line in section 1, which names both commands. The plan asks for 6 or more, so the gate passes; the six prompt
lines are all present.

**2. The run set's `ref` is a placeholder.** The run-set schema needs a 40-hex commit, but the commit that holds the
forced-sibling cases does not exist until Lars says yes. The JSON in the proposal says so in the `ref` value, and the
text names today's last shipped-text commit (`142eb64a`).

## Issues Encountered

None.

## Known Stubs

None.

## Next Phase Readiness

- The orchestrator puts the `Blocked on Lars` item in 28-EVAL-PROPOSAL.md to Lars. The run belongs to milestone close.
- If the D-07 review changes shipped text, the SC3 checks above have to run again on the new last commit (the
  description rows above are the reference values).

## Self-Check: PASSED

- FOUND: .planning/phases/28-one-source-for-the-step-ownership-paragraph/28-EVAL-PROPOSAL.md
- FOUND: fd8c0693 (ancestor of HEAD)

## Update after the review rounds (2026-12-12, orchestrator)

The SC3 record above was taken before the code review fix WR-02 (d5dfbf04), which added a fifth shipped file,
plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md. At 4cdc1849 the shipped diff covers five
files, every SKILL.md frontmatter block is still byte-identical to f3796b70, and no paid run happened
(28-SECURITY.md). The eval proposal now has Arm A with five cases, 88 sessions, about $11 to $19.
