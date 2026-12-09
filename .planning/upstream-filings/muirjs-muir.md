# Upstream filing record: muirjs/muir

Drafts and observations for the `@muirjs/*` packages this repository uses (`proteus-js`, `proteus-node`,
`proteus-node-test`, `siryn-node-test`, `madrox-node-test`, all 0.0.2). Lars, 2026-12-09, verbatim: "Collect feedback
in an upstream filing record on any Muir issues or observations, especially on extended and experimental mutators."
Nothing here is filed; Lars files from this record when he chooses.

## Observations

### O1: published versions have no git tags

- **Seen:** 2026-12-09, local clone `D:\projects\github\muirjs\muir` at `541bb446 chore(release): publish`.
- **What:** `git tag -l '*proteus-js*' '*proteus-node@*'` lists nothing, so the source of an installed version such as
  `@muirjs/proteus-js@0.0.2` cannot be checked out by tag. Reading the README at the release meant probing the
  installed package instead.
- **Suggestion:** tag each release (`@muirjs/<package>@<version>`), as Lerna and Changesets publish flows do.

## Extended and experimental mutators

Measured by turning on `{ extended: true, experimental: true }` for `muirProteusNodeMutators` and
`muirProteusJsMutators` in the three `stryker.config.ts` files (branch `ci/muir-tiers`, commit `0ac0cd01`; Evals
mutation run 48252803403, Workspace mutation run 48252807990).

### E1: workspaces (two small script sets, 363 and 801 src mutants)

- **Measured:** against run 48188621969 (defaults plus `MuirProteusJsNumericLiteral`), the src configs went from 362
  to 363 and 797 to 801 mutants. All 5 new mutants are `MuirProteusJsAssignmentStatement`: 4 killed, 1 timeout.
  No opt-in or experimental `MuirProteusNode*` mutator produced a mutant on this code. Score stays 100.
- **Observation:** the CI log of the Stryker run has no line naming the opt-in and experimental mutators that are on
  (the proteus READMEs describe such a line for some packages). A reader of a CI log cannot tell which tiers ran
  without opening the config. Not checked: whether 0.0.2 prints it at all, or prints it somewhere the job log drops.

### E2: tools/evals (about 2,100 Muir mutants over nine src shards plus test code)

- **Measured:** the new mutators added `MuirProteusJsAssignmentStatement` 6 (3 killed, 2 timeout, 1 compile error),
  `MuirProteusNodeListenerOnce` 1 (survived), and on the opt-in side `MuirProteusNodeEventName` 2, `ReturnAwait` 1,
  `TimerDelay` 4 and `ExitCode` 11, all killed or timed out (some of these are defaults; the report does not mark tiers).
- **The one survivor is equivalent:** `run-set.ts:603`, `child.on('error', ...)` to `child.once('error', ...)` on a
  `ChildProcess` whose code never calls `child.kill()` or `child.send()` (it stops the process tree by pid). Node emits
  a second `error` on a child only when one of those fails, so `once` behaves the same. Handled with a one-line
  disable that gives the reason.
- **Suggestion for `MuirProteusNodeListenerOnce`:** skip `error` listeners on a `ChildProcess` when the file never
  calls `.kill(` or `.send(` on that binding, or document this as an expected equivalent survivor. Its README already
  reports 7 equivalents of 12 survivors on one repository; this is one more data point from a second repository.
- **Signal so far:** the experimental `MuirProteusJsAssignmentStatement` found no weak check here (all 11 mutants over
  both measurements were detected), which is a data point for its promotion row in the README.
