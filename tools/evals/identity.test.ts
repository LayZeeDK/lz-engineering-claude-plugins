import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

const repo = join(import.meta.dirname, '..', '..');
const workflowDir = join(repo, '.github', 'workflows');

function read(...parts: readonly string[]): string {
  return readFileSync(join(repo, ...parts), 'utf8').replaceAll('\r\n', '\n');
}

// Line-based on purpose: these workflows keep `permissions` and `uses` on fixed shapes.
function workflowFindings(text: string): string[] {
  const findings: string[] = [];

  if (!/^permissions:\n {2}contents: read\n(?! )/m.test(text)) {
    findings.push('top-level permissions are not exactly contents: read');
  }

  for (const line of text.split('\n')) {
    const uses = /^\s*(?:- )?uses: (\S+)/.exec(line);

    if (uses && !/@[0-9a-f]{40}$/.test(uses[1] ?? '')) {
      findings.push(`action not pinned to a commit: ${uses[1]}`);
    }
  }

  const checkouts = text.match(/uses: actions\/checkout@/g)?.length ?? 0;
  const noCredentials = text.match(/persist-credentials: false/g)?.length ?? 0;

  if (checkouts > noCredentials) {
    findings.push('a checkout keeps its credentials');
  }

  return findings;
}

function namesWorkflowFindings(text: string): string[] {
  const findings: string[] = [];

  if (/^\s+paths(-ignore)?:/m.test(text)) {
    findings.push('has a paths filter');
  }

  if (!/^on:\n {2}push:\n {2}pull_request:\n/m.test(text)) {
    findings.push('does not run on every push and pull request');
  }

  if (!/run: node tools\/evals\/check-names\.ts$/m.test(text)) {
    findings.push('does not run the name guard');
  }

  return findings;
}

const workflows = readdirSync(workflowDir).filter((name) => name.endsWith('.yml'));

test('the repo has workflows to check', () => {
  assert.ok(workflows.length >= 4, workflows.join(', '));
});

muirTestEach(workflows.map((name) => ({ name })))('workflow $name has a read-only token, pinned actions and no kept credentials', ({ name }) => {
  assert.deepEqual(workflowFindings(read('.github', 'workflows', name)), []);
});

const goodWorkflow = [
  'on:',
  '  push:',
  '  pull_request:',
  '',
  'permissions:',
  '  contents: read',
  '',
  'jobs:',
  '  check:',
  '    steps:',
  `      - uses: actions/checkout@${'a'.repeat(40)} # v7`,
  '        with:',
  '          persist-credentials: false',
  '      - run: node tools/evals/check-names.ts',
  '',
].join('\n');

test('a well-formed workflow has no findings', () => {
  assert.deepEqual(workflowFindings(goodWorkflow), []);
  assert.deepEqual(namesWorkflowFindings(goodWorkflow), []);
});

muirTestEach([
  { change: 'a write token', from: '  contents: read', to: '  contents: write', finding: /permissions/ },
  { change: 'an extra permission', from: '  contents: read\n', to: '  contents: read\n  issues: write\n', finding: /permissions/ },
  { change: 'a tag pin', from: `@${'a'.repeat(40)}`, to: '@v7', finding: /not pinned/ },
  { change: 'kept credentials', from: '          persist-credentials: false\n', to: '', finding: /credentials/ },
])('a workflow with $change is flagged', ({ from, to, finding }) => {
  const broken = goodWorkflow.replace(from, to);

  assert.notEqual(broken, goodWorkflow);
  assert.match(workflowFindings(broken).join('\n'), finding);
});

test('the name guard workflow runs the guard on every push and pull request with no paths filter', () => {
  assert.deepEqual(namesWorkflowFindings(read('.github', 'workflows', 'names-check.yml')), []);
});

muirTestEach([
  { change: 'a paths filter', from: '  push:\n', to: "  push:\n    paths: ['tools/**']\n", finding: /paths filter/ },
  { change: 'no pull_request trigger', from: '  pull_request:\n', to: '', finding: /every push/ },
  { change: 'no guard step', from: 'check-names.ts', to: 'check-skills.ts', finding: /name guard/ },
])('a name guard workflow with $change is flagged', ({ from, to, finding }) => {
  const broken = goodWorkflow.replace(from, to);

  assert.notEqual(broken, goodWorkflow);
  assert.match(namesWorkflowFindings(broken).join('\n'), finding);
});

interface PluginEntry {
  readonly name?: unknown;
  readonly displayName?: unknown;
  readonly source?: unknown;
}

interface Marketplace {
  readonly name?: unknown;
  readonly description?: unknown;
  readonly plugins?: readonly PluginEntry[];
  readonly renames?: Readonly<Record<string, unknown>>;
}

test('the marketplace carries the TDDux identity and migrates the old plugin name', () => {
  const marketplace: Marketplace = JSON.parse(read('.claude-plugin', 'marketplace.json'));
  const renames = Object.entries(marketplace.renames ?? {});

  assert.equal(marketplace.name, 'tddux');
  assert.match(String(marketplace.description), /If it quacks like a bug\.\.\./);
  assert.deepEqual(
    marketplace.plugins?.map(({ name, displayName, source }) => ({ name, displayName, source })),
    [{ name: 'tddux', displayName: 'TDDux', source: './plugins/tddux' }],
  );
  assert.equal(renames.length, 1);
  assert.deepEqual(
    renames.map(([, to]) => to),
    ['tddux'],
  );

  const plugin: { readonly name?: unknown } = JSON.parse(read('plugins', 'tddux', '.claude-plugin', 'plugin.json'));

  assert.equal(plugin.name, 'tddux');
});

test('the README names TDDux, its install commands, its skills and the migration section', () => {
  const readme = read('README.md');

  assert.match(readme, /^# TDDux$/m);
  assert.match(readme, /If it quacks like a bug\.\.\./);
  assert.match(readme, /\/plugin marketplace add tddux\/tddux/);
  assert.match(readme, /\/plugin install tddux@tddux/);
  assert.match(readme, /^## Moving an existing install$/m);

  for (const skill of ['tddux-red', 'tddux-tpp', 'tddux-refactor', 'tddux-coach']) {
    assert.match(readme, new RegExp(`/tddux:${skill}\\b`));
  }
});
