import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, matchesGlob } from 'node:path';
import { test } from 'node:test';

// The split routing checkers, as workspace-relative paths: an entry file, or a folder that stands for every non-test
// .ts file directly in it. Each file stays under 500 lines. Every workspace source, listed or not, keeps planning ids
// out of its comments.
export const splitCheckers = [
  'tools/check-red-references.ts',
  'tools/red-references',
  'tools/lib/routing',
  'tools/check-rgr-routing.ts',
  'tools/routing-gate',
  'tools/check-rgr-routing.evasions.ts',
  'tools/evasions',
  'grade-routing.ts',
  'tools/grading',
] as const;

// A workspace source: a .ts file at the workspace root, anywhere under tools/, or directly in variants/ or treatment/,
// that is neither a test nor a Stryker config.
function isSource(path: string): boolean {
  const name = path.slice(path.lastIndexOf('/') + 1);
  const placed = !path.includes('/') || path.startsWith('tools/') || /^(variants|treatment)\/[^/]+$/.test(path);

  return placed && path.endsWith('.ts') && !isTest(path) && !name.startsWith('stryker');
}

// shared layout rules: begin
interface SourceFile {
  readonly path: string;
  readonly text: string;
}

const lineLimit = 500;
const planningId = /OPEN-\d|\b[A-Z]{1,6}-\d{2}[a-z]?\b|\bPhase \d|\b\d{2}-\d{2}-PLAN\b|\b2\d{5}-[a-z0-9]{3}\b/;

function isTest(path: string): boolean {
  return path.endsWith('.test.ts');
}

function lineCount(text: string): number {
  return text === '' ? 0 : text.replace(/\r?\n$/, '').split('\n').length;
}

// The comment text of a line: the whole trimmed line when it starts a comment, else the text after ` // `.
function commentOf(line: string): string | null {
  const trimmed = line.trim();

  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return trimmed;
  }

  const index = line.indexOf(' // ');

  return index === -1 ? null : line.slice(index + 4);
}

function splitMembers(files: readonly SourceFile[], listed: string): readonly SourceFile[] {
  return files.filter(
    ({ path }) => !isTest(path) && path.endsWith('.ts') && (path === listed || (path.startsWith(`${listed}/`) && !path.slice(listed.length + 1).includes('/'))),
  );
}

export function layoutFindings(files: readonly SourceFile[], split: readonly string[] = splitCheckers): string[] {
  const paths = new Set(files.map(({ path }) => path));
  const untested = files
    .filter(({ path }) => isSource(path) && !paths.has(`${path.slice(0, -'.ts'.length)}.test.ts`))
    .map(({ path }) => `${path}: no ${path.slice(path.lastIndexOf('/') + 1, -'.ts'.length)}.test.ts beside it`);
  const missing = split
    .filter((listed) => !files.some(({ path }) => path === listed || path.startsWith(`${listed}/`)))
    .map((listed) => `${listed}: listed split checker is missing`);
  const members = split.flatMap((listed) => splitMembers(files, listed));
  const long = members
    .filter(({ text }) => lineCount(text) >= lineLimit)
    .map(({ path, text }) => `${path}: ${lineCount(text)} lines, a split checker file stays under ${lineLimit}`);
  const ids = files.filter(({ path }) => isSource(path)).flatMap(({ path, text }) =>
    text.split(/\r?\n/).flatMap((line, index) => {
      const found = planningId.exec(commentOf(line) ?? '');

      return found === null ? [] : [`${path}:${index + 1}: planning id ${found[0]} in a comment`];
    }),
  );

  return [...untested, ...missing, ...long, ...ids];
}

// The folders the `mutate:` line of stryker.config.ts names with a `<folder>/*.ts` pattern; `*.ts` names the root,
// written ''. Null when the config has no `mutate:` line.
function mutateFolders(strykerConfig: string): ReadonlySet<string> | null {
  const line = strykerConfig.split(/\r?\n/).find((text) => /^\s*mutate:/.test(text));

  if (line === undefined) {
    return null;
  }

  return new Set([...line.matchAll(/'((?:[^'!/]+\/)*)\*\.ts'/g)].map((match) => (match[1] ?? '').replace(/\/$/, '')));
}

// Every workspace source whose folder the Stryker mutate list does not name, so mutation testing would never reach it.
export function mutateScopeFindings(files: readonly SourceFile[], strykerConfig: string): string[] {
  const folders = mutateFolders(strykerConfig);

  if (folders === null) {
    return ['stryker.config.ts: no mutate: line to read the mutation scope from'];
  }

  return files
    .filter(({ path }) => isSource(path) && !folders.has(path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : ''))
    .map(({ path }) => `${path}: its folder is not in the stryker.config.ts mutate list`);
}

export interface Shard {
  readonly name: string;
  readonly mutate: readonly string[] | null;
}

// The src rows of one workspace in the Workspace mutation workflow matrix, block or flow style, with the patterns of
// each row's `mutate` (null when the row has none or an empty one, which would run the whole stryker.config.ts list).
export function srcShards(workflow: string, workspace: string): Shard[] {
  return workflow
    .split(/^\s*- /m)
    .filter((item) => /\bworkspace: ([\w-]+)/.exec(item)?.[1] === workspace && /\bconfig: src\b/.test(item))
    .map((item) => {
      const mutate = /\bmutate: '([^']*)'/.exec(item)?.[1] ?? '';

      return { name: /\bshard: ([\w-]+)/.exec(item)?.[1] ?? '(unnamed)', mutate: mutate === '' ? null : mutate.split(',') };
    });
}

// Stryker's reading of a `mutate` list: a file is in when a positive pattern matches it and no `!` pattern does.
function inShard(path: string, patterns: readonly string[]): boolean {
  const excluded = patterns.filter((p) => p.startsWith('!')).some((p) => matchesGlob(path, p.slice(1)));

  return !excluded && patterns.filter((p) => !p.startsWith('!')).some((p) => matchesGlob(path, p));
}

// Every workspace source that no src shard, or more than one, mutates in CI, and every shard without a list.
export function shardFindings(files: readonly SourceFile[], shards: readonly Shard[]): string[] {
  const unlisted = shards.filter((s) => s.mutate === null).map((s) => `shard ${s.name}: no mutate list, so it runs the whole config`);
  const listed = shards.flatMap((s) => (s.mutate === null ? [] : [s.mutate]));
  const counts = files
    .filter(({ path }) => isSource(path))
    .flatMap(({ path }) => {
      const hits = listed.filter((patterns) => inShard(path, patterns)).length;

      return hits === 1 ? [] : [`${path}: mutated by ${String(hits)} src shard(s) in CI, expected exactly 1`];
    });

  return [...unlisted, ...counts];
}

// Every token of the `check` script that names a test file but is not one in the walk (a typo, a deleted file, two
// paths run together), and every test file in the walk that the script does not run.
export function checkScriptFindings(files: readonly SourceFile[], checkScript: string): string[] {
  const listed = checkScript.split(/\s+/).filter((token) => token.includes('.test.ts'));
  const tests = files.map(({ path }) => path).filter(isTest);
  const unknown = listed.filter((token) => !tests.includes(token)).map((token) => `${token}: the check script runs no such test file`);
  const unlisted = tests.filter((path) => !listed.includes(path)).map((path) => `${path}: a test file the check script does not run`);

  return [...unknown, ...unlisted];
}

// Generated output and installed packages; the walk reads the files themselves, so it also runs in the Stryker
// sandbox, which holds no .git folder.
const skippedFolders = new Set(['node_modules', 'out', 'reports', 'samples']);

function walk(root: string, dir: string, recursive: boolean): SourceFile[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = dir === '' ? entry.name : `${dir}/${entry.name}`;

    if (entry.isDirectory()) {
      return recursive && !skippedFolders.has(entry.name) && !entry.name.startsWith('.') ? walk(root, path, true) : [];
    }

    return entry.isFile() && entry.name.endsWith('.ts') ? [{ path, text: readFileSync(join(root, path), 'utf8') }] : [];
  });
}
// shared layout rules: end

function file(path: string, text = 'export {};\n'): SourceFile {
  return { path, text };
}

const lines = (count: number): string => 'export const a = 1;\n'.repeat(count);

// The workspace as checked out. The Stryker sandbox sits as deep below the repository root as the workspace does, so
// this path leads back to the original files there; the sandbox copies are instrumented and longer.
const sourceRoot = join(import.meta.dirname, '..', '..', '..', '..', '.claude', 'skills', 'tddux-red-workspace');

test('the walk reads the checked-out workspace, which holds this test file', () => {
  assert.ok(readFileSync(join(sourceRoot, 'tools', 'workspace-layout.test.ts'), 'utf8').includes('const sourceRoot = join('));
});

test('the red workspace has a test beside every source and no split-checker finding', () => {
  const root = sourceRoot;
  const files = [
    ...walk(root, '', false),
    ...walk(root, 'tools', true),
    ...['variants', 'treatment'].flatMap((dir) => walk(root, dir, false)),
  ];

  assert.ok(files.some(({ path }) => path === 'tools/workspace-layout.test.ts'), 'the walk did not reach tools/');
  assert.deepEqual(layoutFindings(files), []);
  assert.deepEqual(mutateScopeFindings(files, readFileSync(join(root, 'stryker.config.ts'), 'utf8')), []);
});

test('the red workspace check script runs every test file and names no other', () => {
  const pkg: unknown = JSON.parse(readFileSync(join(sourceRoot, 'package.json'), 'utf8'));
  const scripts: unknown = typeof pkg === 'object' && pkg !== null ? Reflect.get(pkg, 'scripts') : undefined;
  const check: unknown = typeof scripts === 'object' && scripts !== null ? Reflect.get(scripts, 'check') : undefined;
  const root = sourceRoot;
  const files = [...walk(root, '', false), ...walk(root, 'tools', true), ...['variants', 'treatment'].flatMap((dir) => walk(root, dir, false))];

  assert.equal(typeof check, 'string');
  assert.deepEqual(checkScriptFindings(files, String(check)), []);
});

test('a check script token that is no test file, or a test file it does not run, is a finding', () => {
  const files = [file('a.test.ts'), file('tools/b.test.ts'), file('tools/c.test.ts'), file('tools/c.ts')];

  assert.deepEqual(checkScriptFindings(files, 'tsc && node --test a.test.tstools/b.test.ts gone.test.ts && node tools/c.ts'), [
    'a.test.tstools/b.test.ts: the check script runs no such test file',
    'gone.test.ts: the check script runs no such test file',
    'a.test.ts: a test file the check script does not run',
    'tools/b.test.ts: a test file the check script does not run',
    'tools/c.test.ts: a test file the check script does not run',
  ]);
  assert.deepEqual(checkScriptFindings(files, 'node --test a.test.ts tools/b.test.ts tools/c.test.ts'), []);
});

test('every red workspace source is mutated by exactly one src shard of the Workspace mutation workflow', () => {
  const root = sourceRoot;
  const files = [
    ...walk(root, '', false),
    ...walk(root, 'tools', true),
    ...['variants', 'treatment'].flatMap((dir) => walk(root, dir, false)),
  ];
  const shards = srcShards(
    readFileSync(join(root, '..', '..', '..', '.github', 'workflows', 'workspace-mutation.yml'), 'utf8'),
    'tddux-red-workspace',
  );

  assert.deepEqual(
    [shards.map((s) => s.name), shardFindings(files, shards)],
    [['rest', 'shared', 'builders', 'references', 'routing', 'gate', 'evasions', 'grading'], []],
  );
});

test('srcShards reads the src rows of the named workspace in block and flow style, and a row without a mutate list', () => {
  const workflow = [
    '        include:',
    '          - workspace: tddux-red-workspace',
    '            config: src',
    '            shard: rest',
    "            mutate: '*.ts,tools/*.ts,!**/*.test.ts'",
    "          - { workspace: tddux-red-workspace, config: src, shard: gate, mutate: 'tools/gate/*.ts' }",
    "          - { workspace: tddux-red-workspace, config: src, shard: all, mutate: '' }",
    "          - { workspace: tddux-red-workspace, config: test-code, shard: all, mutate: '' }",
    "          - { workspace: tddux-refactor-workspace, config: src, shard: all, mutate: 'x.ts' }",
    "          - { workspace: tddux-red-workspace-copy, config: src, shard: copy, mutate: 'y.ts' }",
    '    steps:',
    '      - uses: actions/checkout',
  ].join('\n');

  assert.deepEqual(srcShards(workflow, 'tddux-red-workspace'), [
    { name: 'rest', mutate: ['*.ts', 'tools/*.ts', '!**/*.test.ts'] },
    { name: 'gate', mutate: ['tools/gate/*.ts'] },
    { name: 'all', mutate: null },
  ]);
  assert.deepEqual(srcShards(workflow, 'tddux-refactor-workspace'), [{ name: 'all', mutate: ['x.ts'] }]);
});

test('a source no src shard mutates, or two do, is a finding, and so is a shard without a list', () => {
  const shards: Shard[] = [
    { name: 'rest', mutate: ['*.ts', 'tools/*.ts', '!**/*.test.ts', '!stryker*.ts', '!tools/skip.ts'] },
    { name: 'gate', mutate: ['tools/gate/*.ts', '!**/*.test.ts'] },
    { name: 'twice', mutate: ['tools/twice.ts'] },
  ];
  const files = [
    file('a.ts'),
    file('a.test.ts'),
    file('stryker.config.ts'),
    file('tools/b.ts'),
    file('tools/twice.ts'),
    file('tools/skip.ts'),
    file('tools/gate/c.ts'),
    file('tools/gate/c.test.ts'),
    file('tools/foo/bar.ts'),
  ];

  assert.deepEqual(shardFindings(files, shards), [
    'tools/twice.ts: mutated by 2 src shard(s) in CI, expected exactly 1',
    'tools/skip.ts: mutated by 0 src shard(s) in CI, expected exactly 1',
    'tools/foo/bar.ts: mutated by 0 src shard(s) in CI, expected exactly 1',
  ]);
  assert.deepEqual(shardFindings([file('a.ts')], [{ name: 'all', mutate: null }, { name: 'rest', mutate: ['*.ts'] }]), [
    'shard all: no mutate list, so it runs the whole config',
  ]);
});

test('a source whose folder the stryker.config.ts mutate list does not name is a finding', () => {
  const config = "export default {\n  mutate: ['*.ts', 'tools/*.ts', 'tools/lib/*.ts', 'variants/*.ts', '!**/*.test.ts', '!stryker*.ts'],\n};\n";
  const files = [
    file('a.ts'),
    file('tools/b.ts'),
    file('tools/lib/c.ts'),
    file('variants/d.ts'),
    file('tools/lib/deep/e.ts'),
    file('tools/gate/f.ts'),
    file('treatment/g.ts'),
    file('tools/gate/f.test.ts'),
    file('stryker.config.ts'),
    file('samples/h.ts'),
  ];

  assert.deepEqual(mutateScopeFindings(files, config), [
    'tools/lib/deep/e.ts: its folder is not in the stryker.config.ts mutate list',
    'tools/gate/f.ts: its folder is not in the stryker.config.ts mutate list',
    'treatment/g.ts: its folder is not in the stryker.config.ts mutate list',
  ]);
  assert.deepEqual(mutateScopeFindings([file('tools/gate/f.ts')], "  mutate: ['tools/gate/*.ts'],"), []);
  assert.deepEqual(mutateScopeFindings([file('a.ts')], "  mutate: ['tools/*.ts', '!*.ts'],"), ['a.ts: its folder is not in the stryker.config.ts mutate list']);
  assert.deepEqual(mutateScopeFindings([file('a.ts')], "  checkers: ['*.ts'],"), ['stryker.config.ts: no mutate: line to read the mutation scope from']);
});

test('a source without a test beside it is a finding, wherever the layout places it', () => {
  assert.deepEqual(
    layoutFindings([
      file('a.ts'),
      file('tools/b.ts'),
      file('tools/lib/deep/c.ts'),
      file('variants/d.ts'),
      file('treatment/e.ts'),
      file('f.ts'),
      file('f.test.ts'),
      file('stryker.config.ts'),
      file('variants/out/g.ts'),
      file('samples/h.ts'),
    ], []),
    [
      'a.ts: no a.test.ts beside it',
      'tools/b.ts: no b.test.ts beside it',
      'tools/lib/deep/c.ts: no c.test.ts beside it',
      'variants/d.ts: no d.test.ts beside it',
      'treatment/e.ts: no e.test.ts beside it',
    ],
  );
});

test('a split checker file of 500 lines is a finding, one of 499 is not', () => {
  const files = [
    file('tools/gate/a.ts', lines(500)),
    file('tools/gate/a.test.ts', lines(900)),
    file('tools/gate/b.ts', lines(499)),
    file('tools/gate/b.test.ts'),
    file('tools/entry.ts', lines(600)),
    file('tools/entry.test.ts'),
  ];

  assert.deepEqual(layoutFindings(files, ['tools/gate']), ['tools/gate/a.ts: 500 lines, a split checker file stays under 500']);
  assert.deepEqual(layoutFindings(files, ['tools/entry.ts']), ['tools/entry.ts: 600 lines, a split checker file stays under 500']);
  assert.deepEqual(layoutFindings(files, []), []);
});

test('a planning id in a split checker comment is a finding', () => {
  const text = [
    '// Reads the routing table (OPEN-8e).',
    'const a = 1; // closes WR-02',
    '/* see Phase 25 */',
    ' * from 25-01-PLAN',
    '// quick task 260728-j9m',
    '// decision D-05a',
    'export { a };',
  ].join('\n');
  const files = [file('tools/gate/a.ts', text), file('tools/gate/a.test.ts')];

  assert.deepEqual(layoutFindings(files, ['tools/gate']), [
    'tools/gate/a.ts:1: planning id OPEN-8 in a comment',
    'tools/gate/a.ts:2: planning id WR-02 in a comment',
    'tools/gate/a.ts:3: planning id Phase 2 in a comment',
    'tools/gate/a.ts:4: planning id 25-01-PLAN in a comment',
    'tools/gate/a.ts:5: planning id 260728-j9m in a comment',
    'tools/gate/a.ts:6: planning id D-05a in a comment',
  ]);
});

test('an id in printed text or code is no finding: only comments are scanned', () => {
  const text = ["console.log('[cls-01] WR-02 fixed in Phase 25');", 'const label = "OPEN-8";', '// utf-8 and ES-2024 and SHA-256 are no ids'].join('\n');
  const files = [file('tools/gate/a.ts', text), file('tools/gate/a.test.ts')];

  assert.deepEqual(layoutFindings(files, ['tools/gate']), []);
});

test('a source outside the split list keeps no line bar but gets the planning-id scan; a test file gets neither', () => {
  const files = [
    file('tools/gate/a.ts', '// OPEN-1\n'),
    file('tools/gate/a.test.ts', '// D-12\n'),
    file('tools/other.ts', `${lines(700)}// see D-12\n`),
    file('tools/other.test.ts'),
    file('check-evals.ts', '// EVL-01 lint\n'),
    file('check-evals.test.ts'),
  ];

  assert.deepEqual(layoutFindings(files, ['tools/gate']), [
    'tools/gate/a.ts:1: planning id OPEN-1 in a comment',
    'tools/other.ts:701: planning id D-12 in a comment',
    'check-evals.ts:1: planning id EVL-01 in a comment',
  ]);
});

test('a listed split checker folder or entry file that is missing is a finding', () => {
  assert.deepEqual(layoutFindings([file('tools/a.ts'), file('tools/a.test.ts')], ['tools/routing-gate', 'tools/gone.ts']), [
    'tools/routing-gate: listed split checker is missing',
    'tools/gone.ts: listed split checker is missing',
  ]);
});

test('the split list holds workspace-relative paths', () => {
  assert.ok(splitCheckers.every((path: string) => !path.startsWith('/') && !path.includes('\\')));
});
