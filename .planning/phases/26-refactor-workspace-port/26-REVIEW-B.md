---
phase: 26-refactor-workspace-port
part: B
reviewed: 2026-12-11T00:52:10Z
depth: standard
files_reviewed: 109
files_reviewed_list:
  - .claude/skills/tddux-red-workspace/check-evals.test.ts
  - .claude/skills/tddux-red-workspace/check-evals.ts
  - .claude/skills/tddux-red-workspace/e2e-red-gilded-rose/RUN-GATE.md
  - .claude/skills/tddux-red-workspace/e2e-red-gilded-rose/suite.json
  - .claude/skills/tddux-red-workspace/e2e-red-gilded-rose/targets.json
  - .claude/skills/tddux-red-workspace/e2e-red-radix-ng/suite.json
  - .claude/skills/tddux-red-workspace/e2e-red-radix-ng/targets.json
  - .claude/skills/tddux-red-workspace/e2e-red-srvx/suite.json
  - .claude/skills/tddux-red-workspace/e2e-red-srvx/targets.json
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/RUN-GATE.md
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json
  - .claude/skills/tddux-red-workspace/extract-samples.test.ts
  - .claude/skills/tddux-red-workspace/extract-samples.ts
  - .claude/skills/tddux-red-workspace/fixtures-routing/fixtures.json
  - .claude/skills/tddux-red-workspace/fixtures/transcripts/README.md
  - .claude/skills/tddux-red-workspace/grade-routing.ts
  - .claude/skills/tddux-red-workspace/package.json
  - .claude/skills/tddux-red-workspace/selfcheck-routing.test.ts
  - .claude/skills/tddux-red-workspace/selfcheck-routing.ts
  - .claude/skills/tddux-red-workspace/tools/check-red-references.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-red-references.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts
  - .claude/skills/tddux-red-workspace/tools/check-variants.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-variants.ts
  - .claude/skills/tddux-red-workspace/tools/evasions/attack-entries.test.ts
  - .claude/skills/tddux-red-workspace/tools/evasions/attack-entries.ts
  - .claude/skills/tddux-red-workspace/tools/evasions/run.test.ts
  - .claude/skills/tddux-red-workspace/tools/evasions/run.ts
  - .claude/skills/tddux-red-workspace/tools/evasions/shape.test.ts
  - .claude/skills/tddux-red-workspace/tools/evasions/surface-entries.test.ts
  - .claude/skills/tddux-red-workspace/tools/grading/artifact.test.ts
  - .claude/skills/tddux-red-workspace/tools/grading/artifact.ts
  - .claude/skills/tddux-red-workspace/tools/grading/extract.test.ts
  - .claude/skills/tddux-red-workspace/tools/grading/extract.ts
  - .claude/skills/tddux-red-workspace/tools/grading/grade.test.ts
  - .claude/skills/tddux-red-workspace/tools/grading/grade.ts
  - .claude/skills/tddux-red-workspace/tools/grading/judge-blinding.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/package-links.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/pipe-table.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/pipe-table.ts
  - .claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/branches.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/case-routing.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/destinations.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/regions.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/regions.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.ts
  - .claude/skills/tddux-red-workspace/tools/lib/row-guards.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/row-guards.ts
  - .claude/skills/tddux-red-workspace/tools/lib/section-body.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/files.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/files.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/per-file.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/provenance.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/provenance.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/roster.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/bindings.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/citations.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/citations.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/claims.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/descriptions.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/intro.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/intro.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.ts
  - .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
  - .claude/skills/tddux-red-workspace/treatment/build-treatment.test.ts
  - .claude/skills/tddux-red-workspace/treatment/build-treatment.ts
  - .claude/skills/tddux-red-workspace/tsconfig.json
  - .claude/skills/tddux-red-workspace/tsconfig.tools.json
  - .claude/skills/tddux-red-workspace/variants/build-variants.test.ts
  - .claude/skills/tddux-red-workspace/variants/build-variants.ts
  - .github/workflows/evals-mutation.yml
  - .github/workflows/workspace-mutation.yml
  - .gitignore
  - plugins/tddux/README.md
  - tools/evals/check-cases.ts
  - tools/evals/check-citations.ts
  - tools/evals/check-names.ts
  - tools/evals/check-provenance.ts
  - tools/evals/check-skills.ts
  - tools/evals/copies.test.ts
  - tools/evals/eval.ts
  - tools/evals/guard-controls.test.ts
  - tools/evals/guards.test.ts
  - tools/evals/guards.ts
  - tools/evals/identity.test.ts
  - tools/evals/is-main.test.ts
  - tools/evals/is-main.ts
  - tools/evals/package.json
  - tools/evals/port-cases.ts
findings:
  critical: 0
  warning: 1
  info: 6
  total: 7
  necessity: 0
status: issues_found
---

# Phase 26: Code Review Report (part B)

**Reviewed:** 2026-12-11T00:52:10Z
**Depth:** standard
**Files Reviewed:** 109
**Status:** issues_found

## Summary

Scope: the tddux-red-workspace tools changed by the mutation-to-100 plans (routing parser, routing gate, evasion
suite, grading extractor, red-references, builders, row guards), the shared `check-evals.ts` / `extract-samples.ts`
copies, the `tools/evals` `isMain` move and its callers, the two mutation workflows, `.gitignore` and the plugin
README. Change range `8ec24bc2..HEAD`, reviewed as the files now stand.

The behaviour-preserving claims hold. I checked them by measurement, not by reading alone:

- **Routing parser and grading extractor.** Old (`8ec24bc2`) and new `destinationsIn` and `extractDestination` were
  run side by side on 200,000 generated inputs. The inputs mix the three slugs and near-miss slugs (`tddux-redux`,
  `pre-tddux-red`), every negation, contrast, hedge and forward-boundary word, all clause and sentence marks, CRLF,
  tabs, double spaces and U+2028. The same comparison covered every shipped `.md` file under `plugins/tddux`, whole
  and sentence by sentence, together with `foldedDescription`, `introBody`, `sentenceChunks`, `letteredChunks`,
  `step1LeadIn` and `step1Preamble`. Mismatches: 0.
- **`pipe-table.ts`.** Old and new `scanTables`, `findLinkTargets`, `findUnsupportedLinkForms` and `parseRows` were
  run on 100,000 generated documents. The documents mix backtick and tilde fences of several lengths and indents,
  info strings with backticks, escaped pipes, ragged rows, every link form and CRLF. The shipped tree was run too.
  Mismatches: 0.
- **Gate rows changed by hand.** Each one gives the same verdict as before: contradiction sweep filter removal,
  `intro !== null` removal, `anchorRow` / `doingStepActs` null handling, `kanbanEssayNamedInRow` re-read,
  provenance topics read over the whole file, `files.ts` idiom regex, `hopsOrderedOk` over the unique hop list,
  `deleteSection` post-assert removal, `runIndexes` bound removal and the builder destination guard. I traced each
  by hand against its inputs. `path.basename(dest) !== outName` rejects `.`, `..`, `""`, `a/b`, `a\b`, a trailing
  slash and an absolute name, just as the old two-segment check did. No gate now passes what it used to fail.
- **Stryker disable comments.** All 23 in the scoped sources were checked against the code they cover, and so was
  the one in `cycle-logs.ts`, which sits outside the scope. Each reason is true:
  - The defaults that are never read sit behind capture groups that every match fills.
  - The `backingHeader` header row matches no guard predicate.
  - The ceiling entries' `claim` strings are printed only on the caught-and-evaded path. All seven entries are
    `verdict: "ceiling"`.
  - `stdio: []` pipes all three streams, and execFileSync stops inheriting stderr because the option is set.
  - `tablesSeen` is only compared with 0.
  - The `artifact.ts` remove-then-write gives the same end state.
  - The temp-prefix and `CLAUDE_BIN` name mutants are equivalent under the tests' `TMPDIR` override.
- **`npm.cmd --prefix .claude/skills/tddux-red-workspace run check`** ran once: exit 0. That covers tsc, every
  node:test file, the red-references, routing, evasion, variants and selfcheck entries, extract-samples and
  check-evals.
- **CI workflows.**
  - The red src shard list (`rest, shared, builders, references, routing, gate, evasions, grading`) matches
    `workspace-layout.test.ts`, and that test passed in the check run.
  - Break 100 is kept (`stryker.base.ts` thresholds, with no CLI override).
  - Every action is pinned to a SHA, permissions are `contents: read`, `persist-credentials: false`, and no secret
    is referenced.
  - The matrix values are static and reach the shell only through `env`.
  - The sandbox `tempDirName` (`../../../.stryker-tmp/tddux-red-workspace`) keeps the sandbox three folders below
    the repository root, so the `../../../../tools/evals/is-main.ts` and
    `../../../.claude/skills/tddux-refactor-workspace/e2e-nx/arms.ts` imports resolve to the real tree.
    `/.stryker-tmp/` is ignored by git.
- **TypeScript style.** The scoped TypeScript has no casts other than `as const`, no `any`, no non-null `!`, no
  `enum` and no UPPER_SNAKE_CASE constants, and every control body has braces.

The one Warning is documentation drift in live suite data: notes still name retired grading scripts and a removed
guard, in exactly the notes the phase edited to remove other stale names. The Info items are a quadratic-time edge
the loop-to-regex rewrite brought in, a fence-parser inconsistency, two misleading test names or assertions, a
formatting slip, and one CI trigger gap.

## Warnings

### WR-01: Live suite and target notes still name retired scripts (`grade-red.mjs`, `arm-anchor.mjs`) and a guard that no longer exists

**Files:**

- `.claude/skills/tddux-red-workspace/e2e-red-gilded-rose/suite.json:6`
- `.claude/skills/tddux-red-workspace/e2e-red-gilded-rose/targets.json:19`
- `.claude/skills/tddux-red-workspace/e2e-red-radix-ng/targets.json:17`, `:80`
- `.claude/skills/tddux-red-workspace/e2e-red-srvx/targets.json:17`, `:63`, `:102`, `:164`, `:195`, `:204`
- `.claude/skills/tddux-red-workspace/fixtures-routing/fixtures.json:3`
- `.claude/skills/tddux-red-workspace/e2e-red-gilded-rose/RUN-GATE.md:936-953`

**Issue:** No script by any of these names exists in the repository, and no `.ts` code reads `runner_select`,
`requireExplicitApplyBase`, `prompt_forbidden_tokens` or `test_dir`. I searched every `.ts` file for each of these
names and found no hit. Even so, the live notes say:

- `runner_select_note` calls the field a "MACHINE-READABLE selector, read by grade-red.mjs selectRunner()".
- The gilded-rose `requireExplicitApplyBase_note` says "arm-anchor.mjs commits the approvals snapshot ... gradeRun()
  therefore refuses to grade this suite when E2E_APPLY_BASE is unset". No `gradeRun` with that guard exists.
  `run-loop.ts:44-45` refuses at capture time, and nothing refuses at grade time.
- `fixtures-routing/fixtures.json`'s `sibling_note` says fixtures/ "belongs to grade-red.mjs".

This phase edited these same JSON notes under D-16 and SRC-03 (no stale script names). It removed every
`selfcheck-red crux 2` claim, renamed `run-e2e.mjs` to `run-e2e.ts`, and left these mentions in place. A reader
gets two wrong ideas from them:

- that a consumer validates `runner_select`;
- that grading is guarded against a missing `E2E_APPLY_BASE`.

`RUN-GATE.md` adds a mixed command block, though the file opens with "Superseded ... kept as the record". Step b now
runs the live `run-e2e.ts`, while step a3 calls `arm-anchor.mjs` and step c calls `grade-red.mjs`. So the block is
neither the historical record (it ran `run-e2e.mjs`) nor a runnable procedure.

**Fix:** Rewrite each note in the past tense, or name no consumer. Two examples:

```json
"runner_select_note": "Path prefix -> runner name, longest prefix first, falling back to runner_default. The retired apply grader read it; no current script does.",
"requireExplicitApplyBase_note": "This suite's real base is chosen at the gate (the approvals snapshot committed in the throwaway checkout). run-e2e.ts refuses an apply run without applyBase or E2E_APPLY_BASE (run-loop.ts); nothing guards grading."
```

In `RUN-GATE.md`, either revert step b to the `run-e2e.mjs` command that made the recorded results, or mark steps a3
and c as retired commands, so the block reads as one or the other.

## Info

### IN-01: The rewritten clause and sentence readers take quadratic time on long unpunctuated text

**Files:** `.claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts:18-27,33,39-40`, `.claude/skills/tddux-red-workspace/tools/grading/extract.ts:32-41,52,61-62`

**Issue:** `past(text, /[\s\S]*[.!?\n]/)` and its clause and contrast siblings run with no anchor. When the prefix
has no mark, every start position is tried and each attempt backtracks the greedy `[\s\S]*` over the rest of the
text. The index loops this rewrite replaced were linear.

Measured with an answer of filler words, `tddux-red` in the middle, `tddux-tpp` at the end and no punctuation:

| Characters | `extractDestination` | `destinationsIn` |
|---|---|---|
| 2,000 | 83 ms | 86 ms |
| 8,000 | 1.3 s | 1.3 s |
| 32,000 | 20.2 s | 18.7 s |

Answers with ordinary punctuation are not affected, because the match succeeds at position 0. So this is an edge
case, not a correctness defect, and performance is outside v1 scope.

**Fix:** Anchor each `throughLast*` pattern at the start of the text with `^` (no `m` flag):

```ts
const throughLastSentenceMark = /^[\s\S]*[.!?\n]/;
```

Measured on a 32,000-character string with no mark: 1,967 ms unanchored, 0.2 ms anchored, with the same match on
marked text. This keeps the "starts at index 0" premise that `past` documents. Do not use the sticky flag `y`
instead: a sticky regex updates `lastIndex` after each match even without `g`, so the next call would start
part-way into its text.

### IN-02: extract-samples' fence reader still differs from pipe-table's on two CommonMark rules

**File:** `.claude/skills/tddux-red-workspace/extract-samples.ts:65-70,167`

**Issue:** `fenceLine` opens a fence on any backtick run, even when the info string holds a backtick. CommonMark and
`pipe-table.ts:142` do not treat such a line as a fence. Separately, the `declared` file-name regex only recognizes
`// name.ts`, so a `tsx`, `mts` or `cts` fence that names its file (`// view.tsx -- ...`) is written as
`<leaf>-<n>.tsx`, not `<leaf>/view.tsx`. Its sibling test fence's `./view` import then cannot resolve. The second
rule is new this phase, because the `tsx`, `mts` and `cts` languages are.

**Fix:** Apply the same backtick-in-info rule as `pipe-table.ts`, and widen the declared-name regex to
`/^\/\/ ([a-z0-9][a-z0-9.-]*)\.(?:ts|tsx|mts|cts)\b/`. Alternatively, record that only `.ts` names are honoured.

### IN-03: Test title says "reads null text as empty", but the test asserts null

**File:** `.claude/skills/tddux-red-workspace/tools/lib/routing/regions.test.ts:168-170`

**Issue:** `step1LeadIn(null, ...)` is asserted to return `null`, which is what the function now documents ("null
when the heading or item 1 is absent"). The title still describes the old `text ?? ""` fallback that this phase
removed.

**Fix:** Retitle it to `step1LeadIn returns null for null text`.

### IN-04: The selfcheck CLI test passes on either verdict

**File:** `.claude/skills/tddux-red-workspace/selfcheck-routing.test.ts:469-476`

**Issue:** The test accepts exit 0 with an empty stderr, or exit 1 with a `FAIL` line. On CI the generated `out/`
trees are never built, so the test always takes the FAIL path at the plugin-tree existence check. All it shows is
that the exit code matches the printed verdict. A regression that makes the CLI fail wrongly still passes it. The
in-process `main` test at `:415-451` covers the green path, so coverage has no gap, but the test reads as a
stronger check than it is.

**Fix:** Pin the CLI leg to one verdict by pointing it at a state it controls. For example, assert the
missing-tree FAIL line exactly, with the expected `variantDest` path. Alternatively, retitle it to say that it
checks only that the exit code follows the verdict.

### IN-05: Missing space after the comma in a `row(...)` call

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/intro.ts:67`

**Issue:** `row(ordered && claimed.length > 0,"[cls-03] intro two-hop rule -- ..."` has no space after the comma.
This phase introduced it while dropping `intro !== null &&`, and a Prettier run would rewrite it.

**Fix:** `row(ordered && claimed.length > 0, "[cls-03] intro two-hop rule -- ...", detail)`.

### IN-06: The workspace mutation trigger lists `tools/evals/is-main.ts`, but not the `package.json` beside it

**File:** `.github/workflows/workspace-mutation.yml:11-12`

**Issue:** The workspace sources now import `tools/evals/is-main.ts`. Node.js loads that file as an ES module
because of `"type": "module"` in `tools/evals/package.json`. The workspace tests depend on that field: each test
that copies `is-main.ts` into a scratch repository also writes `{"type":"module"}` beside it (for example,
`variants/build-variants.test.ts:61`). A push that changes only `tools/evals/package.json` does not start the
workspace mutation run. This is a small gap, because that file rarely changes in a way that matters here.

**Fix:** Add `'tools/evals/package.json'` to the `push.paths` list, next to `'tools/evals/is-main.ts'`.

---

_Reviewed: 2026-12-11T00:52:10Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
