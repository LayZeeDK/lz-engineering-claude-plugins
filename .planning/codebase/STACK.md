---
last_mapped_commit: 5161ec9dd0662ea0ac6a852a2b3cb1ed242a4ed7
last_mapped_at: 2026-12-09
---
# Technology Stack

**Analysis Date:** 2026-12-09

## Languages

**Primary:**
- Markdown (skills, references, docs) - the shipped product: `plugins/tddux/skills/*/SKILL.md`, `plugins/tddux/skills/*/references/`, `plugins/tddux/references/red-green-refactor.md`
- TypeScript (erasable syntax, run by Node.js type stripping) - eval harness and guards in `tools/evals/*.ts`

**Secondary:**
- JSON - manifests `.claude-plugin/marketplace.json`, `plugins/tddux/.claude-plugin/plugin.json`
- YAML - GitHub workflows in `.github/workflows/`; SKILL.md frontmatter
- JavaScript (`.mjs`) - per-skill workspace checkers in `.claude/skills/tddux-*-workspace/tools/`

## Runtime

**Environment:**
- Node.js `^22.18.0 || ^24.11.0 || ^26.13.0` (`tools/evals/package.json` `engines`); CI matrix runs 22, 24, 26
- Claude Code (host runtime for the plugin; `claude plugin validate`, `claude plugin eval`, slim `claude -p`)

**Package Manager:**
- npm
- Lockfile: present (`tools/evals/package-lock.json`); no root `package.json`

## Frameworks

**Core:**
- Claude Code plugin format - marketplace `tddux` with plugin `tddux@0.1.0` (`plugins/tddux`), four skills: `tddux-red`, `tddux-tpp`, `tddux-refactor`, `tddux-coach`

**Testing:**
- `node:test` (built-in runner) - `tools/evals/*.test.ts`
- StrykerJS 10.1.1 (`@stryker-mutator/core`, `api`, `typescript-checker`) - mutation testing, configs `tools/evals/stryker.config.ts`, `stryker.base.ts`, `stryker.test-code.config.ts`
- `@muirjs/*` 0.0.2 (`madrox-node-test`, `proteus-js`, `proteus-node`, `proteus-node-test`, `siryn-node-test`) - Stryker node:test runner and mutators

**Build/Dev:**
- TypeScript 6.0.3 (`tsc -p tools/evals/tsconfig.json`, type-check only)
- `@types/node` 22.20.5

## Key Dependencies

**Critical:**
- `typescript` 6.0.3 - type gate in `npm run check`
- `@stryker-mutator/core` 10.1.1 - mutation gate (heavy, run in CI workflows)

**Infrastructure:**
- GitHub Actions pinned by SHA: `actions/checkout` v7.0.1, `actions/setup-node` v7.1.0, `actions/cache` v6.1.0, `actions/upload-artifact` v7.0.2

## Configuration

**Environment:**
- No runtime env config for the plugin; `.env` files not used
- Local Node version managed with fnm; shell is Git Bash/PowerShell on Windows 11 arm64

**Build:**
- `tools/evals/tsconfig.json`
- `tools/evals/package.json` `check` script: tsc, then `node --test` over the test list, then `check-cases.ts`, `check-skills.ts`, `check-citations.ts`, `check-provenance.ts`, `check-names.ts`
- `.claude-plugin/marketplace.json` (name `tddux`, `renames: { "lz-tdd": "tddux" }`)

## Platform Requirements

**Development:**
- Node.js 22.18+, npm, Claude Code with `plugin-dev` and `skill-creator` plugins
- Public-repo identity: commit email `larsbrinknielsen@gmail.com`

**Production:**
- Distribution via git: `/plugin marketplace add` then `/plugin install tddux@tddux`; no build or publish pipeline
- Plugin version declared in `plugins/tddux/.claude-plugin/plugin.json` only

---

*Stack analysis: 2026-12-09*
