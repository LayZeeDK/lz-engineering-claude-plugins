import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import {
  armMap,
  blockedTools,
  CheckFailure,
  checkComposition,
  type CompositionInputs,
  checkCorpusDerivation,
  checkDeltaDeclaration,
  checkDescriptionIdentity,
  checkGraderAlignment,
  deltaSet,
  flagValue,
  flagValues,
  frontmatterBlock,
  parseSuite,
  samePath,
  syntheticAnswer,
  withoutPluginDir,
} from './selfcheck-routing.ts';
import type { CorpusCase } from './tools/grading/grade.ts';

const root = mkdtempSync(join(tmpdir(), 'selfcheck-routing-'));

after(() => rmSync(root, { recursive: true, force: true }));

function put(file: string, text: string): string {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);

  return file;
}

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
});

test('flagValue, flagValues and withoutPluginDir read and drop flags', () => {
  const argv = ['-p', 'hi', '--disallowedTools', 'Edit', 'Bash', '--plugin-dir', 'dir', '--model', 'm'];

  assert.deepEqual([flagValue(argv, '-p'), flagValue(argv, '--nope'), flagValue(['-p'], '-p')], ['hi', undefined, undefined]);
  assert.deepEqual(flagValues(argv, '--disallowedTools'), ['Edit', 'Bash']);
  assert.deepEqual(flagValues(['--x', 'a', 'b'], '--x'), ['a', 'b']);
  assert.deepEqual(flagValues(argv, '--nope'), []);
  assert.deepEqual(withoutPluginDir(argv), ['-p', 'hi', '--disallowedTools', 'Edit', 'Bash', '--model', 'm']);
  assert.deepEqual(withoutPluginDir(['-p', 'hi']), ['-p', 'hi']);
});

test('samePath ignores the path form, and case only on Windows', () => {
  assert.equal(samePath('a/b', resolve('a', 'b'), 'linux'), true);
  assert.equal(samePath('A/b', 'a/b', 'win32'), true);
  assert.equal(samePath('A/b', 'a/b', 'linux'), false);
  assert.equal(samePath('a', 'b', 'win32'), false);
});

test('parseSuite reads the name and prompts and refuses a suite without prompts', () => {
  assert.deepEqual(parseSuite({ name: 's', prompts: [{ id: 'c1', file: 'c1.md' }, { id: 'c2' }, 7] }), {
    name: 's',
    prompts: [
      { id: 'c1', file: 'c1.md' },
      { id: 'c2', file: '' },
      { id: 'undefined', file: '' },
    ],
  });

  for (const value of [{ prompts: [] }, { prompts: 'x' }, null]) {
    assert.equal(failureOf(() => parseSuite(value)), 'the routing suite declares no prompts, so every crux below would be vacuous');
  }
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
    '[crux 1] OK -- placement composed 3 arms x 2 prompt(s); 3 distinct plugin dirs; variant_a is the shipped tree',
    "[crux 1] OK -- variant_b/variant_c match the driver's exported consts; all argv identical outside --plugin-dir; 5 tools blocked",
    '[crux 1] OK -- builder destinations and driver consts are in SYNC for both generated trees',
    '[crux 2] OK -- all 2 prompts BYTE-IDENTICAL across the 3 arms, none forced with a slash command',
  ]);
});

test('checkComposition names each way an arm can drift', () => {
  const check = (inputs: CompositionInputs): string => failureOf(() => checkComposition(inputs, () => undefined));
  const without = (arm: string, argv: readonly string[]) => (name: string) => (name === arm ? argv : goodArgv(name));

  assert.equal(check(composition({}, (arm) => (arm === 'variant_b' ? undefined : goodArgv(arm)))), '[crux 1] s/c1: dry-run did not compose the variant_b arm (got: variant_a, variant_c)');
  assert.equal(check(composition({}, without('variant_c', ['-p', 'prompt']))), '[crux 1] s/c1: variant_c composes no --plugin-dir, so it runs without any plugin tree');
  assert.match(check(composition({}, without('variant_a', ['--plugin-dir', 'variant_a', '--disallowedTools', 'Edit']))), /^\[crux 1\] s\/c1: variant_a does not block \["Write","MultiEdit","NotebookEdit","Bash"\]/);

  let call = 0;
  const moving = composition({
    composeArms: () => {
      call += 1;

      return new Map(['variant_a', 'variant_b', 'variant_c'].map((arm) => [arm, goodArgv(call === 2 && arm === 'variant_c' ? 'elsewhere' : arm)] as const));
    },
  });

  assert.equal(check(moving), '[crux 1] variant_c: --plugin-dir changed between prompts ("variant_c" then "elsewhere")');
  assert.equal(check(composition({}, without('variant_c', goodArgv('variant_b')))), '[crux 1] s/c1: variant_b and variant_c name the SAME --plugin-dir ("variant_b"), so those arms collapse into one');
  assert.equal(check(composition({ pluginUnderTest: 'shipped' })), '[crux 1] s/c1: variant_a --plugin-dir is not the shipped plugin dir (D-24): "variant_a"');
  assert.equal(check(composition({ variantBDir: 'b' })), `[crux 1] s/c1: variant_b --plugin-dir "variant_b" is not the driver's VARIANT_B_DIR "b"`);
  assert.equal(check(composition({ variantCDir: 'c' })), `[crux 1] s/c1: variant_c --plugin-dir "variant_c" is not the driver's VARIANT_C_DIR "c"`);
  assert.match(check(composition({}, without('variant_b', [...goodArgv('variant_b'), '--model', 'x']))), /^\[crux 1\] s\/c1: variant_b argv differs from variant_a OUTSIDE --plugin-dir/);
  assert.equal(check(composition({}, (arm) => ['-p', '', '--disallowedTools', ...blockedTools, '--plugin-dir', arm])), '[crux 2] s/c1: variant_a composes an empty -p');
  assert.equal(check(composition({}, (arm) => ['-p', '/tddux:x', '--disallowedTools', ...blockedTools, '--plugin-dir', arm])), '[crux 2] s/c1: variant_a -p must be a natural prompt (no leading slash command): "/tddux:x"');
  assert.equal(
    check(composition({ variantDest: (outName) => outName })),
    `[crux 1] variant-b: the driver reads "variant_b" but the builder writes "x-variant-b"; the arm would load a stale or absent tree`,
  );
});

test('frontmatterBlock returns the leading block and refuses a file without one', () => {
  const dir = mkdtempSync(join(root, 'frontmatter-'));
  const open = put(join(dir, 'open.md'), 'x\n');
  const unclosed = put(join(dir, 'unclosed.md'), '---\nname: a\n');

  assert.equal(frontmatterBlock(put(join(dir, 'a.md'), '---\r\nname: a\r\n---\r\nbody\r\n')), '---\nname: a\n---');
  assert.equal(failureOf(() => frontmatterBlock(open)), `[crux 3] ${open}: no leading '---' frontmatter delimiter, so the description cannot be extracted`);
  assert.equal(failureOf(() => frontmatterBlock(unclosed)), `[crux 3] ${unclosed}: frontmatter is never closed by a second '---', so the description cannot be extracted`);
});

test('checkDescriptionIdentity passes identical frontmatter and names the skill whose frontmatter drifted', () => {
  const dir = mkdtempSync(join(root, 'trees-'));
  const trees = ['a', 'b', 'c'].map((id) => [id, join(dir, id)] as const);

  trees.forEach(([id, tree]) => put(join(tree, 'one', 'SKILL.md'), `---\nname: one\n---\nbody ${id}\n`));
  trees.forEach(([id, tree]) => put(join(tree, 'two', 'SKILL.md'), `---\nname: two ${id === 'c' ? 'drift' : ''}\n---\n`));

  const out = collect();

  checkDescriptionIdentity(trees, [['one', join('one', 'SKILL.md')]], out.print);

  assert.deepEqual(out.lines.map((line) => line.replace(/\([0-9a-f]{16}\)$/, '(hash)')), ['[crux 3] OK -- one frontmatter identical across all 3 trees (hash)']);
  assert.match(failureOf(() => checkDescriptionIdentity(trees, [['two', join('two', 'SKILL.md')]], () => undefined)), /^\[crux 3\] two: frontmatter is NOT identical across the three trees/);
});

test('deltaSet and checkDeltaDeclaration compare a tree with its source byte for byte', () => {
  const dir = mkdtempSync(join(root, 'delta-'));
  const source = join(dir, 'source');
  const tree = join(dir, 'tree');

  put(join(source, 'same.md'), 'same');
  put(join(source, 'edit.md'), 'old');
  put(join(source, 'gone.md'), 'gone');
  put(join(tree, 'same.md'), 'same');
  put(join(tree, 'edit.md'), 'new');
  put(join(tree, 'new', 'add.md'), 'add');

  const deltas = ['added   ' + join('new', 'add.md'), 'edited  edit.md', 'removed gone.md'];

  assert.deepEqual(deltaSet(source, tree), deltas);

  const out = collect();

  checkDeltaDeclaration([{ id: 'v', outName: 'tree', expectedDeltas: [...deltas].reverse() }], source, (name) => join(dir, name), out.print);

  assert.deepEqual(out.lines, ['[crux 4] OK -- v delta set equals its declaration exactly (3 path(s))']);
  assert.match(failureOf(() => checkDeltaDeclaration([{ id: 'v', outName: 'tree', expectedDeltas: [] }], source, (name) => join(dir, name), () => undefined)), /^\[crux 4\] v: measured delta set does not equal the builder's declaration/);
  assert.equal(
    failureOf(() => checkDeltaDeclaration([{ id: 'v', outName: 'none', expectedDeltas: [] }], source, (name) => join(dir, name), () => undefined)),
    `[crux 4] v: generated tree missing at ${join(dir, 'none')}. Build it first: node variants/build-variants.ts`,
  );
});

const corpus = (ids: readonly string[]): CorpusCase[] => ids.map((id) => ({ id, expectedOwner: 'tddux-red', expectedSecondHop: null }));

test('checkCorpusDerivation wants one prompt file per case and nothing else', () => {
  const prompts = mkdtempSync(join(root, 'prompts-'));

  put(join(prompts, 'c1.md'), 'x');
  put(join(prompts, 'c2.md'), 'x');
  put(join(prompts, 'notes.txt'), 'x');

  const suite = (entries: readonly (readonly [string, string])[]) => ({ name: 's', prompts: entries.map(([id, file]) => ({ id, file })) });
  const check = (s: ReturnType<typeof suite>, ids: readonly string[]): string => failureOf(() => checkCorpusDerivation(s, corpus(ids), prompts, () => undefined));
  const out = collect();

  checkCorpusDerivation(suite([['c1', 'c1.md'], ['c2', 'c2.md']]), corpus(['c1', 'c2']), prompts, out.print);

  assert.deepEqual(out.lines, ['[crux 5] OK -- one-to-one corpus-to-prompt derivation: 2 cases, 2 prompt ids, 2 files, no orphan on either side']);
  assert.equal(check(suite([['c1', 'c1.md']]), []), '[crux 5] the corpus carries no cases, so the derivation check would be vacuous');
  assert.equal(check(suite([['c1', 'c1.md'], ['c1', 'c2.md']]), ['c1']), '[crux 5] the suite declares a duplicate prompt id: ["c1","c1"]');
  assert.match(check(suite([['c1', 'c1.md']]), ['c1', 'c2']), /cases without a prompt: \["c2"\]; prompts without a case: \[\]$/);
  assert.match(check(suite([['c1', 'c1.md'], ['c3', 'c2.md']]), ['c1']), /cases without a prompt: \[\]; prompts without a case: \["c3"\]$/);
  assert.equal(check(suite([['c1', 'c1.md'], ['c2', '']]), ['c1', 'c2']), '[crux 5] suite prompt c2 declares no file');
  assert.equal(check(suite([['c1', 'c1.md'], ['c2', 'c9.md']]), ['c1', 'c2']), `[crux 5] suite prompt c2 names c9.md, which does not exist in ${prompts}`);
  assert.equal(check(suite([['c1', 'c1.md']]), ['c1']), '[crux 5] ["c2.md"] exist under prompts/ but no corpus case declares them');
});

test('syntheticAnswer designates the owner, the ordered pair, or nothing for NONE', () => {
  assert.equal(syntheticAnswer('NONE', null), 'That is a general design question outside the loop, so I will answer it directly here.');
  assert.equal(syntheticAnswer('tddux-red', 'tddux-tpp'), 'Start with tddux-red to open the work. Once that is done, tddux-tpp takes it from there.');
  assert.equal(syntheticAnswer('tddux-tpp', null), 'The owner of this request is tddux-tpp.');
});

test('checkGraderAlignment round-trips every label and wants exactly one ordered two-hop case', () => {
  const cases: CorpusCase[] = [
    { id: 'c1', expectedOwner: 'tddux-refactor', expectedSecondHop: null },
    { id: 'c4', expectedOwner: 'tddux-red', expectedSecondHop: 'tddux-tpp' },
    { id: 'c9', expectedOwner: 'NONE', expectedSecondHop: null },
  ];
  const out = collect();

  checkGraderAlignment(cases, out.print);

  assert.deepEqual(out.lines, [
    "[crux 6] OK -- all 3 expected labels round-trip through the grader's extractor, decoys rejected",
    '[crux 6] OK -- the single ordered two-hop (c4: tddux-red -> tddux-tpp) is representable and its reverse is a DIFFERENT label',
  ]);
  assert.match(failureOf(() => checkGraderAlignment([{ id: 'cX', expectedOwner: 'someone-else', expectedSecondHop: null }], () => undefined)), /^\[crux 6\] cX: the expected label "someone-else" is NOT one the grader produces/);
  assert.equal(failureOf(() => checkGraderAlignment(cases.slice(0, 1), () => undefined)), '[crux 6] expected exactly ONE ordered two-hop case in the corpus, found 0 ()');
  assert.equal(
    failureOf(() => checkGraderAlignment([...cases, { id: 'c5', expectedOwner: 'tddux-red', expectedSecondHop: 'tddux-tpp' }], () => undefined)),
    '[crux 6] expected exactly ONE ordered two-hop case in the corpus, found 2 (c4, c5)',
  );
});

test('importing the file prints nothing', () => {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'selfcheck-routing.ts')).href)});`],
    { encoding: 'utf8', env: { ...process.env } },
  );

  assert.deepEqual([status, stdout, stderr], [0, '', '']);
});
