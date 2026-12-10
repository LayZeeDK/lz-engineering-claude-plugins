# Phase 26: Refactor workspace port - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md -- this log preserves the alternatives considered.

**Date:** 2026-12-10
**Phase:** 26-refactor-workspace-port
**Mode:** `--analyze --auto` during Lars's AFK run; Claude chose the recommended option for every question.
**Areas discussed:** order of port and mutation work, equivalent mutants, e2e arm table, catalog walk and sample
fences, shared isMain, README and .gitignore

---

## Order of port and mutation work

| Option | Pros | Cons | Selected |
|--------|------|------|----------|
| Port first, then raise the score shard by shard | each port step proven by byte-identical output; mutation work lands in final file layout | two passes over the same files | yes |
| Port and kill mutants file by file | one pass | a port bug and a test change land together, harder to review | |

[auto] Order -- Q: "Port and mutation in one pass or two?" -> Selected: "two passes" (recommended; Phase 25 D-01).

## Equivalent mutants

| Option | Pros | Cons | Selected |
|--------|------|------|----------|
| Reasoned `Stryker disable next-line` comments, listed per SUMMARY | matches `tools/evals` practice; reason reviewable | needs review discipline | yes |
| No disables at all | simplest rule | some equivalent mutants cannot be killed, so 100 is unreachable | |
| Lower `thresholds.break` | none | breaks PORT-02 and Lars's 100 ruling | |

[auto] Mutation -- Q: "How are equivalent mutants handled?" -> Selected: "reasoned disable comments" (recommended).

## E2E arm table (PORT-03)

| Option | Pros | Cons | Selected |
|--------|------|------|----------|
| One arm table read by the parser and the command builder; unknown arm exits 2 at parse | one place per arm; fails before spend | needs the split of run-e2e | yes |
| Keep parallel lists with a drift test | smaller change | two places still define an arm | |

[auto] Arms -- Q: "How is each arm defined once?" -> Selected: "one table" (recommended).

## Catalog walk and sample fences (PORT-05, PORT-07)

[auto] Walk -- Q: "Shared module or per-checker copies with a drift test?" -> Selected: "one shared module under
tools/lib" (recommended; requirement wording).
[auto] Fences -- Q: "Keep the tokenizer beside the compiler?" -> Selected: "delete it, the compiler judges"
(recommended; TypeScript 6.0.3 supports `erasableSyntaxOnly`).

## Shared isMain (PORT-09)

| Option | Pros | Cons | Selected |
|--------|------|------|----------|
| One repository-level file imported by relative path | one source; resolves in the Stryker sandbox at the same depth | outside each workspace's mutate scope; research names the covering run | yes |
| Copies with a drift test (today) | no import across folders | requirement asks for one source | |

[auto] isMain -- Q: "Where does the one isMain live?" -> Selected: "repository level" (recommended).

## README and .gitignore (SRC-03)

[auto] README -- Q: "How are the install lines kept true?" -> Selected: "a test compares them with the root README"
(recommended).

## Claude's Discretion

- Plan split and order, module names and locations.

## Deferred Ideas

- FUT-RED-ASKS and the trigger-suite drift wait on Lars.
- `spawnGate` timeout and the ` -- ` label shape check.
