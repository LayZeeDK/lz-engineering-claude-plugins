import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import {
  artifactRel,
  BuildFailure,
  buildVariant,
  distinctLine,
  expectedDeltas,
  frontmatterHash,
  frontmatterLines,
  hashTree,
  manifestRel,
  repoRoot,
  sharedTableLine,
  skillNames,
  skillRels,
  sourceDir,
  stagingLine,
  type Transform,
  type Tree,
  untouchedLine,
  type Variant,
  variantDest,
  variants,
} from './build-variants.ts';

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

// relative path -> content of every file under dir, sorted by path.
function files(dir: string): [string, string][] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((rel) => statSync(join(dir, rel)).isFile())
    .sort()
    .map((rel) => [rel, readFileSync(join(dir, rel), 'utf8')]);
}

// The lines of `text` with the level-2 section `heading` (through the line before the next `## `) cut out, and the
// heading index and section end.
function section(text: string, heading: string): { readonly lines: string[]; readonly start: number; readonly end: number } {
  const lines = text.split(/\r?\n/);
  const start = lines.indexOf(`## ${heading}`);
  const next = lines.findIndex((line, i) => i > start && line.startsWith('## '));

  assert.notEqual(start, -1, heading);

  return { lines, start, end: next === -1 ? lines.length : next };
}

const tableCite = '`${CLAUDE_PLUGIN_ROOT}/references/rgr-routing.md`';

const headings: Readonly<Record<string, string>> = {
  'tddux-red': 'RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)',
  'tddux-tpp': 'The green step vs the red step (tddux-red) and the refactor step (tddux-refactor)',
  'tddux-refactor': 'Refactoring vs the red step (tddux-red) and the green step (tddux-tpp)',
};

const rationale = [
  'Classify the request before acting, by what the developer is asking for and never by the state of',
  'the suite. Classifying first is what keeps exactly one owner per request: the red step (choosing',
  'and writing the next failing test) is tddux-red, the green step (making a failing test pass by',
  'changing behavior) is tddux-tpp, and the refactor step (changing structure without changing behavior)',
  'is tddux-refactor. A request outside all three is not a red-green-refactor-loop request and no skill',
  'in this loop owns it. The full case-to-owner table, the two-hop rule and the edge cases live in the',
  `plugin-wide routing reference ${tableCite}; read it`,
  'rather than restating it here.',
];

const pointers: Readonly<Record<string, readonly [readonly string[], readonly string[]]>> = {
  'tddux-red': [
    [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. See',
      '   "RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)" above; do not restate it.',
      '   Take the FIRST branch that matches:',
    ],
    [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. The',
      '   full case-to-owner table, the two-hop rule and the edge cases live in the plugin-wide routing',
      `   reference ${tableCite}; read it rather than`,
      '   restating it here. Take the FIRST branch that matches:',
    ],
  ],
  'tddux-tpp': [
    [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. A',
      '   cleanup ask is a structure-only refactoring that belongs to tddux-refactor, so it is never',
      '   priority-ranked here. See "The green step vs the red step (tddux-red) and the refactor step',
      '   (tddux-refactor)" above; do not restate it. Take the FIRST branch that matches:',
    ],
    [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. A',
      '   cleanup ask is a structure-only refactoring that belongs to tddux-refactor, so it is never',
      '   priority-ranked here. The full case-to-owner table, the two-hop rule and the edge cases live',
      `   in the plugin-wide routing reference ${tableCite}; read it`,
      '   rather than restating it here. Take the FIRST branch that matches:',
    ],
  ],
  'tddux-refactor': [
    [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. See',
      '   "Refactoring vs the red step (tddux-red) and the green step (tddux-tpp)" above; do not restate it.',
      '   Take the FIRST branch that matches:',
    ],
    [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. The',
      '   full case-to-owner table, the two-hop rule and the edge cases live in the plugin-wide routing',
      `   reference ${tableCite}; read it rather than restating it here.`,
      '   Take the FIRST branch that matches:',
    ],
  ],
};

// Variant B's SKILL.md: the narrative section keeps its heading and gets the rationale as its body.
function variantBSkill(shipped: string, name: string): string {
  const { lines, start, end } = section(shipped, headings[name] ?? '');

  return [...lines.slice(0, start + 1), '', ...rationale, '', ...lines.slice(end)].join('\n');
}

// Variant C's SKILL.md: the narrative section is gone and step 1's pointer links to the table.
function variantCSkill(shipped: string, name: string): string {
  const { lines, start, end } = section(shipped, headings[name] ?? '');
  const [from, to] = pointers[name] ?? [[], []];
  const deleted = [...lines.slice(0, start), ...lines.slice(end)].join('\n');

  assert.ok(deleted.includes(from.join('\n')), name);

  return deleted.replace(from.join('\n'), () => to.join('\n'));
}

// A small source tree: a manifest and one Markdown file.
function source(text = '# T\n## S\nold body\n## Next\nrest\n', manifest = '{"name":"tddux"}\n'): string {
  const dir = mkdtempSync(join(root, 'source-'));

  put(join(dir, manifestRel), manifest);
  put(join(dir, 'a.md'), text);

  return dir;
}

function variant(transforms: readonly Transform[], overrides: Partial<Variant> = {}): Variant {
  return { id: 'v', outName: 'tree', lever: 'L', transforms, expectedDeltas: transforms.length === 0 ? [] : ['edited  a.md'], ...overrides };
}

// Builds into a fresh repo folder and returns it with the failure message, or 'built'.
function attempt(built: Variant, from: string, before: ReadonlyMap<string, string> = hashTree(from)): { readonly repo: string; readonly outcome: string } {
  const repo = join(mkdtempSync(join(root, 'build-')), 'repo');

  try {
    buildVariant(built, from, before, repo);
  } catch (error) {
    return { repo, outcome: error instanceof BuildFailure ? error.message : `not a BuildFailure: ${String(error)}` };
  }

  return { repo, outcome: 'built' };
}

function builtFile(transforms: readonly Transform[], text?: string): string {
  const { repo, outcome } = attempt(variant(transforms), source(text));

  assert.equal(outcome, 'built');

  return readFileSync(join(repo, 'out', 'tree', 'a.md'), 'utf8');
}

function outcome(transforms: readonly Transform[], text?: string): string {
  return attempt(variant(transforms), source(text)).outcome;
}

// A tree root holding the three SKILL.md files with these texts, and the routing table when given.
function skillTree(texts: readonly [string, string, string], table?: string): string {
  const dir = mkdtempSync(join(root, 'arm-'));

  skillNames.forEach((name, i) => put(join(dir, skillRels[name]), texts[i] ?? ''));

  if (table !== undefined) {
    put(join(dir, artifactRel), table);
  }

  return dir;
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
  assert.equal(frontmatterHash(put(join(dir, 'empty.md'), '---\n---\nbody\n')), sha256('---\n---'));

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
  symlinkSync(join(dir, 'b'), join(dir, 'link'), 'junction');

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

test('the builder writes both variant trees, each the shipped tree with the table added and three SKILL.md files edited', () => {
  const repo = copyRepo();
  const shippedFiles = files(repo.plugin);
  const shipped = new Map(shippedFiles);
  const tableSection = section(readFileSync(join(workspace, 'variants', 'rgr-routing.md'), 'utf8'), 'Staging note -- workspace artifact, not shipped');
  const table = [...tableSection.lines.slice(0, tableSection.start), ...tableSection.lines.slice(tableSection.end)].join('\n');
  const result = repo.run();
  const deltaLines = (id: string) => [
    `[OK] ${id} delta: added   ${join('references', 'rgr-routing.md')}`,
    `[OK] ${id} delta: edited  ${join('skills', 'tddux-red', 'SKILL.md')}`,
    `[OK] ${id} delta: edited  ${join('skills', 'tddux-refactor', 'SKILL.md')}`,
    `[OK] ${id} delta: edited  ${join('skills', 'tddux-tpp', 'SKILL.md')}`,
  ];
  const frontmatter = (name: string) => {
    const lines = (shipped.get(join('skills', name, 'SKILL.md')) ?? '').split('\n');

    return sha256(lines.slice(0, lines.indexOf('---', 1) + 1).join('\n')).slice(0, 16);
  };

  assert.deepEqual(result, {
    status: 0,
    stdout: [
      `[OK] variant-b tree built at ${join('out', 'tddux-variant-b')} -- lever: shared routing table PLUS a short inline classify-first rationale in each SKILL.md (plugin name: tddux)`,
      ...deltaLines('variant-b'),
      `[OK] variant-c tree built at ${join('out', 'tddux-variant-c')} -- lever: shared routing table REPLACING the three per-skill narrative sections; branch lists stay inline (plugin name: tddux)`,
      ...deltaLines('variant-c'),
      `[OK] source tree ${join('plugins', 'tddux')} UNTOUCHED: ${String(shippedFiles.length)} files hashed before and after, all identical`,
      '[OK] pairwise DISTINCT: all 3 pairs differ for each of the 3 SKILL.md files (9 comparisons)',
      `[OK] shared table BYTE-IDENTICAL in variant-b and variant-c (${sha256(table).slice(0, 12)})`,
      '[OK] no generated tree carries the staging note',
      ...['tddux-red', 'tddux-tpp', 'tddux-refactor'].map((name) => `[OK] ${name} frontmatter IDENTICAL across all 3 trees -- ${frontmatter(name)}`),
      '',
      'SUMMARY: variants GREEN -- 2 tree(s) built, each with 4 declared delta(s) matched exactly; source untouched; 3 arms pairwise distinct per SKILL.md; frontmatter byte-identical across all 3 trees',
      '',
    ].join('\n'),
    stderr: '',
  });

  const tableFile: [string, string] = [join('references', 'rgr-routing.md'), table];
  const expected = (edit: (text: string, name: string) => string) =>
    [...shippedFiles, tableFile]
      .map(([rel, text]): [string, string] => {
        const name = ['tddux-red', 'tddux-tpp', 'tddux-refactor'].find((skill) => rel === join('skills', skill, 'SKILL.md'));

        return [rel, name === undefined ? text : edit(text, name)];
      })
      .sort(([a], [b]) => (a < b ? -1 : 1));

  assert.deepEqual(files(join(repo.dir, 'out', 'tddux-variant-b')), expected(variantBSkill));
  assert.deepEqual(files(join(repo.dir, 'out', 'tddux-variant-c')), expected(variantCSkill));
  assert.deepEqual(files(repo.plugin), shippedFiles);
});

test('an IO error ends the build with exit 2', () => {
  const repo = copyRepo();

  put(join(repo.plugin, manifestRel), '{ not json\n');

  const result = repo.run();

  assert.deepEqual([result.status, result.stdout], [2, '']);
  assert.match(result.stderr, /^\[ERROR\] \S.*JSON.*\n$/);
});

test('replaceSection keeps the heading and puts the body between blank lines, up to the next heading or the end', () => {
  const replace: Transform = { op: 'replaceSection', file: 'a.md', heading: 'S', body: ['new body M', 'second'], marker: 'M' };

  assert.equal(builtFile([replace]), '# T\n## S\n\nnew body M\nsecond\n\n## Next\nrest\n');
  assert.equal(builtFile([replace], '# T\n## S\nold\n'), '# T\n## S\n\nnew body M\nsecond\n');
});

test('deleteSection removes the heading through the line before the next heading, or to the end', () => {
  const remove: Transform = { op: 'deleteSection', file: 'a.md', heading: 'S' };

  assert.equal(builtFile([remove]), '# T\n## Next\nrest\n');
  assert.equal(builtFile([remove], '# T\n## S\nold\n'), '# T');
});

test('replaceRun swaps the one matching run of lines, also at the very end', () => {
  const swap: Transform = { op: 'replaceRun', file: 'a.md', from: ['A', 'B'], to: ['A', 'C M'], marker: 'M' };

  assert.equal(builtFile([swap], 'x\nA\nB\ny\n'), 'x\nA\nC M\ny\n');
  assert.equal(builtFile([swap], 'x\nA\nB'), 'x\nA\nC M');
});

test('addFile copies the artifact in as an added file', () => {
  const artifact = put(join(mkdtempSync(join(root, 'artifact-')), 'table.md'), 'H\nbody\n');
  const { repo, outcome: built } = attempt(variant([{ op: 'addFile', file: 'added.md', src: artifact, marker: 'H' }], { expectedDeltas: ['added   added.md'] }), source());

  assert.equal(built, 'built');
  assert.equal(readFileSync(join(repo, 'out', 'tree', 'added.md'), 'utf8'), 'H\nbody\n');
});

test('each operation fails closed, naming the variant, operation and file', () => {
  const dir = mkdtempSync(join(root, 'artifacts-'));
  const missing = join(dir, 'none.md');
  const twice = put(join(dir, 'twice.md'), 'H\nH\n');
  const zeroMatch = 'time(s), expected exactly 1. A zero-match';

  assert.equal(outcome([{ op: 'addFile', file: 'added.md', src: missing, marker: 'H' }]), `v: addFile in added.md: source artifact missing: ${missing}`);
  assert.equal(
    outcome([{ op: 'addFile', file: 'a.md', src: twice, marker: 'H' }]),
    'v: addFile in a.md: destination already exists in the copied tree, so this is not an added file',
  );
  assert.equal(outcome([{ op: 'addFile', file: 'added.md', src: twice, marker: 'H' }]), 'v: addFile in added.md: marker "H" occurs 2 time(s) in the copy, expected exactly 1');
  assert.equal(
    outcome([{ op: 'replaceSection', file: 'a.md', heading: 'S', body: ['M'], marker: 'M' }], '## S\n## S\n'),
    `v: replaceSection in a.md: heading "S" matched 2 ${zeroMatch} replace would leave the section unchanged and yield a tree whose lever is absent.`,
  );
  assert.equal(
    outcome([{ op: 'replaceSection', file: 'a.md', heading: 'S', body: ['## S', 'M'], marker: 'M' }]),
    'v: replaceSection in a.md: the heading survived 2 time(s) after the replace, expected exactly 1',
  );
  assert.equal(
    outcome([{ op: 'replaceSection', file: 'a.md', heading: 'S', body: ['no marker'], marker: 'M' }]),
    'v: replaceSection in a.md: marker "M" occurs 0 time(s) after the replace, expected exactly 1',
  );
  assert.equal(
    outcome([{ op: 'deleteSection', file: 'a.md', heading: 'Z' }]),
    `v: deleteSection in a.md: heading "Z" matched 0 ${zeroMatch} delete would leave the section in place and yield a tree whose lever is absent.`,
  );
  assert.equal(
    outcome([{ op: 'replaceRun', file: 'a.md', from: ['Q', 'R'], to: ['M'], marker: 'M' }]),
    'v: replaceRun in a.md: the 2-line run matched 0 time(s), expected exactly 1. First line: "Q". A zero-match replace would leave the pointer naming a section this variant deletes.',
  );
  assert.equal(
    outcome([{ op: 'replaceRun', file: 'a.md', from: ['A'], to: ['M'], marker: 'M' }], 'A\nA\n'),
    'v: replaceRun in a.md: the 1-line run matched 2 time(s), expected exactly 1. First line: "A". A zero-match replace would leave the pointer naming a section this variant deletes.',
  );
  assert.equal(outcome([{ op: 'replaceRun', file: 'a.md', from: ['A'], to: ['A', 'M'], marker: 'M' }], 'A\n'), 'v: replaceRun in a.md: the original run survived the replace');
  assert.equal(
    outcome([{ op: 'replaceRun', file: 'a.md', from: ['A'], to: ['M', 'x'], marker: 'Mx' }], 'A\n'),
    'v: replaceRun in a.md: marker "Mx" occurs 0 time(s) after the replace, expected exactly 1',
  );

  const { repo, outcome: noTarget } = attempt(variant([{ op: 'deleteSection', file: 'none.md', heading: 'S' }]), source());

  assert.equal(noTarget, `v: deleteSection in none.md: target file missing from the copied tree: ${join(repo, 'out', 'tree', 'none.md')}`);
});

test('buildVariant replaces an old build and matches deltas whatever their order', () => {
  const from = source();
  const shipped = hashTree(from);
  const stale = attempt(variant([]), from);

  put(join(stale.repo, 'out', 'tree', 'stale', 'old.md'), 'old\n');
  buildVariant(variant([]), from, shipped, stale.repo);

  assert.deepEqual(files(join(stale.repo, 'out', 'tree')), [
    [manifestRel, '{"name":"tddux"}\n'],
    ['a.md', '# T\n## S\nold body\n## Next\nrest\n'],
  ]);
  assert.equal(attempt(variant([], { expectedDeltas: ['removed zzz.md', 'removed aaa.md'] }), from, new Map([...shipped, ['zzz.md', 'x'], ['aaa.md', 'x']])).outcome, 'built');
  assert.equal(attempt(variant([], { expectedDeltas: [`added   ${manifestRel}`] }), from, new Map([...shipped].filter(([rel]) => rel !== manifestRel))).outcome, 'built');
  assert.equal(attempt(variant([], { expectedDeltas: ['edited  a.md'] }), from, new Map([...shipped, ['a.md', 'x']])).outcome, 'built');
  assert.equal(
    attempt(variant([], { expectedDeltas: ['removed bbb.md', 'removed ccc.md'] }), from, new Map([...shipped, ['zzz.md', 'x'], ['aaa.md', 'x']])).outcome,
    'v: expected exactly 2 delta(s) (removed bbb.md, removed ccc.md), got 2:\n  removed zzz.md\n  removed aaa.md',
  );
});

test('buildVariant refuses a destination outside the repo root or not directly in out/, before deleting anything', () => {
  const base = mkdtempSync(join(root, 'guard-'));
  const repo = join(base, 'repo');
  const from = source();

  put(join(base, 'x', 'keep.md'), 'keep\n');

  assert.throws(() => buildVariant(variant([], { outName: '../../x' }), from, hashTree(from), repo), {
    message: `destination ${join(base, 'x')} is outside the repo root ${repo}; refusing to delete anything`,
  });
  assert.throws(() => buildVariant(variant([], { outName: '..' }), from, hashTree(from), repo), {
    message: `destination ${repo} does not end in out/..; refusing to delete anything`,
  });
  assert.throws(() => buildVariant(variant([], { outName: 'a/../b' }), from, hashTree(from), repo), {
    message: `destination ${join(repo, 'out', 'b')} does not end in out/a/../b; refusing to delete anything`,
  });
  assert.equal(readFileSync(join(base, 'x', 'keep.md'), 'utf8'), 'keep\n');
  assert.equal(existsSync(repo), false);
});

test('buildVariant fails closed on a missing manifest or a manifest without the plugin name', () => {
  const noManifest = source();

  rmSync(join(noManifest, manifestRel));

  assert.equal(attempt(variant([]), noManifest).outcome, `v: generated tree has no ${manifestRel}; --plugin-dir would not load it`);
  assert.equal(
    attempt(variant([]), source(undefined, 'null\n')).outcome,
    'v: generated manifest name is undefined, expected "tddux". Any other name breaks the plugin-root variable and the skill namespace, turning this arm into a second baseline.',
  );
});

test('untouchedLine reports the hashed source, and every changed, removed or added file', () => {
  const from = source();
  const parent = dirname(from);

  put(join(from, 'new.md'), 'new\n');

  const shipped = hashTree(from);
  const mutated = (before: ReadonlyMap<string, string>) => {
    try {
      return untouchedLine(from, before, parent);
    } catch (error) {
      return error instanceof BuildFailure ? error.message : String(error);
    }
  };

  assert.equal(mutated(shipped), `[OK] source tree ${basename(from)} UNTOUCHED: 3 files hashed before and after, all identical`);
  assert.equal(mutated(new Map([...shipped, ['a.md', 'x']])), 'the shipped tree was MUTATED by the build: 1 changed/removed, 0 added:\n  a.md');
  assert.equal(mutated(new Map([...shipped].filter(([rel]) => rel !== 'new.md'))), 'the shipped tree was MUTATED by the build: 0 changed/removed, 1 added:\n  new.md');
  assert.equal(
    mutated(new Map([['gone.md', 'x'], ['a.md', 'x'], [manifestRel, shipped.get(manifestRel) ?? '']])),
    'the shipped tree was MUTATED by the build: 2 changed/removed, 1 added:\n  gone.md\n  a.md\n  new.md',
  );
});

test('distinctLine names the first pair of arms with an identical SKILL.md', () => {
  const trees = (a: readonly [string, string, string], b: readonly [string, string, string], c: readonly [string, string, string]): Tree[] => [
    ['a', skillTree(a)],
    ['b', skillTree(b)],
    ['c', skillTree(c)],
  ];
  const identical = (pair: string, name: 'tddux-red' | 'tddux-tpp' | 'tddux-refactor') => ({ message: `${pair}: ${skillRels[name]} is IDENTICAL, so those arms are not distinct` });

  assert.equal(distinctLine(trees(['a1', 'a2', 'a3'], ['b1', 'b2', 'b3'], ['c1', 'c2', 'c3'])), '[OK] pairwise DISTINCT: all 3 pairs differ for each of the 3 SKILL.md files (9 comparisons)');
  assert.throws(() => distinctLine(trees(['a1', 'a2', 'a3'], ['b1', 'b2', 'x'], ['c1', 'c2', 'x'])), identical('b vs c', 'tddux-refactor'));
  assert.throws(() => distinctLine(trees(['a1', 'x', 'a3'], ['b1', 'x', 'b3'], ['c1', 'c2', 'c3'])), identical('a vs b', 'tddux-tpp'));
  assert.throws(() => distinctLine(trees(['x', 'a2', 'a3'], ['b1', 'b2', 'b3'], ['x', 'c2', 'c3'])), identical('a vs c', 'tddux-red'));
});

test('sharedTableLine reports the table hash, or both hashes when the copies differ', () => {
  const b = skillTree(['', '', ''], 'table\n');

  assert.equal(sharedTableLine(b, skillTree(['', '', ''], 'table\n')), `[OK] shared table BYTE-IDENTICAL in variant-b and variant-c (${sha256('table\n').slice(0, 12)})`);
  assert.throws(() => sharedTableLine(b, skillTree(['', '', ''], 'drifted\n')), {
    message: `the shared table differs between variant-b (${sha256('table\n').slice(0, 12)}) and variant-c (${sha256('drifted\n').slice(0, 12)}); placement would not be the only variable`,
  });
});

test('stagingLine passes trees without the table or with a clean one, and names a tree whose table keeps the staging note', () => {
  const clean: Tree[] = [
    ['a', skillTree(['', '', ''])],
    ['b', skillTree(['', '', ''], '# Table\n')],
  ];

  assert.equal(stagingLine(clean), '[OK] no generated tree carries the staging note');
  assert.throws(() => stagingLine([...clean, ['c', skillTree(['', '', ''], '# Table\n## Staging note -- workspace artifact, not shipped\n')]]), {
    message: 'c: the copied table still carries the staging note, which would tell a model under test it is inside an experiment',
  });
});

test('frontmatterLines reports each skill frontmatter hash, or every tree hash when one differs', () => {
  const texts: [string, string, string] = ['---\nname: r\n---\nbody a\n', '---\nname: t\n---\nbody a\n', '---\nname: f\n---\nbody a\n'];
  const same: Tree[] = [
    ['a', skillTree(texts)],
    ['b', skillTree(['---\nname: r\n---\nbody b\n', '---\nname: t\n---\nbody b\n', '---\nname: f\n---\nbody b\n'])],
  ];

  const blocks: readonly (readonly [string, string])[] = [
    ['tddux-red', '---\nname: r\n---'],
    ['tddux-tpp', '---\nname: t\n---'],
    ['tddux-refactor', '---\nname: f\n---'],
  ];

  assert.deepEqual(
    frontmatterLines(same),
    blocks.map(([name, block]) => `[OK] ${name} frontmatter IDENTICAL across all 3 trees -- ${sha256(block).slice(0, 16)}`),
  );
  assert.throws(() => frontmatterLines([...same, ['c', skillTree(['---\nname: r\n---\n', '---\nname: other\n---\n', '---\nname: f\n---\n'])]]), {
    message:
      'tddux-tpp: frontmatter differs across the three trees, so the A/B would measure triggering rather than placement:\n  ' +
      [`a ${sha256('---\nname: t\n---')}`, `b ${sha256('---\nname: t\n---')}`, `c ${sha256('---\nname: other\n---')}`].join('\n  '),
  });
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
