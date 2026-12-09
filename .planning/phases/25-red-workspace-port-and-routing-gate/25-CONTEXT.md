# Phase 25: Red workspace port and routing gate - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning
**Mode:** `/gsd-discuss-phase 25 --analyze --auto` (Lars's command). Every decision below was picked by Claude as the
recommended option and logged in 25-DISCUSSION-LOG.md; none sits in the high-impact, not-high-confidence quadrant
(the gate is the repository's own check, every step is reversible, and the mutation bar is Lars's standing ruling),
so none is left UNRESOLVED.

<domain>
## Phase Boundary

Port the tddux-red workspace (`.claude/skills/tddux-red-workspace/`) from `.mjs` to erasable TypeScript with a
`.test.ts` beside each script, split the four oversized routing checkers by concern, close or record every open
routing-gate evasion, and pin the "pins" clause of routing branch (a) with an eval case. Requirements: PORT-04,
GATE-02, GATE-03; the red half of PORT-01 and PORT-02 (both close in Phase 26). The refactor workspace port is Phase
26, except the files the two workspaces share (D-09). No shipped skill text changes unless a GATE-02 catch needs a
wording fix the gate then reads (none expected).

Measured 2026-12-09: 20 tracked `.mjs` files, 10,228 lines. Largest: `tools/check-rgr-routing.mjs` 1305,
`tools/check-red-references.mjs` 1142, `grade-routing.mjs` 1034, `tools/lib/routing-parse.mjs` 970,
`tools/check-rgr-routing.selftest.mjs` 937, `tools/check-rgr-routing.evasions.mjs` 828. Evasion record: 33 entries,
22 caught, 8 open (M6, M14b, F2, F4, F5, F6, M10, M11), 3 ceiling.

</domain>

<decisions>
## Implementation Decisions

### Order of work

- **D-01:** Port and split first with no behaviour change, then close evasions, then add the GATE-03 case. The port
  is proven by the gate, its self-test and the evasion suite giving the same results on the same corpus before and
  after (success criterion 2); evasion work then lands in the ported code once, not twice. -- **Reversibility:**
  reversible.

### How the port is done

- **D-02:** Port by `git mv` to `.ts` and typing the existing logic, not by rewrite. Erasable syntax only (Node.js runs
  the files directly); no casts except `as const`; JSON and other parsed input checked at run time (lars-type-safety).
  The split (D-05) is the one restructure. -- **Reversibility:** reversible.
- **D-03:** Every `*.selftest.mjs` becomes a `node:test` `.test.ts` beside the script it tests, using the `@muirjs/*`
  packages already in the workspace (Lars, 2026-12-08). Scripts that are themselves checks (the evasion suite,
  `selfcheck-routing`, `check-evals`, `extract-samples`, the builders under `variants/` and `treatment/`) also get a
  `.test.ts` beside them that drives them on fixtures or temp copies, following `tools/evals/guard-controls.test.ts`.
- **D-04:** The workspace `check` chain, `tools/evals/copies.test.ts`, `tools/evals/guard-controls.test.ts`,
  `.github/workflows/evals-mutation.yml` (paths and key) and the refactor workspace's `check-no-new-js.ts`
  grandfather list move to the new paths in the same commit as each rename, so no guard ever reads a missing file
  (Phase 24 D-04: a renamed file the guard no longer finds fails, and that failure is fixed by updating the path).
  Each ported file leaves the grandfather list, so it cannot regress to `.js`.

### Splitting the routing checkers (PORT-04)

- **D-05:** `check-rgr-routing`, `check-red-references`, `routing-parse` and `grade-routing` are split by concern
  into files under 500 lines each: reading (Markdown sections, tables, frontmatter), one module per rule family, the
  report and exit code, and a thin entry point. Planning ids (`OPEN-*`, `D-*`, phase and plan numbers) leave the
  comments; a comment keeps only what the code cannot say. The planner picks the file names and folder.

### Mutation in this phase

- **D-06:** The ported scripts go inside the workspace Stryker `mutate` scope, and the Workspace mutation CI workflow
  reports the score (success criterion 1). Phase 25 may close below 100; the milestone may not, and PORT-02 closes
  in Phase 26 at 100 (Lars ruling 2026-11-28, phases below 100, milestone at 100). Heavy Stryker runs go to CI.

### Routing-gate evasions (GATE-02)

- **D-07:** Each of the 8 open entries is decided by research: caught when a deterministic rule reads the surface
  without turning the clean tree red and without a false positive on the real corpus; ceiling when catching it needs
  judgment of meaning the gate cannot make, with the reason written on the entry. Each catch lands with its entry's
  recorded verdict changed to `caught`, so the suite's record matches what it measures (Phase 24 GATE-01).
- **D-08:** The auditor's note from 24-SECURITY.md lands here: the shape check also rejects an empty `expect` on a
  caught entry, since an empty label matches any FAIL line.

### Files shared with the refactor workspace

- **D-09:** The shared files (`tools/lib/scaffold-phrases`, `tools/lib/section-body`, `check-evals`,
  `extract-samples`, and the `tsconfig*.json` and `stryker*` configs they sit beside) are ported in both workspaces in
  this phase, so the `copies.test.ts` byte and region compares keep comparing like with like. One shared source for
  them stays with PORT-05/PORT-09 in Phase 26. -- **Reversibility:** reversible.

### The pins clause (GATE-03)

- **D-10:** Add routing eval case c10 with a prompt and graders that pin the "pins" clause of branch (a), and raise
  the port test's case count (`tools/evals/port-cases.test.ts`) to include it; the control is removing the clause from
  `plugins/tddux/skills/tddux-tpp/SKILL.md` in a scratch copy and showing the gate turns red. No paid `claude -p` run
  is part of this phase (the eval-run gate holds).

### Added by Claude after research (2026-12-09)

- **D-11:** Reviewer-B finding 1 (branch (a) omits the stance, test-shape and right-reason asks the tddux-red
  description promises) is a gap in shipped skill text, not a gate evasion (25-RESEARCH.md: three probe cases route
  nowhere on all three step-1 tables). Closing it changes skill behaviour, which the milestone excludes. Default
  applied: record it as a ceiling for this milestone with the measurement (gate coverage comment and the GATE-02
  record) and add a future requirement for it. This is put to Lars in the AFK morning report; if he wants it closed
  in 0.1.1, a later plan adds the wording, corpus cases and eval prompts under the instruction-file review.
- **D-12:** F4, M10 and M11, which close through fixed phrase lists, each get a paraphrase `ceiling` entry beside
  them (F4b, M10b, M11b), as M2 and M2b did, so a literal list is not read as a closed axis.
- **D-13:** `grade-routing --selfcheck` is removed once its checks live in a `.test.ts`; `fixtures.json` and
  `RUN-GATE.md` change in the same commit.
- **D-14:** The D-01 before-port captures (stdout and exit code per script) are committed in the phase folder, so
  the verifier compares against them.
- **D-15:** GATE-03 also adds c10 to the `beck-seam` and `laws-classify` coverage floors, so removing the pins clause
  from `references/red-green-refactor.md` turns the gate red too, and the clause removal becomes a permanent
  evasion-suite entry.

### Claude's Discretion

- Plan split and order of scripts within the port, as long as D-01 and D-04 hold; plans run on the main checkout one
  at a time if a plan's check runs another plan's output (as in Phase 24).
- Names and folder of the split modules.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and findings
- `.planning/REQUIREMENTS.md` -- PORT-01, PORT-02, PORT-04, GATE-02, GATE-03
- `.planning/ROADMAP.md` -- Phase 25 goal and success criteria
- `.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md` -- G3, B3, the open evasions, the pins-clause history (c10
  reverted 5424804c and why)
- `.planning/phases/24-guards-before-the-port/` -- CONTEXT (D-04), SECURITY (empty `expect` note), LEARNINGS

### Code
- `.claude/skills/tddux-red-workspace/` -- every tracked `.mjs` file, `package.json` `check` chain, Stryker configs
- `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.mjs` -- the 8 open entries
- `.claude/skills/tddux-refactor-workspace/tools/check-no-new-js.ts` -- the grandfather list
- `tools/evals/copies.test.ts`, `tools/evals/guard-controls.test.ts`, `tools/evals/port-cases.ts` and its test
- `.github/workflows/evals-mutation.yml`, `.github/workflows/workspace-mutation.yml`

### Project rules
- `AGENTS.md` -- allowlist inversion for emails; code review per phase
- lars-type-safety skill -- casts, parsing, erasable syntax

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `cycle-logs.ts`, `tools/check-variants.ts` and their tests: already-ported examples in this workspace.
- `tools/evals/guard-controls.test.ts`: runs scripts on copies in a temp folder; the model for check-script tests.
- `@muirjs/proteus-*`, `@muirjs/siryn-node-test` in the workspace devDependencies.

### Established Patterns
- The workspace `check` script is one `&&` chain; Stryker reads its test list from the workspace config.
- Erasable TypeScript run directly by Node.js (`node file.ts`), type checked by `tsc -p tsconfig.tools.json`.

### Integration Points
- Evals check CI runs both workspace checks; Workspace mutation CI runs the workspace Stryker configs.

</code_context>

<deferred>
## Deferred Ideas

- One shared module for the files copied between workspaces (PORT-05, PORT-09; Phase 26).
- Mutation score 100 for the red workspace (PORT-02 closes in Phase 26).

</deferred>
