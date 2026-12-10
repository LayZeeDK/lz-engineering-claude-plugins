import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { hashTree, manifestRel, repoRoot, skillRel, smuggledTokens, sourceDir, taxonomyBodyLines, taxonomyTokens, treatmentVariants } from './build-treatment.ts';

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

test('hashTree maps every file at any depth to a hash, by path relative to the root', () => {
  const dir = mkdtempSync(join(root, 'tree-'));

  put(join(dir, 'a.md'), 'a');
  put(join(dir, 'b', 'c.md'), 'c');

  assert.deepEqual([...hashTree(dir).keys()], ['a.md', join('b', 'c.md')]);
});

test('importing the builder builds nothing and prints nothing', () => {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'build-treatment.ts')).href)});`],
    { encoding: 'utf8', env: { ...process.env } },
  );

  assert.deepEqual([status, stdout, stderr], [0, '', '']);
});

test('the builder writes both lever trees, each with one edited SKILL.md', () => {
  const repo = copyRepo();
  const result = repo.run();
  const forcing = readFileSync(join(repo.dir, 'out', 'tddux-forcing', skillRel), 'utf8');
  const treatment = readFileSync(join(repo.dir, 'out', 'tddux-treatment', skillRel), 'utf8');

  assert.deepEqual([result.status, result.stderr], [0, '']);
  assert.deepEqual(result.stdout.split('\n').slice(0, 5), [
    `[OK] treatment tree built at ${join('out', 'tddux-treatment')} -- lever: PASSIVE (taxonomy content, inlined into the SKILL.md body) (plugin name: tddux)`,
    `[OK] treatment delta: edited  ${skillRel}`,
    `[OK] forcing tree built at ${join('out', 'tddux-forcing')} -- lever: ACTIVE (always-active enumerate-then-decide step) (plugin name: tddux)`,
    `[OK] forcing delta: edited  ${skillRel}`,
    `[OK] all three arms carry a DISTINCT ${skillRel} (baseline, treatment, forcing pairwise different)`,
  ]);
  assert.match(result.stdout, /\[OK\] source tree plugins.tddux untouched: \d+ files read, 0 written\n$/);
  assert.ok(forcing.indexOf('audit the stand-in vocabulary') < forcing.indexOf('2. Hold the Three Laws spine.'));
  assert.ok(treatment.indexOf('## Which side of the line a term names') < treatment.indexOf('## Reference material'));
  assert.ok(!existsSync(join(repo.dir, 'out', 'tddux-forcing', 'references', 'test-double-taxonomy.md')));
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
