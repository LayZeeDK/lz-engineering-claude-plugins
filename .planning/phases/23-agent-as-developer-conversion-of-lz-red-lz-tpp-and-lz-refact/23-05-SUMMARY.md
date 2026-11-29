---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 05
subsystem: lz-refactor skill
status: complete
tags: [lz-refactor, doing-stance, refactor-line, routing-gate, tracer]
requires:
  - phase: 23-02
    provides: the doing shape proved on lz-red and the transitional mode-gate regexes
  - phase: 23-03
    provides: lz-tdd-coach, which took over the explain triggers
  - phase: 23-04
    provides: lz-tpp's doing section and its handoff to lz-refactor after each GREEN line
provides:
  - lz-refactor converted to the doing stance (`## Doing the step`, `- Doing mode:` / `- Explain mode:`, three REFACTOR example lines, step 6 and the QUESTION vs COMMAND section removed)
  - lz-refactor description that applies the refactoring and points explaining to lz-tdd-coach
  - routing gate anchored on `Doing the step`, mode gate that reads and requires only the new labels
  - check-skills.ts inside `npm --prefix tools/evals run check`
affects: [23-06, 23-07, 23-08]
tech-stack:
  added: []
  patterns: [doing section after the mode gate, no-shell REFACTOR example that the grader must reject, label-presence check on each mode gate]
key-files:
  created: []
  modified:
    - plugins/lz-tdd/skills/lz-refactor/SKILL.md
    - plugins/lz-tdd/skills/lz-refactor/references/principles.md
    - plugins/lz-tdd/skills/lz-refactor/references/fowler-catalog/README.md
    - plugins/lz-tdd/skills/lz-refactor/references/kerievsky-catalog/README.md
    - plugins/lz-tdd/skills/lz-refactor/references/gof-catalog/README.md
    - plugins/lz-tdd/skills/lz-refactor/references/extra-patterns-catalog/README.md
    - plugins/lz-tdd/skills/lz-refactor/references/functional-catalog/README.md
    - plugins/lz-tdd/skills/lz-refactor/references/smells.md
    - plugins/lz-tdd/skills/lz-refactor/references/refactoring-without-tests.md
    - plugins/lz-tdd/skills/lz-refactor/references/beck-tidy-first.md
    - .claude/skills/lz-red-workspace/tools/check-rgr-routing.mjs
    - .claude/skills/lz-red-workspace/tools/check-rgr-routing.evasions.mjs
    - .claude/skills/lz-red-workspace/tools/check-rgr-routing.selftest.mjs
    - tools/evals/package.json
decisions:
  - "A refactoring that turns a test red is undone and the step stops (CONTEXT D-04 and the orchestrator brief); the plan's 'take a smaller one' was not shipped, in the doing section or in the sweep section"
  - "The mode gate requires the `- Doing mode:` and `- Explain mode:` labels to be present; the regex change alone left the gate GREEN on an old label"
  - "lz-refactor step 1 treats the refactor step lz-tpp hands over inside lz-red's loop as branch (d), mirroring lz-tpp's branch (b) rule"
  - "The no-shell REFACTOR example uses the named form `REFACTOR: Extract Function -- tests not run (no shell tool)`, which the refactor-line grader rejects by design"
metrics:
  duration: "about 45 minutes (18:40 to 19:25 local, 2026-11-28), plus the finish after the pause"
  completed: 2026-11-29
commits: 4
plan_head_before: 0e33a6688b1a7e7bc234b36778274afa4262e038
plan_head_after: dca36707ef989332e7d038ea0f82a6a04cd92a77
actuals:
  tokens: unmeasured (the executor's 9300 was an estimate)
  tasks: 3
  commits: 4
---

# Phase 23 Plan 05: lz-refactor does the refactor step Summary

lz-refactor now picks the named refactoring, states its step-4 verdict, applies it in small
behavior-preserving steps with the project's own test command run before the first refactoring and
after each, undoes a refactoring that turns a test red and stops, and ends with
`REFACTOR: <names> -- tests green` or `REFACTOR: none -- <why>`. Advice-only requests get the named
refactoring and the next step with no edits; explaining goes to lz-tdd-coach. Inside lz-red's loop it
applies its pick or ends with the `none` line and hands back to lz-red, so an unattended loop keeps
going. The routing gate reads the new anchor and labels only, and the skill contract check now runs in
`npm --prefix tools/evals run check`.

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 | aef4604 | feat(23-05): lz-refactor performs the refactoring and runs the tests by default |
| 2 | 8093c70 | docs(23-05): lz-refactor references describe the doing step |
| 3A | 2ec93ac | feat(23-05): lz-refactor description says it applies the refactoring |
| 3B | dca3670 | refactor(23-05): mode gate reads only the doing and explain labels |

The executor stopped at Lars's pause (2026-11-28) before Task 3B was committed. The orchestrator
committed its edits as 3B on 2026-11-29 after re-running the routing selftest, gate and evasions
(GREEN, tally unchanged) and a positive control on the real tree: lz-refactor's `- Doing mode:` label
set back to `- Coach mode:` turned the gate RED with "no `- Doing mode:` bullet found in this
section", and the restore turned it GREEN again.

## What changed in lz-refactor

- Intro: applies the next NAMED refactoring in small behavior-preserving steps, runs the tests after
  each, names it; "explains ... on demand" and "It runs in two modes and routes by intent" are gone.
  "It changes structure only and never behavior." The two-hop lines (M8b, M8c anchors) are physically
  unchanged.
- `## Two modes`: `- Doing mode:` keeps every corpus token (finished, test pass, what now, test file,
  tidy, clean up, no tests) and "step 1 classifies the ask"; "still doing mode, not an"; it applies the
  refactoring, hands a routed-away ask to the sibling ("load it and follow it"), and the gate chooses
  doing versus explaining only. `- Explain mode:` sends explain, lookup and a bare
  `/lz-tdd:lz-refactor` with no code in view to lz-tdd-coach.
- `## Doing the step` (new, directly after `## Two modes`, replacing `## QUESTION vs COMMAND intent
  routing`): act without asking whatever the phrasing; step-4 verdict before any code; reason in one or
  two sentences; advice-only gets the named refactoring and the smallest next step with no edits;
  explaining or teaching through the cycle goes to lz-tdd-coach; structure only, never edit a test to
  make it pass, the only tests added are step 5's characterization tests; no commit unless asked; the
  project's own command as one plain command (no pipe, redirect, chained `cd`, never watch mode); run
  before the first refactoring and after each; undo and stop on red; no installs; no shell tool means
  the change is made and the line says not run; stop and report (one sentence, no line) on no test
  command, a failing test before the first refactoring, an undone red step, or an uncovered exported or
  public-API symbol; an untested target is not a stop; the REFACTOR format and the three example lines;
  a reply that does not do the step has no line; a refactor request ends at its line, a sweep at its
  fixpoint, and inside lz-red's loop the step applies its pick or ends with `none`, then returns to
  lz-red.
- Step 1 lead-in: "The refactor step that the lz-tpp skill hands over inside lz-red's loop, after its
  GREEN line, is branch (d), whatever the loop's original request asked for." Branch (c): "lz-tpp
  applies the transformation" (was "ranks").
- Step 4: the pointer reads "stays inside the request's scope -- see "Doing the step" above." The
  doing section sits above the procedure, so "above" replaces the plan's "below"; the clause about not
  editing on a question is gone.
- Step 5: "Perform the smallest steps ..."; "do not commit unless asked"; "stop and report before
  applying" on the blast-radius guard; the loop-audit tail converts the yes list within scope, or lists
  it on an advice-only request.
- Step 6 deleted; `references/beck-tidy-first.md` is now linked from `## Refactoring principles
  (Fowler Ch.2 + backing)`.
- Sweeps: "When the request names ..."; "apply the decision procedure"; stop and report on the
  blast-radius guard and write characterization tests first on an untested target; a refactoring that
  turns a test red is undone and the sweep stops; keep to the named scope and stop and report if the
  next refactoring would leave it; end with one REFACTOR line naming what the sweep applied. The M7b
  line is verbatim.
- principles.md: "The decision procedure cites a principle when it backs a step; lz-tdd-coach explains
  one on request"; line 116 "not a decision-procedure step".
- References (Task 2): five catalog scope lines say "The decision procedure routes ... here;
  lz-tdd-coach looks up ... here"; smells.md, refactoring-without-tests.md and beck-tidy-first.md say
  "the skill"; the no-tests reference's section is `## Using this reference from the decision
  procedure` (rg for the old slug: exit 1, no link targets it). These references hold no routing copy
  of SKILL.md (rg for lz-red, lz-tpp, question, command, advise: only the principles' two-hats seam
  sentence and catalog content), so nothing needed a pointer.
- Description (Task 3A): "It applies the next named Fowler or Kerievsky refactoring in small
  behavior-preserving steps and runs the tests after each. To explain a refactoring, smell, principle
  or pattern, use lz-tdd-coach." Every other trigger, the `description: >-` line (M17) and the
  `  Do NOT use it to ADD or CHANGE behavior` line (M1) stay. Folded length 1495 -> 1440 (cap 1536),
  measured on `git show 0e33a66:` and on HEAD by joining the trimmed folded lines; the gate reports
  "1440 chars, 96 of headroom".

## Reference links before and after

`rg -o '\(references/[^)]+\)' plugins/lz-tdd/skills/lz-refactor/SKILL.md | sort -u` at 0e33a66 (the
file as Plan 04 left it; its last change is 8622f60) and after Task 1 give the same list (`diff` exit
0):

```text
(references/beck-tidy-first.md)
(references/extra-patterns-catalog/README.md)
(references/fowler-catalog/README.md)
(references/fowler-catalog/replace-loop-with-pipeline.md)
(references/functional-catalog/README.md)
(references/gof-catalog/README.md)
(references/kerievsky-catalog/README.md)
(references/principles.md)
(references/refactoring-without-tests.md)
(references/smells.md)
(references/smells/loops.md)
```

## Gate and evasions

- check-rgr-routing.mjs: `ANCHOR_HEADING = "Doing the step"`, label `[cls-03] doing-step anchor
  resolves`; the mode-gate split reads only `/^-\s+Explain mode:/m` and `/^-\s+Doing mode:/m`, and the
  gate now fails when either label is missing (see Deviations 1).
- Evasions re-anchored in Task 1: M10 (`## Doing the step\n`, claim `[cls-03] doing-step anchor resolves
  -- existence-only`, replacement inverted to an advise-only stance, still `expect: null`, still
  OPEN-8b), F1 ("a target carrying no tests is still doing mode, not an"), E5 ("- Doing mode: the
  request asks for a move on code", still unclosable CEILING). No entry reported BAD TEST at any
  commit. M17, M1, M7b, M8b, M8c kept their anchors.
- Tally at every commit: `20 CAUGHT, 8 OPEN (baseline 8), 3 unclosable CEILING, 0 unexplained`.
- Selftest fixtures: the three `- Coach mode:` fixture lines, the `- Reference mode:` line and the
  `Coach mode:` positive-control string now carry the new labels.

## Mutation proof (Task 3)

Script: `C:\Users\LARSGY~1\AppData\Local\Temp\claude\2ab0ddc7f3bc9bac\eb5dc786-46cb-4f54-ba2f-01195618b0f1\scratchpad\mutation-proof.mjs`
(scratch, not committed). It copies `plugins/lz-tdd` and the routing corpus into an `os.tmpdir()`
folder, replaces a label in the copy of lz-red/SKILL.md, runs
`node .claude/skills/lz-red-workspace/tools/check-rgr-routing.mjs` with `RGR_ROUTING_ROOT` set to the
copy, prints the FAIL and SUMMARY lines and the exit code, and removes the copy in a `finally`.

Command: `node <script> <worktree root> 'Coach mode:' 'Doing mode:'`

- Before the selector change: `SUMMARY: RGR-ROUTING GREEN ...`, `gate exit=0`.
- After the regex change alone (the plan's edit): still `gate exit=0`, because without a
  `- Doing mode:` label the split keeps the whole section and admission passes on its tokens.
- After the label-presence check:

```text
mutated copy: lz-red '- Doing mode:' -> '- Coach mode:' (C:\Users\LARSGY~1\AppData\Local\Temp\mode-gate-proof-7e6cWu)
  [FAIL] [cls-03] mode gate admission -- red-modes admits lz-red's own cases and delegates -- no `- Doing mode:` bullet found in this section
SUMMARY: RGR-ROUTING RED -- 1 hard failure(s)
gate exit=1
restored: scratch copy removed (gone)
```

Second proof, `node <script> <worktree root> 'Reference mode:' 'Explain mode:'`:

```text
mutated copy: lz-red '- Explain mode:' -> '- Reference mode:' (C:\Users\LARSGY~1\AppData\Local\Temp\mode-gate-proof-1tYkSI)
  [FAIL] [cls-03] mode gate admission -- red-modes admits lz-red's own cases and delegates -- no `- Explain mode:` bullet found in this section, so the doing bullet runs to its end
SUMMARY: RGR-ROUTING RED -- 1 hard failure(s)
gate exit=1
restored: scratch copy removed (gone)
```

Restore: the executor's two proofs never touched the real tree (`git status` showed only the intended
edits), and the gate on the real tree exits 0. The orchestrator's later positive control (see Commits)
did edit the real lz-refactor SKILL.md and restored it with `git checkout`, after which `git status`
was clean. The reviewer gate later turned both label checks into evasion entries M18a and M18b, so the
proof now runs in the workspace check (22 CAUGHT).

## D-09 note

No coach-era grader was edited. `.claude/skills/lz-refactor-workspace/e2e-nx/run-e2e.mjs` is the only
tracked coach-era runner left (with its prompts and `behavior-baseline.json`), and it expects the old
behaviour: its `recommend` mode says "The skill coaches; nothing is applied" (line 16) and its preambles
split advise from apply by the phrasing of the request (lines 149-163).

## Reviewer gate (G1)

Contract reviewer: 0 blocker, 2 warning, 7 info. Unprimed reviewer: 0 blocker, 9 warning, 6 info.
Fixed after merge (Claude's triage):

- U5-1, C5-5: the step-4 verdict is stated for a pattern-directed pick only (a mechanical Fowler move
  needs none); the doing bullet names the `none` ending when step 4 declines.
- U5-2: principles.md no longer says to commit after each green run or redo in smaller steps; it
  matches "do not commit unless asked" and "undo and stop".
- U5-3: undo means reversing Claude's own edits, never `git checkout`, `restore`, `stash` or `reset`,
  which would discard the developer's uncommitted work.
- U5-4 (part): a stop inside lz-red's loop ends the loop.
- U5-8, C5-1: a stopped step names the refactorings it already applied; a sweep ends with its REFACTOR
  line (or `none`) only at the fixpoint, and a sweep that stops early ends as a stopped step does.
- U5-11: the no-shell form is part of the stated REFACTOR grammar.
- C5-2: evasion entries M18a and M18b exercise both label checks (tally 22 CAUGHT).
- C5-6: the explain bullet lists design patterns. C5-8: beck-tidy-first.md says "tidies".
- C5-9: the two SUMMARY statements above are corrected.

Left open, with reasons:

- U5-4 (scope): D-04 does not name a scope for the refactor run. Kept as the project's own command
  on purpose: a refactoring can break callers outside the changed module, so a module-only run would
  miss what the refactor step most needs to catch.
- U5-5, U5-6, U5-13, U5-9 and the D-12 deviation below: no phase owns them; carried to
  `.planning/todos/pending/2026-11-29-lz-refactor-gate-23-05-open-items.md` for the milestone audit.
- U5-7: rejected. The finding is that Encapsulate Composite with Builder and Move Accumulation to
  Visitor introduce a pattern while step 4 cites them for refactoring a pattern away. Each removes the
  unwarranted structure it names (hand-built composite construction, accumulation spread over the
  classes) while it adds another, which is why the Kerievsky direction table lists both as Away and
  why step 4's net-cost count still applies to what they add.
- U5-10, U5-12, U5-14, U5-15, C5-3, C5-4, C5-7: info, recorded with no change.
- D-12 deviation (C5-2): dca3670 added two conditions to `check-rgr-routing.mjs`, an edit beyond a
  selector change. Porting the gate to TypeScript was outside this plan; the evasion entries M18a and
  M18b now prove the two conditions, and the port is carried in the todo above.

Re-check (2026-11-29, third reviewer): 10 of the 12 fixes closed, U5-1 and U5-4 partly, and three new
warnings: R5-1 (step 4 and the sweep still asked every pick for a verdict), R5-2 (the stop-ends-loop
rule was in lz-refactor only) and R5-6 (deferrals pointed at the removed Phase 24). Closed by the
follow-up commit: step 4 and the sweep now apply to pattern-directed picks only; lz-red and lz-tpp
each say a step that stops and reports ends the loop; the deferrals point to the todo above. Info
R5-3 (design patterns in the advice sentence) and R5-5 (line widths) fixed; R5-4 (principles.md now
states the skill's rule rather than Fowler's practice) recorded, since the rule is the skill's.

<!-- gsd:write-continue -->
