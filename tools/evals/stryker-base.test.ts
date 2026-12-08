import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = join(import.meta.dirname, '..', '..');

function read(...parts: readonly string[]): string {
  return readFileSync(join(repo, ...parts), 'utf8').replaceAll('\r\n', '\n');
}

// tsconfigFile and tempDirName differ per location; every other non-comment line is shared.
function shared(...parts: readonly string[]): string {
  return read(...parts)
    .split('\n')
    .filter((line) => !/^\s*\/\/|tsconfigFile:|tempDirName:/.test(line))
    .join('\n');
}

test('the workspace Stryker bases match tools/evals apart from tsconfigFile and tempDirName', () => {
  const evals = shared('tools', 'evals', 'stryker.base.ts');

  assert.equal(shared('.claude', 'skills', 'tddux-red-workspace', 'stryker.base.ts'), evals, 'tddux-red-workspace/stryker.base.ts drifted');
  assert.equal(shared('.claude', 'skills', 'tddux-refactor-workspace', 'stryker.base.ts'), evals, 'tddux-refactor-workspace/stryker.base.ts drifted');
});
