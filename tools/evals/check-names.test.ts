import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { lintNames } from './check-names.ts';

const root = mkdtempSync(join(tmpdir(), 'evals-check-names-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

let repos = 0;

function git(dir: string, args: readonly string[]): string {
  const result = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', windowsHide: true });

  if (result.status !== 0) {
    throw new Error(result.stderr);
  }

  return result.stdout.trim();
}

function put(dir: string, files: Record<string, string>): void {
  for (const [path, contents] of Object.entries(files)) {
    const file = `${dir}/${path}`;
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, contents);
  }
}

// A fresh git repository under the temp root with each file at its path, every one committed.
function repo(files: Record<string, string>): string {
  repos++;
  const dir = `${root}/r${String(repos)}`;
  mkdirSync(dir, { recursive: true });
  git(dir, ['init', '-q']);
  put(dir, files);
  git(dir, ['add', '-A']);
  git(dir, ['-c', 'user.name=evals', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '--allow-empty', '-m', 'x']);

  return dir;
}

test('a committed file holding an old plugin name is one hit with its path, line and column', () => {
  const report = lintNames(repo({ 'notes.md': 'intro\nuse lz-tdd here, or lz-red.\n' }));

  assert.deepEqual([report.ok, report.hits], [false, ['notes.md:2:5: lz-tdd', 'notes.md:2:21: lz-red']]);
});

test('the same file with the old name replaced is no hit, and the report is ok', () => {
  const report = lintNames(repo({ 'notes.md': 'intro\nuse tddux here\n' }));

  assert.deepEqual(report, { ok: true, hits: [], files: 1 });
});

test('an untracked file that is not ignored is scanned; an ignored one is not', () => {
  const dir = repo({ '.gitignore': 'ignored.md\n' });
  put(dir, { 'new.md': 'lz-red\n', 'ignored.md': 'lz-red\n' });

  assert.deepEqual(lintNames(dir).hits, ['new.md:1:1: lz-red']);
});

test('a path carrying an old name is one path hit, however many segments carry one', () => {
  assert.deepEqual(lintNames(repo({ 'plugins/lz-tdd/lz-notes.md': 'clean\n' })).hits, ['plugins/lz-tdd/lz-notes.md: path']);
});

test('a symlink is skipped, so the file it points at is not read through it', () => {
  const dir = repo({ 'notes.md': 'clean\n' });
  put(root, { 'outside/target.md': 'lz-red\n' });
  symlinkSync(`${root}/outside/target.md`, `${dir}/link.md`, 'file');

  assert.deepEqual(lintNames(dir), { ok: true, hits: [], files: 1 });
});

test('the uppercase prefix with an underscore, the bare word and a camel-case identifier are each a hit; LZMA is not', () => {
  const text = 'set LZ_EVAL_REPO first\nthe lz skill\nconst lzTdd = runLzRed(LZMA);\n';

  assert.deepEqual(lintNames(repo({ 'notes.md': text })).hits, [
    'notes.md:1:5: LZ_EVAL_REPO',
    'notes.md:2:5: lz',
    'notes.md:3:7: lzTdd',
    'notes.md:3:18: LzRed',
  ]);
});

test('a match inside an SRI integrity token is no hit, and a hit after it on the line keeps its column', () => {
  const line = '{"integrity": "sha512-Ab+lz/Q9xw==", "other": "sha1-lz+0", "name": "lz-x"}';
  const report = lintNames(repo({ 'package-lock.json': `${line}\n` }));

  assert.deepEqual(report.hits, [`package-lock.json:1:${String(line.indexOf('lz-x') + 1)}: lz-x`]);
});
