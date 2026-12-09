---
last_mapped_commit: 5161ec9dd0662ea0ac6a852a2b3cb1ed242a4ed7
last_mapped_at: 2026-12-09
---
<!-- refreshed: 2026-12-09 -->
# Architecture

**Analysis Date:** 2026-12-09

## System Overview

```text
+-------------------------------------------------------------+
|                 Marketplace catalog (root)                  |
|               `.claude-plugin/marketplace.json`             |
+-------------------------------------------------------------+
                               | source: ./plugins/tddux
                               v
+-------------------------------------------------------------+
|                  Plugin `tddux` (shipped)                   |
|  `plugins/tddux/.claude-plugin/plugin.json`                 |
+--------------+--------------+---------------+---------------+
|  tddux-red   |  tddux-tpp   | tddux-refactor| tddux-coach   |
| skills/.../  | skills/.../  | skills/.../   | skills/.../   |
| SKILL.md     | SKILL.md     | SKILL.md      | SKILL.md      |
+------+-------+------+-------+-------+-------+---------------+
       v              v               v
   `references/` (loaded on demand) + shared
   `plugins/tddux/references/red-green-refactor.md`

+-------------------------------------------------------------+
|        Repository-only eval harness (never shipped)         |
|  `tools/evals/*.ts`  ->  `evals/tddux*/` suites + cases     |
|  results in `evals/results/`, CI in `.github/workflows/`    |
+-------------------------------------------------------------+
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Marketplace catalog | Lists the plugin, `renames` map lz-tdd -> tddux | `.claude-plugin/marketplace.json` |
| Plugin manifest | Name, version 0.1.0, metadata | `plugins/tddux/.claude-plugin/plugin.json` |
| tddux-red | Red step: writes and runs the next failing test, one report line | `plugins/tddux/skills/tddux-red/SKILL.md` |
| tddux-tpp | Green step: applies the highest-priority TPP transformation, runs tests | `plugins/tddux/skills/tddux-tpp/SKILL.md` |
| tddux-refactor | Refactor step: Fowler and Kerievsky refactorings, runs tests | `plugins/tddux/skills/tddux-refactor/SKILL.md` |
| tddux-coach | Explains TDD and guides a person; never edits | `plugins/tddux/skills/tddux-coach/SKILL.md` |
| Shared cycle reference | Red-green-refactor loop text shared by the skills | `plugins/tddux/references/red-green-refactor.md` |
| Eval harness | Builds runs, grades traces, aggregates, guards content | `tools/evals/` |
| Eval suites | Case definitions per skill (trigger, doing, apply, routing) | `evals/tddux/`, `evals/tddux-apply/` |
| Workspace evals (legacy layout) | Per-skill Stryker and eval scripts | `.claude/skills/tddux-*-workspace/` |
| Oracle agents | Repo-local subagents guarding source-book content | `.claude/agents/oracle.md`, `.claude/agents/oracle-reviewer.md` |

## Pattern Overview

**Overall:** Content-only Claude Code plugin (Markdown skills with progressive disclosure) plus a separate TypeScript eval harness.

**Key Characteristics:**
- No runtime code ships; the product is `SKILL.md` files plus `references/` Markdown.
- Each skill does its step (edit, run tests, one report line) and hands off to the next skill until the request is done; `tddux-coach` is the only non-editing skill.
- `SKILL.md` stays short (150-314 lines); detail lives in `references/` and is read on demand.
- Skills are auto-discovered from `plugins/tddux/skills/`; the directory name sets the `/tddux:<skill>` command.

## Layers

**Catalog layer:**
- Purpose: marketplace registration
- Location: `.claude-plugin/`
- Depends on: plugin directory path
- Used by: `/plugin marketplace add`

**Skill layer:**
- Purpose: trigger description + step procedure
- Location: `plugins/tddux/skills/<skill>/SKILL.md`
- Depends on: its `references/` files and `plugins/tddux/references/`
- Used by: Claude Code skill router and users

**Reference layer:**
- Purpose: catalogs and mechanics (`transformations.md`, `smells.md`, `refactorings-catalog/`, `patterns-catalog/`, `functional-catalog/`, `testing-stance/`)
- Location: `plugins/tddux/skills/*/references/`
- Used by: skills, on demand

**Eval layer:**
- Purpose: measure triggering, step behavior, and shipped-text integrity
- Location: `tools/evals/`, `evals/`
- Depends on: `claude plugin eval` and slim `claude -p` runs

## Data Flow

### Cycle flow (skill hand-off)

1. A request matches the `description` of `tddux-red` (`plugins/tddux/skills/tddux-red/SKILL.md`); it writes a failing test and runs it.
2. `tddux-tpp` makes the test pass with the simplest transformation, reading `references/transformations.md`.
3. `tddux-refactor` improves the structure, reading catalog leaves; each skill ends with one report line.

### Eval flow

1. Cases are defined as `prompt.md` + `graders/` + `suite.json` under `evals/tddux/<suite>/` (`tools/evals/cases.ts`).
2. `tools/evals/stage.ts` stages a packaged plugin copy; `plugin-eval.ts` or `slim.ts` runs it.
3. `tools/evals/grade.ts` and `trace.ts` grade the traces with grader JSON from `evals/fixtures/graders/`; `aggregate.ts` summarizes; output goes to `evals/results/<run>/`.

**State Management:** None at runtime; eval run sets are resumable files under `evals/results/`.

## Key Abstractions

**Skill with on-demand references:**
- Examples: `plugins/tddux/skills/tddux-refactor/SKILL.md`, `plugins/tddux/skills/tddux-refactor/references/refactorings-catalog/README.md`
- Pattern: index README + one leaf Markdown file per refactoring or pattern.

**Eval case / suite / grader:**
- Examples: `evals/tddux/doing-tddux-red/suite.json`, `evals/fixtures/graders/red-line.json`
- Pattern: declarative JSON/YAML consumed by `tools/evals/cases.ts` and `grade.ts`.

## Entry Points

**Marketplace add:** `.claude-plugin/marketplace.json`, run by `/plugin marketplace add`.
**Skill invocation:** `/tddux:tddux-red`, `/tddux:tddux-tpp`, `/tddux:tddux-refactor`, `/tddux:tddux-coach`, or auto-trigger by description.
**Eval check:** `npm run check` in `tools/evals/` (type-check, node tests, then `check-cases.ts`, `check-skills.ts`, `check-citations.ts`, `check-provenance.ts`, `check-names.ts`).

## Architectural Constraints

- **Threading:** Not applicable (no runtime); eval runs spawn `claude` processes via `tools/evals/slim.ts`.
- **Global state:** None in shipped code.
- **Shipping boundary:** only `plugins/tddux/` ships; `tools/`, `evals/`, `.claude/`, `.planning/` are repository-only.
- **Old names:** `lz-tdd`/`lz-red` names must not reappear; `tools/evals/check-names.ts` guards this in CI (`.github/workflows/names-check.yml`).
- **Versioning:** `version` lives in `plugin.json` only, not in the marketplace entry.
- **Public hygiene:** only the public gmail contact may appear anywhere (`AGENTS.md`).

## Anti-Patterns

### Version in two places

**What happens:** `version` declared in both marketplace entry and manifest.
**Why it's wrong:** `plugin.json` wins silently and masks the other.
**Do this instead:** declare it in `plugins/tddux/.claude-plugin/plugin.json` only.

### Running evals against the source directory

**What happens:** `--plugin-dir` pointed at `plugins/tddux`.
**Why it's wrong:** packaging-broken links go unseen.
**Do this instead:** stage a packaged copy via `tools/evals/stage.ts`.

## Error Handling

**Strategy:** Eval scripts throw on malformed cases; guards in `tools/evals/guards.ts` narrow unknown JSON; `check-*.ts` scripts exit nonzero on drift.

## Cross-Cutting Concerns

**Logging:** Not applicable; eval traces are kept as result files.
**Validation:** `claude plugin validate .`, plus `tools/evals/check-skills.ts` and `check-citations.ts`.
**Authentication:** Not applicable.

---

*Architecture analysis: 2026-12-09*
