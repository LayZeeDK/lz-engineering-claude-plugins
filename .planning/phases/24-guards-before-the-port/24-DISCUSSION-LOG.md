# Phase 24: Guards before the port - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md -- this log preserves the alternatives considered.

**Date:** 2026-12-09
**Phase:** 24-guards-before-the-port
**Mode:** `--analyze --auto` (Claude picked the recommended option for each area)
**Areas discussed:** GATE-01 ratchet, PORT-06 drift guards, PORT-08 sweep, SRC-01 skill list

---

## GATE-01 ratchet

| Option | Pros | Cons | Selected |
|--------|------|------|----------|
| Per-entry expected verdict | Catches the net-zero swap; names the entry | Touches every entry once | Yes |
| Count plus a list of open ids | Small change | Two records to keep in step | |
| Keep the count ratchet | No work | Misses one-closes-one-opens (B3) | |

[auto] GATE-01 -- Q: "How should the suite fail on a closed evasion?" -> Selected: "Per-entry expected verdict" (recommended)

## PORT-06 drift guards

| Option | Pros | Cons | Selected |
|--------|------|------|----------|
| Drift tests in `tools/evals`, classify copies first | CI plus mutation; no throwaway shared module | Paths update during the port | Yes |
| Shared modules now | One source at once | Rewritten again in Phases 25-26 | |
| Drift tests in each workspace check | Close to the files | Duplicated tests; no mutation coverage | |

[auto] PORT-06 -- Q: "Where and how do copies get guarded?" -> Selected: "Drift tests in tools/evals" (recommended)

## PORT-08 sweep

| Option | Pros | Cons | Selected |
|--------|------|------|----------|
| Append `node check-evals.mjs` to each `check` | One line each; passes at HEAD | Still `.mjs` until the port | Yes |
| Port first, then add | One step less later | Mixes Phase 25-26 work in | |

[auto] PORT-08 -- Q: "How is the sweep added?" -> Selected: "Append to each check" (recommended)

## SRC-01 skill list

| Option | Pros | Cons | Selected |
|--------|------|------|----------|
| Skills folder as source, test checks the places | Uses the real source; no build step | CHANGELOG needs a weaker rule | Yes |
| Generate README and manifest lists | Cannot drift | A generator and a build step to keep | |
| New list file plus test | Explicit | A second source next to the folders | |

[auto] SRC-01 -- Q: "What is the one source?" -> Selected: "Skills folder, test checks the places" (recommended)

## Claude's Discretion

- Test file names and storage of the copy classification.
- The field shape of the per-entry verdict, keeping the fail-safe direction.

## Deferred Ideas

- Shared modules replacing copies (Phases 25-26).
- Porting `check-evals.mjs` and the evasion suite (Phases 25-26).
