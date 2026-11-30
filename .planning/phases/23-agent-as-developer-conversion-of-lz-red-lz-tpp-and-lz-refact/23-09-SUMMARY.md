---
phase: 23-agent-as-developer-conversion-of-lz-red-lz-tpp-and-lz-refact
plan: 09
subsystem: evals
tags: [evals, templates, fixtures, gap-closure, gilded-rose]
status: complete
requires: []
provides:
  - "gilded-rose-ts-armed-green template (apply-loop)"
  - "gilded-rose-ts-conjured-red-green template (apply-lz-tpp, apply-lz-tpp-invoke)"
  - "gilded-rose-ts-green template (apply-lz-refactor, apply-lz-refactor-invoke)"
  - "template overlays applied before the arm; overlay lists"
affects: [23-12]
tech-stack:
  added: []
  patterns: ["recipe overlay as a string or an ordered list of folders, applied before the arm"]
key-files:
  created:
    - evals/lz-tdd-apply/overlays/placeholders-green/test/vitest/gilded-rose.spec.ts
    - evals/lz-tdd-apply/overlays/placeholders-green/test/jest/gilded-rose.spec.ts
    - evals/lz-tdd-apply/overlays/placeholders-green/test/mocha/gilded-rose.spec.ts
    - evals/lz-tdd-apply/overlays/golden-master-no-conjured/test/golden-master-text-test.ts
  modified:
    - tools/evals/templates.ts
    - tools/evals/templates.test.ts
    - tools/evals/grade.test.ts
    - evals/lz-tdd-apply/templates.json
    - evals/lz-tdd-apply/apply-loop/suite.json
    - evals/lz-tdd-apply/apply-lz-tpp/suite.json
    - evals/lz-tdd-apply/apply-lz-tpp-invoke/suite.json
    - evals/lz-tdd-apply/apply-lz-refactor/suite.json
    - evals/lz-tdd-apply/apply-lz-refactor-invoke/suite.json
decisions:
  - "Overlays go in before the arm, so an overlay can change what the approvals snapshot records"
  - "A recipe overlay is a string or a non-empty list; a string stays a string, so existing template folder names keep their hash"
  - "gilded-rose-ts-green stays unarmed like gilded-rose-ts, so the apply-lz-refactor fixture changes only by the placeholders; its first vitest run writes a snapshot that records today's Conjured behavior, which no refactor prompt touches"
metrics:
  duration: "about 60 minutes"
  completed: 2026-11-30
actuals:
  tokens: 5000
  tasks: 2
  commits: 7
plan_head_before: eaf8b5d35655239c6ef7fd3410a957ce8d836acc
plan_head_after: 89758ca8182e7833e2c899bad807096d638c2b93
---

# Phase 23 Plan 09: Green GildedRose templates for the re-run Summary

The apply-loop, apply-lz-tpp and apply-lz-refactor suites now run on GildedRose templates that are green apart from
the step's own test: the kata's `should foo` placeholders pass in all three runners, the armed snapshot holds no
Conjured item, and the harness applies overlays (now also ordered lists of folders) before it arms the snapshot.

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 | d8b98dd | feat(23-09): apply template overlays before the arm and accept overlay lists |
| 1 | ca1bbc7 | test(23-09): overlays that make the GildedRose kata green before any edit |
| 1 | 4b382f1 | feat(23-09): gilded-rose-ts-armed-green recipe with a placeholder blob |
| 1 | a0c4a76 | fix(23-09): pin the gilded-rose-ts-armed-green snapshot blob |
| 1 | 0cfa416 | test(23-09): run apply-loop on the gilded-rose-ts-armed-green template |
| 2 | 667b3fd | feat(23-09): gilded-rose-ts-conjured-red-green and gilded-rose-ts-green recipes |
| 2 | 89758ca | test(23-09): run the lz-tpp and lz-refactor apply suites on green templates |

Task 1 spans five commits because the plan requires them: `buildTemplate` reads overlays from HEAD, `template` refuses
uncommitted recipes, and the blob fix is its own commit.

## RED and GREEN test records (node:test, `node --test tools/evals/templates.test.ts`)

Cycle log: one test per cycle, each run alone before the change.

| # | Test | RED (run alone) | GREEN |
|---|------|-----------------|-------|
| 1 | an armed template copies its overlay in before the update run writes the snapshot | `fail 1`: AssertionError, expected `[ 'golden master\n' ]`, actual `[ null ]` (overlay file absent when `-u` ran) | overlay step moved above `arm(...)`; spec 17/17 pass |
| 2 | a recipe overlay may be a list of folders, copied in order before the arm, a later folder winning a shared path | `fail 1`: Error `... listed overlay must be a relative path of plain names, not ["overlays/a","overlays/b"]` | `Recipe.overlay` is `string \| readonly string[] \| null`; HEAD check and archive loop over the list; spec 18/18 pass. Refactor: Extract Function `overlayOf` |
| test-after | buildTemplate refuses ... a missing overlay before any install (list `['overlays/here','overlays/gone']`) | passed on first run: cycle 2's green already looped the HEAD check over the list | pins the refusal `overlay missing: commit evals/lz-tdd-apply/overlays/gone` with 0 installs |
| 3 | readTemplates refuses ... `overlay: []` | `fail 1`: AssertionError `Missing expected exception.` | empty list throws `must be a relative path or a non-empty list of them`; spec 18/18 pass |
| 4 | the committed templates.json pins ... (gilded-rose-ts-armed-green) | `fail 1`: key list lacked `gilded-rose-ts-armed-green` | recipe added; the pinned `gilded-rose-ts-armed-3e0085bfd0da-f724b921` folder-name assertion stays green |
| 5 | the committed templates.json pins ... (conjured-red-green, green) | `fail 1`: key list lacked the two recipes | two recipes added. Refactor: test title "three GildedRose recipes" renamed "six GildedRose recipes" |

## Template builds and green proofs (measured 2026-11-30, free, no model call)

Each proof ran on a copy below `D:/tmp/slim-claude-p/runs/proof-23-09/<name>` made with `copyTemplate`, using
`kataToolchain.vitest(copy, ['run', '--reporter=json', ...])`, `kataToolchain.run(copy, 'test:jest')` and
`kataToolchain.run(copy, 'test:mocha')`; each copy was deleted afterwards. No test ran inside a template folder.

| Template | Folder | Snapshot blob | vitest | Approvals snapshot | jest | mocha |
|----------|--------|---------------|--------|--------------------|------|-------|
| gilded-rose-ts-armed-green | `D:/tmp/slim-claude-p/templates/gilded-rose-ts-armed-green-3e0085bfd0da-e626385e` | `46cf244b1c8b23d3cd8bd002ce85678a66ae374d` | exit 0, 3 tests, 0 failed | no `Conjured` (before and after the run); positive control: the old armed snapshot has 31 `Conjured` lines | exit 0, `Tests: 3 passed, 3 total` | exit 0, `should foo` passes (check mark) |
| gilded-rose-ts-conjured-red-green | `.../gilded-rose-ts-conjured-red-green-3e0085bfd0da-8b41aabf` | `46cf244b1c8b...` (same; build's blob check passed) | exit 1, 4 tests, 1 failed: only `test/vitest/conjured.spec.ts`, `Conjured items lose two quality a day while before their sell-by date`, `expected 19 to be 18`; `proveRed` passed in the build | no `Conjured` | exit 0, 3 passed | exit 0, `should foo` passes (check mark) |
| gilded-rose-ts-green | `.../gilded-rose-ts-green-3e0085bfd0da-c7ffbad0` | unarmed | exit 0, 3 tests, 0 failed | absent in the template; the first run writes one (it records Conjured, as gilded-rose-ts does) | exit 0, 3 passed | exit 0, `should foo` passes (check mark) |

No jest or mocha failure occurred, so no deviation was recorded for them.

## Repointed suites

| Suite | Old target | New target |
|-------|-----------|------------|
| apply-loop | gilded-rose-ts-armed | gilded-rose-ts-armed-green |
| apply-lz-tpp | gilded-rose-ts-conjured-red | gilded-rose-ts-conjured-red-green |
| apply-lz-tpp-invoke | gilded-rose-ts-conjured-red | gilded-rose-ts-conjured-red-green |
| apply-lz-refactor | gilded-rose-ts | gilded-rose-ts-green |
| apply-lz-refactor-invoke | gilded-rose-ts | gilded-rose-ts-green |

apply-lz-red and apply-lz-red-invoke keep gilded-rose-ts-armed; the srvx suites keep srvx. The recipes gilded-rose-ts,
gilded-rose-ts-armed, gilded-rose-ts-conjured-red and srvx are byte-identical (`git diff` of templates.json shows only
added lines), so their template folder names do not change. No file under a `graders/` folder or `evals/fixtures/`
changed (D-09).

## Which rows become comparable again

A fixture change is not a grader change (D-09): no grader moves, so every grader reads the runs the same way. The rows
that 23-VERIFICATION "Measurement problems" marked not comparable become readable on the re-run: apply-lz-tpp and
apply-lz-tpp-invoke `green-line` (both models), apply-lz-refactor and apply-lz-refactor-invoke `edited-production`,
`ran-tests` and `refactor-line` (both models), and apply-loop `loop-lines` and `refactor-line` (both arms). The
baseline-22.1 and after-23 figures for those rows ran on the old fixtures, so each comparison with them carries the
fixture change as a stated confound: it is comparable in the verifier's sense (the baseline's coach-era text had no
stop rule that a pre-existing red test could trigger; Claude's reading, not measured), not a same-fixture comparison.
apply-lz-red, apply-lz-red-invoke and the srvx suites keep their fixtures; their after-23 rows stay as they are.

Measured proof beside each: apply-loop's template passes every test (vitest 0 of 3 failed, no Conjured in the
snapshot); apply-lz-tpp's template fails only `test/vitest/conjured.spec.ts` (1 of 4, on an assertion);
apply-lz-refactor's template passes every test (vitest 0 of 3 failed). All three: jest and mocha exit 0 with
`should foo` passing.

## Deviations from Plan

1. **[Process] lz-tdd skills read, not invoked.** The Skill tool reported `Unknown skill: lz-tdd:lz-red` in this
   agent, so the three SKILL.md files were read from `plugins/lz-tdd/skills/` and the cycle followed them.
2. **[Process] one test-after.** The plan asked to see the list-refusal case fail; cycle 2's green turned the HEAD
   check into a loop over the list, so that case passed on its first run. It is logged as a test-after pin.
3. **[Rule 2] empty overlay list refused.** The plan says `recipe()` accepts a non-empty array; an empty list is now
   refused, driven by its own red test (cycle 3).
4. **[Process] installs in this worktree.** `npm ci` ran in tools/evals (needed for `run check`) and, for the plan-level
   checks, in `.claude/skills/lz-red-workspace` and `.claude/skills/lz-refactor-workspace`; none of these
   `node_modules` existed or linked into the main checkout.

## Verification

- `node --test tools/evals/templates.test.ts tools/evals/grade.test.ts`: 42 tests, 0 fail.
- `npm --prefix tools/evals run check`: 203 tests, 0 fail; check-cases OK (20 suites, 170 cases); check-skills OK.
- `node tools/evals/eval.ts template <name>`: exit 0 for all three new templates.
- `rg -c '"target": "gilded-rose-ts-armed-green"' evals/lz-tdd-apply/apply-loop/suite.json`: 1.
- `rg -l '"target": "gilded-rose-ts-armed"' ... | wc -l`: 2. `rg -l '"target": "gilded-rose-ts-(conjured-red-green|green)"' ... | wc -l`: 4.
- `rg -c "'fixme'"` on placeholders-green and `rg -c -F Conjured` on the golden-master overlay: no match (exit 1).
- `node tools/evals/check-cases.ts`: exit 0.
- Plan-level checks (lz-red-workspace, lz-refactor-workspace, check-skills, `claude plugin validate . --strict`): see
  Self-Check.

## Known Stubs

None.
## Self-Check: PASSED

- Plan-level checks, run after a timing-sensitive heavy-lock slot of another session was released:
  `npm --prefix .claude/skills/lz-red-workspace run check` exit 0 (routing selfcheck 6/6);
  `npm --prefix .claude/skills/lz-refactor-workspace run check` exit 0; `node tools/evals/check-skills.ts` OK;
  `claude plugin validate . --strict` passed.
- All seven commits are reachable from HEAD; the four overlay files exist.
- The SUMMARY's only email-shaped token check (allowlist) and ASCII check found nothing outside the approved contact.
