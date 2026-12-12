import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';

import {
  armMap,
  blockedTools,
  CheckFailure,
  checkComposition,
  type CompositionInputs,
  flagValue,
  flagValues,
  samePath,
  withoutPluginDir,
} from './selfcheck-composition.ts';

function collect(): { readonly lines: string[]; readonly print: (line: string) => void } {
  const lines: string[] = [];

  return { lines, print: (line) => lines.push(line) };
}

function failureOf(run: () => void): string {
  try {
    run();
  } catch (error) {
    return error instanceof CheckFailure ? error.message : `not a CheckFailure: ${String(error)}`;
  }

  return 'no failure';
}

test('armMap pairs each dry-run header with the argv line after it', () => {
  const stdout = [
    '--- recommend/variant_a/c1 ---',
    'argv: ["-p","x"]',
    'argv: ["ignored"]',
    '--- recommend/variant_b/c1 ---',
    'other line',
    'argv: ["-p","y"]',
    'note: --- recommend/variant_c/c1 ---',
    'argv: ["-p","z"]',
  ].join('\n');

  assert.deepEqual(
    armMap(stdout),
    new Map([
      ['variant_a', ['-p', 'x']],
      ['variant_b', ['-p', 'y']],
    ]),
  );
  assert.deepEqual(armMap('argv: ["no header"]'), new Map());
  assert.throws(() => armMap('--- r/variant_a/c1 ---\nargv: [1]'), { message: 'dry-run argv for variant_a is not a list of strings: argv: [1]' });
  assert.throws(() => armMap('--- r/variant_a/c1 ---\nargv: ["-p",1]'), { message: 'dry-run argv for variant_a is not a list of strings: argv: ["-p",1]' });
});

test('flagValue, flagValues and withoutPluginDir read and drop flags', () => {
  const argv = ['-p', 'hi', '--disallowedTools', 'Edit', 'Bash', '--plugin-dir', 'dir', '--model', 'm'];

  assert.deepEqual([flagValue(argv, '-p'), flagValue(argv, '--nope'), flagValue(['-p'], '-p')], ['hi', undefined, undefined]);
  assert.deepEqual(flagValues(argv, '--disallowedTools'), ['Edit', 'Bash']);
  assert.deepEqual(flagValues(['--x', 'a', 'b'], '--x'), ['a', 'b']);
  assert.deepEqual(flagValues(argv, '--nope'), []);
  assert.deepEqual(withoutPluginDir(argv), ['-p', 'hi', '--disallowedTools', 'Edit', 'Bash', '--model', 'm']);
  assert.deepEqual(withoutPluginDir(['-p', 'hi', '--x']), ['-p', 'hi', '--x']);
  assert.deepEqual(withoutPluginDir(['--plugin-dir', 'dir', '-p', 'hi']), ['-p', 'hi']);
});

test('samePath ignores the path form, and case only on Windows', () => {
  assert.equal(samePath('a/b', resolve('a', 'b'), 'linux'), true);
  assert.equal(samePath('A/b', 'a/b', 'win32'), true);
  assert.equal(samePath('A/b', 'a/b', 'linux'), false);
  assert.equal(samePath('a', 'b', 'win32'), false);
  // Lower case keeps the sharp s while upper case turns it into SS.
  assert.equal(samePath(String.fromCharCode(0xdf), 'ss', 'win32'), false);
});

const goodArgv = (dir: string): readonly string[] => ['-p', 'prompt', '--disallowedTools', ...blockedTools, '--plugin-dir', dir];

function composition(overrides: Partial<CompositionInputs> = {}, argvFor: (arm: string) => readonly string[] | undefined = (arm) => goodArgv(arm)): CompositionInputs {
  return {
    suite: { name: 's', prompts: [{ id: 'c1', file: 'c1.md' }, { id: 'c2', file: 'c2.md' }] },
    composeArms: () =>
      new Map(
        ['variant_a', 'variant_b', 'variant_c'].flatMap((arm) => {
          const argv = argvFor(arm);

          return argv === undefined ? [] : [[arm, argv] as const];
        }),
      ),
    pluginUnderTest: 'variant_a',
    variantBDir: 'variant_b',
    variantCDir: 'variant_c',
    builderVariants: [
      { id: 'variant-b', outName: 'x-variant-b' },
      { id: 'variant-c', outName: 'x-variant-c' },
    ],
    variantDest: (outName) => outName.replace('x-', '').replace('-', '_'),
    ...overrides,
  };
}

test('checkComposition prints the four OK lines for three distinct, matching arms', () => {
  const out = collect();

  checkComposition(composition(), out.print);

  assert.deepEqual(out.lines, [
    '[check 1] OK -- placement composed 3 arms x 2 prompt(s); 3 distinct plugin dirs; variant_a is the shipped tree',
    "[check 1] OK -- variant_b/variant_c match the driver's exported consts; all argv identical outside --plugin-dir; 5 tools blocked",
    '[check 1] OK -- builder destinations and driver consts are in SYNC for both generated trees',
    '[check 2] OK -- all 2 prompts BYTE-IDENTICAL across the 3 arms, none forced with a slash command',
  ]);
});

test('checkComposition names each way an arm can drift', () => {
  const check = (inputs: CompositionInputs): string => failureOf(() => checkComposition(inputs, () => undefined));
  const without = (arm: string, argv: readonly string[]) => (name: string) => (name === arm ? argv : goodArgv(name));

  assert.equal(check(composition({}, (arm) => (arm === 'variant_b' ? undefined : goodArgv(arm)))), '[check 1] s/c1: dry-run did not compose the variant_b arm (got: variant_a, variant_c)');
  assert.equal(check(composition({}, without('variant_c', ['-p', 'prompt']))), '[check 1] s/c1: variant_c composes no --plugin-dir, so it runs without any plugin tree');
  assert.equal(
    check(composition({}, without('variant_a', ['--plugin-dir', 'variant_a', '--disallowedTools', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit']))),
    '[check 1] s/c1: variant_a does not block ["Bash"]; recommend mode must yield coaching prose rather than an applied diff (got ["Edit","Write","MultiEdit","NotebookEdit"])',
  );

  let call = 0;
  const moving = composition({
    composeArms: () => {
      call += 1;

      return new Map(['variant_a', 'variant_b', 'variant_c'].map((arm) => [arm, goodArgv(call === 2 && arm === 'variant_c' ? 'elsewhere' : arm)] as const));
    },
  });

  assert.equal(check(moving), '[check 1] variant_c: --plugin-dir changed between prompts ("variant_c" then "elsewhere")');
  assert.equal(check(composition({}, without('variant_c', goodArgv('variant_b')))), '[check 1] s/c1: variant_b and variant_c name the SAME --plugin-dir ("variant_b"), so those arms collapse into one');
  assert.equal(check(composition({ pluginUnderTest: 'shipped' })), '[check 1] s/c1: variant_a --plugin-dir is not the shipped plugin dir: "variant_a"');
  assert.equal(check(composition({ variantBDir: 'b' })), `[check 1] s/c1: variant_b --plugin-dir "variant_b" is not the driver's variantBDir "b"`);
  assert.equal(check(composition({ variantCDir: 'c' })), `[check 1] s/c1: variant_c --plugin-dir "variant_c" is not the driver's variantCDir "c"`);
  assert.equal(
    check(composition({}, without('variant_b', [...goodArgv('variant_b'), '--model', 'x']))),
    `[check 1] s/c1: variant_b argv differs from variant_a OUTSIDE --plugin-dir (prompt bytes, model, effort or tool policy drifted): ${JSON.stringify([...goodArgv('variant_b'), '--model', 'x'])}`,
  );
  assert.equal(check(composition({}, (arm) => ['-p', '', '--disallowedTools', ...blockedTools, '--plugin-dir', arm])), '[check 2] s/c1: variant_a composes an empty -p');
  assert.equal(check(composition({}, (arm) => ['-p', '/tddux:x', '--disallowedTools', ...blockedTools, '--plugin-dir', arm])), '[check 2] s/c1: variant_a -p must be a natural prompt (no leading slash command): "/tddux:x"');
  assert.equal(
    check(composition({}, (arm) => ['-p', `/${'a'.repeat(50)}`, '--disallowedTools', ...blockedTools, '--plugin-dir', arm])),
    `[check 2] s/c1: variant_a -p must be a natural prompt (no leading slash command): "/${'a'.repeat(39)}"`,
  );
  assert.equal(
    check(composition({ variantDest: (outName) => outName })),
    `[check 1] variant-b: the driver reads "variant_b" but the builder writes "x-variant-b"; the arm would load a stale or absent tree`,
  );
});
