---
last_mapped_commit: 5161ec9dd0662ea0ac6a852a2b3cb1ed242a4ed7
last_mapped_at: 2026-12-09
---
# External Integrations

**Analysis Date:** 2026-12-09

## APIs & External Services

**Claude Code / Anthropic:**
- Claude Code CLI - hosts the plugin and runs evals
  - `claude plugin validate` checks the manifests
  - `claude plugin eval` and slim `claude -p` run skill evals (`tools/evals/plugin-eval.ts`, `tools/evals/slim.ts`); these spend metered usage and need explicit approval
  - Auth: the developer's own Claude login; no keys stored in the repo

**Plugin distribution:**
- GitHub repository `https://github.com/tddux/tddux` (homepage and repository in `plugins/tddux/.claude-plugin/plugin.json`) - marketplace installs by git, relative `source: "./plugins/tddux"`

**Runtime calls from the shipped skills:**
- None. The skills are Markdown only and call no external API.

## Data Storage

**Databases:**
- None

**File Storage:**
- Local filesystem only: eval fixtures and results in `evals/fixtures/`, `evals/results/`, `evals/tddux/`, `evals/tddux-apply/`

**Caching:**
- GitHub Actions cache in `.github/workflows/evals-mutation.yml` (`actions/cache`), Stryker incremental data

## Authentication & Identity

**Auth Provider:**
- None for the repo. Maintainer contact `larsbrinknielsen@gmail.com` in `.claude-plugin/marketplace.json` and `plugins/tddux/.claude-plugin/plugin.json`.

## Monitoring & Observability

**Error Tracking:**
- None

**Logs:**
- Eval traces handled by `tools/evals/trace.ts`; mutation reports uploaded as workflow artifacts

## CI/CD & Deployment

**Hosting:**
- GitHub (public repository)

**CI Pipeline:**
- GitHub Actions, workflows in `.github/workflows/`:
  - `evals-check.yml` - `npm run check` on ubuntu and windows, Node.js 22, 24, 26
  - `names-check.yml` - old-name guard (`node tools/evals/check-names.ts`), Node.js 24, no install
  - `evals-mutation.yml` - Stryker run for the evals harness
  - `workspace-mutation.yml` - Stryker run for skill workspace tools
- Actions pinned by commit SHA; permissions `contents: read`

## Environment Configuration

**Required env vars:**
- None for the plugin or the check. `NODE_VERSION` is set inside `evals-mutation.yml` for cache keys.

**Secrets location:**
- None in the repo. `.claude/settings.local.json` is local and not part of the product.

## Webhooks & Callbacks

**Incoming:**
- None

**Outgoing:**
- None

---

*Integration audit: 2026-12-09*
