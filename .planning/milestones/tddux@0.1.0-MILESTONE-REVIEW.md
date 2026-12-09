# Round 1 triage (milestone tddux@0.1.0, numbered 0.0.3 when the round ran)

Deferred items go to tddux@0.1.1, the next milestone (Lars, 2026-12-09).

## Commit hashes after the 2026-12-09 reword

Lars, 2026-12-09, verbatim: "Reword and force-push". The phase 23.2.1 close commit had the subject
"docs(22.1): complete the phase and move to Phase 23"; `git filter-branch --msg-filter` gave it the subject below and
force-pushed the branch. Every commit from it to the branch head got a new hash with an identical tree. This record
and STATE.md quote the old hashes; this table maps them.

| Old | New | Subject |
|---|---|---|
| `9b69a578` | `dd6d1f5b` | docs(roadmap): put test-runner coverage for tddux-red in backlog 999.3 |
| `17079c36` | `44622c96` | docs: record the 0.1.0 renumbering and the Muir tiers in STATE |
| `30df9d80` | `6fe36628` | docs: start the upstream filing record for muirjs/muir |
| `d1c4406c` | `05c7e46b` | build(mutation): turn on Muir's extended and experimental mutators |
| `9a9d24d4` | `97560edb` | docs: number the next milestone tddux@0.1.1 |
| `c8752553` | `e94e4678` | chore(release)!: number the TDDux release 0.1.0 instead of 0.0.3 |
| `777889eb` | `71e4f4b1` | docs(23.2.1): record Lars's rulings on D-04, D-05 and D-06 |
| `f73e0992` | `2620a0da` | docs: record the tddux@0.0.3 milestone review round |
| `37d24cbe` | `39be3f96` | merge: bring the deterministic Windows hold in the template build test |
| `3cfab06e` | `aed9a326` | test(evals): hold the half-built folder as this process's working directory |
| `aff5e993` | `96516991` | merge: bring the Evals check fixes (Windows x64 SystemRoot, Node.js 22 event loop) |
| `a924f0b7` | `56c07da0` | test(evals): keep the event loop open while the slim tests wait |
| `1f219b8f` | `f1f1ffd1` | test(evals): start the tar-cannot-start child with a real SystemRoot |
| `5424804c` | `a5fef9e2` | revert(red-workspace): take routing case c10 back out of the corpus |
| `c177f87f` | `0ff49512` | test(red-workspace): pin the "tests for working code" ask to tddux-red |
| `3f390aab` | `141f821b` | docs(tddux): route an untested target to the refactor step in the shared seam |
| `1aef0bb2` | `6db2549d` | build(workspaces): run the sample compile check in both check scripts |
| `0723ab44` | `ed25bc5f` | fix(red-workspace): compile a test fence against the module fence it imports |
| `a78fd980` | `d1eb083c` | fix(evals): list the test files again, Stryker reads them from check |
| `5963a23d` | `972d7714` | docs: record the shared cycle reference and ATTRIBUTION.md in the changelog |
| `14eee9cd` | `1fac35b4` | docs: match the green step's test scope and Beck's publication year |
| `a2b46a2b` | `8dac7884` | docs(tddux): route pin requests to the red step in every routing table |
| `adcb7473` | `277b7070` | build(evals): run every test file by glob in the check script |
| `a1157e0f` | `d937818c` | ci(evals): run the evals check when workflows or PROJECT.md change |
| `ad6f7308` | `2fd0209f` | docs(23.2.1): complete the phase and move to the milestone close |

## Group 1 quality (opus medium) - nothing above minor
- Q8 check script lists 25 test files by hand: measured 25 listed = 25 on disk, so no file is skipped today; the risk is
  a future file left out. FIX (small): `node --test "*.test.ts"` -- batch with Q11.
- Q11 `&&node` missing space in the check script: cosmetic, FIX in the same commit.
- Q1-Q7, Q9, Q10, Q12 (split run-set.ts into spawn.ts, backend table, shared errorMessage, listSuites, reuse git(),
  isStubBinary reuse, slimRoot guard, isMain in stubs.ts, for...of style, mutate/seen sync): DEFER to tddux@0.1.1
  as harness maintainability debt. Price: none functional today; each change touches code at mutation 100 and needs a
  CI force run, so doing them now costs a mutation cycle per change at the milestone close.
- Q8 + Q11 FIXED: adcb7473 (glob loads 25/25 test files, measured with a no-match name pattern).

## Group 1 bug (opus medium) - nothing above minor
- F1 evals-check path filter missed .planning/PROJECT.md and the other workflows: confirmed, FIXED a1157e0f.
- F2 slim run folder keyed by run-set folder name, two checkouts could collide: DEFER 0.1.1. Price: only when two
  checkouts run the same run set at once (never done; runs are serialized by the heavy lock), would waste one paid run.
- F3 stageRef rename race: DEFER 0.1.1. Fails loudly before any spawn; no wrong result, no spend.
- F4 test code JSON.parse into declared types: DEFER 0.1.1 (cosmetic, test code only).
- F5 = Q11, fixed.
Pushed 2026-12-09; evals-check CI triggered on adcb7473.

## Group 3 docs (opus-medium) - nothing above minor
- D1 routing branch (a) pins clause missing in tpp, refactor, red-green-refactor.md: confirmed, FIXED a2b46a2b.
- D3 "tddux-tpp ranks among" Fake It etc.: confirmed (tpp never names them), FIXED a2b46a2b.
- D5 Beck year 2003 vs 2002, D6 "module it changed": FIXED 14eee9cd.
  Checks: tools/evals shipped-text set 254/254, check-skills OK, check-citations OK, check-rgr-routing GREEN + selftest GREEN.
  OWED: SKILL.md edit review (two thermos agent types + plugin-dev:skill-reviewer, memory rule) once slots free.
- D2 CLAUDE.md stale (tpp "coach", 0.1.0, CLAUDE_PLUGIN_ROOT only for hooks): FIX next (dev doc, not shipped).
- D4 tddux-red SKILL.md:96-132 long paragraph: DECLINE now -- wording was eval-tuned; a split needs a paid eval rerun.
  Deferred to 0.1.1 with that price.
- D7 CHANGELOG Removed entry (beck-tdd-by-example.md), ATTRIBUTION.md, red-green-refactor.md: FIX next.
- D8 plugin README install line: DEFER 0.1.1 (root README has it).
- D9 banned words in shipped text: the tidying.md one is Beck's named tidying `Extract helper` (upstream name, kept);
  the SKILL.md:224-226 one is the step-5 loop audit wording, eval-tuned and shipped in 0.0.2, not new: DECLINE; the
  one in refactoring-without-tests.md:23: cosmetic, batch with D10.
- D10 formatting, D11 primary-ask sentence: cosmetic, batch/decline.
- D2 resolved differently: CLAUDE.md sections are GSD-generated from PROJECT.md and research/STACK.md; fix at the
  source during milestone completion (PROJECT.md evolve + regenerate), not by hand.
- D7 FIXED 5963a23d (Changed entry: beck-tdd-by-example.md was renamed to red-green-refactor.md in 30b8835d, not removed).

## Correction to group 1
- Q8 was wrong: stryker.base.ts reads its test files from the check script (one source), so the glob (adcb7473)
  broke Evals mutation 48183780491 ("No test files match"). Restored the list a78fd980, kept the space. Q8 DECLINED
  with that evidence: the hand list is the single source both runners read.

## Group 2 bug (opus medium) - 1 major
- B1 major: tddux-red sample compile check failed at HEAD (TS2307 x2) and no check ran it: confirmed; FIXED 0723ab44
  (extractor writes a fence under the file name its first comment declares) + 1aef0bb2 (both workspaces' check
  scripts run extract-samples: red 10 modules, refactor 259, tsc --strict clean).
- B2 check-erasable-ts misses nested-paren decorators, tsx apostrophes: DEFER 0.1.1 (no shipped fence has them;
  quality G2 proposes replacing it with erasableSyntaxOnly in the samples tsconfig).
- B3 evasion ratchet does not fail on a closed evasion: DEFER 0.1.1. Price: the recorded open count can go stale.
- Open routing-gate evasions from quick task 260804-kvh (F2/OPEN-10 description ownership, F4/OPEN-12, F5 + M14b,
  OPEN-8b/8c/8e/8f, reviewer-B finding 1; the suite prints them as OPEN, matching its baseline): DEFER 0.1.1 with B3.
  Price: the gate cannot catch these edits to routing prose; the shipped text routes all corpus cases correctly.
  `.planning/.continue-here.md`, the 2026-08-04 handoff that listed them, is deleted (Lars's PR #3 review asked
  whether it could go); its other items are done (Phase 22 closed, quick task complete) or superseded (the metered
  rounds and the PR #3 hold).
- B4 check-evals.mjs (ASCII + email sweep over e2e prompts) not in check: DEFER 0.1.1; passes at HEAD.
- B5 cosmetics (isMain copy, PATH node, hygiene floor, stale selfcheck-red names): DEFER 0.1.1.
  Refactor `&&node` space FIXED 1aef0bb2.

## Group 2 quality (opus medium) - 4 "major" maintainability, no behaviour defect
- G1 run-e2e.mjs 1208 lines, arms defined in 4 places: DEFER 0.1.1. Price: an arm missing from buildCmd runs a paid
  e2e eval with no plugin and nothing reports it; e2e runs are dev-only and Lars-approved each time.
- G2 replace check-erasable-ts tokenizer with erasableSyntaxOnly: DEFER 0.1.1 (design change).
- G3 red checkers 1000-1300 lines, imperative, planning IDs in comments: DEFER 0.1.1.
- G4 refactor checker duplication into lib/catalog-walk.mjs: DEFER 0.1.1 (mostly older than this range).
- G5 cross-workspace copies without drift guard: stryker.base copies ARE guarded (stryker-base.test.ts); the rest
  DEFER 0.1.1.
- G6, G7: DEFER 0.1.1 (G7 regex over check script is the intended one-source design; brittle, as a78fd980 showed).
- G8 cosmetic, refactor space FIXED.

## Late-fix scoped review (round 2 on ad6f7308..HEAD)
- skill-reviewer: branch (a) agrees in all 4 copies; shared seam lacked the untested-target clause: FIXED 3f390aab.
- thermos bug: nothing above cosmetic (duplicate-name message wording, lowercase-only declared names): accepted.
- thermos quality: no check pins the pins clause: FIXED c177f87f (corpus case c10; measured: dropping the clause from
  tddux-tpp turns the gate RED); c10 also showed tddux-red's Doing-mode bullet did not name the ask (added) and
  evasion M12's anchor moved with it (22 caught / 8 open, unchanged). Other items cosmetic.

## BLOCKER found while reading CI: Evals check red since 6aa8ad6f (plan 23.2.1-08 merge)
- Last success 48087060432 on 82c8dd6a; every finished run since fails (ubuntu Node 22 + all windows jobs).
- A: stage.test.ts:222 status 134 on windows Node 22. B: slim.test.ts cancelledByParent ("event loop has already
  resolved") on Node 22 and windows. Local Node 26 Windows: slim.test.ts 60/60.
- Merge recipe read only the mutation runs, so it went unseen through plans 08-13 and the review fixes.
- Delegated root cause to opus-high in a worktree (findings: scratchpad/evals-check-rootcause.md).
- ROOT CAUSES (measured): A = the test gave its child a missing SystemRoot; official Node.js win-x64 aborts at
  startup (ncrypto CSPRNG assertion, 134) on all three windows jobs; the arm64 build does not, so local runs
  passed. B = realWait's unref'd interval (6fbd4e40, plan 09) left nothing on the loop while setTimeout was mocked;
  Node.js 22's runner cancels the file. Fixes 1f219b8f + a924f0b7 (test files only, no disables), proven by run
  48187714062 (3f390aab + fixes: 6/6 Check + 2/2 Workspace green). Merged aff5e993.
- C = my c10 corpus case needed a ported eval prompt; REVERTED 5424804c (pins-clause drift guard DEFER 0.1.1:
  needs a routing eval case c10 with prompt + graders and the port test's "nine" count raised).
- Mutation rows to re-confirm on aff5e993: t, b, g (test files changed); push-triggered runs pending.
- Process lesson: the per-plan merge recipe read only mutation runs; every merge should also read the Evals check.
- aff5e993 CI: Evals mutation 10/10 + Workspace mutation 4/4 at break 100; Evals check pull_request run green, push
  run failed windows Node 26 only: D = templates.test.ts:750 flake (a spawned child holds its cwd only after
  startup, so a fast build removed the folder; measured 3/3 with a probe). FIXED 3cfab06e (process.chdir holds it),
  proven by 3 full Evals check runs + Evals mutation 48193137511 at 100. Merged 37d24cbe.
- Cleanup: remote ci/evals-templates-flake, ci/milestone-evals-check, ci/milestone-evals-check-3f390aab deleted;
  fix worktree unregistered, its empty folder is held by a process (remove later).
- Running: CI on 37d24cbe; /security-review headless in D:/tmp/slim-claude-p/secrev-003 (result secrev-result.json);
  neutral scoped review of the three CI test fixes (scratchpad/ci-fix-review.md).

## Group 4 eval cases (thermos bug, opus low, sampled) - nothing above cosmetic
- check-cases 23 suites / 185 cases / 115 graders + fixtures OK; check-names 2826 files OK; no email-shaped tokens,
  no non-ASCII, no secrets; scaffold.sh files write files only, no network; max-0 graders paired with positive ones.
- Not checked: README/CHANGELOG suite list vs suites on disk.

## Group 5 open-code-review delegate pass (opus-medium) - nothing above minor, narrow read (~20 of 481 files)
- O1 stageRef rename race = group 1 F3, second independent sighting: still DEFER 0.1.1 (fails loudly before spawn,
  no wrong result, no spend; fix is to copy buildCaseTarget's keep-the-first branch).
- O2 .gitignore comments name retired scripts and planning IDs: DEFER 0.1.1 cosmetic.
- O3 root `planning` symlink (Typora convenience, 9-byte text file on Windows without core.symlinks): DEFER 0.1.1
  cosmetic; Lars added it on purpose (41f4b26d).
- Workflows, manifests, slim.ts delete guards clean; only approved gmail; old names only where 23.2 rulings allow.

Round 1 survivors: all fixed, declined with evidence, or deferred with price. Remaining blocker: Evals check CI.

## Security: security-audit:security-audit (opus-medium, focused) - no critical/high/medium; stayed on Opus 5.5
- S1 low: apply suites allow Edit/Write unscoped plus Bash(npm run:*), so a session under test can edit a script and
  run it: DEFER 0.1.1. Price: an eval session (the model under test, in a throwaway run folder under D:/tmp, each run
  Lars-approved) could run arbitrary commands with Lars's rights; changing suite.json now changes the eval inputs
  of runs already measured.
- S2 low: kata build/vitest run on the host; copyTemplate follows links, a symlink in a kata commit would copy host
  files: DEFER 0.1.1. Price: needs a malicious commit in a kata repo pinned by SHA that Lars controls.
- S3 low: workspace CI jobs run `npm ci` with install scripts (nx, fsevents): DEFER 0.1.1. Price: a compromised
  dependency release runs code in a job with a read-only token and no kept credentials; tools/evals already uses
  --ignore-scripts.
- S4 info: e2e-nx/run-e2e.mjs uses bypassPermissions and the full env; predates the milestone (d167d74e). Record.
- Email allowlist clean in files and in every author/committer field.
- /security-review on final head 37d24cbe (headless shared clone, one commit over c2b187d3, 2006 files): NO
  findings; claude-opus-5-5, 0 permission_denials, is_error false, 0.99 USD, session bbfc1b8d. Clone deleted.

## Owed before security
- Scoped review of the late fixes: SKILL.md + reference routing edits (a2b46a2b; two thermos agent types +
  plugin-dev:skill-reviewer per memory rule) and the extractor logic (0723ab44).
- Group 4 evals cases (sampled), open-code-review delegate-review, then security.
