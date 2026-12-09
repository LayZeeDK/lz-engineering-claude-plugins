---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 03
subsystem: lz-tdd-skills
status: complete
tags: [lz-tdd-coach, skill, explain, guide, name-free]
requires:
  - phase: 23-01
    provides: tools/evals/check-skills.ts coach rules (exists, name, ASCII, allowlist email scan, quote cap, person names, link resolution, one link per doing skill's references)
provides:
  - plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md, the explain-and-guide skill (/lz-tdd:lz-tdd-coach)
affects: [23-02, 23-04, 23-05, 23-06]
tech-stack:
  added: []
  patterns: [route to references in place by ${CLAUDE_PLUGIN_ROOT} path, never copy; guide from the doing skills' decision procedures]
key-files:
  created:
    - plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md
  modified: []
decisions:
  - "The coach routes by topic to every top-level reference, the four testing-stance files and each catalog README; catalog leaves and smell leaves are reached through a one-paragraph naming rule instead of 200-odd lines"
  - "Paths that hold a person's name in lower case (beck-tdd-by-example.md, beck-tidy-first.md, fowler-catalog, kerievsky-catalog, gof-catalog) stay as paths because the files do not move (D-14); the prose beside each names the topic only"
  - "The guiding section tells the agent the doing procedures are written for an agent that edits, and that here the person makes the change, so the coach can follow those procedures after Plan 02 converts them to doing"
metrics:
  duration: "about 25 minutes"
  completed: 2026-11-28
commits: 2
plan_head_before: 1646f0023b0c008b1d602f652f6b6c15b296d46b
plan_head_after: 4774de4d05e47523cfeb4b7f8b8666a6f726628f
actuals:
  tokens: 2000
  tasks: 2
  commits: 2
---

# Phase 23 Plan 03: lz-tdd-coach Summary

`lz-tdd-coach` is a new skill in the lz-tdd plugin that explains test-driven development ideas and guides a person, or an agent that asked for guidance only, through red-green-refactor without editing a file or running a command. It routes each explain topic to the existing reference in place through `${CLAUDE_PLUGIN_ROOT}` paths, carries lz-tpp's heuristic section without the sentence about its author, and names no person, book or talk.

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 | 9ec36e7 | feat(23-03): add lz-tdd-coach, the explain-and-guide skill |
| 2 | 4774de4 | feat(23-03): lz-tdd-coach explains every reference and guides without edits |

## Measurements

- Folded description length: 995 characters (cap 1536), measured with check-skills.ts's own `skillDescription`.
- Line count: 135 (`wc -l` prints 135; limit 500).
- `rg -c '^## (When to hand off|Explaining|Transformations are a heuristic|Guiding without edits)$'` prints 4.
- `rg -c 'himself'` exits 1 (no match).
- `rg -c '^name: lz-tdd-coach$'` prints 1; the distinct `skills/lz-(red|tpp|refactor)/references` count is 3.

## Reference coverage

Compared the `ls` list of the three doing skills' reference trees (every top-level `.md`, every catalog `README.md`, and the testing-stance files) plus `references/beck-tdd-by-example.md` against the `${CLAUDE_PLUGIN_ROOT}/...` paths in the coach. All 23 are linked:

| Tree | Files linked |
|------|--------------|
| plugin `references/` | beck-tdd-by-example.md |
| lz-red | three-laws-and-test-selection.md, test-structure-and-assertions.md, naming.md, anti-patterns.md, vitest-typescript-mechanics.md, principle-backing.md, testing-stance/README.md, testing-stance/functional-core.md, testing-stance/message-matrix.md, testing-stance/seams-and-legacy.md |
| lz-tpp | transformations.md, fibonacci-worked-example.md, typescript-and-tco.md |
| lz-refactor | smells.md, principles.md, refactoring-without-tests.md, beck-tidy-first.md, fowler-catalog/README.md, kerievsky-catalog/README.md, gof-catalog/README.md, extra-patterns-catalog/README.md, functional-catalog/README.md |

Left out on purpose: the individual catalog leaves and the `smells/` leaves. The coach states where they sit (beside the catalog README, in `smells/` beside the smell index) and to follow the README or index link when a name does not match a file, as lz-refactor's step 3 does. Listing each leaf would add over 150 lines and repeat the indexes.

## Moved content

- lz-red's explain bullet topics (test selection, triangulation, test structure, naming, testing stance, anti-patterns) and its reference list: the red-step router entries.
- lz-tpp's `## TPP is a heuristic, not a law`, minus the author sentence, and its classify-before-ranking paragraph: `## Transformations are a heuristic`.
- lz-refactor's step 6 router (Fowler, Kerievsky, GoF, extra-patterns, functional, smells, principles, refactoring without tests, tidying): the refactor-step router entries, named by topic.
- The explain triggers of lz-tpp's description (what a transformation such as (constant -> scalar) or ({} -> nil) means, why the ordering is what it is) and lz-refactor's (explain a refactoring, code smell, refactoring principle or design pattern) open the coach's description (C1). The doing skills' descriptions are not edited here; Plans 02, 04 and 05 drop the triggers from them.
- Source for moved passages: the files at 1646f00, which match the Plan 01 commit for these passages; Plan 02's working tree was never read.

## Verification

All run in this worktree after each task:

- `node tools/evals/check-skills.ts lz-tdd-coach`: exit 0, `check-skills: OK - 1 skills, 0 example lines, 0 grader definitions`.
- `npm --prefix .claude/skills/lz-red-workspace run check`: exit 0. `RED-REFS GREEN` (G17 bare-qualifier gate PASS, N1 tables and N2 links over the shipped tree, which now includes the coach), `RGR-ROUTING GREEN`, `EVASIONS GREEN -- 20 CAUGHT, 8 OPEN (baseline 8), 3 unclosable CEILING, 0 unexplained`.
- `npm --prefix .claude/skills/lz-refactor-workspace run check`: exit 0, every SUMMARY line GREEN (hygiene: 199 files ASCII and email clean).
- `claude plugin validate . --strict`: exit 0, `Validation passed`. The CLI prints no per-skill list, so the "lists lz-tdd-coach among the validated skills" half of the Task 1 fails_when cannot be read from its output; the validator does descend into the plugin and validate skill frontmatter, and it passed.
- The coach was staged before the lz-red run because N2 reads the git-tracked set.

## Deviations from Plan

None in the skill text. Process notes:

- The plan commit ledger file could not be written into the shared `.git/worktrees/<id>/` folder (the worktree isolation refuses writes outside the worktree). The base 1646f00 is recorded in the frontmatter from the orchestrator's branch check instead; `git rev-list --count 1646f00..HEAD` printed 2 before this SUMMARY's commit.
- The first junction attempt lost its backslashes and created two misnamed links at the worktree root pointing at a non-existent relative path; both were removed with `cmd /c rmdir` (no `/s`) and recreated with quoted paths. All junctions are removed.

## Deferred Issues

- `claude plugin validate plugins/lz-tdd --strict` reports the plugin README at 23 words (directory profile, 40 needed) and no icon. Both predate this plan and do not change its exit code; Plan 06 updates the README.

## Known Stubs

None.

## Threat Flags

None. T-23-07: the intro and the guiding section both state the coach never edits or runs anything, and the description excludes doing requests. T-23-08: check-skills hygiene and the lz-red shipped-tree gates pass. T-23-09: every `${CLAUDE_PLUGIN_ROOT}` path resolves (check-skills). T-23-SC: nothing was installed.

## Self-Check: PASSED

- FOUND: plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md
- FOUND: 9ec36e7
- FOUND: 4774de4
