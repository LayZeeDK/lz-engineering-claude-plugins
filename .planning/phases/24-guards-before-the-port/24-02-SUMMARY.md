---
phase: 24-guards-before-the-port
plan: 02
subsystem: evals
tags: [hygiene, e2e-sweep, ascii, email-allowlist, check-chain]
status: complete
requires: []
provides:
  - shared e2e sweep region (ASCII and email allowlist) between `// shared e2e sweep: begin` and `// shared e2e sweep: end`, byte-identical in both workspace check-evals.mjs files
  - red sweep over every e2e-* dir (5 dirs, now including e2e-rgr-srvx)
  - refactor sweep over its 4 e2e-* dirs, with the git-ignored e2e-reference/aggregate.json skipped
  - both workspace `npm run check` chains ending in `node check-evals.mjs`
affects: [24-03, 25, 26]
tech-stack:
  added: []
  patterns: [marked byte-identical region shared between two workspace copies, per-workspace constants outside the region]
key-files:
  created: []
  modified:
    - .claude/skills/tddux-red-workspace/check-evals.mjs
    - .claude/skills/tddux-red-workspace/package.json
    - .claude/skills/tddux-refactor-workspace/check-evals.mjs
    - .claude/skills/tddux-refactor-workspace/package.json
decisions:
  - "The region's comments are workspace-neutral and carry no planning ids; the red-only SUITE_SKIP_FILES comment (outside the region) was moved unchanged, as the plan asked"
  - "The red eval-file email scans (trigger-eval.json, d07-chunks/negatives.json, reciprocal-red.json, optional evals.json) moved below the end marker, so they now run after the suite sweep; the gate is fail-closed either way"
metrics:
  duration: 9m
  completed: 2026-12-09
actuals:
  tokens: 3500
  tasks: 2
  commits: 2
plan_head_before: 5f7aad0ec0eeedded954d03d552012bf15ced9af
plan_head_after: 99d517ead8d0bb3bf2707195b5908fe8a84abd3f
---

# Phase 24 Plan 02: Shared e2e prompt sweep in both workspace checks Summary

Both workspace `npm run check` chains now end with `node check-evals.mjs`, whose shared, byte-identical sweep region
fails on a non-ASCII byte or a foreign email-shaped token in any authored file of every `e2e-*` suite dir: 31 files
over 5 dirs in red (e2e-rgr-srvx newly reached), 79 files over 4 dirs in refactor (previously none) (PORT-08, D-06,
D-07).

## What changed

- Red `check-evals.mjs`: clauses 7 and 8 restructured into one block between `// shared e2e sweep: begin` and
  `// shared e2e sweep: end`: why-comment (kept byte-identical with the other copy; `tools/evals/copies.test.ts` fails
  when they differ), `APPROVED_EMAIL`, `EMAIL_RE`, `scanEmails`, `SUITE_SCAN_EXTS`, `SUITE_SKIP_DIR`,
  `isSweptSuiteDir`, `authoredSuiteFiles`, `scanNonAscii`, the `suiteDirs` loop, the zero-files `fail`. Function code
  unchanged apart from scope.
- Scope: `isSweptSuiteDir` is `name.startsWith('e2e-')`; `ROUTING_SUITE_DIR` deleted; zero-files message and OK line
  name the scope `(e2e-*)`.
- `SUITE_SKIP_FILES` (red: `mechanical-red.json`, `mechanical-routing.json`) sits above the begin marker; the
  eval-file `scanEmails` calls sit below the end marker. Header clause (8) rewritten; other clauses untouched.
- Refactor `check-evals.mjs`: `readdirSync` and `extname` imported; `SUITE_SKIP_FILES = new Set(['aggregate.json'])`
  above the pasted region; OK line extended with the swept file and dir counts; header clause (6) added.
- Both `package.json` files: ` && node check-evals.mjs` appended to `check`; nothing else changed.

## Task commits

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Red workspace: widen the sweep, mark the shared region, run it in check | 05e47cae | red check-evals.mjs, red package.json |
| 2 | Refactor workspace: copy the shared sweep in and run it in check | 99d517ea | refactor check-evals.mjs, refactor package.json |

## Verification

- `node .claude/skills/tddux-red-workspace/check-evals.mjs` -> exit 0:
  `check-evals: OK - 24 queries (...), ASCII-clean, email-allowlist-clean; 31 authored file(s) across 5 suite dir(s) (e2e-*) swept for non-ASCII bytes and disallowed email-shaped tokens`
- `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` -> exit 0, last line is the `check-evals: OK` line
  above (the 24-01 evasion suite in the same chain stays GREEN).
- `rg -c "ROUTING_SUITE_DIR"` on the red file -> exit 1. `rg -c` on the red file: `shared e2e sweep: begin` 1,
  `shared e2e sweep: end` 1; red `package.json` `node check-evals.mjs` 1.
- Region diff (`diff <(sed -n '/shared e2e sweep: begin/,/shared e2e sweep: end/p' red) <(... refactor)`) -> exit 0,
  no output; both begin-marker counts are 1, so the diff compared two non-empty regions.
- Refactor `rg -c`: `shared e2e sweep: begin` 1, `shared e2e sweep: end` 1, `aggregate.json` 1; refactor
  `package.json` `node check-evals.mjs` 1.
- `node .claude/skills/tddux-refactor-workspace/check-evals.mjs` -> exit 0:
  `check-evals: OK - 30 queries (16 trigger / 14 near-miss; 5 tddux-tpp-seam negatives), ASCII-clean; 79 authored file(s) across 4 suite dir(s) (e2e-*) swept for non-ASCII bytes and disallowed email-shaped tokens`
- `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` -> exit 0, last line the OK line above.
- `e2e-reference/aggregate.json` is present locally and git-ignored (`.gitignore:105`); it holds no non-ASCII byte
  today, so the skip guards against future captured text rather than a current failure.
- No non-ASCII byte in any of the four changed files (`rg '[^\x00-\x7F]'` exit 1).

## D-07 controls

Each control file was written by a scratch Node script kept outside the repository (the scratchpad). The non-ASCII
sample holds `String.fromCharCode(0xe9)`; the email sample is assembled from parts at run time on the reserved
`.invalid` domain and is not reproduced here. Each file was deleted after its two runs; none was committed.

| Workspace | Control file | Sample | Command | Exit | FAIL line |
|-----------|--------------|--------|---------|------|-----------|
| red | `e2e-rgr-srvx/prompts/zz-control.md` | non-ASCII | `node .claude/skills/tddux-red-workspace/check-evals.mjs` | 1 | `check-evals: FAIL - e2e-rgr-srvx/prompts/zz-control.md contains a non-ASCII byte (> 0x7F) at offset 11; committed content here is ASCII-only` |
| red | same | non-ASCII | `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | 1 | same line, at the end of the output |
| red | same | email | `node .claude/skills/tddux-red-workspace/check-evals.mjs` | 1 | `check-evals: FAIL - e2e-rgr-srvx/prompts/zz-control.md contains a disallowed email-shaped token; the only address permitted in committed eval content is the approved public contact (allowlist-inversion, AGENTS.md)` |
| red | same | email | `npm.cmd --prefix .claude/skills/tddux-red-workspace run check` | 1 | same line, at the end of the output |
| refactor | `e2e-gilded-rose/prompts/zz-control.md` | non-ASCII | `node .claude/skills/tddux-refactor-workspace/check-evals.mjs` | 1 | `check-evals: FAIL - e2e-gilded-rose/prompts/zz-control.md contains a non-ASCII byte (> 0x7F) at offset 11; committed content here is ASCII-only` |
| refactor | same | non-ASCII | `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` | 1 | same line, at the end of the output |
| refactor | same | email | `node .claude/skills/tddux-refactor-workspace/check-evals.mjs` | 1 | `check-evals: FAIL - e2e-gilded-rose/prompts/zz-control.md contains a disallowed email-shaped token; the only address permitted in committed eval content is the approved public contact (allowlist-inversion, AGENTS.md)` |
| refactor | same | email | `npm.cmd --prefix .claude/skills/tddux-refactor-workspace run check` | 1 | same line, at the end of the output |

The FAIL line sits in the last three lines of each `npm run check` output, so every earlier step in the chain passed
and the sweep is what turned the check red. The controls ran against the committed task state (after 05e47cae and
99d517ea respectively). Afterwards `git status --porcelain -- .claude/skills/tddux-red-workspace
.claude/skills/tddux-refactor-workspace` printed nothing, and both `node check-evals.mjs` runs exit 0 again.

## Deviations from Plan

None - plan executed exactly as written. Order note: each task was committed before its controls ran, so the
post-control `git status --porcelain` on the workspace is empty, as the acceptance criteria require.

## Notes for later phases

- 24-03's `copies.test.ts` can compare the two regions by the marker lines; both files carry each marker once.
- The red header still names planning ids in clauses (2)-(6) and in the `SUITE_SKIP_FILES` comment outside the region;
  the plan left those alone. The TypeScript port in Phases 25-26 rewrites both files.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .claude/skills/tddux-red-workspace/check-evals.mjs
- FOUND: .claude/skills/tddux-red-workspace/package.json
- FOUND: .claude/skills/tddux-refactor-workspace/check-evals.mjs
- FOUND: .claude/skills/tddux-refactor-workspace/package.json
- FOUND: 05e47cae (ancestor of HEAD)
- FOUND: 99d517ea (ancestor of HEAD)
