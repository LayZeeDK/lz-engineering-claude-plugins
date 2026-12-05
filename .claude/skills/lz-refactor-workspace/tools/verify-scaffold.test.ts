import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const skillParts = ['plugins', 'lz-tdd', 'skills', 'lz-refactor'];
const root = mkdtempSync(join(tmpdir(), 'lz-refactor-verify-scaffold-'));

after(() => rmSync(root, { recursive: true, force: true }));

// verify-scaffold.mjs reads the skill four folders above itself, so a copy at the same depth checks a copied skill.
function runOnCopy(change: (text: string) => string): { status: number | null; stdout: string } {
  const copy = mkdtempSync(join(root, 'repo-'));
  const tools = join(copy, '.claude', 'skills', 'lz-refactor-workspace', 'tools');
  const skill = join(copy, ...skillParts);
  mkdirSync(tools, { recursive: true });
  cpSync(join(import.meta.dirname, 'verify-scaffold.mjs'), join(tools, 'verify-scaffold.mjs'));
  cpSync(join(repo, ...skillParts), skill, { recursive: true });
  writeFileSync(join(skill, 'SKILL.md'), change(readFileSync(join(skill, 'SKILL.md'), 'utf8')));
  const { status, stdout } = spawnSync(process.execPath, [join(tools, 'verify-scaffold.mjs')], { encoding: 'utf8' });

  return { status, stdout };
}

test('the shipped skill copied unchanged passes', () => {
  assert.equal(runOnCopy((text) => text).status, 0);
});

test('a quoted empty when_to_use ("" or \'\') reads as empty: no length counted and the readable check fails', () => {
  for (const quoted of ['""', "''"]) {
    const { status, stdout } = runOnCopy((text) => text.replace('name: lz-refactor\n', `name: lz-refactor\nwhen_to_use: ${quoted}\n`));

    assert.equal(status, 1);
    assert.match(stdout, /\[FAIL\] SC3 when_to_use readable -- when_to_use has no text/);
    assert.match(stdout, /SC3 description plus when_to_use length <= 1536 -- \d+ \+ 0 = /);
  }
});
