import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkFunctional, summaryLine } from './check-functional.ts';
import { type ReportLine, row, text } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const referencesParts = ['plugins', 'tddux', 'skills', 'tddux-refactor', 'references'];
const catalog = join(...referencesParts, 'functional-catalog');
const countLabel = 'C4 OO-leaf count == 55 (23 gof + 27 kerievsky + 5 extra)';
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-functional-'));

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

const failingOf = (edits: Readonly<Record<string, (text: string) => string>>): ReportLine[] => failing(checkFunctional(copyWith(edits)).lines);

test('importing check-functional.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-functional.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out catalog has all 19 idioms, 55 OO links and every note', () => {
  const { lines, present } = checkFunctional(repo);

  assert.deepEqual(lines.slice(0, 5), [
    text('FUN-01..04 functional-catalog completeness + per-leaf contract check (19-idiom scope, C1-C7)'),
    text(`  catalog dir: ${catalog}`),
    text('  leaf files found: 19'),
    text(''),
    row(true, 'First-Class Function', ''),
  ]);
  assert.ok(lines.some((line) => line.kind === 'row' && line.label === 'patterns-catalog/command.md -> thunk-and-lazy-value#command'));
  assert.deepEqual([failing(lines), lines.length, lines.at(-1), present], [[], 99, text('  [INFO] OO leaves checked for Functional alternative: -- 55 (expected 55)'), 19]);
  assert.equal(
    summaryLine(present, 0),
    'SUMMARY: FUN GREEN -- 19/19 idiom leaves present with template + Correspondence + bidirectional Functional alternative + selector-mirror',
  );
});

test('summaryLine gives the RED line when a check failed', () => {
  assert.equal(summaryLine(18, 3), 'SUMMARY: FUN RED -- 18/19 present, 3 check(s) FAILED (instrument-first RED baseline by design pre-content)');
});

test('a plain copy matches the checked-out tree', () => {
  assert.deepEqual(checkFunctional(copyWith({})), checkFunctional(repo));
});

test('a missing Correspondence field fails the leaf and the back-link of the OO leaf that points at it', () => {
  assert.deepEqual(failingOf({ 'functional-catalog/generator.md': (t) => t.replace(/^Correspondence:.*\r?\n/m, '') }), [
    row(false, 'Generator', 'missing: Correspondence: line'),
    row(false, 'patterns-catalog/iterator.md <-> generator', 'idiom Correspondence does not name ../patterns-catalog/iterator.md back'),
  ]);
});

test('a Correspondence with the wrong direction, no direction, or no catalog link fails', () => {
  assert.deepEqual(
    failingOf({
      'functional-catalog/generator.md': (t) => t.replace('Correspondence: dissolves-from', 'Correspondence: alternative-to'),
      'functional-catalog/transducers.md': (t) => t.replace(/^Correspondence: alternative-to/m, 'Correspondence: replaces'),
      'functional-catalog/branded-type.md': (t) => t.replace(/^(Correspondence:.*)\]\(\.\.\//m, '$1](../../'),
    }),
    [
      row(false, 'Generator', 'missing: Correspondence enum "alternative-to" != expected "dissolves-from"'),
      row(
        false,
        'Branded Type',
        'missing: Correspondence link ../{patterns,pattern-refactorings,extra-patterns,refactorings}-catalog/<slug>.md#<anchor>',
      ),
      row(false, 'Transducers', 'missing: Correspondence enum {dissolves-from|alternative-to}'),
    ],
  );
});

test('a Functional alternative whose idiom does not link back is one-way', () => {
  assert.deepEqual(failingOf({ 'functional-catalog/thunk-and-lazy-value.md': (t) => t.replace('[Command](../patterns-catalog/command.md#command), ', '') }), [
    row(false, 'patterns-catalog/command.md <-> thunk-and-lazy-value', 'idiom Correspondence does not name ../patterns-catalog/command.md back'),
  ]);
});

test('a Use-when line that differs from the README row, or no README row, fails the mirror check', () => {
  assert.deepEqual(
    failingOf({
      'functional-catalog/generator.md': (t) => t.replace('Use when: you need sequential access', 'Use when: you want sequential access'),
      'functional-catalog/README.md': (t) => t.replace(/\]\(transducers\.md(#[a-z0-9-]+)?\)/g, '](transducer.md)'),
    }),
    [row(false, 'Generator', 'missing: Use-when not mirrored in README row'), row(false, 'Transducers', 'missing: no README index row')],
  );
});

test('missing template parts, an ignore-only fence and a scaffold phrase are listed in order', () => {
  assert.deepEqual(
    failingOf({
      'functional-catalog/generator.md': (t) =>
        `${t
          .replace(/^Keep the OO form when:/m, 'Keep OO when:')
          .replace(/^## Idiom\s*$/m, '## Idioms')
          .replace(/^## When each fits\s*$/m, '## When it fits')
          .replace(/^```(ts|typescript)\b.*$/gm, '```ts ignore')}\nTODO\n`,
    }),
    [
      row(
        false,
        'Generator',
        'missing: Keep the OO form when: line; ## Idiom; ## When each fits; non-ignore ts fence in ## Example; scaffolding phrase /\\bTODO\\b/',
      ),
    ],
  );
});

test('a decorated Example heading fails both the heading and the fence check, and a renamed file fails its slug', () => {
  const copy = copyWith({ 'functional-catalog/generator.md': (t) => t.replace(/^## Example\s*$/m, '## Example (Before -> After)') });

  cpSync(join(copy, catalog, 'transducers.md'), join(copy, catalog, 'transducer.md'));
  rmSync(join(copy, catalog, 'transducers.md'));

  assert.deepEqual(failing(checkFunctional(copy).lines), [
    row(false, 'Generator', 'missing: ## Example; non-ignore ts fence in ## Example'),
    row(false, 'Transducers', 'missing: filename transducer.md != transducers.md'),
  ]);
});

test('a many-to-one leaf needs exactly one sub-heading and one content line per served pattern', () => {
  assert.deepEqual(
    failingOf({
      'functional-catalog/thunk-and-lazy-value.md': (t) => t.replace(/^### Proxy\s*$/m, '### Proxy\n\nAn extra line.'),
      'functional-catalog/module-namespace.md': (t) => t.replace(/^### Facade\s*$/m, '### Facades'),
    }),
    [
      row(false, 'Thunk and Lazy Value', 'missing: "### Proxy" needs exactly one content line (found 2)'),
      row(false, 'Module Namespace', 'missing: ## When each fits needs exactly one "### Facade" (found 0)'),
    ],
  );
});

test('an unknown heading, two level-1 headings and a duplicate leaf fail; back-links follow the file slug', () => {
  const copy = copyWith({
    'functional-catalog/generator.md': (t) => t.replace('# Generator\n', '# Generators\n'),
    'functional-catalog/transducers.md': (t) => `${t}\n# Extra\n`,
  });

  cpSync(join(copy, catalog, 'branded-type.md'), join(copy, catalog, 'branded-type-copy.md'));

  const { lines, present } = checkFunctional(copy);

  assert.deepEqual(lines[0], row(false, 'leaf transducers.md has exactly one level-1 heading', 'found 2'));
  assert.deepEqual(
    [failing(lines).map((line) => (line.kind === 'row' ? line.label : '')), present],
    [
      [
        'leaf transducers.md has exactly one level-1 heading',
        'Generator',
        'Branded Type',
        'Transducers',
        'unknown leaf heading: Generators',
      ],
      16,
    ],
  );
});

test('each malformed Functional alternative line on an OO leaf fails its row', () => {
  const swap = (from: string): ((t: string) => string) => (t) => t.replace(/^Functional alternative:.*$/m, `Functional alternative: ${from}`);

  // Directory order differs between file systems, so the rows are compared by label.
  const byLabel = (a: ReportLine, b: ReportLine): number => (a.kind === 'row' && b.kind === 'row' ? a.label.localeCompare(b.label) : 0);

  assert.deepEqual(
    failingOf({
      'patterns-catalog/command.md': (t) => t.replace(/^Functional alternative:.*\r?\n/m, ''),
      'patterns-catalog/proxy.md': (t) => `${t}\nFunctional alternative: [Thunk and Lazy Value](../functional-catalog/thunk-and-lazy-value.md#proxy)\n`,
      'patterns-catalog/iterator.md': swap('Generator'),
      'patterns-catalog/memento.md': swap('[X](functional-catalog/immutable-snapshot.md#memento)'),
      'patterns-catalog/flyweight.md': swap('[X](../functional-catalog/no-such-idiom.md#flyweight)'),
      'patterns-catalog/strategy.md': swap('[X](../functional-catalog/first-class-function.md#first-class-function)'),
      'patterns-catalog/observer.md': swap('[X](../functional-catalog/observer-callbacks.md#observer)'),
    }).sort(byLabel),
    [
      row(false, 'patterns-catalog/command.md', 'Functional alternative: line missing'),
      row(false, 'patterns-catalog/flyweight.md', 'unknown idiom leaf "no-such-idiom"'),
      row(false, 'patterns-catalog/iterator.md', 'Functional alternative: has no Markdown link'),
      row(false, 'patterns-catalog/memento.md', 'link "functional-catalog/immutable-snapshot.md#memento" is not ../functional-catalog/<slug>.md#<anchor>'),
      row(false, 'patterns-catalog/observer.md', 'anchor "#observer" is not a valid observer-callbacks target (expected one of: observer-callbacks)'),
      row(false, 'patterns-catalog/proxy.md', 'expected exactly one Functional alternative: line, found 2'),
      row(false, 'patterns-catalog/strategy.md', 'anchor "#first-class-function" is not a valid first-class-function target (expected one of: strategy, bridge, adapter)'),
    ],
  );
});

test('a walkthrough companion is not an OO leaf, and a missing OO leaf fails the count', () => {
  const copy = copyWith({});

  rmSync(join(copy, ...referencesParts, 'patterns-catalog', 'memento.md'));
  writeFileSync(join(copy, ...referencesParts, 'patterns-catalog', 'memento-walkthrough.md'), '# Memento walkthrough\n');

  const { lines } = checkFunctional(copy);

  assert.deepEqual(failing(lines), [row(false, countLabel, 'found 54')]);
  assert.deepEqual(lines.at(-1), text('  [INFO] OO leaves checked for Functional alternative: -- 54 (expected 55)'));
});

test('a note item without a README line, or with a leaf link on its line, fails', () => {
  assert.deepEqual(
    failingOf({
      'functional-catalog/README.md': (t) => t.replace(/^.*Move Field.*\r?\n/gm, '').replace(/^(.*Remove Subclass.*)$/m, '$1 See [Generator](generator.md).'),
    }),
    [row(false, 'note: Remove Subclass', 'note must not carry a functional-catalog leaf link'), row(false, 'note: Move Field', 'no README note row')],
  );
});

test('a missing catalog folder fails every idiom and every note, and leaves the back-links to check-crossrefs.ts', () => {
  const copy = copyWith({});

  rmSync(join(copy, catalog), { recursive: true });

  const { lines, present } = checkFunctional(copy);
  const labels = failing(lines).map((line) => (line.kind === 'row' ? `${line.label} -- ${line.detail}` : ''));

  assert.deepEqual([lines[2], present, labels.length], [text('  leaf files found: 0'), 0, 33]);
  assert.deepEqual([labels[0], labels[19]], ['First-Class Function -- 0 leaves found', 'note: Change Reference to Value -- no README note row']);
});
