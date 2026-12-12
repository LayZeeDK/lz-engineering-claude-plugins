import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkFunctional, summaryLine } from './check-functional.ts';
import { formatLine, type ReportLine, row, text } from './lib/report.ts';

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

const failingOf =(edits: Readonly<Record<string, (text: string) => string>>): ReportLine[] => failing(checkFunctional(copyWith(edits)).lines);

test('importing check-functional.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-functional.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

const idiomNames = [
  'First-Class Function',
  'Thunk and Lazy Value',
  'Function Composition',
  'Discriminated Union and Fold',
  'Reducer and Store',
  'Observer Callbacks',
  'Generator',
  'Module Namespace',
  'Factory Function',
  'Memoization and Interning',
  'Immutable Snapshot',
  'Structural Clone',
  'Branded Type',
  'Option and Either',
  'Functor and Monad',
  'Lens and Optics',
  'Currying and Partial Application',
  'Transducers',
  'Normalized Store',
];

// Each OO leaf and the idiom anchor its Functional alternative line links.
const ooLinks = [
  'patterns-catalog/abstract-factory.md -> factory-function#abstract-factory',
  'patterns-catalog/adapter.md -> first-class-function#adapter',
  'patterns-catalog/bridge.md -> first-class-function#bridge',
  'patterns-catalog/builder.md -> function-composition#builder',
  'patterns-catalog/chain-of-responsibility.md -> function-composition#chain-of-responsibility',
  'patterns-catalog/command.md -> thunk-and-lazy-value#command',
  'patterns-catalog/composite.md -> discriminated-union-and-fold#composite',
  'patterns-catalog/decorator.md -> function-composition#decorator',
  'patterns-catalog/facade.md -> module-namespace#facade',
  'patterns-catalog/factory-method.md -> factory-function#factory-method',
  'patterns-catalog/flyweight.md -> memoization-and-interning#memoization-and-interning',
  'patterns-catalog/interpreter.md -> discriminated-union-and-fold#interpreter',
  'patterns-catalog/iterator.md -> generator#generator',
  'patterns-catalog/mediator.md -> reducer-and-store#reducer-and-store',
  'patterns-catalog/memento.md -> immutable-snapshot#immutable-snapshot',
  'patterns-catalog/observer.md -> observer-callbacks#observer-callbacks',
  'patterns-catalog/prototype.md -> structural-clone#structural-clone',
  'patterns-catalog/proxy.md -> thunk-and-lazy-value#proxy',
  'patterns-catalog/singleton.md -> module-namespace#singleton',
  'patterns-catalog/state.md -> discriminated-union-and-fold#state',
  'patterns-catalog/strategy.md -> first-class-function#strategy',
  'patterns-catalog/template-method.md -> function-composition#template-method',
  'patterns-catalog/visitor.md -> discriminated-union-and-fold#visitor',
  'pattern-refactorings-catalog/chain-constructors.md -> factory-function#factory',
  'pattern-refactorings-catalog/compose-method.md -> function-composition#composed-method',
  'pattern-refactorings-catalog/encapsulate-classes-with-factory.md -> factory-function#factory',
  'pattern-refactorings-catalog/encapsulate-composite-with-builder.md -> function-composition#builder',
  'pattern-refactorings-catalog/extract-adapter.md -> first-class-function#adapter',
  'pattern-refactorings-catalog/extract-composite.md -> discriminated-union-and-fold#composite',
  'pattern-refactorings-catalog/extract-parameter.md -> currying-and-partial-application#currying-and-partial-application',
  'pattern-refactorings-catalog/form-template-method.md -> function-composition#template-method',
  'pattern-refactorings-catalog/inline-singleton.md -> module-namespace#singleton',
  'pattern-refactorings-catalog/introduce-null-object.md -> option-and-either#option-and-either',
  'pattern-refactorings-catalog/introduce-polymorphic-creation-with-factory-method.md -> factory-function#factory-method',
  'pattern-refactorings-catalog/limit-instantiation-with-singleton.md -> module-namespace#singleton',
  'pattern-refactorings-catalog/move-accumulation-to-collecting-parameter.md -> function-composition#collecting-parameter',
  'pattern-refactorings-catalog/move-accumulation-to-visitor.md -> discriminated-union-and-fold#visitor',
  'pattern-refactorings-catalog/move-creation-knowledge-to-factory.md -> factory-function#factory',
  'pattern-refactorings-catalog/move-embellishment-to-decorator.md -> function-composition#decorator',
  'pattern-refactorings-catalog/replace-conditional-dispatcher-with-command.md -> thunk-and-lazy-value#command',
  'pattern-refactorings-catalog/replace-conditional-logic-with-strategy.md -> first-class-function#strategy',
  'pattern-refactorings-catalog/replace-constructors-with-creation-methods.md -> factory-function#creation-method',
  'pattern-refactorings-catalog/replace-hard-coded-notifications-with-observer.md -> observer-callbacks#observer-callbacks',
  'pattern-refactorings-catalog/replace-implicit-language-with-interpreter.md -> discriminated-union-and-fold#interpreter',
  'pattern-refactorings-catalog/replace-implicit-tree-with-composite.md -> discriminated-union-and-fold#composite',
  'pattern-refactorings-catalog/replace-one-many-distinctions-with-composite.md -> discriminated-union-and-fold#composite',
  'pattern-refactorings-catalog/replace-state-altering-conditionals-with-state.md -> discriminated-union-and-fold#state',
  'pattern-refactorings-catalog/replace-type-code-with-class.md -> branded-type#branded-type',
  'pattern-refactorings-catalog/unify-interfaces-with-adapter.md -> first-class-function#adapter',
  'pattern-refactorings-catalog/unify-interfaces.md -> first-class-function#adapter',
  'extra-patterns-catalog/collecting-parameter.md -> function-composition#collecting-parameter',
  'extra-patterns-catalog/composed-method.md -> function-composition#composed-method',
  'extra-patterns-catalog/creation-method.md -> factory-function#creation-method',
  'extra-patterns-catalog/factory.md -> factory-function#factory',
  'extra-patterns-catalog/null-object.md -> option-and-either#option-and-either',
];

const noteNames = [
  'Change Reference to Value',
  'Remove Setting Method',
  'Replace Superclass with Delegate',
  'Pull Up Method',
  'Push Down Method',
  'Pull Up Field',
  'Push Down Field',
  'Pull Up Constructor Body',
  'Extract Superclass',
  'Collapse Hierarchy',
  'Remove Subclass',
  'Move Field',
  'Encapsulate Variable',
  'Encapsulate Collection',
];

const c4Heading = 'C4 -- Functional alternative: line on the 55 OO leaves (23 gof + 27 kerievsky + 5 extra)';

test('the checked-out catalog prints a PASS row for every idiom, OO link and note', () => {
  const { lines, present } = checkFunctional(repo);
  const printed = lines.map(formatLine);
  const ooStart = printed.indexOf(c4Heading) + 1;

  // The OO rows follow directory order, which differs between file systems, so they are compared sorted.
  assert.deepEqual(
    [...printed.slice(0, ooStart), ...printed.slice(ooStart, ooStart + ooLinks.length).sort(), ...printed.slice(ooStart + ooLinks.length)],
    [
      'FUN-01..04 functional-catalog completeness + per-leaf contract check (19-idiom scope, C1-C7)',
      `  catalog dir: ${catalog}`,
      '  leaf files found: 19',
      '',
      ...idiomNames.map((name) => `  [PASS] ${name}`),
      '',
      c4Heading,
      ...ooLinks.map((link) => `  [PASS] ${link}`).sort(),
      `  [PASS] ${countLabel}`,
      '',
      'C7 -- Fowler moot / data-modeling / light items are one-line README notes (no leaf link)',
      ...noteNames.map((name) => `  [PASS] note: ${name}`),
      '',
      '  [INFO] OO leaves checked for Functional alternative: -- 55 (expected 55)',
    ],
  );
  assert.equal(present, 19);
  assert.equal(
    summaryLine(present, 0),
    'SUMMARY: FUN GREEN -- 19/19 idiom leaves present with template + Correspondence + bidirectional Functional alternative + selector-mirror',
  );
});

test('the entry prints every line and the GREEN summary, and exits 0', () => {
  const { lines, present } = checkFunctional(repo);
  const { status, stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-functional.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [0, [...lines.map(formatLine), summaryLine(present, 0), ''].join('\n')]);
});

test('the entry in a repository without the references prints every line and the RED summary, and exits 1', () => {
  const copy = entryCopy(root, 'check-functional.ts');
  const { status, stdout } = spawnSync(process.execPath, [join(copy, ...entryParts, 'check-functional.ts')], { encoding: 'utf8' });

  assert.deepEqual(
    [status, stdout],
    [
      1,
      [
        'FUN-01..04 functional-catalog completeness + per-leaf contract check (19-idiom scope, C1-C7)',
        `  catalog dir: ${catalog}`,
        '  leaf files found: 0',
        '',
        ...idiomNames.map((name) => `  [FAIL] ${name} -- 0 leaves found`),
        '',
        c4Heading,
        `  [FAIL] ${countLabel} -- found 0`,
        '',
        'C7 -- Fowler moot / data-modeling / light items are one-line README notes (no leaf link)',
        ...noteNames.map((name) => `  [FAIL] note: ${name} -- no README note row`),
        '',
        '  [INFO] OO leaves checked for Functional alternative: -- 0 (expected 55)',
        'SUMMARY: FUN RED -- 0/19 present, 34 check(s) FAILED (instrument-first RED baseline by design pre-content)',
        '',
      ].join('\n'),
    ],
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
      'functional-catalog/option-and-either.md': (t) => t.replace(/^Correspondence: alternative-to/m, 'Correspondence: see alternative-to'),
    }),
    [
      row(false, 'Generator', 'missing: Correspondence enum "alternative-to" != expected "dissolves-from"'),
      row(
        false,
        'Branded Type',
        'missing: Correspondence link ../{patterns,pattern-refactorings,extra-patterns,refactorings}-catalog/<slug>.md#<anchor>',
      ),
      row(false, 'Option and Either', 'missing: Correspondence enum {dissolves-from|alternative-to}'),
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
      'functional-catalog/discriminated-union-and-fold.md': (t) => t.replace(/^(### State\n\n.*)$/m, '$1\nx ### y\nz'),
    }),
    [
      row(false, 'Thunk and Lazy Value', 'missing: "### Proxy" needs exactly one content line (found 2)'),
      row(false, 'Discriminated Union and Fold', 'missing: "### State" needs exactly one content line (found 3)'),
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
  assert.ok(lines.some((line) => formatLine(line) === '  [FAIL] Branded Type -- 2 leaves (expected exactly 1)'));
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
      'patterns-catalog/mediator.md': swap('[X](../functional-catalog/reducer-and-store.md#reducer-and-store_x)'),
      'patterns-catalog/prototype.md': swap('[X](./../functional-catalog/structural-clone.md#structural-clone)'),
    }).sort(byLabel),
    [
      row(false, 'patterns-catalog/command.md', 'Functional alternative: line missing'),
      row(false, 'patterns-catalog/flyweight.md', 'unknown idiom leaf "no-such-idiom"'),
      row(false, 'patterns-catalog/iterator.md', 'Functional alternative: has no Markdown link'),
      row(
        false,
        'patterns-catalog/mediator.md',
        'link "../functional-catalog/reducer-and-store.md#reducer-and-store_x" is not ../functional-catalog/<slug>.md#<anchor>',
      ),
      row(false, 'patterns-catalog/memento.md', 'link "functional-catalog/immutable-snapshot.md#memento" is not ../functional-catalog/<slug>.md#<anchor>'),
      row(false, 'patterns-catalog/observer.md', 'anchor "#observer" is not a valid observer-callbacks target (expected one of: observer-callbacks)'),
      row(false, 'patterns-catalog/prototype.md', 'link "./../functional-catalog/structural-clone.md#structural-clone" is not ../functional-catalog/<slug>.md#<anchor>'),
      row(false, 'patterns-catalog/proxy.md', 'expected exactly one Functional alternative: line, found 2'),
      row(false, 'patterns-catalog/strategy.md', 'anchor "#first-class-function" is not a valid first-class-function target (expected one of: strategy, bridge, adapter)'),
    ],
  );
});

test('near misses that still pass: tab and double-space separators, spaced headings, a one-character residual, a tight Functional alternative line', () => {
  assert.deepEqual(
    failingOf({
      'functional-catalog/thunk-and-lazy-value.md': (t) =>
        t
          .replace(/^(Use when:) (.*)$/m, '$1\t\t$2\t\t')
          .replace(/^Keep the OO form when: /m, 'Keep the OO form when:\t\t')
          .replace(/^Correspondence: /m, 'Correspondence:  ')
          .replace(/^## Idiom\n\n/m, '##  Idiom  \n')
          .replace(/^## Example\n\n/m, '##  Example  \n')
          .replace(/^## When each fits\n\n/m, '##  When each fits  \n')
          .replace(/^### Proxy\n\n.*$/m, '### Proxy\n\nx\n  '),
      'patterns-catalog/iterator.md': (t) =>
        t.replace(/^Functional alternative: \[Generator\]\((.*)\)\n\n/m, 'Functional alternative:[Generator]( $1 )\nThe next line.\n'),
      'patterns-catalog/memento.md': (t) => `${t}\nx Functional alternative: [Generator](../functional-catalog/generator.md#generator)\n`,
    }),
    [],
  );
});

test('template parts and fences that start mid-line or carry a suffix, and empty selectors at the end, fail', () => {
  assert.deepEqual(
    failingOf({
      'functional-catalog/generator.md': (t) =>
        `${t
          .replace(/^Use when:/m, 'x Use when: zzz\nOld:')
          .replace(/^Keep the OO form when:/m, 'x Keep the OO form when: zzz\nOld:')
          .replace(/^Correspondence:/m, 'x Correspondence:')
          .replace(/^## Idiom$/m, 'x ## Idiom\n## IdiomZ')
          .replace(/^## Example$/m, 'x ## Example\n## ExampleZ')
          .replace(/^## When each fits$/m, 'x ## When each fits\n## When each fitsZ')
          .replace(/^```(ts|typescript)\b/gm, 'x ```ts')}Use when:\n`,
      'functional-catalog/branded-type.md': (t) => `${t.replace(/^Keep the OO form when:/m, 'Kept:').replace(/^```(ts|typescript)\b/gm, 'x ```ts')}Keep the OO form when:\n`,
    }),
    [
      row(
        false,
        'Generator',
        'missing: Use when: line; Keep the OO form when: line; ## Idiom; ## Example; ## When each fits; non-ignore ts fence in ## Example; Correspondence: line',
      ),
      row(false, 'Branded Type', 'missing: Keep the OO form when: line; non-ignore ts fence in ## Example'),
      row(false, 'patterns-catalog/iterator.md <-> generator', 'idiom Correspondence does not name ../patterns-catalog/iterator.md back'),
    ],
  );
});

test('an empty idiom leaf fails its heading and name but leaves the back-link of its OO leaf unchecked', () => {
  const { lines, present } = checkFunctional(copyWith({ 'functional-catalog/generator.md': () => '' }));

  assert.deepEqual(
    [failing(lines), present],
    [[row(false, 'leaf generator.md has exactly one level-1 heading', 'found 0'), row(false, 'Generator', '0 leaves found')], 18],
  );
});

test('an OO leaf whose file name holds a dot is linked back by its literal name', () => {
  const copy = copyWith({
    'functional-catalog/thunk-and-lazy-value.md': (t) => t.replace(/^(Correspondence: .*)$/m, '$1, [Command v2](../patterns-catalog/command.v2.md#command)'),
  });

  cpSync(join(copy, ...referencesParts, 'patterns-catalog', 'command.md'), join(copy, ...referencesParts, 'patterns-catalog', 'command.v2.md'));

  const { lines } = checkFunctional(copy);

  assert.deepEqual(failing(lines), [row(false, countLabel, 'found 56')]);
  assert.ok(lines.some((line) => formatLine(line) === '  [PASS] patterns-catalog/command.v2.md -> thunk-and-lazy-value#command'));
});

test('a note item on a second README line with an anchored leaf link fails', () => {
  assert.deepEqual(failingOf({ 'functional-catalog/README.md': (t) => `${t}\n- Pull Up Field: see [Generator](generator.md#generator).\n` }), [
    row(false, 'note: Pull Up Field', 'note must not carry a functional-catalog leaf link'),
  ]);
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
