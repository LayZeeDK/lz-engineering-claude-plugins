---
last_mapped_commit: 5161ec9dd0662ea0ac6a852a2b3cb1ed242a4ed7
last_mapped_at: 2026-12-09
---
# Codebase Concerns

**Analysis Date:** 2026-12-09

Sources: `.planning/tddux@0.1.0-MILESTONE-REVIEW.md` (deferrals to tddux@0.1.1, Lars 2026-12-09), the `## Backlog` section
of `.planning/ROADMAP.md` (phases 999.1 to 999.5), and spot checks of `plugins/tddux`, `.claude/skills/*-workspace`,
`tools/evals` and `.github/workflows`. Nothing was run locally.

## Tech Debt

**Eval harness size and duplicated arm definitions (review G1):**
- Issue: `run-e2e.mjs` is 1208 lines and defines the eval arms in four places.
- Files: `.claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.mjs`
- Impact: an arm missing from `buildCmd` runs a paid e2e eval with no plugin and nothing reports it.
- Fix approach: one arm table that all four sites read. Deferred to tddux@0.1.1.

**Large imperative checkers with planning IDs in comments (G3, G4):**
- Issue: the red checkers run 1000 to 1300 lines; the refactor checkers duplicate catalog-walk logic.
- Files: `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.mjs` (1305 lines),
  `.claude/skills/tddux-red-workspace/tools/check-red-references.mjs` (1142 lines)
- Fix approach: move the shared walk into `lib/catalog-walk.mjs`; strip planning IDs from comments. Deferred to 0.1.1.

**Harness maintainability items (Q1-Q7, Q9, Q10, Q12):**
- Issue: split `run-set.ts` into spawn, backend table and listSuites; share one `errorMessage`; reuse `git()` and
  `isStubBinary`; add a `slimRoot` guard; keep `mutate` and `seen` in sync.
- Files: `tools/evals/src/run-set.ts` and neighbours
- Impact: none functional. Each change touches code at mutation 100 and needs a CI mutation run.

**Unguarded cross-workspace copies (G5, G6, G7):**
- Issue: only the `stryker.base.ts` copies have a drift guard (`stryker-base.test.ts`). Other copies between the red
  and refactor workspaces can drift. G7 reads the check script by regex, brittle by design (`a78fd980`).
- Files: `.claude/skills/tddux-red-workspace/`, `.claude/skills/tddux-refactor-workspace/`

**check-erasable-ts tokenizer (B2, G2):**
- Issue: it misses nested-paren decorators and apostrophes in tsx; no shipped fence has them today.
- Fix approach: replace with `erasableSyntaxOnly` in the samples tsconfig. Design change, deferred to 0.1.1.

**Cosmetics (B5, O2, O3, D8, D9, D10):**
- `isMain` copies, PATH `node`, stale selfcheck-red names, `.gitignore` comments naming retired scripts and planning
  IDs, root `planning` symlink (9-byte text file on Windows without `core.symlinks`), plugin README install line, one
  banned word in `plugins/tddux/skills/tddux-refactor/references/refactoring-without-tests.md`.

**Stale GSD-generated CLAUDE.md sections (D2):**
- Issue: `CLAUDE.md` still describes `tddux-tpp` as a coach and mentions 0.1.0 and `CLAUDE_PLUGIN_ROOT` only for hooks.
- Fix approach: regenerate from PROJECT.md and research/STACK.md during milestone completion, not by hand.

**Old-name residue:**
- 378 tracked files mention `lz-tdd`, almost all archived records under `.planning/milestones/`. Shipped text under
  `plugins/` is clean except `README.md` at the repo root, which still names it. Out of date names in shipped text
  break trigger matching; re-check after each rename.

## Known Bugs

**Stage ref rename race (F3, O1, two independent sightings):**
- Symptoms: `stageRef` can fail when two renames collide. Fails loudly before any spawn; no wrong result, no spend.
- Fix: copy the keep-the-first branch from `buildCaseTarget`. Deferred to 0.1.1.

**Slim run folder collision (F2):**
- Symptoms: the folder is keyed by run-set folder name, so two checkouts running the same set at once collide.
  Runs are serialized by the heavy lock, so it has not happened.

**Evasion ratchet does not fail on a closed evasion (B3):**
- Files: `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.mjs`
- Impact: the recorded open count can go stale. Open routing evasions from quick task 260804-kvh (OPEN-8b/8c/8e/8f,
  OPEN-10, OPEN-12, F5, M14b) print as OPEN: the gate cannot catch those edits to routing prose, while the shipped
  text routes every corpus case correctly. Last measured: 22 caught, 8 open.

## Security Considerations

**Apply suites allow unscoped Edit/Write plus `Bash(npm run:*)` (S1, low):**
- Risk: the model under test can edit a script and run it with Lars's rights, in a throwaway folder under `D:/tmp`.
- Files: eval `suite.json` files under `evals/`
- Mitigation: each run is Lars-approved. Changing `suite.json` changes the inputs of runs already measured.

**Kata template copy follows links (S2, low):**
- Risk: a symlink in a kata commit copies host files. Katas are pinned by SHA that Lars controls.
- Files: `tools/evals/src/templates.ts` (`copyTemplate`)

**Workspace CI runs `npm ci` with install scripts (S3, low):**
- Files: `.github/workflows/workspace-mutation.yml`. Token is read-only, no kept credentials; `tools/evals` uses
  `--ignore-scripts`.

**`run-e2e.mjs` uses bypassPermissions and the full env (S4, info):**
- Files: `.claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.mjs`. Predates the milestone.

**Maintainer identity in a public repo:**
- Only `larsbrinknielsen@gmail.com` may appear. `.planning/` ships in the merge to `main`, so re-run the
  allowlist-inversion scan before every commit of planning or agent-written content. `check-evals.mjs` (ASCII and
  email sweep over e2e prompts) is not part of `check` (B4); it passes today.

## Performance Bottlenecks

**Agent-loop cost and wall-clock time:**
- Problem: sessions take far more wall-clock time since tddux was adopted (Lars 2026-11-24).
- Improvement path: backlog 999.1 (loop cost) and 999.2 (bulk-step mode, measured against single-step mode first).

**Mutation and eval runs:**
- Heavy runs (Stryker, evals) go to CI workflows `evals-mutation.yml` and `workspace-mutation.yml` or run under the
  shared-machine lock, at most 30 minutes per slot. The Evals check once went red for several merges unseen because
  the merge recipe read only mutation runs; read the Evals check on every merge.

## Fragile Areas

**tddux-red long paragraph (D4):**
- Files: `plugins/tddux/skills/tddux-red/SKILL.md` (lines about 96 to 132)
- Why fragile: wording is eval-tuned; a split needs a paid eval rerun. Likewise the step-5 loop audit wording in
  `plugins/tddux/skills/tddux-tpp/SKILL.md` and `plugins/tddux/skills/tddux-refactor/SKILL.md` (shipped in 0.0.2).
- Safe modification: change shipped Markdown only with a subagent review (two thermos agent types plus
  `plugin-dev:skill-reviewer`) and the routing gate (`check-rgr-routing`). Bracketed tags are code spans; protect
  mirrored selectors and `Use-when`/`Source` labels (a prior humanize pass broke exact-match tokens).

**Routing prose across skills:**
- Files: `plugins/tddux/skills/*/SKILL.md`, `plugins/tddux/references/`
- Why fragile: the same routing branches live in four SKILL.md files and the shared reference. A branch edited in one
  copy drifts. The pins clause has no drift guard (a corpus case c10 was reverted in `5424804c`; it needs a ported eval
  prompt and graders).

**Windows versus Linux test behavior:**
- Files: `tools/evals/src/*.test.ts` (`stage.test.ts`, `slim.test.ts`, `templates.test.ts`)
- Why fragile: a child given no `SystemRoot` aborts on official win-x64 Node.js but not arm64 (this machine), so local
  runs hide CI failures. Fixed in `1f219b8f`, `a924f0b7`, `3cfab06e`; new spawn tests need the same care.

## Scaling Limits

**Eval corpus:**
- 23 suites, 185 cases, 115 graders; `evals/` holds about 1093 tracked files. Check and mutation time grow with it;
  mutation runs already shard nine ways.

## Dependencies at Risk

**Muir mutation packages (`@muirjs/*`):**
- Risk: extended and experimental mutators are on (`05c7e46b`); upstream filings are recorded for muirjs/muir. Lars's
  ruling bars Stryker's command runner.
- Files: `tools/evals/stryker.config.ts`, the workspace `stryker.config.ts` files.

## Missing Critical Features

**Backlog milestones (not sequenced), from `.planning/ROADMAP.md`:**
- 999.1 `tddux-audit`, `tddux-review`, explain-on-demand, agent-loop cost; read the thermos PR #1 review points first.
- 999.2 bulk-step mode for red, green, refactor.
- 999.3 `tddux-red` depth: node:test and Jest translation line in `plugins/tddux/skills/tddux-red/SKILL.md` and
  `vitest-typescript-mechanics.md` (examples are Vitest only), table-driven tests, hanging reds, mutant-kill guards.
- 999.4 `tddux-refactor` for test code, missing leaves (Replace Magic Literal, Replace Loop with Recursion).
- 999.5 `tddux-green` skill for greens TPP has no step for (error paths, seams, I/O loops).
- Open: Sonnet trigger lift for `tddux-refactor` and `tddux-coach` and reference-reading lift (phases 23.1.1, 23.1.2).

## Test Coverage Gaps

**Late-fix scoped review owed:**
- The routing edits `a2b46a2b` and the extractor logic `0723ab44` still owe their agent review.
- Files: `.claude/skills/tddux-red-workspace/tools/` extractor, `plugins/tddux/skills/*/SKILL.md`
- Priority: Medium.

**Test code uses `JSON.parse` into declared types (F4):** cosmetic, test files only. Priority: Low.

**README and CHANGELOG suite list vs suites on disk:** not checked in the milestone review. Priority: Low.

**Mutation score:** every milestone config must score 100 (break 100); heavy runs stay in CI.

---

*Concerns audit: 2026-12-09*
