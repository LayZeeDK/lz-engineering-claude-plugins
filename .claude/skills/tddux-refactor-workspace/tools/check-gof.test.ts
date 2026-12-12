import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkGof, summaryLine } from './check-gof.ts';
import { failureCount, formatLine, type ReportLine, row, text } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const catalogParts = ['plugins', 'tddux', 'skills', 'tddux-refactor', 'references', 'patterns-catalog'];
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-gof-'));

after(() => rmSync(root, { recursive: true, force: true }));

// The 23 row labels in the order the checker reports them.
const patterns = [
  '[Creational] Abstract Factory',
  '[Creational] Builder',
  '[Creational] Factory Method',
  '[Creational] Prototype',
  '[Creational] Singleton',
  '[Structural] Adapter',
  '[Structural] Bridge',
  '[Structural] Composite',
  '[Structural] Decorator',
  '[Structural] Facade',
  '[Structural] Flyweight',
  '[Structural] Proxy',
  '[Behavioral] Chain of Responsibility',
  '[Behavioral] Command',
  '[Behavioral] Interpreter',
  '[Behavioral] Iterator',
  '[Behavioral] Mediator',
  '[Behavioral] Memento',
  '[Behavioral] Observer',
  '[Behavioral] State',
  '[Behavioral] Strategy',
  '[Behavioral] Template Method',
  '[Behavioral] Visitor',
];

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
test('importing check-gof.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-gof.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out GoF catalog prints a PASS row for each of the 23 patterns and each family heading', () => {
  const { lines, present } = checkGof(repo);

  assert.deepEqual(lines.map(formatLine), [
    'GOF-01 GoF catalog completeness + per-leaf contract check (23-scope)',
    `  catalog dir: ${join(...catalogParts)}`,
    '  leaf files found: 23',
    '',
    ...patterns.map((label) => `  [PASS] ${label}`),
    '  [PASS] README family heading: Creational',
    '  [PASS] README family heading: Structural',
    '  [PASS] README family heading: Behavioral',
    '',
  ]);
  assert.equal(present, 23);
  assert.equal(summaryLine(present, 0), 'SUMMARY: GOF-01 GREEN -- 23/23 patterns present with 5-section contract + family index');
});

test('the entry prints every line and the GREEN summary, and exits 0', () => {
  const { lines, present } = checkGof(repo);
  const { status, stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-gof.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [0, [...lines.map(formatLine), summaryLine(present, 0), ''].join('\n')]);
});

test('the entry in a repository without the catalog prints every line and the RED summary, and exits 1', () => {
  const copy = entryCopy(root, ['check-gof.ts']);
  const { lines, present } = checkGof(copy);
  const { status, stdout } = spawnSync(process.execPath, [entryIn(copy, 'check-gof.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [1, [...lines.map(formatLine), summaryLine(present, failureCount(lines)), ''].join('\n')]);
});

test('summaryLine gives the RED line when a check failed', () => {
  assert.equal(summaryLine(22, 2), 'SUMMARY: GOF-01 RED -- 22/23 present, 2 check(s) FAILED');
});

test('a renamed leaf heading leaves its name without a leaf and is an unknown heading', () => {
  const { lines, present } = checkGof(copyWith({ 'adapter.md': (t) => t.replace('# Adapter\n', '# Adaptor\n') }));

  assert.deepEqual(
    [failing(lines), present],
    [[row(false, '[Structural] Adapter', '0 leaves found'), row(false, 'unknown leaf heading: Adaptor', join(...catalogParts, 'adapter.md'))], 22],
  );
});

test('two leaves with one heading fail that name, and a leaf with two headings fails before the header', () => {
  const copy = copyWith({ 'visitor.md': (t) => `${t}\n# Extra\n` });

  cpSync(join(copy, ...catalogParts, 'bridge.md'), join(copy, ...catalogParts, 'bridge-copy.md'));

  const { lines, present } = checkGof(copy);

  assert.deepEqual(
    [failing(lines), lines[0], present],
    [
      [
        row(false, 'leaf visitor.md has exactly one level-1 heading', 'found 2'),
        row(false, '[Structural] Bridge', '2 leaves (expected exactly 1)'),
        row(false, '[Behavioral] Visitor', '0 leaves found'),
      ],
      row(false, 'leaf visitor.md has exactly one level-1 heading', 'found 2'),
      21,
    ],
  );
});

test('a leaf missing a contract section, or whose Consequences is empty, fails its row', () => {
  const { lines } = checkGof(
    copyWith({
      'adapter.md': (t) => t.replace(/^## Related patterns\r?\n/m, ''),
      'bridge.md': (t) => t.replace(/^(## Consequences\r?\n)[\s\S]*?(?=^## )/m, '$1\n'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, '[Structural] Adapter', 'missing: ## Related patterns'),
    row(false, '[Structural] Bridge', 'missing: ## Consequences empty (needs >=1 content line)'),
  ]);
});

test('a leaf missing its README row, or whose first Applicability line differs from it, fails the mirror check', () => {
  const { lines } = checkGof(
    copyWith({
      'README.md': (t) => t.replace(/^.*\(adapter\.md\).*\r?\n/m, ''),
      'bridge.md': (t) => t.replace(/^(## Applicability\r?\n+)(\S)/m, '$1Rarely: $2'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, '[Structural] Adapter', 'missing: no README index row'),
    row(false, '[Structural] Bridge', 'missing: Applicability first line not mirrored in README row'),
  ]);
});

test('a Singleton leaf without Dependency Injection or its Away link fails, and a missing family heading fails', () => {
  const { lines } = checkGof(
    copyWith({
      'singleton.md': (t) => t.replace('Dependency Injection', 'constructor parameters').replace('inline-singleton.md#inline-singleton', 'inline-singleton.md'),
      'README.md': (t) => t.replace(/^## Structural$/m, '## Wrappers'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(
      false,
      '[Creational] Singleton',
      'missing: Singleton Consequences must cite Dependency Injection; required Away link ../pattern-refactorings-catalog/inline-singleton.md#inline-singleton',
    ),
    row(false, 'README family heading: Structural', ''),
  ]);
});

test('a wrong file name, a missing ts fence and a scaffold phrase each fail', () => {
  const copy = copyWith({
    'adapter.md': (t) => t.replace(/```(ts|typescript)\b/g, '```text'),
    'bridge.md': (t) => `${t}\nTODO: finish.\n`,
  });

  cpSync(join(copy, ...catalogParts, 'proxy.md'), join(copy, ...catalogParts, 'proxies.md'));
  rmSync(join(copy, ...catalogParts, 'proxy.md'));

  const { lines } = checkGof(copy);

  assert.deepEqual(failing(lines), [
    row(false, '[Structural] Adapter', 'missing: ts fence in ## Example'),
    row(false, '[Structural] Bridge', 'missing: scaffolding phrase /\\bTODO\\b/'),
    row(false, '[Structural] Proxy', 'missing: filename proxies.md != proxy.md'),
  ]);
});

const contractHeading = /^## (Intent|Applicability|Consequences|Example|Related patterns)$/gm;

test('a section after other text or with a longer name fails, and only a matching Applicability line needs a README row', () => {
  const { lines } = checkGof(
    copyWith({
      'adapter.md': (t) => t.replace(contractHeading, 'x ## $1\n## $1s'),
      'README.md': (t) => t.replace(/^.*\(adapter\.md\).*\r?\n/m, ''),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, '[Structural] Adapter', 'missing: ## Intent; ## Applicability; ## Consequences; ## Example; ## Related patterns; ts fence in ## Example'),
  ]);
});

test('extra whitespace around a section name passes, and the first Applicability line is read whole and trimmed', () => {
  const { lines } = checkGof(
    copyWith({
      'bridge.md': (t) => t.replace(contractHeading, '##  $1  ').replace(/^(##  Applicability  \n+)(\S)/m, '$1. $2'),
      'composite.md': (t) =>
        t
          .replace(/^(## Applicability\n+.*)$/m, '$1  ')
          .replace('encapsulate-composite-with-builder.md#encapsulate-composite-with-builder', 'encapsulate-composite-with-builder.md'),
      'iterator.md': (t) => t.replace('move-accumulation-to-visitor.md#move-accumulation-to-visitor', 'move-accumulation-to-visitor.md'),
      'README.md': (t) => `${t}\n| [Composite](composite.md) | listed again |\n`,
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, '[Structural] Bridge', 'missing: Applicability first line not mirrored in README row'),
    row(false, '[Structural] Composite', 'missing: required Away link ../pattern-refactorings-catalog/encapsulate-composite-with-builder.md#encapsulate-composite-with-builder'),
    row(false, '[Behavioral] Iterator', 'missing: required Away link ../pattern-refactorings-catalog/move-accumulation-to-visitor.md#move-accumulation-to-visitor'),
  ]);
});

test('a missing catalog folder fails every name and every family heading', () => {
  const { lines, present } = checkGof(mkdtempSync(join(root, 'empty-')));

  assert.deepEqual([failing(lines).length, lines[2], present], [26, text('  leaf files found: 0'), 0]);
});
