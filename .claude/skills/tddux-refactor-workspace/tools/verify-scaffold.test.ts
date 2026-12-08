import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const skillParts = ['plugins', 'tddux', 'skills', 'tddux-refactor'];
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-verify-scaffold-'));

after(() => rmSync(root, { recursive: true, force: true }));

// verify-scaffold.mjs reads the skill four folders above itself, so a copy at the same depth checks a copied skill.
function runOnCopy(change: (text: string) => string): { status: number | null; stdout: string } {
  const copy = mkdtempSync(join(root, 'repo-'));
  const tools = join(copy, '.claude', 'skills', 'tddux-refactor-workspace', 'tools');
  const skill = join(copy, ...skillParts);
  mkdirSync(tools, { recursive: true });
  cpSync(join(import.meta.dirname, 'verify-scaffold.mjs'), join(tools, 'verify-scaffold.mjs'));
  cpSync(join(repo, ...skillParts), skill, { recursive: true });
  writeFileSync(join(skill, 'SKILL.md'), change(readFileSync(join(skill, 'SKILL.md'), 'utf8')));
  const { status, stdout } = spawnSync(process.execPath, [join(tools, 'verify-scaffold.mjs')], { encoding: 'utf8' });

  return { status, stdout };
}

test('the shipped skill copied unchanged passes, and SC3 reports the description length alone', () => {
  const { status, stdout } = runOnCopy((text) => text);

  assert.equal(status, 0);
  assert.match(stdout, /\[PASS\] SC3 description length <= 1536 -- \d+ chars\n/);
});

test('a description over 1536 characters fails SC3', () => {
  const { status, stdout } = runOnCopy((text) => text.replace('description: >-\n', `description: >-\n  ${'x'.repeat(1536)}\n`));

  assert.equal(status, 1);
  assert.match(stdout, /\[FAIL\] SC3 description length <= 1536 -- \d+ chars\n/);
});
