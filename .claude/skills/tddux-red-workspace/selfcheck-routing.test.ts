import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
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
  checkDryRun,
  checkGraderAlignment,
  deltaSet,
  failureReport,
  flagValue,
  flagValues,
  frontmatterBlock,
  hashOf,
  main,
  parseSuite,
  readSuiteJson,
  samePath,
  syntheticAnswer,
  withoutPluginDir,
} from './selfcheck-routing.ts';
import { extractDestination } from './tools/grading/extract.ts';
import { type CorpusCase, loadCorpus } from './tools/grading/grade.ts';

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

function thrownMessage(run: () => unknown): string {
  try {
    run();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }

  return 'no error';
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

test('readSuiteJson parses a file and names the file it cannot read or parse', () => {
  const dir = mkdtempSync(join(root, 'json-'));
  const missing = join(dir, 'missing.json');
  const broken = put(join(dir, 'broken.json'), '{');

  assert.deepEqual(readSuiteJson(put(join(dir, 'ok.json'), '{"a":[1]}')), { a: [1] });
  assert.equal(failureOf(() => readSuiteJson(missing)), `cannot read the routing suite at ${missing}: ${thrownMessage(() => readFileSync(missing))}`);
  assert.equal(failureOf(() => readSuiteJson(broken)), `invalid JSON in the routing suite at ${broken}: ${thrownMessage(() => JSON.parse('{'))}`);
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

  for (const value of [{ prompts: [] }, { prompts: 'x' }, null, undefined]) {
    assert.equal(failureOf(() => parseSuite(value)), 'the routing suite declares no prompts, so every check below would pass on nothing');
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
  assert.equal(check(composition({ pluginUnderTest: 'shipped' })), '[check 1] s/c1: variant_a --plugin-dir is not the shipped plugin dir:"variant_a"');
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

test('frontmatterBlock returns the leading block and refuses a file without one', () => {
  const dir = mkdtempSync(join(root, 'frontmatter-'));
  const open = put(join(dir, 'open.md'), 'x\n');
  const unclosed = put(join(dir, 'unclosed.md'), '---\nname: a\n');

  assert.equal(frontmatterBlock(put(join(dir, 'a.md'), '---\r\nname: a\r\n---\r\nbody\r\n')), '---\nname: a\n---');
  assert.equal(frontmatterBlock(put(join(dir, 'empty.md'), '---\n---\nbody\n---\n')), '---\n---');
  assert.equal(failureOf(() => frontmatterBlock(open)), `[check 3] ${open}: no leading '---' frontmatter delimiter, so the description cannot be extracted`);
  assert.equal(failureOf(() => frontmatterBlock(unclosed)), `[check 3] ${unclosed}: frontmatter is never closed by a second '---', so the description cannot be extracted`);
});

test('checkDescriptionIdentity passes identical frontmatter and names the skill whose frontmatter drifted', () => {
  const dir = mkdtempSync(join(root, 'trees-'));
  const trees = ['a', 'b', 'c'].map((id) => [id, join(dir, id)] as const);

  trees.forEach(([id, tree]) => put(join(tree, 'one', 'SKILL.md'), `---\nname: one\n---\nbody ${id}\n`));
  trees.forEach(([id, tree]) => put(join(tree, 'two', 'SKILL.md'), `---\nname: two ${id === 'c' ? 'drift' : ''}\n---\n`));

  const out = collect();

  checkDescriptionIdentity(trees, [['one', join('one', 'SKILL.md')]], out.print);

  const hashOfSkill = (tree: string, skill: string): string => hashOf(frontmatterBlock(join(tree, skill, 'SKILL.md')));

  assert.deepEqual(out.lines, [`[check 3] OK -- one frontmatter identical across all 3 trees (${hashOfSkill(join(dir, 'a'), 'one').slice(0, 16)})`]);
  assert.equal(
    failureOf(() => checkDescriptionIdentity(trees, [['two', join('two', 'SKILL.md')]], () => undefined)),
    '[check 3] two: frontmatter is NOT identical across the three trees, so the A/B would measure triggering rather than placement:\n  ' +
      trees.map(([id, tree]) => `${id} ${hashOfSkill(tree, 'two')}`).join('\n  '),
  );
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
  put(join(source, 'nested', 'n.md'), 'n');
  put(join(tree, 'nested', 'n.md'), 'n');
  // A link is neither a file nor a folder entry, so the walk skips it.
  symlinkSync(join(source, 'nested'), join(tree, 'link'), 'junction');

  const deltas = ['added   ' + join('new', 'add.md'), 'edited  edit.md', 'removed gone.md'];

  assert.deepEqual(deltaSet(source, tree), deltas);

  const out = collect();

  checkDeltaDeclaration([{ id: 'v', outName: 'tree', expectedDeltas: [...deltas].reverse() }], source, (name) => join(dir, name), out.print);

  assert.deepEqual(out.lines, ['[check 4] OK -- v delta set equals its declaration exactly (3 path(s))']);
  assert.equal(
    failureOf(() => checkDeltaDeclaration([{ id: 'v', outName: 'tree', expectedDeltas: ['removed b', 'added   a'] }], source, (name) => join(dir, name), () => undefined)),
    `[check 4] v: measured delta set does not equal the builder's declaration.\n  declared:\n    added   a\n    removed b\n  measured:\n    ${deltas.join('\n    ')}`,
  );
  assert.equal(
    failureOf(() => checkDeltaDeclaration([{ id: 'v', outName: 'none', expectedDeltas: [] }], source, (name) => join(dir, name), () => undefined)),
    `[check 4] v: generated tree missing at ${join(dir, 'none')}. Build it first: node variants/build-variants.ts`,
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

  assert.deepEqual(out.lines, ['[check 5] OK -- one-to-one corpus-to-prompt derivation: 2 cases, 2 prompt ids, 2 files, no orphan on either side']);
  assert.equal(check(suite([['c1', 'c1.md']]), []), '[check 5] the corpus carries no cases, so the derivation check would be vacuous');
  assert.equal(check(suite([['c1', 'c1.md'], ['c1', 'c2.md']]), ['c1']), '[check 5] the suite declares a duplicate prompt id: ["c1","c1"]');
  assert.equal(
    check(suite([['c1', 'c1.md']]), ['c1', 'c2']),
    `[check 5] the corpus ids and the suite prompt ids are not the same set -- the guard's corpus and the eval's prompts have diverged. cases without a prompt: ["c2"]; prompts without a case: []`,
  );
  assert.match(check(suite([['c1', 'c1.md'], ['c3', 'c2.md']]), ['c1']), /cases without a prompt: \[\]; prompts without a case: \["c3"\]$/);
  assert.equal(check(suite([['c1', 'c1.md'], ['c2', '']]), ['c1', 'c2']), '[check 5] suite prompt c2 declares no file');
  assert.equal(check(suite([['c1', 'c1.md'], ['c2', 'c9.md']]), ['c1', 'c2']), `[check 5] suite prompt c2 names c9.md, which does not exist in ${prompts}`);
  assert.equal(check(suite([['c1', 'c1.md']]), ['c1']), '[check 5] ["c2.md"] exist under prompts/ but no corpus case declares them');
});

test('syntheticAnswer designates the owner, the ordered pair, or nothing for NONE', () => {
  assert.equal(syntheticAnswer('NONE', null), 'That is a general design question outside the loop, so I will answer it directly here.');
  assert.equal(syntheticAnswer('tddux-red', 'tddux-tpp'), 'Start with tddux-red to open the work. Once that is done, tddux-tpp takes it from there.');
  assert.equal(syntheticAnswer('tddux-tpp', null), 'The owner of this request is tddux-tpp.');
});

test('checkGraderAlignment round-trips every label and wants exactly one ordered two-hop case', () => {
  const cases: CorpusCase[] = [
    { id: 'c1', expectedOwner: 'tddux-refactor', expectedSecondHop: null },
    { id: 'c2', expectedOwner: 'tddux-red', expectedSecondHop: null },
    { id: 'c3', expectedOwner: 'tddux-tpp', expectedSecondHop: null },
    { id: 'c4', expectedOwner: 'tddux-red', expectedSecondHop: 'tddux-tpp' },
    { id: 'c9', expectedOwner: 'NONE', expectedSecondHop: null },
  ];
  const out = collect();

  checkGraderAlignment(cases, out.print);

  assert.deepEqual(out.lines, [
    "[check 6] OK -- all 5 expected labels round-trip through the grader's extractor, decoys rejected",
    '[check 6] OK -- the single ordered two-hop (c4: tddux-red -> tddux-tpp) is representable and its reverse is a DIFFERENT label',
  ]);

  const stranger = extractDestination(syntheticAnswer('someone-else', null)).label;

  assert.equal(
    failureOf(() => checkGraderAlignment([{ id: 'cX', expectedOwner: 'someone-else', expectedSecondHop: null }], () => undefined)),
    `[check 6] cX: the expected label "someone-else" is NOT one the grader produces -- a synthetic answer designating that owner extracted ${JSON.stringify(stranger)}. The corpus and the grader's closed label vocabulary have diverged.`,
  );

  // An extractor that gives one label for every answer makes the decoy check fail and name its decoy.
  const always = (label: string) => () => ({ label });
  const decoyFailure = (owner: string): string =>
    failureOf(() => checkGraderAlignment([{ id: 'd1', expectedOwner: owner, expectedSecondHop: null }], () => undefined, always(owner)));

  assert.equal(decoyFailure('tddux-red'), '[check 6] d1: a synthetic naming tddux-refactor also extracted "tddux-red", so the round trip is vacuous');
  assert.equal(decoyFailure('tddux-refactor'), '[check 6] d1: a synthetic naming tddux-red also extracted "tddux-refactor", so the round trip is vacuous');
  assert.equal(decoyFailure('NONE'), '[check 6] d1: a synthetic naming tddux-tpp also extracted "NONE", so the round trip is vacuous');

  const orderBlind = (answer: string) => (answer.startsWith('Start with') ? { label: 'tddux-red -> tddux-tpp' } : extractDestination(answer));

  assert.equal(
    failureOf(() => checkGraderAlignment(cases, () => undefined, orderBlind)),
    "[check 6] c4: the REVERSED pair extracts the same label \"tddux-red -> tddux-tpp\", so order is not represented and the ordering claim is unmeasurable",
  );
  assert.equal(failureOf(() => checkGraderAlignment(cases.slice(0, 1), () => undefined)), '[check 6] expected exactly ONE ordered two-hop case in the corpus, found 0 ()');
  assert.equal(
    failureOf(() => checkGraderAlignment([...cases, { id: 'c5', expectedOwner: 'tddux-red', expectedSecondHop: 'tddux-tpp' }], () => undefined)),
    '[check 6] expected exactly ONE ordered two-hop case in the corpus, found 2 (c4, c5)',
  );
});

test('checkDryRun passes a clean dry run and fails one that exits non-zero, starts a session or ignores CLAUDE_BIN', () => {
  const sentinel = join(root, 'stub', 'claude-must-not-start');
  const named = `DRY RUN -- nothing will be spent.\nclaude   : ${sentinel}\n`;
  const check = (status: number | null, stdout: string, stderr: string): string => failureOf(() => checkDryRun(['--prompt', 'c1'], sentinel, { status, stdout, stderr }));

  assert.equal(checkDryRun(['--prompt', 'c1'], sentinel, { status: 0, stdout: named, stderr: '' }), named);
  assert.equal(check(1, named, 'usage: node run-e2e.ts\n'), "dry-run '--prompt c1' exited 1: usage: node run-e2e.ts");
  assert.equal(check(null, '', ''), "dry-run '--prompt c1' exited null: ");
  assert.equal(check(0, `${named}  [recommend/variant_a] c1: spawn error -- spawnSync ${sentinel} ENOENT\n`, ''), "dry-run '--prompt c1' tried to start a session");
  assert.equal(check(0, `${named}  [recommend/variant_a] c1: spawn error -- spawnSync ${sentinel} EACCES\n`, ''), "dry-run '--prompt c1' tried to start a session");
  assert.equal(check(0, named, `spawnSync ${sentinel} ENOENT\n`), "dry-run '--prompt c1' tried to start a session");
  assert.equal(check(0, 'claude   : claude\n', ''), `dry-run '--prompt c1' does not name CLAUDE_BIN ${sentinel} as its claude binary`);
});

test('failureReport prints FAIL with exit 1 for a check failure and ERROR with exit 2 for anything else', () => {
  assert.deepEqual(failureReport(new CheckFailure('a check')), ['selfcheck-routing: FAIL -- a check', 1]);
  assert.deepEqual(failureReport(new Error('io')), ['selfcheck-routing: ERROR -- io', 2]);
  assert.deepEqual(failureReport('thrown text'), ['selfcheck-routing: ERROR -- thrown text', 2]);
});

const workspace = import.meta.dirname;
const repo = resolve(workspace, '..', '..', '..');
const shipped = join(repo, 'plugins', 'tddux');

// Points the OS temp folder at `dir` while `run` runs, so a test can see what the run leaves there.
function withTempFolder(dir: string, run: () => void): void {
  const names = ['TMPDIR', 'TMP', 'TEMP'] as const;
  const saved = names.map((name) => [name, process.env[name]] as const);

  names.forEach((name) => {
    process.env[name] = dir;
  });

  try {
    run();
  } finally {
    saved.forEach(([name, value]) => {
      if (value === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = value;
      }
    });
  }
}

test('main proves the real suite through real dry runs, prints every check and leaves its temp folder empty', () => {
  const tmp = mkdtempSync(join(root, 'tmp-'));
  const out = collect();
  const cases = loadCorpus(join(workspace, 'tools', 'rgr-cases.json'));
  const twoHop = cases.filter((c) => c.expectedSecondHop !== null).map((c) => `${c.id}: ${c.expectedOwner} -> ${String(c.expectedSecondHop)}`);

  // The shipped tree stands in for every generated tree, so check 4 measures an empty delta set.
  withTempFolder(tmp, () =>
    main(
      out.print,
      ['variant_a', 'variant_b', 'variant_c'].map((id) => [id, shipped] as const),
      [{ id: 'variant-x', outName: 'x', expectedDeltas: [] }],
      () => shipped,
    ),
  );

  assert.deepEqual(readdirSync(tmp), []);
  assert.deepEqual(out.lines, [
    'selfcheck-routing -- offline placement-arm proof (zero spend)',
    // Under Stryker the workspace is a sandbox copy, so the suite path is read from where this file runs.
    `  suite:  rgr-routing (${relative(repo, join(workspace, 'e2e-rgr-routing')).replaceAll('\\', '/')})`,
    `  corpus: ${cases.length} cases`,
    '',
    `[check 1] OK -- placement composed 3 arms x ${cases.length} prompt(s); 3 distinct plugin dirs; variant_a is the shipped tree`,
    "[check 1] OK -- variant_b/variant_c match the driver's exported consts; all argv identical outside --plugin-dir; 5 tools blocked",
    '[check 1] OK -- builder destinations and driver consts are in SYNC for both generated trees',
    `[check 2] OK -- all ${cases.length} prompts BYTE-IDENTICAL across the 3 arms, none forced with a slash command`,
    ...['tddux-red', 'tddux-tpp', 'tddux-refactor'].map(
      (name) => `[check 3] OK -- ${name} frontmatter identical across all 3 trees (${hashOf(frontmatterBlock(join(shipped, 'skills', name, 'SKILL.md'))).slice(0, 16)})`,
    ),
    '[check 4] OK -- variant-x delta set equals its declaration exactly (0 path(s))',
    `[check 5] OK -- one-to-one corpus-to-prompt derivation: ${cases.length} cases, ${cases.length} prompt ids, ${cases.length} files, no orphan on either side`,
    `[check 6] OK -- all ${cases.length} expected labels round-trip through the grader's extractor, decoys rejected`,
    `[check 6] OK -- the single ordered two-hop (${twoHop.join(', ')}) is representable and its reverse is a DIFFERENT label`,
    '',
    `SUMMARY: routing selfcheck GREEN -- 6/6 checks PASS. 3 placement arms compose distinctly off ${cases.length} byte-identical prompts with byte-identical descriptions across all 3 trees; both generated deltas match their declaration; ${cases.length} cases map one-to-one to prompts and round-trip through the grader. Zero spend.`,
  ]);
});

test('main refuses a missing plugin tree before it prints or makes a temp folder', () => {
  const tmp = mkdtempSync(join(root, 'tmp-'));
  const missing = join(root, 'no-such-tree');
  const out = collect();
  let failure = '';

  withTempFolder(tmp, () => {
    failure = failureOf(() => main(out.print, [['variant_a', shipped], ['variant_b', missing]], []));
  });

  assert.equal(failure, `variant_b: plugin tree missing at ${missing}. Build the generated trees first: node variants/build-variants.ts`);
  assert.deepEqual([out.lines, readdirSync(tmp)], [[], []]);
});

test('the CLI prints its verdict and exits 0 on a pass or 1 with a FAIL line', () => {
  // The generated trees exist only after a build, so either verdict is legitimate here; the exit code must match it.
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(workspace, 'selfcheck-routing.ts')], { encoding: 'utf8', env: { ...process.env } });

  assert.deepEqual(
    [status, stdout === '' && stderr === '', stderr === '' || stderr.startsWith('selfcheck-routing: FAIL -- ')],
    [stderr === '' ? 0 : 1, false, true],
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
