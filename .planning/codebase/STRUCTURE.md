---
last_mapped_commit: 5161ec9dd0662ea0ac6a852a2b3cb1ed242a4ed7
last_mapped_at: 2026-12-09
---
# Codebase Structure

**Analysis Date:** 2026-12-09

## Directory Layout

```
lz-engineering-claude-plugins/
|-- .claude-plugin/        # marketplace.json (marketplace catalog)
|-- plugins/tddux/         # the shipped plugin
|   |-- .claude-plugin/plugin.json
|   |-- README.md, ATTRIBUTION.md
|   |-- references/        # shared: red-green-refactor.md
|   '-- skills/
|       |-- tddux-red/       SKILL.md + references/ (anti-patterns, naming, testing-stance/, ...)
|       |-- tddux-tpp/       SKILL.md + references/ (transformations, fibonacci example, ...)
|       |-- tddux-refactor/  SKILL.md + references/ (smells/, refactorings-catalog/, patterns-catalog/, ...)
|       '-- tddux-coach/     SKILL.md
|-- tools/evals/           # repository-only eval harness (TypeScript + node:test)
|-- evals/                 # eval suites, graders, results
|   |-- tddux/             # trigger-*, doing-*, routing, advice-only, harness-probes
|   |-- tddux-apply/       # apply-* suites, overlays, lockfiles, templates.json
|   |-- fixtures/graders/  # grader JSON files
|   '-- results/           # run outputs per experiment
|-- .claude/
|   |-- agents/            # oracle.md, oracle-reviewer.md
|   '-- skills/tddux-*-workspace/  # per-skill eval and Stryker workspaces
|-- .github/workflows/     # evals-check, evals-mutation, names-check, workspace-mutation
|-- .planning/             # GSD planning artifacts (committed), codebase/ maps
|-- .oracle/               # git-ignored source-book material (copyright)
|-- AGENTS.md, CLAUDE.md, CHANGELOG.md, README.md, LICENSE
'-- dist/, out/, scratchpad/, .scratch/   # scratch and build output (not source)
```

## Directory Purposes

**`plugins/tddux/`:**
- Purpose: everything users install
- Contains: Markdown skills and references only
- Key files: `plugins/tddux/skills/tddux-red/SKILL.md`, `plugins/tddux/skills/tddux-tpp/SKILL.md`, `plugins/tddux/skills/tddux-refactor/SKILL.md`, `plugins/tddux/skills/tddux-coach/SKILL.md`

**`tools/evals/`:**
- Purpose: harness code; each `x.ts` has a sibling `x.test.ts`
- Key files: `cases.ts`, `stage.ts`, `plugin-eval.ts`, `slim.ts`, `grade.ts`, `trace.ts`, `aggregate.ts`, `check-names.ts`, `check-cases.ts`, `check-skills.ts`, `stryker.config.ts`

**`evals/tddux/`, `evals/tddux-apply/`:**
- Purpose: one folder per suite, each with `suite.json` and numbered case folders (`doing-tddux-red-00/`) holding `prompt.md` and `graders/`

**`.planning/`:**
- Purpose: GSD state (`ROADMAP.md`, `STATE.md`, `REQUIREMENTS.md`, `phases/`, `milestones/`, `codebase/`)

## Key File Locations

**Entry Points:**
- `.claude-plugin/marketplace.json`: marketplace
- `plugins/tddux/.claude-plugin/plugin.json`: plugin manifest

**Configuration:**
- `tools/evals/package.json`, `tools/evals/tsconfig.json`: harness scripts and types
- `.github/workflows/*.yml`: CI (evals check on changes to `tools/evals`, `evals`, `plugins/tddux`, `.claude-plugin`)

**Core Logic:**
- `plugins/tddux/skills/*/SKILL.md`

**Testing:**
- `tools/evals/*.test.ts` (run by `node --test`), run via `npm run check` in `tools/evals/`

## Naming Conventions

**Files:**
- Skill entry is always `SKILL.md`; references are lowercase kebab-case `.md` (`three-laws-and-test-selection.md`)
- Catalog leaves are one kebab-case file per named refactoring (`change-function-declaration.md`), with a `README.md` index per catalog
- Harness: kebab-case `.ts` with `.test.ts` sibling

**Directories:**
- Skill dirs `tddux-<step>` (the name becomes `/tddux:tddux-<step>`)
- Eval suites `<kind>-<skill>` (`trigger-tddux-red`, `doing-tddux-tpp-invoke`, `apply-tddux-red-srvx`); cases `<suite>-NN`
- Results `evals/results/<label>-<phase>`

## Where to Add New Code

**New skill:** `plugins/tddux/skills/tddux-<name>/SKILL.md` (auto-discovered; no manifest change), then eval suites in `evals/tddux/` and a grader in `evals/fixtures/graders/`.

**New reference or catalog leaf:** `plugins/tddux/skills/<skill>/references/`, linked from the skill or the catalog `README.md`.

**New eval case:** new `<suite>-NN/` folder with `prompt.md` and `graders/` under the suite; register it in that `suite.json`; run `node check-cases.ts` in `tools/evals/`.

**New harness code:** `tools/evals/<name>.ts` plus `<name>.test.ts`; add the test file to the `check` script in `tools/evals/package.json`. Erasable-syntax TypeScript only.

## Special Directories

**`evals/results/`:** run outputs; generated, committed per experiment.
**`.oracle/`:** copyrighted source material; git-ignored, never commit.
**`dist/`, `out/`, `scratchpad/`, `.scratch/`:** scratch; not source.
**`planning`:** link to planning folder; leave alone.

---

*Structure analysis: 2026-12-09*
