# Phase 28: One source for the step-ownership paragraph - Pattern Map

**Mapped:** 2026-12-11
**Files analyzed:** 20 (new or changed)
**Analogs found:** 19 / 20 (all paths below are git-tracked source; `W` = `.claude/skills/tddux-red-workspace`)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `W/tools/routing-gate/drift.ts` (new) | gate rule family | transform (parsed surfaces -> report rows) | `W/tools/routing-gate/exhaustive.ts`, `intro.ts`, `floors.ts` | exact |
| `W/tools/routing-gate/drift.test.ts` (new) | test | real-tree + in-memory edit | `W/tools/routing-gate/floors.test.ts:177-198`, `exhaustive.test.ts:11,44-58,170-180` | exact |
| `W/tools/check-rgr-routing.ts` | gate runner (register rule) | request-response | itself, lines 14-58 | exact |
| `W/package.json` `check` script | config | -- | itself (append `tools/routing-gate/drift.test.ts` after `bindings.test.ts`) | exact |
| `W/tools/rgr-cases.json` (c11-c13) | corpus data | file-I/O | its own c10 entry (lines 87-94) | exact |
| `W/tools/routing-gate/floors.ts` (beck-seam floor + "Known gap" comment) | rule data | -- | itself, lines 94-104 | exact |
| removal controls (in `exhaustive.test.ts` / `floors.test.ts` / `drift.test.ts`) | test | real-tree in-memory edit | `floors.test.ts:177-198`, `exhaustive.test.ts:170-180` | exact |
| `W/e2e-rgr-routing/prompts/c11-*.md`, `c12-*.md`, `c13-*.md` (new) | eval prompt | static | `W/e2e-rgr-routing/prompts/c10-tests-for-working-code.md` | exact |
| `W/e2e-rgr-routing/suite.json`, `targets.json` | eval config | -- | `suite.json:24,26`, `targets.json:2` | exact |
| `evals/tddux/routing/routing-c11..c13/` (generated) | eval case | generated | `evals/tddux/routing/routing-c10/` via `node tools/evals/port-cases.ts` | exact (never hand-write) |
| count/id pins: `W/tools/check-rgr-routing.test.ts:25,34`, `W/tools/routing-gate/context.test.ts:106`, `exhaustive.test.ts:59-63,178`, `floors.test.ts:167-175,194`, `W/tools/check-rgr-routing.evasions.test.ts` (E1 276 -> 422), `W/tools/grading/grade.test.ts:272`, `tools/evals/port-cases.test.ts:247-251` | test pins | -- | each in place | exact |
| `plugins/tddux/references/red-green-refactor.md` (seam split 73-74; RED-01 after 63) | shipped text | -- | RESEARCH Code Examples | n/a (text edit) |
| `plugins/tddux/skills/tddux-{red,tpp,refactor}/SKILL.md` branch (a); red `## Two modes` 33-34 | shipped text | -- | RESEARCH Code Examples | n/a |

## Pattern Assignments

### `W/tools/routing-gate/drift.ts` (gate rule family, transform)

**Analogs:** `exhaustive.ts` (rows per surface), `intro.ts` (allowlist registry + sentence split), `floors.ts` (exported pinned `Record`).

**Header comment + imports** (exhaustive.ts:1-7). Every rule file opens with a 2-3 line comment ending
"Repository-only; nothing here ships with the plugin." No planning ids (`D-02`, `RED-01`, `Phase 28`) in comments
(`W/tools/workspace-layout.test.ts` fails on them).
```ts
// Exhaustive and at-most-one: ... Repository-only; nothing here ships with
// the plugin.
import { type CaseVerdict, covers, type RoutingCase, routesCase } from "../lib/routing/case-routing.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, parsedOf } from "./context.ts";
import { coverageFloor } from "./floors.ts";
```
Add `import { destinationsIn } from "../lib/routing/destinations.ts";` as in intro.ts:4. Note double quotes in
sources, single quotes in tests.

**Exported registry as readonly data** (intro.ts:11-18; floors.ts:98-104):
```ts
// An allowlist, so rewording the claim fails closed until the new wording is listed.
export const firstHopClaimPhrases: readonly string[] = [
  "opens the red step",
  ...
];
export const coverageFloor: Readonly<Record<string, readonly string[]>> = {
  "refactor-narrative": ["c3", "c4", "c5", "c6"],
  ...
};
```
Apply to `askClasses: readonly AskClass[]` and `omits: Readonly<Record<string, readonly string[]>>` (RESEARCH
Pattern 1, lines 329-364, has the measured tokens and omit lists).

**Rule function shape: `text(heading)`, `flatMap`/`map` to `row(ok, label, detail)`, `text("")`** (exhaustive.ts:15-27):
```ts
export function exhaustive(context: GateContext): ReportLine[] {
  return [
    text("[cls-01] exhaustive -- every step-1 procedure independently routes every corpus case"),
    ...context.step1Surfaces.flatMap((surface) =>
      context.cases.map((kase) => {
        const verdict = routesCase(parsedOf(context, surface).branches, kase);

        return row(verdict.ok, `[cls-01] exhaustive -- ${surface.id} routes ${kase.id}`, verdictDetail(verdict, kase));
      }),
    ),
    text(""),
  ];
}
```
Free-router filtering and `covers` over branches (exhaustive.ts:33-39):
```ts
const freeRouters = context.routerSurfaces.filter((s) => !context.step1Surfaces.includes(s));
const branches = parsedOf(context, surface).branches;
const covered = context.cases.filter((k) => branches.some((b) => covers(b, k))).map((k) => k.id);
```
Look up a surface by id from `context.surfaces` (as floors.ts:21 iterates it) rather than importing
`routingSurfaces` directly, so tests on `buildContext` edits see the edited text.

**Sentence split, the gate's own regex** (intro.ts:54) -- reuse for the "smallest sentence" owner read:
```ts
const redSentence = flat.split(/(?<=[.!?])\s/).find((s) => destinationsIn(s).includes("tddux-red"));
```
Do not split on `;` (RESEARCH Anti-Patterns).

**Pure exported predicate + thin rule** (floors.ts:13-16; intro.ts:20-23): export the per-surface comparison
(`classOwner`, a `driftOf(sourceMap, copyMap, omitted)` returning MISSING/EXTRA/OWNER findings) so the test can
unit-test it without the tree, then the rule maps findings to rows. Detail on fail names file, class, branch id.

**House style:** blank line before/after `if` and `return`, braces always (intro.ts:29-37), Array methods only, no
loops. Multi-way detail via nested ternary is accepted (intro.ts:57-64).

**Zod:** not applicable -- drift.ts reads no JSON; it consumes the already-narrowed `GateContext`. The corpus is read
field by field in `context.ts:78-98`; leave that. Zod (D-18 of Phase 27) is only used under `tools/evals`
(`tools/evals/trace.ts:5,12,35`: `z.object({...})` + `schema.safeParse(entry)`) -- copy that only if the plan adds a
new JSON reader, which this phase does not need.

**Mutation:** matched by the `gate` row `tools/routing-gate/*.ts,!**/*.test.ts`
(`.github/workflows/workspace-mutation.yml:56-59`) and `W/stryker.config.ts:12`; no workflow edit.

---

### `W/tools/check-rgr-routing.ts` (register the rule)

One import in the alphabetized block (lines 15-27) and one spread in `runGate` (lines 31-58), placed after
`...nonStep1Routers(context),` or at the end:
```ts
import { atMostOne, exhaustive, nonStep1Routers } from "./routing-gate/exhaustive.ts";
...
export function runGate(context: GateContext): ReportLine[] {
  return [
    ...header(context),
    ...
    ...doingStepActs(context),
  ];
}
```
The opening comment (lines 1-6) lists the rule families; add the drift rule there. Row-count pins in
`check-rgr-routing.test.ts:25` ("180 rows") and `:34` move with the new rows.

---

### `W/tools/routing-gate/drift.test.ts` and removal controls (test, node:test)

**Imports and repo root** (exhaustive.test.ts:1-11; floors.test.ts:1-11):
```ts
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { buildContext, type GateContext, readContext, textOf } from './context.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');
```
**Real-context and failure filters** (exhaustive.test.ts:44-58):
```ts
const lines = (context: GateContext, family: (c: GateContext) => ReturnType<typeof exhaustive>): string[] => family(context).map(formatLine);

function realContext(): GateContext {
  const result = readContext(repoRoot);

  assert.ok(result.ok);

  return result.context;
}

function failures(rendered: readonly string[]): string[] {
  return rendered.filter((line) => line.startsWith('  [FAIL]'));
}
```
**Removal control: in-memory edit with whitespace-tolerant RegExp, rebuild, assert exact rows**
(floors.test.ts:177-198):
```ts
const file = 'plugins/tddux/references/red-green-refactor.md';
const text = textOf(real.context, file);
const edited = text.replace(/,\s+which\s+tests\s+to\s+add\s+to\s+code\s+that\s+already\s+works\s+\(each\s+such\s+test\s+is\s+a\s+pin\)/, '');
const floorRow = (texts: ReadonlyMap<string, string>) =>
  nonStep1Routers(buildContext({ ...real.context, texts }))
    .map(formatLine)
    .find((line) => line.includes('coverage floor -- beck-seam'));

assert.notEqual(edited, text);
assert.deepEqual(
  [floorRow(real.context.texts), floorRow(new Map(real.context.texts).set(file, edited))],
  ['  [PASS] ...', '  [FAIL] ...'],
);
```
Table-anchored variant (exhaustive.test.ts:170-180), asserting the failing row ids:
```ts
const edited = text.replace(/^ {3}a\. Asking which test to write next[^\n]*\n(?: {6}[^\n]*\n)*/m, '');
assert.deepEqual(
  failures(lines(buildContext({ ...context, texts: new Map(context.texts).set(file, edited) }), exhaustive)).map((line) => line.split(' -- ')[1]),
  ['red-step1 routes c2', ...],
);
```
For RED-01 removals in tddux-red, anchor inside item 1 (`how to\s+structure this test, whether this test will
fail`), not on words the Doing bullet also holds (RESEARCH Pattern 2). Fixture-only unit tests: build a fake
`RoutingSurface` + Markdown string array as floors.test.ts:13-30 does.

Pin the registry like floors.test.ts:167-175 pins `coverageFloor` (`assert.deepEqual(omits, {...})`).

---

### `W/tools/rgr-cases.json` (append c11-c13)

Copy the c10 entry shape (lines 87-94):
```json
{
  "id": "c10",
  "request": "Which tests should I add to this code that already works?",
  "expectedOwner": "tddux-red",
  "expectedSecondHop": null,
  "defectRef": "milestone tddux@0.1.0 review: no check pins the pins clause of routing branch (a)",
  "matchTokens": ["already works"],
  "rationale": "RECONSTRUCTED. ..."
}
```
Tokens: `["already writes its tests"]`, `["structure this test"]`, `["fail for the right reason"]`; requests verbatim
from REQUIREMENTS.md:89-90. Extend `provenance` (line 2, "Case c10 is RECONSTRUCTED ...; it was added after the first
nine.") with a c11-c13 sentence.

### `W/tools/routing-gate/floors.ts` (lines 94-104)
Add `"c11", "c12", "c13"` to `"beck-seam"` only; replace the "Known gap" comment (lines 94-97) with a true one.

---

### `W/e2e-rgr-routing/prompts/c1N-<slug>.md` + `suite.json` + `targets.json`

Prompt file = the request text plus one trailing LF, nothing else (c10-tests-for-working-code.md ends `works?\n`).
`suite.json:24` entry form:
```json
{ "id": "c10", "file": "c10-tests-for-working-code.md", "target": "RGR" }
```
Update counts in `suite.json:26` ("Ten entries ... ten ids"), `suite.json:5` ("the ten questions"),
`targets.json:2` ("ten-case"), and `targets.json:5` ("ten places" is about provenance, leave unless it reads as a
case count). `selfcheck-routing.ts` asserts corpus/prompt id correspondence.

### `evals/tddux/routing/routing-c11..c13/` (generated)
Run `node tools/evals/port-cases.ts` from the repo root; analog output `evals/tddux/routing/routing-c10/`
(`prompt.md`, `graders/`). Never hand-edit; check `git diff --stat` shows only the three new folders plus expected
trigger-suite rewrites. Then fix `tools/evals/port-cases.test.ts:247-251` ("ten" -> "thirteen", length 13).

---

### Shipped text (`plugins/tddux`)
No code analog; use the exact measured replacements in 28-RESEARCH.md "Code Examples" (lines 568-603). Keep the
F4/F4b/M12/PIN anchor lines byte-identical (`W/tools/evasions/attack-entries.ts:57,81,211,323-369`); do not rewrap
step-1 lead-in lines anchored by `W/variants/build-variants.ts:128-170`; touch no frontmatter (D-06).

## Shared Patterns

### Report rows
**Source:** `W/tools/lib/report.ts` (`row(ok, label, detail)`, `text(line)`, `formatLine`), used in every rule.
Labels are `[cls-NN] <family> -- <surface id> ...`; formatted rows read `  [PASS] ...` / `  [FAIL] ...`.

### Context access
**Source:** `W/tools/routing-gate/context.ts` -- `parsedOf(context, surface)`, `textOf(context, file)`,
`buildContext({ ...context, texts })`, `readContext(repoRoot)`. Rules never touch fs.

### Test registration
Every new `.test.ts` must be added to the `check` script's `node --test` list in `W/package.json` (also Stryker's
`testFiles` via `stryker.base.ts:7-9`); `workspace-layout.test.ts` requires a `.test.ts` beside each source.

### Array methods, no loops
`flatMap`/`map`/`filter`/`find`/`every`/`some` throughout (exhaustive.ts:18-23, floors.ts:14-15).

## No Analog Found

| File | Role | Reason |
|------|------|--------|
| D-08 forced-sibling eval proposal (if committed as a suite) | eval suite | Nearest is `evals/tddux/doing-tddux-tpp-invoke/*/prompt.md` (`-invoke` form); not run, needs Lars's yes |

## Metadata

**Analog search scope:** `W/tools/routing-gate/`, `W/tools/check-rgr-routing.ts`, `W/tools/rgr-cases.json`,
`W/e2e-rgr-routing/`, `W/package.json`, `evals/tddux/routing/`, `tools/evals/trace.ts`
**Files scanned:** 14
**Pattern extraction date:** 2026-12-11
