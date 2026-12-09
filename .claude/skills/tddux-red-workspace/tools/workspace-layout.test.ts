import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

// The split routing checkers, as workspace-relative paths: an entry file, or a folder that stands for every non-test
// .ts file directly in it. Each file stays under 500 lines and keeps planning ids out of its comments.
export const splitCheckers = [
  'tools/check-red-references.ts',
  'tools/red-references',
  'tools/lib/routing',
  'tools/check-rgr-routing.ts',
  'tools/routing-gate',
  'grade-routing.ts',
  'tools/grading',
] as const;

interface SourceFile {
  readonly path: string;
  readonly text: string;
}

const lineLimit = 500;
const planningId = /OPEN-\d|\b[A-Z]{1,6}-\d{2}[a-z]?\b|\bPhase \d|\b\d{2}-\d{2}-PLAN\b|\b2\d{5}-[a-z0-9]{3}\b/;

function isTest(path: string): boolean {
  return path.endsWith('.test.ts');
}

// A workspace source: a .ts file at the workspace root, anywhere under tools/, or directly in variants/ or treatment/,
// that is neither a test nor a Stryker config.
function isSource(path: string): boolean {
  const name = path.slice(path.lastIndexOf('/') + 1);
  const placed = !path.includes('/') || path.startsWith('tools/') || /^(variants|treatment)\/[^/]+$/.test(path);

  return placed && path.endsWith('.ts') && !isTest(path) && !name.startsWith('stryker');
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
  const ids = members.flatMap(({ path, text }) =>
    text.split(/\r?\n/).flatMap((line, index) => {
      const found = planningId.exec(commentOf(line) ?? '');

      return found === null ? [] : [`${path}:${index + 1}: planning id ${found[0]} in a comment`];
    }),
  );

  return [...untested, ...missing, ...long, ...ids];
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

function file(path: string, text = 'export {};\n'): SourceFile {
  return { path, text };
}

const lines = (count: number): string => 'export const a = 1;\n'.repeat(count);

test('the red workspace has a test beside every source and no split-checker finding', () => {
  const root = join(import.meta.dirname, '..');
  const files = [
    ...walk(root, '', false),
    ...walk(root, 'tools', true),
    ...['variants', 'treatment'].flatMap((dir) => walk(root, dir, false)),
  ];

  assert.ok(files.some(({ path }) => path === 'tools/workspace-layout.test.ts'), 'the walk did not reach tools/');
  assert.deepEqual(layoutFindings(files), []);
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

test('a split checker outside the list is not scanned', () => {
  const files = [file('tools/gate/a.ts', '// OPEN-1\n'), file('tools/gate/a.test.ts'), file('tools/other.ts', lines(700)), file('tools/other.test.ts')];

  assert.deepEqual(layoutFindings(files, ['tools/gate']), ['tools/gate/a.ts:1: planning id OPEN-1 in a comment']);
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
