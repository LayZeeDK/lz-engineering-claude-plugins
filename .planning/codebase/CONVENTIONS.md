---
last_mapped_commit: 5161ec9dd0662ea0ac6a852a2b3cb1ed242a4ed7
last_mapped_at: 2026-12-09
---
# Coding Conventions

**Analysis Date:** 2026-12-09

The repository has three authored surfaces, each with its own conventions:

1. **Shipped Markdown** -- `plugins/tddux/` (skills `tddux-red`, `tddux-tpp`, `tddux-refactor`, `tddux-coach`, their `references/` catalogs, `README.md`, `ATTRIBUTION.md`). This is the product.
2. **Eval harness** -- `tools/evals/*.ts` (TypeScript run by Node.js type stripping). Never ships.
3. **Workspace checks** -- `.claude/skills/tddux-red-workspace/` and `.claude/skills/tddux-refactor-workspace/`: gates that verify the shipped Markdown. Mixed TypeScript (`*.ts`) and grandfathered `.mjs` scripts. Never ships.

## Naming Patterns

**Files:**
- Kebab-case everywhere: `check-names.ts`, `run-set.ts`, `row-guards.mjs`, `three-laws-and-test-selection.md`.
- A test sits beside its subject with `.test.ts`: `tools/evals/guards.ts` and `tools/evals/guards.test.ts`.
- Older `.mjs` selftests use `*.selftest.mjs`: `.claude/skills/tddux-red-workspace/tools/row-guards.selftest.mjs`.
- Catalog leaves in `plugins/tddux/skills/tddux-refactor/references/*-catalog/` are the kebab-case slug of the leaf's `# H1` (`Extract Function` -> `extract-function.md`); each catalog directory has a navigation-only `README.md`.
- Skill directory name equals the `name:` frontmatter field and the `/tddux:<name>` command.

**Functions and variables (TypeScript):**
- lowerCamelCase for functions, `const` and `let`: `assertName`, `isRecord`, `requireRecord`, `jsonLines`, `readJson`, `namePattern`.
- No UPPER_SNAKE_CASE for `const`; the older `.mjs` files use it for tables (`NAMES`, `EXPECTED`) and are not the model for new code.
- Type guards are `isX` returning `value is X`; throwing narrowers are `requireX`; assertions are `assertX`.
- Name code for what it does; no catch-all `helpers`/`utils`/`common` files (`tools/evals/guards.ts`, `shipped-text.ts` name their purpose).

**Types:** PascalCase; `type` and `interface` only (no `enum`, no `const enum`); string-literal unions instead.

## Code Style

**Formatting (observed in `tools/evals/*.ts`):**
- No Prettier or ESLint config is committed; style is consistent by hand: 2-space indent, single quotes, semicolons, trailing commas, lines up to about 120 columns.
- A blank line before and after `if`, `for`, `while`, `try`, `switch` and `return` (except first or last in a block); always braces on control flow bodies.
- ASCII only in shipped Markdown and manifests (no em dashes, arrows or curly quotes); use `->`, `--`, `|--`. Enforced by `check-hygiene.mjs` in `.claude/skills/tddux-refactor-workspace/tools/`.

**TypeScript compiler as the linter (`tools/evals/tsconfig.json`):**
- `strict`, `erasableSyntaxOnly`, `verbatimModuleSyntax`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`.
- `module: nodenext`; import relative files with the `.ts` extension (`import { isMain } from './guards.ts'`).
- Scripts stay TypeScript in erasable syntax and run directly with `node file.ts`. New `.mjs`/`.cjs`/`.js` under a `*-workspace/` is refused by `.claude/skills/tddux-refactor-workspace/tools/check-no-new-js.ts` (grandfather list `grandfathered-js.txt`).
- No casts (`as`), no `any`, no `!`: narrow with guards from `tools/evals/guards.ts` (`isRecord`, `isStringArray`, `requireRecord`). Untrusted JSON is parsed at the boundary with `readJson`/`jsonLines`.

## Import Organization

1. Node builtins with the `node:` prefix (`node:fs`, `node:path`, `node:test`), sorted by module.
2. Blank line, then third-party packages (rare; the harness is near dependency-free).
3. Blank line, then relative `./x.ts` imports.

No path aliases. Node builtins only for production code; Stryker and `@muirjs/*` packages are dev dependencies.

## Error Handling

- Throw `Error` with a message that names the offending value: `` throw new Error(`${kind} name ${JSON.stringify(value)} must match ${String(pattern)}`) `` (`tools/evals/guards.ts`).
- Fail loud: a check script exits non-zero on the first violated rule; never loosen a gate to get green.
- Command-line entry points guard with `isMain(import.meta.main, 'file.ts')`, which throws on a Node.js without `import.meta.main` instead of silently exiting 0.
- Names that become folder names go through `assertName` so nothing can leave the run set.

## Logging

`console` only, in check scripts and CLIs; library modules do not log. Check scripts print one line per rule and a final verdict.

## Comments

- Default to no comment. Keep a header line saying what the file is and that it is repository-only (`// Narrowing and parsing of the untrusted JSON ... Repository-only; nothing here ships with the plugin.`).
- Comment only the reason the code cannot show, one or two lines, true as long as the code is. No history, review remarks or planning IDs in new code.
- No JSDoc/TSDoc; types carry the contract.

## Function Design

- Small, pure, single-purpose functions with explicit parameter and return types; exported functions are the unit tests' subject.
- Positional parameters for one or two arguments; an options object beyond that.
- Return values or throw; no `null` sentinel returns for failure.

## Module Design

- Named exports only; no default exports; no barrel files.
- One concept per module, one owner per fact; copies are guarded by a check that fails the build (for example `tools/evals/check-names.ts`, `check-skills.ts`, `check-citations.ts`, `check-provenance.ts`).

## Shipped Markdown Conventions

- Skill file: YAML frontmatter (`name`, `description` with trigger phrases first and "Do NOT use it for ..." exclusions), body under 500 lines, details in `references/` loaded on demand. See `plugins/tddux/skills/tddux-red/SKILL.md`.
- Bracketed tags in shipped Markdown are code spans, never bare and never inside link text.
- A `## Contents` block only for references over 300 lines.
- Original wording only for catalog leaves (Intent lines are paraphrased, never copied from the books); sources credited in `plugins/tddux/ATTRIBUTION.md`.
- Public-repo hygiene: the only email-shaped token allowed is the approved public contact `larsbrinknielsen@gmail.com`; check by allowlist-inversion (see `AGENTS.md`).
- Conventional Commits; no AI attribution; stage files by name.

---

*Convention analysis: 2026-12-09*
