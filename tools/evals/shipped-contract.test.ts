import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { evalRepo } from './cases.ts';
import { isRecord, requireRecord } from './guards.ts';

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

// Narrowing stays out of the test body: a mutant that throws after an assertion leaves later narrowing unreachable,
// which the type checker reports as a compile error instead of letting the test kill it.
function tdduxEntry(marketplace: Record<string, unknown>): unknown {
  const plugins = marketplace['plugins'];

  return Array.isArray(plugins) ? plugins.find((item: unknown) => isRecord(item) && item['name'] === 'tddux') : undefined;
}

test('docs and manifests name tddux-coach', () => {
  assert.ok(count(folded('README.md'), 'tddux-coach') >= 4);
  assert.ok(count(folded('plugins/tddux/README.md'), 'tddux-coach') >= 1);

  const pluginFile = 'plugins/tddux/.claude-plugin/plugin.json';
  const marketplaceFile = '.claude-plugin/marketplace.json';
  const plugin = requireRecord(JSON.parse(folded(pluginFile)), pluginFile);
  const entry = requireRecord(tdduxEntry(requireRecord(JSON.parse(folded(marketplaceFile)), marketplaceFile)), `${marketplaceFile} tddux plugin`);

  [
    { file: pluginFile, manifest: plugin },
    { file: marketplaceFile, manifest: entry },
  ].forEach(({ file, manifest }) => {
    const description = manifest['description'];

    assert.ok(typeof description === 'string' && description.includes('tddux-coach'), `${file} description is not a string naming tddux-coach`);
  });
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
