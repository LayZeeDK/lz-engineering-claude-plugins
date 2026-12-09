---
phase: 25-red-workspace-port-and-routing-gate
reviewed: 2026-12-09T23:22:48Z
depth: standard
files_reviewed: 92
files_reviewed_list:
  - .claude/skills/tddux-red-workspace/check-evals.test.ts
  - .claude/skills/tddux-red-workspace/check-evals.ts
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/RUN-GATE.md
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/prompts/c10-tests-for-working-code.md
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json
  - .claude/skills/tddux-red-workspace/e2e-rgr-routing/targets.json
  - .claude/skills/tddux-red-workspace/extract-samples.test.ts
  - .claude/skills/tddux-red-workspace/extract-samples.ts
  - .claude/skills/tddux-red-workspace/fixtures-routing/fixtures.json
  - .claude/skills/tddux-red-workspace/grade-routing.test.ts
  - .claude/skills/tddux-red-workspace/grade-routing.ts
  - .claude/skills/tddux-red-workspace/package.json
  - .claude/skills/tddux-red-workspace/provenance/principle-backing-sources.md
  - .claude/skills/tddux-red-workspace/selfcheck-routing.test.ts
  - .claude/skills/tddux-red-workspace/selfcheck-routing.ts
  - .claude/skills/tddux-red-workspace/stryker.config.ts
  - .claude/skills/tddux-red-workspace/tools/check-red-references.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-red-references.ts
  - .claude/skills/tddux-red-workspace/tools/check-variants.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-variants.ts
  - .claude/skills/tddux-red-workspace/tools/grading/artifact.test.ts
  - .claude/skills/tddux-red-workspace/tools/grading/artifact.ts
  - .claude/skills/tddux-red-workspace/tools/grading/extract.test.ts
  - .claude/skills/tddux-red-workspace/tools/grading/extract.ts
  - .claude/skills/tddux-red-workspace/tools/grading/grade.test.ts
  - .claude/skills/tddux-red-workspace/tools/grading/grade.ts
  - .claude/skills/tddux-red-workspace/tools/grading/judge-blinding.test.ts
  - .claude/skills/tddux-red-workspace/tools/grading/judge-blinding.ts
  - .claude/skills/tddux-red-workspace/tools/lib/is-main.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/is-main.ts
  - .claude/skills/tddux-red-workspace/tools/lib/package-links.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/package-links.ts
  - .claude/skills/tddux-red-workspace/tools/lib/pipe-table.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/pipe-table.ts
  - .claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/provenance-honesty.ts
  - .claude/skills/tddux-red-workspace/tools/lib/report.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/report.ts
  - .claude/skills/tddux-red-workspace/tools/lib/row-guards.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/row-guards.ts
  - .claude/skills/tddux-red-workspace/tools/lib/scaffold-phrases.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/scaffold-phrases.ts
  - .claude/skills/tddux-red-workspace/tools/lib/section-body.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/section-body.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/cross-skill.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/cross-skill.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/files.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/files.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/per-file.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/per-file.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/provenance.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/provenance.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/roster.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/roster.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.test.ts
  - .claude/skills/tddux-red-workspace/tools/red-references/shipped-tree.ts
  - .claude/skills/tddux-red-workspace/tools/rgr-cases.json
  - .claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts
  - .claude/skills/tddux-red-workspace/treatment/build-treatment.test.ts
  - .claude/skills/tddux-red-workspace/treatment/build-treatment.ts
  - .claude/skills/tddux-red-workspace/tsconfig.tools.json
  - .claude/skills/tddux-red-workspace/variants/build-variants.test.ts
  - .claude/skills/tddux-red-workspace/variants/build-variants.ts
  - .claude/skills/tddux-refactor-workspace/check-evals.test.ts
  - .claude/skills/tddux-refactor-workspace/check-evals.ts
  - .claude/skills/tddux-refactor-workspace/e2e-nx/run-e2e.mjs
  - .claude/skills/tddux-refactor-workspace/extract-samples.test.ts
  - .claude/skills/tddux-refactor-workspace/extract-samples.ts
  - .claude/skills/tddux-refactor-workspace/package.json
  - .claude/skills/tddux-refactor-workspace/stryker.config.ts
  - .claude/skills/tddux-refactor-workspace/tools/check-backing.mjs
  - .claude/skills/tddux-refactor-workspace/tools/check-catalog.mjs
  - .claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.mjs
  - .claude/skills/tddux-refactor-workspace/tools/check-functional.mjs
  - .claude/skills/tddux-refactor-workspace/tools/check-gof.mjs
  - .claude/skills/tddux-refactor-workspace/tools/check-hygiene.mjs
  - .claude/skills/tddux-refactor-workspace/tools/check-kerievsky.mjs
  - .claude/skills/tddux-refactor-workspace/tools/grandfathered-js.txt
  - .claude/skills/tddux-refactor-workspace/tools/lib/scaffold-phrases.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/lib/scaffold-phrases.ts
  - .claude/skills/tddux-refactor-workspace/tools/lib/section-body.test.ts
  - .claude/skills/tddux-refactor-workspace/tools/lib/section-body.ts
  - .claude/skills/tddux-refactor-workspace/tsconfig.tools.json
  - .github/workflows/evals-mutation.yml
  - .github/workflows/workspace-mutation.yml
  - evals/tddux/routing/routing-c10/graders/owner-fired.md
  - evals/tddux/routing/routing-c10/graders/quiet-tddux-refactor.md
  - evals/tddux/routing/routing-c10/graders/quiet-tddux-tpp.md
  - evals/tddux/routing/routing-c10/prompt.md
  - tools/evals/copies.test.ts
  - tools/evals/guard-controls.test.ts
  - tools/evals/port-cases.test.ts
findings:
  critical: 0
  warning: 2
  info: 7
  total: 9
  necessity: 0
status: issues_found
---

# Phase 25: Code Review Report (reviewer B: ported checkers, graders, builders, CI)

**Reviewed:** 2026-12-09T23:22:48Z
**Depth:** standard
**Files Reviewed:** 92
**Status:** issues_found

## Summary

Scope: every file `git diff 12256982..HEAD` touches outside `.planning/`, `tools/lib/routing/`, `tools/routing-gate/`
and `tools/check-rgr-routing*` (those belong to the other reviewer). Deleted `.mjs` files were reviewed through their
ported `.ts` successors.

Method: for each port, the old `.mjs` was exported from `12256982` and diffed against the new `.ts` with comments
and indentation stripped, so every code change in the port was read, not only what the byte-compared captures
show. Checked in particular: a check that now passes on input it used to fail, a changed exit code, a guard reading
a moved path, Stryker `mutate` scope against the CI shards, and tests that cannot fail.

Measured:

- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0 (gate, evasion suite, selfcheck,
  extract-samples, check-evals all GREEN; 10 routing cases).
- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check`: exit 0.
- `node --test tools/evals/copies.test.ts tools/evals/guard-controls.test.ts`: 54 pass, 0 fail.
- Working tree unchanged by these runs (git status before and after).
- The test list in `package.json` `check` equals the tracked `*.test.ts` set of the red workspace (48 = 48), so
  `stryker.base.ts` `testFiles` misses no test.
- The red src CI shards (`rest`, `references`, `routing`, `gate`, `evasions`, `grading`) cover every non-test,
  non-Stryker `.ts` source of the red workspace exactly once against today's tree.
- Cast scan over the scoped TypeScript: no `as` other than `as const`, no non-null `!`, no `any`, no `@ts-`
  directive. JSON input (`rgr-cases.json`, `meta.json`, eval files, `suite.json`, `plugin.json`, the run-e2e
  exports) is checked at run time before use.

Port fidelity, by file: `files.ts` is the old `FILES` table byte for byte apart from `dir: SKILL_ROOT` becoming
`atSkillRoot: true`. `per-file`, `cross-skill`, `provenance`, `shipped-tree` and `roster` keep the old emission
order, labels, fail-closed legs and the 120-row roster. `package-links`, `pipe-table`, `row-guards` and
`provenance-honesty` differ from the `.mjs` only in types, names and equivalent rewrites. `extract.ts` keeps the
label rule (one name, ordered pair of two, null for three, NONE for zero). `grade.ts` now validates every corpus case
at load instead of only the case a run uses, which is stricter, never looser. `selfcheck-routing.ts` keeps exit 1 for
a check failure and 2 for other errors. The builders drop only unreachable branches (`artifactSrc: null` on every
variant, a `body[0]` heading check that the slice makes always true, the never-used `position: 'after'`). The
behaviour changes found are tightenings: `check-evals` in both workspaces now requires a boolean `should_trigger` on
`d07-chunks/negatives.json` (red) and the spec negatives (refactor) entries, and `grade-routing --selfcheck` now exits
2 with the usage line, as the RUN-GATE.md edit records.

No BLOCKER-class defect was found. The two warnings are guards that do not reach what the phase relies on them for.

## Warnings

### WR-01: Nothing ties the Workspace mutation CI shards to the source tree, so a new tools/ subfolder can go unmutated in CI while every local guard stays green

**File:** `.github/workflows/workspace-mutation.yml:31-59`, `.claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts:85-108`
**Issue:** The CI matrix lists the red `src` shards by hand. The `rest` row uses single-level patterns
(`tools/*.ts`, `tools/lib/*.ts`), so a file in any new subfolder (for example `tools/foo/bar.ts`) reaches CI
mutation only if someone adds a new include row. The only automated guard, `mutateScopeFindings` in
`workspace-layout.test.ts`, reads the `mutate:` line of `stryker.config.ts` and never opens the workflow. So the
sequence "add `tools/foo/bar.ts` and its test, add `'tools/foo/*.ts'` to `stryker.config.ts`" passes the layout test,
the workspace check and the Evals check, and CI then never mutates `bar.ts`. The `Fail a run without mutants` step
does not catch it, because the other rows still have mutants. The workflow comment ("subfolders of tools/ get their
own row as they appear") is the only defence. A file listed in two rows (a double count) is equally unguarded.
`rg workspace-mutation -g '*.ts'` finds no test that reads the workflow.
**Fix:** Extend `workspace-layout.test.ts` with a check that reads `.github/workflows/workspace-mutation.yml`, takes
every `workspace: tddux-red-workspace, config: src` row's `mutate` list, expands its globs (positive and `!`
patterns) against the walked sources, and asserts every source is matched by exactly one row:

```ts
// sketch: one finding per source matched by zero or more than one red src shard
export function shardFindings(files: readonly SourceFile[], shards: readonly (readonly string[])[]): string[] {
  return files
    .filter(({ path }) => isSource(path))
    .flatMap(({ path }) => {
      const hits = shards.filter((patterns) => matchesShard(path, patterns)).length;

      return hits === 1 ? [] : [`${path}: matched by ${String(hits)} red src shard(s), expected exactly 1`];
    });
}
```

`matchesShard` can use `path.matchesGlob` (Node.js 22+) with the `!` patterns applied after the positive ones, the
way Stryker applies them. Add a fixture test where a `tools/foo/bar.ts` source with no row is a finding.

### WR-02: Planning ids survive in the comments of four ported files, and the layout guard does not scan them

**File:** `.claude/skills/tddux-red-workspace/check-evals.ts:2,6,11,21,31,122,177,216`,
`.claude/skills/tddux-red-workspace/extract-samples.ts:3,22,95`,
`.claude/skills/tddux-refactor-workspace/check-evals.ts:7,15,125`,
`.claude/skills/tddux-refactor-workspace/extract-samples.ts:2,97`
**Issue:** The brief and the comments rule ask for no planning ids in comments; these ported files still carry
`EVL-01`, `D-02/D-03.1`, `D-03.2`, `D-11`, `20-02`, `22-05`, `Phase 16`, `VIT-02`, `WR-01`, `D-12`, `D-10`,
`FWL-04 / KRV-01`. `workspace-layout.test.ts` scans comments only of the `splitCheckers` list (line 8), so these files
are outside its reach and nothing stops the ids from staying or new ones from arriving. D-05 scoped the cleanup to
the four split checkers, so this is a gap against the brief rather than against D-05. Two of the hits
(`extract-samples.ts` `WR-01` in both workspaces) sit inside the region `copies.test.ts` compares, so both copies must
change together.
**Fix:** Rewrite each comment to say what the code cannot (drop the id, keep the reason), change both copies of the
shared regions the same way, and either widen the planning-id scan in `workspace-layout.test.ts` to every workspace
source (the `isSource` set) or add these files to a second list that only gets the comment scan, not the 500-line
bar. Printed strings such as the `FWL-04` SUMMARY label are output and stay as they are.

## Info

### IN-01: build-variants main re-derives the built tree paths instead of using the ones it just built

**File:** `.claude/skills/tddux-red-workspace/variants/build-variants.ts:516-517,536-537`
**Issue:** The old `main` kept the destination each `buildVariant` call returned (`dests.get('variant-b')`). The port
recomputes `variantDest('tddux-variant-b')` and `variantDest('tddux-variant-c')`. If a variant's `outName` changed,
the pairwise-distinct, staging-heading and frontmatter checks would read a stale tree left at the old path. Today
`build-variants.test.ts` pins the `outName` values and `selfcheck-routing.ts` check 1 compares builder and driver
paths, so the drift would be caught elsewhere.
**Fix:** Have `main` collect `variants.map((v) => [v.id, variantDest(v.outName)])` and read the two trees from that
list.

### IN-02: applyTransform's switch has no exhaustive default

**File:** `.claude/skills/tddux-red-workspace/variants/build-variants.ts:408-421`
**Issue:** The old builder failed loudly on an unknown `op`. The port's `switch` over the `Transform` union has no
`default`, so a fifth union member added without a `case` compiles and silently applies nothing; only the delta
check would notice, and only when that file is not also changed by another transform.
**Fix:** Add `default: { const unhandled: never = transform; fail(\`unknown operation ${JSON.stringify(unhandled)}\`); }`
so the compiler rejects a missing case.

### IN-03: Stale script names in edited docs and comments

**File:** `.claude/skills/tddux-red-workspace/e2e-rgr-routing/suite.json:3`,
`.claude/skills/tddux-red-workspace/e2e-rgr-routing/RUN-GATE.md:454-456`,
`.claude/skills/tddux-red-workspace/tools/grading/grade.ts:135`,
`.claude/skills/tddux-red-workspace/tools/grading/artifact.ts:4`
**Issue:** `suite.json` `name_note` was edited this phase (selfcheck-routing renamed to `.ts`) but still says
`check-evals.mjs clause 8`. The RUN-GATE.md battery block edited this phase still lists `grade-red.mjs --selfcheck`,
`tabulate-mechanical-red.mjs --selfcheck` and `merge-judge.mjs --selfcheck`; `git ls-files` finds none of those
three files anywhere in the repository, so three of the documented commands fail. `grade.ts` and `artifact.ts` name
`merge-judge.mjs` as the artifact's consumer. The last three are older than this phase.
**Fix:** Change `check-evals.mjs` to `check-evals.ts` in `name_note`; drop the three missing commands from the
battery (or record where they went) and reword the two comments so they do not name a file that does not exist.

### IN-04: selfcheck-routing's header promises exit 2 for IO errors, but an unreadable or invalid suite.json exits 1

**File:** `.claude/skills/tddux-red-workspace/selfcheck-routing.ts:27,200-216`
**Issue:** `readJson` reports read and parse errors through `fail`, which throws `CheckFailure` and maps to exit 1,
while the header says "2 on an IO or usage error". The old `.mjs` did the same, so this is not a port regression.
**Fix:** Throw a plain `Error` from `readJson` (exit 2), or change the header to say what happens.

### IN-05: Missing space in port-cases.test.ts

**File:** `tools/evals/port-cases.test.ts:249`
**Issue:** `Array.from({ length: 10 },(_, i) => ...)` is missing the space after the comma; Prettier would rewrite it.
**Fix:** `Array.from({ length: 10 }, (_, i) => ...)`.

### IN-06: Two ported entry scripts are over the 500-line bar the split checkers keep

**File:** `.claude/skills/tddux-red-workspace/selfcheck-routing.ts` (620 lines),
`.claude/skills/tddux-red-workspace/variants/build-variants.ts` (590 lines)
**Issue:** Neither is in `splitCheckers`, so the layout guard does not apply the limit; D-05 only required the four
routing checkers to split, so this is not a phase defect. `selfcheck-routing.ts` holds six independent checks that
split cleanly by check.
**Fix:** Leave for the Phase 26 port pass, or split `selfcheck-routing.ts` per check and list it in `splitCheckers`.

### IN-07: The planning-id pattern in workspace-layout.test.ts misses short and lowercase ids

**File:** `.claude/skills/tddux-red-workspace/tools/workspace-layout.test.ts:24`
**Issue:** `\b[A-Z]{1,6}-\d{2}[a-z]?\b` needs two digits, and `\bPhase \d` needs a capital P, so `D-5`, `G17`,
`M14b`, `SC1`, `CR-1` and `phase 25` pass the scan. A search of the current split-checker comments for those shapes
found none, so the guard is green for the right reason today.
**Fix:** Widen to `\b[A-Z]{1,6}-?\d{1,2}[a-z]?\b` with an allowlist for the known non-ids (`UTF-8`, `SHA-256`,
`ES-2024`), and make `Phase` case-insensitive; add the short forms to the existing fixture test.

---

_Reviewed: 2026-12-09T23:22:48Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
