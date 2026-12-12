# Requirements: tddux -- tddux@0.1.1 (Debt paydown)

**Defined:** 2026-12-09
**Core Value:** `tddux-tpp` makes the failing test pass during red-green-refactor TDD: it applies the next code
transformation by TPP priority order and runs the tests. This milestone changes no skill behaviour except RED-01
(Lars, 2026-12-10); it makes the checkers and the eval harness behind the skills safe to change before the
`tddux-green` milestone.

## tddux@0.1.1 Requirements

Each item comes from a deferral recorded in `.planning/milestones/tddux@0.1.0-MILESTONE-REVIEW.md` (review finding ids
in brackets), the milestone audit `.planning/milestones/tddux@0.1.0-MILESTONE-AUDIT.md` (TD ids), or Lars's D-05
ruling (STATE.md, 2026-12-09).

### Script port to TypeScript (PORT)

- [x] **PORT-01**: Every `.mjs` script in `.claude/skills/tddux-red-workspace/` and
  `.claude/skills/tddux-refactor-workspace/` (39 files, about 15,300 lines on 2026-12-09) is erasable TypeScript that
  Node.js runs directly, with a `.test.ts` beside it, and no `.mjs` file is left in either workspace [D-05]
- [x] **PORT-02**: The ported scripts are inside the workspaces' Stryker `mutate` scope and score 100 with
  `thresholds.break: 100`, measured in the Workspace mutation CI workflow, using the `@muirjs/*` packages for
  `node:test` code (Lars, 2026-12-08) [D-05]
- [x] **PORT-03**: The e2e runner defines each eval arm in one place, and an arm the command builder does not know
  fails before any session starts, so a paid run never goes out without its plugin [G1]
- [x] **PORT-04**: The red-workspace checkers (`check-rgr-routing`, `check-red-references`, `routing-parse`,
  `grade-routing`) are split by concern into files under 500 lines each, with no planning ids in their comments [G3]
- [x] **PORT-05**: The refactor-workspace catalog checkers read the catalog through one shared walk module instead of
  their own copies [G4]
- [x] **PORT-06**: Every file copied between the two workspaces, or between a workspace and `tools/evals`, either has
  one source or a test that fails when the copies differ [G5]
- [x] **PORT-07**: The sample-fence check uses TypeScript's `erasableSyntaxOnly` in the samples `tsconfig` in place of
  the hand-written `check-erasable-ts` tokenizer, so nested-paren decorators and `.tsx` apostrophes are judged by the
  compiler [G2, B2]
- [x] **PORT-08**: The e2e prompt sweep (ASCII and email allowlist, today `check-evals.mjs`) runs in each workspace's
  `npm run check` [B4]
- [x] **PORT-09**: The B5 cosmetics are gone: one `isMain` source, `node` resolved the same way in every script, the
  hygiene file-count floor current, and no stale `selfcheck-red` names [B5]

### Routing gate (GATE)

- [x] **GATE-01**: The evasion suite fails when a recorded open evasion becomes caught, as well as when a new one
  opens, so its recorded open count cannot go stale [B3]
- [x] **GATE-02**: Each open routing-gate evasion (F2/OPEN-10 description ownership, F4/OPEN-12, F5 with M14b,
  OPEN-8b, 8c, 8e and 8f, reviewer-B finding 1) is either caught by the gate or recorded as a ceiling the gate cannot
  reach, with the reason [quick 260804-kvh]
- [x] **GATE-03**: A routing eval case pins the "pins" clause of routing branch (a): it has a prompt and graders, the
  port test's case count includes it, and removing the clause from `tddux-tpp` turns the gate red [review C]

### Eval harness (HRN)

- [x] **HRN-01**: `tools/evals` takes the deferred maintainability changes (spawn code out of `run-set.ts`, a backend
  table, one `errorMessage`, `listSuites`, reuse of `git()` and `isStubBinary`, the `slimRoot` guard, `isMain` in
  `stubs.ts`, `mutate` and `seen` kept in step) with mutation score 100 kept [Q1-Q7, Q9, Q12]. Q10 (`for...of`
  style) is declined: Lars's standing rule, 2026-10-27, "I prefer (always use) functional JavaScript APIs like the
  Array extension methods over loops" outside performance-critical code (Claude's call, 2026-12-11; d11c1341)
- [x] **HRN-02**: Two checkouts running the same run set at once write to different slim run folders [F2]
- [x] **HRN-03**: Staging keeps the first copy when two stages race on the same ref, as `buildCaseTarget` does, instead
  of failing [F3, O1]
- [x] **HRN-04**: Test code parses JSON through a runtime check, never by declaring its type [F4]
- [x] **HRN-05**: The eval CLI reads run sets recorded under the pre-rename (lz-tdd) suite and skill names [TD-07]
- [x] **HRN-06**: `tools/evals/port-cases.ts` regenerates the committed trigger and routing suites exactly, including the
  boundary cases and coach flips Phase 23-11 added by hand (3a88e3fe, 4e9b39dc), and a test fails when its output and
  the committed suites differ (Lars, 2026-12-10: "2: OK")
- [x] **HRN-07**: every JSON parse site in `tools/evals`, harness and test code, narrows through Zod schemas instead of
  hand-written checks, and the hand-written checks Zod replaces are deleted (Lars, 2026-12-11: "1: I want in in a plan
  after 27-12"). Two exceptions keep `JSON.parse`: `stryker.base.ts`, which its drift guard keeps in step with its two workspace
  copies that have no Zod, and `check-skills.test.ts`, which parses invalid text only for the runtime's error message

### Security (SEC)

- [x] **SEC-01**: Apply suites grant a session under test only the edits and commands its task needs, in a new suite
  version, so runs already measured keep their recorded inputs [S1]
- [x] **SEC-02**: Copying a kata template refuses a link that points outside the kata [S2]
- [x] **SEC-03**: Workspace CI jobs install dependencies with `--ignore-scripts`, as `tools/evals` already does [S3]
- [ ] **SEC-04**: `tools/evals` and both workspaces resolve minimatch and qs at patched versions through `overrides`,
  kept equal across the three manifests by the copies guard (Lars, 2026-12-12, alerts audit; Phase 28.1)
- [ ] **SEC-05**: The red workspace resolves nx and the packages it pins, vitest and vite, and @angular/compiler at
  patched versions within their parents' ranges
- [ ] **SEC-06**: The spawn test builds its `node -e` scripts as fixed strings with the path as an argument, so CodeQL
  `js/bad-code-sanitization` no longer fires
- [ ] **SEC-07**: The eval-input alerts (srvx lockfile, rules-ab-kata template) carry a recorded dismissal reason for
  Lars to apply, with recorded inputs unchanged; the srvx re-target is backlog 999.6

### One source for repeated text (SRC)

- [x] **SRC-01**: The list of the plugin's skills is written once; the other places (eight on 2026-12-08) are generated
  from it or checked against it by a test [TD-07]
- [x] **SRC-02**: The step-ownership paragraph repeated in five files has one source or a drift guard; any shipped
  `SKILL.md` it changes passes the instruction-file review (thermos bug and quality reviewers, plugin-dev
  skill-reviewer) [TD-07]
- [x] **SRC-03**: The plugin README carries the install lines, and `.gitignore` comments name no retired script or
  planning id [D8, O2]

### Shipped skill text (RED)

- [x] **RED-01**: Branch (a) of the three tddux-red step-1 tables routes the stance, test-shape and right-reason asks
  the tddux-red description already promises ("How do I match how this codebase already writes its tests?", "How
  should I structure this test?", "Does this test fail for the right reason?"); body text only, no description change;
  the three asks are routing-gate corpus cases and routing eval prompts; the change passes the instruction-file review.
  Any paid eval that confirms it waits for Lars's yes. Lars, 2026-12-10, "1-2: OK" to: fold it into Phase 28 as an
  exception to the no-behaviour-change ruling [reviewer B, finding 1; was FUT-RED-ASKS]

## Future Requirements

Deferred to a later tddux release. Tracked, not in this roadmap.

- **FUT-RED-PARA**: Split the long tddux-red `SKILL.md` paragraph (lines 96-132 at 0.1.0); its wording was eval-tuned,
  so a split needs a paid eval rerun [D4]
- **FUT-RED-SONNET**: The red trigger drop on Sonnet how-to cases, accepted by Lars for 0.1.0 (2026-12-08, "1: OK");
  re-measure with a paid trigger check [TD-07]
- **FUT-GREEN**: The `tddux-green` skill (backlog 999.5), the next milestone (Lars, 2026-12-09)
- Backlog 999.1-999.4 and the Future Requirements in `.planning/milestones/tddux@0.1.0-REQUIREMENTS.md`

## Out of Scope

| Item | Reason |
|------|--------|
| New or changed skill behaviour | This milestone is debt only (Lars, 2026-12-09); `tddux-green` is the next milestone. One exception: RED-01, which makes the tddux-red body route asks its description already promises (Lars, 2026-12-10) |
| The root `planning` link [O3] | Lars added it on purpose (41f4b26d) |
| `run-e2e.mjs` `bypassPermissions` and full environment [S4] | Recorded only: it predates 0.1.0 and runs dev-only, Lars-approved e2e evals |
| Sending `names-ab-23.1/RESULTS.md` to the lz-oop session [TD-04] | Done 2026-12-08: left as `.scratch/lz-tdd-names-ab-result.md` in the lz-oop repository, as Lars allowed; not a requirement |
| Paid eval runs | Only RED-01 may need one; any paid run asks Lars first |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| PORT-01 | Phase 26 | Complete |
| PORT-02 | Phase 26 | Complete |
| PORT-03 | Phase 26 | Complete |
| PORT-04 | Phase 25 | Complete |
| PORT-05 | Phase 26 | Complete |
| PORT-06 | Phase 24 | Complete |
| PORT-07 | Phase 26 | Complete |
| PORT-08 | Phase 24 | Complete |
| PORT-09 | Phase 26 | Complete |
| GATE-01 | Phase 24 | Complete |
| GATE-02 | Phase 25 | Complete |
| GATE-03 | Phase 25 | Complete |
| HRN-01 | Phase 27 | Complete |
| HRN-02 | Phase 27 | Complete |
| HRN-03 | Phase 27 | Complete |
| HRN-04 | Phase 27 | Complete |
| HRN-05 | Phase 27 | Complete |
| HRN-06 | Phase 27 | Complete |
| HRN-07 | Phase 27 | Complete |
| SEC-01 | Phase 27 | Complete |
| SEC-02 | Phase 27 | Complete |
| SEC-03 | Phase 27 | Complete |
| SEC-04 | Phase 28.1 | Pending |
| SEC-05 | Phase 28.1 | Pending |
| SEC-06 | Phase 28.1 | Pending |
| SEC-07 | Phase 28.1 | Pending |
| SRC-01 | Phase 24 | Complete |
| SRC-02 | Phase 28 | Complete |
| SRC-03 | Phase 26 | Complete |
| RED-01 | Phase 28 | Complete (paid eval approved 2026-12-12, runs at milestone close) |

**Coverage:**
- tddux@0.1.1 requirements: 27 total
- Mapped to phases: 27
- Unmapped: 0

---
*Requirements defined: 2026-12-09*
*Last updated: 2026-12-09 after roadmap creation (Phases 24-28)*
