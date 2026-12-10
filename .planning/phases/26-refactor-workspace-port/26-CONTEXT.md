# Phase 26: Refactor workspace port - Context

**Gathered:** 2026-12-10
**Status:** Ready for planning
**Mode:** `--analyze --auto` (AFK run; every choice is Claude's recommended option, logged in 26-DISCUSSION-LOG.md)

<domain>
## Phase Boundary

The second half of the script port, plus the mutation gate for both halves. At the end:

- No `.mjs` file is left in either workspace: the 16 tracked `.mjs` files of `.claude/skills/tddux-refactor-workspace/`
  (about 4,400 lines; `e2e-nx/run-e2e.mjs` alone is 1,208) are erasable TypeScript with a `.test.ts` beside each.
- Both workspaces score mutation 100 in the Workspace mutation CI workflow with `thresholds.break: 100` (PORT-02).
  That includes the red workspace files Phase 25 ported below 100 (CI run 48428319729: shards between 47.85 and
  93.67).
- The e2e runner defines each eval arm once, and an unknown arm fails before any session starts (PORT-03).
- The catalog checkers share one walk module (PORT-05); the sample-fence check uses the compiler's
  `erasableSyntaxOnly` instead of the `check-erasable-ts` tokenizer (PORT-07).
- One `isMain` source, one way to resolve `node`, a current hygiene file-count floor, no stale `selfcheck-red` name
  (PORT-09); the plugin README carries the install lines and `.gitignore` comments name no retired script or planning
  id (SRC-03).

Out of this phase: any change under `plugins/` other than the README install lines (the milestone changes no skill
behaviour); paid eval runs; the eval-harness and security debt of Phase 27.

</domain>

<decisions>
## Implementation Decisions

### Carried forward from Phase 25 (apply unchanged)

- **D-01:** Port before changing behaviour, proven by committed before-port captures of every ported checker's
  stdout and exit code, compared after each step (Phase 25 D-01, D-14; reuse
  `.planning/phases/25-red-workspace-port-and-routing-gate/baseline/capture.ts` or a sibling for this workspace).
- **D-02:** Port by `git mv` to `.ts` and typing the logic; erasable syntax; no casts except `as const`; parsed input
  checked at run time (lars-type-safety).
- **D-03:** Every script gets a `.test.ts` beside it; scripts that are checks are driven on fixtures or temp copies.
- **D-04:** Guards, check chains, `copies.test.ts`, `guard-controls.test.ts`, both mutation workflows and the
  `check-no-new-js.ts` grandfather list move with each rename in the same commit.
- **D-05:** Plans run one at a time on the main checkout when a plan's check runs another plan's output.

### Mutation to 100 (PORT-02)

- **D-06:** Port first, then raise the score: the port plans keep each file's printed output byte-identical; separate
  plans then kill survivors shard by shard, reading the CI report of each shard. Tests assert observable output,
  not internals.
- **D-07:** A mutant that no test can kill because it does not change behaviour (an equivalent mutant) may be
  disabled with a `// Stryker disable next-line <mutator>: <reason>` comment naming why it is equivalent, as
  `tools/evals` already does (about 20 such comments). Each one is listed in its plan's SUMMARY so review can check
  the reason. Lowering `thresholds.break` or narrowing `mutate` to dodge a file is never allowed.
- **D-08:** Stryker stays in CI (shared machine). A local check of a single shard's tests is fine; a plan's done-check
  for mutation is the CI score of its shards, so plans that raise the score end with a push and a CI read.
- **D-09:** Real-tree tests read the checked-out workspace, not the Stryker sandbox copy (Phase 25 lesson, b56dfbf9):
  any new test that measures source text resolves it through the repository path.

### The e2e runner (PORT-03)

- **D-10:** `run-e2e.mjs` is ported and split by concern into files under 500 lines (as Phase 25 D-05): arguments,
  the arm table, command building, suite loading, the run loop, and output. The arm table is the one place each arm
  is defined (name, whether it loads a plugin and which tree); the argument parser and the command builder both read
  it, and an arm missing from the table fails at argument parsing with exit 2 before any session starts. A test
  proves it, and `--dry-run` output stays byte-identical to the before-port capture for every arm.
- **D-11:** `selfcheck-code-review.mjs` becomes `.test.ts` checks where it only tests the runner, following Phase 25
  D-13 (the red `--selfcheck` flags); docs that name it change in the same commit.

### Catalog walk and sample fences (PORT-05, PORT-07)

- **D-12:** One module under `tools/lib/` owns walking the catalog (files, headings, sections); `check-catalog`,
  `check-gof`, `check-smells`, `check-kerievsky`, `check-functional`, `check-extra-patterns`, `check-crossrefs` and
  `check-principles` import it. The existing `heading-scan` and `github-slug` libraries fold into it or stay beside it
  as the planner sees fit.
- **D-13:** The samples `tsconfig` sets `erasableSyntaxOnly` (TypeScript 6.0.3 is installed), the sample check runs
  the compiler on the extracted fences, and `check-erasable-ts.ts` with its test is deleted. Two fixtures prove the
  compiler takes over the tokenizer's known misses: a nested-paren decorator and a `.tsx` apostrophe.

### Shared sources (PORT-09)

- **D-14:** One `isMain` file at a repository-level path that both workspaces and `tools/evals` import by relative
  path. The Stryker sandbox sits three folders below the repository root, as the workspaces do, so the same relative
  import resolves in both (measured for `.github` reads in Phase 25). The research confirms the path resolves in each
  sandbox and names which mutation run covers the file; the per-workspace copies and their drift checks go.
  Phase 27 (`isMain` in `stubs.ts`) builds on this.
- **D-15:** Every script that starts Node.js uses `process.execPath`, never a bare `node` looked up on `PATH`.
- **D-16:** The hygiene file-count floor is set to the count measured on the tree at plan time, with the measurement
  in the plan; `selfcheck-red` names are removed wherever they remain.

### README and .gitignore (SRC-03)

- **D-17:** The plugin README gets the marketplace add and install lines as the root README states them, checked by a
  test that compares the two; `.gitignore` comments lose retired script names and planning ids (this includes the
  stale `check-hygiene.mjs:213-214` comment owed from Phase 25 and the `check-evals.mjs` mention at `.gitignore`
  line 88).

### Added by Claude after research (2026-12-10)

The inventory is 15 tracked `.mjs` files with 4,791 lines (26-RESEARCH.md, measured), not the 16 and about 4,400
the boundary above estimates.

- **D-18:** The 18 `ts` fences in `tddux-tpp/references` that only `check-erasable-ts` reads today keep a check:
  a compile with `erasableSyntaxOnly` that fails only on TS1294 (they reference undeclared names, so a full-error
  compile would fail on TS2304). No fence loses coverage. The compiler is the workspace's own TypeScript, run through
  `process.execPath` (D-15), never a `tsc` found on `PATH` (the global one is 7.0.2).
- **D-19:** Live notes and docs that name `selfcheck-red` or `run-e2e.mjs` change with the rename; dated result
  records and run artifacts stay as they were written, since they describe past runs.
- **D-20:** Every argument error of the e2e runner, an unknown arm included, exits 2 with the usage line (today an
  unknown arm exits 1); the change is tested.
- **D-21:** `check-no-new-js.ts` stays with an empty grandfather list, so a new `.js` or `.mjs` file still fails.
- **D-22:** The one `isMain` lives in its own `tools/evals/is-main.ts` with a test, imported by relative path from
  both workspaces and the rest of `tools/evals` (a repository-level file outside a `"type": "module"` package fails
  `tsc`, measured). It falls in the Evals mutation catch-all row; the row lists change in the same commit if needed.
- **D-23:** Every test that drives the e2e runner sets `CLAUDE_BIN` to a stub that fails the test if it is ever
  started, so a mutant that flips the dry-run branch cannot start a paid session; the `code_review` dry-run capture
  pins git dates and identity so its output is stable.

### Claude's Discretion

- Plan split, order of scripts and the names of split modules, within D-01, D-04 and D-05.
- Where exactly the shared `isMain` and catalog-walk modules live, within D-12 and D-14.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and findings
- `.planning/REQUIREMENTS.md` -- PORT-01, PORT-02, PORT-03, PORT-05, PORT-07, PORT-09, SRC-03
- `.planning/ROADMAP.md` -- Phase 26 goal and success criteria
- `.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md` -- G1 (arms), G2 and B2 (tokenizer misses), G4 (catalog
  walks), B5 (cosmetics), D8 and O2 (README, .gitignore)
- `.planning/phases/25-red-workspace-port-and-routing-gate/` -- 25-CONTEXT.md, 25-LEARNINGS.md (sandbox lesson),
  25-REVIEW-FIX.md, the `baseline/` capture tool

### Code
- `.claude/skills/tddux-refactor-workspace/` -- every tracked `.mjs` file, `package.json` `check` chain, Stryker
  configs, `tools/check-no-new-js.ts` grandfather list, `tools/check-erasable-ts.ts`
- `.claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.mjs` -- the arms (with_skill, no_skill, code_review,
  invoke_skill, invoke_treatment, invoke_forcing, placement)
- `.claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts` -- the layout, mutate-scope and shard guards
  to mirror in the refactor workspace
- `tools/evals/copies.test.ts`, `tools/evals/guard-controls.test.ts`, `tools/evals/stryker.config.ts` (Stryker
  disable precedent)
- `.github/workflows/workspace-mutation.yml`, `.github/workflows/evals-mutation.yml`
- `plugins/tddux/README.md`, `README.md`, `.gitignore`

### Project rules
- `AGENTS.md` -- allowlist inversion for emails; code review per phase
- lars-type-safety and lars-mutation-testing skills

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable assets
- Phase 25's `baseline/capture.ts` (write and compare printed output), `workspace-layout.test.ts` (500-line, planning
  id, mutate-scope and one-shard-per-source guards), and the evasion runner's temp-copy pattern.
- `tools/evals` reached mutation 100 with `@muirjs/*` node:test packages and a handful of reasoned Stryker disable
  comments.

### Established patterns
- The refactor workspace has one Stryker src row (`all`, 86.34 on 2f6d3cdb) and no layout guard; the red workspace
  has six src shards.
- Shared files (`check-evals`, `extract-samples`, `tools/lib/*`) exist in both workspaces with drift tests.

### Integration points
- `check-no-new-js.ts` grandfathers the `.mjs` files still to port; it reaches an empty list in this phase.
- `selfcheck-routing.ts` in the red workspace runs `run-e2e` with `--dry-run`; it follows the rename.

</code_context>

<deferred>
## Deferred Ideas

- Reviewer-B finding 1 (FUT-RED-ASKS) waits on Lars (Phase 25 D-11).
- The trigger eval suite drift found by plan 25-07 (`port-cases.ts` regenerates trigger-tddux-red and
  trigger-tddux-refactor differently from what is committed) waits on Lars; this phase does not regenerate them.
- A `spawnGate` timeout and the ` -- ` label shape check (left open by the Phase 25 review fixes) are not in this
  phase's requirements.

</deferred>
