import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { countMatches, located, matches, scannedFiles } from './shipped-text.ts';

const root = mkdtempSync(join(tmpdir(), 'lz-evals-shipped-text-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

let repos = 0;

// A fresh repository under the temp root holding each file at its path under plugins/lz-tdd.
function repo(contents: Record<string, string>): string {
  repos++;
  const dir = `${root}/r${String(repos)}`;

  for (const [path, text] of Object.entries(contents)) {
    const file = `${dir}/plugins/lz-tdd/${path}`;
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
  }

  return dir;
}

test('a hit is located by line and column, with single spaces, and a hit inside a longer one is dropped', () => {
  const found = matches('Intro.\nSee Jo\n  Ash; Ash again.', [/Jo\s+Ash/g, /Ash/g]);

  assert.deepEqual(located('notes.md', found), ['notes.md:2:5: Jo Ash', 'notes.md:3:8: Ash']);
});

test('a hit counts once, also for a pattern with a capture group', () => {
  assert.equal(countMatches('a ab b ab', /a(b)/g), 2);
});

test('a pattern without the g flag is refused, not counted', () => {
  assert.throws(() => countMatches('ab', /a(b)/), TypeError);
});

test('a named folder with no Markdown in it is a problem, not a clean scan', () => {
  assert.deepEqual(scannedFiles(repo({ 'src/sample.ts': '// x' }), ['plugins/lz-tdd/src']), {
    problems: ['no file to scan under plugins/lz-tdd/src'],
    files: [],
  });
});

test('a named path that does not exist is a problem, not a crash', () => {
  assert.deepEqual(scannedFiles(repo({ 'notes.md': 'x' }), ['plugins/lz-tdd/refernces']), {
    problems: ['plugins/lz-tdd/refernces: no such file or folder'],
    files: [],
  });
});

test('a folder reached through a link is not walked', () => {
  const dir = repo({ 'notes.md': 'x' });
  const outside = `${root}/outside${String(repos)}`;
  mkdirSync(outside, { recursive: true });
  writeFileSync(`${outside}/elsewhere.md`, 'y');
  symlinkSync(outside, `${dir}/plugins/lz-tdd/linked`, 'junction');

  assert.deepEqual(scannedFiles(dir, ['plugins/lz-tdd']), { problems: [], files: ['plugins/lz-tdd/notes.md'] });
});

test('named files and folders are scanned, each file once', () => {
  const dir = repo({ 'skills/a/SKILL.md': 'x', 'skills/b/SKILL.md': 'y' });

  assert.deepEqual(scannedFiles(dir, ['plugins/lz-tdd/skills/a', 'plugins/lz-tdd/skills/a/SKILL.md']), {
    problems: [],
    files: ['plugins/lz-tdd/skills/a/SKILL.md'],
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

  assert.deepEqual(scannedFiles(dir, ['plugins/lz-tdd']), {
    problems: [],
    files: ['plugins/lz-tdd/.claude-plugin/plugin.json', 'plugins/lz-tdd/notes.md'],
  });
});
