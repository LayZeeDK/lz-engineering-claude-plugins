import assert from 'node:assert/strict';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

import {
  arms,
  codeReviewCommand,
  expandArms,
  forcingDir,
  groups,
  isArm,
  isGroup,
  mattpocockDir,
  pluginDir,
  treatmentDir,
  variantBDir,
  variantCDir,
} from './arms.ts';
import { buildCmd } from './command.ts';

const repoRoot = resolve(import.meta.dirname, '..', '..', '..', '..');

test('the plugin trees sit at their fixed places under the repository', () => {
  assert.deepEqual(
    [pluginDir, treatmentDir, forcingDir, variantBDir, variantCDir],
    [
      join(repoRoot, 'plugins', 'tddux'),
      join(repoRoot, 'out', 'tddux-treatment'),
      join(repoRoot, 'out', 'tddux-forcing'),
      join(repoRoot, 'out', 'tddux-variant-b'),
      join(repoRoot, 'out', 'tddux-variant-c'),
    ],
  );
  assert.equal(
    mattpocockDir,
    process.env['MATTPOCOCK_DIR'] || join(homedir(), '.claude', 'plugins', 'cache', 'mattpocock', 'mattpocock-skills', '1.2.0'),
  );
  assert.equal(codeReviewCommand, '/mattpocock-skills:code-review');
});

test('the table holds every arm in order with its tree, prompt kind and Bash permission', () => {
  assert.deepEqual(Object.entries(arms), [
    ['with_skill', { pluginDir, prompt: 'natural', bashAllowed: false }],
    ['no_skill', { pluginDir: null, prompt: 'natural', bashAllowed: false }],
    ['invoke_skill', { pluginDir, prompt: 'invoke', bashAllowed: false }],
    ['invoke_treatment', { pluginDir: treatmentDir, prompt: 'invoke', bashAllowed: false }],
    ['invoke_forcing', { pluginDir: forcingDir, prompt: 'invoke', bashAllowed: false }],
    ['code_review', { pluginDir: mattpocockDir, prompt: 'codeReview', bashAllowed: true }],
    ['variant_a', { pluginDir, prompt: 'natural', bashAllowed: false }],
    ['variant_b', { pluginDir: variantBDir, prompt: 'natural', bashAllowed: false }],
    ['variant_c', { pluginDir: variantCDir, prompt: 'natural', bashAllowed: false }],
  ]);
});

test('only the no_skill baseline loads no plugin tree', () => {
  assert.deepEqual(
    Object.entries(arms)
      .filter(([, spec]) => spec.pluginDir === null)
      .map(([name]) => name),
    ['no_skill'],
  );
});

test('the groups keep their members and order, and every member is a table key', () => {
  assert.deepEqual(groups, {
    both: ['with_skill', 'no_skill'],
    all: ['with_skill', 'no_skill', 'invoke_skill'],
    d12: ['invoke_skill', 'invoke_treatment', 'invoke_forcing'],
    placement: ['variant_a', 'variant_b', 'variant_c'],
  });
  Object.values(groups)
    .flat()
    .forEach((member) => {
      assert.equal(Object.hasOwn(arms, member), true, member);
    });
});

test('a group expands to its members and an arm stands for itself', () => {
  assert.deepEqual(expandArms('both'), ['with_skill', 'no_skill']);
  assert.deepEqual(expandArms('all'), ['with_skill', 'no_skill', 'invoke_skill']);
  assert.deepEqual(expandArms('d12'), ['invoke_skill', 'invoke_treatment', 'invoke_forcing']);
  assert.deepEqual(expandArms('placement'), ['variant_a', 'variant_b', 'variant_c']);
  assert.deepEqual(expandArms('code_review'), ['code_review']);
});

test('isArm and isGroup accept own table keys only', () => {
  assert.deepEqual(
    ['with_skill', 'both', 'toString', 'constructor', ''].map((value) => [isArm(value), isGroup(value)]),
    [
      [true, false],
      [false, true],
      [false, false],
      [false, false],
      [false, false],
    ],
  );
});

test('buildCmd puts exactly the table tree after --plugin-dir for each arm, in both modes', () => {
  (['recommend', 'apply'] as const).forEach((mode) => {
    Object.entries(arms).forEach(([name, spec]) => {
      if (!isArm(name)) {
        assert.fail(`not an arm: ${name}`);
      }

      const cmd = buildCmd('P', name, mode);
      const at = cmd.indexOf('--plugin-dir');

      assert.deepEqual(at < 0 ? null : cmd.slice(at), spec.pluginDir === null ? null : ['--plugin-dir', spec.pluginDir], `${mode}/${name}`);
    });
  });
});
