import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkPrinciples, summaryLine } from './check-principles.ts';
import { formatLine, type ReportLine, row, text } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const referencesParts = ['plugins', 'tddux', 'skills', 'tddux-refactor', 'references'];
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-principles-'));

after(() => rmSync(root, { recursive: true, force: true }));

function failing(lines: readonly ReportLine[]): ReportLine[] {
  return lines.filter((line) => line.kind === 'row' && !line.ok);
}

// A repository root holding principles.md changed by edit, or none when edit is null.
function copyWith(edit: ((text: string) => string) | null): string {
  const copy = mkdtempSync(join(root, 'repo-'));
  const references = join(copy, ...referencesParts);

  mkdirSync(references, { recursive: true });

  if (edit !== null) {
    const before = readFileSync(join(repo, ...referencesParts, 'principles.md'), 'utf8');
    const changed = edit(before);

    assert.notEqual(changed, before, 'the edit to principles.md changed nothing');
    writeFileSync(join(references, 'principles.md'), changed);
  }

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

test('importing check-principles.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-principles.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out principles.md prints a PASS row for each of the eight topics', () => {
  const { lines, present } = checkPrinciples(repo);

  assert.deepEqual(lines.map(formatLine), [
    'FWL-03 Fowler Ch.2 principles topic check',
    `  principles file: ${join(...referencesParts, 'principles.md')}`,
    '',
    '  [PASS] definition of refactoring',
    '  [PASS] two hats',
    '  [PASS] rule of three',
    '  [PASS] preparatory refactoring',
    '  [PASS] comprehension refactoring',
    '  [PASS] litter-pickup refactoring',
    '  [PASS] performance',
    '  [PASS] YAGNI',
    '',
  ]);
  assert.equal(present, 8);
  assert.equal(summaryLine(present, 0), 'SUMMARY: FWL-03 GREEN -- 8/8 Ch.2 topics present');
});

test('the entry prints every line and the GREEN summary, and exits 0', () => {
  const { lines, present } = checkPrinciples(repo);
  const { status, stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-principles.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [0, [...lines.map(formatLine), summaryLine(present, 0), ''].join('\n')]);
});

test('the entry in a repository without principles.md prints every line and the RED summary, and exits 1', () => {
  const copy = entryCopy(root, 'check-principles.ts');
  const { status, stdout } = spawnSync(process.execPath, [join(copy, ...entryParts, 'check-principles.ts')], { encoding: 'utf8' });

  assert.deepEqual(
    [status, stdout],
    [
      1,
      [
        'FWL-03 Fowler Ch.2 principles topic check',
        `  principles file: ${join(...referencesParts, 'principles.md')}`,
        '',
        '  [FAIL] principles.md exists -- not found',
        '',
        'SUMMARY: FWL-03 RED -- principles.md absent',
        '',
      ].join('\n'),
    ],
  );
});

test('summaryLine gives the RED line for absent topics and for an absent file', () => {
  assert.equal(summaryLine(6, 2), 'SUMMARY: FWL-03 RED -- 6/8 Ch.2 topics present, 2 absent');
  assert.equal(summaryLine(null, 1), 'SUMMARY: FWL-03 RED -- principles.md absent');
});

test('a topic token on no line fails its row', () => {
  const { lines, present } = checkPrinciples(copyWith((t) => t.replace(/yagni/gi, 'ya-gni')));

  assert.deepEqual([failing(lines), present], [[row(false, 'YAGNI', 'topic token absent')], 7]);
});

test('a phrase split across two lines does not count', () => {
  const { lines } = checkPrinciples(copyWith((t) => t.replace(/two hats/gi, 'two\nhats')));

  assert.deepEqual(failing(lines), [row(false, 'two hats', 'topic token absent')]);
});

test('an absent principles.md fails the exists row and checks no topic', () => {
  const { lines, present } = checkPrinciples(copyWith(null));

  assert.deepEqual([lines.slice(3), present], [[row(false, 'principles.md exists', 'not found'), text('')], null]);
});

test('the real tree and a plain copy agree', () => {
  const copy = copyWith(null);

  cpSync(join(repo, ...referencesParts, 'principles.md'), join(copy, ...referencesParts, 'principles.md'));
  assert.deepEqual(checkPrinciples(copy), checkPrinciples(repo));
});
