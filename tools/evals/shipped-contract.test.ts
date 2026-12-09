import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { evalRepo } from './cases.ts';

const repo = evalRepo(process.env);
const skills = join(repo, 'plugins', 'tddux', 'skills');

function folded(path: string): string {
  return readFileSync(join(repo, path), 'utf8').replace(/\s+/g, ' ');
}

function count(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

muirTestEach(['tddux-red', 'tddux-tpp', 'tddux-refactor'])('the doing skill %s forbids installing a dependency to get a test run', (skill) => {
  const text = folded(join('plugins', 'tddux', 'skills', skill, 'SKILL.md'));
  assert.ok(text.includes('Never install a dependency'), `${skill} lost the no-install rule`);
});

test('the seven folded leaves are each linked from the smell route', async (t) => {
  const smellDir = join(skills, 'tddux-refactor', 'references', 'smells');
  const route = [
    readFileSync(join(skills, 'tddux-refactor', 'references', 'smells.md'), 'utf8'),
    ...readdirSync(smellDir).map((name) => readFileSync(join(smellDir, name), 'utf8')),
  ].join('\n');
  const leaves = [
    'encapsulate-collection.md',
    'parameterize-function.md',
    'return-modified-value.md',
    'functor-and-monad.md',
    'lens-and-optics.md',
    'normalized-store.md',
    'transducers.md',
  ];

  await muirTestEach(leaves)('%s is linked from the smell route', { parent: t }, (leaf) => {
    assert.ok(route.includes(leaf), `${leaf} is not linked from the smell route`);
  });
});

test('docs and manifests name tddux-coach', () => {
  assert.ok(count(folded('README.md'), 'tddux-coach') >= 4);
  assert.ok(count(folded('plugins/tddux/README.md'), 'tddux-coach') >= 1);

  const pluginDescription = JSON.parse(folded('plugins/tddux/.claude-plugin/plugin.json')).description;
  const entry = JSON.parse(folded('.claude-plugin/marketplace.json')).plugins.find(
    (plugin: { name: string }) => plugin.name === 'tddux',
  );

  for (const description of [pluginDescription, entry.description]) {
    assert.ok(description.includes('tddux-coach'));
  }
});

muirTestEach(['README.md', 'plugins/tddux/README.md', 'plugins/tddux/.claude-plugin/plugin.json', '.claude-plugin/marketplace.json'])(
  '%s never mentions coaching without naming tddux-coach',
  (path) => {
    const stray = folded(path).toLowerCase().replaceAll('tddux-coach', '');
    assert.ok(!stray.includes('coach'), `${path} mentions coaching without naming tddux-coach`);
  },
);

test('the version lives in plugin.json only', () => {
  assert.ok(folded('plugins/tddux/.claude-plugin/plugin.json').includes('"version": "0.1.0"'));
  assert.ok(!folded('.claude-plugin/marketplace.json').includes('"version"'));
});

test('PROJECT.md marks the old core value superseded', () => {
  assert.ok(folded('.planning/PROJECT.md').includes('Superseded in Phase 23'));
});
