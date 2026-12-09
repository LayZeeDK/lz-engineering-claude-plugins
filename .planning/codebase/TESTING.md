---
last_mapped_commit: 5161ec9dd0662ea0ac6a852a2b3cb1ed242a4ed7
last_mapped_at: 2026-12-09
---
# Testing Patterns

**Analysis Date:** 2026-12-09

The shipped plugin (`plugins/tddux/`) is Markdown and has no unit tests. Testing covers the repository-only tooling that checks and measures it: `tools/evals/` and the two workspaces `.claude/skills/tddux-red-workspace/` and `.claude/skills/tddux-refactor-workspace/`.

## Test Framework

**Runner:**
- Node.js built-in test runner (`node:test`), run directly on TypeScript with type stripping. Node `^22.18.0 || ^24.11.0 || ^26.13.0` (`engines` in each `package.json`).
- `typescript` 6.0.3 type-checks (`tsc -p tsconfig.json`, `noEmit`).
- Config: `tools/evals/package.json` (`scripts.check`), `tools/evals/tsconfig.json`, `.claude/skills/*-workspace/tsconfig.tools.json`.
- `vitest` 4.1.10 appears only in `tddux-red-workspace` devDependencies, as a fixture toolchain for sample compilation (`extract-samples.mjs`), not as the runner.

**Assertion Library:** `node:assert/strict`.

**Run Commands:**
```bash
npm ci --prefix tools/evals && npm --prefix tools/evals run check     # type-check, all *.test.ts, then the check-*.ts gates
npm --prefix .claude/skills/tddux-red-workspace run check             # workspace gate
npm --prefix .claude/skills/tddux-refactor-workspace run check
node --test tools/evals/guards.test.ts                                # one file (from the repo root)
```
`check` enumerates test files explicitly in the script (not a glob); a new `*.test.ts` must be added to that list. `tools/evals/stryker-base.test.ts` checks that each workspace's `stryker.base.ts` copy matches the shared one.

**Shared machine rule:** do not run whole suites or Stryker locally on the shared machine; CI runs them.

## Test File Organization

- Co-located: `<module>.ts` and `<module>.test.ts` in the same directory (`tools/evals/aggregate.ts` / `aggregate.test.ts`). Some tests cover a seam rather than a module (`shipped-contract.test.ts`, `identity.test.ts`, `dry-run.test.ts`).
- Older workspace scripts use assert-based self-tests: `tools/row-guards.selftest.mjs`, `tools/provenance-honesty.selftest.mjs`, `tools/package-links.selftest.mjs`; new ones are `.test.ts`.
- Fixtures: `.claude/skills/tddux-red-workspace/fixtures/*/module.spec.ts` (inputs the checks read, never run as tests), `evals/fixtures/`, golden master `.claude/skills/tddux-refactor-workspace/e2e-gilded-rose/golden-master/approvals.spec.ts.snap`.
- Test names are sentences stating behavior: `'assertName lets lowercase names through and stops anything that could leave the run set'`.

## Test Structure

```typescript
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { isRecord, readJson } from './guards.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-guards-'));

after(() => rmSync(root, { recursive: true, force: true }));

test('isRecord tells JSON objects apart', () => {
  assert.deepEqual(
    [{}, [], null, 'x', 1].map((value) => isRecord(value)),
    [true, false, false, false, false],
  );
});
```

**Patterns:**
- Flat `test(...)` calls; no `describe` nesting and no `beforeEach` hooks. Shared setup is a module-level constant; cleanup is one `after(...)`.
- Table checks map inputs through the function and `deepEqual` the whole result list.
- Temp dirs via `mkdtempSync(join(tmpdir(), 'tddux-evals-<area>-'))`, removed in `after`.
- Error assertions: `assert.throws(fn, /regex/)` or `assert.throws(fn, { message: '...' })` or a predicate on the thrown `Error`.

## Mocking

- No mocking framework and no module mocks. Dependencies are passed in as parameters or replaced by plain test doubles; `tools/evals/stubs.ts` (tested by `stubs.test.ts`) holds stub programs for the `claude` CLI so run-set code is exercised without spending money.
- Mock: the `claude` CLI, the clock, the network. Do not mock the file system; use a temp dir. Real-tree tests read the repository's own tracked files and history (CI sets `fetch-depth: 0` and `core.autocrlf false`).

## Fixtures and Factories

- In-memory text fixtures for guard checks; a checker is proven with three fixtures: a pristine input that passes, an evasion that fails, and an empty input that fails (a guard that passes on empty text cannot fail). See the contract header of `.claude/skills/tddux-red-workspace/tools/row-guards.selftest.mjs` and `tools/check-rgr-routing.evasions.mjs`.
- Eval cases: `evals/tddux/`, `evals/tddux-apply/`; suites `.claude/skills/*-workspace/e2e-*/suite.json` plus `targets.json`.

## Coverage

**Requirements:** no line-coverage gate. Mutation score is the gate: Stryker 10.1.1 with `thresholds: { high: 100, low: 100, break: 100 }`, runner `muir-siryn-node-test`, `coverageAnalysis: 'perTest'`, TypeScript checker on (`tools/evals/stryker.base.ts`, `stryker.config.ts` for production code, `stryker.test-code.config.ts` for test code; the workspaces have the same trio). Phases may close below 100; a milestone may not.

**Run:** CI only, via `.github/workflows/evals-mutation.yml` and `.github/workflows/workspace-mutation.yml` (matrix over workspace and `src`/`test-code` config, full runs, 60 minute timeout). Never run Stryker locally.

## Test Types

**Unit tests:** pure functions and parsers in `tools/evals/*.test.ts`, `cycle-logs.test.ts`, `tools/check-variants.test.ts`.

**Check scripts (gates, not tests):** `tools/evals/check-cases.ts`, `check-skills.ts`, `check-citations.ts`, `check-provenance.ts`, `check-names.ts` and the workspace `tools/check-*.mjs` (catalog, kerievsky, gof, smells, crossrefs, hygiene, backing) read the real shipped tree and exit non-zero on a violation. Each has a `.test.ts` or selftest proving it can fail.

**CI:** `.github/workflows/evals-check.yml` runs `check` on ubuntu and windows over Node.js 22, 24 and 26, and each workspace's `check` on Node.js 24; `names-check.yml` guards names. Actions are pinned by commit SHA.

**Skill evals:** `claude plugin eval` and slim `claude -p` run sets (`tools/evals/plugin-eval.ts`, `slim.ts`, `run-set.ts`) measure skill behavior; they spend money and run only with Lars's explicit approval, on both Opus 5.5 and Sonnet 5.5, from a packaged copy of `plugins/tddux`.

## Common Patterns

**Async testing:** `test('...', async () => { assert.equal(await fn(), expected); });`.

**Error testing:**
```typescript
assert.throws(() => requireRecord([], 'thing'), /thing is not a JSON object/);
```

**Authoring rules:** write the test first (red), see it fail for the right reason, then change code; add the new test file to the `check` script list; keep assertions on observable results, not internals; give each test one behavior.

---

*Testing analysis: 2026-12-09*
