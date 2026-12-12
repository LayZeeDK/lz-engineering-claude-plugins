---
phase: 27-eval-harness-and-security-debt
plan: 13
subsystem: evals
tags: [evals, zod, json, parsing, type-safety, hrn-07, mutation]
status: complete

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-12's green CI baseline (latest code commit c6f67ea9, every CI npm ci with --ignore-scripts)
provides:
  - zod 4.6.7 (exact) as a tools/evals devDependency
  - one Zod schema per JSON file the harness reads, in the module that owns the file
  - guards.ts reduced to parseValue, parseJson, readJson(path, schema), jsonLines(text, schema), exactObject, assertName, errorMessage
  - isRecord, requireRecord, isStringArray, numberAt and the schema-less readJson/jsonLines deleted
affects: [27-verify, 27-code-review]

actuals:
  tokens: 45000
  tasks: 8
  commits: 10
plan_head_before: ca563ca9a0516b9ee9dd2f3d4d4dfdccc817ba98
plan_head_after: 0027ed58c0bf08f56429fc3fc4eaf55f3f6c644f

tech-stack:
  added: [zod@4.6.7]
  patterns:
    - "Every parse error reads `<what>: <path> <message>`, joined with `; `, through guards.ts parseValue"
    - "A check message that the schema's own `error` already gives is left out, so no ObjectLiteral mutant can empty it unseen"
    - "A fallback that no leg can observe is not written; a lenient read uses `.nullable().catch(null)` at the call site"
    - "Inline `z.array(z.string())` schemas for JSON shapes only one test file reads"

key-files:
  created: []
  modified:
    - tools/evals/package.json
    - tools/evals/package-lock.json
    - tools/evals/guards.ts
    - tools/evals/run-set.ts
    - tools/evals/aggregate.ts
    - tools/evals/grade.ts
    - tools/evals/eval.ts
    - tools/evals/cases.ts
    - tools/evals/stage.ts
    - tools/evals/templates.ts
    - tools/evals/check-cases.ts
    - tools/evals/trace.ts
    - tools/evals/slim.ts
    - tools/evals/plugin-eval.ts
    - tools/evals/port-cases.ts
    - tools/evals/check-names.ts
    - tools/evals/stryker.base.ts
    - .github/workflows/names-check.yml
    - "21 test files under tools/evals (see commits)"

key-decisions:
  - "Names check now runs npm ci --ignore-scripts before the guard, because check-names.ts imports Zod through its modules"
  - "The trace result line keeps the CLI's fields as written; defaults for missing counts sit in resultFacts, so SlimOutput.result expectations stay"
  - "stryker.base.ts and check-skills.test.ts keep JSON.parse, each with a comment saying why"
---

# Phase 27 Plan 13: Zod schemas for every tools/evals JSON read Summary

Every JSON file tools/evals reads now goes through a Zod 4.6.7 schema owned by the module that owns the file,
through guards.ts parseValue / parseJson / readJson / jsonLines; the hand-written isRecord, requireRecord,
isStringArray and numberAt checks are gone, and the five checkers print byte-identical output.

## Requirement

HRN-07 (D-18; Lars, 2026-12-11: "1: I want in in a plan after 27-12"). Rows: every JSON parse site in tools/evals
moves onto Zod schemas through guards.ts; the hand-written checks are deleted; message changes are listed below;
CI green with Evals mutation 100 on both configs.

Inventory at the end (`rg -n --max-depth 1 -g '*.ts' 'JSON\.parse\(' tools/evals`): guards.ts:40 (parseJson),
guards.ts:65 (jsonLines), check-skills.test.ts:767 (asserts the runtime's own parse error, commented),
stryker.base.ts:9 (the two workspace copies it must match have no Zod, commented). The isRecord / requireRecord /
isStringArray / numberAt search exits 1. No schema-less readJson or jsonLines call is left.

Checker output, captured before Task 1 and compared after Task 7: check-cases 77, check-skills 67,
check-citations 31, check-provenance 36 and check-names 29 bytes, all exit 0, all identical.

## Tasks

| Task | Commit | What |
|------|--------|------|
| 1 | 89a30481 | zod 4.6.7 devDependency (`--save-exact --ignore-scripts`); guards parseValue/parseJson/exactObject; recheck.json and the run-set lock through schemas |
| 2 | 73ce1416 | run-set.json through exactObject schemas (C2) |
| 3 | 5a751103 | result.json through one resultSchema (C7); grade crosscheck through resultArmsSchema/verdictListSchema |
| 4 | 13492c85 | suite.json (C1), templates.json and its recipe, marker, package.json and vitest report (C3), grader fixtures (C6) |
| 5 | 8909af20 | stream-json transcripts and the run-slim --out file (trace.ts), slim started.json |
| 6 | 4ec6b66e | plugin-eval.json and its started.json, trigger sets (C5), rgr-cases, the marketplace and plugin manifests |
| 7 | 478161af | tests narrow through the owners' schemas; guards loses isRecord, requireRecord, isStringArray and the schema-less overloads |
| 8 | e339fa4f, 3eb4f899, 0027ed58 | pre-CI legs for unobserved fallbacks; Names check installs dependencies; round 1 survivors killed |

## Old -> new error messages

Byte-identical (D-05): top-level `<file>: <field> <words>` texts, `<file>: unknown keys a, b`, `<path> is not valid
JSON: <runtime text>`, assertName texts, the two-cells text, the recheck over-limit text, plugin-eval `failed: ...`
reasons, crosscheck unchecked reasons, template red/green errors, check-cases twin and target problems, routing-case
errors.

| Class | Old | New | Test file |
|-------|-----|-----|-----------|
| C1 | `<file> is not a JSON object` | `<file>: must be a JSON object` | run-set.test.ts, cases.test.ts, templates.test.ts (`.tmp-<pid>/package.json: must be a JSON object`), guards.test.ts (requireRecord leg deleted with the check) |
| C2 | `each cell must be a JSON object` | `cells.0 must be a JSON object` | run-set.test.ts "readRunSet refuses bad names, refs, run counts, keys and records, naming the file" |
| C2 | `arm head ref must be a full 40-hex commit or null` | `cells.0.ref must be a full 40-hex commit or null` | same |
| C2 | `arm head model <m> runs must be a positive whole number` | `cells.0.models.<m> must be a positive whole number` | same |
| C2 | `arm head needs models with runs per model` | `cells.0.models must map models to runs per model` | same |
| C2 | `arm head needs at least one suite` | `cells.0.suites needs at least one suite` | same |
| C2 | `suite demo tags and cases must be lists of names` | `cells.0.suites.0.tags.0 must be a list of names` / `cells.0.suites.0.cases must be a list of names` | same |
| C2 | unknown cell / suites keys | `cells.0 unknown keys extra, more` / `cells.0.suites.0 unknown keys extra` | same |
| C2 | `each record entry must be a JSON object` | `record.0 must be a JSON object` | same |
| C2 | `record entry "lbl" is malformed` (extra key) | `record.0 unknown keys extra` | same |
| C2 | `record entry "lbl" is malformed` (tags [1]) | `record.0.tags.0 Invalid input: expected string, received number` | same |
| C2 | `record entry "lbl" is malformed` (unit) | `record.0.unit Invalid option: expected one of "case-fired"\|"case-quiet"\|"run"` | same |
| C2 | `record entry "lbl" is malformed` (passed -1) | `record.0.passed Too small: expected number to be >=0` | same |
| C2 | `record entry "lbl" is malformed` (passed '1') | `record.0.passed Invalid input: expected number, received string` | same |
| C2 | `record entry "lbl" is malformed` (passed 3 > total) | `record.0.passed must not exceed total` | same |
| C3 | `<file> bad build must be a package script name` | `<file> bad: build must be a package script name` | templates.test.ts "readTemplates reads the recipes and refuses ..." and the `bad(` refusal table |
| C3 | `bad lockfile from must be a relative path ...` | `bad: lockfile.from must be a relative path ...` | same |
| C3 | `arm blob must be 40 lowercase hex digits` | `arm.blob must be 40 lowercase hex digits` | same |
| C3 | `red: unknown keys reporter` | `red unknown keys reporter` | same |
| C3 | `overlay must be a relative path of plain names` (second entry `../x`) | `overlay.1 must be a relative path of plain names, not "../x"` | same |
| C3 | `<name> lockfile must be a JSON object` | `<name>: lockfile must be a JSON object` | same |
| C3 | `<name> lockfile: unknown keys size` / `arm: unknown keys extra` | `<name>: lockfile unknown keys size` / `<name>: arm unknown keys extra` | same |
| C3 | `<name> lockfile path ...`, `lockfile sha256 ...`, `arm spec ...`, `arm snapshot ...`, `red spec ...` | `<name>: lockfile.path ...`, `lockfile.sha256 ...`, `arm.spec ...`, `arm.snapshot ...`, `red.spec ...` (words unchanged) | same |
| C3 | `<name> overlay ...`, `<name> build ...` | `<name>: overlay ...`, `<name>: build ...` (words unchanged) | same |
| C4 | `<file> must map <arm>/<model>/<case> to a run count` | `<file>: must map <arm>/<model>/<case> to a run count` (not a map) or `<file>: <key> must be a run count` (bad count) | run-set.test.ts "planRuns takes a recheck count of 0 and refuses a recheck.json ...", eval.test.ts |
| C5 | `<file> is not a list` | `<file>: must be a list` | port-cases.test.ts refusal table |
| C5 | `<file> entry 1 has no query or should_trigger` | `<file>: 1.should_trigger Invalid input: expected boolean, received undefined` | same |
| C5 | `<file> entry 0 ...` (entry 5) | `<file>: 0 Invalid input: expected object, received number` | same |
| C5 | `<file> entry 0 ...` (query 1) | `<file>: 0.query Invalid input: expected string, received number` | same |
| C5 | `blob X is not a list` | `blob X: must be a list` | port-cases.test.ts blob leg |
| C5 | (raw SyntaxError for a trigger blob that is not JSON) | `blob X is not valid JSON: <runtime text>` | port-cases.test.ts |
| C6 | `not a JSON object` | `must be a JSON object` | check-cases.test.ts "each fixture is read with every grader field ..." |
| C6 | `grader is not a JSON object` | `grader must be a JSON object` | same |
| C6 | `unknown grader fields weight, x` | `grader unknown keys weight, x` | same |
| C6 | `grader fields have the wrong type` | `grader.min has the wrong type` / `grader.pattern has the wrong type` | same |
| C6 | `pass evidence must be {...}` | `pass.lastMessage Invalid input: expected string, received undefined` | same |
| C6 | `fail evidence tool call 0 has no name` | `fail.toolCalls.0.name Invalid input: expected string, received undefined` | same |
| C6 | `<where>: <absolute path> is not valid JSON` | `<where> is not valid JSON: <runtime text>` | check-cases.test.ts |
| C7 | `<file> is not a result in the harness schema` | `<file>: <path> <words>`, e.g. `casesTree Invalid input: expected string, received number`, `arms.with.0.passed Invalid input: expected boolean, received string` | aggregate.test.ts "readResultFacts refuses %s, naming the field" |
| C8 | aggregate merged into a recheck.json `plan` refuses | aggregate refuses it with the C4 text and leaves it as it is | eval.test.ts "aggregate adds a case ... and refuses a recheck.json the planner refuses" |
| new | (stage read a non-JSON committed suite.json as not plugin-eval) | `HEAD:evals/tddux/<name>/suite.json is not valid JSON: <runtime text>` | stage.test.ts "stageRef names a committed suite.json that is not JSON by its HEAD path" |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Names check could not load Zod**
- **Found during:** Task 8, CI round 1 (Names check 48819007028 and 48819019541 failed with ERR_MODULE_NOT_FOUND for zod)
- **Issue:** names-check.yml ran `node tools/evals/check-names.ts` with no install ("imports only node: modules"); check-names.ts and the modules it imports now import Zod.
- **Fix:** setup-node caches npm on tools/evals/package-lock.json and the job runs `npm ci --ignore-scripts --prefix tools/evals` before the guard; identity.test.ts's workflow rules still pass.
- **Files modified:** .github/workflows/names-check.yml
- **Commit:** 3eb4f899

**2. [Rule 1 - Mutation] Round 1 survivors**
- run-set.ts recheckSchema and templates.ts lowercaseHex: a check-level `{ error }` repeated the schema's own error, so the ObjectLiteral mutant that empties it changed no message (equivalent). The repeated message is removed.
- check-names.ts: the catch fallback `[]` became an ArrayDeclaration survivor (`["Stryker was here"]` matches no key). renamesIn now falls back to `{}`, which has no mutant.
- check-cases.ts: the grading try block lost its coverage when fixture parse errors moved into readFixture; a fixture whose pattern is not a valid regex (`k-bad-pattern.json`, problem `Invalid regular expression: /(/: Unterminated group`) covers it. The fixture count in that test is 16.
- **Commit:** 0027ed58

**3. Plan-shape deviations (each in its task commit)**
- Task 2: aggregate.ts mergeRecheck is typed for number records.
- Task 3: resultSchema is the full RunResult; grade's crosscheck reads arms through resultArmsSchema and verdictListSchema (so `rg -c resultSchema grade.ts` counts the shared schema names, not the literal), and a result.json that is not an object now throws there.
- Task 4: apply-suites.test.ts reads suite.json through `z.record(z.string(), z.unknown())`, not suiteSchema, because it compares bytes in file key order with no defaults filled in. check-cases readFixture labels the parse with the fixture's repo-relative path.
- Task 5: the trace result line is a looseObject with optional `.catch(undefined)` fields; defaults for missing counts sit in resultFacts through `??`, so SlimOutput.result expectations stay. Task 5 used a temporary `countOrZero` in plugin-eval.ts that Task 6 replaced. slimStartedSchema has an optional argv. Record entries use Zod's default messages (C2 rows above).
- Task 6: copyTraces reads trace paths through a separate schema that, as before, does not require schemaVersion. stubs.test.ts's graders expectation drops `weight` (the schema strips it). A marketplace renames map with a non-string value now reads as no renames (it read its keys before), with a new check-names.test.ts leg.
- Task 7: copies.test.ts uses a local fields schema plus templates' packageJsonSchema for the read; dry-run.test.ts's argv log drops lines that are not string arrays (it returned [] before); templates' `hex` builder is named `lowercaseHex` (Task 4 acceptance `^function (hex|only)\(` exits 1).
- Task 8 pre-CI legs (e339fa4f): plugin-eval partial flag that is not a boolean, missing counts and costs read as 0, copyTraces(null); templates one-entry overlay list; proveRed counts no broken file when the report has no testResults, without a default list.

## Run-time behaviour changes

- A renames value of the wrong shape in the marketplace reads as no renames.
- dry-run's test argv reader drops non-array lines.
- grade's crosscheck throws on a result.json that is not an object.
- aggregate refuses a recheck.json the planner refuses (C8) instead of merging into it.
- A trigger-set blob or grader fixture that is not JSON reports `<what> is not valid JSON: ...`.

## Stryker disable comments

None added. Moved with their code: trace.ts ArrayDeclaration (slimOutputSchema fallback) and StringLiteral
(textPartSchema); check-cases.ts BooleanLiteral split onto two lines, one each for `isError` and `denied` in
fixtureEvidenceSchema. Existing: check-cases.ts StringLiteral on the fixture grader name.

## Lock slots

None. No local Stryker run; every mutation round ran in CI as forced workflow_dispatch Evals mutation runs.

## CI

Two rounds of the three allowed. Each round read a forced workflow_dispatch Evals mutation run (the push run is
cancelled by its concurrency group).

| Round | Head | Run | Workflow | Result |
|-------|------|-----|----------|--------|
| 1 (first push) | e339fa4f | 48819004184 | Evals mutation (forced) | failure, 6/10: src a 99.66, f 99.78, h 99.69, i 99.96 (four survivors and two NoCoverage, Deviation 2) |
| 1 | e339fa4f | 48819007050 | Workspace mutation | success, 15/15 |
| 1 | e339fa4f | 48819007070 / 48819019562 | Evals check (push / pull_request) | success, 8/8 each |
| 1 | e339fa4f | 48819007028 / 48819019541 | Names check (push / pull_request) | failure (Deviation 1) |
| 2 | 0027ed58 | 48828474530 | Evals mutation (forced) | success, 10/10 |
| 2 | 0027ed58 | 48828476470 / 48828489594 | Evals check (push / pull_request) | success, 8/8 each: six check cells, both workspace check jobs |
| 2 | 0027ed58 | 48828476573 / 48828489611 | Names check (push / pull_request) | success |

Workspace mutation: success on the first push head e339fa4f (48819007050). `git diff --name-only e339fa4f HEAD`
lists .github/workflows/names-check.yml, tools/evals/check-cases.test.ts, check-names.ts, run-set.ts and
templates.ts, none of them in workspace-mutation.yml's paths, so no later Workspace mutation run was due.

Evals mutation, round 2, each 100.00 with break 100 (killed / timeout / errors; 27-12's in brackets): src a
(285/11/105) [306/11/277], b (242/0/30) [245/0/29], c (409/0/184) [412/3/179], d (178/1/145) [228/2/154], e
(295/0/115) [342/0/171], f (460/0/138) [577/0/187], g (429/12/279) [493/12/323], h (650/0/237) [703/0/328], i
(2272/10/550) [2312/10/664]; test-code t (1357 killed, 0 survived, 37 errors) [1312 killed, 59 errors]. No Survived
or NoCoverage mutant in any row.

CompileError on lines this plan changed (`git diff -U0 ca563ca9 0027ed58`): test-code row t has none (37 in total,
all on lines the plan did not change). The src rows have 289, listed below as file, mutator (count): lines. Why they
do not compile, by mutator: ObjectLiteral empties a schema shape or a typed object whose fields a caller reads;
BlockStatement and ArrowFunction empty a function body with a declared non-void return; ConditionalExpression,
EqualityOperator, BooleanLiteral and OptionalChaining break a narrowing the next line's types depend on
(`typeof`, `=== null`, `?.` on a possibly undefined value); StringLiteral and ArrayDeclaration change a `z.enum`,
literal or typed list; LogicalOperator turns `??` into `&&` with a different type; MethodExpression and
MuirProteusJsNumericLiteral change a call or index whose result type differs.

- aggregate.ts ArrowFunction (1): 176
- aggregate.ts BlockStatement (1): 175
- aggregate.ts ObjectLiteral (1): 23
- cases.ts ArrayDeclaration (1): 182
- cases.ts BlockStatement (2): 144, 282
- cases.ts BooleanLiteral (2): 144, 282
- cases.ts ConditionalExpression (8): 144, 200, 201, 282
- cases.ts EqualityOperator (2): 200, 201
- cases.ts ObjectLiteral (1): 180
- cases.ts StringLiteral (6): 181, 182, 191
- check-cases.ts ArrayDeclaration (1): 269
- check-cases.ts ArrowFunction (3): 270, 279, 280
- check-cases.ts BlockStatement (4): 299, 300, 302, 319
- check-cases.ts ConditionalExpression (2): 319
- check-cases.ts EqualityOperator (1): 319
- check-cases.ts ObjectLiteral (7): 260, 270, 277, 279, 280, 296
- check-cases.ts StringLiteral (6): 261, 269, 301
- check-names.ts ArrayDeclaration (1): 53
- check-names.ts BlockStatement (1): 60
- check-names.ts ConditionalExpression (2): 73
- check-names.ts EqualityOperator (1): 73
- check-names.ts LogicalOperator (1): 73
- check-names.ts ObjectLiteral (3): 50, 53, 58
- grade.ts ArrayDeclaration (1): 298
- grade.ts ArrowFunction (3): 231, 247, 298
- grade.ts BlockStatement (1): 294
- grade.ts BooleanLiteral (1): 294
- grade.ts ConditionalExpression (2): 294
- grade.ts StringLiteral (1): 247
- guards.ts ArrayDeclaration (1): 67
- guards.ts BlockStatement (9): 22, 28, 31, 38, 46, 50, 55, 62, 63
- guards.ts BooleanLiteral (1): 31
- guards.ts ConditionalExpression (4): 31, 57
- guards.ts EqualityOperator (1): 57
- guards.ts StringLiteral (2): 51, 57
- plugin-eval.ts ArrayDeclaration (4): 80, 86, 209, 213
- plugin-eval.ts ArrowFunction (4): 80, 190, 191, 210
- plugin-eval.ts BlockStatement (2): 101, 124
- plugin-eval.ts BooleanLiteral (1): 101
- plugin-eval.ts ConditionalExpression (5): 101, 109, 134
- plugin-eval.ts LogicalOperator (3): 80, 159, 224
- plugin-eval.ts MuirProteusJsNumericLiteral (2): 222
- plugin-eval.ts ObjectLiteral (8): 63, 84, 86, 93, 209, 212, 213
- plugin-eval.ts OptionalChaining (4): 102, 159, 222, 224
- plugin-eval.ts StringLiteral (1): 243
- port-cases.ts ArrowFunction (1): 90
- port-cases.ts BlockStatement (4): 89, 263, 269, 272
- port-cases.ts BooleanLiteral (1): 272
- port-cases.ts ConditionalExpression (4): 263, 272
- port-cases.ts EqualityOperator (1): 263
- port-cases.ts ObjectLiteral (4): 85, 90, 254, 255
- port-cases.ts OptionalChaining (1): 93
- port-cases.ts StringLiteral (1): 120
- run-set.ts ArrayDeclaration (3): 48, 59, 106
- run-set.ts MuirProteusJsNumericLiteral (2): 105
- run-set.ts ObjectLiteral (10): 16, 29, 41, 57, 86, 92, 104, 128, 136, 292
- run-set.ts OptionalChaining (1): 152
- run-set.ts StringLiteral (5): 48, 106
- slim.ts ArrowFunction (2): 180, 245
- slim.ts BlockStatement (1): 90
- slim.ts ConditionalExpression (4): 103, 167
- slim.ts EqualityOperator (1): 103
- slim.ts LogicalOperator (1): 147
- slim.ts ObjectLiteral (1): 88
- stage.ts OptionalChaining (1): 122
- stage.ts StringLiteral (1): 122
- templates.ts ArrayDeclaration (2): 93, 229
- templates.ts ArrowFunction (3): 74, 93, 290
- templates.ts BlockStatement (3): 20, 243, 283
- templates.ts BooleanLiteral (1): 27
- templates.ts ConditionalExpression (15): 72, 74, 259, 283, 289, 290, 310
- templates.ts EqualityOperator (8): 18, 74, 259, 283, 289, 290, 310
- templates.ts LogicalOperator (7): 259, 289, 290, 310
- templates.ts MethodExpression (1): 259
- templates.ts ObjectLiteral (8): 31, 38, 39, 46, 230, 240, 241, 303
- templates.ts OptionalChaining (1): 259
- templates.ts StringLiteral (4): 74, 259, 289, 290
- trace.ts ArrayDeclaration (5): 37, 127, 133, 257
- trace.ts ArrowFunction (4): 74, 217
- trace.ts BlockStatement (11): 33, 34, 41, 72, 93, 131, 162, 169, 216, 254, 264
- trace.ts ConditionalExpression (5): 133, 135, 164
- trace.ts EqualityOperator (3): 133, 135, 164
- trace.ts LogicalOperator (12): 42, 56, 57, 58, 73, 95, 96, 97, 99, 135, 166
- trace.ts ObjectLiteral (16): 12, 20, 65, 123, 127, 147, 155, 166, 196, 198, 199, 202, 204, 217, 226, 269
- trace.ts OptionalChaining (10): 56, 57, 58, 133, 166, 238, 266, 267, 274
- trace.ts StringLiteral (1): 133

## Known Stubs

None.

## Self-Check: PASSED

All ten commits are ancestors of HEAD; every modified file listed above exists; round 2 is green on 0027ed58.

## Row durations (added by the orchestrator for T-27-51, read with `gh run view --json jobs`)

Minutes per Evals mutation row, forced runs; the row limit is 90 minutes (evals-mutation.yml:65).

| Row | 27-12, run 48795881269 | 27-13 round 2, run 48828474530 |
|-----|------------------------|--------------------------------|
| src a | 17 | 39 |
| src b | 22 | 29 |
| src c | 20 | 23 |
| src d | 7 | 11 |
| src e | 3 | 5 |
| src f | 7 | 18 |
| src g | 19 | 20 |
| src h | 9 | 12 |
| src i | 26 | 29 |
| test-code t | 8 | 12 |

Every row grew with the module-level schemas and every row stays well inside the limit; src a (39 min) is the one to
watch if more schemas land in run-set.ts.
