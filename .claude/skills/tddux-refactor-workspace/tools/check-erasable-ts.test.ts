import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { blankCommentsAndStrings, findParameterProperties, parameterStarts, tsBlocks } from './check-erasable-ts.ts';

function fence(info: string, body: string): string {
  return ['# Leaf', '', '```' + info, body, '```', ''].join('\n');
}

function hitLines(markdown: string): number[] {
  return findParameterProperties(markdown).map((hit) => hit.line);
}

test('reports a single-line parameter property in a ts fence', () => {
  const markdown = fence('ts', 'class A {\n  constructor(private readonly n: Notifier) {}\n}');

  assert.deepEqual(hitLines(markdown), [5]);
});

test('reports a multi-line parameter list with a modifier on its own line', () => {
  const markdown = fence(
    'typescript',
    'class P {\n  constructor(\n    public x: number,\n    y: number,\n  ) {}\n}',
  );

  assert.deepEqual(hitLines(markdown), [6]);
});

test('reports the line text of each hit', () => {
  const markdown = fence('ts', 'class A {\n  constructor(private readonly n: Notifier) {}\n}');

  assert.equal(findParameterProperties(markdown)[0]?.text, '  constructor(private readonly n: Notifier) {}');
});

test('ignores plain fields and interface members', () => {
  const markdown = fence(
    'ts',
    'interface I {\n  readonly a: number;\n}\nclass A {\n  private readonly sent: string[] = [];\n  constructor(n: Notifier) {}\n}',
  );

  assert.deepEqual(hitLines(markdown), []);
});

test('ignores the same text in a non-ts fence or outside fences', () => {
  const code = 'constructor(private readonly n: Notifier) {}';
  const markdown = [code, fence('java', code), fence('text', code), fence('', code)].join('\n');

  assert.deepEqual(hitLines(markdown), []);
});

test('accepts TS and typescript info strings case-insensitively with trailing attributes', () => {
  const code = 'constructor(private n: Notifier) {}';

  assert.deepEqual(hitLines(fence('TS title="a.ts"', code)), [4]);
  assert.deepEqual(hitLines(fence('TypeScript', code)), [4]);
});

test('reports default and optional parameters with modifiers', () => {
  const markdown = fence('ts', 'class A {\n  constructor(private x = 1, readonly y?: T) {}\n}');

  assert.deepEqual(hitLines(markdown), [5, 5]);
});

test('reports override and public modifiers', () => {
  const markdown = fence('ts', 'class B extends A {\n  constructor(override x: T, public y: U) {\n    super(x);\n  }\n}');

  assert.deepEqual(hitLines(markdown), [5, 5]);
});

test('reports a protected modifier', () => {
  const markdown = fence('ts', 'class A {\n  constructor(protected readonly t: T) {}\n}');

  assert.deepEqual(hitLines(markdown), [5]);
});

test('scans tsx, mts and cts fences', () => {
  const code = 'constructor(private n: Notifier) {}';

  assert.deepEqual(hitLines(fence('tsx', code)), [4]);
  assert.deepEqual(hitLines(fence('mts', code)), [4]);
  assert.deepEqual(hitLines(fence('cts', code)), [4]);
});

test('scans a ts fence left open at the end of the file', () => {
  const markdown = ['# Leaf', '', '```ts', 'class A {', '  constructor(private n: Notifier) {}', '}'].join('\n');

  assert.deepEqual(hitLines(markdown), [5]);
});

test('ignores a readonly member of an object-type parameter', () => {
  const markdown = fence('ts', 'class A {\n  constructor(opts: { readonly a: number, readonly b: number }) {}\n}');

  assert.deepEqual(hitLines(markdown), []);
});

test('ignores commented-out constructors', () => {
  const markdown = fence(
    'ts',
    '// constructor(private x: T) {}\n/*\n  constructor(private y: T) {}\n*/\n/* constructor(public z: T) {} */',
  );

  assert.deepEqual(hitLines(markdown), []);
});

test('keeps line numbers after a block comment', () => {
  const markdown = fence('ts', '/*\n a\n b\n*/\nclass A {\n  constructor(private x: T) {}\n}');

  assert.deepEqual(hitLines(markdown), [9]);
});

test('does not treat // inside a string literal as a comment', () => {
  const markdown = fence('ts', "class A {\n  constructor(url = 'http://x', private y: T) {}\n}");

  assert.deepEqual(hitLines(markdown), [5]);
});

test('reports a constructor with whitespace before the paren', () => {
  const markdown = fence('ts', 'class A {\n  constructor (private x: T) {}\n}');

  assert.deepEqual(hitLines(markdown), [5]);
});

test('does not read the > of an arrow or >= as a closing angle bracket', () => {
  const arrow = fence('ts', 'class A {\n  constructor(clock = () => 0, private x: T) {}\n}');
  const compare = fence('ts', 'class A {\n  constructor(ok = 1 >= 0, private x: T) {}\n}');

  assert.deepEqual(hitLines(arrow), [5]);
  assert.deepEqual(hitLines(compare), [5]);
});

test('keeps an arrow type inside a generic at depth 1', () => {
  const markdown = fence('ts', 'class A {\n  constructor(m: Map<() => void, readonly string[]>) {}\n}');

  assert.deepEqual(hitLines(markdown), []);
});

test('splits generic parameter types only at depth 0', () => {
  const markdown = fence('ts', 'class A {\n  constructor(m: Map<string, number>, private x: T) {}\n}');

  assert.deepEqual(hitLines(markdown), [5]);
});

test('reports a parameter property after a decorator', () => {
  const markdown = fence('ts', 'class A {\n  constructor(@Inject(TOKEN) private x: T) {}\n}');

  assert.deepEqual(hitLines(markdown), [5]);
});

test('reports a modifier after a decorator without arguments or with extra spaces', () => {
  assert.deepEqual(hitLines(fence('ts', 'constructor(@Optional private x: T) {}')), [4]);
  assert.deepEqual(hitLines(fence('ts', 'constructor(@Inject(TOKEN)  private x: T) {}')), [4]);
  assert.deepEqual(hitLines(fence('ts', 'constructor(private  x: T) {}')), [4]);
});

test('reports a modifier after a decorator prefix longer than 200 characters', () => {
  const markdown = fence('ts', `constructor(@Inject(${'x'.repeat(250)}) private x: T) {}`);

  assert.deepEqual(hitLines(markdown), [4]);
});

test('counts a blank first line of a fence when it numbers a hit', () => {
  const markdown = ['```ts', '', 'class A {', '  constructor(private x: T) {}', '}', '```'].join('\n');

  assert.deepEqual(hitLines(markdown), [4]);
});

const parameterProperty = 'constructor(private x: T) {}';

test('scans a tilde fence, an indented fence, and an info string after spaces', () => {
  assert.deepEqual(hitLines(['~~~ts', parameterProperty, '~~~'].join('\n')), [2]);
  assert.deepEqual(hitLines(['- item', '  ```ts', `  ${parameterProperty}`, '  ```'].join('\n')), [3]);
  assert.deepEqual(hitLines(['``` ts', parameterProperty, '```'].join('\n')), [2]);
});

test('does not open a fence on backticks in the middle of a prose line', () => {
  assert.deepEqual(hitLines(['Inline ```ts is not a fence.', parameterProperty].join('\n')), []);
});

test('stops scanning at the closing fence and scans the next ts fence', () => {
  const markdown = ['~~~ts', 'class A {}', '~~~', parameterProperty, '~~~ts', 'constructor(public y: T) {}', '~~~'].join('\n');

  assert.deepEqual(hitLines(markdown), [6]);
});

test('closes a fence on a run at least as long as the opener, with trailing spaces allowed', () => {
  // Tilde fences: a backtick run left in a ts body would open a template literal and hide what follows.
  assert.deepEqual(hitLines(['~~~ts', 'class A {}', '~~~~', parameterProperty].join('\n')), []);
  assert.deepEqual(hitLines(['~~~ts', 'class A {}', '~~~   ', parameterProperty].join('\n')), []);
});

test('does not close a fence on another character, a shorter run, an info string, or a line separator', () => {
  const lineSeparator = String.fromCharCode(0x2028);

  assert.deepEqual(hitLines(['```ts', '~~~', parameterProperty, '```'].join('\n')), [3]);
  assert.deepEqual(hitLines(['~~~~ts', '~~~', parameterProperty, '~~~~'].join('\n')), [3]);
  assert.deepEqual(hitLines(['~~~ts', '~~~js', parameterProperty, '~~~'].join('\n')), [3]);
  assert.deepEqual(hitLines(['~~~ts', `~~~${lineSeparator}`, parameterProperty, '~~~'].join('\n')), [3]);
});

test('tsBlocks returns each ts fence body with the line number of its first line', () => {
  const lines = ['# Leaf', '```ts', 'a', 'b', '```', '```js', 'c', '```', '~~~tsx', 'd'];

  assert.deepEqual(tsBlocks(lines), [
    { firstLine: 3, text: 'a\nb' },
    { firstLine: 10, text: 'd' },
  ]);
});

test('blankCommentsAndStrings blanks line comments up to the newline or the end of the code', () => {
  assert.equal(blankCommentsAndStrings('a // b'), 'a     ');
  assert.equal(blankCommentsAndStrings('// a\nb'), '    \nb');
});

test('blankCommentsAndStrings keeps division and multiplication as code', () => {
  assert.equal(blankCommentsAndStrings('a*b/c'), 'a*b/c');
});

test('blankCommentsAndStrings blanks block comments and keeps their newlines', () => {
  assert.equal(blankCommentsAndStrings('/* a */b'), '       b');
  assert.equal(blankCommentsAndStrings('/**/x'), '    x');
  assert.equal(blankCommentsAndStrings('/*/ x */y'), '        y');
  assert.equal(blankCommentsAndStrings('/*\nx\n*/y'), '  \n \n  y');
});

test('blankCommentsAndStrings blanks an unterminated block comment to the end', () => {
  assert.equal(blankCommentsAndStrings('a /* b'), 'a     ');
});

test('blankCommentsAndStrings keeps the quotes of each string kind and blanks their contents', () => {
  assert.equal(blankCommentsAndStrings('\'a\' "b" `c`'), '\' \' " " ` `');
});

test('blankCommentsAndStrings skips an escaped quote and keeps a newline inside a template', () => {
  assert.equal(blankCommentsAndStrings("'a\\'b'c"), "'    'c");
  assert.equal(blankCommentsAndStrings('`a\nb`'), '` \n `');
});

test('blankCommentsAndStrings blanks an unterminated string to the end', () => {
  assert.equal(blankCommentsAndStrings("'ab"), "'  ");
});

test('parameterStarts splits only at depth-0 commas and stops at the closing paren', () => {
  assert.deepEqual(parameterStarts('xx(a: [x, y], b: {p: 1, q: 2}, c) {}, d', 3), [3, 13, 30]);
  assert.deepEqual(parameterStarts('a: A<B<C>, D>, e)', 0), [0, 14]);
  assert.deepEqual(parameterStarts('a,b)', 0), [0, 2]);
});

test('parameterStarts keeps splitting after a stray closing bracket', () => {
  assert.deepEqual(parameterStarts('a], b)', 0), [0, 3]);
});

const scratchRoot = mkdtempSync(join(tmpdir(), 'check-erasable-ts-'));

after(() => rmSync(scratchRoot, { recursive: true, force: true }));

const hitLeaf = ['```ts', 'class A {', '  constructor(private n: N) {}', '}', '```', ''].join('\n');
const cleanLeaf = ['```ts', 'class A {', '  constructor(n: N) {}', '}', '```', ''].join('\n');

// The command line climbs four folders from tools/, so a copy at the same depth reads the scratch plugins/ tree.
function copyCommandLine(files: Record<string, string>): string {
  const repo = mkdtempSync(join(scratchRoot, 'repo-'));
  const copy = join(repo, '.claude', 'skills', 'tddux-refactor-workspace', 'tools', 'check-erasable-ts.ts');

  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), content);
  }

  mkdirSync(dirname(copy), { recursive: true });
  cpSync(join(import.meta.dirname, 'check-erasable-ts.ts'), copy);
  cpSync(join(import.meta.dirname, '..', '..', '..', '..', 'tools', 'evals', 'is-main.ts'), join(repo, 'tools', 'evals', 'is-main.ts'));
  writeFileSync(join(repo, 'tools', 'evals', 'package.json'), '{"type":"module"}\n');

  return copy;
}

function runCommandLine(files: Record<string, string>): { status: number | null; stdout: string } {
  const { status, stdout } = spawnSync(process.execPath, [copyCommandLine(files)], { encoding: 'utf8', env: { ...process.env } });

  return { status, stdout };
}

test('the command line passes a plugins tree whose Markdown has no parameter property', () => {
  const files = { 'plugins/a.md': cleanLeaf, 'plugins/notes.txt': hitLeaf, 'plugins/sub/b.md': cleanLeaf };

  assert.deepEqual(runCommandLine(files), { status: 0, stdout: 'check-erasable-ts: 0 hit(s)\n' });
});

test('the command line fails on a parameter property in a nested Markdown file and prints its trimmed line', () => {
  assert.deepEqual(runCommandLine({ 'plugins/x/leaf.md': hitLeaf }), {
    status: 1,
    stdout: 'plugins/x/leaf.md:3: constructor(private n: N) {}\ncheck-erasable-ts: 1 hit(s)\n',
  });
});

test('the command line prints hits in sorted path order, a folder beside a same-named file included', () => {
  const { status, stdout } = runCommandLine({ 'plugins/b.md': hitLeaf, 'plugins/a.md': hitLeaf, 'plugins/a/x.md': hitLeaf });

  assert.deepEqual(
    { status, stdout },
    {
      status: 1,
      stdout: [
        'plugins/a.md:3: constructor(private n: N) {}',
        'plugins/a/x.md:3: constructor(private n: N) {}',
        'plugins/b.md:3: constructor(private n: N) {}',
        'check-erasable-ts: 3 hit(s)',
        '',
      ].join('\n'),
    },
  );
});

test('importing the command line without running it as the entry prints nothing and exits 0', () => {
  const copy = copyCommandLine({ 'plugins/leaf.md': hitLeaf });
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(copy).href)});`],
    { encoding: 'utf8', env: { ...process.env } },
  );

  assert.deepEqual({ status, stdout }, { status: 0, stdout: '' });
});
