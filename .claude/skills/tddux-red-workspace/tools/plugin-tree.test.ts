import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { after, test } from 'node:test';

import { BuildFailure, declaredDeltas, hashTree, manifestRel, repoRoot, runBuilder, sourceDir, untouchedLine } from './plugin-tree.ts';

const realRepo = join(import.meta.dirname, '..', '..', '..', '..');
const root = mkdtempSync(join(tmpdir(), 'plugin-tree-'));

after(() => rmSync(root, { recursive: true, force: true }));

function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

function put(file: string, text: string): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

// The returned text, or the failure message.
function failureOf(run: () => unknown): string {
  try {
    return String(run());
  } catch (error) {
    return error instanceof BuildFailure ? error.message : `not a BuildFailure: ${String(error)}`;
  }
}

test('the paths climb four folders to the repo root', () => {
  assert.deepEqual(
    [repoRoot, sourceDir, manifestRel],
    [resolve(realRepo), join(resolve(realRepo), 'plugins', 'tddux'), join('.claude-plugin', 'plugin.json')],
  );
});

test('hashTree maps every file at any depth to its sha256, by path relative to the root, and skips links', () => {
  const dir = mkdtempSync(join(root, 'tree-'));

  put(join(dir, 'a.md'), 'a');
  put(join(dir, 'b', 'c', 'd.md'), 'd');
  mkdirSync(join(dir, 'empty'));
  symlinkSync(join(dir, 'b'), join(dir, 'link'), 'junction');

  assert.deepEqual(
    hashTree(dir),
    new Map([
      ['a.md', sha256('a')],
      [join('b', 'c', 'd.md'), sha256('d')],
    ]),
  );
});

test('declaredDeltas returns the sorted added, edited and removed lines when they match the declaration in any order', () => {
  const dir = mkdtempSync(join(root, 'deltas-'));

  put(join(dir, 'kept.md'), 'kept');
  put(join(dir, 'edited.md'), 'new');
  put(join(dir, 'added.md'), 'added');

  const before = new Map([
    ['kept.md', sha256('kept')],
    ['edited.md', sha256('old')],
    ['removed.md', sha256('removed')],
  ]);
  const declared = ['removed removed.md', 'added   added.md', 'edited  edited.md'];

  assert.deepEqual(declaredDeltas('v', dir, before, declared).deltas, ['added   added.md', 'edited  edited.md', 'removed removed.md']);
  assert.equal(
    failureOf(() => declaredDeltas('v', dir, before, ['added   added.md'])),
    'v: expected exactly 1 delta(s) (added   added.md), got 3:\n  added   added.md\n  edited  edited.md\n  removed removed.md',
  );
});

test('untouchedLine reports the hashed source, and every changed, removed or added file', () => {
  const from = mkdtempSync(join(root, 'source-'));

  put(join(from, 'a.md'), 'a\n');
  put(join(from, manifestRel), '{"name":"tddux"}\n');
  put(join(from, 'new.md'), 'new\n');

  const shipped = hashTree(from);
  const mutated = (before: ReadonlyMap<string, string>) => failureOf(() => untouchedLine(from, before, root));

  assert.equal(mutated(shipped), `[OK] source tree ${basename(from)} UNTOUCHED: 3 files hashed before and after, all identical`);
  assert.equal(mutated(new Map([...shipped, ['a.md', 'x']])), 'the shipped tree was MUTATED by the build: 1 changed/removed, 0 added:\n  a.md');
  assert.equal(mutated(new Map([...shipped].filter(([rel]) => rel !== 'new.md'))), 'the shipped tree was MUTATED by the build: 0 changed/removed, 1 added:\n  new.md');
  assert.equal(
    mutated(new Map([['gone.md', 'x'], ['a.md', 'x'], [manifestRel, shipped.get(manifestRel) ?? '']])),
    'the shipped tree was MUTATED by the build: 2 changed/removed, 1 added:\n  gone.md\n  a.md\n  new.md',
  );
});

test('runBuilder exits 0 on success, 1 on a build failure and 2 on any other error, printing the message', (t) => {
  const printed: string[] = [];

  t.mock.method(console, 'error', (line: string) => {
    printed.push(line);
  });

  const exitCodes = [
    () => undefined,
    () => {
      throw new BuildFailure('bad tree');
    },
    () => {
      throw new Error('unreadable');
    },
  ].map((main) => {
    process.exitCode = 0;
    runBuilder(main);

    return process.exitCode;
  });

  process.exitCode = 0;

  assert.deepEqual([exitCodes, printed], [[0, 1, 2], ['[FAIL] bad tree', '[ERROR] unreadable']]);
});
