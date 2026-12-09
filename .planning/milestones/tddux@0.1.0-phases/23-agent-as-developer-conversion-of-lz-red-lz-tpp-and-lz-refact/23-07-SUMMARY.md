---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 07
subsystem: docs, manifests, planning records, lz-refactor smell leaves
status: complete
tags: [docs-follow-the-change, lz-tdd-coach, changelog, reachability, d-11]
requires:
  - phase: 23-02
    provides: lz-red's doing section and RED line
  - phase: 23-03
    provides: lz-tdd-coach
  - phase: 23-04
    provides: lz-tpp's doing section and GREEN line
  - phase: 23-05
    provides: lz-refactor's doing section and REFACTOR line, after its reviewer gate (G1)
provides:
  - README, plugin README, both manifests and the unreleased 0.0.3 CHANGELOG entry describe the doing skills and lz-tdd-coach
  - PROJECT.md core value, current text, Key Decisions row and corrected oracle-access line; REQUIREMENTS.md out-of-scope table; CLAUDE.md generated Core Value
  - the D-11 todo closed in .planning/todos/completed/ with a Resolution section
  - seven new smell-leaf links that make every catalog leaf reachable from the smell route
affects: [23-08, 23.1]
tech-stack:
  added: []
  patterns: [functional-catalog links in smell leaves, same bullet format as the fowler links]
key-files:
  created:
    - .planning/todos/completed/2026-11-24-lz-refactor-reachability-fowler-sources-gof-line.md
  modified:
    - README.md
    - plugins/lz-tdd/README.md
    - plugins/lz-tdd/.claude-plugin/plugin.json
    - .claude-plugin/marketplace.json
    - CHANGELOG.md
    - .planning/PROJECT.md
    - .planning/REQUIREMENTS.md
    - CLAUDE.md
    - plugins/lz-tdd/skills/lz-refactor/references/smells/mutable-data.md
    - plugins/lz-tdd/skills/lz-refactor/references/smells/duplicated-code.md
    - plugins/lz-tdd/skills/lz-refactor/references/smells/message-chains.md
    - plugins/lz-tdd/skills/lz-refactor/references/smells/loops.md
    - plugins/lz-tdd/skills/lz-refactor/references/smells/shotgun-surgery.md
decisions:
  - "The README says 'commit unless asked' for lz-refactor only: lz-red and lz-tpp say nothing about committing, so their 'will not do' bullets name what their SKILL.md does state (edit scope, no installs)"
  - "PROJECT.md's oracle-access line moves RCM Clean Code to the in-.oracle/ list with GoF, because ls .oracle shows clean-code/; only Beck's books stay owner-answered"
  - "Fowler Sources (D-11 item C9) are not added to shipped references; they go to Phase 23.1's ATTRIBUTION.md per D-16 (AFK ruling 4, Claude's call)"
metrics:
  duration: "about 14 minutes (19:34 to 19:48 local, 2026-11-29)"
  completed: 2026-11-29
commits: 3
plan_head_before: 9aab5275315048c6dac2aeded35fab569673cb66
plan_head_after: 4872fb612f2f2828c597ad4efca199f68f657c0a
actuals:
  tokens: 10100
  tasks: 3
  commits: 3
---

# Phase 23 Plan 07: docs follow the doing change Summary

Every public document that said the skills coach now says they do their step: the root README, the
plugin README, `plugin.json`, `marketplace.json` and the unreleased `[lz-tdd@0.0.3]` CHANGELOG entry say
that lz-red writes and runs the failing test, lz-tpp applies the highest-priority transformation and runs
the tests, lz-refactor applies named refactorings with a test run after each, each ends with its report
line, and lz-tdd-coach explains and guides without editing. PROJECT.md, REQUIREMENTS.md and CLAUDE.md's
generated block follow, the folded D-11 todo is closed, and the seven catalog leaves that no smell linked
to are now reachable from the smell route.

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 | 2833964 | docs(23-07): docs describe the doing skills and lz-tdd-coach |
| 2 | 7aff255 | docs(23-07): planning records follow the doing change; close the reachability todo |
| 3 | 4872fb6 | docs(23-07): link the seven unreachable catalog leaves from their smells |

The SUMMARY commit follows these three.

## Re-measured at HEAD (9aab527, 2026-11-29)

The plan's "Measured at HEAD (2026-11-26)" facts were re-measured before editing:

| Fact | Plan | 9aab527 |
|------|------|---------|
| README coach wording lines | 5-8, 41-45, 81-85, 116-120 | same |
| `coach` lines without `lz-tdd-coach` in README, plugin README, manifests | 11 | 11 |
| plugin README | 4 lines, names only lz-tpp | same |
| CHANGELOG 0.0.3 entry | lines 8-42 | same (0.0.2 heading at 43) |
| `coach` lines without `lz-tdd-coach` in the 0.0.3 entry | >=4 | 4 |
| PROJECT.md core value | lines 16-22 | heading at 16, text at 18-22 |
| PROJECT.md `GoF, Beck, RCM` | line 89 | line 89 |
| inbound smell links to the seven leaves | 0 each, extract-function 8 | 0 each, extract-function 8 |
| `git tag -l 'lz-tdd@*'` | 0.0.1, 0.0.2 | same, so the 0.0.3 entry is unreleased |
| `.oracle/` | design-patterns present | design-patterns present (27 files), and also clean-code/ and beck-blog/ |

One difference changes the work: `.oracle/clean-code/` exists, so the plan's "Beck and RCM stay as
owner-answered" condition ("only if `ls .oracle` confirms no copies of those") does not hold for RCM.
See Deviations.

After the edits: `coach` lines without `lz-tdd-coach` are 0 in all four Task 1 files and in the 0.0.3
entry (lines 8-72; the 0.0.2 heading is now at 73); `lz-tdd-coach` appears 7 times in README.md and 2
in the plugin README; plugin.json keeps `"version": "0.0.3"` and marketplace.json has no `version`. Task
1's CHANGELOG hunks end at old line 41, before the old 0.0.2 heading at 43. In the whole shipped
`plugins/` tree, every line that mentions `coach` names `lz-tdd-coach`.

## What changed

Task 1. The README intro names four skills: three do the steps and hand off to each other until the
request is done, and lz-tdd-coach explains and guides. Each step skill's section has a "Does the ...
step" bullet (what it edits, what it runs, the report line), a "What it will not do" bullet and an
"Explaining" bullet that points to lz-tdd-coach. A new "What lz-tdd-coach does" section covers explaining,
guiding one step at a time, and that it never edits or runs anything. The person names already in the
README and manifests stay for Phase 23.1; the new text adds none. The 0.0.3 entry gets a new summary, a
doing `lz-red` bullet with its RED and PIN lines, an `lz-tdd-coach` bullet, and a `### Changed` section
for lz-tpp, lz-refactor, advice-only requests and the move of explaining to lz-tdd-coach.

Task 2. PROJECT.md: "What This Is", Core Value and the current-milestone goal describe the doing skills
and lz-tdd-coach; a Context bullet records the 0.0.3 change; the "Skill is coach + reference" row's
outcome ends "Superseded in Phase 23"; a new Key Decisions row quotes Lars's D-14 phrase with outcome
"Pending -- measured by the Phase 23 after run"; the oracle-access line lists GoF in
`.oracle/design-patterns/`. REQUIREMENTS.md drops the "Auto-editing the developer's tests" row and the
implementation row's reason ends "lz-red hands off to it". CLAUDE.md: only the Core Value inside the
`GSD:project-start` block changed, to match PROJECT.md. The todo moved with `git mv` and got a
`## Resolution` section.

Task 3. One `## Candidate refactorings` bullet per leaf, condition and move in original wording:

| Smell leaf | Linked leaf |
|------------|-------------|
| mutable-data.md | Encapsulate Collection, Return Modified Value |
| duplicated-code.md | Parameterize Function, Functor and Monad |
| message-chains.md | Lens and Optics |
| loops.md | Transducers |
| shotgun-surgery.md | Normalized Store |

Each target's own `Use when:` line and Correspondence line were read first: Lens and Optics is an
alternative to Hide Delegate and Remove Middle Man, the message-chains moves; Transducers is an
alternative to Replace Loop with Pipeline, the loops move, for when that pipeline's intermediate arrays
show up in a profile; Normalized Store fixes one entity copied into many records, where a rename means
many edits. No leaf moved to a different smell. These are the first `functional-catalog/` links in
`smells/`; check-smells resolves only fowler and kerievsky links, so check-crossrefs is the check that
resolves them (717 links before, 724 after, all resolving with their anchors).

## Checks

Run in the worktree, which has no `node_modules`; every step of each `check` script ran except `tsc`:

| Check | Result |
|-------|--------|
| `npm --prefix .claude/skills/lz-refactor-workspace run check`, all steps after `tsc -p tsconfig.tools.json` | exit 0 each; FWL-02 GREEN, cross-refs GREEN (724 links), hygiene GREEN (199 files), FUN GREEN |
| `npm --prefix .claude/skills/lz-red-workspace run check`, all steps after `tsc -p tsconfig.tools.json` | exit 0 each; EVASIONS GREEN -- 22 CAUGHT, 8 OPEN (baseline 8), 3 unclosable CEILING, 0 unexplained |
| `npm --prefix tools/evals run check`, all steps after `tsc -p tsconfig.json` | exit 0 each (16 test files, check-cases, check-skills) |
| `node tools/evals/check-skills.ts` | exit 0 |
| `claude plugin validate . --strict` | exit 0, after Task 1 and after Task 3 |

Not run: the three `tsc` steps, since they need the workspace's installed TypeScript. This plan changed
no `.ts` or `.mjs` file, only Markdown and two JSON manifests, so those steps check nothing it touched;
the orchestrator runs the full checks after merging. Allowlist scans over every changed file found no
non-ASCII byte. The only email-shaped tokens were the approved gmail and the milestone id
`lz-tdd@0.0.2-REQUIREMENTS.md` already in PROJECT.md, which only looks like an email address.

## Deviations from Plan

**1. [Rule 1 - Correctness] RCM moved to the in-`.oracle/` list with GoF**
- Found during: Task 2
- Issue: the plan says Beck and RCM stay owner-answered only if `ls .oracle` shows no copies of them.
  It shows `clean-code/` (RCM *Clean Code*, which PROJECT.md's lz-red source row already lists as owned in
  `.oracle/`) and `beck-blog/` (essays, not books).
- Fix: the line lists Fowler, Kerievsky, GoF and, since 0.0.3, RCM *Clean Code* as reached through the
  oracle agents; Beck's books stay owner-answered. The line also says "answered by the owner" in place of
  the tool name.
- Files: `.planning/PROJECT.md`. Commit: 7aff255.

**2. [Rule 1 - Accuracy] "commit unless asked" stated for lz-refactor only**
- Found during: Task 1
- Issue: the plan asks each "will not do" line to say the skill does not install dependencies or commit
  unless asked. Only lz-refactor's SKILL.md says "Do not commit unless asked"; lz-red's and lz-tpp's say
  nothing about committing, so the README would have claimed behaviour they do not state (T-23-21).
- Fix: lz-red's line says it edits no production code beyond the not-implemented stand-in and installs
  nothing; lz-tpp's says it never edits the failing test and installs nothing; lz-refactor's keeps "commit
  unless asked". If Lars wants the no-commit rule in all three, it belongs in lz-red's and lz-tpp's
  SKILL.md first (not edited here, per the brief).
- Files: `README.md`. Commit: 2833964.

**3. [Rule 3 - Record] the todo move shows as add plus delete**
- Found during: Task 2
- Issue: `git mv` was used, but the Resolution section made the file 39% similar to the original, under
  git's 50% rename threshold, so `git show` lists a create and a delete.
- Fix: none applied; the acceptance criteria hold (completed path tracked, pending path gone).
  `git diff -M20% --summary 9aab527 7aff255 -- .planning/todos` shows the rename.

Also outside the plan: PROJECT.md's current-milestone goal and its first target-feature bullet still
said "coaches" and "auto-triggering coach + on-demand reference" for lz-red; both now describe the doing
skill, because the task covers current-state text that says the skills only coach. The shipped history
(the 0.0.1 and 0.0.2 sections, validated requirements, the 0.0.2 and 0.0.1 CHANGELOG entries) stays.

## Notes for the orchestrator and the release

- Reviewer gate G1 (orchestrator's): the smell-leaf bullets (Task 3) and the README skill sections
  (Task 1) are ready for the contract reviewer and the unprimed reviewer.
- CLAUDE.md's generated block still has the old "What This Is" paragraph (it names lz-tpp as the only
  skill); the brief limits CLAUDE.md edits to what the plan names, so only Core Value changed. The next
  regeneration from PROJECT.md updates it.
- The 0.0.3 heading still carries the date 2026-07-20; the release sets the real date. The plugin version
  is bumped at ship time, and Lars runs `/reload-plugins` after the merge before using the converted
  skills.
- D-09: no grader was touched.

## Known Stubs

None.

## Threat Flags

None. The changed files are docs, manifests, planning records and reference Markdown; T-23-20 (hygiene
scans), T-23-21 (wording taken from the SKILL.md files) and T-23-22 (original wording in the smell
links) were applied; nothing was installed (T-23-SC).

## Self-Check: PASSED

The completed todo file exists and the pending one is gone; commits 2833964, 7aff255 and 4872fb6 are on
the branch above 9aab527; the SUMMARY has no non-ASCII byte and none of the banned words (the banned-word
scan's three hits are older lines in PROJECT.md and indecent-exposure.md, outside this plan).

## Blocked on Lars

1. Fowler Sources (D-11 item C9) are not added to shipped references; they go to Phase 23.1's
   ATTRIBUTION.md per D-16. Recommendation: confirm. The move stands unless Lars rules otherwise.

## Reviewer gate (G1)

One reviewer checked the docs against the four shipped skills and the plan: 0 blocker, 3 warning,
9 info. Fixed by the orchestrator after merge:

- D7-1, D7-12: PROJECT.md "What This Is" opens with what lz-tdd@0.0.2 shipped, so the 0.0.3 sentences
  after it no longer sit beside "dual-mode" as current.
- D7-2: CLAUDE.md's generated project block carries the same "What This Is" paragraph as PROJECT.md.
- D7-3: the Normalized Store bullet stays in Shotgun Surgery (one change to an entity means editing
  every copy) with its condition reworded to name that code edit; the reviewer's alternative, moving it
  to Mutable Data, was not taken.
- D7-4, D7-5, D7-6: the 0.0.3 CHANGELOG heading says Unreleased; the summary says lz-red is added and
  lz-tpp and lz-refactor changed; a Changed bullet lists the seven new smell links.
- D7-7, D7-8: README's red-step paragraph counts a not-implemented error from a stand-in as a valid red;
  "will not do" says lz-tpp makes the production change in the cycle.
- D7-9, D7-10: PROJECT.md's stale "Next milestone" lines are replaced, the 0.0.2 state reads as the
  last release, and the oracle line names *99 Bottles* and says Feathers has no copy.

Left open: D7-11 (CLAUDE.md's stack block, generated from research/STACK.md, still says coach and
reference; it changes when that research record is refreshed).
