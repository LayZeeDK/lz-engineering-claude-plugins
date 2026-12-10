import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkBacking, summaryLine } from './check-backing.ts';
import { formatLine, type ReportLine, row } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const referencesParts = ['plugins', 'tddux', 'skills', 'tddux-refactor', 'references'];
const pluginReferencesParts = ['plugins', 'tddux', 'references'];
const backing = [
  [pluginReferencesParts, 'red-green-refactor.md'],
  [referencesParts, 'tidying.md'],
  [referencesParts, 'refactoring-without-tests.md'],
] as const;
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-backing-'));

after(() => rmSync(root, { recursive: true, force: true }));

function failing(lines: readonly ReportLine[]): ReportLine[] {
  return lines.filter((line) => line.kind === 'row' && !line.ok);
}

// A repository root holding the three backing references, each named file changed by its edit, or left out when its
// edit is null.
function copyWith(edits: Readonly<Record<string, ((text: string) => string) | null>>): string {
  const copy = mkdtempSync(join(root, 'repo-'));

  backing.forEach(([parts, name]) => {
    const edit = edits[name];

    mkdirSync(join(copy, ...parts), { recursive: true });

    if (edit === null) {
      return;
    }

    const before = readFileSync(join(repo, ...parts, name), 'utf8');
    const changed = edit === undefined ? before : edit(before);

    assert.ok(edit === undefined || changed !== before, `the edit to ${name} changed nothing`);
    writeFileSync(join(copy, ...parts, name), changed);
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

test('importing check-backing.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-backing.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

const header = [
  'PRIN-01/02/03 principle-backing topic + shape check',
  `  references dir: ${join(...referencesParts)}`,
  `  plugin-wide references dir: ${join(...pluginReferencesParts)}`,
  '',
];

test('the checked-out backing references print a PASS row for every topic and scaffold check', () => {
  const { lines, present } = checkBacking(repo);

  assert.deepEqual(lines.map(formatLine), [
    ...header,
    '  [PASS] red-green-refactor.md: red-green-refactor cycle',
    '  [PASS] red-green-refactor.md: the two rules',
    '  [PASS] red-green-refactor.md: Fake It',
    '  [PASS] red-green-refactor.md: Triangulate',
    '  [PASS] red-green-refactor.md: Obvious Implementation',
    '  [PASS] red-green-refactor.md: tddux-tpp seam',
    '  [PASS] red-green-refactor.md: no scaffold phrase',
    '  [PASS] tidying.md: structural change',
    '  [PASS] tidying.md: behavioral change',
    '  [PASS] tidying.md: coupling',
    '  [PASS] tidying.md: cohesion',
    '  [PASS] tidying.md: options',
    '  [PASS] tidying.md: >=1 refactorings-catalog cross-link',
    '  [PASS] tidying.md: no scaffold phrase',
    '  [PASS] refactoring-without-tests.md: seams',
    '  [PASS] refactoring-without-tests.md: characterization test',
    '  [PASS] refactoring-without-tests.md: the change algorithm',
    '  [PASS] refactoring-without-tests.md: Sprout Method/Class',
    '  [PASS] refactoring-without-tests.md: Wrap Method/Class',
    '  [PASS] refactoring-without-tests.md: Subclass and Override',
    '  [PASS] refactoring-without-tests.md: Extract Interface',
    '  [PASS] refactoring-without-tests.md: no scaffold phrase',
    '',
  ]);
  assert.equal(present, 3);
  assert.equal(summaryLine(present, 0), 'SUMMARY: PRIN-01/02/03 backing GREEN -- 3/3 references authored with core topics');
});

test('the entry prints every line and the GREEN summary, and exits 0', () => {
  const { lines, present } = checkBacking(repo);
  const { status, stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-backing.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [0, [...lines.map(formatLine), summaryLine(present, 0), ''].join('\n')]);
});

test('the entry in a repository without the references prints every line and the RED summary, and exits 1', () => {
  const copy = entryCopy(root, 'check-backing.ts');
  const { status, stdout } = spawnSync(process.execPath, [join(copy, ...entryParts, 'check-backing.ts')], { encoding: 'utf8' });

  assert.deepEqual(
    [status, stdout],
    [
      1,
      [
        ...header,
        '  [FAIL] red-green-refactor.md exists -- not found',
        '  [FAIL] tidying.md exists -- not found',
        '  [FAIL] refactoring-without-tests.md exists -- not found',
        '',
        'SUMMARY: PRIN-01/02/03 backing RED -- 0/3 references present, 3 check(s) FAILED (instrument-first RED baseline by design pre-content)',
        '',
      ].join('\n'),
    ],
  );
});

test('summaryLine gives the RED line when a check failed', () => {
  assert.equal(
    summaryLine(2, 4),
    'SUMMARY: PRIN-01/02/03 backing RED -- 2/3 references present, 4 check(s) FAILED (instrument-first RED baseline by design pre-content)',
  );
});

test('a plain copy matches the checked-out tree', () => {
  assert.deepEqual(checkBacking(copyWith({})), checkBacking(repo));
});

test('a topic token on no line fails its row', () => {
  const { lines } = checkBacking(copyWith({ 'red-green-refactor.md': (t) => t.replace(/triangulat/gi, 'tri-angulat') }));

  assert.deepEqual(failing(lines), [row(false, 'red-green-refactor.md: Triangulate', 'topic token absent')]);
});

test('tidying.md with only ../ catalog links fails the cross-link row', () => {
  const { lines } = checkBacking(copyWith({ 'tidying.md': (t) => t.replace(/\]\((\.\/)?refactorings-catalog\//g, '](../refactorings-catalog/') }));

  assert.deepEqual(failing(lines), [row(false, 'tidying.md: >=1 refactorings-catalog cross-link', 'topic token absent')]);
});

test('bare refactorings-catalog links and a lone "seam" still pass', () => {
  const { lines } = checkBacking(
    copyWith({
      'tidying.md': (t) => t.replace(/\]\(\.\/refactorings-catalog\//g, '](refactorings-catalog/'),
      'refactoring-without-tests.md': (t) => t.replace(/seams/gi, 'seam'),
    }),
  );

  assert.deepEqual(failing(lines), []);
});

test('a scaffold phrase fails the scaffold row with the first matching pattern', () => {
  const { lines } = checkBacking(copyWith({ 'refactoring-without-tests.md': (t) => `${t}\nTBD and TODO.\n` }));

  assert.deepEqual(failing(lines), [row(false, 'refactoring-without-tests.md: no scaffold phrase', 'matches /\\bTODO\\b/')]);
});

test('a missing reference fails its exists row and checks none of its topics', () => {
  const { lines, present } = checkBacking(copyWith({ 'red-green-refactor.md': null }));

  assert.deepEqual([failing(lines), lines[4], lines.length, present], [[row(false, 'red-green-refactor.md exists', 'not found')], row(false, 'red-green-refactor.md exists', 'not found'), 21, 2]);
});
