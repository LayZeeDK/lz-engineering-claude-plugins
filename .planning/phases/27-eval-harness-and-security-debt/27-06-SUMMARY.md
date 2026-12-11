---
phase: 27-eval-harness-and-security-debt
plan: 06
subsystem: testing
tags: [evals, slim, stage, race, stryker, mutation-testing]

requires:
  - phase: 27-eval-harness-and-security-debt
    provides: 27-04's assertBelowRuns runs-root guard; 27-05's green CI baseline (latest code commit 1bd314f3)
provides:
  - slim run folder keyed by checkout root (slimCwd(slimRoot, checkout, run); SlimContext.checkout)
  - resumeSlimRun resumes in the folder raw/started.json records, guarded by assertBelowRuns(..., 'resume in')
  - stage.ts buildPlugin with keep-first on a lost rename race
affects: [27-11]

actuals:
  tokens: 3300
  tasks: 3
  commits: 3
plan_head_before: b5accca733e1163b01b23ee6ce167f9a18b4dd0f
plan_head_after: 7d22a8f59e8c55fe495dc95e751c6cfa850a1709

tech-stack:
  added: []
  patterns:
    - "When a fix makes a fast-path guard redundant for the result (keep-first), pin the guard through a side effect the skipped path would have caused"

key-files:
  created: []
  modified:
    - tools/evals/slim.ts
    - tools/evals/slim.test.ts
    - tools/evals/eval.ts
    - tools/evals/templates.ts
    - tools/evals/stage.ts
    - tools/evals/stage.test.ts

key-decisions:
  - "Hash length stays 12 hex (D-09 discretion); the key is `<checkout>\\n<arm>/<model>/<case>/run-<k>`"
  - "buildPlugin's keep-first catch covers its whole try body (archive, mkdir, rename), not only the rename: any failure with a copy of the same commit already in place is safe to drop, and it stays one catch like buildCaseTarget"
  - "No local Stryker run (slim and stage tests spawn processes, so a run would need the lock); CI's stock rows were the check"

patterns-established:
  - "Resume trusts raw/started.json only after the shared runs-root guard accepts the folder"

requirements-completed: [HRN-02, HRN-03]

coverage:
  - id: D1
    description: "Two checkouts get two slim folders; one checkout and one run always the same folder, shape <slim root>/runs/<set>-<12 hex>"
    requirement: HRN-02
    verification:
      - kind: unit
        ref: "tools/evals/slim.test.ts#slimCwd gives two checkouts running the same run two folders; #slimCwd is short, below the slim root and the same for the same run in the same checkout"
        status: pass
    human_judgment: false
  - id: D2
    description: "Resume continues in the recorded folder, falls back to the computed one, refuses a recorded folder outside the runs root before writing or spawning"
    requirement: HRN-02
    verification:
      - kind: unit
        ref: "tools/evals/slim.test.ts#resumeSlimRun continues in the folder raw/started.json records...; #...when raw/started.json is missing; #...refuses a recorded folder outside <slim root>/runs/ and starts nothing"
        status: pass
    human_judgment: false
  - id: D3
    description: "A stage losing the rename race keeps the first copy and removes its temp folder; a rename failure with no copy rethrows; stageRef skips a staged plugin"
    requirement: HRN-03
    verification:
      - kind: unit
        ref: "tools/evals/stage.test.ts#buildPlugin keeps the plugin copy...; #buildPlugin rethrows a failed rename...; #stageRef does not build the plugin again..."
        status: pass
    human_judgment: false
  - id: D4
    description: "Every workflow run on 7d22a8f5 succeeds; every Evals mutation row 100 with break 100"
    requirement: HRN-02
    verification:
      - kind: other
        ref: "Evals mutation 48742276079, Evals check 48742275915 and 48742285397, Names check 48742275855 and 48742285403, all success"
        status: pass
    human_judgment: false

duration: 58min
completed: 2026-12-11
status: complete
---

# Phase 27 Plan 06: Slim folder per checkout and stage race (HRN-02, HRN-03) Summary

**The slim run folder hash now covers the checkout root, so a second checkout no longer deletes the first one's
live run folder. Resume goes back to the folder raw/started.json records, after the shared runs-root guard accepts
it. A stage that loses the plugin rename race keeps the first copy instead of throwing. CI read 100 on every row in
round 2.**

## Performance

- **Duration:** about 58 min (07:31Z to 08:29Z; 08:31 to 09:29 local), most of it two CI rounds
- **Tasks:** 3
- **Files:** 6 modified, 0 created

## Accomplishments

- HRN-02 (D-09): `slimCwd(slimRoot, checkout, run)` hashes `<checkout>\n<arm>/<model>/<case>/run-<k>` (sha256,
  first 12 hex, same folder shape). `SlimContext` gains `readonly checkout: string`, `slimInput` passes it, and
  eval.ts sets `checkout: repo` (`evalRepo(process.env)`, forward slashes, derived from the harness folder).
- `resumeSlimRun` takes `readStarted(run.runDir)?.cwd ?? computed.cwd` and calls
  `assertBelowRuns(ctx.slimRoot, cwd, 'resume in')` before it writes continue.txt, removes refused.txt or spawns.
  templates.ts widens the verb union by `'resume in'`.
- HRN-03 (D-10): `export function buildPlugin(repo, dir, sha, folder)` holds the plugin build; `stageRef` calls it
  when `<dir>/plugin` is absent. On an error it rethrows only when `<dir>/plugin` does not exist, and the `finally`
  removes `<dir>.tmp-<pid>`. A two-line comment records why no content comparison is needed (the stage folder is the
  first 12 hex of a full sha, so a different commit needs a 48-bit prefix collision).

## D-05: the one new printed line

`<cwd> is not below <slim root>/runs/; refusing to resume in it`. The delete and fill refusals are unchanged.

## Task Commits

1. **Task 1 (tracer): slim folder per checkout, resume in the recorded folder** - `d55bb6cf` fix(evals): give each checkout its own slim run folder and resume where a run started
2. **Task 2: keep-first stage race** - `7ea80e11` fix(evals): keep the first plugin copy when two stages race on one commit
3. **Task 3: CI round** - `7d22a8f5` test(evals): pin that stageRef leaves an already staged plugin alone (kills the two round-1 survivors)

## Test first: each leg before and after

| Leg | Before the change | After |
|-----|-------------------|-------|
| slimCwd: same root, same run -> same folder; shape; k differs -> differs | fail (TypeError: old signature) | pass |
| slimCwd: two roots -> two folders | fail (TypeError: old signature) | pass |
| resume in the recorded folder below the runs root | fail (out file cwd was the computed folder) | pass |
| resume with no started.json uses the computed folder | pass (this is the old behaviour, kept as the fallback) | pass |
| resume refuses a recorded folder outside the runs root, starts nothing | fail (`Missing expected rejection`) | pass |
| buildPlugin keeps the first copy, no temp folder left | fail (`EPERM`, `syscall: 'rename'`, on Windows) | pass |
| buildPlugin rethrows on a dangling junction, no temp folder left | pass (rethrow was the old behaviour; the leg pins it) | pass |
| stageRef skips an already staged plugin (round-1 survivor leg) | fail with `if (true)` applied by hand | pass |

Resume legs run on the stubs.ts run-slim stand-in through `stubContext` and `withStubProjects`; no test starts
`claude`. Test titles are static strings.

## Verification

- Task 1: slim, templates, eval and dry-run tests 135/135; tsc exit 0. Acceptance: `readonly checkout: string` in
  slim.ts 1; `'resume in'` in templates.ts 1 and slim.ts 1.
- Task 2: stage.test.ts 20/20 (21/21 after 7d22a8f5); unchanged 18/18 right after the extraction, before the new
  legs; tsc exit 0. Acceptance: `export function buildPlugin` 1; `buildPlugin\(` in stage.test.ts 2.
- Before the first push: slim, stage, templates, eval, dry-run and run-set tests 223/223.
- Staged-diff allowlist scan before each of the three commits: no email-shaped token other than the public contact;
  no non-ASCII byte.
- No workspace file and no tools/evals/is-main.ts changed and no workspace output could change, so the workspace
  checks and the baseline capture were not needed. No file under plugins/ changed.

## Mutation

- No local Stryker run.
- CI round 1 on 7ea80e11: Evals mutation 48738274354 failure, 9/10 rows. Src b (stage.ts) 99.18: two survivors at
  `stage.ts:225:7` ConditionalExpression (`if (true)`) and `225:19` StringLiteral, both on stageRef's
  `!existsSync(`${dir}/plugin`)` guard. With keep-first, a rebuild ends in the same copy, so the result alone could
  not tell them apart. Evals check 48738274380 and 48738280461 and Names check 48738274381 and 48738280467 success.
  Fixed in 7d22a8f5 with a leg that puts a file in `<dir>.tmp-<pid>`, which a build would empty, and asserts it
  survives a second stageRef.
- CI round 2 on 7d22a8f5 (all `success`):
  - Evals mutation 48742276079: every row 100.00 with break 100. a 100.00 (292 killed, 11 timeout), b 100.00 (245),
    c 100.00 (411, 4), d 100.00 (228, 2), e 100.00 (342), f 100.00 (552), g 100.00 (492, 13), h 100.00 (696),
    i 100.00 (2232, 10), test-code t 100.00 (1256).
  - Evals check 48742275915 (push) and 48742285397 (pull_request): 8/8 jobs each.
  - Names check 48742275855 (push) and 48742285403 (pull_request): 1/1 each.
  - Workspace mutation: not triggered (no workspace path changed).

## Stryker disable comments

None added.

## Lock slots

None used.

## Deviations from Plan

**1. [Rule 1 - Bug] The stageRef guard needed its own leg**
- **Found during:** Task 3 (CI round 1)
- **Issue:** Keep-first made the `existsSync` guard in stageRef invisible in the staged result, so its two mutants
  survived.
- **Fix:** A stage.test.ts leg that observes the skipped build through the untouched temp folder.
- **Files modified:** tools/evals/stage.test.ts
- **Verification:** fails with the guard replaced by `if (true)` by hand; CI round 2 src b 100.00.
- **Committed in:** 7d22a8f5

**2. [Scope note] The keep-first catch covers the whole try body**
- **Found during:** Task 2
- **Issue:** The plan says to wrap the rename. One catch around archive, mkdir and rename keeps the buildCaseTarget
  shape without a nested try. It also drops an archive failure when a copy of the same commit is already in place,
  and that copy is the one the run would use anyway.
- **Files modified:** tools/evals/stage.ts
- **Committed in:** 7ea80e11

**Total deviations:** 2 (1 Rule 1, 1 scope note). **Impact:** one test leg added; behaviour as planned.

## Known Stubs

None.

## Next Phase Readiness

Ready for 27-07. Plan 11 (SEC-02) edits copyTemplate around assertBelowRuns, whose verb union now holds
`'resume in'` as well.

## Self-Check: PASSED

- FOUND: d55bb6cf, 7ea80e11, 7d22a8f5 in HEAD history
- FOUND: `readonly checkout: string` in tools/evals/slim.ts; `export function buildPlugin` in tools/evals/stage.ts
