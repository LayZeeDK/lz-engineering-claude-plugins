# Names-restored tree: what differs from the shipped no-names text

The names arm of the 23.1 names A/B. Branch `eval/names-restored-23.1`, one commit
`a5b659b2db66b957720a1cf8ac3f254f00d36f56` (`chore(23.1-08): names-restored lz-tdd tree for the names A/B`), parent
`8203c8a4`. Plugin tree `ce9fc3d4446a3504c03004873817b855af056127`. The no-names arm is `aeea9b62`, plugin tree
`246ad1363aa5884c029282db1ef2ee07d0b0c6d8`, equal to the parent's. The branch is not merged anywhere and is never
shipped.

## How it was built

The name-removal commits of the 23.1 sweep were reverse-applied newest first (`git apply -R --3way`), and every
conflict was resolved by hand. The rule for each hunk: names, citations, access tiers and `Sources` sections come back;
everything a non-name change did stays as at the parent (planning ids removed, field labels, folder and file renames,
reworded guidance, the four skill descriptions). Where a restored passage carried a planning id or an authoring note,
the id or the note was dropped and the name kept.

`git diff --name-only 8203c8a4 a5b659b2 -- . ':(exclude)plugins/lz-tdd'` prints nothing: only `plugins/lz-tdd` differs.

## `git diff --stat 8203c8a4 a5b659b2`

```text
 plugins/lz-tdd/.claude-plugin/plugin.json          |   5 +-
 plugins/lz-tdd/references/red-green-refactor.md    |  55 +++++----
 plugins/lz-tdd/skills/lz-red/SKILL.md              |   9 +-
 .../skills/lz-red/references/anti-patterns.md      |  58 ++++++---
 plugins/lz-tdd/skills/lz-red/references/naming.md  |  28 ++++-
 .../skills/lz-red/references/principle-backing.md  | 131 +++++++++++++--------
 .../references/test-structure-and-assertions.md    |  45 +++++--
 .../lz-red/references/testing-stance/README.md     |   6 +
 .../references/testing-stance/functional-core.md   |  12 +-
 .../references/testing-stance/message-matrix.md    |  24 +++-
 .../references/testing-stance/seams-and-legacy.md  |  15 ++-
 .../references/three-laws-and-test-selection.md    |  50 +++++---
 .../references/vitest-typescript-mechanics.md      |  31 ++++-
 plugins/lz-tdd/skills/lz-refactor/SKILL.md         |  54 ++++-----
 .../references/extra-patterns-catalog/README.md    |  15 ++-
 .../references/extra-patterns-catalog/factory.md   |   2 +-
 .../references/functional-catalog/README.md        |  49 ++++----
 .../pattern-refactorings-catalog/README.md         |  43 ++++---
 .../pattern-refactorings-catalog/compose-method.md |   2 +-
 .../introduce-null-object.md                       |   2 +-
 .../move-accumulation-to-collecting-parameter.md   |   2 +-
 .../replace-constructors-with-creation-methods.md  |   2 +-
 .../replace-type-code-with-class.md                |   2 +-
 .../references/patterns-catalog/README.md          |  13 +-
 .../references/patterns-catalog/factory-method.md  |   8 +-
 .../references/patterns-catalog/singleton.md       |   3 +-
 .../skills/lz-refactor/references/principles.md    |  12 +-
 .../references/refactoring-without-tests.md        |  23 ++--
 .../references/refactorings-catalog/README.md      |  40 +++----
 .../refactorings-catalog/return-modified-value.md  |   2 +-
 .../lz-tdd/skills/lz-refactor/references/smells.md |  59 ++++++----
 ...lternative-classes-with-different-interfaces.md |   2 +
 .../references/smells/combinatorial-explosion.md   |   2 +
 .../references/smells/conditional-complexity.md    |   2 +
 .../references/smells/duplicated-code.md           |   2 +
 .../references/smells/indecent-exposure.md         |   2 +
 .../lz-refactor/references/smells/large-class.md   |   2 +
 .../lz-refactor/references/smells/lazy-element.md  |   2 +-
 .../lz-refactor/references/smells/long-function.md |   2 +-
 .../references/smells/oddball-solution.md          |   2 +
 .../references/smells/primitive-obsession.md       |   2 +
 .../references/smells/repeated-switches.md         |   2 +-
 .../references/smells/shotgun-surgery.md           |   2 +-
 .../skills/lz-refactor/references/tidying.md       |  34 ++++--
 plugins/lz-tdd/skills/lz-tpp/SKILL.md              |  12 +-
 .../lz-tpp/references/fibonacci-worked-example.md  |  18 +--
 .../skills/lz-tpp/references/transformations.md    |  32 +++--
 .../skills/lz-tpp/references/typescript-and-tco.md |  32 +++--
 48 files changed, 634 insertions(+), 320 deletions(-)
```

## What was restored, file by file

Paths below are relative to `plugins/lz-tdd/`.

Plugin and shared reference:

- `.claude-plugin/plugin.json`: the plugin description names the TPP author and the two refactoring authors again;
  keywords `gang-of-four`, `fowler` and `kerievsky` are back (`clean-code` stays dropped).
- `references/red-green-refactor.md`: the old title naming the TDD book, the old scope paragraph, the access-tier
  callout, the author-named green-bar paragraph (in the parent's meaning), the "compresses ... paraphrased here" and
  "names three ways" attributions, and a `Sources` section.

lz-red:

- `SKILL.md`: the pointer label "Source-to-recommendation backing and owned/unowned access tiers:" and the
  testing-stance labels with author names in front of the parent's descriptions.
- `references/anti-patterns.md`: provenance callout, inline author tags on the anti-patterns, the counterpoint from
  the mock-objects book, `Sources`.
- `references/naming.md`: provenance callout, the naming author's possessive, the "Why (... owned; oracle-verified)"
  label, `Sources`.
- `references/principle-backing.md`: the table is `| Recommendation | Why | Source | Access tier |` again (the parent's
  Why column kept), the named positions list, `Sources`.
- `references/test-structure-and-assertions.md`, `references/three-laws-and-test-selection.md`: author and book names
  in the text, `Sources`.
- `references/vitest-typescript-mechanics.md`: author names; the parent's "retagged" wording became "the backing for
  this criterion in principle-backing.md"; `Sources`.
- `references/testing-stance/README.md`, `functional-core.md`, `message-matrix.md`, `seams-and-legacy.md`: provenance
  callouts, author names, `Sources`.

lz-refactor:

- `SKILL.md`: the refactoring, pattern-refactoring, design-pattern and legacy-code author names in the body and the
  headings. The description line is the parent's, byte for byte.
- `references/principles.md`: the title with book and chapter, the backing links naming the TDD author, the
  attribution section.
- `references/refactoring-without-tests.md`: the legacy-code author in the title and scope, the tier callout,
  `Sources`.
- `references/tidying.md`: the author in the title and scope, the callout, `Sources`.
- `references/smells.md`: title, scope, per-smell source tags, the section naming the pattern-refactoring book,
  `Sources`.
- `references/smells/*.md` (12 leaves): the `Source:` line.
- `references/refactorings-catalog/README.md`, `return-modified-value.md`: the book in the title, chapter headings,
  "1st-ed aliases", the provenance legend.
- `references/pattern-refactorings-catalog/README.md`: the book in the title, chapter headings, the qualifiers,
  `Sources`. The "Pattern" column header stays the parent's.
- Five pattern-refactoring leaves (`compose-method`, `introduce-null-object`,
  `move-accumulation-to-collecting-parameter`, `replace-type-code-with-class`,
  `replace-constructors-with-creation-methods`): the qualifier values naming the pattern books; the field labels stay
  the parent's.
- `references/patterns-catalog/README.md`, `factory-method.md`, `singleton.md`: the design-pattern book names,
  `Sources`.
- `references/extra-patterns-catalog/README.md`, `factory.md`: names, `Sources`.
- `references/functional-catalog/README.md`: the three book names and `Sources`; the folder references stay the
  parent's.

lz-tpp:

- `SKILL.md`: the TPP author's possessive, "source-sanctioned", "provenance", and the heuristic paragraph in the
  parent's meaning with "its author himself hedges it".
- `references/fibonacci-worked-example.md`: the attributions to the Fibonacci TPP post, "its provenance".
- `references/transformations.md`: the "(TPP post)" and "(FibTPP post)" labels and a `Sources` section.
- `references/typescript-and-tco.md`: "source-sanctioned", the `Sources` table-of-contents entry and section, the
  compatibility-table credit, the "author's own example" note; "quoted above" became "restated above".

`ATTRIBUTION.md` is unchanged. The access-tier column and the owned/unowned tier tags came back with the names, as
part of the same attribution text. The name parts of commits d5ae800f and d84e4970, which mixed names with other
changes, were restored too; their other changes stay as at the parent.

## Not restored, or not restored as it was

| Item | Why |
|---|---|
| The four skill descriptions | Must stay byte-identical across the arms, so the A/B measures the body text only (check below). |
| Field labels (`Pattern:`, the "Pattern" column, `Why` labels) | Changed by non-name commits; they stay as at the parent. |
| Planning ids and authoring notes (requirement ids, phase numbers, the copyright-handling sentence, re-attribution history, the principle-backing history section, the seams callout history) | Planning notes, not names; they came back with the reverted text and were removed again. `rg` for the id prefixes returns nothing in the tree. |
| The verbatim quotations in `lz-tpp/references/transformations.md` | Verbatim text from a copyrighted source; only the source labels and the `Sources` section came back. |
| The instrument-divergence paragraph in `lz-red/references/vitest-typescript-mechanics.md` | Removed by a non-name commit (c5025e72), so it stays out. |
| The `.planning/` link in the `Sources` section of `lz-refactor/references/functional-catalog/README.md` | Part of the restored `Sources` section; it points at an uncommitted path for a plugin user. The provenance check flags it. |

## Descriptions check

`desc.mjs 8203c8a4 a5b659b2` (a scratch script that compares the `description` frontmatter of the four SKILL.md files
at two refs):

| Skill | Result |
|---|---|
| lz-red | identical (1544 chars) |
| lz-tpp | identical (1107 chars) |
| lz-refactor | identical (1562 chars) |
| lz-tdd-coach | identical (1390 chars) |

The plugin description in `plugin.json` differs (restored names); the skill listing reads the skill descriptions, not
that field.

## Checkers on the names-restored tree (checkers unchanged)

Run with the branch checked out, 2026-12-01.

`node tools/evals/check-citations.ts`: exit 1, `[ERROR] 500 citation(s)` in 46 files. Every hit is a restored name,
title, chapter or source label. Top files: `lz-red/references/principle-backing.md` 109,
`lz-refactor/references/smells.md` 45, `lz-red/references/anti-patterns.md` 34, `lz-refactor/SKILL.md` 27,
`references/red-green-refactor.md` 26, `lz-refactor/references/pattern-refactorings-catalog/README.md` 26,
`lz-red/references/test-structure-and-assertions.md` 25. On the parent the same command prints
`[OK] no citations in 197 files`.

`node tools/evals/check-provenance.ts`: exit 1, `[ERROR] 33 planning note(s)` in 32 files: 20 `## Sources` headings,
12 `Source:` lines (the smell leaves) and 1 `.planning/` link (inside the functional-catalog `Sources` section). No
planning id or phase number is flagged.

`node tools/evals/check-skills.ts`: OK, 4 skills. `node tools/evals/check-cases.ts`: OK, 21 suites, 179 cases.

## Staging

`node tools/evals/eval.ts stage a5b659b2db66b957720a1cf8ac3f254f00d36f56` exits 0 with
`dist/eval/a5b659b2db66/lz-tdd-a4d3511199fe`; the staged copy carries the restored names (for example the lz-tpp
SKILL.md and `transformations.md`), and the aeea9b62 copy carries none outside `ATTRIBUTION.md`.
