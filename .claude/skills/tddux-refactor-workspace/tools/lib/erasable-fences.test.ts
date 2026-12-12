import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';

import { erasableFences, tsFences } from './erasable-fences.ts';

const erasableMessage = "This syntax is not allowed when 'erasableSyntaxOnly' is enabled.";

function repoWith(t: TestContext, files: Readonly<Record<string, string>>): string {
  const root = mkdtempSync(join(tmpdir(), 'erasable-fences-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  Object.entries(files).forEach(([rel, text]) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  });

  return root;
}

function leaf(info: string, body: readonly string[]): string {
  return ['# Leaf', '', `\`\`\`${info}`, ...body, '```', ''].join('\n');
}

test('a parameter property after a decorator with nested parentheses is reported', (t) => {
  const markdown = leaf('ts', ['class A {', '  constructor(@Inject(forwardRef(() => Dep)) private readonly dep: Dep) {}', '}']);
  const root = repoWith(t, { 'plugins/a.md': markdown });

  assert.deepEqual(erasableFences(root), { fences: 1, findings: [{ file: 'plugins/a.md', line: 5, message: erasableMessage }] });
});

test('a parameter property in a tsx fence after JSX text with an apostrophe is reported', (t) => {
  const markdown = leaf('tsx', ["const note = <p>Don't panic</p>;", 'class Size {', '  constructor(private size: number) {}', '}']);
  const root = repoWith(t, { 'plugins/skill/view.md': markdown });

  assert.deepEqual(erasableFences(root), {
    fences: 1,
    findings: [{ file: 'plugins/skill/view.md', line: 6, message: erasableMessage }],
  });
});

test('a parameter property in a constructor shown without its class is reported', (t) => {
  const markdown = leaf('ts', ['// ...', '  constructor(private readonly x: number) {}', '  run() {}']);
  const root = repoWith(t, { 'plugins/a.md': markdown });

  assert.deepEqual(erasableFences(root), { fences: 1, findings: [{ file: 'plugins/a.md', line: 5, message: erasableMessage }] });
});

test('an export assignment is reported in a fence with no constructor and after a class with one', (t) => {
  const root = repoWith(t, {
    'plugins/a.md': leaf('ts', ['const v = <number>w;', 'export = v;']),
    'plugins/b.md': leaf('ts', ['class A {', '  constructor(x: number) {}', '}', 'export = A;']),
  });

  assert.deepEqual(erasableFences(root), {
    fences: 2,
    findings: [
      { file: 'plugins/a.md', line: 4, message: erasableMessage },
      { file: 'plugins/a.md', line: 5, message: erasableMessage },
      { file: 'plugins/b.md', line: 7, message: erasableMessage },
    ],
  });
});

test('an enum in an ignore fence is reported', (t) => {
  const root = repoWith(t, { 'plugins/a.md': leaf('ts ignore', ['enum Color { Red }']) });

  assert.deepEqual(erasableFences(root), { fences: 1, findings: [{ file: 'plugins/a.md', line: 4, message: erasableMessage }] });
});

test('a clean fence and a fence that only uses undeclared names give no finding', (t) => {
  const root = repoWith(t, {
    'plugins/clean.md': leaf('ts', ['export const one: number = 1;']),
    'plugins/snippet.md': leaf('typescript', ['const total = order.lines.reduce(sum, zero);', 'notify(customer, total);']),
  });

  assert.deepEqual(erasableFences(root), { fences: 2, findings: [] });
});

test('findings follow sorted path order and only Markdown under plugins is read', (t) => {
  const enumLeaf = leaf('mts', ['enum E { A }']);
  const root = repoWith(t, {
    'plugins/b.md': enumLeaf,
    'plugins/a/x.md': enumLeaf,
    'plugins/a.md': leaf('cts', ['namespace N { export const x = 1; }']),
    'plugins/notes.txt': enumLeaf,
    'docs/other.md': enumLeaf,
  });

  assert.deepEqual(
    erasableFences(root).findings.map(({ file, line }) => `${file}:${String(line)}`),
    ['plugins/a.md:4', 'plugins/a/x.md:4', 'plugins/b.md:4'],
  );
});

test('a repository without a plugins folder has no fences', (t) => {
  const root = repoWith(t, { 'README.md': leaf('ts', ['enum E { A }']) });

  assert.deepEqual(erasableFences(root), { fences: 0, findings: [] });
});

test('tsFences reads TypeScript fences only, tilde and indented ones included, with the line of the first body line', () => {
  const markdown = [
    '```js',
    'enum Js { A }',
    '```',
    '~~~TS title="a.ts"',
    'a',
    '~~~~',
    '  ``` tsx',
    '  b',
    '  ```',
    '```typescript',
    'c',
  ].join('\n');

  assert.deepEqual(tsFences(markdown), [
    { extension: 'ts', firstLine: 5, code: 'a' },
    { extension: 'tsx', firstLine: 8, code: '  b' },
    { extension: 'ts', firstLine: 11, code: 'c' },
  ]);
});

test('tsFences does not close a fence on another character, a shorter run or an info string', () => {
  assert.deepEqual(tsFences(['```ts', '~~~', 'x', '```'].join('\n')), [{ extension: 'ts', firstLine: 2, code: '~~~\nx' }]);
  assert.deepEqual(tsFences(['~~~~cts', '~~~', 'x', '~~~~'].join('\n')), [{ extension: 'cts', firstLine: 2, code: '~~~\nx' }]);
  assert.deepEqual(tsFences(['~~~mts', '~~~js', 'x', '~~~'].join('\n')), [{ extension: 'mts', firstLine: 2, code: '~~~js\nx' }]);
});

test('tsFences closes a fence on a run followed only by spaces or indented differently, and a fence left open keeps every line', () => {
  assert.deepEqual(tsFences(['```ts', 'x', '```   ', 'y'].join('\n')), [{ extension: 'ts', firstLine: 2, code: 'x' }]);
  assert.deepEqual(tsFences(['```ts', 'x', '  ```', '  ```ts', 'y', '```'].join('\n')), [
    { extension: 'ts', firstLine: 2, code: 'x' },
    { extension: 'ts', firstLine: 5, code: 'y' },
  ]);
  assert.deepEqual(tsFences(['```ts', 'a', 'b'].join('\n')), [{ extension: 'ts', firstLine: 2, code: 'a\nb' }]);
});

test('tsFences ignores backticks in the middle of a prose line and a fence that is not TypeScript left open', () => {
  assert.deepEqual(tsFences(['Inline ```ts is not a fence.', 'x'].join('\n')), []);
  assert.deepEqual(tsFences(['Inline ``` either.', '```ts', 'y', '```'].join('\n')), [{ extension: 'ts', firstLine: 3, code: 'y' }]);
  assert.deepEqual(tsFences(['```text', 'x'].join('\n')), []);
});
