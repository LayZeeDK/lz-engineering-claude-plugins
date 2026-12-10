import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkPrinciples, summaryLine } from './check-principles.ts';
import { type ReportLine, row, text } from './lib/report.ts';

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

test('importing check-principles.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-principles.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out principles.md has all eight topics', () => {
  const { lines, present } = checkPrinciples(repo);

  assert.deepEqual(lines.slice(0, 3), [
    text('FWL-03 Fowler Ch.2 principles topic check'),
    text(`  principles file: ${join(...referencesParts, 'principles.md')}`),
    text(''),
  ]);
  assert.deepEqual([failing(lines), lines.length, lines.at(-1), present], [[], 12, text(''), 8]);
  assert.equal(summaryLine(present, 0), 'SUMMARY: FWL-03 GREEN -- 8/8 Ch.2 topics present');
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
