---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 01
subsystem: eval-tooling
status: complete
tags: [check-skills, skill-contract, routing-gate, headings]
requires:
  - phase: 22.1
    provides: committed red-line, green-line and refactor-line graders; grade.ts readGraders/gradeRun; cases.ts readSuite
provides:
  - tools/evals/check-skills.ts skill-contract check (RED on today's text)
  - renamed H1s and "## Decision procedure" headings with their routing selectors
affects: [23-02, 23-03, 23-04, 23-05, 23-06]
tech-stack:
  added: []
  patterns: [instrument-first RED baseline, report lines graded by the committed graders, allowlist-inversion email scan]
key-files:
  created:
    - tools/evals/check-skills.ts
    - tools/evals/check-skills.test.ts
  modified:
    - tools/evals/package.json
    - tools/evals/check-cases.ts
    - plugins/lz-tdd/skills/lz-red/SKILL.md
    - plugins/lz-tdd/skills/lz-tpp/SKILL.md
    - plugins/lz-tdd/skills/lz-refactor/SKILL.md
    - .claude/skills/lz-red-workspace/tools/lib/routing-parse.mjs
    - .claude/skills/lz-red-workspace/tools/check-rgr-routing.mjs
    - .claude/skills/lz-red-workspace/tools/check-rgr-routing.selftest.mjs
decisions:
  - "check-skills grades report lines through readGraders + gradeRun over evals/**/graders/<kind>-line.md; no regex is copied into the check"
  - "The stance list holds eleven phrases, each with a match at HEAD; reference-mode (hyphenated) was dropped because no file uses it"
  - "publicContact and emailShaped are exported from check-cases.ts so check-skills shares one allowlist instead of a second copy"
  - "A coach link must resolve to a file inside plugins/lz-tdd/; a link that leaves the plugin counts as unresolved"
metrics:
  duration: "about 40 minutes (start time not recorded; commits 17:11 to 17:24 local)"
  completed: 2026-11-28
commits: 3
plan_head_before: d16a25d490beee1f5235ef57ab760ce6cdd84525
plan_head_after: 8622f60395acfbea28fa7a65951c9c44a3776f6f
actuals:
  tokens: 9700
  tasks: 3
  commits: 3
---

# Phase 23 Plan 01: Skill-contract check and shared heading renames Summary

`tools/evals/check-skills.ts` turns the Phase 23 contract into a measurement. It grades every doing-skill report line against the committed 22.1 line graders, bans the advise-only stance and the word coach outside `lz-tdd-coach`, caps descriptions, and requires a name-free, ASCII-clean `lz-tdd-coach` that links the doing skills' references. It is RED on today's text with 64 problems. The three H1s, the three procedure headings and lz-refactor's smell heading were then renamed in one commit, together with their routing selectors. The routing gate stays GREEN with the evasions tally unchanged.

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 | 79bab88 | test(23-01): skill-contract check for report lines and the doing section |
| 2 | efb6c11 | test(23-01): skill-contract check for coach stance, descriptions and lz-tdd-coach |
| 3 | 8622f60 | refactor(23-01): rename the coach headings and their routing selectors |

## What check-skills checks

- Doing section: exactly one `## Doing the step` heading in each doing skill, placed before `## Decision procedure`, naming `lz-tdd-coach` and the next skill (lz-red -> lz-tpp -> lz-refactor -> lz-red).
- Report lines: each `RED: ` / `GREEN: ` / `REFACTOR: ` line of the skill's own kind, inside fenced `text` blocks in that section. A line with no `not run` must pass every grader of its kind on both backends. A `not run` RED or GREEN line must pass the plugin-eval graders. A `not run` REFACTOR line must fail them (AFK ruling 3). Floors: one shell-form line and one no-shell line per skill, and at least one grader per kind and backend. A grader read error becomes a problem line with a repo-relative path.
- Stance: any line of a doing SKILL.md that says coach once `lz-tdd-coach` is removed is a problem. So is any of the eleven stance phrases, matched case-insensitively with whitespace folded, in a doing skill's tree or in `plugins/lz-tdd/references`.
- Descriptions: each checked skill needs a folded description of at most 1536 characters.
- lz-tdd-coach: the file must exist, with `name: lz-tdd-coach`. Every file under it must be ASCII, carry no email-shaped token but the public contact, and hold no double-quoted run of 120 or more characters. The coach must name none of the 17 cited authors (whole word, case-sensitive). Every `${CLAUDE_PLUGIN_ROOT}/` path and relative link must resolve to a file inside `plugins/lz-tdd/`, and the coach must link at least one file in each doing skill's `references/` tree.
- CLI: `node tools/evals/check-skills.ts [skill...]` exits 0 with the OK line or 1 with one line per problem. An unknown skill name prints the usage line and exits 2.

## RED baseline

Taken at commit efb6c11, before any skill text changed. The run exits 1 with 64 problems.

| Scope | Problems |
|-------|----------|
| lz-red (SKILL.md + references) | 19 |
| lz-tpp | 16 |
| lz-refactor (SKILL.md + references) | 28 |
| lz-tdd-coach | 1 (missing) |
| plugins/lz-tdd/references | 0 |
| Total | 64 |

By rule: 27 `coach outside lz-tdd-coach` (7 of them headings), 30 `stance phrase`, 3 `no ## Decision procedure heading`, 3 `no ## Doing the step section`, 1 coach missing, 0 description-cap, 0 grader-floor.

Full output:

```text
plugins/lz-tdd/skills/lz-red/SKILL.md: stance phrase "run the suite unprompted"
plugins/lz-tdd/skills/lz-red/SKILL.md: stance phrase "run the suite unasked"
plugins/lz-tdd/skills/lz-red/SKILL.md: stance phrase "coach mode"
plugins/lz-tdd/skills/lz-red/SKILL.md: stance phrase "coach-mode"
plugins/lz-tdd/skills/lz-red/SKILL.md: stance phrase "reference mode"
plugins/lz-tdd/skills/lz-red/references/test-structure-and-assertions.md: stance phrase "run the suite unprompted"
plugins/lz-tdd/skills/lz-red/references/test-structure-and-assertions.md: stance phrase "the coach questions rather than drives"
plugins/lz-tdd/skills/lz-red/references/vitest-typescript-mechanics.md: stance phrase "run the suite unprompted"
plugins/lz-tdd/skills/lz-red/references/vitest-typescript-mechanics.md: stance phrase "the coach questions rather than drives"
plugins/lz-tdd/skills/lz-tpp/SKILL.md: stance phrase "show, don't drive"
plugins/lz-tdd/skills/lz-tpp/SKILL.md: stance phrase "coach, don't drive"
plugins/lz-tdd/skills/lz-tpp/SKILL.md: stance phrase "coach mode"
plugins/lz-tdd/skills/lz-tpp/SKILL.md: stance phrase "reference mode"
plugins/lz-tdd/skills/lz-tpp/SKILL.md: stance phrase "never edit the developer's code"
plugins/lz-tdd/skills/lz-refactor/SKILL.md: stance phrase "run tests unasked"
plugins/lz-tdd/skills/lz-refactor/SKILL.md: stance phrase "question vs command intent routing"
plugins/lz-tdd/skills/lz-refactor/SKILL.md: stance phrase "coach mode"
plugins/lz-tdd/skills/lz-refactor/SKILL.md: stance phrase "reference mode"
plugins/lz-tdd/skills/lz-refactor/references/extra-patterns-catalog/README.md: stance phrase "coach mode"
plugins/lz-tdd/skills/lz-refactor/references/extra-patterns-catalog/README.md: stance phrase "reference mode"
plugins/lz-tdd/skills/lz-refactor/references/fowler-catalog/README.md: stance phrase "coach mode"
plugins/lz-tdd/skills/lz-refactor/references/fowler-catalog/README.md: stance phrase "reference mode"
plugins/lz-tdd/skills/lz-refactor/references/functional-catalog/README.md: stance phrase "coach mode"
plugins/lz-tdd/skills/lz-refactor/references/functional-catalog/README.md: stance phrase "reference mode"
plugins/lz-tdd/skills/lz-refactor/references/gof-catalog/README.md: stance phrase "coach mode"
plugins/lz-tdd/skills/lz-refactor/references/gof-catalog/README.md: stance phrase "reference mode"
plugins/lz-tdd/skills/lz-refactor/references/kerievsky-catalog/README.md: stance phrase "coach mode"
plugins/lz-tdd/skills/lz-refactor/references/kerievsky-catalog/README.md: stance phrase "reference mode"
plugins/lz-tdd/skills/lz-refactor/references/principles.md: stance phrase "coach mode"
plugins/lz-tdd/skills/lz-refactor/references/principles.md: stance phrase "reference mode"
plugins/lz-tdd/skills/lz-red/SKILL.md:21: coach outside lz-tdd-coach: # lz-red: RED-phase TDD coach
plugins/lz-tdd/skills/lz-red/SKILL.md:31: coach outside lz-tdd-coach: - Coach mode: the request asks for a move on code -- most often what test comes next, which failing
plugins/lz-tdd/skills/lz-red/SKILL.md:33: coach outside lz-tdd-coach: behavior, which the red step opens first before the green step takes it. Run the coach decision
plugins/lz-tdd/skills/lz-red/SKILL.md:37: coach outside lz-tdd-coach: request, its branch (e) answers directly. This gate chooses coach versus reference only: it never
plugins/lz-tdd/skills/lz-red/SKILL.md:41: coach outside lz-tdd-coach: `/lz-tdd:lz-red` invocation with nothing to coach. Answer from the reference files listed below;
plugins/lz-tdd/skills/lz-red/SKILL.md:67: coach outside lz-tdd-coach: ## Coach decision procedure
plugins/lz-tdd/skills/lz-red/SKILL.md:69: coach outside lz-tdd-coach: Run these steps in order on a coach-mode request. Each step is a move plus a pointer to the
plugins/lz-tdd/skills/lz-red/SKILL.md:169: coach outside lz-tdd-coach: Coach by default; hand off, do not drive. When the request is a QUESTION or asks for advice (what
plugins/lz-tdd/skills/lz-red/SKILL.md: no ## Decision procedure heading
plugins/lz-tdd/skills/lz-red/SKILL.md: no ## Doing the step section
plugins/lz-tdd/skills/lz-tpp/SKILL.md:6: coach outside lz-tdd-coach: transformations and their ordering on demand. Use it as a coach when the ask is which minimal
plugins/lz-tdd/skills/lz-tpp/SKILL.md:19: coach outside lz-tdd-coach: # lz-tpp: Transformation Priority Premise coach
plugins/lz-tdd/skills/lz-tpp/SKILL.md:27: coach outside lz-tdd-coach: - Coach mode: the request asks for a move on code -- most often which minimal change makes a failing
plugins/lz-tdd/skills/lz-tpp/SKILL.md:28: coach outside lz-tdd-coach: test pass, the green step. Run the coach decision procedure below; step 1 classifies the ask. When
plugins/lz-tdd/skills/lz-tpp/SKILL.md:32: coach outside lz-tdd-coach: coach versus reference only: it never decides ownership and never declines a request itself.
plugins/lz-tdd/skills/lz-tpp/SKILL.md:34: coach outside lz-tdd-coach: or an explicit `/lz-tdd:lz-tpp` invocation with nothing to coach. Explain the transformations and
plugins/lz-tdd/skills/lz-tpp/SKILL.md:45: coach outside lz-tdd-coach: lz-tpp coaches the green / transformation step: turning a failing (red) test green by changing
plugins/lz-tdd/skills/lz-tpp/SKILL.md:65: coach outside lz-tdd-coach: ## Coach decision procedure
plugins/lz-tdd/skills/lz-tpp/SKILL.md:113: coach outside lz-tdd-coach: unless explicitly asked -- coach, don't drive.
plugins/lz-tdd/skills/lz-tpp/SKILL.md: no ## Decision procedure heading
plugins/lz-tdd/skills/lz-tpp/SKILL.md: no ## Doing the step section
plugins/lz-tdd/skills/lz-refactor/SKILL.md:22: coach outside lz-tdd-coach: # lz-refactor: Refactoring coach (Fowler + Kerievsky)
plugins/lz-tdd/skills/lz-refactor/SKILL.md:34: coach outside lz-tdd-coach: - Coach mode: the request asks for a move on code -- most often to improve the structure or
plugins/lz-tdd/skills/lz-refactor/SKILL.md:38: coach outside lz-tdd-coach: invites. The code may be a test file, and a target carrying no tests is still coach mode, not an
plugins/lz-tdd/skills/lz-refactor/SKILL.md:40: coach outside lz-tdd-coach: Run the coach decision procedure below; step 1 classifies the ask. When step 1 settles the ask as
plugins/lz-tdd/skills/lz-refactor/SKILL.md:44: coach outside lz-tdd-coach: coach versus reference only: it never decides ownership and never declines a request itself.
plugins/lz-tdd/skills/lz-refactor/SKILL.md:46: coach outside lz-tdd-coach: named-refactoring lookup, or an explicit `/lz-tdd:lz-refactor` invocation with nothing to coach.
plugins/lz-tdd/skills/lz-refactor/SKILL.md:64: coach outside lz-tdd-coach: ## Coach decision procedure
plugins/lz-tdd/skills/lz-refactor/SKILL.md:164: coach outside lz-tdd-coach: Coach by default; drive when asked. When the request is a QUESTION or asks for advice (what would you
plugins/lz-tdd/skills/lz-refactor/SKILL.md:176: coach outside lz-tdd-coach: <package> and refactor them away", "clean up this directory"), apply the coach decision procedure to
plugins/lz-tdd/skills/lz-refactor/SKILL.md:197: coach outside lz-tdd-coach: ## Smell taxonomy (coach trigger table)
plugins/lz-tdd/skills/lz-refactor/SKILL.md: no ## Decision procedure heading
plugins/lz-tdd/skills/lz-refactor/SKILL.md: no ## Doing the step section
plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md: missing
```

At the Task 1 commit (79bab88), the CLI checked only the doing section. It printed the 6 heading and section problems above and exited 1.

## After Task 3 (8622f60)

- `node tools/evals/check-skills.ts` exits 1 with 54 problems (was 64). `no ## Decision procedure heading` 0 (was 3). `coach outside lz-tdd-coach: #` 0 (was 7). `coach outside lz-tdd-coach` 20 (was 27). The other 34 are unchanged: 30 stance phrases, 3 doing sections and the missing coach. Plans 02-05 remove them.
- `npm --prefix .claude/skills/lz-red-workspace run check` exits 0, ending `SUMMARY: RGR-ROUTING GREEN` and `SUMMARY: EVASIONS GREEN -- 20 CAUGHT, 8 OPEN (baseline 8), 3 unclosable CEILING, 0 unexplained`. No evasion reported BAD TEST, so no re-anchoring was needed.
- `npm --prefix .claude/skills/lz-refactor-workspace run check` exits 0. `claude plugin validate . --strict` exits 0.
- `rg -c '^## Decision procedure$'` prints 1 for each SKILL.md, and `rg -c 'heading: "Decision procedure"' routing-parse.mjs` prints 3. The retired-script names no longer appear in routing-parse.mjs.

## Verification run

- `npm --prefix tools/evals run check` exits 0: tsc clean, 194 node:test tests passed with 0 failures (33 in check-skills.test.ts), and `check-cases: OK`.
- `node tools/evals/check-skills.ts lz-tdd-coach` exits 1 and prints only `plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md: missing`. `node tools/evals/check-skills.ts nope` exits 2.
- `check-skills.test.ts` is in the `scripts.check` node --test list, and `node check-skills.ts` is not in it. `tools/evals/stryker.config.ts` reads its test files from `scripts.check`, so it needed no edit.
- The plan's orchestrator gates are not run here: the Node 22/24 legs, the G1 reviewer gate on 8622f60, and G2 (security review, /deslop, mutation testing in CI).

## Test-first log

Cycle log: `C:\Users\LARSGY~1\AppData\Local\Temp\claude\2ab0ddc7f3bc9bac\eb5dc786-46cb-4f54-ba2f-01195618b0f1\scratchpad\check-skills-cycle-log.txt`. It records 26 red-green cycles and 7 test-after tests, the 33 tests in check-skills.test.ts. The lz-tdd skills were not installed in this session, so their SKILL.md files were read and followed.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - One allowlist] Exported `publicContact` and `emailShaped` from check-cases.ts**
- **Found during:** Task 2
- **Issue:** The plan asks for check-cases.ts's allowlist pattern, but both constants were module-private. A second copy in check-skills.ts would let the two scans drift apart.
- **Fix:** Added `export` to both constants. check-cases.ts is not in this plan's files list.
- **Files modified:** tools/evals/check-cases.ts
- **Commit:** efb6c11

**2. [Rule 2 - Correctness] Extra fail-closed rules**
- **Found during:** Tasks 1-2
- **Issue:** As first written, a missing doing SKILL.md would crash the check. A grader read error would print an absolute path. A coach link that left the plugin could still count as resolved.
- **Fix:** A missing doing SKILL.md is now a `missing` problem. Read errors print repo-relative paths. A coach link must resolve to a file inside `plugins/lz-tdd/`. Each of these has a test.
- **Commits:** 79bab88, efb6c11

**3. [Rule 1 - Constant] Stance list trimmed to eleven phrases**
- **Found during:** Task 2
- **Issue:** The first draft also listed the hyphenated `reference-mode`, which has no match at HEAD. The plan requires every phrase to have one.
- **Fix:** Dropped it. The eleven phrases left all match at HEAD; the full output above shows each one.
- **Commit:** efb6c11

**4. Process: Task 1 commit message repaired**
- A scratchpad file left by an earlier session had the same name as this plan's message file, so the first Task 1 commit took that file's stale subject. The unpushed commit was amended on this agent branch to the correct message (79bab88). Later message files use names unique to this plan.

## Deferred Issues

- `CLAUDE.md` (the stack section's frontmatter skeleton) still shows the old lz-tpp H1. `CHANGELOG.md` names the old headings as history. Both are outside this plan's files, and CLAUDE.md is the user's instruction file, so neither was edited. The plan that updates the docs (Plan 06) or Lars decides.
- `.claude/skills/lz-red-workspace/fixtures-routing/fixtures.json` keeps `Coach decision procedure` in its `judge_blinding_headings`. Its own note says that set is hermetic by design, so it was left alone.

## Known Stubs

None.

## TDD Gate Compliance

Tasks 1 and 2 were test-first: one failing node:test before each production change, logged in the cycle log above. Both commits are `test(...)` type, as the plan names them; each carries the tests and the code that passes them. The plan's Task 2 commit, at efb6c11, holds the recorded RED baseline of the contract against the skill text.

## Self-Check: PASSED

- FOUND: tools/evals/check-skills.ts
- FOUND: tools/evals/check-skills.test.ts
- FOUND: 79bab88
- FOUND: efb6c11
- FOUND: 8622f60
