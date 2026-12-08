import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { countMatches, located, matches, scannedFiles } from './shipped-text.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-shipped-text-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

let repos = 0;

// A fresh repository under the temp root holding each file at its path under plugins/tddux.
function repo(contents: Record<string, string>): string {
  repos++;
  const dir = `${root}/r${String(repos)}`;

  for (const [path, text] of Object.entries(contents)) {
    const file = `${dir}/plugins/tddux/${path}`;
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
  }

  return dir;
}

test('a hit is located by line and column, with single spaces, and a hit inside a longer one is dropped', () => {
  const found = matches('Intro.\nSee Jo\n  Ash; Ash again.', [/Jo\s+Ash/g, /Ash/g]);

  assert.deepEqual(located('notes.md', found), ['notes.md:2:5: Jo Ash', 'notes.md:3:8: Ash']);
});

muirTestEach([
  [[/Jo/g, /Jo\s+Ash/g]],
  [[/Jo\s+Ash/g, /Jo/g]],
])('of two hits that start together, the longer is kept whichever pattern comes first (%s)', (patterns) => {
  assert.deepEqual(matches('Jo Ash', patterns), [{ line: 1, column: 1, text: 'Jo Ash' }]);
});

test('a hit that starts where the last one ends is kept', () => {
  assert.deepEqual(located('a.md', matches('JoJo', [/Jo/g])), ['a.md:1:1: Jo', 'a.md:1:3: Jo']);
});

test('a pattern without the g flag is refused, not counted', () => {
  assert.throws(() => countMatches('ab', /a(b)/), TypeError);
});

test('a named folder with no Markdown in it is a problem, not a clean scan', () => {
  assert.deepEqual(scannedFiles(repo({ 'src/sample.ts': '// x' }), ['plugins/tddux/src']), {
    problems: ['no file to scan under plugins/tddux/src'],
    files: [],
  });
});

test('a named path that does not exist is a problem, not a crash', () => {
  assert.deepEqual(scannedFiles(repo({ 'notes.md': 'x' }), ['plugins/tddux/refernces']), {
    problems: ['plugins/tddux/refernces: no such file or folder'],
    files: [],
  });
});

test('a folder reached through a link is not walked', () => {
  const dir = repo({ 'notes.md': 'x' });
  const outside = `${root}/outside${String(repos)}`;
  mkdirSync(outside, { recursive: true });
  writeFileSync(`${outside}/elsewhere.md`, 'y');
  symlinkSync(outside, `${dir}/plugins/tddux/linked`, 'junction');

  assert.deepEqual(scannedFiles(dir, ['plugins/tddux']), { problems: [], files: ['plugins/tddux/notes.md'] });
});

test('named files and folders are scanned, each file once', () => {
  const dir = repo({ 'skills/a/SKILL.md': 'x', 'skills/b/SKILL.md': 'y' });

  assert.deepEqual(scannedFiles(dir, ['plugins/tddux/skills/a', 'plugins/tddux/skills/a/SKILL.md']), {
    problems: [],
    files: ['plugins/tddux/skills/a/SKILL.md'],
  });
});

test('a named file is scanned, and the files come back sorted whatever order the paths are named in', () => {
  const dir = repo({ 'skills/a/SKILL.md': 'x', 'skills/b/SKILL.md': 'y' });

  assert.deepEqual(scannedFiles(dir, ['plugins/tddux/skills/b/SKILL.md']), { problems: [], files: ['plugins/tddux/skills/b/SKILL.md'] });
  assert.deepEqual(scannedFiles(dir, ['plugins/tddux/skills/b', 'plugins/tddux/skills/a']), {
    problems: [],
    files: ['plugins/tddux/skills/a/SKILL.md', 'plugins/tddux/skills/b/SKILL.md'],
  });
});

test('two named folders with nothing to scan are named in one problem', () => {
  const dir = repo({ 'a/x.ts': '', 'b/y.ts': '' });

  assert.deepEqual(scannedFiles(dir, ['plugins/tddux/a', 'plugins/tddux/b']), { problems: ['no file to scan under plugins/tddux/a, plugins/tddux/b'], files: [] });
});

test('a node_modules folder named as the folder to walk is not scanned either', () => {
  const dir = repo({ 'node_modules/dep/README.md': 'x' });

  assert.deepEqual(scannedFiles(`${dir}/plugins/tddux`, ['node_modules']), { problems: ['no file to scan under node_modules'], files: [] });
});

test('a plugin.json is scanned like a Markdown file, and a .ts, .txt, .mdx or .jsonc file or Markdown inside node_modules is not', () => {
  const dir = repo({
    '.claude-plugin/plugin.json': '{}',
    '.claude-plugin/plugin.jsonc': '{}',
    'notes.md': 'x',
    'notes.mdx': 'x',
    'src/sample.ts': '// x',
    'notes.txt': 'x',
    'node_modules/dep/README.md': 'x',
  });

  assert.deepEqual(scannedFiles(dir, ['plugins/tddux']), {
    problems: [],
    files: ['plugins/tddux/.claude-plugin/plugin.json', 'plugins/tddux/notes.md'],
  });
});
