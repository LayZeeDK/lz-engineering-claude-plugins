import assert from 'node:assert/strict';
import { test } from 'node:test';

import { argVal, parseArgs, usageLine } from './args.ts';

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

const armNames = [
  'with_skill',
  'no_skill',
  'invoke_skill',
  'invoke_treatment',
  'invoke_forcing',
  'code_review',
  'variant_a',
  'variant_b',
  'variant_c',
];
const groupNames = ['both', 'all', 'd12', 'placement'];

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

test('the last of a repeated value flag wins, and an unknown word is reported before a bad --runs count after it', () => {
  assert.deepEqual(parseArgs(['--mode', 'apply', '--mode', 'recommend', '--cwd', 'a', '--cwd', 'b', '--arm', 'no_skill', '--arm', 'both']), {
    ...defaults,
    arm: 'both',
    cwd: 'b',
  });
  assert.deepEqual(parseArgs(['--dry-run', 'stray', '--runs', '0']), { error: 'unknown arg: stray' });
});

test('--runs N adds the run indices 1..N after any --run', () => {
  assert.deepEqual(parseArgs(['--run', '4', '--runs', '3']), { ...defaults, runs: [4, 1, 2, 3] });
  assert.deepEqual(parseArgs(['--runs', '1']), defaults);
});

test('a number given to another value flag adds no run indices', () => {
  assert.deepEqual(parseArgs(['--prompt', '3']), { ...defaults, prompts: ['3'] });
});

test('every arm and every group parses into a valid line', () => {
  [...armNames, ...groupNames].forEach((token) => {
    const extra = token === 'code_review' ? ['--synthetic-base'] : [];

    assert.deepEqual(parseArgs(['--arm', token, ...extra]), { ...defaults, arm: token, syntheticBase: extra.length > 0 }, token);
  });
});

test('the usage line names the flags, then every arm and every group in table order', () => {
  assert.equal(
    usageLine(),
    `usage: node run-e2e.ts [--suite <dir>] [--mode recommend|apply] [--arm ${[...armNames, ...groupNames].join('|')}] ` +
      '[--prompt <id>]... [--run <n>]... [--runs <n>] [--cwd <dir>] [--synthetic-base] [--force] [--dry-run] [--report]',
  );
});

test('each argument error returns its message instead of throwing', () => {
  const cases: readonly (readonly [readonly string[], string])[] = [
    [['--bogus'], 'unknown arg: --bogus'],
    [['--mode', 'write'], '--mode must be recommend|apply, got write'],
    [['--arm', 'bogus_arm'], 'unknown arm: bogus_arm'],
    // An inherited property of the table is not an arm.
    [['--arm', 'toString'], 'unknown arm: toString'],
    [['--arm', 'hasOwnProperty'], 'unknown arm: hasOwnProperty'],
    [
      ['--arm', 'code_review'],
      '--arm code_review requires --synthetic-base (code-review needs a synthetic empty-root diff baseline as its fixed point)',
    ],
    [['--run', '0'], '--run/--runs indices must be positive integers, got 0'],
    [['--run', '1', '--run', '1.5'], '--run/--runs indices must be positive integers, got 1, 1.5'],
    [['--runs', 'abc'], '--runs must be a positive integer, got abc'],
    [['--runs', '0'], '--runs must be a positive integer, got 0'],
    [['--runs', '2.5'], '--runs must be a positive integer, got 2.5'],
  ];

  cases.forEach(([argv, error]) => {
    assert.deepEqual(parseArgs(argv), { error }, argv.join(' '));
  });
});

test('a value flag at the end, before another flag or given an empty value is an error, never a fallback', () => {
  ['--mode', '--arm', '--prompt', '--run', '--runs', '--cwd', '--suite'].forEach((flag) => {
    assert.deepEqual(parseArgs([flag]), { error: `${flag} needs a value` }, flag);
    assert.deepEqual(parseArgs([flag, '--dry-run']), { error: `${flag} needs a value` }, `${flag} --dry-run`);
    assert.deepEqual(parseArgs([flag, '']), { error: `${flag} needs a value` }, `${flag} ''`);
  });
  assert.deepEqual(parseArgs(['--arm', 'both', '--runs', '--dry-run']), { error: '--runs needs a value' });
});

test('an arm or group with no code-review arm needs no --synthetic-base', () => {
  [...armNames.filter((name) => name !== 'code_review'), ...groupNames].forEach((token) => {
    assert.equal('error' in parseArgs(['--arm', token]), false, token);
  });
});

test('argVal reads the value after a flag, or the default when it is absent or empty', () => {
  assert.equal(argVal(['--suite', 'e2e-reference'], '--suite', 'here'), 'e2e-reference');
  assert.equal(argVal(['--dry-run'], '--suite', 'here'), 'here');
  assert.equal(argVal(['--suite'], '--suite', 'here'), 'here');
  assert.equal(argVal(['--suite', ''], '--suite', 'here'), 'here');
});
