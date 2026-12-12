import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkExtraPatterns, summaryLine } from './check-extra-patterns.ts';
import { failureCount, formatLine, type ReportLine, row, text } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const catalogParts = ['plugins', 'tddux', 'skills', 'tddux-refactor', 'references', 'extra-patterns-catalog'];
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-extra-patterns-'));

after(() => rmSync(root, { recursive: true, force: true }));

function failing(lines: readonly ReportLine[]): ReportLine[] {
  return lines.filter((line) => line.kind === 'row' && !line.ok);
}

// A repository holding only the named entries, tools/lib and is-main.ts, so the entries find no catalog.
function entryCopy(parent: string, entries: readonly string[]): string {
  const copy = mkdtempSync(join(parent, 'entry-'));
  const tools = join(copy, '.claude', 'skills', 'ws', 'tools');

  cpSync(join(import.meta.dirname, 'lib'), join(tools, 'lib'), { recursive: true });
  entries.forEach((entry) => cpSync(join(import.meta.dirname, entry), join(tools, entry)));
  cpSync(join(repo, 'tools', 'evals', 'is-main.ts'), join(copy, 'tools', 'evals', 'is-main.ts'));
  writeFileSync(join(copy, 'package.json'), '{"type":"module"}\n');

  return copy;
}

function entryIn(copy: string, entry: string): string {
  return join(copy, '.claude', 'skills', 'ws', 'tools', entry);
}

// A copy of the catalog with each named file changed; returns the copy's repository root.
function copyWith(edits: Readonly<Record<string, (text: string) => string>>): string {
  const copy = mkdtempSync(join(root, 'repo-'));
  const catalog = join(copy, ...catalogParts);

  cpSync(join(repo, ...catalogParts), catalog, { recursive: true });
  Object.entries(edits).forEach(([file, edit]) => {
    const before = readFileSync(join(catalog, file), 'utf8');
    const changed = edit(before);

    assert.notEqual(changed, before, `the edit to ${file} changed nothing`);
    writeFileSync(join(catalog, file), changed);
  });

  return copy;
}

// An import is not a run: importing the entry prints nothing and sets no exit code.
test('importing check-extra-patterns.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-extra-patterns.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out extra-patterns catalog has all 5 patterns and no failing row', () => {
  const { lines, present } = checkExtraPatterns(repo);

  assert.deepEqual(lines.map(formatLine), [
    'XTR-01 extra-patterns catalog completeness + per-leaf contract check (5-scope)',
    `  catalog dir: ${join(...catalogParts)}`,
    '  leaf files found: 5',
    '',
    '  [PASS] Null Object',
    '  [PASS] Factory',
    '  [PASS] Creation Method',
    '  [PASS] Composed Method',
    '  [PASS] Collecting Parameter',
    '',
  ]);
  assert.equal(present, 5);
  assert.equal(summaryLine(present, 0), 'SUMMARY: XTR-01 GREEN -- 5/5 extra patterns present with 5-section contract');
});

test('the entry prints every line and the GREEN summary, and exits 0', () => {
  const { lines, present } = checkExtraPatterns(repo);
  const { status, stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-extra-patterns.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [0, [...lines.map(formatLine), summaryLine(present, 0), ''].join('\n')]);
});

test('the entry in a repository without the catalog prints every line and the RED summary, and exits 1', () => {
  const copy = entryCopy(root, ['check-extra-patterns.ts']);
  const { lines, present } = checkExtraPatterns(copy);
  const { status, stdout } = spawnSync(process.execPath, [entryIn(copy, 'check-extra-patterns.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [1, [...lines.map(formatLine), summaryLine(present, failureCount(lines)), ''].join('\n')]);
});

test('summaryLine gives the RED line when a check failed', () => {
  assert.equal(summaryLine(4, 2), 'SUMMARY: XTR-01 RED -- 4/5 present, 2 check(s) FAILED');
});

test('a renamed leaf heading leaves its name without a leaf and is an unknown heading', () => {
  const { lines, present } = checkExtraPatterns(copyWith({ 'null-object.md': (t) => t.replace('# Null Object\n', '# Nil Object\n') }));

  assert.deepEqual(
    [failing(lines), present],
    [[row(false, 'Null Object', '0 leaves found'), row(false, 'unknown leaf heading: Nil Object', join(...catalogParts, 'null-object.md'))], 4],
  );
});

test('two leaves with one heading fail that name, and a leaf with two headings fails before the header', () => {
  const copy = copyWith({ 'factory.md': (t) => `${t}\n# Extra\n` });

  cpSync(join(copy, ...catalogParts, 'composed-method.md'), join(copy, ...catalogParts, 'composed-method-copy.md'));

  const { lines, present } = checkExtraPatterns(copy);

  assert.deepEqual(
    [failing(lines), lines[0], present],
    [
      [
        row(false, 'leaf factory.md has exactly one level-1 heading', 'found 2'),
        row(false, 'Factory', '0 leaves found'),
        row(false, 'Composed Method', '2 leaves (expected exactly 1)'),
      ],
      row(false, 'leaf factory.md has exactly one level-1 heading', 'found 2'),
      3,
    ],
  );
});

test('a leaf missing a contract section, or whose Consequences is empty, fails its row', () => {
  const { lines } = checkExtraPatterns(
    copyWith({
      'null-object.md': (t) => t.replace(/^## Intent\r?\n/m, ''),
      'factory.md': (t) => t.replace(/^(## Consequences\r?\n)[\s\S]*?(?=^## )/m, '$1\n'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Null Object', 'missing: ## Intent'),
    row(false, 'Factory', 'missing: ## Consequences empty (needs >=1 content line)'),
  ]);
});

test('a leaf missing its README row, or whose first Applicability line differs from it, fails the mirror check', () => {
  const { lines } = checkExtraPatterns(
    copyWith({
      'README.md': (t) => t.replace(/^.*\(null-object\.md\).*\r?\n/m, ''),
      'factory.md': (t) => t.replace(/^(## Applicability\r?\n+)(\S)/m, '$1Rarely: $2'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Null Object', 'missing: no README index row'),
    row(false, 'Factory', 'missing: Applicability first line not mirrored in README row'),
  ]);
});

test('a wrong file name, a missing ts fence and a scaffold phrase each fail', () => {
  const copy = copyWith({
    'null-object.md': (t) => t.replace(/```(ts|typescript)\b/g, '```text'),
    'factory.md': (t) => `${t}\nTODO: finish.\n`,
  });

  cpSync(join(copy, ...catalogParts, 'creation-method.md'), join(copy, ...catalogParts, 'creation-methods.md'));
  rmSync(join(copy, ...catalogParts, 'creation-method.md'));

  const { lines } = checkExtraPatterns(copy);

  assert.deepEqual(failing(lines), [
    row(false, 'Null Object', 'missing: ts fence in ## Example'),
    row(false, 'Factory', 'missing: scaffolding phrase /\\bTODO\\b/'),
    row(false, 'Creation Method', 'missing: filename creation-methods.md != creation-method.md'),
  ]);
});

const contractHeading = /^## (Intent|Applicability|Consequences|Example|Related patterns)$/gm;

test('a section after other text or with a longer name fails, and only a matching Applicability line needs a README row', () => {
  const { lines } = checkExtraPatterns(
    copyWith({
      'factory.md': (t) => t.replace(contractHeading, 'x ## $1\n## $1s'),
      'README.md': (t) => t.replace(/^.*\(factory\.md\).*\r?\n/m, ''),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Factory', 'missing: ## Intent; ## Applicability; ## Consequences; ## Example; ## Related patterns; ts fence in ## Example'),
  ]);
});

test('extra whitespace around a section name passes, and the first Applicability line is read whole and trimmed', () => {
  const { lines } = checkExtraPatterns(
    copyWith({
      'null-object.md': (t) => t.replace(contractHeading, '##  $1  ').replace(/^(##  Applicability  \n+)(\S)/m, '$1. $2'),
      'creation-method.md': (t) => t.replace(/^(## Applicability\n+.*)$/m, '$1  '),
      'README.md': (t) => `${t}\n| [Creation Method](creation-method.md) | listed again |\n`,
    }),
  );

  assert.deepEqual(failing(lines), [row(false, 'Null Object', 'missing: Applicability first line not mirrored in README row')]);
});

test('a missing catalog folder fails every name', () => {
  const { lines, present } = checkExtraPatterns(mkdtempSync(join(root, 'empty-')));

  assert.deepEqual([failing(lines).length, lines[2], present], [5, text('  leaf files found: 0'), 0]);
});
