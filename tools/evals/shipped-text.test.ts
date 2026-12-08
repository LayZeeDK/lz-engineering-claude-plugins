import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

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

test('a plugin.json is scanned like a Markdown file, and a .ts or .txt file or Markdown inside node_modules is not', () => {
  const dir = repo({
    '.claude-plugin/plugin.json': '{}',
    'notes.md': 'x',
    'src/sample.ts': '// x',
    'notes.txt': 'x',
    'node_modules/dep/README.md': 'x',
  });

  assert.deepEqual(scannedFiles(dir, ['plugins/tddux']), {
    problems: [],
    files: ['plugins/tddux/.claude-plugin/plugin.json', 'plugins/tddux/notes.md'],
  });
});
