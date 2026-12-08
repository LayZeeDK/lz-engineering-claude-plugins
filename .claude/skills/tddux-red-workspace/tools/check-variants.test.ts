import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkVariants, sourceStamp, treeStamp, variantAdditions } from './check-variants.ts';

const root = mkdtempSync(join(tmpdir(), 'check-variants-'));

after(() => rmSync(root, { recursive: true, force: true }));

function put(file: string, text: string): string {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);

  return file;
}

// The three stamp inputs in a folder of their own: a source tree, a builder script and a routing table.
function stampInputs() {
  const dir = mkdtempSync(join(root, 'stamp-'));
  const sourceDir = join(dir, 'source');

  put(join(sourceDir, 'skills', 'a', 'SKILL.md'), 'one\ntwo\n');

  return {
    sourceDir,
    builder: put(join(dir, 'build.mjs'), 'build\n'),
    artifact: put(join(dir, 'table.md'), 'table\n'),
    stamp(): string {
      return sourceStamp(sourceDir, this.builder, this.artifact);
    },
  };
}

test('sourceStamp returns the same value twice on an unchanged tree', () => {
  const inputs = stampInputs();

  assert.equal(inputs.stamp(), inputs.stamp());
});

test('sourceStamp changes when one byte of a source tree file changes', () => {
  const inputs = stampInputs();
  const before = inputs.stamp();

  put(join(inputs.sourceDir, 'skills', 'a', 'SKILL.md'), 'one\ntwO\n');

  assert.notEqual(inputs.stamp(), before);
});

test('sourceStamp changes when one byte of the builder changes', () => {
  const inputs = stampInputs();
  const before = inputs.stamp();

  put(inputs.builder, 'builD\n');

  assert.notEqual(inputs.stamp(), before);
});

test('sourceStamp changes when one byte of the routing table changes', () => {
  const inputs = stampInputs();
  const before = inputs.stamp();

  put(inputs.artifact, 'tablE\n');

  assert.notEqual(inputs.stamp(), before);
});

test('treeStamp changes when one byte of a file in the tree changes', () => {
  const dir = mkdtempSync(join(root, 'tree-'));

  put(join(dir, 'skills', 'a', 'SKILL.md'), 'one\n');

  const before = treeStamp(dir);

  put(join(dir, 'skills', 'a', 'SKILL.md'), 'onE\n');

  assert.notEqual(treeStamp(dir), before);
});

test('variantAdditions lists the lines the variant has and the source lacks', () => {
  assert.deepEqual(variantAdditions('keep\ndrop\n', 'keep\nnew one\nnew two\n'), ['new one', 'new two']);
});

test('variantAdditions counts a repeated line once per copy beyond the copies the source has', () => {
  assert.deepEqual(variantAdditions('same\nother\n', 'same\nother\nsame\nsame\n'), ['same', 'same']);
});

// The builder reads with either line ending and writes LF, so a CRLF checkout must not mark every line as added.
test('variantAdditions treats a CRLF source line and an LF variant line as the same line', () => {
  assert.deepEqual(variantAdditions('keep\r\nalso\r\n', 'keep\nalso\nnew\n'), ['new']);
});

// A source tree with two skills and two built variant trees, each adding one clean line per SKILL.md and carrying
// a clean routing table, with a stamp that matches the current source stamp.
function variantTrees() {
  const dir = mkdtempSync(join(root, 'trees-'));
  const sourceDir = join(dir, 'source');
  const skillRels = [join('skills', 'a', 'SKILL.md'), join('skills', 'b', 'SKILL.md')];
  const artifactRel = join('references', 'table.md');
  const variants = ['v1', 'v2'].map((id) => ({ id, root: join(dir, 'out', id) }));
  const stampFile = join(dir, 'stamp.json');

  put(join(sourceDir, skillRels[0] ?? ''), 'shared\nold a\n');
  put(join(sourceDir, skillRels[1] ?? ''), 'shared\nold b\n');

  for (const variant of variants) {
    put(join(variant.root, skillRels[0] ?? ''), 'shared\nnew a\n');
    put(join(variant.root, skillRels[1] ?? ''), 'shared\nnew b\n');
    put(join(variant.root, artifactRel), '# table\nrow\n');
  }

  // Records the trees as they are now, the way a build does after writing them.
  function stampTrees(): void {
    const trees = Object.fromEntries(variants.map((variant) => [variant.id, treeStamp(variant.root)]));

    put(stampFile, JSON.stringify({ stamp: 'fresh', trees, builtAt: '2026-11-29T00:00:00.000Z' }));
  }

  stampTrees();

  return {
    dir,
    skillRels,
    artifactRel,
    variants,
    stampFile,
    stampTrees,
    check(currentStamp = 'fresh') {
      return checkVariants({ sourceDir, variants, skillRels, artifactRel, stampFile, currentStamp });
    },
  };
}

test('checkVariants reports no problems for a fresh stamp and clean additions, with the counts', () => {
  assert.deepEqual(variantTrees().check(), { problems: [], variants: 2, linesChecked: 4 });
});

test('checkVariants counts every added line of every variant SKILL.md', () => {
  const trees = variantTrees();
  const [first] = trees.variants;

  put(join(first?.root ?? '', trees.skillRels[0] ?? ''), 'shared\nnew a\nmore a\nstill more a\n');

  const report = trees.check();

  assert.deepEqual([report.variants, report.linesChecked], [2, 6]);
});

test('checkVariants reports one problem naming the build command when the stamp is missing', () => {
  const trees = variantTrees();

  rmSync(trees.stampFile);

  const { problems } = trees.check();

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /stamp is missing.*node tools\/check-variants\.ts build/);
});

test('checkVariants reports one problem saying the trees are stale when the stamp differs', () => {
  const { problems } = variantTrees().check('changed since the build');

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /stale/);
});

test('checkVariants reports a layout with no variants or no skills instead of passing over nothing', () => {
  const trees = variantTrees();
  const layout = { sourceDir: trees.dir, artifactRel: trees.artifactRel, stampFile: trees.stampFile, currentStamp: 'fresh' };

  assert.match(checkVariants({ ...layout, variants: [], skillRels: trees.skillRels }).problems.join('\n'), /no variants/);
  assert.match(checkVariants({ ...layout, variants: trees.variants, skillRels: [] }).problems.join('\n'), /no skills/);
});

test('checkVariants reports one problem naming the build command when the stamp file is not JSON', () => {
  const trees = variantTrees();

  put(trees.stampFile, '{ not json');

  const { problems } = trees.check();

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /stamp.*not valid JSON.*node tools\/check-variants\.ts build/);
});

test('checkVariants reports a variant tree edited by hand after the build', () => {
  const trees = variantTrees();
  const [first] = trees.variants;

  put(join(first?.root ?? '', trees.skillRels[0] ?? ''), 'shared\n');

  const { problems } = trees.check();

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /v1.*changed since the build.*node tools\/check-variants\.ts build/);
});

test('checkVariants reports a variant SKILL.md line that adds a test-state phrase, naming variant, file and phrase', () => {
  const trees = variantTrees();
  const [, second] = trees.variants;

  put(join(second?.root ?? '', trees.skillRels[1] ?? ''), 'shared\nnew b\nRank only when all prior tests green.\n');
  trees.stampTrees();

  const { problems } = trees.check();

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /v2.*skills\/b\/SKILL\.md.*all prior tests green/);
});

test('checkVariants catches a test-state phrase that a line wrap splits across two indented added lines', () => {
  const trees = variantTrees();
  const [first] = trees.variants;

  put(join(first?.root ?? '', trees.skillRels[0] ?? ''), 'shared\nnew a\n   rank once the tests are\n   green and compiled\n');
  trees.stampTrees();

  const { problems } = trees.check();

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /tests are green/);
});

test('checkVariants reports a copied routing table that carries a test-state phrase', () => {
  const trees = variantTrees();
  const [first] = trees.variants;

  put(join(first?.root ?? '', trees.artifactRel), '# table\nRoute here once the suite is green.\n');
  trees.stampTrees();

  const { problems } = trees.check();

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /v1.*references\/table\.md.*the suite is green/);
});

test('checkVariants reports a variant tree that is missing a SKILL.md', () => {
  const trees = variantTrees();
  const [, second] = trees.variants;

  rmSync(join(second?.root ?? '', trees.skillRels[0] ?? ''));
  trees.stampTrees();

  const { problems } = trees.check();

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /v2.*skills\/a\/SKILL\.md.*missing/);
});

test('checkVariants reports a variant tree that is missing the routing table', () => {
  const trees = variantTrees();
  const [first] = trees.variants;

  rmSync(join(first?.root ?? '', trees.artifactRel));
  trees.stampTrees();

  const { problems } = trees.check();

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /v1.*references\/table\.md.*missing/);
});

const realBuilder = pathToFileURL(join(import.meta.dirname, '..', 'variants', 'build-variants.mjs')).href;
const staleLine =
  'variant trees are stale: the source tree, build-variants.mjs or rgr-routing.md changed since the build; ' +
  'rebuild: node tools/check-variants.ts build';

// What the stand-in builder writes into each variant tree when it runs: one added line per SKILL.md.
const writeTrees = [
  'for (const variant of VARIANTS) {',
  `  for (const [file, text] of Object.entries(${JSON.stringify({ 'skills/a/SKILL.md': 'shared\nnew a\n', 'references/table.md': '# table\n' })})) {`,
  '    const target = join(variantDest(variant.outName), file);',
  '    mkdirSync(dirname(target), { recursive: true });',
  '    writeFileSync(target, text);',
  '  }',
  '}',
  "console.log('build-variants: trees written');",
].join('\n');

// A build-variants.mjs that exports what check-variants.ts reads, pointed at the copy's own folder. `exports` replaces
// an export's source text; `build` is what it does when run as the entry.
function standInBuilder(dir: string, exports: Record<string, string>, build: string): string {
  const values = {
    hashTree: 'realHashTree',
    SOURCE_DIR: JSON.stringify(join(dir, 'source')),
    VARIANTS: "[{ id: 'v1', outName: 'one' }, { id: 'v2', outName: 'two' }]",
    SKILL_RELS: "{ a: 'skills/a/SKILL.md' }",
    ARTIFACT_REL: "'references/table.md'",
    variantDest: `(outName) => join(${JSON.stringify(join(dir, 'out'))}, outName)`,
    ...exports,
  };

  return [
    "import { mkdirSync, writeFileSync } from 'node:fs';",
    "import { dirname, join } from 'node:path';",
    `import { hashTree as realHashTree } from ${JSON.stringify(realBuilder)};`,
    ...Object.entries(values).map(([name, value]) => `export const ${name} = ${value};`),
    'if (import.meta.main) {',
    build,
    '}',
  ].join('\n');
}

// check-variants.ts reads its builder and routing table one folder above itself, so a copy at the workspace's depth
// runs against a tree the test owns. The copy runs with the test's environment, so the runner records its coverage.
function copyTree(options: { exports?: Record<string, string>; build?: string } = {}) {
  const dir = mkdtempSync(join(root, 'copy-'));
  const workspace = join(dir, '.claude', 'skills', 'tddux-red-workspace');
  const script = join(workspace, 'tools', 'check-variants.ts');

  cpSync(join(import.meta.dirname, 'lib'), join(workspace, 'tools', 'lib'), { recursive: true });
  cpSync(join(import.meta.dirname, 'check-variants.ts'), script);
  put(join(workspace, 'variants', 'build-variants.mjs'), standInBuilder(dir, options.exports ?? {}, options.build ?? writeTrees));
  put(join(workspace, 'variants', 'rgr-routing.md'), '# table\n');
  put(join(dir, 'source', 'skills', 'a', 'SKILL.md'), 'shared\nold a\n');

  return {
    dir,
    script,
    stampFile: join(workspace, 'variants', 'out', 'source-stamp.json'),
    run(...args: string[]) {
      const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env: { ...process.env } });

      return { status, stdout, stderr };
    },
  };
}

test('the command line builds the trees, writes the stamp, and the check then prints the OK line', () => {
  const copy = copyTree();
  const build = copy.run('build');
  const check = copy.run();

  assert.deepEqual(
    [build.status, build.stdout, check.status, check.stdout],
    [
      0,
      `build-variants: trees written\ncheck-variants: stamp written to ${copy.stampFile}\n`,
      0,
      'check-variants: OK - 2 variants, 2 added lines checked\n',
    ],
  );
});

test('the command line prints the stale line and exits 1 when the source changes after the build', () => {
  const copy = copyTree();

  copy.run('build');
  put(join(copy.dir, 'source', 'skills', 'a', 'SKILL.md'), 'shared\nold A\n');

  const { status, stdout } = copy.run();

  assert.deepEqual([status, stdout], [1, `${staleLine}\n`]);
});
