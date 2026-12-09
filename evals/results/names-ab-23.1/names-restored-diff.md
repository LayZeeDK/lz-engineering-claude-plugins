# Names-restored tree: what differs from the shipped no-names text

The names arm of the 23.1 names A/B. Branch `eval/names-restored-23.1`, head
`3672f4ac5f51a5236fadf56e1383afd1af475953` (`chore(23.1-08): make the names-restored tree names-only`), on top of the
first build `a5b659b2` (`chore(23.1-08): names-restored lz-tdd tree for the names A/B`), whose parent is `8203c8a4`.
Plugin tree `3a3ee37d210bc6c7313cbf3a857d8d4ed686eee3`. The no-names arm is `aeea9b62`, plugin tree
`246ad1363aa5884c029282db1ef2ee07d0b0c6d8`, equal to `8203c8a4`'s. The branch is not merged anywhere and is never
shipped.

## How it was built

First build (`a5b659b2`): the name-removal commits of the 23.1 sweep were reverse-applied newest first
(`git apply -R --3way`), and every conflict was resolved by hand.

Review and fix (`3672f4ac`): a neutral reviewer read the `8203c8a4..a5b659b2` diff and found 13 changes that were not
source naming: restored titles and link texts, internal authoring terms (provenance callouts, owned/unowned access
tiers, an `Access tier` column), sentences that replaced the parent's wording and lost its detail, relabelled fields,
a duplicated IDE sentence, a `.planning/` link with a checker name, and a duplicated Node results bullet. The fix
commit restores the parent's text for each of those and only adds the source on top. The rule for every file: the
parent's wording, meaning, field labels, titles, link texts, columns and structure stay; a name, title, citation,
`Sources` section or `Source:` line is added beside them (an inline parenthetical, a trailing citation, or a plain
`Sources` list).

`git diff --name-only 8203c8a4 3672f4ac -- . ':(exclude)plugins/lz-tdd'` prints nothing: only `plugins/lz-tdd` differs.

## `git diff --stat 8203c8a4 3672f4ac`

```text
 plugins/lz-tdd/.claude-plugin/plugin.json          |  5 +-
 plugins/lz-tdd/references/red-green-refactor.md    | 42 +++++----
 plugins/lz-tdd/skills/lz-red/SKILL.md              |  9 +-
 .../skills/lz-red/references/anti-patterns.md      | 40 ++++++---
 plugins/lz-tdd/skills/lz-red/references/naming.md  | 11 ++-
 .../skills/lz-red/references/principle-backing.md  | 99 +++++++++++++---------
 .../references/test-structure-and-assertions.md    | 25 ++++--
 .../lz-red/references/testing-stance/README.md     |  6 ++
 .../references/testing-stance/functional-core.md   |  8 +-
 .../references/testing-stance/message-matrix.md    | 14 ++-
 .../references/testing-stance/seams-and-legacy.md  |  7 +-
 .../references/three-laws-and-test-selection.md    | 18 +++-
 .../references/vitest-typescript-mechanics.md      | 11 ++-
 plugins/lz-tdd/skills/lz-refactor/SKILL.md         | 14 +--
 .../references/extra-patterns-catalog/README.md    |  7 +-
 .../references/extra-patterns-catalog/factory.md   |  2 +-
 .../references/functional-catalog/README.md        | 10 ++-
 .../pattern-refactorings-catalog/README.md         | 15 +++-
 .../pattern-refactorings-catalog/compose-method.md |  2 +-
 .../replace-constructors-with-creation-methods.md  |  2 +-
 .../references/patterns-catalog/README.md          |  7 +-
 .../references/patterns-catalog/factory-method.md  |  3 +-
 .../references/patterns-catalog/singleton.md       |  3 +-
 .../skills/lz-refactor/references/principles.md    | 14 ++-
 .../references/refactoring-without-tests.md        | 10 ++-
 .../references/refactorings-catalog/README.md      |  4 +-
 .../lz-tdd/skills/lz-refactor/references/smells.md | 12 ++-
 ...lternative-classes-with-different-interfaces.md |  2 +
 .../references/smells/combinatorial-explosion.md   |  2 +
 .../references/smells/conditional-complexity.md    |  2 +
 .../references/smells/duplicated-code.md           |  2 +
 .../references/smells/indecent-exposure.md         |  2 +
 .../lz-refactor/references/smells/large-class.md   |  2 +
 .../lz-refactor/references/smells/lazy-element.md  |  2 +
 .../lz-refactor/references/smells/long-function.md |  2 +
 .../references/smells/oddball-solution.md          |  2 +
 .../references/smells/primitive-obsession.md       |  2 +
 .../references/smells/repeated-switches.md         |  2 +
 .../references/smells/shotgun-surgery.md           |  2 +
 .../skills/lz-refactor/references/tidying.md       | 11 ++-
 plugins/lz-tdd/skills/lz-tpp/SKILL.md              | 10 +--
 .../lz-tpp/references/fibonacci-worked-example.md  |  9 +-
 .../skills/lz-tpp/references/transformations.md    | 26 ++++--
 .../skills/lz-tpp/references/typescript-and-tco.md | 19 ++++-
 44 files changed, 355 insertions(+), 144 deletions(-)
```

## What was added, file by file

Paths below are relative to `plugins/lz-tdd/`. Every file keeps the parent's text; the list says what was added.

Plugin and shared reference:

- `.claude-plugin/plugin.json`: the plugin description names the TPP author and the two refactoring authors;
  keywords `gang-of-four`, `fowler` and `kerievsky` (`clean-code` stays dropped).
- `references/red-green-refactor.md`: the TDD book and author in the scope paragraph, inline citations on the
  green-bar paragraph (Fowler Ch. 4 and three Beck posts), "(Beck's)" on the two rules and the three ways, `Sources`.

lz-red:

- `SKILL.md`: the pointer label says the backing file names its sources; the testing-stance labels carry the author
  names in front of the parent's descriptions.
- `references/anti-patterns.md`: inline author tags on the anti-patterns, a Metz citation on the parent's sentence, a
  mock-objects-book parenthetical on the parent's counterpoint, `Sources`.
- `references/naming.md`: a trailing citation on the parent's Why label, `Sources`.
- `references/principle-backing.md`: the parent's `| Recommendation | Why |` table and contract, each Why cell ending
  in its source in parentheses, the positions list naming its four authors, `Sources`.
- `references/test-structure-and-assertions.md`, `references/three-laws-and-test-selection.md`,
  `references/vitest-typescript-mechanics.md`: author and book citations on the parent's sentences, `Sources`.
- `references/testing-stance/README.md`, `functional-core.md`, `message-matrix.md`, `seams-and-legacy.md`: author
  names beside the parent's terms, `Sources`.

lz-refactor:

- `SKILL.md`: the refactoring, pattern-refactoring, design-pattern and legacy-code authors named in parentheses on the
  parent's body text. Headings and the description line are the parent's, byte for byte.
- `references/principles.md`: the book and chapter in one added sentence, the TDD and tidying books named after the
  parent's link texts, an attribution section.
- `references/refactoring-without-tests.md`, `references/tidying.md`: the author and book in the scope, short
  possessives, `Sources`.
- `references/smells.md`: the two books in the scope, `Sources`.
- `references/smells/*.md` (12 leaves): a `Source:` line before "How to recognize"; the alias leaves keep their
  `*Aliases:*` field.
- `references/refactorings-catalog/README.md`: the book in the scope and the online-catalog note; the "Marker legend"
  and "Earlier names" labels are the parent's.
- `references/pattern-refactorings-catalog/README.md`, `compose-method.md`,
  `replace-constructors-with-creation-methods.md`: the book in the scope, the pattern authors named after the parent's
  "(not one of the 23 classic design patterns)" qualifier, `Sources` in the README.
- `references/patterns-catalog/README.md`, `factory-method.md`, `singleton.md`, `references/extra-patterns-catalog/README.md`,
  `factory.md`, `references/functional-catalog/README.md`: the pattern books named, `Sources`.

lz-tpp:

- `SKILL.md`: the TPP author named beside the parent's sentences.
- `references/fibonacci-worked-example.md`: citations to the Fibonacci TPP post and the original TPP post.
- `references/transformations.md`: "(TPP post)" and "(FibTPP post)" labels, citations on the parent's hedge sentence,
  `Sources`.
- `references/typescript-and-tco.md`: the compatibility-table credit, citations to the FibTPP post, `Sources`.

`ATTRIBUTION.md` is unchanged.

## Not restored

| Item | Why |
|---|---|
| The four skill descriptions | Must stay byte-identical across the arms, so the A/B measures the body text only (check below). |
| Titles, headings, link texts, field labels, columns | The parent's stay; the source is added beside them. |
| Provenance callouts, access tiers, the `Access tier` column, oracle and clean-room notes, review history | Internal authoring terms, not source names. |
| Sentences that replaced the parent's wording | The parent's sentence stays with a citation added. |
| Planning ids, `.planning/` links, checker names | Planning notes, not names. |
| The duplicated IDE sentence (principles.md) and Node results bullet with its Contents entry (typescript-and-tco.md) | Duplicates of text the parent already has elsewhere. |
| The verbatim quotations in `lz-tpp/references/transformations.md` | Verbatim text from a copyrighted source. |

## Descriptions check

`desc.mjs 8203c8a4 3672f4ac` (a scratch script that compares the `description` frontmatter of the four SKILL.md files
at two refs):

| Skill | Result |
|---|---|
| lz-red | identical (1544 chars) |
| lz-tpp | identical (1107 chars) |
| lz-refactor | identical (1562 chars) |
| lz-tdd-coach | identical (1390 chars) |

The whole frontmatter blocks of the four SKILL.md files are byte-identical to `8203c8a4` as well. The plugin
description in `plugin.json` differs (names); the skill listing reads the skill descriptions, not that field.

## Checkers on the names-restored tree (checkers unchanged)

Run with the branch checked out, 2026-12-01.

`node tools/evals/check-citations.ts`: exit 1, `[ERROR] 368 citation(s)` in 43 files. Every hit is an added name,
title, chapter or source label. Top files: `lz-red/references/principle-backing.md` 96,
`lz-red/references/anti-patterns.md` 21, `references/red-green-refactor.md` 21,
`lz-red/references/test-structure-and-assertions.md` 18, `lz-red/references/three-laws-and-test-selection.md` 16,
`lz-refactor/references/pattern-refactorings-catalog/README.md` 14. On the parent the same command prints
`[OK] no citations in 197 files`.

`node tools/evals/check-provenance.ts`: exit 1, `[ERROR] 32 planning note(s)`: 20 `## Sources` headings and 12
`Source:` lines (the smell leaves). No `.planning/` link, planning id or phase number is flagged.

`check-skills.ts` and `check-cases.ts` pass. The two workspace check steps pass on the tree, including the
cross-reference and dead-link checks (every added link resolves).

## Staging

`node tools/evals/eval.ts stage 3672f4ac5f51a5236fadf56e1383afd1af475953` exits 0 with
`dist/eval/3672f4ac5f51/lz-tdd-a4d3511199fe`.
