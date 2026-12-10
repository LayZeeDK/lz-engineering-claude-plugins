import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkCrossrefs, summaryLine } from './check-crossrefs.ts';
import { formatLine, type ReportLine, row, text } from './lib/report.ts';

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

// The six catalogs, in the order the scan floor names them, and the five listed sources.
const coreCatalogs = ['refactorings-catalog', 'pattern-refactorings-catalog', 'patterns-catalog', 'extra-patterns-catalog', 'functional-catalog', 'smells'];
const listed = [
  [...skillParts, 'SKILL.md'],
  [...referencesParts, 'principles.md'],
  [...pluginReferencesParts, 'red-green-refactor.md'],
  [...referencesParts, 'tidying.md'],
  [...referencesParts, 'refactoring-without-tests.md'],
];

// The checked-out tree's source files: every catalog leaf below the six folders, smells.md and the five listed files.
function sourceFileCount(): number {
  const leaves = coreCatalogs.flatMap((name) =>
    readdirSync(join(repo, ...referencesParts, name), { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.md') && basename(file).toLowerCase() !== 'readme.md'),
  );

  return leaves.length + 1 + listed.length;
}

const appendTo =(file: string, added: string): Record<string, (text: string) => string> => ({ [file]: (t) => `${t}\n${added}\n` });

test('importing check-crossrefs.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-crossrefs.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

// The counts move with every edit to the references, so the real-tree leg reads them from the result; the small
// repositories below pin them.
test('the checked-out references print the floor row and the three INFO lines, and no failure', () => {
  const { lines, counts } = checkCrossrefs(repo);

  assert.deepEqual(lines.map(formatLine), [
    '  [PASS] scan floor -- every core catalog contributes source files',
    'Cross-reference consistency check (phase-gate; full at 07-10)',
    `  references dir: ${join(...referencesParts)}`,
    `  source files: ${String(sourceFileCount())}`,
    '',
    `  [INFO] cross-links checked -- ${String(counts.links)} link(s), 0 unresolved`,
    '  [INFO] self-referential links -- 0 found',
    `  [INFO] inverse-of pairs -- ${String(counts.inverseLinks)} inverse link(s), 0 one-sided`,
    '',
  ]);
  assert.deepEqual([counts.unresolved, counts.selfRefs, counts.oneSided], [0, 0, 0]);
  assert.ok(counts.links > 500, `only ${String(counts.links)} links`);
  assert.ok(counts.inverseLinks > 10, `only ${String(counts.inverseLinks)} inverse links`);
  assert.equal(summaryLine(counts, 0), `SUMMARY: cross-refs GREEN -- ${String(counts.links)} link(s) resolve, ${String(counts.inverseLinks)} inverse pair-link(s) mutual, no self-refs`);
});

test('the entry prints every line and the GREEN summary, and exits 0', () => {
  const { lines, counts } = checkCrossrefs(repo);
  const { status, stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-crossrefs.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [0, [...lines.map(formatLine), summaryLine(counts, 0), ''].join('\n')]);
});

test('the entry in a repository without the references prints every line and the RED summary, and exits 1', () => {
  const copy = entryCopy(root, 'check-crossrefs.ts');
  const { status, stdout } = spawnSync(process.execPath, [join(copy, ...entryParts, 'check-crossrefs.ts')], { encoding: 'utf8' });

  assert.deepEqual(
    [status, stdout],
    [
      1,
      [
        ...listed.map((parts) => `  [FAIL] listed source file exists -- ${join(...parts)}`),
        `  [FAIL] scan floor -- every core catalog contributes source files -- empty: ${coreCatalogs.join(', ')}`,
        'Cross-reference consistency check (phase-gate; full at 07-10)',
        `  references dir: ${join(...referencesParts)}`,
        '  source files: 0',
        '',
        '  [INFO] cross-links checked -- 0 link(s), 0 unresolved',
        '  [INFO] self-referential links -- 0 found',
        '  [INFO] inverse-of pairs -- 0 inverse link(s), 0 one-sided',
        '',
        'SUMMARY: cross-refs RED -- 6 check(s) FAILED (0 unresolved, 0 self-ref, 0 one-sided inverse)',
        '',
      ].join('\n'),
    ],
  );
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

test('a link whose anchor matches no heading fails, a duplicate heading resolves with a -1 suffix, and an empty anchor is not checked', () => {
  const copy = copyWith({
    'refactorings-catalog/split-loop.md': (t) => `${t}\n## Dup Heading\n\n## Dup Heading\n`,
    'refactorings-catalog/extract-variable.md': (t) =>
      `${t}\n[a](split-loop.md#dup-heading) [b](split-loop.md#dup-heading-1) [c](split-loop.md#dup-heading-2) [d](split-loop.md#no-such-heading) [e](split-loop.md##)\n`,
  });
  const { lines, counts } = checkCrossrefs(copy);

  assert.deepEqual(failing(lines), [
    row(false, 'extract-variable.md -> split-loop.md#dup-heading-2', 'anchor does not resolve'),
    row(false, 'extract-variable.md -> split-loop.md#no-such-heading', 'anchor does not resolve'),
  ]);
  assert.equal(counts.unresolved, 2);
});

test('a repository with only smells.md and principles.md counts their sources and links exactly', () => {
  const copy = mkdtempSync(join(root, 'small-'));

  mkdirSync(join(copy, ...referencesParts), { recursive: true });
  writeFileSync(join(copy, ...referencesParts, 'smells.md'), 'See [p](principles.md).\n');
  writeFileSync(join(copy, ...referencesParts, 'principles.md'), '# P\n');

  assert.deepEqual(checkCrossrefs(copy).lines.map(formatLine), [
    ...listed.filter((parts) => parts.at(-1) !== 'principles.md').map((parts) => `  [FAIL] listed source file exists -- ${join(...parts)}`),
    `  [FAIL] scan floor -- every core catalog contributes source files -- empty: ${coreCatalogs.join(', ')}`,
    'Cross-reference consistency check (phase-gate; full at 07-10)',
    `  references dir: ${join(...referencesParts)}`,
    '  source files: 2',
    '',
    '  [INFO] cross-links checked -- 1 link(s), 0 unresolved',
    '  [INFO] self-referential links -- 0 found',
    '  [INFO] inverse-of pairs -- 0 inverse link(s), 0 one-sided',
    '',
  ]);
});

test('a leaf linking its own file is a self-reference', () => {
  const { lines, counts } = checkCrossrefs(copyWith(appendTo('refactorings-catalog/extract-variable.md', 'See [me](extract-variable.md#motivation).')));

  assert.deepEqual([failing(lines), counts.selfRefs, counts.unresolved], [[row(false, 'self-referential link in extract-variable.md', '-> extract-variable.md#motivation')], 1, 0]);
});

test('a principles.md link checks the file only: a missing hub fails, an unknown anchor into it does not', () => {
  const { lines, counts } = checkCrossrefs(
    copyWith(appendTo('refactorings-catalog/extract-variable.md', '[p](../principles.md#no-such-heading) [q](../nested/principles.md#x)')),
  );

  assert.deepEqual(failing(lines), [row(false, 'extract-variable.md -> ../nested/principles.md', 'principles hub not found')]);
  assert.deepEqual([counts.unresolved, lines.at(-4)], [1, text(`  [INFO] cross-links checked -- ${String(counts.links)} link(s), 1 unresolved`)]);
});

test('an inverse-of link without a link back is one-sided', () => {
  const { lines, counts } = checkCrossrefs(copyWith(appendTo('refactorings-catalog/extract-variable.md', 'Inverse of [Inline Function](inline-function.md).')));
  const base = checkCrossrefs(repo).counts;

  assert.deepEqual(failing(lines), [row(false, 'inverse-of not mutual: extract-variable -> inline-function', 'inline-function does not declare the inverse back')]);
  assert.deepEqual([counts.inverseLinks, counts.oneSided], [base.inverseLinks + 1, 1]);
  assert.deepEqual(lines.at(-2), text(`  [INFO] inverse-of pairs -- ${String(base.inverseLinks + 1)} inverse link(s), 1 one-sided`));
});

test('an inverse line between leaves of other catalogs or out of the catalog, or a plain line, records no inverse edge', () => {
  const base = checkCrossrefs(repo).counts;
  const { lines, counts } = checkCrossrefs(
    copyWith({
      ...appendTo('refactorings-catalog/extract-variable.md', 'See [Inline Function](inline-function.md).\nInverse of [Long Function](../smells/long-function.md).'),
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
