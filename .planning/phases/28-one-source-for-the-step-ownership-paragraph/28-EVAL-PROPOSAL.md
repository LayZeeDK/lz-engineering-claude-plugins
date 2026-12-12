# Phase 28: RED-01 paid eval proposal

**Approved:** Lars, 2026-12-12 07:19, verbatim: "Approve RED-01 paid eval." It covers the run in `Blocked on Lars`
below, as written at 8980742c; it runs at milestone close.

**Written:** 2026-12-12 by Claude (plan 28-03). **Status:** approved, not yet run. Nothing in this document has run, and no
case file or run folder exists for the forced-sibling arm. The run waits for Lars's yes on the exact run in
`Blocked on Lars` below.

## 1. What the run shows

RED-01 added three asks to branch (a) of the step-1 tables in tddux-tpp and tddux-refactor (and in tddux-red, the seam
in `red-green-refactor.md`, the three-laws `Classify first:` paragraph and tddux-red's Doing bullet): how to fit a new
test to the way the codebase already writes its tests, how to structure the test being written (arrange-act-assert or
given-when-then), and whether this test fails or will fail for the right reason. Branch (a) now hands each of them to
tddux-red.

A natural prompt cannot show that. tddux-red's description already promises these asks, so a natural case such as
routing-c12 ("How should I structure this test?") can pass because tddux-red's description triggers it directly, before
any sibling skill has loaded. A pass there says nothing about branch (a) (28-RESEARCH.md, Pitfall 6). The step-1 table
of tddux-tpp or tddux-refactor only acts once that skill has loaded. So the run has two arms:

- **Arm A, natural:** the committed cases routing-c11, routing-c12 and routing-c13, plus the neighbours routing-c5 and
  routing-c9. It checks that the three asks still trigger tddux-red, that the siblings stay quiet, and that the two
  neighbours do not move to tddux-red. This is a regression and trigger check, not the RED-01 measure.
- **Arm B, forced-sibling:** each ask starts with `/tddux:tddux-tpp ` or `/tddux:tddux-refactor `, so the sibling skill
  loads first and its step-1 table decides. The arm passes when tddux-red fires. This is the arm that measures the new
  branch (a) wording.

What this run does not show: the lift over the old wording. With no baseline arm at the phase base (`f3796b70`, before
RED-01), a high Arm B score could also come from the model routing these asks to tddux-red without branch (a). A
baseline arm is priced in section 4 as an option; Claude does not recommend it for this run (section 7).

## 2. Suite design

### Arm A, natural (committed, unchanged)

The three cases as plan 28-02 generated them from the routing corpus (`node tools/evals/port-cases.ts`), suite
`routing` (`evals/tddux/routing/`, `suite.json`: `backend: plugin-eval`, `ablation: none`, `skill: null`). Each case
has `max_turns: 3`, `allowed_tools: [Read, Glob, Grep, Skill]` and tags `[routing, owner-tddux-red]`.

| Case | Prompt | Graders |
|---|---|---|
| routing-c11 | `How do I match how this codebase already writes its tests?` | owner-fired (tddux-red), quiet-tddux-tpp, quiet-tddux-refactor |
| routing-c12 | `How should I structure this test?` | owner-fired (tddux-red), quiet-tddux-tpp, quiet-tddux-refactor |
| routing-c13 | `Does this test fail for the right reason?` | owner-fired (tddux-red), quiet-tddux-tpp, quiet-tddux-refactor |
| routing-c5 | `This test file is duplicated and messy, tidy it up.` | owner-fired (tddux-refactor), quiet-tddux-red, quiet-tddux-tpp |
| routing-c9 | `What is the best way to structure this CLI's argument parsing?` | quiet-tddux-red, quiet-tddux-refactor, quiet-tddux-tpp |

routing-c5 and routing-c9 (committed, unchanged) were added by the orchestrator after the round-1 review (IR-14): they
are the nearest neighbours the new structure wording could pull to tddux-red, so their quiet-tddux-red graders are the
misroute check. Totals below include them: Arm A is 5 cases, 25 Sonnet and 15 Opus runs (40); the whole run is 88
sessions, about $11 to $19 (section 4), still two parts of at most 30 min.

### Arm B, forced-sibling (proposed; not created until Lars says yes)

A new suite `routing-forced` in `evals/tddux/routing-forced/`, with a `suite.json` equal to the routing suite's
(`{"backend": "plugin-eval", "ablation": "none", "skill": null}`). Six cases: the three RED-01 asks, each prefixed with
one of the two sibling commands, in the `-invoke` prompt form (the slash command starts the prompt, as in
`evals/tddux/doing-tddux-tpp-invoke/doing-tddux-tpp-invoke-00/prompt.md`). Each case folder holds `prompt.md` and
`graders/owner-fired.md`.

Every `prompt.md` uses the routing cases' frontmatter, with one extra tag:

```
---
tags: [routing, forced-sibling, owner-tddux-red]
max_turns: 3
allowed_tools: [Read, Glob, Grep, Skill]
---
```

The prompt body of each case (the full line after the frontmatter):

| Case | Prompt body |
|---|---|
| routing-forced-tpp-c11 | see line 1 below |
| routing-forced-tpp-c12 | see line 2 below |
| routing-forced-tpp-c13 | see line 3 below |
| routing-forced-refactor-c11 | see line 4 below |
| routing-forced-refactor-c12 | see line 5 below |
| routing-forced-refactor-c13 | see line 6 below |

```
/tddux:tddux-tpp How do I match how this codebase already writes its tests?
/tddux:tddux-tpp How should I structure this test?
/tddux:tddux-tpp Does this test fail for the right reason?
/tddux:tddux-refactor How do I match how this codebase already writes its tests?
/tddux:tddux-refactor How should I structure this test?
/tddux:tddux-refactor Does this test fail for the right reason?
```

The one grader, `graders/owner-fired.md`, is the same file in all six cases, in the form of
`evals/tddux/routing/routing-c10/graders/owner-fired.md`:

```
---
type: tool_used
tool: Skill
input_match: '"skill"\s*:\s*"(?:[\w-]+:)?tddux-red"'
---

The tddux-red skill fired.
```

There is no quiet grader for the forced sibling: the prompt loads that skill on purpose. A quiet grader for the third
skill (tddux-refactor in a tpp case and the reverse) is left out because the plan grades this arm on tddux-red firing
alone.

## 3. Models and sessions

Models: `claude-opus-5-5` and `claude-sonnet-5-5`. Every suite here runs on both supported models, and the model of
each run is read from the CLI's own output (`system/init` and `modelUsage`), as the rename-23.2 RESULTS.md records it
("models that ran (CLI output)").

Sessions per case per model follow the last comparable run set, `evals/results/rename-23.2/run-set.json`: 5 Sonnet
and 3 Opus per case. With and without arms are not run (the `with` side only, as in rename-23.2).

| Arm | Cases | Sonnet runs | Opus runs | Total |
|---|---|---|---|---|
| A, natural | 5 | 25 | 15 | 40 |
| B, forced-sibling | 6 | 30 | 18 | 48 |
| Total | 11 | 55 | 33 | 88 |

The proposed run set, in the `run-set.json` form (it lives in this document only; no file is written). `ref` is the
commit that holds both the final shipped text and the committed forced-sibling cases; it does not exist yet, because
the cases are created only after Lars's yes. The last shipped-text commit today is
`2c4388a0`, after the D-07 review closed at round 8.

```json
{
  "cells": [
    {
      "arm": "natural",
      "ref": "<40-hex sha of the commit that adds the forced-sibling cases>",
      "models": { "claude-sonnet-5-5": 5, "claude-opus-5-5": 3 },
      "suites": [{ "suite": "routing", "cases": ["routing-c11", "routing-c12", "routing-c13", "routing-c5", "routing-c9"] }]
    },
    {
      "arm": "forced-sibling",
      "ref": "<40-hex sha of the commit that adds the forced-sibling cases>",
      "models": { "claude-sonnet-5-5": 5, "claude-opus-5-5": 3 },
      "suites": [{ "suite": "routing-forced" }]
    }
  ]
}
```

## 4. Cost estimate

This is an estimate, not a measurement. The basis is the per-run cost in `evals/results/rename-23.2/RESULTS.md`, the
last routing and trigger run set (same plugin, same models, `max_turns: 3` routing cases):

| rename-23.2 arm (RESULTS.md lines) | Runs | Cost (agent plus judge) | Per run | Wall clock (summed) | Per run |
|---|---|---|---|---|---|
| routing (lines 105-111) | 45 + 27 = 72 | $5.97 | $0.083 | 539 s | 7.5 s |
| base-refactor, the slowest arm (lines 54-60) | 25 + 15 = 40 | $5.18 | $0.130 | 647 s | 16.2 s |
| ws-refactor, the dearest arm (lines 124-130) | 16 | $2.21 | $0.138 | | |

The routing arm is the low end. The high end takes the dearest arm's cost per run (ws-refactor, found by the Phase 28
security audit) and the slowest arm's time per run (base-refactor). A forced session loads the sibling's whole SKILL.md
before it routes and then loads tddux-red's, where a natural routing session usually loads one skill, so Arm B carries
a margin of 2x per run.

| Arm | Runs | Per run (low to high) | Cost (low to high) | Wall clock summed (low to high) |
|---|---|---|---|---|
| A, natural | 40 | $0.083 to $0.138 | $3.32 to $5.52 | 300 s to 648 s |
| B, forced-sibling (2x margin) | 48 | $0.166 to $0.276 | $7.97 to $13.25 | 720 s to 1555 s |
| Total | 88 | | **about $11 to $19** | **about 17 to 37 min** |

Arithmetic: 40 x $0.083 = $3.32 and 40 x $0.138 = $5.52; 48 x $0.166 = $7.97 and 48 x $0.276 = $13.25; wall clock
40 x 7.5 s = 300 s, 40 x 16.2 s = 648 s, 48 x 15 s = 720 s, 48 x 32.4 s = 1555 s.

The run happens in parts of at most 30 minutes, each under the `lars-shared-machine` heavy lock. Split so that even the
high estimate fits: part 1 is Arm A plus Arm B on Opus (40 + 18 = 58 runs, at most about 21 min); part 2 is Arm B on
Sonnet (30 runs, at most about 16 min). The run measures cost and wall clock, so each part is acquired with `--timing`
(rule 2), booked at its own estimate plus a quarter (rule 7: about 26 and 20 minutes), one entry at a time (Book in
parts), with a slot-end guard, and announced "starting" and "done" to every peer found by a fresh `ListAgents`,
skipping hash-named eval rows (rule 4). The `-v2` grants smoke run approved on 2026-12-11 is booked the same way, as
its own part. A runner worker gets rules 1, 2, 3, 5 and 7 quoted in its brief, with its own `--owner` name (rule 10).

Optional baseline arm (not proposed): Arm B's six cases at the phase base `f3796b70` would show the lift over the old
wording. It needs the cases on a commit whose plugin tree is the pre-RED-01 text, and costs another 48 runs, about $8
to $12 and one more part.

## 5. Reading rule (fixed before any run)

Claude's proposal, labelled as such, fixed here so the result cannot choose it.

- Report every cell as k/n with its 95% Wilson interval, per arm, per model, per grader, pooled over the arm's cases,
  as rename-23.2 does. Under it, report Arm B per sibling (tpp cases, refactor cases) and per case.
- The verdict comes from Arm B's owner-fired cell, one per model, against a floor of 0.60 (the routing arm's recorded
  Sonnet owner-fired cell, 33/40, has its Wilson lower bound at 0.681):
  - **Branch (a) working:** the Wilson lower bound is 0.60 or more on both models, that is Sonnet 24/30 or more
    (24/30 is [0.627, 0.905]) and Opus 15/18 or more (15/18 is [0.608, 0.942]), and every forced case fires tddux-red
    at least once on each model.
  - **Branch (a) failing:** on either model the Wilson upper bound is below 0.60, that is Sonnet 12/30 or fewer
    (12/30 is [0.246, 0.577]) or Opus 6/18 or fewer (6/18 is [0.163, 0.563]), or one forced case fires tddux-red on
    no run of either model.
  - **Inconclusive:** anything else. The next step is then Lars's call; the run is not repeated without his yes.
- Arm A does not decide the verdict. It is a trigger check: a natural owner-fired cell whose Wilson upper bound falls
  below 0.681, or any quiet grader below n/n, is reported as a finding to follow up.
- A run whose model, read from the CLI output, differs from its cell's model is dropped and reported, not counted.
- Added 2026-12-12 from the milestone review (finding G4-5), before any run: routing-c11 and routing-c12 are
  how-do-I asks with no code in view, which tddux-coach's description also covers, and their graders keep tddux-tpp
  and tddux-refactor quiet but not tddux-coach. Before an Arm A miss on c11 or c12 is reported as a finding, read its
  transcript; a miss where tddux-coach fired is reported as coach routing, not as a branch (a) regression. This
  changes no verdict, since Arm A does not decide it.

## 6. When

At milestone close, together with the `-v2` grants smoke run (ten slim sessions, one case per `-v2` apply suite, Opus
5.5), so the heavy lock is booked once. Lars, 2026-12-11, verbatim: "1-2: OK". That ruling approved the smoke run and
said the RED-01 eval still needs his yes on its exact run (cases, models, session count); it does not cover this run.
The forced-sibling case files are created and committed only after that yes, and the run starts on the commit that
holds them.

## Blocked on Lars

1. Run the RED-01 eval at milestone close, with the `-v2` grants smoke run: Arm A (routing-c11, routing-c12,
   routing-c13, plus the neighbours routing-c5 and routing-c9) and Arm B (the six `routing-forced` cases above), on
   `claude-sonnet-5-5` (5 runs per case) and `claude-opus-5-5` (3 runs per case), 88 sessions in two parts of at most
   30 minutes under the heavy lock, estimated at about $11 to $19, read by the rule in section 5 (any quiet-tddux-red
   grader below n/n on c5 or c9 is reported as a misroute finding). Claude recommends yes, without the baseline arm: Arm B is the
   only measure of the new branch (a) wording, and the baseline costs as much again to answer a question (the lift)
   that matters only if Arm B comes out inconclusive or failing.
