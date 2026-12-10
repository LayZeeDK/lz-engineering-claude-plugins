import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import {
  buildVariant,
  distinctArmsLine,
  hashTree,
  manifestRel,
  repoRoot,
  skillRel,
  smuggledTokens,
  sourceDir,
  taxonomyBodyLines,
  taxonomyTokens,
  type TreatmentVariant,
  treatmentVariants,
} from './build-treatment.ts';

const workspace = join(import.meta.dirname, '..');
const realRepo = join(workspace, '..', '..', '..');
const artifact = join(import.meta.dirname, 'test-double-taxonomy.md');
const root = mkdtempSync(join(tmpdir(), 'build-treatment-'));

after(() => rmSync(root, { recursive: true, force: true }));

function put(file: string, text: string): string {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);

  return file;
}

// A repo copy at the depth the builder climbs: the builder, its artifact and the module it imports, plus the real
// shipped plugin tree.
function copyRepo() {
  const dir = mkdtempSync(join(root, 'repo-'));
  const copyWorkspace = join(dir, '.claude', 'skills', 'tddux-red-workspace');
  const script = join(copyWorkspace, 'treatment', 'build-treatment.ts');

  cpSync(join(workspace, 'treatment', 'build-treatment.ts'), script);
  cpSync(artifact, join(copyWorkspace, 'treatment', 'test-double-taxonomy.md'));
  cpSync(join(realRepo, 'tools', 'evals', 'is-main.ts'), join(dir, 'tools', 'evals', 'is-main.ts'));
  writeFileSync(join(dir, 'tools', 'evals', 'package.json'), '{"type":"module"}\n');
  cpSync(join(realRepo, 'plugins', 'tddux'), join(dir, 'plugins', 'tddux'), { recursive: true });

  return {
    dir,
    script,
    plugin: join(dir, 'plugins', 'tddux'),
    run() {
      const { status, stdout, stderr } = spawnSync(process.execPath, [script], { encoding: 'utf8', env: { ...process.env } });

      return { status, stdout, stderr };
    },
  };
}

// relative path -> content of every file under dir, sorted by path.
function files(dir: string): [string, string][] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((rel) => statSync(join(dir, rel)).isFile())
    .sort()
    .map((rel) => [rel, readFileSync(join(dir, rel), 'utf8')]);
}

// The shipped lines with `inserted` placed right before the one line that starts with `anchor`.
function insertedBefore(shipped: string, anchor: string, inserted: readonly string[]): string {
  const lines = shipped.split('\n');
  const at = lines.findIndex((line) => line.startsWith(anchor));

  assert.notEqual(at, -1);

  return [...lines.slice(0, at), ...inserted, ...lines.slice(at)].join('\n');
}

const forcingBlock = [
  '   Also before you answer, audit the stand-in vocabulary in the request (run this on every request,',
  '   including one that hands off to a sibling skill in the paragraph above and never reaches the',
  '   later steps). List every word the developer used for something that stands in for something',
  '   else -- their words, not yours, and list it even when only one such word appears. For each,',
  '   DECIDE from the request alone whether its wording settles which side of the line that word',
  '   names -- answer settled or unsettled, with a one-line reason quoting the wording you decided',
  '   from. State those verdicts before the rest of your answer.',
];

// A small source tree: a SKILL.md with one anchor line, a manifest, and a file whose name holds the artifact's.
function source(skill = 'intro\nANCHOR line\nrest\n', manifest = '{"name":"tddux"}\n'): string {
  const dir = mkdtempSync(join(root, 'source-'));

  put(join(dir, skillRel), skill);
  put(join(dir, manifestRel), manifest);
  put(join(dir, 'notes', 'Test-Double-Taxonomy.md'), 'notes\n');

  return dir;
}

function lever(overrides: Partial<TreatmentVariant> = {}): TreatmentVariant {
  return {
    id: 'v',
    outName: 'tree',
    lever: 'L',
    activeLever: false,
    anchor: 'ANCHOR',
    lines: ['NEW one', 'NEW two'],
    marker: 'NEW one',
    expectedDeltas: [`edited  ${skillRel}`],
    ...overrides,
  };
}

function build(variant: TreatmentVariant, from: string, before: ReadonlyMap<string, string> = hashTree(from)): string {
  const repo = join(mkdtempSync(join(root, 'build-')), 'repo');

  buildVariant(variant, from, before, repo);

  return repo;
}

function buildFailure(variant: TreatmentVariant, from: string, before: ReadonlyMap<string, string> = hashTree(from)): string {
  try {
    build(variant, from, before);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }

  return 'built';
}

test('the paths climb four folders to the repo root', () => {
  assert.deepEqual(
    [repoRoot, sourceDir, skillRel, manifestRel],
    [resolve(realRepo), join(resolve(realRepo), 'plugins', 'tddux'), join('skills', 'tddux-red', 'SKILL.md'), join('.claude-plugin', 'plugin.json')],
  );
});

test('smuggledTokens finds taxonomy tokens in a block, whatever their case, and nothing in a clean one', () => {
  assert.equal(taxonomyTokens.length, 17);
  assert.deepEqual(smuggledTokens(['use a Test Stub here', 'per METZ']), ['Test Stub', 'Metz']);
  assert.deepEqual(smuggledTokens(['list the words', 'decide each']), []);
  assert.deepEqual(smuggledTokens(['a Test St', 'ub split over two lines']), []);
});

test('taxonomyBodyLines slices the dev-time header off at the first level-2 heading and adds its own heading', () => {
  const dir = mkdtempSync(join(root, 'artifact-'));
  const file = put(join(dir, 'a.md'), '# Title\n\nnotice\n\n## First\nHARD RULE ON EMPTINESS\n');

  assert.deepEqual(taxonomyBodyLines(file), ['## Which side of the line a term names', '', '## First', 'HARD RULE ON EMPTINESS', '', '']);
});

test('taxonomyBodyLines fails closed on a missing artifact, no heading, a surviving H1 or a missing marker', () => {
  const dir = mkdtempSync(join(root, 'bad-'));
  const missing = join(dir, 'none.md');

  assert.throws(() => taxonomyBodyLines(missing), { message: `treatment: taxonomy artifact missing: ${missing}` });
  assert.throws(() => taxonomyBodyLines(put(join(dir, 'flat.md'), '# T\nno headings\n')), {
    message: "treatment: test-double-taxonomy.md carries no '## ' heading, so the dev-time header cannot be sliced off deterministically",
  });
  assert.throws(() => taxonomyBodyLines(put(join(dir, 'h1.md'), '# T\n## A\nHARD RULE ON EMPTINESS\n# T\n')), {
    message: 'treatment: the artifact\'s H1 "# T" survived the header strip; a dev-time notice must never reach a SKILL.md',
  });
  assert.throws(() => taxonomyBodyLines(put(join(dir, 'first.md'), '## A\nHARD RULE ON EMPTINESS\n')), {
    message: 'treatment: the artifact\'s H1 "## A" survived the header strip; a dev-time notice must never reach a SKILL.md',
  });
  assert.throws(() => taxonomyBodyLines(put(join(dir, 'marker.md'), '# T\n## A\nbody\n')), {
    message: 'treatment: the sliced block does not carry the marker "HARD RULE ON EMPTINESS", so the marker-count assertion would be vacuous',
  });
});

test('the passive lever carries the taxonomy and the active one carries none of it', () => {
  const [treatment, forcing] = treatmentVariants(artifact);

  assert.deepEqual(
    [treatment?.id, treatment?.activeLever, forcing?.id, forcing?.activeLever],
    ['treatment', false, 'forcing', true],
  );
  assert.notDeepEqual(smuggledTokens(treatment?.lines ?? []), []);
  assert.deepEqual(smuggledTokens(forcing?.lines ?? ['Test Stub']), []);
});

test('hashTree maps every file at any depth to a hash, by path relative to the root, and skips links', () => {
  const dir = mkdtempSync(join(root, 'tree-'));

  put(join(dir, 'a.md'), 'a');
  put(join(dir, 'b', 'c.md'), 'c');
  symlinkSync(join(dir, 'b'), join(dir, 'link'), 'junction');

  assert.deepEqual([...hashTree(dir).keys()].sort(), ['a.md', join('b', 'c.md')]);
});

test('buildVariant copies the source and inserts the lines right before the anchor line, replacing an old build', () => {
  const from = source();
  const repo = join(mkdtempSync(join(root, 'build-')), 'repo');

  put(join(repo, 'out', 'tree', 'stale', 'old.md'), 'old\n');
  buildVariant(lever(), from, hashTree(from), repo);

  assert.deepEqual(files(join(repo, 'out', 'tree')), [
    [manifestRel, '{"name":"tddux"}\n'],
    [join('notes', 'Test-Double-Taxonomy.md'), 'notes\n'],
    [skillRel, 'intro\nNEW one\nNEW two\nANCHOR line\nrest\n'],
  ]);
});

test('buildVariant matches deltas whatever their order, and names the ones it did not expect', () => {
  const from = source();
  const shipped = hashTree(from);
  const withRemoved = new Map([...shipped, ['zzz.md', 'x'], ['aaa.md', 'x']]);
  const withoutManifest = new Map([...shipped].filter(([rel]) => rel !== manifestRel));

  assert.equal(buildFailure(lever({ expectedDeltas: [`edited  ${skillRel}`, 'removed zzz.md', 'removed aaa.md'] }), from, withRemoved), 'built');
  assert.equal(buildFailure(lever({ expectedDeltas: [`edited  ${skillRel}`, `added   ${manifestRel}`] }), from, withoutManifest), 'built');
  assert.equal(
    buildFailure(lever({ expectedDeltas: [`edited  ${skillRel}`, 'removed bbb.md'] }), from, new Map([...shipped, ['zzz.md', 'x']])),
    `v: expected exactly 2 delta(s) (edited  ${skillRel}, removed bbb.md), got 2:\n  edited  ${skillRel}\n  removed zzz.md`,
  );
});

test('buildVariant refuses a destination outside the repo root or not directly in out/, before deleting anything', () => {
  const base = mkdtempSync(join(root, 'guard-'));
  const repo = join(base, 'repo');
  const from = source();

  put(join(base, 'x', 'keep.md'), 'keep\n');

  assert.throws(() => buildVariant(lever({ outName: '../../x' }), from, hashTree(from), repo), {
    message: `destination ${join(base, 'x')} is outside the repo root ${repo}; refusing to delete anything`,
  });
  assert.throws(() => buildVariant(lever({ outName: '..' }), from, hashTree(from), repo), {
    message: `destination ${repo} does not end in out/..; refusing to delete anything`,
  });
  assert.throws(() => buildVariant(lever({ outName: 'a/../b' }), from, hashTree(from), repo), {
    message: `destination ${join(repo, 'out', 'b')} does not end in out/a/../b; refusing to delete anything`,
  });
  assert.equal(readFileSync(join(base, 'x', 'keep.md'), 'utf8'), 'keep\n');
  assert.equal(existsSync(repo), false);
});

test('buildVariant fails closed on each broken tree, naming the lever', () => {
  const twice = 'intro\nANCHOR one\nANCHOR two\n';

  assert.equal(
    buildFailure(lever({ activeLever: true, lines: ['use a Test Stub'] }), source()),
    'v: the inserted block carries taxonomy content ["Test Stub"]. The ACTIVE lever must tell the model to look, not hand it the table -- ' +
      'otherwise this arm is the treatment arm in disguise and the experiment cannot tell the two levers apart.',
  );

  const noSkill = source();

  rmSync(join(noSkill, skillRel));

  const missing = buildFailure(lever(), noSkill);

  assert.ok(missing.startsWith(`v: copied skill missing: ${root}`), missing);
  assert.ok(missing.endsWith(join('repo', 'out', 'tree', skillRel)), missing);
  assert.equal(
    buildFailure(lever(), source(twice)),
    `v: anchor count is 2, expected exactly 1, in ${skillRel}. A zero-match insertion would yield a tree whose lever is absent.`,
  );

  const noManifest = source();

  rmSync(join(noManifest, manifestRel));

  assert.equal(buildFailure(lever(), noManifest), `v: generated tree has no ${manifestRel}; --plugin-dir would not load it`);
  assert.equal(
    buildFailure(lever(), source(undefined, 'null\n')),
    'v: generated manifest name is undefined, expected "tddux". Any other name breaks the forced slash command and the plugin-root variable, ' +
      'turning this arm into a second baseline.',
  );
  assert.equal(
    buildFailure(lever(), source('NEW one\nANCHOR\n')),
    `v: the inserted marker occurs 2 time(s) in the generated ${skillRel}, expected exactly 1`,
  );
  assert.equal(
    buildFailure(lever({ activeLever: true }), source()),
    `v: the ACTIVE arm's tree carries a taxonomy copy ${JSON.stringify([join('notes', 'Test-Double-Taxonomy.md')])}; the two levers must stay separate`,
  );
});

test('distinctArmsLine names the first identical pair and reports three distinct files', () => {
  assert.equal(distinctArmsLine('t', 'f', 'b'), `[OK] all three arms carry a DISTINCT ${skillRel} (baseline, treatment, forcing pairwise different)`);
  assert.throws(() => distinctArmsLine('x', 'x', 'b'), { message: `treatment vs forcing: the two ${skillRel} files are IDENTICAL, so those arms are not distinct` });
  assert.throws(() => distinctArmsLine('x', 'f', 'x'), { message: `treatment vs baseline: the two ${skillRel} files are IDENTICAL, so those arms are not distinct` });
  assert.throws(() => distinctArmsLine('t', 'x', 'x'), { message: `forcing vs baseline: the two ${skillRel} files are IDENTICAL, so those arms are not distinct` });
});

test('importing the builder builds nothing and prints nothing', () => {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'build-treatment.ts')).href)});`],
    { encoding: 'utf8', env: { ...process.env } },
  );

  assert.deepEqual([status, stdout, stderr], [0, '', '']);
});

test('the builder writes both lever trees, each the shipped tree with one SKILL.md edited at its anchor', () => {
  const repo = copyRepo();
  const shippedFiles = files(repo.plugin);
  const shippedSkill = readFileSync(join(repo.plugin, skillRel), 'utf8');
  const artifactLines = readFileSync(artifact, 'utf8').split(/\r?\n/);
  const result = repo.run();
  const expected = {
    'tddux-forcing': insertedBefore(shippedSkill, '2. Hold the Three Laws spine. Law 1 gates entry:', forcingBlock),
    'tddux-treatment': insertedBefore(shippedSkill, '## Reference material', [
      '## Which side of the line a term names',
      '',
      ...artifactLines.slice(artifactLines.indexOf('## The three axes')),
      '',
    ]),
  };

  assert.deepEqual(result, {
    status: 0,
    stdout: [
      `[OK] treatment tree built at ${join('out', 'tddux-treatment')} -- lever: PASSIVE (taxonomy content, inlined into the SKILL.md body) (plugin name: tddux)`,
      `[OK] treatment delta: edited  ${skillRel}`,
      `[OK] forcing tree built at ${join('out', 'tddux-forcing')} -- lever: ACTIVE (always-active enumerate-then-decide step) (plugin name: tddux)`,
      `[OK] forcing delta: edited  ${skillRel}`,
      `[OK] all three arms carry a DISTINCT ${skillRel} (baseline, treatment, forcing pairwise different)`,
      `[OK] source tree ${join('plugins', 'tddux')} untouched: ${String(shippedFiles.length)} files read, 0 written`,
      '',
    ].join('\n'),
    stderr: '',
  });
  Object.entries(expected).forEach(([outName, skill]) => {
    assert.deepEqual(
      files(join(repo.dir, 'out', outName)),
      shippedFiles.map(([rel, text]) => [rel, rel === skillRel ? skill : text]),
      outName,
    );
  });
  assert.deepEqual(files(repo.plugin), shippedFiles);
});

test('an IO error ends the build with exit 2', () => {
  const repo = copyRepo();

  put(join(repo.plugin, manifestRel), '{ not json\n');

  const result = repo.run();

  assert.deepEqual([result.status, result.stdout], [2, '']);
  assert.match(result.stderr, /^\[ERROR\] \S.*JSON.*\n$/);
});

test('a missing anchor fails the build with exit 1', () => {
  const repo = copyRepo();
  const skill = join(repo.plugin, skillRel);

  put(skill, readFileSync(skill, 'utf8').replace('## Reference material', '## Further reading'));

  assert.deepEqual(repo.run(), {
    status: 1,
    stdout: '',
    stderr: `[FAIL] treatment: anchor count is 0, expected exactly 1, in ${skillRel}. A zero-match insertion would yield a tree whose lever is absent.\n`,
  });
});

test('a missing source tree fails before anything is built', () => {
  const repo = copyRepo();

  rmSync(repo.plugin, { recursive: true });

  assert.deepEqual(repo.run(), { status: 1, stdout: '', stderr: `[FAIL] source plugin tree missing: ${repo.plugin}\n` });
});
