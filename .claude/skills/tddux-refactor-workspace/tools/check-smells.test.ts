import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkSmells, summaryLine } from './check-smells.ts';
import { formatLine, type ReportLine, row, text } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const referencesParts = ['plugins', 'tddux', 'skills', 'tddux-refactor', 'references'];
const smellsDir = join(...referencesParts, 'smells');
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-smells-'));
const cueLabel = 'smells.md carries a recognize-by cue per linked smell (co-occurrence)';

after(() => rmSync(root, { recursive: true, force: true }));

function failing(lines: readonly ReportLine[]): ReportLine[] {
  return lines.filter((line) => line.kind === 'row' && !line.ok);
}

// A copy of the references folder with each named file (relative to it) changed; returns the copy's repository root.
function copyWith(edits: Readonly<Record<string, (text: string) => string>>): string {
  const copy = mkdtempSync(join(root, 'repo-'));
  const references = join(copy, ...referencesParts);

  cpSync(join(repo, ...referencesParts), references, { recursive: true });
  Object.entries(edits).forEach(([file, edit]) => {
    const before = readFileSync(join(references, file), 'utf8');
    const changed = edit(before);

    assert.notEqual(changed, before, `the edit to ${file} changed nothing`);
    writeFileSync(join(references, file), changed);
  });

  return copy;
}

const entryParts = ['.claude', 'skills', 'ws', 'tools'];

// A repository holding only the entry, tools/lib and is-main.ts, so the entry finds no references.
function entryCopy(parent: string, entry: string): string {
  const copy = mkdtempSync(join(parent, 'entry-'));
  const tools = join(copy, ...entryParts);

  cpSync(join(import.meta.dirname, 'lib'), join(tools, 'lib'), { recursive: true });
  cpSync(join(import.meta.dirname, entry), join(tools, entry));
  cpSync(join(repo, 'tools', 'evals', 'is-main.ts'), join(copy, 'tools', 'evals', 'is-main.ts'));
  writeFileSync(join(copy, 'package.json'), '{"type":"module"}\n');

  return copy;
}

test('importing check-smells.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-smells.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

const smellNames = [
  'Mysterious Name',
  'Duplicated Code',
  'Long Function',
  'Long Parameter List',
  'Global Data',
  'Mutable Data',
  'Divergent Change',
  'Shotgun Surgery',
  'Feature Envy',
  'Data Clumps',
  'Primitive Obsession',
  'Repeated Switches',
  'Loops',
  'Lazy Element',
  'Speculative Generality',
  'Temporary Field',
  'Message Chains',
  'Middle Man',
  'Insider Trading',
  'Large Class',
  'Alternative Classes with Different Interfaces',
  'Data Class',
  'Refused Bequest',
  'Comments',
];
const patternDirected = ['Conditional Complexity', 'Indecent Exposure', 'Combinatorial Explosion', 'Oddball Solution'];

test('the checked-out smells print a PASS row for every smell, pattern-directed smell and index check', () => {
  const { lines, present } = checkSmells(repo);

  assert.deepEqual(lines.map(formatLine), [
    'FWL-02 smell taxonomy check (smell-leaf model)',
    `  smells dir: ${smellsDir}`,
    '  smell leaves found: 28',
    '',
    ...smellNames.map((name) => `  [PASS] ${name}`),
    ...patternDirected.map((name) => `  [PASS] pattern-directed smell ${name}`),
    `  [PASS] ${cueLabel}`,
    '  [PASS] smells.md links all 24 smell leaves',
    '',
  ]);
  assert.equal(present, 24);
  assert.equal(summaryLine(present, 0), 'SUMMARY: FWL-02 GREEN -- 24/24 smell leaves with contract + navigation index');
});

test('the entry prints every line and the GREEN summary, and exits 0', () => {
  const { lines, present } = checkSmells(repo);
  const { status, stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-smells.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [0, [...lines.map(formatLine), summaryLine(present, 0), ''].join('\n')]);
});

test('the entry in a repository without the references prints every line and the RED summary, and exits 1', () => {
  const copy = entryCopy(root, 'check-smells.ts');
  const { status, stdout } = spawnSync(process.execPath, [join(copy, ...entryParts, 'check-smells.ts')], { encoding: 'utf8' });

  assert.deepEqual(
    [status, stdout],
    [
      1,
      [
        'FWL-02 smell taxonomy check (smell-leaf model)',
        `  smells dir: ${smellsDir}`,
        '  smell leaves found: 0',
        '',
        ...smellNames.map((name) => `  [FAIL] ${name} -- 0 leaves found`),
        ...patternDirected.map((name) => `  [FAIL] pattern-directed smell ${name} -- 0 leaves (expected exactly 1)`),
        '  [FAIL] smells.md index exists -- not found',
        '',
        'SUMMARY: FWL-02 RED -- 0/24 smell leaves, 29 check(s) FAILED',
        '',
      ].join('\n'),
    ],
  );
});

test('summaryLine gives the RED line when a check failed', () => {
  assert.equal(summaryLine(23, 2), 'SUMMARY: FWL-02 RED -- 23/24 smell leaves, 2 check(s) FAILED');
});

test('a plain copy matches the checked-out tree', () => {
  assert.deepEqual(checkSmells(copyWith({})), checkSmells(repo));
});

test('a renamed smell heading leaves its name without a leaf and is on neither list', () => {
  const { lines, present } = checkSmells(copyWith({ 'smells/feature-envy.md': (t) => t.replace('# Feature Envy\n', '# Feature Jealousy\n') }));

  assert.deepEqual(
    [failing(lines), present],
    [[row(false, 'Feature Envy', '0 leaves found'), row(false, 'unknown smell leaf heading: Feature Jealousy', `${join(smellsDir, 'feature-envy.md')} is on neither smell list`)], 23],
  );
});

test('a renamed pattern-directed smell heading fails its row by count', () => {
  const { lines } = checkSmells(copyWith({ 'smells/oddball-solution.md': (t) => t.replace('# Oddball Solution\n', '# Odd Solution\n') }));

  assert.deepEqual(failing(lines), [
    row(false, 'pattern-directed smell Oddball Solution', '0 leaves (expected exactly 1)'),
    row(false, 'unknown smell leaf heading: Odd Solution', `${join(smellsDir, 'oddball-solution.md')} is on neither smell list`),
  ]);
});

test('a second leaf for a smell fails both lists by count', () => {
  const copy = copyWith({});

  cpSync(join(copy, smellsDir, 'loops.md'), join(copy, smellsDir, 'loops-copy.md'));
  cpSync(join(copy, smellsDir, 'indecent-exposure.md'), join(copy, smellsDir, 'indecent-exposure-copy.md'));

  const { lines, present } = checkSmells(copy);

  assert.deepEqual(
    [failing(lines), present],
    [[row(false, 'Loops', '2 leaves (expected exactly 1)'), row(false, 'pattern-directed smell Indecent Exposure', '2 leaves (expected exactly 1)')], 23],
  );
});

test('a leaf with two level-1 headings fails before the header and has no name', () => {
  const { lines } = checkSmells(copyWith({ 'smells/loops.md': (t) => `${t}\n# Extra\n` }));

  assert.deepEqual(lines[0], row(false, 'smell leaf loops.md has exactly one level-1 heading', 'found 2'));
  assert.deepEqual(failing(lines), [lines[0], row(false, 'Loops', '0 leaves found')]);
});

test('a leaf missing its contract parts lists each one', () => {
  const { lines } = checkSmells(
    copyWith({
      'smells/feature-envy.md': (t) =>
        t.replace(/^## Candidate refactorings\r?\n/m, '').replace(/^Recognize by:/m, 'Spot by:').replace(/\]\(\.\.\/refactorings-catalog\//g, '](../elsewhere/'),
    }),
  );

  assert.deepEqual(failing(lines), [row(false, 'Feature Envy', 'missing: Recognize by: line; ## Candidate refactorings; no candidate-refactoring links')]);
});

test('a pattern-directed leaf is held to the same contract', () => {
  const { lines } = checkSmells(copyWith({ 'smells/oddball-solution.md': (t) => t.replace(/^## Candidate refactorings\r?\n/m, '') }));

  assert.deepEqual(failing(lines), [row(false, 'pattern-directed smell Oddball Solution', 'missing: ## Candidate refactorings')]);
});

test('candidate links to a missing leaf or an unknown anchor fail, and a leaf file not named by its slug fails', () => {
  const copy = copyWith({
    'smells/feature-envy.md': (t) =>
      `${t}\n- [A](../refactorings-catalog/no-such-leaf.md)\n- [B](../pattern-refactorings-catalog/move-embellishment-to-decorator.md#nope)\n- [C](../refactorings-catalog/move-function.md#move-function)\n`,
  });

  cpSync(join(copy, smellsDir, 'loops.md'), join(copy, smellsDir, 'loop.md'));
  rmSync(join(copy, smellsDir, 'loops.md'));

  assert.deepEqual(failing(checkSmells(copy).lines), [
    row(false, 'Feature Envy', 'missing: unresolved candidates: ../refactorings-catalog/no-such-leaf.md (missing), ../pattern-refactorings-catalog/move-embellishment-to-decorator.md#nope (anchor)'),
    row(false, 'Loops', 'missing: filename loop.md != loops.md'),
  ]);
});

test('an index row without a recognize-by cue, or a leaf the index does not link, fails its index row', () => {
  const { lines } = checkSmells(
    copyWith({
      'smells.md': (t) =>
        t
          .replace(/Recognize by: (.*\(\[leaf\]\(smells\/loops\.md\)\))/, 'Spot: $1')
          .replace(/\(\[leaf\]\(smells\/feature-envy\.md\)\)/, '(leaf)'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, cueLabel, `1 linked row(s) without a recognize-by cue: Spot: ${lineOf('loops')} ([leaf](smells/loops.md))`),
    row(false, 'smells.md links all 24 smell leaves', '23/24; missing: feature-envy'),
  ]);
});

test('near misses that still pass: a cue above the first row or right after the last link, spaced headings, an empty anchor', () => {
  const { lines } = checkSmells(
    copyWith({
      'smells.md': (t) =>
        `Recognize by: a cue on the first line\n${t}`
          .replace(/^Recognize by: (.*\(\[leaf\]\(smells\/mysterious-name\.md\)\))$/m, 'Spot: $1')
          .replace(/\n\n### Duplicated Code\n\n(Recognize by: .*) (\(\[leaf\]\(smells\/duplicated-code\.md\)\))/, '\n$1\n### Duplicated Code\n$2'),
      'smells/loops.md': (t) =>
        `${t
          .replace(/^Recognize by: /m, 'Recognize by:  ')
          .replace(/^## Candidate refactorings\n\n/m, '##  Candidate refactorings  \n')}\n- [D](../refactorings-catalog/move-function.md##)\n`,
    }),
  );

  assert.deepEqual(failing(lines), []);
});

test('index rows without their own cue are listed trimmed and joined, a cue split across lines or on the next row does not count', () => {
  const { lines } = checkSmells(
    copyWith({
      'smells.md': (t) =>
        t
          .replace(/^Recognize by: (.*) \(\[leaf\]\(smells\/loops\.md\)\)$/m, '  Spot: $1 ([leaf](smells/loops.md#loops))  \nRecognize by: a cue below the link')
          .replace(/^Recognize by: (.*) \(\[leaf\]\(smells\/feature-envy\.md\)\)$/m, 'Spot: $1 Recognize\n by: ([leaf](smells/feature-envy.md))'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, cueLabel, `2 linked row(s) without a recognize-by cue: by: ([leaf](smells/feature-envy.md)) | Spot: ${lineOf('loops')} ([leaf](smells/loops.md#loops))`),
  ]);
});

test('a selector and a heading that start mid-line, a heading with a suffix and an empty selector at the end fail', () => {
  const { lines } = checkSmells(
    copyWith({
      'smells/long-function.md': (t) =>
        `${t
          .replace(/^Recognize by:/m, 'x Recognize by:')
          .replace(/^## Candidate refactorings$/m, 'x ## Candidate refactorings\n## Candidate refactoringsZ')}\n- [Z](../refactorings-catalog/no-such-leaf.md)\nRecognize by:\n`,
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Long Function', 'missing: Recognize by: line; ## Candidate refactorings; unresolved candidates: ../refactorings-catalog/no-such-leaf.md (missing)'),
  ]);
});

test('an index without smell links, or no index, fails', () => {
  const noLinks = checkSmells(copyWith({ 'smells.md': (t) => t.replace(/\]\(smells\//g, '](leaves/') })).lines;
  const copy = copyWith({});

  rmSync(join(copy, ...referencesParts, 'smells.md'));

  assert.deepEqual(failing(noLinks), [
    row(false, cueLabel, 'no smell-leaf links found'),
    row(false, 'smells.md links all 24 smell leaves', `0/24; missing: ${['mysterious-name', 'duplicated-code', 'long-function', 'long-parameter-list', 'global-data', 'mutable-data', 'divergent-change', 'shotgun-surgery', 'feature-envy', 'data-clumps', 'primitive-obsession', 'repeated-switches', 'loops', 'lazy-element', 'speculative-generality', 'temporary-field', 'message-chains', 'middle-man', 'insider-trading', 'large-class', 'alternative-classes-with-different-interfaces', 'data-class', 'refused-bequest', 'comments'].join(', ')}`),
  ]);
  assert.deepEqual(failing(checkSmells(copy).lines), [row(false, 'smells.md index exists', 'not found')]);
});

test('a missing smells folder fails every name', () => {
  const { lines, present } = checkSmells(mkdtempSync(join(root, 'empty-')));

  assert.deepEqual([failing(lines).length, lines[2], present], [29, text('  smell leaves found: 0'), 0]);
});

// The recognize-by text of the Loops row in the checked-out index.
function lineOf(slug: string): string {
  const index = readFileSync(join(repo, ...referencesParts, 'smells.md'), 'utf8');
  const cue = new RegExp(`Recognize by: (.*) \\(\\[leaf\\]\\(smells/${slug}\\.md\\)\\)`).exec(index)?.[1];

  assert.ok(cue !== undefined, `no Recognize by line for ${slug}`);

  return cue;
}
