import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, matchesGlob } from 'node:path';
import { test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

interface Row {
  readonly config: string;
  readonly shard: string;
  readonly mutate: readonly string[];
  readonly seen: readonly string[];
}

// Stryker's reading of a `mutate` list: a file is in when a positive pattern matches it and no `!` pattern does.
function selects(patterns: readonly string[], file: string): boolean {
  const excluded = patterns.some((pattern) => pattern.startsWith('!') && matchesGlob(file, pattern.slice(1)));

  return !excluded && patterns.some((pattern) => !pattern.startsWith('!') && matchesGlob(file, pattern));
}

// Read as text: importing a Stryker config installs its mutators for the whole process.
function configPatterns(strykerConfig: string): string[] {
  const line = strykerConfig.split('\n').find((text) => /^\s*mutate:/.test(text)) ?? '';

  return [...line.matchAll(/'([^']*)'/g)].map((match) => match[1] ?? '');
}

// A bare or single-quoted flow value, or a double-quoted value whose escaped line breaks YAML drops with the next
// line's indent.
function field(item: string, key: string): string {
  const match = new RegExp(`\\b${key}: (?:'([^']*)'|"([^"]*)"|([^\\s,}]+))`).exec(item);

  return match?.[1] ?? match?.[2]?.replaceAll(/\\\n\s*/g, '') ?? match?.[3] ?? '';
}

function matrixRows(workflow: string): Row[] {
  return workflow
    .split(/^\s*- /m)
    .filter((item) => /\bconfig: /.test(item))
    .map((item) => ({
      config: field(item, 'config'),
      shard: field(item, 'shard'),
      mutate: field(item, 'mutate').split(','),
      seen: field(item, 'seen')
        .split(/\s+/)
        .filter((entry) => entry !== '')
        .map((entry) => /^:\(exclude\)tools\/evals\/(.+)$/.exec(entry)?.[1] ?? entry),
    }));
}

// Each file a Stryker config mutates must be in exactly one of its rows, and no row may mutate a file it leaves out.
function placementFindings(configText: string, configFile: string, kind: string, rows: readonly Row[], files: readonly string[]): string[] {
  const mutated = files.filter((file) => selects(configPatterns(configText), file));
  const placement = mutated.flatMap((file) => {
    const shards = rows.filter(({ mutate }) => selects(mutate, file)).map(({ shard }) => shard);

    if (shards.length === 0) {
      return [`${file}: in no ${kind} row`];
    }

    return shards.length > 1 ? [`${file}: in ${kind} rows ${shards.join(', ')}`] : [];
  });
  const outside = rows.flatMap(({ shard, mutate }) =>
    files.filter((file) => selects(mutate, file) && !mutated.includes(file)).map((file) => `row ${shard}: mutates ${file}, which ${configFile} does not`),
  );

  return [...placement, ...outside];
}

function rowFindings(strykerConfig: string, testCodeConfig: string, workflow: string, files: readonly string[]): string[] {
  const rows = matrixRows(workflow);
  const srcRows = rows.filter(({ config }) => config === 'src');
  const testRows = rows.filter(({ config }) => config === 'test-code');
  const lists = srcRows.flatMap(({ shard, mutate, seen }) => {
    const selected = files.filter((file) => selects(mutate, file));

    return [
      ...selected.filter((file) => !seen.includes(file)).map((file) => `row ${shard}: seen lacks ${file}`),
      ...seen.filter((file) => !selected.includes(file)).map((file) => `row ${shard}: seen names ${file}, which the row does not mutate`),
    ];
  });
  const testCode = testRows
    .filter(({ seen }) => seen.length > 0)
    .map(({ shard, seen }) => `row ${shard}: a test-code row sees nothing, but seen names ${seen.join(' ')}`);

  return [
    ...placementFindings(strykerConfig, 'stryker.config.ts', 'src', srcRows, files),
    ...placementFindings(testCodeConfig, 'stryker.test-code.config.ts', 'test-code', testRows, files),
    ...lists,
    ...testCode,
  ];
}

const repo = join(import.meta.dirname, '..', '..');

function read(...parts: readonly string[]): string {
  return readFileSync(join(repo, ...parts), 'utf8').replaceAll('\r\n', '\n');
}

const realConfig = read('tools', 'evals', 'stryker.config.ts');
const realTestCodeConfig = read('tools', 'evals', 'stryker.test-code.config.ts');
const realWorkflow = read('.github', 'workflows', 'evals-mutation.yml');
const realFiles = readdirSync(join(repo, 'tools', 'evals'), { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.ts'))
  .map((entry) => entry.name);

test('the Evals mutation workflow has ten rows, src a-i and test-code t', () => {
  assert.deepEqual(
    matrixRows(realWorkflow).map(({ config, shard }) => `${config} ${shard}`),
    ['src a', 'src b', 'src c', 'src d', 'src e', 'src f', 'src g', 'src h', 'src i', 'test-code t'],
  );
});

test('each row mutates exactly its share of the files its Stryker config mutates, and each src row sees that share', () => {
  assert.ok(realFiles.includes('run-set.ts'), realFiles.join(', '));
  assert.deepEqual(rowFindings(realConfig, realTestCodeConfig, realWorkflow, realFiles), []);
});

const goodConfig = "  mutate: ['*.ts', '!*.test.ts', '!stubs.ts', '!stryker*.ts'],\n  incrementalFile: 'src.json',\n";
const goodTestCodeConfig = "  mutate: ['*.test.ts'],\n  incrementalFile: 'test-code.json',\n";

const goodWorkflow = [
  '    matrix:',
  '      include:',
  "        - { config: src, shard: a, mutate: a.ts, seen: ':(exclude)tools/evals/a.ts' }",
  "        - { config: src, shard: b, mutate: 'b.ts,c.ts', seen: ':(exclude)tools/evals/b.ts :(exclude)tools/evals/c.ts' }",
  '        - config: src',
  '          shard: i',
  '          mutate: "*.ts,!*.test.ts,!stubs.ts,!stryker*.ts,!a.ts,\\',
  '            !b.ts,!c.ts"',
  '          seen: ":(exclude)tools/evals/d.ts \\',
  '            :(exclude)tools/evals/e.ts"',
  "        - { config: test-code, shard: t, mutate: '*.test.ts', seen: '' }",
  '  env:',
  '    RUN: x',
  '  steps:',
  '    - uses: actions/checkout',
  '',
].join('\n');

const goodFiles = ['a.ts', 'a.test.ts', 'b.ts', 'c.ts', 'd.ts', 'e.ts', 'stubs.ts', 'stryker.config.ts'];

test('the rows are read from flow maps and from a block row whose quoted values continue over a line', () => {
  assert.deepEqual(configPatterns(goodConfig), ['*.ts', '!*.test.ts', '!stubs.ts', '!stryker*.ts']);
  assert.deepEqual(matrixRows(goodWorkflow), [
    { config: 'src', shard: 'a', mutate: ['a.ts'], seen: ['a.ts'] },
    { config: 'src', shard: 'b', mutate: ['b.ts', 'c.ts'], seen: ['b.ts', 'c.ts'] },
    {
      config: 'src',
      shard: 'i',
      mutate: ['*.ts', '!*.test.ts', '!stubs.ts', '!stryker*.ts', '!a.ts', '!b.ts', '!c.ts'],
      seen: ['d.ts', 'e.ts'],
    },
    { config: 'test-code', shard: 't', mutate: ['*.test.ts'], seen: [] },
  ]);
});

test('rows whose mutate and seen lists partition the mutated files have no findings', () => {
  assert.deepEqual(rowFindings(goodConfig, goodTestCodeConfig, goodWorkflow, goodFiles), []);
});

muirTestEach([
  { change: 'a file in no src row', from: "a.ts, seen: ':(exclude)tools/evals/a.ts'", to: "z.ts, seen: ':(exclude)tools/evals/z.ts'", finding: /^a\.ts: in no src row$/m },
  { change: 'a file in two src rows', from: '!a.ts,', to: '', finding: /^a\.ts: in src rows a, i$/m },
  { change: 'a row mutating a file the config leaves out', from: 'mutate: a.ts,', to: "mutate: 'a.ts,stubs.ts',", finding: /^row a: mutates stubs\.ts, which stryker\.config\.ts does not$/m },
  { change: 'a seen list without a mutated file', from: ' :(exclude)tools/evals/c.ts', to: '', finding: /^row b: seen lacks c\.ts$/m },
  { change: 'a seen list naming a file the row does not mutate', from: "seen: ':(exclude)tools/evals/a.ts'", to: "seen: ':(exclude)tools/evals/a.ts :(exclude)tools/evals/d.ts'", finding: /^row a: seen names d\.ts, which the row does not mutate$/m },
  { change: 'a seen entry that is not an exclude pathspec', from: "seen: ':(exclude)tools/evals/a.ts'", to: "seen: 'tools/evals/a.ts'", finding: /^row a: seen names tools\/evals\/a\.ts, which the row does not mutate$/m },
  { change: 'a test-code row with a seen list', from: "seen: '' }", to: "seen: ':(exclude)tools/evals/a.test.ts' }", finding: /^row t: a test-code row sees nothing, but seen names a\.test\.ts$/m },
  { change: 'a block value broken over a line without a backslash', from: ',\\\n            !b.ts', to: ',\n            !b.ts', finding: /^b\.ts: in src rows b, i$/m },
  { change: 'a test-code row mutating part of the test files', from: "mutate: '*.test.ts'", to: "mutate: 'b*.test.ts'", finding: /^a\.test\.ts: in no test-code row$/m },
  {
    change: 'two test-code rows mutating the same test file',
    from: "        - { config: test-code, shard: t, mutate: '*.test.ts', seen: '' }",
    to: "        - { config: test-code, shard: t, mutate: '*.test.ts', seen: '' }\n        - { config: test-code, shard: u, mutate: a.test.ts, seen: '' }",
    finding: /^a\.test\.ts: in test-code rows t, u$/m,
  },
  { change: 'a test-code row mutating a file its config leaves out', from: "mutate: '*.test.ts'", to: "mutate: '*.test.ts,stubs.ts'", finding: /^row t: mutates stubs\.ts, which stryker\.test-code\.config\.ts does not$/m },
])('a workflow with $change is flagged', ({ from, to, finding }) => {
  const broken = goodWorkflow.replace(from, to);

  assert.notEqual(broken, goodWorkflow);
  assert.match(rowFindings(goodConfig, goodTestCodeConfig, broken, goodFiles).join('\n'), finding);
});

muirTestEach([
  { change: 'a config that mutates stubs.ts', from: " '!stubs.ts',", to: '', finding: /^stubs\.ts: in no src row$/m },
  { change: 'a config without a mutate line', from: '  mutate:', to: '  mutated:', finding: /^row a: mutates a\.ts, which stryker\.config\.ts does not$/m },
])('$change is flagged', ({ from, to, finding }) => {
  const broken = goodConfig.replace(from, to);

  assert.notEqual(broken, goodConfig);
  assert.match(rowFindings(broken, goodTestCodeConfig, goodWorkflow, goodFiles).join('\n'), finding);
});

test('a test-code config that mutates stubs.ts is flagged', () => {
  assert.deepEqual(rowFindings(goodConfig, "  mutate: ['*.test.ts', 'stubs.ts'],\n", goodWorkflow, goodFiles), ['stubs.ts: in no test-code row']);
});

test('a new root file lands in the catch-all row and must join its seen list', () => {
  assert.deepEqual(rowFindings(goodConfig, goodTestCodeConfig, goodWorkflow, [...goodFiles, 'f.ts']), ['row i: seen lacks f.ts']);
});
