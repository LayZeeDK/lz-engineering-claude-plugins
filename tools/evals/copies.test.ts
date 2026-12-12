import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { isDeepStrictEqual } from 'node:util';

import { muirTestEach } from '@muirjs/madrox-node-test';
import { z } from 'zod';

import { parseJson } from './guards.ts';
import { packageJsonSchema } from './templates.ts';

const repo = join(import.meta.dirname, '..', '..');
const red = '.claude/skills/tddux-red-workspace';
const refactor = '.claude/skills/tddux-refactor-workspace';

function read(path: string): string {
  return readFileSync(join(repo, path), 'utf8').replaceAll('\r\n', '\n');
}

function whole(text: string): string {
  return text;
}

function withoutLines(text: string, drop: RegExp): string {
  return text
    .split('\n')
    .filter((line) => !drop.test(line))
    .join('\n');
}

function region(text: string, start: string, end: string): string {
  const begin = text.indexOf(start);
  const finish = text.indexOf(end, begin);

  if (begin === -1 || finish === -1) {
    throw new Error(`the region from "${start}" to "${end}" is missing a marker`);
  }

  return text.slice(begin, finish);
}

function from(text: string, start: string): string {
  const begin = text.indexOf(start);

  if (begin === -1) {
    throw new Error(`the tail from "${start}" is missing its marker`);
  }

  return text.slice(begin);
}

const sweepBegin = '// shared e2e sweep: begin';
const sweepEnd = '// shared e2e sweep: end';
const checksBegin = '// shared eval checks: begin';
const checksEnd = '// shared eval checks: end';
const samplesTail = 'console.log(`extract-samples:';
const testsBegin = '// shared tests: begin';
const testsEnd = '// shared tests: end';
const layoutBegin = '// shared layout rules: begin';
const layoutEnd = '// shared layout rules: end';

interface CopyGroup {
  readonly name: string;
  readonly paths: readonly [string, ...string[]];
  readonly shared: (text: string) => string;
  // Text inside each part of the shared code, so a fixture can edit every part of a real copy.
  readonly probes: readonly [string, ...string[]];
}

const groups: readonly CopyGroup[] = [
  {
    name: 'scaffold-phrases.ts',
    paths: [`${red}/tools/lib/scaffold-phrases.ts`, `${refactor}/tools/lib/scaffold-phrases.ts`],
    shared: whole,
    probes: ['export const scaffoldPatterns'],
  },
  {
    name: 'scaffold-phrases.test.ts',
    paths: [`${red}/tools/lib/scaffold-phrases.test.ts`, `${refactor}/tools/lib/scaffold-phrases.test.ts`],
    shared: whole,
    probes: ['scaffoldPatterns'],
  },
  {
    name: 'report.ts',
    paths: [`${red}/tools/lib/report.ts`, `${refactor}/tools/lib/report.ts`],
    shared: whole,
    probes: ['export function formatLine'],
  },
  {
    name: 'report.test.ts',
    paths: [`${red}/tools/lib/report.test.ts`, `${refactor}/tools/lib/report.test.ts`],
    shared: whole,
    probes: ['formatLine'],
  },
  {
    name: 'tsconfig.json',
    paths: [`${red}/tsconfig.json`, `${refactor}/tsconfig.json`],
    shared: whole,
    probes: ['"strict": true'],
  },
  {
    name: 'tsconfig.tools.json',
    paths: [`${red}/tsconfig.tools.json`, `${refactor}/tsconfig.tools.json`],
    shared: whole,
    probes: ['"strict": true'],
  },
  // tools/evals compiles only its own root *.ts; the workspaces also compile tools/**/*.ts.
  {
    name: 'tsconfig near-copy',
    paths: [`${red}/tsconfig.tools.json`, `${refactor}/tsconfig.tools.json`, 'tools/evals/tsconfig.json'],
    shared: (text) => withoutLines(text, /"include":/),
    probes: ['"strict": true'],
  },
  // The red copy carries one more comment line on what a null return means to the routing gate.
  {
    name: 'section-body.ts',
    paths: [`${red}/tools/lib/section-body.ts`, `${refactor}/tools/lib/section-body.ts`],
    shared: (text) => withoutLines(text, /^\s*\/\//),
    probes: ['export const sectionBody'],
  },
  {
    name: 'section-body.test.ts',
    paths: [`${red}/tools/lib/section-body.test.ts`, `${refactor}/tools/lib/section-body.test.ts`],
    shared: whole,
    probes: ['sectionBody'],
  },
  // Each workspace's runCopy, walked folder, labels and own legs sit outside the markers.
  {
    name: 'extract-samples.test.ts',
    paths: [`${red}/extract-samples.test.ts`, `${refactor}/extract-samples.test.ts`],
    shared: (text) => region(text, testsBegin, testsEnd),
    probes: ['const unterminatedLine'],
  },
  // Each workspace's own eval-file checks and skip-file names sit outside the markers.
  {
    name: 'check-evals.ts',
    paths: [`${red}/check-evals.ts`, `${refactor}/check-evals.ts`],
    shared: (text) => [region(text, checksBegin, checksEnd), region(text, sweepBegin, sweepEnd)].join('\n'),
    probes: ['process.exit(1);', 'function scanEmails(label: string, raw: string)'],
  },
  // Each workspace's own checks, real-tree leg and OK line sit outside the markers.
  {
    name: 'check-evals.test.ts',
    paths: [`${red}/check-evals.test.ts`, `${refactor}/check-evals.test.ts`],
    shared: (text) => region(text, testsBegin, testsEnd),
    probes: ['function runFixture('],
  },
  // Each workspace's split list, source placement and real-tree legs sit outside the markers.
  {
    name: 'workspace-layout.test.ts',
    paths: [`${red}/tools/workspace-layout.test.ts`, `${refactor}/tools/workspace-layout.test.ts`],
    shared: (text) => region(text, layoutBegin, layoutEnd),
    probes: ['export function shardFindings'],
  },
  // Each tree mutates its own files, and tools/evals also keeps an incremental file.
  {
    name: 'stryker.config.ts',
    paths: [`${red}/stryker.config.ts`, `${refactor}/stryker.config.ts`, 'tools/evals/stryker.config.ts'],
    shared: (text) => withoutLines(text, /^\s*\/\/|mutate:|incrementalFile:/),
    probes: ['...base,'],
  },
  // As stryker.config.ts, and the workspaces import testFiles while tools/evals imports only base.
  {
    name: 'stryker.test-code.config.ts',
    paths: [`${red}/stryker.test-code.config.ts`, `${refactor}/stryker.test-code.config.ts`, 'tools/evals/stryker.test-code.config.ts'],
    shared: (text) => withoutLines(text, /^\s*\/\/|mutate:|incrementalFile:|^import \{ base/),
    probes: ['...base,'],
  },
];

muirTestEach(groups)('the copies of $name agree on their shared part', ({ paths: [first, ...others], shared }) => {
  const expected = shared(read(first));

  others.forEach((path) => {
    assert.equal(shared(read(path)), expected, `${path} drifted from ${first}`);
  });
});

const probeRows = groups.flatMap(({ name, paths: [first], shared, probes }) => probes.map((probe) => ({ name, first, shared, probe })));

muirTestEach(probeRows)('a one-copy edit to $name at $probe is flagged', ({ first, shared, probe }) => {
  const original = read(first);
  const edited = original.replace(probe, `${probe}#`);

  assert.notEqual(edited, original);
  assert.notEqual(shared(edited), shared(original));
});

muirTestEach([
  { missing: 'begin', text: `const a = 1;\n${sweepEnd}\n` },
  { missing: 'end', text: `${sweepBegin}\nconst a = 1;\n` },
])('a region without its $missing marker throws', ({ text }) => {
  assert.throws(() => region(text, sweepBegin, sweepEnd), /shared e2e sweep: begin" to "\/\/ shared e2e sweep: end" is missing a marker/);
});

test('a tail without its start marker throws', () => {
  assert.throws(() => from('const a = 1;\n', samplesTail), /the tail from "console.log\(`extract-samples:" is missing its marker/);
});

test('a tail runs from its start marker to the end of the text', () => {
  assert.equal(from(`a\n${samplesTail} b\nc\n`, samplesTail), `${samplesTail} b\nc\n`);
});

interface Manifest {
  readonly tree: string;
  readonly json: unknown;
}

// The package.json fields the findings compare; a field of the wrong shape reads as absent.
const comparedFieldsSchema = z.object({
  engines: z.object({ node: z.unknown().optional() }).catch({}),
  devDependencies: z.record(z.string(), z.unknown()).catch({}),
  overrides: z.record(z.string(), z.unknown()).catch({}),
});

// Every tree runs on the same Node.js range and forces the same overrides, and a devDependency in more than one tree
// has one version.
function packageFindings(manifests: readonly Manifest[]): string[] {
  const parsed = manifests.map(({ tree, json }) => ({ tree, ...comparedFieldsSchema.parse(json) }));
  const engines = parsed.map(({ tree, engines: { node } }) => ({ tree, node }));
  const deps = parsed.flatMap(({ devDependencies }) => Object.entries(devDependencies).map(([name, version]) => ({ name, version })));
  const names = [...new Set(deps.map(({ name }) => name))];

  return [
    ...engines
      .filter(({ tree, node }) => !engines.some((other) => other.tree !== tree && other.node === node))
      .map(({ tree, node }) => `${tree} engines.node ${String(node)} matches no other tree`),
    ...parsed
      .filter(({ tree, overrides }) => !parsed.some((other) => other.tree !== tree && isDeepStrictEqual(other.overrides, overrides)))
      .map(({ tree, overrides }) => `${tree} overrides ${JSON.stringify(overrides)} match no other tree`),
    ...names
      .map((name) => ({ name, versions: [...new Set(deps.filter((dep) => dep.name === name).map(({ version }) => String(version)))] }))
      .filter(({ versions }) => versions.length > 1)
      .map(({ name, versions }) => `devDependency ${name} has versions ${versions.join(', ')}`),
  ];
}

test('the three package.json files share engines.node, their overrides and the versions of their shared devDependencies', () => {
  const manifests = [red, refactor, 'tools/evals'].map((tree): Manifest => ({ tree, json: parseJson(read(`${tree}/package.json`), packageJsonSchema, `${tree}/package.json`) }));

  assert.deepEqual(packageFindings(manifests), []);
});

const sharedOverrides = { x: '1.0.0', y: '1.0.0' };

interface FixtureEdit {
  readonly cNode?: string;
  readonly pairB?: string;
  readonly onlyA?: string;
  // null leaves c's manifest without an overrides key.
  readonly cOverrides?: Readonly<Record<string, string>> | null;
}

function fixtureManifests({ cNode = '1', pairB = '1.0.0', onlyA = '1.0.0', cOverrides = sharedOverrides }: FixtureEdit = {}): Manifest[] {
  return [
    { tree: 'a', json: { engines: { node: '1' }, devDependencies: { shared: '1.0.0', pair: '1.0.0', only: onlyA }, overrides: sharedOverrides } },
    { tree: 'b', json: { engines: { node: '1' }, devDependencies: { shared: '1.0.0', pair: pairB }, overrides: sharedOverrides } },
    { tree: 'c', json: { engines: { node: cNode }, devDependencies: { shared: '1.0.0' }, ...(cOverrides === null ? {} : { overrides: cOverrides }) } },
  ];
}

muirTestEach<{ readonly change: string; readonly edit: FixtureEdit; readonly findings: readonly string[] }>([
  { change: 'no change', edit: {}, findings: [] },
  { change: 'a changed engines.node in one tree', edit: { cNode: '2' }, findings: ['c engines.node 2 matches no other tree'] },
  { change: 'a bump shared by two trees', edit: { pairB: '2.0.0' }, findings: ['devDependency pair has versions 1.0.0, 2.0.0'] },
  { change: 'a bump in one tree only', edit: { onlyA: '2.0.0' }, findings: [] },
  { change: 'an override bumped in one tree', edit: { cOverrides: { x: '2.0.0', y: '1.0.0' } }, findings: ['c overrides {"x":"2.0.0","y":"1.0.0"} match no other tree'] },
  { change: 'the overrides block missing in one tree', edit: { cOverrides: null }, findings: ['c overrides {} match no other tree'] },
  { change: 'the same overrides in another key order', edit: { cOverrides: { y: '1.0.0', x: '1.0.0' } }, findings: [] },
])('package.json manifests with $change give the expected findings', ({ edit, findings }) => {
  assert.deepEqual(packageFindings(fixtureManifests(edit)), findings);
});
