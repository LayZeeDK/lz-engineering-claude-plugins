# Milestone Archive: tddux@0.1.0 Requirements

**Status:** SHIPPED 2026-12-09 -- all 57 requirements complete (3-source cross-reference: VERIFICATION.md + SUMMARY
frontmatter + the traceability table below). See `tddux@0.1.0-MILESTONE-AUDIT.md` (status: tech_debt; the debt is
placed, none of it blocking).

> Archived snapshot of `REQUIREMENTS.md` at the tddux@0.1.0 ship. The live `.planning/REQUIREMENTS.md` is removed at
> milestone close and recreated fresh for the next milestone via `/gsd-new-milestone`.

---

# Requirements: tddux -- tddux@0.1.0 (tddux-red)

**Defined:** 2026-07-18
**Core Value:** tddux-red helps Claude choose and write the next failing unit test well during red-green-refactor TDD -- adaptively matching the codebase's testing stance -- then hands off to tddux-tpp for the green step. It completes the red-green-refactor loop alongside tddux-tpp (green) and tddux-refactor (refactor).

## tddux@0.1.0 Requirements

Requirements for milestone tddux@0.1.0. Each maps to a roadmap phase. Grounded in the locked literature (Beck, R.C. Martin, Metz + Owen, Bernhardt, Khorikov, Feathers, Ian Cooper, North, Wake, Osherove; GOOS counterpoint; DHH hard-banned).

### Skill scaffold and boundary (SKL)

- [x] **SKL-01**: `/tddux:tddux-red` is invocable; skill lives at `plugins/tddux/skills/tddux-red/SKILL.md` with dual-mode-by-omission frontmatter (name + description only; `name` equals the directory).
- [x] **SKL-02**: Lean `SKILL.md` router (< 500 lines; target near tddux-tpp's size) using progressive disclosure -- heavy content in lazy-loaded `references/` (flat docs plus one `testing-stance/` subdir), mirroring tddux-tpp / tddux-refactor and the angular-developer skill.
- [x] **SKL-03**: The `tddux-red` `description` auto-triggers on RED-phase intent (choose / write the next failing test) and carries reciprocal near-miss guards against tddux-tpp (make the failing test pass) and tddux-refactor (restructure working code), within the description char cap.

### Test selection and ordering (SEL)

- [x] **SEL-01**: Coach guidance to keep a test list and take one small step (one-step test), starting from the degenerate / starter case (empty, zero, null).
- [x] **SEL-02**: Triangulation guidance for the RED facet (add another concrete example to select the next test), explicitly bounded against tddux-tpp's fake-it / generalize (the GREEN facet).

### Test structure (STR)

- [x] **STR-01**: Guidance on Arrange-Act-Assert and Given-When-Then structure -- offer both vocabularies for the same skeleton and match the house idiom.
- [x] **STR-02**: Assert-first, evident / intention-revealing test data, and one-concept-per-test guidance.

### Assertion design (ASRT)

- [x] **ASRT-01**: Guidance to assert observable behavior, not implementation (Khorikov's four pillars, with resistance-to-refactoring as the load-bearing property).
- [x] **ASRT-02**: Output- / state- / communication-based assertion-style selection, tied to the stance router (output <-> Bernhardt functional core; state / communication <-> Metz boundary; characterization <-> Feathers legacy).
- [x] **ASRT-03**: The Metz query / command message matrix as the design-agnostic rule for what to assert and what to mock (assert return of incoming queries; assert public side effect of incoming commands; ignore self and outgoing queries; expect-to-send only for outgoing commands).

### Test naming (NAME)

- [x] **NAME-01**: Behavior / BDD "should ..." naming as primary, with Osherove's three-part `UnitOfWork_StateUnderTest_ExpectedBehavior` convention as a documented alternative.

### Three Laws spine and fail-for-the-right-reason (LAW)

- [x] **LAW-01**: The Three Laws of TDD framed as the RED spine -- Law 1 gates entry (no production code before a failing test), Law 2 sizes the test (only enough to fail; not-compiling counts), Law 3 is the tddux-tpp handoff.
- [x] **LAW-02**: Fail-for-the-right-reason guidance -- watch the red bar; confirm the test fails on the asserted behavior, not a compile / setup error or a false green; F.I.R.S.T. as the test-quality baseline.

### Adaptive testing-stance router (RTR) -- the differentiator

- [x] **RTR-01**: A `testing-stance/` reference subdir with three leaves -- Bernhardt (functional core-imperative shell), Metz (message matrix), Feathers (seams + characterization tests) -- with Feathers cross-linked to tddux-refactor's `refactoring-without-tests.md`, not copied.
- [x] **RTR-02**: A coach routing step -- detect and match the house test idiom always; route by structural control / seam availability to the right stance; state the route chosen and why; honor an optional override phrase (no CLI flag).
- [x] **RTR-03**: The "listen to the tests" meta-rule -- test-writing pain (heavy mocking, private access) is design feedback routing toward a functional core (Bernhardt) or a seam (Feathers), not more doubles; GOOS referenced as a counterpoint only.

### TypeScript and Vitest mechanics (VIT)

- [x] **VIT-01**: Vitest mechanics mapped to RED concepts -- `it.todo` (test list), `test.each` (triangulation), `vi.*` doubles with restraint, watch mode as the feedback loop -- pinned to Vitest 4.x and tsc --strict-clean.
- [x] **VIT-02**: TypeScript + Vitest examples throughout `SKILL.md` and the references, paired with the language-agnostic principles, all tsc --strict-clean. (DELIVERED ACROSS TWO PHASES BY DESIGN, and each clause was independently verified by its own `gsd-verifier` pass. **Phase 17** owned the "throughout the references" clause -- VERIFIED (references scope), every extracted fence `tsc --strict` clean. **Phase 18** owned the "throughout `SKILL.md`" clause, deferred to it because the SKILL.md body is the coach procedure's -- VERIFIED via the worked `applyDiscount` example (a compiling stub returning the untouched total, so it fails at runtime with an AssertionError rather than a missing symbol). Current shipped state, re-measured 2026-08-02: `extract-samples.mjs` extracts 8 modules, all `tsc --strict --noEmit` clean, 0 skipped, and the gate runs in the battery so it cannot silently rot. `anti-patterns.md` and `principle-backing.md` are deliberately prose-only -- exempting nav/prose-only surfaces was a reasoned call to avoid false-RED-ing them, not an unmet portion of the requirement. RECONCILED 2026-08-02; see the drift notice below for why this row survived stale for so long.)

### tddux-tpp seam (SEAM)

- [x] **SEAM-01**: Classify-first (RED vs GREEN vs REFACTOR) plus the forward `tddux-red -> tddux-tpp` handoff (Law 1/2 -> Law 3) in the coach decision procedure.
- [x] **SEAM-02**: A reverse `tddux-tpp -> tddux-red` pointer added to the shipped tddux-tpp skill (closes the carried reverse-pointer tech-debt); the tddux-tpp edit is subagent-reviewed before acceptance.

### Anti-pattern reference and Test Desiderata (ANTI)

- [x] **ANTI-01**: An anti-pattern reference leaf naming RED anti-patterns and the observable-behavior fix -- including Ian Cooper's over-mock / test-per-class warning, testing private methods, multiple unrelated assertions, a test that passes immediately, snapshot-as-thinking, and slow / order-dependent tests.
- [x] **ANTI-02**: A Test Desiderata tradeoff lens (Beck's good-test properties as tradeoffs to optimize, not dogma), matching tddux-tpp's "heuristic not law" voice.

### Distribution and hygiene (DST)

- [x] **DST-01**: `plugin.json` bumped to 0.0.3 (0.1.0 since Lars's 2026-12-09 renumbering); README + CHANGELOG document tddux-red as the RED step completing the three-skill red-green-refactor loop; the marketplace listing names all three skills.
- [x] **DST-02**: The repo passes `claude plugin validate . --strict`; the plugin-validator and skill-reviewer agents both PASS on tddux-red.
- [x] **DST-03**: Hygiene -- ASCII-only shipped tree; no verbatim book prose or talk transcripts (own-words, DST-04 clean-room via git-ignored `.oracle/`); maintainer work-email absent (allowlist-inversion); all TypeScript samples tsc --strict-clean.

### Skill-effectiveness evals (EVL)

- [x] **EVL-01**: A trigger eval -- tddux-red fires on RED-phase prompts and stays quiet on near-misses -- INCLUDING a cross-skill trigger eval proving the three-way boundary (tddux-red vs tddux-tpp vs tddux-refactor) holds. (Phase 20 BUILT + deterministically verified the trigger harness/data. The empirical run RAN 2026-07-21 on explicit approval: forward recall 11/12 = 92%, forward specificity 12/12 = 100%, reciprocal tddux-tpp 12/12 quiet, reciprocal tddux-refactor 12/12 quiet, every chunk canary-validated so no result rests on a throttled window. RECONCILED 2026-08-02. **COMPLETE WITH A DOCUMENTED SHORTFALL, recorded rather than rounded away:** SC1 set a 100%/100% target and forward recall measured 92% -- one query (T9, house-idiom / testing-stance) fired 1/3. That miss was the sole D-09 tuning candidate; the widen was applied to SKILL.md and validated on an INDEPENDENT held-out set (recall 5/6 -> 6/6, specificity 6/6 held, unbiased review PASS), and `/reload-plugins` was run. **The 92%/100% headline is therefore the PRE-widen measurement and describes a skill version that no longer ships**; the evidence for the SHIPPED skill is the smaller held-out A/B, which was never re-measured at full scale. Read both numbers together. Evidence: `.claude/skills/tddux-red-workspace/EVAL-RESULTS.md`.)
- [x] **EVL-02**: A RED-behavior eval -- the coach recommends the correct next-test / assertion move (right selection, structure, and assertion target) versus an unaided baseline, as in the 0.0.1 / 0.0.2 evals. (Phase 20 BUILT + deterministically verified the grader + scenarios. The empirical benchmark RAN 2026-07-22 on fresh explicit approval: 60 coach subagents (10 scenarios x {with_skill, no_skill} x 3 runs) in isolated sandboxes, deterministic grade -> 10 independent LLM judges on the 2 locked dimensions -> merge -> verify -> aggregate, AND a from-scratch unbiased reviewer (PASS-WITH-CAVEATS). RECONCILED 2026-08-02. **COMPLETE, MODEST AND HONESTLY BOUNDED -- do not cite this as a decisive win:** the substance-only headline (judge + nodrive dims) is with_skill Pass@1 0.97 (29/30) vs baseline 0.87 (26/30). The edge is REAL but CONCENTRATED -- it comes from eval-8 (COMMAND handoff / coach-don't-drive) and eval-9 (classify-first boundary); the other 8 scenarios are substance-TIES against a strong base model. The full-run 0.87-vs-0.50 figure is VOCABULARY-INFLATED (the unbiased reviewer caught a deterministic phrase-set grader measuring house vocabulary rather than substance, which false-failed correctly-worded baseline answers) and is retained only as labeled context, never as the headline. Evidence: `.claude/skills/tddux-red-workspace/EVAL-RESULTS.md`.)
- [x] **EVL-03**: An APPLY-based, 3-arm, multi-dimensional RED eval -- short human prompts drive the next failing test in >= 1 real OSS TypeScript repo across no_skill / with_skill / invoke_skill arms; the produced test file/diff is graded on a correctness GATE (tsc --strict differential clean AND genuinely red for the right reason) plus lift dims (wall-clock, tokens, tools, output quality, book/source authenticity via oracle-reviewer, idioms, house style, TDD RED practices), with Pass@k/Pass^k + >= 1 unbiased reviewer and a substance-only headline. (Phase 21 BUILT + deterministically verified the instrument/harness/grader/selfcheck. The empirical metered run RAN 2026-07-27/28 on fresh approval -- 36 runs, $29.04, across GRC/RXF/RXL/SRVC -- and is written up in `.claude/skills/tddux-red-workspace/e2e-red-gilded-rose/EVAL-RESULTS.md` with a substance-only headline, Pass@k/Pass^k per cell, mechanical + blind-judge lift dims, and the mandatory unbiased reviewer. RECONCILED 2026-08-02: this line previously still read "Pending until run" months after the round completed. All 36 captures were re-graded on 2026-08-02 under the CURRENT grader -- which had since gained a `blunt_red` class and a widened `verdictPass()` -- with ZERO verdict changes, so the published numbers are grader-regime-invariant and stand as written. LAST DIMENSION CLOSED 2026-08-02: book/source authenticity via oracle-reviewer was the one lift dim named in ROADMAP SC3 that had never been run -- it was recorded in EVAL-RESULTS.md as a deliberate skip on the RESEARCH A5 low-power prediction, but THIS line previously listed it among the graded dims, which overstated coverage. The owner commissioned the measurement rather than accept the argument, and it is now RUN: all 36 captured produced tests graded blind against the owned RED sources by four independent oracle-reviewer agents (one per cell), zero metered spend. Result is NULL and the prediction held -- authentic-of-12 is 7 `no_skill` / 6 `with_skill` / 5 `invoke_skill` (Pass@1 0.58 / 0.50 / 0.42), a two-specimen spread that is a TIE at this n and must not be read as a reverse effect, with all four graders independently reporting the axis has little discriminating power on this corpus. One corroboration of value: the single inauthentic verdict in 36 is the same capture the blind judge independently flagged as its only dim-1 miss. A corpus defect (only `+` lines extracted, reproducing the documented first-corpus bug) was caught mid-pass; those numbers were discarded and the corpus rebuilt via `git show` + `git apply`, 36/36 applied. EVL-03 is now complete with every SC3 lift dimension measured rather than argued. COMPLETE.)
  - **EVL-03.1** (BUILD, maps SC1): A RED apply suite exists (suite.json + prompts/ + targets.json) whose short human prompt is byte-identical across arms except the target path, and whose bodies never name the expected test/assertion (non-leading). Proven by the selfcheck-red composition crux + a prompt-parity assertion.
  - **EVL-03.2** (BUILD, maps SC2): The harness composes all THREE own-skill arms correctly -- no_skill (no --plugin-dir), with_skill (--plugin-dir plugins/tddux, natural prompt), invoke_skill (natural prompt prefixed with /tddux:tddux-red). Proven by selfcheck-red dry-run argv assertions.
  - **EVL-03.3** (BUILD, maps SC3): The produced-test correctness GATE (D-06) classifies a run into one of the 9 classes {genuinely_red / blunt_red / false_green / drove_to_green / compile_error / collection_error / no_tests / wrong_reason / unattributable} and passes exactly two of them, genuinely_red and blunt_red (tsc --strict differential-clean AND an assertion failure on current code, in a test the diff added). Proven by grade-red --selfcheck over fixture test-pairs (zero spend, fixtures pristine). (WORDING CORRECTED 2026-08-02: this line described a 7-class gate passing ONLY genuinely_red while enumerating just 6 classes. The shipped `VERDICTS` array in grade-red.mjs has 9 entries and `verdictPass()` admits blunt_red as well. The widen is deliberate, not drift -- it was invariance-proven by re-grading all 36 captures under the current grader with zero verdict changes, and no capture in the round is classified blunt_red -- but the requirement text had not been refreshed to match the instrument.)
  - **EVL-03.4** (BUILD, maps SC3 + SC5): Mechanical dims (wall-clock, tokens, cost, tool histogram, num_turns, auto-trigger rate) tabulate from the stream-json meta, with Pass@k + Pass^k (k=1,3,5,total) on the correctness gate, per target and overall. Proven by tabulate-mechanical-red --selfcheck over fixture meta.json + red-grade.json.
  - **EVL-03.5** (BUILD wiring / RUN verdicts, maps SC3 + SC5): Judgment dims (>= 1 blind LLM judge, <= 2 dims each: "is THIS the right next test?" + "does it assert observable behavior, not implementation?") and book/source authenticity (oracle-reviewer vs owned .oracle/ RED sources, DST-04) are wired with a fail-closed merge/verify gate. Proven by merge-judge --selfcheck + a judge-input emission check; verdicts fill post-run.
  - **EVL-03.6** (BUILD, maps SC4): The build adds NO dependency to plugins/tddux; per-run byproducts are git-ignored; the metered run is gated (HALT). Proven by git status clean after selfcheck + gitignore covers the results tree + plugins/tddux untouched.
  - **EVL-03.7** (RUN, maps SC5): Results are recorded with Pass@k / Pass^k + >= 1 from-scratch unbiased reviewer; wherever a vocabulary proxy is used the SUBSTANCE-ONLY comparison is the headline (D-08 / D-10). Proven by the EVAL-RESULTS scaffold with a reserved unbiased-reviewer slot + substance-only headline structure; verdict fills post-run.

### Request classifier correctness (CLS)

- [x] **CLS-01**: The three sibling classifiers are EXHAUSTIVE by named-owner enumeration: every request in the case corpus lands with exactly one NAMED owner, and no leaf skill keeps a bare "otherwise ... is this skill" terminal. Each step 1 carries positive disjoint branches, plus an explicitly named owner for every residual red-green-refactor-loop case, plus one terminal for "this is not an RGR-loop request" that claims nothing and says so. (Maps ROADMAP Phase 22 SC1; encodes D-01 + D-02. Exhaustiveness by enumeration rather than by catch-all is what satisfies SC2's literal wording, which multiple catch-alls cannot.)
- [x] **CLS-02**: The three classifiers are MUTUALLY EXCLUSIVE: at most one of the three step-1 procedures claims any given request, and the post-green "I just finished making a test pass, what now?" case fires a POSITIVE `tddux-refactor` branch rather than arriving there as a fallback. Test code is owned by the ASK, not by the file's kind ("is this a good test / what should it assert / what test comes next" -> `tddux-red`; "this test file is duplicated or messy, tidy it" -> `tddux-refactor`). (Maps SC2 + SC4; encodes D-02 + D-04.)
- [x] **CLS-03**: SINGLE AXIS: no routing or mode-selection branch keys on test state; every one keys on the ask. Covers the four fixed sites -- `tddux-refactor/SKILL.md`'s `## Two modes` gate, `tddux-tpp/SKILL.md`'s `## Two modes` gate, `tddux-tpp` coach step 1's hybrid test-state-plus-ask branch, and `tddux-refactor/SKILL.md`'s sweep rule citing a step-1 rule that step 1 does not contain. In-procedure preconditions that do NOT decide ownership survive, reworded so they cannot be read as ownership decisions. (Maps SC3 + SC5; encodes D-03's narrow reading.)
- [x] **CLS-04**: GUARDED SEMANTICALLY: `check-rgr-routing.mjs` derives its verdict from a PARSED (condition -> destination) table over each classifier surface and asserts exhaustive / at-most-one / no-test-state-key over the case corpus. It fails closed on a missing canonical location (no `existsSync` skip), is wrap-tolerant, is mutation-tested in BOTH directions, and runs in `tddux-red-workspace`'s `npm run check`. `check-red-references.mjs`'s label-count arithmetic and its `NEW_LABELS` roster stay untouched. (Maps SC6; encodes D-15 + D-16 + D-17. A parsed table rather than token matching is what closes the measured F-1 ceiling, where a renamed heading alone satisfied a bare presence needle.)
- [x] **CLS-05**: PLACEMENT DECIDED EMPIRICALLY: the routing content is authored in three placement variants (A inline only / B shared table plus inline rationale / C shared table replacing the narrative sections), staged as three `--plugin-dir`-selectable trees, and A/B'd on ROUTING CORRECTNESS over the case corpus with a destination-extraction grader (never a house-vocabulary proxy), Pass@k + Pass^k, >= 1 blind judge and >= 1 from-scratch unbiased reviewer, and a substance-only headline. Pre-registered null tiebreak: variant C. (Maps SC8; encodes D-08..D-14 + D-24. **BUILD-then-HALT, in the EVL-01 / EVL-02 closure shape.** BOTH metered rounds require FRESH EXPLICIT OWNER APPROVAL at run time: the placement A/B itself, AND the EVL-01 reciprocal trigger regression that the D-06 `description` edits force -- that second round is MANDATORY, not conditional, precisely because the descriptions change. Neither approval is implied by the other and no `workflow.auto_advance` setting carries either. Phase 22 therefore closes with the classifier FIXED and the placement question BUILT-and-HALTED: closing Phase 22 does NOT by itself select a variant, and does NOT by itself unblock PR #3 -- the owner-approved A/B run does. "No variant shipped" at phase close is the DESIGNED outcome per D-24, not an incomplete phase, and this row must not be read as a false Pending. **RECONCILE-ON-COMPLETION OBLIGATION:** whoever runs the approved rounds updates this line AND its Traceability row. Per the drift notice below, a status field only ever written by the step that DEFERS it is never cleared by the step that RESOLVES it -- which is exactly how all three EVL rows decayed.)

### Eval harness (EVH)

- [x] **EVH-01**: A run set is resumable: `result.json` marks a run done; `run` starts only runs without one; a run folder with outputs and no result is refused until `rerun`; `rerun` sets the old run aside in `set-aside-<n>`; raising n adds runs and keeps old ones (D-01, D-02)
- [x] **EVH-02**: A slim run that stopped resumes its own session (`run-slim.ts --resume <id>`) into `result-resume-<n>.json`, with the session id found even when the session printed nothing (D-01)
- [x] **EVH-03**: A usage-limit stop counts as failed, never done, on both backends (D-01)
- [x] **EVH-04**: A free dry run against a stub `claude` and a stub run-slim, killed partway, restarts only the unfinished runs (D-03 step 1)
- [x] **EVH-05**: Staging packages `git archive <ref>:plugins/tddux` plus the cases into a git-ignored folder; one `plugin eval` invocation per arm x model x case x run, `--no-publish`, `--trust-plugin`, traces copied into the run folder (D-02, D-06, D-07, D-16)
- [x] **EVH-06**: The model that ran, cost, tokens, turns and wall clock come from the CLI's own output (trace `system/init.model`, `result.modelUsage`); a run whose model differs from the one asked for is refused as a result (D-10)
- [x] **EVH-07**: Graders: plugin-eval grader files per D-13 and TypeScript slim graders for the same facts plus "a Bash call ran the tests"; every grader has a known-pass and a known-fail fixture checked for free (D-13, D-14)
- [x] **EVH-08**: Suites ported per D-11 option B with the D-15 arms: one trigger suite per skill, one doing-behaviour suite per skill, the routing corpus, one slim apply suite per skill (D-11, D-15)
- [x] **EVH-09**: One recorded cell per carried-over suite reproduces inside the 95% Wilson interval (paid) (D-12)
- [x] **EVH-10**: Pilot (interrupted and resumed, both models) then the baseline run set on this phase's last commit; `RESULTS.md` names commit, models from CLI output, n, cost, wall clock; n rechecked against pilot cost (D-03 step 2, D-17, D-10)
- [x] **EVH-11**: The skill-creator-derived runners are retired with every workspace `npm run check` still exit 0 (D-09)
- [x] **EVH-12**: `tools/evals` meets the script bar: erasable TS, `.test.ts` per script on Node 22 and 24, `tsc` clean, Stryker with the pinned lz-node-test runner, code and security review; a case lint keeps committed cases ASCII and email-allowlisted (D-08, AGENTS.md)

### Agent as developer (AGD)

- [x] **AGD-01**: tddux-red, tddux-tpp and tddux-refactor perform their step by default (edit, then run the tests); an explicitly advice-only request gets the recommendation without edits; the D-02 stop conditions stop and report (D-01, D-02)
- [x] **AGD-02**: Tests run with the project's own command, narrowest proof per step, no dependency install (D-04)
- [x] **AGD-03**: Each step ends with its D-05 report line, last in the reply; formats match the 22.1 grader regexes (D-05)
- [x] **AGD-04**: The cycle continues RED -> GREEN -> REFACTOR -> RED until the request's own goal is met, then stops (D-15)
- [x] **AGD-05**: Reference mode and non-command coach mode leave the three skills; `tddux-coach` ships with that content, name-free (D-14, D-16)
- [x] **AGD-06**: Descriptions lose the coach framing only; H1s and `## Coach decision procedure` renamed; routing gate GREEN (D-06, D-07)
- [x] **AGD-07**: Variant trees rebuild from the converted bodies; CR-01 and WR-06 closed; single-axis and staleness checks in `npm run check` (D-08)
- [x] **AGD-08**: Every deterministic check GREEN (`npm run check` in both workspaces, `npm --prefix tools/evals run check`, `claude plugin validate . --strict`); new scripts meet the script bar (D-09, D-12, D-13)
- [x] **AGD-09**: Folded todo: seven leaves linked from the smell route; PROJECT.md line 89 corrected; Fowler Sources per the conflict ruling (D-11)
- [x] **AGD-10**: Before/after on the 22.1 harness: an after run set on a packaged copy of this phase's last skill commit, same suites, cases, models and n as `baseline-22.1` (paid; pre-approved by Lars on 2026-11-27 as option core-loop with a cap of 60 USD, and a price above the cap goes back to Lars)
- [x] **AGD-11**: Every skill and reference edit reviewed against the D-17 rule list, one reviewer unprimed (D-10, D-17)
- [x] **AGD-12**: Docs follow the change: root README, plugin README, plugin.json and marketplace.json descriptions, PROJECT.md core value, REQUIREMENTS.md out-of-scope row

## Future Requirements

Deferred to a later tddux release. Tracked, not in this roadmap.

### Advanced RED techniques (post-0.0.3)

- **ADV-01**: Type-level RED leaf -- `expectTypeOf` / `assertType` failing tests for type contracts (needs `vitest --typecheck` + `*.test-d.ts`). Add after the core RED loop triggers cleanly.
- **ADV-02**: Property-based RED leaf -- express an invariant as the failing test and shrink to a minimal counterexample with `fast-check`. Add when example-based triangulation guidance is proven.

### Later milestones

- **FUT-OUTSIDE-IN**: Outside-in / acceptance / double-loop TDD RED (a failing acceptance test driving inner unit tests). Deferred; unit RED must land and prove out first.
- **FUT-02**: Multi-language example sets beyond TypeScript.
- **FUT-04**: Split the Kerievsky layer of tddux-refactor into its own skill (carried from 0.0.2).
- **FUT-METZ-REFACTOR**: A tddux-refactor "Metz layer" -- enrich the shipped refactor catalogs and smell
  taxonomy with the Sandi Metz talk sources now provisioned in git-ignored `.oracle/` (21 talks
  surveyed via the oracle agent 2026-07-19): the code-smell taxonomy in five families (Get a Whiff of
  This), small-object extraction + the squint test (All the Little Things), null object (Nothing is
  Something), the factory taxonomy (If You Build It / Devs for Ukraine), duck typing + dependency
  direction (Less), message/role design (Polly Want a Message; the POODR discussion), and SOLID (SOLID
  OO Design). Deferred to a post-0.0.3 tddux-refactor milestone (that skill is already shipped). The
  cross-skill "rules are heuristics, not law" coach voice has an owned source too (Rules). NOTE: none
  of the 21 surveyed Metz talks is a source for the GREEN / Transformation Priority Premise step
  (tddux-tpp) -- all were checked and none carries TPP content.
- **FUT-ROSTER-TYPO**: the `RETIRED_LABELS` roster is blind to a TYPO in a retired label. It is DEFINED in
  `.claude/skills/tddux-red-workspace/tools/lib/row-guards.mjs` and imported and consumed by
  `check-red-references.mjs`, so a repair edits the library, not the checker. A mistyped entry is absent
  from the emitted label set for exactly the same reason a correctly-retired label is, so the leg passes
  either way and the roster cannot tell a typo from a retirement. Open BY DESIGN, not an oversight. COST of
  closing it: cross-version label CAPTURE -- comparing the emitted label set against a prior commit's --
  which is a different instrument from a hand-maintained roster, not an edit to the roster.
- **FUT-ROSTER-LITERALS**: 8 of the 13 `NEW_LABELS` entries in `check-red-references.mjs` are rename-blind,
  by TWO distinct mechanisms rather than one. FOUR are PROPERTY-derived: `TWO_IG_GUARDS.map(...)` reads each
  label off the same guard object that carries it to the report call. FOUR are CONSTANT-derived: the roster
  names the very constants their own report calls push. Either way a constant sits on both sides of the
  comparison and asserts nothing, because a rename moves both sides together and the leg stays green. The
  other FIVE entries are string literals and each of the five DOES catch a rename -- `[wev G17]` plus the
  four `[lc9]` additions, whose emission sites declare their own independent inline literals, so a rename
  there edits one side only and `missingNewLabels` fires (MEASURED: with G17's label value changed the
  battery exits 0 before that entry and 1 after). COST of closing it: one rename proof per converted entry,
  8 in total.
- **FUT-TAXONOMY-SHARED**: relocate the archived test-double taxonomy into the plugin as ONE plugin-wide
  shared reference at `plugins/tddux/references/`. The subject is `.planning/research/test-double-taxonomy.md`
  today; a milestone close relocates it, so after `tddux@0.1.0` closes expect it at
  `.planning/milestones/tddux@0.1.0-research/test-double-taxonomy.md`, following the
  `.planning/milestones/lz-tdd@0.0.1-research/` precedent already on disk. Cite it as INLINE CODE carrying
  the `${CLAUDE_PLUGIN_ROOT}` variable, never as a Markdown link -- guard N2 existsSync-checks any target it
  classifies as `relative`, and a variable-prefixed path is classified relative yet can never resolve on
  disk, so link syntax around THAT target fails N2. To be exact about what N2 does and does not forbid: it
  fails a relative target that does not RESOLVE, not links as such. A plain resolving relative link is fine
  and one already ships -- `plugins/tddux/skills/tddux-refactor/references/principles.md:27` links
  `../../../references/beck-tdd-by-example.md`, the target exists, N2 passes it and the battery is GREEN.
  The inline-code form is preferred for two reasons recorded in `PLUGIN-WIDE-REFERENCE-RESEARCH.md`, and
  they carry DIFFERENT evidential weight: V7 is VERIFIED by disk observation -- zero installed `SKILL.md`
  files use a `](../` link; I2 is INFERRED at MEDIUM confidence -- such a link is judged interpretable by
  the model but fragile, and I2's own rationale concedes `../../` is resolvable in principle. Do not read
  the pair as two measured facts. CONTINGENT on the D-12 A/B showing lift -- D-12 here means the
  "distinguish, but prove it first" ruling in the lc9 decision register
  `.planning/quick/260729-lc9-scope-the-test-double-taxonomy-to-lz-red/260729-lc9-CONTEXT.md`, NOT Phase
  21's separate D-12 metered-run gate in `21-RESEARCH.md`. If the A/B shows no lift the archive stays where
  it is and this entry closes as DECLINED. It is NOT approved for shipping, and its absence today is the
  A/B's baseline arm rather than an oversight. COST of closing it: an explicit N3 carve-out, because N3
  fails on the basename stem over every file under `plugins/` with no carve-out for a canonical location
  (MEASURED: a probe file at that exact path fails N3 by name), so the carve-out must be "at most one, at
  the canonical path" and the tddux-red-only-versus-shared ownership question has to be answered first. A
  G17 CARVE-OUT IS REQUIRED IN ADDITION, which this entry previously did not record: G17 fails any bare,
  unqualified use of the contested word across every markdown file under `plugins/`, excusing a hit only
  when it is immediately preceded by a canonical side qualifier or by the meta-mention form
  (`check-red-references.mjs:565-567`). MEASURED this session, by mirroring G17's own needle and BOTH
  allowlist forms against the subject `.planning/research/test-double-taxonomy.md` at commit `4f0da5e`:
  34 total OCCURRENCES of the four inflections; 31 BARE OCCURRENCES of them, spread over 29 unique lines;
  and the formal Meszaros catalog-name set -- exactly `Test Stub` and `Temporary Test Stub`, matched
  case-sensitively with the longer name deduplicated from the shorter one's substring hits -- accounting
  for 10 OCCURRENCES on 9 UNIQUE LINES. The unit is labelled on every figure deliberately, because the
  unit is where two earlier counts of that last figure diverged: 9 and 10 are BOTH right, for unique
  lines and for occurrences respectively, and an unlabelled count is what produced the disagreement.
  D-06 forbids rewording those catalog names, so a taxonomy artifact CANNOT be made G17-clean while they
  stay verbatim -- the ship needs a G17 carve-out IN ADDITION to the N3 carve-out, not just the N3 one. The
  mechanism itself is VERIFIED, not speculative -- V1-V7 in `PLUGIN-WIDE-REFERENCE-RESEARCH.md`, with the
  pattern already in production at `plugins/tddux/references/beck-tdd-by-example.md`.

## Out of Scope

Explicitly excluded from tddux@0.1.0. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Writing / running the implementation to make the test pass | That is the GREEN step -- tddux-tpp's job; tddux-red hands off to it |
| Refactoring / cleaning up working code | That is the REFACTOR step -- tddux-refactor's job; classify-first and route there |
| Imposing one testing school regardless of codebase | The whole point of the adaptive router; wrong on brownfield / mismatched-idiom code |
| Mock-everything / test-per-class / testing private methods | Couples tests to implementation; Cooper / Metz / Khorikov steer against it |
| Coverage-percentage targets as a RED goal | Coverage is an output, not a RED driver; trigger a new test on a new behavior |
| Outside-in / acceptance / double-loop RED | Deferred (Future Requirements); balloons scope and pulls in mockist tooling |
| GOOS mockist stance as a first-class route | Counterpoint only, unless mockist codebases become a supported target |
| DHH "TDD is dead" / test-induced design damage as a source | Hard-banned by maintainer decision; not cited or referenced anywhere |
| New repo build dependencies for the skill | The skill is Markdown-only; example-validation deps live in a dev-only workspace |

## Traceability

Which phases cover which requirements. Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| SKL-01 | Phase 15 | Complete |
| SKL-02 | Phase 15 | Complete |
| SKL-03 | Phase 15 | Complete |
| SEL-01 | Phase 16 | Complete |
| SEL-02 | Phase 16 | Complete |
| STR-01 | Phase 16 | Complete |
| STR-02 | Phase 16 | Complete |
| ASRT-01 | Phase 17 | Complete |
| ASRT-02 | Phase 17 | Complete |
| ASRT-03 | Phase 17 | Complete |
| NAME-01 | Phase 16 | Complete |
| LAW-01 | Phase 18 | Complete |
| LAW-02 | Phase 18 | Complete |
| RTR-01 | Phase 17 | Complete |
| RTR-02 | Phase 18 | Complete |
| RTR-03 | Phase 17 | Complete |
| VIT-01 | Phase 17 | Complete |
| VIT-02 | Phase 17 + 18 (split by design) | Complete (references clause verified in 17, SKILL.md clause verified in 18; 8 modules tsc --strict clean) |
| SEAM-01 | Phase 18 | Complete |
| SEAM-02 | Phase 18 | Complete |
| ANTI-01 | Phase 17 | Complete |
| ANTI-02 | Phase 17 | Complete |
| DST-01 | Phase 19 | Complete |
| DST-02 | Phase 19 | Complete |
| DST-03 | Phase 19 | Complete |
| EVL-01 | Phase 20 | Complete with documented shortfall (run 2026-07-21; recall 92% vs a 100% target, closed on a held-out A/B; headline is pre-widen) |
| EVL-02 | Phase 20 | Complete, modest (run 2026-07-22; substance-only 0.97 vs 0.87, edge concentrated in 2 of 10 scenarios) |
| EVL-03 | Phase 21 | Complete (run 2026-07-27/28, 36 runs, $29.04; re-graded 2026-08-02, 0 verdict changes) |
| CLS-01 | Phase 22 | Complete (22-VERIFICATION, reconciled by the 2026-12-08 milestone audit) |
| CLS-02 | Phase 22 | Complete (22-VERIFICATION, reconciled by the 2026-12-08 milestone audit) |
| CLS-03 | Phase 22 | Complete (22-VERIFICATION, reconciled by the 2026-12-08 milestone audit) |
| CLS-04 | Phase 22 | Complete (22-VERIFICATION, reconciled by the 2026-12-08 milestone audit) |
| CLS-05 | Phase 22 | Complete as build-then-halt (22-VERIFICATION); the placement A/B (Round A) never ran and was retired by Lars on 2026-12-08 ("1: OK"), so the shipped routing is variant A (inline); Round B's trigger check is superseded by the 23.1.1 and 23.2 trigger checks on later text |
| EVH-01 | Phase 22.1 | Complete |
| EVH-02 | Phase 22.1 | Complete |
| EVH-03 | Phase 22.1 | Complete |
| EVH-04 | Phase 22.1 | Complete |
| EVH-05 | Phase 22.1 | Complete |
| EVH-06 | Phase 22.1 | Complete |
| EVH-07 | Phase 22.1 | Complete |
| EVH-08 | Phase 22.1 | Complete |
| EVH-09 | Phase 22.1 | Complete |
| EVH-10 | Phase 22.1 | Complete |
| EVH-11 | Phase 22.1 | Complete |
| EVH-12 | Phase 22.1 | Complete |
| AGD-01 | Phase 23 | Complete |
| AGD-02 | Phase 23 | Complete |
| AGD-03 | Phase 23 | Complete |
| AGD-04 | Phase 23 | Complete |
| AGD-05 | Phase 23 | Complete |
| AGD-06 | Phase 23 | Complete |
| AGD-07 | Phase 23 | Complete |
| AGD-08 | Phase 23 | Complete |
| AGD-09 | Phase 23 | Complete |
| AGD-10 | Phase 23 | Complete |
| AGD-11 | Phase 23 | Complete |
| AGD-12 | Phase 23 | Complete |

**Coverage:**

- tddux@0.1.0 requirements: 57 total (33 through Phase 22, EVH-01..12 from 22.1, AGD-01..12 from 23; recounted by the 2026-12-08 milestone audit)
- Mapped to phases: 57
- Unmapped: 0

---

> **DRIFT NOTICE, 2026-08-02.** EVL-03 was reconciled today from "Pending (build complete;
> empirical run gated)" to Complete. Its metered round had run on 2026-07-27/28 and been
> fully written up, while this file continued to describe it as outstanding -- a status
> field that went stale because nothing updates it when a gated run finally happens.
>
> **EVL-01 and EVL-02 carried the identical drift, and it was CONFIRMED, not assumed.**
> Checked the same day against their own results write-up: EVL-01's empirical run landed
> 2026-07-21 and EVL-02's 2026-07-22, both fully written up with numbers, Pass@k/Pass^k and
> an unbiased reviewer -- while their rows still read "Pending". Both are now reconciled, and
> both carry their BOUNDS in the requirement line rather than a bare tick: EVL-01 missed its
> own 100% target at 92% and its headline predates the shipped widen; EVL-02's edge is real
> but modest and concentrated in 2 of 10 scenarios.
>
> **All three EVL requirements drifted the same way, which makes it a process defect rather
> than three mistakes.** A status field that is only ever written by the step that DEFERS it
> will never be cleared by the step that RESOLVES it. Build-then-halt needs a matching
> reconcile-on-completion action, or every gated requirement decays into a false "Pending".
>
> **ROOT CAUSE, traced 2026-08-02: VIT-02 was the first domino, and its wrong PHASE is what
> hid it.** VIT-02 was split across two phases by design -- Phase 17 owned the "references"
> clause, Phase 18 the "SKILL.md" clause -- and BOTH were independently VERIFIED by their own
> `gsd-verifier` pass. `17-VERIFICATION.md` stated that this file "marks VIT-02 -> Phase 18";
> it never did. `18-VERIFICATION.md` then flagged the row explicitly as "a known-stale
> traceability row to reconcile at phase closure" and named the five sibling requirements that
> should flip with it. That sweep RAN and flipped five of six -- LAW-01, LAW-02, RTR-02,
> SEAM-01, SEAM-02 are all `[x]` -- and missed VIT-02, because the sweep was scoped to Phase-18
> rows and VIT-02's row still pointed at Phase 17. **A wrong phase attribution made a
> requirement invisible to the very fix that named it.** Phase 19 then spotted it, correctly
> ruled it out of scope, and no one owned the follow-up.
>
> **How it then touched EVL-01/EVL-02, stated precisely rather than dramatically.** At Phase
> 20's close, `gsd-tools query phase.complete 20` auto-flipped EVL-01/EVL-02 to `[x]`/Complete
> despite the plans' `requirements_completed: []`. The orchestrator reverted them to Pending
> and cited VIT-02 in support: "VIT-02 was already Pending, so a mixed Complete/Pending state
> is a supported precedent." **That revert was CORRECT on its own merits** -- the empirical
> runs genuinely had not happened yet (EVL-01 ran later that same day, EVL-02 the next). So
> VIT-02 did not CAUSE the EVL drift, and this notice should not claim it did. What it shows
> is subtler and worth more: a stale "Pending" was reached for as evidence about what a
> correct state looks like, by someone who had not checked whether it was true. The EVL rows
> then became false the following day, when the runs landed and nothing re-flipped them.
>
> **Two durable rules follow.** First, when reconciling a status, CHECK THE PHASE ATTRIBUTION
> TOO: a row filed under the wrong phase survives every phase-scoped sweep, which is exactly
> how VIT-02 outlived the fix that named it. Second, never cite an existing "Pending" as
> precedent without verifying it -- an unverified status is not evidence, and reusing one
> launders a bookkeeping miss into a reasoned position.

*Requirements defined: 2026-07-18*
*Last updated: 2026-11-26 -- AGD-01..AGD-12 added at Phase 23 plan time as a new "Agent as developer (AGD)" section, copied from the phase_requirements table in 23-RESEARCH.md with each row's decisions in parentheses; coverage 45 -> 57. Prior: 2026-11-25 -- EVH-01..EVH-12 added at Phase 22.1 plan time as a new "Eval harness (EVH)" section, copied from the phase_requirements table in 22.1-RESEARCH.md with each row's decisions in parentheses; coverage 33 -> 45. Prior: 2026-08-03 -- CLS-01..CLS-05 ADDED at Phase 22 plan time as a new "Request classifier correctness (CLS)" section, derived from ROADMAP Phase 22 SC1-SC8 and the locked CONTEXT decisions D-01..D-26; no scope invented. Coverage 28 -> 33. CLS-01..CLS-04 close when `check-rgr-routing.mjs` goes GREEN over the 9-case corpus (Phase 22 waves 2-3). CLS-05 is BUILD-then-HALT and carries an explicit RECONCILE-ON-COMPLETION OBLIGATION: both of its metered rounds -- the placement A/B (D-08..D-13) and the MANDATORY EVL-01 reciprocal trigger regression forced by the D-06 description edits -- need fresh explicit owner approval, so its row stays Pending at phase close BY DESIGN (D-24) and must be reconciled by whoever runs them. That obligation is written down deliberately: it is the drift notice's second durable rule applied FORWARD, so CLS-05 cannot decay into a false "Pending" the way all three EVL rows did. Prior: 2026-08-02 -- ALL THREE EVL requirements reconciled from a false "Pending". EVL-01 -> Complete with a documented shortfall (run 2026-07-21; 92% recall against a self-set 100% target, closed on an independent held-out A/B; the headline predates the shipped D-09 widen). EVL-02 -> Complete, modest and honestly bounded (run 2026-07-22; substance-only Pass@1 0.97 vs 0.87, edge concentrated in 2 of 10 scenarios, the full-run figure vocabulary-inflated and context-only). EVL-03 reconciled to Complete (metered round 2026-07-27/28, 36 runs, $29.04; all 36 captures re-graded 2026-08-02 under the current grader with zero verdict changes, confirming the published numbers are grader-regime-invariant). Prior: 2026-07-22 -- EVL-03 formalized at Phase 21 plan time (D-14): an APPLY-based, 3-arm, multi-dimensional RED eval decomposed into EVL-03.1..EVL-03.7 (BUILD/RUN split) mapping the 5 Phase-21 ROADMAP success criteria, in the EVL-01/EVL-02 "build complete; empirical run gated" closure shape. Coverage 27 -> 28. Prior: 2026-07-21 after Phase 20 completion (25/27 Complete; EVL-01 + EVL-02 Pending build-then-halt per D-11; VIT-02 also Pending, carried).*
