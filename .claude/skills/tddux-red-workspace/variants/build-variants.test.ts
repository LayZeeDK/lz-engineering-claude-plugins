import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { artifactRel, BuildFailure, expectedDeltas, frontmatterHash, hashTree, manifestRel, repoRoot, skillNames, skillRels, sourceDir, variantDest, variants } from './build-variants.ts';

const workspace = join(import.meta.dirname, '..');
const realRepo = join(workspace, '..', '..', '..');
const root = mkdtempSync(join(tmpdir(), 'build-variants-'));

after(() => rmSync(root, { recursive: true, force: true }));

function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

function put(file: string, text: string): string {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);

  return file;
}

// A repo copy at the depth the builder climbs: the builder, its routing table and the module it imports, plus the real
// shipped plugin tree.
function copyRepo() {
  const dir = mkdtempSync(join(root, 'repo-'));
  const copyWorkspace = join(dir, '.claude', 'skills', 'tddux-red-workspace');
  const script = join(copyWorkspace, 'variants', 'build-variants.ts');

  cpSync(join(workspace, 'variants', 'build-variants.ts'), script);
  cpSync(join(workspace, 'variants', 'rgr-routing.md'), join(copyWorkspace, 'variants', 'rgr-routing.md'));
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

test('the paths climb four folders to the repo root, and a destination sits under out/', () => {
  assert.equal(repoRoot, resolve(realRepo));
  assert.equal(sourceDir, join(resolve(realRepo), 'plugins', 'tddux'));
  assert.equal(variantDest('tddux-variant-b'), join(resolve(realRepo), 'out', 'tddux-variant-b'));
  assert.deepEqual([artifactRel, manifestRel], [join('references', 'rgr-routing.md'), join('.claude-plugin', 'plugin.json')]);
});

test('the declared deltas, skills and variants', () => {
  assert.deepEqual(skillNames, ['tddux-red', 'tddux-tpp', 'tddux-refactor']);
  assert.deepEqual(skillRels, {
    'tddux-red': join('skills', 'tddux-red', 'SKILL.md'),
    'tddux-tpp': join('skills', 'tddux-tpp', 'SKILL.md'),
    'tddux-refactor': join('skills', 'tddux-refactor', 'SKILL.md'),
  });
  assert.deepEqual(expectedDeltas, [
    `added   ${join('references', 'rgr-routing.md')}`,
    `edited  ${join('skills', 'tddux-red', 'SKILL.md')}`,
    `edited  ${join('skills', 'tddux-tpp', 'SKILL.md')}`,
    `edited  ${join('skills', 'tddux-refactor', 'SKILL.md')}`,
  ]);
  assert.deepEqual(
    variants.map((v) => [v.id, v.outName, v.transforms.map((t) => t.op)]),
    [
      ['variant-b', 'tddux-variant-b', ['addFile', 'deleteSection', 'replaceSection', 'replaceSection', 'replaceSection']],
      ['variant-c', 'tddux-variant-c', ['addFile', 'deleteSection', 'deleteSection', 'deleteSection', 'deleteSection', 'replaceRun', 'replaceRun', 'replaceRun']],
    ],
  );
});

test('frontmatterHash hashes the leading frontmatter block only and refuses a file without one', () => {
  const dir = mkdtempSync(join(root, 'frontmatter-'));
  const good = put(join(dir, 'good.md'), '---\nname: a\n---\nbody one\n');
  const crlf = put(join(dir, 'crlf.md'), '---\r\nname: a\r\n---\r\nbody two\r\n');

  assert.equal(frontmatterHash(good), sha256('---\nname: a\n---'));
  assert.equal(frontmatterHash(crlf), frontmatterHash(good));

  const open = put(join(dir, 'open.md'), 'name: a\n---\n');
  const unclosed = put(join(dir, 'unclosed.md'), '---\nname: a\n');

  assert.throws(() => frontmatterHash(open), {
    name: 'Error',
    message: `${open}: no leading '---' frontmatter delimiter, so the description block cannot be extracted`,
  });
  assert.throws(() => frontmatterHash(unclosed), (error: unknown) => error instanceof BuildFailure && error.message.endsWith("is never closed by a second '---', so the description block cannot be extracted"));
});

test('hashTree maps every file at any depth to its sha256, by path relative to the root', () => {
  const dir = mkdtempSync(join(root, 'tree-'));

  put(join(dir, 'a.md'), 'a');
  put(join(dir, 'b', 'c', 'd.md'), 'd');
  mkdirSync(join(dir, 'empty'));

  assert.deepEqual(
    hashTree(dir),
    new Map([
      ['a.md', sha256('a')],
      [join('b', 'c', 'd.md'), sha256('d')],
    ]),
  );
});

test('importing the builder builds nothing and prints nothing', () => {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'build-variants.ts')).href)});`],
    { encoding: 'utf8', env: { ...process.env } },
  );

  assert.deepEqual([status, stdout, stderr], [0, '', '']);
});

test('the builder writes both variant trees with exactly their declared deltas and leaves the source untouched', () => {
  const repo = copyRepo();
  const result = repo.run();
  const lines = result.stdout.split('\n');
  const variantB = join(repo.dir, 'out', 'tddux-variant-b');
  const table = readFileSync(join(variantB, 'references', 'rgr-routing.md'), 'utf8');

  assert.deepEqual([result.status, result.stderr], [0, '']);
  assert.equal(lines[0], `[OK] variant-b tree built at ${join('out', 'tddux-variant-b')} -- lever: shared routing table PLUS a short inline classify-first rationale in each SKILL.md (plugin name: tddux)`);
  assert.deepEqual(
    lines.filter((line) => line.includes(' delta: ')),
    ['variant-b', 'variant-c'].flatMap((id) => [...expectedDeltas].sort().map((delta) => `[OK] ${id} delta: ${delta}`)),
  );
  assert.ok(lines.includes('[OK] no generated tree carries the staging note'));
  assert.equal(
    lines.at(-2),
    'SUMMARY: variants GREEN -- 2 tree(s) built, each with 4 declared delta(s) matched exactly; source untouched; 3 arms pairwise distinct per SKILL.md; frontmatter byte-identical across all 3 trees',
  );
  assert.ok(table.startsWith('# Red-green-refactor routing table'));
  assert.ok(!table.includes('Staging note -- workspace artifact, not shipped'));
  assert.ok(!readFileSync(join(repo.dir, 'out', 'tddux-variant-c', skillRels['tddux-red']), 'utf8').includes('## RED vs the green step'));
  assert.ok(!existsSync(join(repo.plugin, 'references', 'rgr-routing.md')));
});

test('a reworded narrative heading fails the build with exit 1, naming variant, operation, file and heading', () => {
  const repo = copyRepo();
  const skill = join(repo.plugin, skillRels['tddux-red']);
  const heading = 'RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)';

  put(skill, readFileSync(skill, 'utf8').replace(`## ${heading}`, '## RED and its siblings'));

  assert.deepEqual(repo.run(), {
    status: 1,
    stdout: '',
    stderr:
      `[FAIL] variant-b: replaceSection in ${skillRels['tddux-red']}: heading ${JSON.stringify(heading)} matched 0 time(s), expected exactly 1. ` +
      'A zero-match replace would leave the section unchanged and yield a tree whose lever is absent.\n',
  });
});

test('a missing routing table or source tree fails before anything is built', () => {
  const noTable = copyRepo();
  const tableFile = join(dirname(noTable.script), 'rgr-routing.md');

  rmSync(tableFile);

  assert.deepEqual(noTable.run(), { status: 1, stdout: '', stderr: `[FAIL] shared routing table missing: ${tableFile}\n` });

  const noSource = copyRepo();

  rmSync(noSource.plugin, { recursive: true });

  assert.deepEqual(noSource.run(), { status: 1, stdout: '', stderr: `[FAIL] source plugin tree missing: ${noSource.plugin}\n` });
  assert.equal(existsSync(join(noSource.dir, 'out')), false);
});

test('a manifest with another plugin name fails the build', () => {
  const repo = copyRepo();

  put(join(repo.plugin, manifestRel), '{"name":"other"}\n');

  const result = repo.run();

  assert.equal(result.status, 1);
  assert.equal(
    result.stderr,
    '[FAIL] variant-b: generated manifest name is "other", expected "tddux". Any other name breaks the plugin-root variable ' +
      'and the skill namespace, turning this arm into a second baseline.\n',
  );
});
