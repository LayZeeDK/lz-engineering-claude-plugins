---
phase: 24-guards-before-the-port
plan: 03
subsystem: evals
tags: [drift-guard, copies, skill-list, identity, mutation-key]
status: complete
requires:
  - 24-02 (the `// shared e2e sweep: begin` / `end` region in both workspace check-evals.mjs files)
provides:
  - tools/evals/copies.test.ts, a drift guard for every (a) and (b) copy group of the D-03 table, in the `check` hand list
  - a skill-list guard in tools/evals/identity.test.ts that reads plugins/tddux/skills as the one list
  - Evals mutation push paths and cache key covering CHANGELOG.md and the 18 workspace copies
affects: [25, 26]
tech-stack:
  added: []
  patterns:
    - copy-group table `{ name, paths, shared, probe }` with a one-copy-edit fixture row per group
    - region() that throws on a missing marker, so a moved marker fails instead of passing
    - listing-place table checked against a folder read, with a rename fixture row per place
key-files:
  created:
    - tools/evals/copies.test.ts
  modified:
    - tools/evals/package.json
    - tools/evals/identity.test.ts
    - .github/workflows/evals-mutation.yml
decisions:
  - "Each copy group carries a `probe`, a string inside its shared part; the fixture inserts one character after it in the first real copy, so every fixture edits the shared part, not text a filter drops"
  - "packageFindings flags a tree whose engines.node equals no other tree's, and a devDependency with more than one version across the trees; a dependency in one tree has one version by construction, so no separate two-or-more-trees condition exists for mutation testing to fail to tell apart"
  - "The package.json fixtures are three synthetic manifests built in memory, not edits of the real files"
  - "The (b) group for tsconfig.tools.json vs tools/evals/tsconfig.json is titled `tsconfig near-copy`, because muirTestEach truncates a long interpolated name in the test title"
metrics:
  duration: 6m
  completed: 2026-12-09
actuals:
  tokens: 3600
  tasks: 3
  commits: 3
plan_head_before: a539c214210f44660b6f1400084690e553a12086
plan_head_after: e7f461fe
requirements-completed: [PORT-06, SRC-01]
coverage:
  - deliverable: copies.test.ts drift guards for the three true copies and six near-copy groups, plus the package.json rule
    human_judgment: false
    verification:
      - { kind: command, ref: "node --test tools/evals/copies.test.ts (25 pass, 0 fail)", status: pass }
      - { kind: command, ref: "scaffold-phrases.mjs one-copy-edit control (exit 1)", status: pass }
      - { kind: command, ref: "check-evals.mjs region one-copy-edit control (exit 1)", status: pass }
  - deliverable: skill-list guard in identity.test.ts
    human_judgment: false
    verification:
      - { kind: command, ref: "node --test tools/evals/identity.test.ts (32 pass, 0 fail)", status: pass }
      - { kind: command, ref: "README command-block rename control (exit 1)", status: pass }
  - deliverable: Evals mutation push paths and key widened
    human_judgment: true
    rationale: "The pathspec count (18) and a local git ls-files over the nine pathspecs (18 files) are measured; that CI starts a run with a fresh key on such a push, and that the test-code row scores 100, is read from CI by the orchestrator"
---

# Phase 24 Plan 03: Copy drift guards and the skill-list guard Summary

`tools/evals/copies.test.ts` now fails when any of the 18 files copied between the two workspaces and `tools/evals`
drifts in the part the copies share, and `identity.test.ts` checks every place that lists the plugin's skills against
the folders under `plugins/tddux/skills/` (PORT-06, SRC-01; D-03, D-04, D-05, D-08, D-09, D-10).

## What changed

- `tools/evals/copies.test.ts` (new): repo root from `import.meta.dirname`, `read()` with no try/catch (a missing or
  renamed copy throws). Nine copy groups:
  - (a) whole file: red and refactor `tools/lib/scaffold-phrases.mjs`, `tsconfig.json`, `tsconfig.tools.json`.
  - (b) shared part, each with a one-line why comment: the tsconfig near-copy (drops the `"include":` line),
    `section-body.mjs` (drops comment lines), `extract-samples.mjs` (region `const isDir` to `let extracted = 0;`),
    `check-evals.mjs` (region `// shared e2e sweep: begin` to `// shared e2e sweep: end`), `stryker.config.ts` (drops
    comments, `mutate:`, `incrementalFile:`), `stryker.test-code.config.ts` (also drops `import { base`).
  - A one-copy-edit fixture row per group, two `region()` rows (missing begin, missing end) that must throw an error
    naming both markers, a real `package.json` test (`engines.node` and shared devDependency versions across the three
    trees, read through `Reflect.get` and `typeof`), and four in-memory `package.json` fixture rows.
- `tools/evals/package.json`: `copies.test.ts` added to the `check` hand list right after `stryker-base.test.ts`.
- `tools/evals/identity.test.ts`: module-level `skills` from `readdirSync(join(repo, 'plugins', 'tddux', 'skills'))`,
  directories only, sorted. A listing-place table (README install bullets, command block, section headings, the whole
  README.md, plugins/tddux/README.md, marketplace.json, plugin.json) checked with `assert.deepEqual` against `skills`,
  a rename fixture row per place, a CHANGELOG.md subset test and its fixture. The hardcoded four-name loop now iterates
  `skills`.
- `.github/workflows/evals-mutation.yml`: push `paths` and the key step's `git ls-files -s --` list gained `CHANGELOG.md`
  and the nine `.claude/skills/*-workspace/...` pathspecs (18 files); the key comment names them. Nothing else changed.

## Task commits

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | copies.test.ts with the true-copy rows, registered in the check list | eea723b7 | tools/evals/copies.test.ts, tools/evals/package.json |
| 2 | Shared-part rows for every near-copy, and the mutation key for the copies | 95b5fd69 | tools/evals/copies.test.ts, .github/workflows/evals-mutation.yml |
| 3 | Skill-list guard against the skill folders in identity.test.ts | e7f461fe | tools/evals/identity.test.ts, .github/workflows/evals-mutation.yml |

## Controls (temporary, reverted, never committed)

| Control | Command | Exit | Failing assertion |
|---------|---------|------|-------------------|
| Appended `// control edit` to `.claude/skills/tddux-red-workspace/tools/lib/scaffold-phrases.mjs` | `node --test tools/evals/copies.test.ts` | 1 | `the copies of scaffold-phrases.mjs agree on their shared part`: `AssertionError [ERR_ASSERTION]: .claude/skills/tddux-refactor-workspace/tools/lib/scaffold-phrases.mjs drifted from .claude/skills/tddux-red-workspace/tools/lib/scaffold-phrases.mjs` |
| Changed `raw.match(EMAIL_RE) \|\| []` to `?? []` inside the marked region of `.claude/skills/tddux-refactor-workspace/check-evals.mjs` | `node --test tools/evals/copies.test.ts` | 1 | `the copies of check-evals.mjs agree on their shared part`: `AssertionError [ERR_ASSERTION]: .claude/skills/tddux-refactor-workspace/check-evals.mjs drifted from .claude/skills/tddux-red-workspace/check-evals.mjs` |
| README.md command-block line `/tddux:tddux-coach` changed to `/tddux:tddux-guide` | `node --test tools/evals/identity.test.ts` | 1 | 3 fail: `README command block names exactly the skill folders` (`README command block does not name exactly the skills under plugins/tddux/skills`), `README.md names exactly the skill folders` (`README.md does not name exactly the skills under plugins/tddux/skills`), and the command-block rename fixture (its `from` text was gone) |

Each file was restored with `git checkout -- <file>`; afterwards `git status --porcelain -- .claude/skills` printed
nothing and `git diff --exit-code -- README.md` exited 0.

## Verification

- `node --test tools/evals/copies.test.ts tools/evals/identity.test.ts tools/evals/stryker-base.test.ts`: 58 pass,
  0 fail.
- `node tools/evals/node_modules/typescript/bin/tsc -p tools/evals/tsconfig.json`: exit 0.
- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check`: exit 0. Same for the refactor workspace: exit 0.
- Acceptance greps: `stryker-base.test.ts copies.test.ts` count 1; no `*.test.ts` glob in package.json (exit 1); no
  `process.cwd` in copies.test.ts (exit 1); `shared e2e sweep: begin` count 2 and `incrementalFile:` count 2 in
  copies.test.ts; no `import ... from '../` (exit 1); workflow pathspec count 18; the hardcoded skill list is gone
  (exit 1); `'plugins', 'tddux', 'skills'` count 1; `CHANGELOG.md` count 4 in identity.test.ts and 2 in the workflow;
  Task 3's commit lists only identity.test.ts and evals-mutation.yml.
- `git ls-files` over the nine workspace pathspecs matches 18 files (measured locally).
- ASCII-only and the email allowlist hold over every changed file (no non-ASCII byte, no email-shaped token).
- Not run here, by instruction: Stryker and the full `tools/evals` `npm run check`. The Evals check and Evals mutation
  CI results (test-code row at 100, no survivor in copies.test.ts or identity.test.ts) are the orchestrator's to read
  after the push.

## Deviations from Plan

None - plan executed exactly as written. The plan's tracer gate (Task 1) re-ran its automated verify before Task 2:
6 pass, tsc exit 0.

## Known Stubs

None.

## Next

Phase complete on the executor side (24-01, 24-02, 24-03 have SUMMARYs); the orchestrator pushes and reads Evals check
and Evals mutation CI.

## Self-Check: PASSED

- FOUND: tools/evals/copies.test.ts
- FOUND: eea723b7, 95b5fd69, e7f461fe (ancestors of HEAD)
