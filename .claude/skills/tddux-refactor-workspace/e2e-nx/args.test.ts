import assert from 'node:assert/strict';
import { test } from 'node:test';

import { argVal, armTokens, expandArms, parseArgs } from './args.ts';

const defaults = {
  mode: 'recommend',
  arm: 'with_skill',
  prompts: [],
  runs: [1],
  dryRun: false,
  report: false,
  cwd: null,
  force: false,
  syntheticBase: false,
};

function errorOf(argv: readonly string[]): string {
  try {
    parseArgs(argv);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }

  return 'no error';
}

test('no arguments give the defaults', () => {
  assert.deepEqual(parseArgs([]), defaults);
});

test('every flag lands in its field', () => {
  assert.deepEqual(
    parseArgs([
      '--dry-run',
      '--report',
      '--force',
      '--synthetic-base',
      '--mode',
      'apply',
      '--arm',
      'code_review',
      '--prompt',
      'p1',
      '--prompt',
      'p3',
      '--run',
      '2',
      '--cwd',
      'checkout',
      '--suite',
      'e2e-gilded-rose',
    ]),
    {
      mode: 'apply',
      arm: 'code_review',
      prompts: ['p1', 'p3'],
      runs: [2],
      dryRun: true,
      report: true,
      cwd: 'checkout',
      force: true,
      syntheticBase: true,
    },
  );
});

test('--runs N adds the run indices 1..N after any --run', () => {
  assert.deepEqual(parseArgs(['--run', '4', '--runs', '3']).runs, [4, 1, 2, 3]);
  assert.deepEqual(parseArgs(['--runs', '0']).runs, [1]);
});

test('every arm and group token parses', () => {
  armTokens.forEach((token) => {
    const extra = token === 'code_review' ? ['--synthetic-base'] : [];

    assert.equal(parseArgs(['--arm', token, ...extra]).arm, token);
  });
  assert.deepEqual(armTokens, [
    'with_skill',
    'no_skill',
    'invoke_skill',
    'invoke_treatment',
    'invoke_forcing',
    'code_review',
    'both',
    'all',
    'd12',
    'variant_a',
    'variant_b',
    'variant_c',
    'placement',
  ]);
});

test('a bad argument throws the message it always has', () => {
  assert.equal(errorOf(['--bogus']), 'unknown arg: --bogus');
  assert.equal(errorOf(['--mode', 'write']), '--mode must be recommend|apply, got write');
  assert.equal(errorOf(['--mode']), '--mode must be recommend|apply, got undefined');
  assert.equal(
    errorOf(['--arm', 'bogus_arm']),
    '--arm must be with_skill|no_skill|invoke_skill|invoke_treatment|invoke_forcing|code_review|both|all|d12|variant_a|variant_b|variant_c|placement, got bogus_arm',
  );
  assert.equal(
    errorOf(['--arm', 'code_review']),
    '--arm code_review requires --synthetic-base (code-review needs a synthetic empty-root diff baseline as its fixed point)',
  );
  assert.equal(errorOf(['--run', '0']), '--run/--runs indices must be positive integers, got 0');
  assert.equal(errorOf(['--run', '1', '--run', '1.5']), '--run/--runs indices must be positive integers, got 1, 1.5');
  assert.equal(errorOf(['--run']), '--run/--runs indices must be positive integers, got NaN');
});

test('--prompt and --cwd without a value fall back to an empty name and no cwd', () => {
  assert.deepEqual(parseArgs(['--prompt']).prompts, ['']);
  assert.equal(parseArgs(['--cwd']).cwd, null);
});

test('the groups expand in arm order and a single arm stands for itself', () => {
  assert.deepEqual(expandArms('both'), ['with_skill', 'no_skill']);
  assert.deepEqual(expandArms('all'), ['with_skill', 'no_skill', 'invoke_skill']);
  assert.deepEqual(expandArms('d12'), ['invoke_skill', 'invoke_treatment', 'invoke_forcing']);
  assert.deepEqual(expandArms('placement'), ['variant_a', 'variant_b', 'variant_c']);
  assert.deepEqual(expandArms('code_review'), ['code_review']);
});

test('argVal reads the value after a flag, or the default when it is absent or empty', () => {
  assert.equal(argVal(['--suite', 'e2e-reference'], '--suite', 'here'), 'e2e-reference');
  assert.equal(argVal(['--dry-run'], '--suite', 'here'), 'here');
  assert.equal(argVal(['--suite'], '--suite', 'here'), 'here');
  assert.equal(argVal(['--suite', ''], '--suite', 'here'), 'here');
});
