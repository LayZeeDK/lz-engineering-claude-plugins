import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkSmells, summaryLine } from './check-smells.ts';
import { type ReportLine, row, text } from './lib/report.ts';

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

test('importing check-smells.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-smells.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out smells have every leaf, contract and index row', () => {
  const { lines, present } = checkSmells(repo);

  assert.deepEqual(lines.slice(0, 4), [
    text('FWL-02 smell taxonomy check (smell-leaf model)'),
    text(`  smells dir: ${smellsDir}`),
    text('  smell leaves found: 28'),
    text(''),
  ]);
  assert.deepEqual(lines.slice(-3), [row(true, cueLabel, ''), row(true, 'smells.md links all 24 smell leaves', ''), text('')]);
  assert.deepEqual([failing(lines), lines.length, present], [[], 35, 24]);
  assert.equal(summaryLine(present, 0), 'SUMMARY: FWL-02 GREEN -- 24/24 smell leaves with contract + navigation index');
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
