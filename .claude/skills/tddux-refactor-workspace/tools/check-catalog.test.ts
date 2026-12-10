import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkCatalog, summaryLine } from './check-catalog.ts';
import { type ReportLine, row, text } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const catalogParts = ['plugins', 'tddux', 'skills', 'tddux-refactor', 'references', 'refactorings-catalog'];
const shown = (file: string): string => join(...catalogParts, file);
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-catalog-'));

after(() => rmSync(root, { recursive: true, force: true }));

function failing(lines: readonly ReportLine[]): ReportLine[] {
  return lines.filter((line) => line.kind === 'row' && !line.ok);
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
test('importing check-catalog.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-catalog.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out catalog has all 62 refactorings and no failing row', () => {
  const { lines, present } = checkCatalog(repo);

  assert.deepEqual(lines.slice(0, 4), [
    text('FWL-01 refactorings catalog completeness + per-leaf contract check (62-scope)'),
    text(`  catalog dir: ${join(...catalogParts)}`),
    text('  leaf files found: 62'),
    text(''),
  ]);
  assert.deepEqual([failing(lines), lines.at(-1), present], [[], text(''), 62]);
  assert.equal(summaryLine(present, 0), 'SUMMARY: FWL-01 GREEN -- 62/62 refactorings present with contract fields + provenance');
});

test('summaryLine gives the RED line when a check failed', () => {
  assert.equal(summaryLine(61, 3), 'SUMMARY: FWL-01 RED -- 61/62 present, 3 check(s) FAILED');
});

test('a renamed leaf heading leaves its name without a leaf and is an unknown heading', () => {
  const { lines, present } = checkCatalog(copyWith({ 'extract-function.md': (t) => t.replace('# Extract Function\n', '# Extract Functions\n') }));

  assert.deepEqual(
    [failing(lines), present],
    [[row(false, 'Extract Function', '0 leaves found'), row(false, 'unknown leaf heading: Extract Functions', shown('extract-function.md'))], 61],
  );
});

test('two leaves with one heading fail that name, and the second leaf is counted', () => {
  const copy = copyWith({});

  cpSync(join(copy, ...catalogParts, 'split-loop.md'), join(copy, ...catalogParts, 'split-loop-copy.md'));

  const { lines, present } = checkCatalog(copy);

  assert.deepEqual([failing(lines), lines[2], present], [[row(false, 'Split Loop', '2 leaves (expected exactly 1)')], text('  leaf files found: 63'), 61]);
});

test('a leaf with two level-1 headings fails before the header and has no name', () => {
  const { lines } = checkCatalog(copyWith({ 'extract-variable.md': (t) => `${t}\n# Extra\n` }));

  assert.deepEqual(failing(lines), [
    row(false, 'leaf extract-variable.md has exactly one level-1 heading', 'found 2'),
    row(false, 'Extract Variable', '0 leaves found'),
  ]);
  assert.deepEqual(lines[0], row(false, 'leaf extract-variable.md has exactly one level-1 heading', 'found 2'));
});

test('a leaf without ## Mechanics fails its contract row', () => {
  const { lines } = checkCatalog(copyWith({ 'extract-variable.md': (t) => t.replace(/^## Mechanics\r?\n/m, '') }));

  assert.deepEqual(failing(lines), [row(false, 'Extract Variable', 'missing: ## Mechanics')]);
});

test('a leaf whose Use-when line differs from its README row fails the mirror check', () => {
  const { lines } = checkCatalog(copyWith({ 'extract-variable.md': (t) => t.replace('Use when: an expression is hard to read', 'Use when: an expression is hard to parse') }));

  assert.deepEqual(failing(lines), [row(false, 'Extract Variable', 'missing: Use-when not mirrored in README row')]);
});

test('a leaf without a README row fails the mirror check', () => {
  const { lines } = checkCatalog(copyWith({ 'README.md': (t) => t.replace(/^.*\(extract-variable\.md\).*\r?\n/m, '') }));

  assert.deepEqual(failing(lines), [row(false, 'Extract Variable', 'missing: no README index row')]);
});

test('a leaf carrying a scaffold phrase fails', () => {
  const { lines } = checkCatalog(copyWith({ 'extract-variable.md': (t) => `${t}\nTODO: finish the example.\n` }));

  assert.deepEqual(failing(lines), [row(false, 'Extract Variable', 'missing: scaffolding phrase /\\bTODO\\b/')]);
});

test('the web-only marker is required on Return Modified Value and refused elsewhere, and web-example everywhere', () => {
  const { lines } = checkCatalog(
    copyWith({
      'return-modified-value.md': (t) => t.replace('*Marker: `[web-only]`.', '*Marker: none.'),
      'extract-variable.md': (t) => `${t}\nSee [web-only] and [web-example].\n`,
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Extract Variable', 'missing: unexpected [web-only] marker; unexpected [web-example] marker'),
    row(false, 'Return Modified Value', 'missing: [web-only] marker'),
  ]);
});

test('a leaf whose file name is not its slug, or whose Example has no ts/js fence, fails', () => {
  const copy = copyWith({ 'split-loop.md': (t) => t.replace(/```(ts|typescript|js|javascript)\b/g, '```text') });

  cpSync(join(copy, ...catalogParts, 'split-phase.md'), join(copy, ...catalogParts, 'split-phases.md'));
  rmSync(join(copy, ...catalogParts, 'split-phase.md'));

  const { lines } = checkCatalog(copy);

  assert.deepEqual(failing(lines), [
    row(false, 'Split Loop', 'missing: ts/js fence in ## Example'),
    row(false, 'Split Phase', 'missing: filename split-phases.md != split-phase.md'),
  ]);
});

test('a missing catalog folder fails every name', () => {
  const { lines, present } = checkCatalog(mkdtempSync(join(root, 'empty-')));

  assert.deepEqual([failing(lines).length, lines[2], present], [62, text('  leaf files found: 0'), 0]);
});
