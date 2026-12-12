import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkKerievsky, summaryLine } from './check-kerievsky.ts';
import { failureCount, formatLine, type ReportLine, row, text } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const catalogParts = ['plugins', 'tddux', 'skills', 'tddux-refactor', 'references', 'pattern-refactorings-catalog'];
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-kerievsky-'));

after(() => rmSync(root, { recursive: true, force: true }));

// The 27 names in the order the checker reports them.
const refactorings = [
  'Replace Constructors with Creation Methods',
  'Move Creation Knowledge to Factory',
  'Encapsulate Classes with Factory',
  'Introduce Polymorphic Creation with Factory Method',
  'Encapsulate Composite with Builder',
  'Inline Singleton',
  'Compose Method',
  'Replace Conditional Logic with Strategy',
  'Move Embellishment to Decorator',
  'Replace State-Altering Conditionals with State',
  'Replace Implicit Tree with Composite',
  'Replace Conditional Dispatcher with Command',
  'Form Template Method',
  'Extract Composite',
  'Replace One/Many Distinctions with Composite',
  'Replace Hard-Coded Notifications with Observer',
  'Unify Interfaces with Adapter',
  'Extract Adapter',
  'Replace Implicit Language with Interpreter',
  'Replace Type Code with Class',
  'Limit Instantiation with Singleton',
  'Introduce Null Object',
  'Move Accumulation to Collecting Parameter',
  'Move Accumulation to Visitor',
  'Chain Constructors',
  'Unify Interfaces',
  'Extract Parameter',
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

function pattern(value: string): (t: string) => string {
  return (t) => t.replace(/^Pattern:.*$/m, `Pattern: ${value}`);
}

// An import is not a run: importing the entry prints nothing and sets no exit code.
test('importing check-kerievsky.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-kerievsky.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out catalog skips the walkthroughs and prints a PASS row for each of the 27 refactorings', () => {
  const { lines, present } = checkKerievsky(repo);

  assert.deepEqual(lines.map(formatLine), [
    'KRV-01/02/04 pattern-refactorings catalog completeness + per-leaf contract check (27-scope)',
    `  catalog dir: ${join(...catalogParts)}`,
    '  leaf files found: 27',
    '',
    ...refactorings.map((name) => `  [PASS] ${name}`),
    '',
  ]);
  assert.equal(present, 27);
  assert.equal(
    summaryLine(present, 0),
    'SUMMARY: KRV GREEN -- 27/27 refactorings present with contract + Direction + Pattern + Composed refactorings fields',
  );
});

test('the entry prints every line and the GREEN summary, and exits 0', () => {
  const { lines, present } = checkKerievsky(repo);
  const { status, stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-kerievsky.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [0, [...lines.map(formatLine), summaryLine(present, 0), ''].join('\n')]);
});

test('the entry in a repository without the catalog prints every line and the RED summary, and exits 1', () => {
  const copy = entryCopy(root, ['check-kerievsky.ts', 'check-gof.ts', 'check-extra-patterns.ts']);
  const { lines, present } = checkKerievsky(copy);
  const { status, stdout } = spawnSync(process.execPath, [entryIn(copy, 'check-kerievsky.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [1, [...lines.map(formatLine), summaryLine(present, failureCount(lines)), ''].join('\n')]);
});

test('summaryLine gives the RED line when a check failed', () => {
  assert.equal(summaryLine(26, 4), 'SUMMARY: KRV RED -- 26/27 present, 4 check(s) FAILED');
});

test('a wrong Direction value and a missing Composed refactorings field fail the leaf', () => {
  const { lines } = checkKerievsky(
    copyWith({
      'compose-method.md': (t) => t.replace('Direction: To\n', 'Direction: Toward\n'),
      'chain-constructors.md': (t) => t.replace(/^Composed refactorings:.*\r?\n/m, ''),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Compose Method', 'missing: Direction: field (To|To/Towards|Towards|Away|n/a)'),
    row(false, 'Chain Constructors', 'missing: Composed refactorings cross-link'),
  ]);
});

test('every accepted Direction value passes', () => {
  const { lines } = checkKerievsky(
    copyWith({
      'compose-method.md': (t) => t.replace('Direction: To\n', 'Direction: To/Towards\n'),
      'chain-constructors.md': (t) => t.replace('Direction: n/a\n', 'Direction: Towards\n'),
      'replace-type-code-with-class.md': (t) => t.replace('Direction: n/a\n', 'Direction: Away\n'),
      'move-creation-knowledge-to-factory.md': (t) => t.replace('Direction: To\n', 'Direction: n/a\n'),
    }),
  );

  assert.deepEqual(failing(lines), []);
});

test('a Pattern field that names no GoF or extra leaf, or links a free-text token, fails', () => {
  const { lines } = checkKerievsky(
    copyWith({
      'inline-singleton.md': pattern('[Singleton](../patterns-catalog/singletons.md#singleton)'),
      'move-creation-knowledge-to-factory.md': pattern('[Factory](../patterns-catalog/factory.md#factory)'),
      'chain-constructors.md': pattern('[Utility](../extra-patterns-catalog/utility.md#utility)'),
      'compose-method.md': pattern('Composed Method (not one of the 23 classic design patterns)'),
      'replace-type-code-with-class.md': (t) => t.replace(/^Pattern:.*\r?\n/m, ''),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Move Creation Knowledge to Factory', 'missing: Pattern "Factory" must link to ../extra-patterns-catalog/factory.md#factory'),
    row(false, 'Inline Singleton', 'missing: Pattern "Singleton" must link to ../patterns-catalog/singleton.md#singleton'),
    row(false, 'Compose Method', 'missing: Pattern "Composed Method" must link to ../extra-patterns-catalog/composed-method.md#composed-method'),
    row(false, 'Replace Type Code with Class', 'missing: Pattern: field'),
    row(false, 'Chain Constructors', 'missing: Pattern free-text token "Utility" must not link into a pattern catalog'),
  ]);
});

test('a free-text Pattern token linking outside the pattern catalogs passes', () => {
  const { lines } = checkKerievsky(copyWith({ 'chain-constructors.md': pattern('[Utility](../refactorings-catalog/extract-function.md#extract-function)') }));

  assert.deepEqual(failing(lines), []);
});

test('a de-patterning case without Direction: Away or its away-from callout fails', () => {
  const { lines } = checkKerievsky(
    copyWith({
      'inline-singleton.md': (t) => t.replace('Direction: Away\n', 'Direction: To\n').replace('refactors away from Singleton', 'refactors off Singleton'),
    }),
  );

  assert.deepEqual(failing(lines), [row(false, 'Inline Singleton', 'missing: Direction: Away (de-patterning case); "away from <pattern>" callout')]);
});

test('a renamed heading, a duplicate leaf and a leaf with two headings each fail', () => {
  const copy = copyWith({
    'compose-method.md': (t) => t.replace('# Compose Method\n', '# Compose Methods\n'),
    'extract-adapter.md': (t) => `${t}\n# Extra\n`,
  });

  cpSync(join(copy, ...catalogParts, 'extract-parameter.md'), join(copy, ...catalogParts, 'extract-parameter-copy.md'));

  const { lines, present } = checkKerievsky(copy);

  assert.deepEqual(
    [failing(lines), lines[0], present],
    [
      [
        row(false, 'leaf extract-adapter.md has exactly one level-1 heading', 'found 2'),
        row(false, 'Compose Method', '0 leaves found'),
        row(false, 'Extract Adapter', '0 leaves found'),
        row(false, 'Extract Parameter', '2 leaves (expected exactly 1)'),
        row(false, 'unknown leaf heading: Compose Methods', join(...catalogParts, 'compose-method.md')),
      ],
      row(false, 'leaf extract-adapter.md has exactly one level-1 heading', 'found 2'),
      24,
    ],
  );
});

test('the README mirror fails on a changed Use-when or a missing row, and accepts ./ and #anchor links', () => {
  const { lines } = checkKerievsky(
    copyWith({
      'compose-method.md': (t) => t.replace('Use when: a method mixes', 'Use when: a function mixes'),
      'README.md': (t) => t.replace(/^.*\(chain-constructors\.md\).*\r?\n/m, '').replace('(inline-singleton.md)', '(./inline-singleton.md#inline-singleton)'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Compose Method', 'missing: Use-when not mirrored in README row'),
    row(false, 'Chain Constructors', 'missing: no README index row'),
  ]);
});

test('a wrong file name, a missing section, a missing fence and a scaffold phrase each fail', () => {
  const copy = copyWith({
    'compose-method.md': (t) => t.replace(/^## Motivation\r?\n/m, '').replace(/```(ts|typescript|js|javascript)\b/g, '```text'),
    'chain-constructors.md': (t) => `${t}\nTODO: finish.\n`,
  });

  cpSync(join(copy, ...catalogParts, 'extract-composite.md'), join(copy, ...catalogParts, 'extract-composites.md'));
  rmSync(join(copy, ...catalogParts, 'extract-composite.md'));

  const { lines } = checkKerievsky(copy);

  assert.deepEqual(failing(lines), [
    row(false, 'Compose Method', 'missing: ## Motivation; ts/js fence in ## Example'),
    row(false, 'Extract Composite', 'missing: filename extract-composites.md != extract-composite.md'),
    row(false, 'Chain Constructors', 'missing: scaffolding phrase /\\bTODO\\b/'),
  ]);
});

test('an empty Example with its code under Motivation, and a decorated Example heading, each fail', () => {
  const { lines } = checkKerievsky(
    copyWith({
      'compose-method.md': (t) => t.replace(/^## Example\r?\n[\s\S]*$/m, '## Example\n').replace(/^## Motivation\r?\n/m, '## Motivation\n\n```ts\nexport {};\n```\n'),
      'chain-constructors.md': (t) => t.replace(/^## Example$/m, '## Example (Before -> After)'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Compose Method', 'missing: ts/js fence in ## Example'),
    row(false, 'Chain Constructors', 'missing: ## Example; ts/js fence in ## Example'),
  ]);
});

// The labels and sections only count at the start of a line, under their exact names, with a value.
test('a label or section after other text or with a longer name fails, and so do the near misses of each field', () => {
  const { lines } = checkKerievsky(
    copyWith({
      'compose-method.md': (t) =>
        `${t
          .replace(/^Use when:.*\n/m, '')
          .replace(/^## (Motivation|Mechanics|Example)$/gm, 'x ## $1\n## $1s')
          .replace(/^(Direction|Pattern|Composed refactorings):/gm, 'x $1:')}x Use when: zzz\nUse when: `,
      'move-accumulation-to-visitor.md': (t) => t.replace('Direction: Away\n', 'x Direction: Away\n').replace(/away from\s+/gi, 'away from  '),
      'encapsulate-composite-with-builder.md': (t) => t.replace('Direction: Away\n', 'Direction:  Away\n').replace(/away from/gi, 'clear of'),
      'replace-conditional-logic-with-strategy.md': pattern('Strategy  (To)'),
      'move-embellishment-to-decorator.md': (t) => t.replace(/^Pattern:.*$/m, 'Pattern:Decorator (To)'),
    }),
  );

  assert.deepEqual(failing(lines), [
    row(false, 'Encapsulate Composite with Builder', 'missing: "away from <pattern>" callout'),
    row(
      false,
      'Compose Method',
      'missing: Use when: line; ## Motivation; ## Mechanics; ## Example; ts/js fence in ## Example; Direction: field (To|To/Towards|Towards|Away|n/a); Pattern: field; Composed refactorings cross-link',
    ),
    row(false, 'Replace Conditional Logic with Strategy', 'missing: Pattern "Strategy" must link to ../patterns-catalog/strategy.md#strategy'),
    row(false, 'Move Embellishment to Decorator', 'missing: Pattern "Decorator" must link to ../patterns-catalog/decorator.md#decorator'),
    row(false, 'Move Accumulation to Visitor', 'missing: Direction: field (To|To/Towards|Towards|Away|n/a); Direction: Away (de-patterning case)'),
  ]);
});

test('extra whitespace around a section name, a label value or a Pattern link part passes, as does a second README row', () => {
  const { lines } = checkKerievsky(
    copyWith({
      'extract-composite.md': (t) =>
        t
          .replace(/^## (Motivation|Mechanics)$/gm, '##  $1  ')
          .replace(/^## Example$/m, '##  Example')
          .replace(/^Use when: (.*)$/m, 'Use when:\t\t$1\t\t')
          .replace(/^Direction: /m, 'Direction:  '),
      'replace-conditional-dispatcher-with-command.md': pattern('[ Command ]( ../patterns-catalog/command.md#command )'),
      'README.md': (t) => `${t}\n| [Compose Method](compose-method.md) | listed again |\n`,
    }),
  );

  assert.deepEqual(failing(lines), []);
});

test('a missing catalog folder fails every name', () => {
  const { lines, present } = checkKerievsky(mkdtempSync(join(root, 'empty-')));

  assert.deepEqual([failing(lines).length, lines[2], present], [27, text('  leaf files found: 0'), 0]);
});
