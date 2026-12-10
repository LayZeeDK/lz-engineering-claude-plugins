import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkCrossrefs, summaryLine } from './check-crossrefs.ts';
import { type ReportLine, row, text } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const skillParts = ['plugins', 'tddux', 'skills', 'tddux-refactor'];
const referencesParts = [...skillParts, 'references'];
const pluginReferencesParts = ['plugins', 'tddux', 'references'];
const catalog = join(...referencesParts, 'refactorings-catalog');
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-crossrefs-'));

after(() => rmSync(root, { recursive: true, force: true }));

function failing(lines: readonly ReportLine[]): ReportLine[] {
  return lines.filter((line) => line.kind === 'row' && !line.ok);
}

// A copy of the skill and the plugin-wide references with each named file (relative to the references folder)
// changed; returns the copy's repository root.
function copyWith(edits: Readonly<Record<string, (text: string) => string>>): string {
  const copy = mkdtempSync(join(root, 'repo-'));
  const references = join(copy, ...referencesParts);

  cpSync(join(repo, ...skillParts), join(copy, ...skillParts), { recursive: true });
  cpSync(join(repo, ...pluginReferencesParts), join(copy, ...pluginReferencesParts), { recursive: true });
  Object.entries(edits).forEach(([file, edit]) => {
    const before = readFileSync(join(references, file), 'utf8');
    const changed = edit(before);

    assert.notEqual(changed, before, `the edit to ${file} changed nothing`);
    writeFileSync(join(references, file), changed);
  });

  return copy;
}

const appendTo = (file: string, added: string): Record<string, (text: string) => string> => ({ [file]: (t) => `${t}\n${added}\n` });

test('importing check-crossrefs.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-crossrefs.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out references resolve every link and every inverse pair is mutual', () => {
  const { lines, counts } = checkCrossrefs(repo);

  assert.deepEqual(lines.slice(0, 3), [
    row(true, 'scan floor -- every core catalog contributes source files', ''),
    text('Cross-reference consistency check (phase-gate; full at 07-10)'),
    text(`  references dir: ${join(...referencesParts)}`),
  ]);
  assert.deepEqual([failing(lines), counts.unresolved, counts.selfRefs, counts.oneSided, lines.at(-1)], [[], 0, 0, 0, text('')]);
  assert.ok(counts.links > 500, `only ${String(counts.links)} links`);
  assert.ok(counts.inverseLinks > 10, `only ${String(counts.inverseLinks)} inverse links`);
  assert.deepEqual(lines.slice(-4), [
    text(`  [INFO] cross-links checked -- ${String(counts.links)} link(s), 0 unresolved`),
    text('  [INFO] self-referential links -- 0 found'),
    text(`  [INFO] inverse-of pairs -- ${String(counts.inverseLinks)} inverse link(s), 0 one-sided`),
    text(''),
  ]);
  assert.equal(summaryLine(counts, 0), `SUMMARY: cross-refs GREEN -- ${String(counts.links)} link(s) resolve, ${String(counts.inverseLinks)} inverse pair-link(s) mutual, no self-refs`);
});

test('a plain copy matches the checked-out tree', () => {
  assert.deepEqual(checkCrossrefs(copyWith({})), checkCrossrefs(repo));
});

test('summaryLine gives the RED line with each count', () => {
  assert.equal(
    summaryLine({ links: 9, unresolved: 2, selfRefs: 3, inverseLinks: 4, oneSided: 1 }, 6),
    'SUMMARY: cross-refs RED -- 6 check(s) FAILED (2 unresolved, 3 self-ref, 1 one-sided inverse)',
  );
});

test('a link to a missing file fails as target file not found', () => {
  const { lines, counts } = checkCrossrefs(copyWith(appendTo('refactorings-catalog/extract-variable.md', 'See [gone](gone.md).')));
  const base = checkCrossrefs(repo).counts;

  assert.deepEqual(failing(lines), [row(false, 'extract-variable.md -> gone.md', 'target file not found')]);
  assert.deepEqual([counts.links, counts.unresolved], [base.links + 1, 1]);
});

test('a link whose anchor matches no heading fails, and a duplicate heading resolves with a -1 suffix', () => {
  const copy = copyWith({
    'refactorings-catalog/split-loop.md': (t) => `${t}\n## Dup Heading\n\n## Dup Heading\n`,
    'refactorings-catalog/extract-variable.md': (t) =>
      `${t}\n[a](split-loop.md#dup-heading) [b](split-loop.md#dup-heading-1) [c](split-loop.md#dup-heading-2) [d](split-loop.md#no-such-heading)\n`,
  });

  assert.deepEqual(failing(checkCrossrefs(copy).lines), [
    row(false, 'extract-variable.md -> split-loop.md#dup-heading-2', 'anchor does not resolve'),
    row(false, 'extract-variable.md -> split-loop.md#no-such-heading', 'anchor does not resolve'),
  ]);
});

test('a leaf linking its own file is a self-reference', () => {
  const { lines, counts } = checkCrossrefs(copyWith(appendTo('refactorings-catalog/extract-variable.md', 'See [me](extract-variable.md#motivation).')));

  assert.deepEqual([failing(lines), counts.selfRefs, counts.unresolved], [[row(false, 'self-referential link in extract-variable.md', '-> extract-variable.md#motivation')], 1, 0]);
});

test('a principles.md link checks the file only: a missing hub fails, an unknown anchor into it does not', () => {
  const { lines } = checkCrossrefs(
    copyWith(appendTo('refactorings-catalog/extract-variable.md', '[p](../principles.md#no-such-heading) [q](../nested/principles.md#x)')),
  );

  assert.deepEqual(failing(lines), [row(false, 'extract-variable.md -> ../nested/principles.md', 'principles hub not found')]);
});

test('an inverse-of link without a link back is one-sided', () => {
  const { lines, counts } = checkCrossrefs(copyWith(appendTo('refactorings-catalog/extract-variable.md', 'Inverse of [Inline Function](inline-function.md).')));
  const base = checkCrossrefs(repo).counts;

  assert.deepEqual(failing(lines), [row(false, 'inverse-of not mutual: extract-variable -> inline-function', 'inline-function does not declare the inverse back')]);
  assert.deepEqual([counts.inverseLinks, counts.oneSided], [base.inverseLinks + 1, 1]);
  assert.deepEqual(lines.at(-2), text(`  [INFO] inverse-of pairs -- ${String(base.inverseLinks + 1)} inverse link(s), 1 one-sided`));
});

test('an inverse line between leaves of other catalogs, or a plain line, records no inverse edge', () => {
  const base = checkCrossrefs(repo).counts;
  const { lines, counts } = checkCrossrefs(
    copyWith({
      ...appendTo('refactorings-catalog/extract-variable.md', 'See [Inline Function](inline-function.md).'),
      ...appendTo('smells/long-function.md', 'Inverse of [Inline Function](../refactorings-catalog/inline-function.md).'),
    }),
  );

  assert.deepEqual([failing(lines), counts.inverseLinks], [[], base.inverseLinks]);
});

test('a missing listed source and an empty core catalog fail ahead of the header', () => {
  const copy = copyWith({});

  rmSync(join(copy, ...referencesParts, 'tidying.md'));
  rmSync(join(copy, ...referencesParts, 'functional-catalog'), { recursive: true });

  const { lines } = checkCrossrefs(copy);

  assert.deepEqual(lines.slice(0, 3), [
    row(false, 'listed source file exists', join(...referencesParts, 'tidying.md')),
    row(false, 'scan floor -- every core catalog contributes source files', 'empty: functional-catalog'),
    text('Cross-reference consistency check (phase-gate; full at 07-10)'),
  ]);
});

test('the fixtures above rest on extract-variable declaring Inline Variable as its inverse', () => {
  assert.ok(readFileSync(join(repo, catalog, 'extract-variable.md'), 'utf8').includes('Inverse of [Inline Variable](inline-variable.md)'));
});
