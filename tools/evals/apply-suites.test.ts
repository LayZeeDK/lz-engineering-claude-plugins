import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';
import { z } from 'zod';

import { treeFiles } from './cases.ts';
import { readJson } from './guards.ts';
import { git } from './stage.ts';

const applyRoot = join(import.meta.dirname, '..', '..', 'evals', 'tddux-apply').replaceAll('\\', '/');

// The earlier suite versions that recorded run sets were measured against; each must stay byte for byte as it is.
const pinned = [
  ['apply-loop', '3cef578c8d1d638f3df904dda410f6509b5289e8a27c0441e0c176aa55ce7f82'],
  ['apply-tddux-red', 'fcd6f57e968d033d273ac633594b3df2b3d34848412fa28362fa43088534a6aa'],
  ['apply-tddux-red-invoke', 'aeb60a96d3f1119e8347ba075e622167c47a02cc201a40014dc790f91657a08a'],
  ['apply-tddux-red-srvx', '2fc4aa064dea75afe26f63a70088b742fa10c39ab18a41824d0d111cc15806a2'],
  ['apply-tddux-red-srvx-invoke', 'f6aba3f122154567d6fced291a40724c7b83b5b2dbbdbf1dce0e7c62b103dd03'],
  ['apply-tddux-refactor', 'a1cf0bb6f5a0eea4acafdfd928533e992af24a18ef7819fdae7ba860c10771ae'],
  ['apply-tddux-refactor-invoke', 'b39e966e5c3f5de988f0e149a73ac6924e83a49682c95e8fe158e2488d593a75'],
  ['apply-tddux-tpp', '18983f68e2c928c026c94a8be55614df4add7ad5577d370d72dbf4e44d44728c'],
  ['apply-tddux-tpp-invoke', '05ea64d69c068d5537f46e8e19da3991b0f28d6bc4289f5dcdd68b54b32a4810'],
  ['apply-tddux-tpp-prior-red', '2d15c3246acfa34d768195245a27b15fca475d6842d42402cf3f1d0fc03fabbf'],
] as const;

const runnerRules = 'Read({plugin}/**) Bash(npx vitest *) Bash(npx tsc *)';

const versions = [
  ['apply-tddux-red-v2', 'apply-tddux-red', `Edit(test/vitest/**) ${runnerRules}`],
  ['apply-tddux-red-v2-invoke', 'apply-tddux-red-invoke', `Edit(test/vitest/**) ${runnerRules}`],
  ['apply-tddux-red-srvx-v2', 'apply-tddux-red-srvx', `Edit(test/**) ${runnerRules}`],
  ['apply-tddux-red-srvx-v2-invoke', 'apply-tddux-red-srvx-invoke', `Edit(test/**) ${runnerRules}`],
  ['apply-tddux-tpp-v2', 'apply-tddux-tpp', `Edit(app/gilded-rose.ts) ${runnerRules}`],
  ['apply-tddux-tpp-v2-invoke', 'apply-tddux-tpp-invoke', `Edit(app/gilded-rose.ts) ${runnerRules}`],
  ['apply-tddux-tpp-prior-red-v2', 'apply-tddux-tpp-prior-red', `Edit(app/gilded-rose.ts) ${runnerRules}`],
  ['apply-tddux-refactor-v2', 'apply-tddux-refactor', `Edit(app/**) ${runnerRules}`],
  ['apply-tddux-refactor-v2-invoke', 'apply-tddux-refactor-invoke', `Edit(app/**) ${runnerRules}`],
  ['apply-loop-v2', 'apply-loop', `Edit(app/**) Edit(test/**) ${runnerRules}`],
] as const;

const npmRule = `${'Bash('}${'npm'}`;

// The rules that would let a session edit package.json, or run what it says, without a prompt. Rules are separated by
// spaces outside parentheses, as in `Bash(npx tsc *)`.
function forbiddenRules(allow: string): string[] {
  return (allow.match(/[^\s(]+(?:\([^)]*\))?/g) ?? [])
    .filter((rule) => rule === 'Edit' || rule === 'Write' || rule.startsWith('Write(') || rule.startsWith(npmRule));
}

// The pins below and the port-cases drift test compare bytes, so the trees must not take a checkout's core.autocrlf.
test('every file in the byte-compared suite trees checks out with LF line endings whatever core.autocrlf says', () => {
  // No output splits to [''], which the filter keeps, so an empty listing fails too.
  const lines = git(join(applyRoot, '..', '..'), ['ls-files', '--eol', '--', 'evals/tddux', 'evals/tddux-apply']).split('\n');

  assert.deepEqual(lines.filter((line) => !/\sattr\/text=auto eol=lf\s/.test(line)), []);
});

// Folder-relative paths, each followed by its bytes, in sorted path order.
function folderHash(suite: string): string {
  const hash = createHash('sha256');

  treeFiles(applyRoot, suite).forEach((path) => {
    hash.update(`${path.slice(suite.length + 1)}\0`);
    hash.update(readFileSync(`${applyRoot}/${path}`));
    hash.update('\0');
  });

  return hash.digest('hex');
}

// The suite.json as written, keys in file order and no defaults filled in, so it serializes back to its own bytes.
function suiteJson(suite: string): Record<string, unknown> {
  return readJson(`${applyRoot}/${suite}/suite.json`, z.record(z.string(), z.unknown()));
}

// The case files of a suite as [path, bytes], each path with the case-folder prefix of `as` in place of the suite's.
function caseFiles(suite: string, as: string): Array<readonly [string, Buffer]> {
  return treeFiles(applyRoot, suite)
    .map((path) => path.slice(suite.length + 1))
    .filter((path) => path !== 'suite.json')
    .map((path) => [`${as}${path.slice(suite.length)}`, readFileSync(`${applyRoot}/${suite}/${path}`)] as const);
}

muirTestEach(pinned)('the earlier suite version %s hashes to %s', (suite, sha256) => {
  assert.equal(folderHash(suite), sha256, `${suite} changed`);
});

test('an earlier suite grants bare Edit and Write and both npm rules, and a path-scoped Write is caught too', () => {
  const earlier = suiteJson('apply-tddux-red')['allow'];

  assert.deepEqual(forbiddenRules(String(earlier)), ['Edit', 'Write', `${npmRule} test:*)`, `${npmRule} run:*)`]);
  assert.deepEqual(forbiddenRules('Write(app/**) Edit(app/**) Bash(npx vitest *)'), ['Write(app/**)']);
});

muirTestEach(versions)('%s is %s with the scoped grant "%s" and the v2 twin', (suite, earlier, allow) => {
  const before = suiteJson(earlier);
  const twin = 'invokeTwin' in before ? { invokeTwin: `${suite}-invoke` } : {};
  const expected = { ...before, allow, ...twin };

  assert.equal(readFileSync(`${applyRoot}/${suite}/suite.json`, 'utf8'), `${JSON.stringify(expected, null, 2)}\n`);
  assert.deepEqual(forbiddenRules(allow), []);
  assert.deepEqual(caseFiles(suite, earlier), caseFiles(earlier, earlier));
});
