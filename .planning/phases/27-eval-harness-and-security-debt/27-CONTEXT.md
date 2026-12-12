# Phase 27: Eval harness and security debt - Context

**Gathered:** 2026-12-11
**Status:** Ready for planning
**Mode:** `--analyze --auto` (AFK run; every choice is Claude's recommended option, logged in 27-DISCUSSION-LOG.md)

<domain>
## Phase Boundary

The deferred `tools/evals` debt from the tddux@0.1.0 milestone review, three low security findings, and the trigger
suite generator drift Lars added on 2026-12-10. At the end:

- `tools/evals` has the maintainability changes Q1-Q7, Q9, Q10, Q12 (HRN-01) and the bug fixes F2 (slim run folder
  collision, HRN-02), F3/O1 (stage rename race, HRN-03), F4 (test JSON parsed by declared type, HRN-04).
- The eval CLI reads run sets recorded under the pre-rename lz-tdd suite and skill names (TD-07, HRN-05).
- `port-cases.ts` regenerates the committed trigger and routing suites byte for byte, and a test fails on drift
  (HRN-06).
- Apply suites grant only what their task needs in a new suite version (S1, SEC-01); kata template copy refuses a link
  that leaves the kata (S2, SEC-02); workspace CI installs with `--ignore-scripts` (S3, SEC-03).
- Evals mutation (both `tools/evals` configs) and Workspace mutation stay at 100 with `break: 100`.

Out of this phase: any change under `plugins/` (no skill behaviour change; RED-01 is Phase 28); paid eval runs (none
is needed: SEC-01 adds a suite version without running it); S4 (`bypassPermissions` in the e2e runner, recorded only).

</domain>

<decisions>
## Implementation Decisions

### Carried forward (apply unchanged)

- **D-01:** Erasable TypeScript, no casts except `as const`, parsed input checked at run time, braces on every
  control body, lowerCamelCase consts, a `.test.ts` beside every script (Phases 24-26, lars-type-safety).
- **D-02:** Mutation 100 with `break: 100` is the done-check for every touched file, read from CI (Evals mutation for
  `tools/evals`, Workspace mutation for the workspaces). Phases may close below 100, the milestone may not (Lars,
  2026-11-28); this phase aims at 100 at close. An equivalent mutant is disabled only with
  `// Stryker disable next-line <mutator>: <reason>` after simplifying the code fails to remove it.
- **D-03:** Targeted local Stryker runs are allowed under the shared lock (Lars, 2026-12-10: "You may run targeted
  mutation test runs locally instead of delegating all mutation test runs to CI. Comply with /lars-shared-machine").
  The full `tools/evals` check and whole-config Stryker runs stay in CI.
- **D-04:** No test may start a paid `claude` session: a spawn path in tests points at a never-created binary and a
  restricted PATH (Phase 26 pattern, T-26-13).
- **D-05:** Printed output of the eval CLI and checkers stays the same unless a requirement changes it; where it
  changes, the plan says which line and why.
- **D-06:** Executors run one at a time on the main checkout; the executor may push `gsd/tddux-0.1.1` and must read
  its CI rows before finishing (Phase 26 pattern).

### HRN-01 maintainability (Q1-Q7, Q9, Q10, Q12)

- **D-07:** One plan per cohesive group, smallest first, each ending at a CI mutation read: (a) shared utilities
  (one `errorMessage`, reuse `git()` and `isStubBinary`, `isMain` in `stubs.ts` from `tools/evals/is-main.ts`,
  `for...of` style); (b) `listSuites` and the backend table; (c) spawn code moved out of `run-set.ts` into its own
  module; (d) the `slimRoot` guard; (e) a guard that keeps each Stryker config's `mutate` list and the check's `seen`
  list in step. [analyze: one big refactor plan vs grouped plans -> grouped, because each group touches code at 100
  and a failing CI round must point at one group]
- **D-08:** Behaviour-neutral: each group is proven by the existing tests passing unchanged first (no test edits in
  the same commit as the move), then new tests for new seams.

### HRN-02 slim run folder per checkout

- **D-09:** Key the slim run folder by the run-set folder name plus a short stable hash of the checkout's absolute
  root, so the same checkout resumes into the same folder and a second checkout gets its own. [analyze: random suffix
  breaks resume; lock file blocks the second checkout instead of letting it run; path hash keeps resume and separates
  checkouts -> path hash]

### HRN-03 stage race

- **D-10:** When the rename target already exists, keep the first copy, the way `buildCaseTarget` does, and remove
  the loser's temp folder; a test drives the race with two stages on one ref. Keep the first copy without comparing
  contents only if both copies come from the same ref and commit (they do by construction); otherwise fail loudly.

### HRN-04 test JSON

- **D-11:** Test code parses JSON as `unknown` and narrows with a runtime check (a small per-shape guard, or an
  existing check function in `tools/evals`), never `JSON.parse(...) as T` or a declared variable type. No new
  dependency.

### HRN-05 pre-rename run sets

- **D-12:** Map old names to new on read with one alias table (lz-tdd suite and skill names -> tddux names) used by
  the CLI's suite lookup; recorded run-set files are never rewritten. The table lives next to the existing rename
  rulings' code (check-names / identity), one source. [analyze: rewrite old run sets vs alias on read -> alias on read,
  because recorded runs are evidence and stay as written]

### HRN-06 port-cases drift

- **D-13:** `port-cases.ts` becomes the source of the committed trigger and routing suites again: the 23-11 boundary
  cases (trigger-tddux-red 37-41, trigger-tddux-refactor 31-34, commit 3a88e3fe) and the coach flips (refactor 06/07/09
  quiet with the coach firing, 4e9b39dc) go into its input data. A test runs the generator in process and compares
  its output byte for byte with each committed suite file; it fails naming the first differing file and line.
  The committed suites are correct (Claude's analysis 2026-12-10); the generator is what changes.

### SEC-01 apply suite permissions

- **D-14:** Each apply suite gets a new suite version whose session grants only the edits and commands its task needs
  (path-scoped `Edit`/`Write` to the task's files or folder, the exact test command instead of `Bash(npm run:*)`).
  Earlier suite versions stay byte-identical, and a test pins that (hash or content compare of the old versions).
  No paid run is made to measure the new version; the next measured run uses it.
- **D-15:** If Claude Code's permission syntax cannot express a needed scope, record that in the plan and use the
  narrowest form it can express; never widen beyond today's grant.

### SEC-02 kata template links

- **D-16:** `copyTemplate` inspects each entry with `lstat`; a symbolic link (or junction) whose resolved target lies
  outside the kata root is refused with an error naming it, before anything is copied. A link inside the kata is
  handled as today. Tests build links in a temp kata (skip a leg with a reason only where the OS refuses to create the
  link type).

### SEC-03 install scripts

- **D-17:** Every workspace CI job's `npm ci` gets `--ignore-scripts`, as `tools/evals` already has. If a tool then
  fails because it needed its install script, run that one package's script explicitly (`npm rebuild <pkg>`) in the
  job and record why; never drop the flag.

### HRN-07 Zod narrowing (added 2026-12-11 by Lars's ruling)

- **D-18:** Supersedes D-11's "no new dependency" for JSON narrowing. Plan 27-13, after 27-12, adds Zod to
  `tools/evals` and moves every JSON parse site (harness and test code) onto Zod schemas, one schema per JSON shape,
  with the parsed type inferred from the schema; the hand-written checks Zod replaces are deleted, so there is one
  way to narrow JSON. Error messages that tests or printed output depend on stay as they are or change in a way the
  plan names (D-05). Both Evals mutation configs return to 100 with `break: 100`, and the CI report is read for
  CompileError mutants on rewritten lines as well as the score. Lars, 2026-12-11: "1: I want in in a plan after 27-12".
  Two `JSON.parse` sites stay (Claude's call, 2026-12-11): `stryker.base.ts`, kept in step by its drift guard with its red and refactor
  workspace copies, which have no Zod, and `check-skills.test.ts`, which parses invalid text only for the runtime's
  error message.

### Claude's Discretion

- Module names for the split-out spawn code and the alias table; the hash length for D-09; the exact plan count and
  wave order, provided HRN-06 and the security items each get a plan whose CI read proves them.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and debt sources
- `.planning/REQUIREMENTS.md` -- HRN-01..HRN-06, SEC-01..SEC-03, Out of Scope
- `.planning/ROADMAP.md` -- Phase 27 goal and success criteria 1-6
- `.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md` -- Q1-Q12, F2-F4, O1, S1-S4 with prices (lines 40-60, 148-170)
- `.planning/milestones/tddux@0.1.0-MILESTONE-AUDIT.md` -- TD-07 (pre-rename run sets)
- `.planning/AFK-LOG-2026-12-09.md` -- Lars's 2026-12-10 rulings (HRN-06, local Stryker)

### Prior phase decisions
- `.planning/phases/26-refactor-workspace-port/26-CONTEXT.md` -- one `isMain` source in `tools/evals/is-main.ts`
- `.planning/phases/26-refactor-workspace-port/26-LEARNINGS.md` -- sandbox paths, rewrite-added mutants, timeout-only kills
- `.planning/phases/24-guards-before-the-port/24-CONTEXT.md` -- guards and copies that must keep passing

### Code
- `tools/evals/run-set.ts`, `stubs.ts`, `stage.ts`, `slim.ts`, `templates.ts`, `port-cases.ts`, `eval.ts`,
  `check-names.ts`, `stryker.config.ts`, `stryker.test-code.config.ts`, `stryker.base.ts`
- `.github/workflows/evals-mutation.yml`, `.github/workflows/workspace-mutation.yml`, `.github/workflows/evals-check.yml`
- 23-11 commits 3a88e3fe and 4e9b39dc (the hand-added trigger cases and flips)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable assets
- `tools/evals/is-main.ts` -- the one `isMain` (Phase 26).
- `buildCaseTarget` -- already keeps the first copy on a race; the model for D-10.
- `copies.test.ts`, `guard-controls.test.ts`, `identity.test.ts` -- guards every change must keep green.
- `.planning/phases/26-refactor-workspace-port/baseline/capture.ts` -- capture-and-compare pattern for D-05.

### Integration points
- `run-set.ts` (611 lines) holds spawn, backend selection and the run loop; `stubs.ts` (249) has its own `isMain`.
- Evals mutation runs nine-plus shards on `tools/evals`; its `on.push.paths` decides when it runs.

</code_context>

<deferred>
## Deferred Ideas

- S4 (`bypassPermissions` and full environment in the e2e runner): recorded only, out of scope (REQUIREMENTS.md).
- Phase 26 open Info items IN-02 (empty PATH entry resolves `claude` in the current folder) and IN-06 (scratch-repo
  tests inherit global git config): workspace code, not `tools/evals`; left for the milestone review round to rule on.

</deferred>

---

*Phase: 27-eval-harness-and-security-debt*
*Context gathered: 2026-12-11*
