import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { z } from 'zod';

import { parseJson } from './guards.ts';

const marketplaceSchema = z.object({
  name: z.string(),
  description: z.string(),
  plugins: z.array(z.object({ name: z.string(), displayName: z.string(), source: z.string() })),
  renames: z.record(z.string(), z.string()),
});
const pluginManifestSchema = z.object({ name: z.string() });

const repo = join(import.meta.dirname, '..', '..');
const workflowDir = join(repo, '.github', 'workflows');
// The skill folders are the one list of skills; every other place that lists them is checked against it.
const skills = readdirSync(join(repo, 'plugins', 'tddux', 'skills'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .toSorted();

function read(...parts: readonly string[]): string {
  return readFileSync(join(repo, ...parts), 'utf8').replaceAll('\r\n', '\n');
}

// Line-based on purpose: these workflows keep `permissions` and `uses` on fixed shapes.
function workflowFindings(text: string): string[] {
  const findings: string[] = [];

  if (!/^permissions:\n {2}contents: read\n(?! )/m.test(text)) {
    findings.push('top-level permissions are not exactly contents: read');
  }

  text.split('\n').forEach((line) => {
    const uses = /^\s*(?:- )?uses: (\S+)/.exec(line);

    if (uses && !/@[0-9a-f]{40}$/.test(uses[1] ?? '')) {
      findings.push(`action not pinned to a commit: ${uses[1]}`);
    }

    // npm or pnpm with any flags before the verb; each of these verbs runs install scripts unless the flag is on.
    if (/\bp?npm\b.*\s(?:add|ci|cit|i|install|install-ci-test|install-test|it|rebuild)(?=\s|$)/.test(line) && !/--ignore-scripts(?!=false)\b/.test(line)) {
      findings.push(`an npm install runs install scripts: ${line.trim()}`);
    }
  });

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

muirTestEach(workflows.map((name) => ({ name })))('workflow $name has a read-only token, pinned actions, no kept credentials and no install scripts',({ name }) => {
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
  '      - run: npm ci --ignore-scripts --prefix tools/evals',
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

muirTestEach([
  'npm ci --prefix tools/evals',
  'npm ci --ignore-scripts=false --prefix tools/evals',
  'npm --prefix tools/evals ci',
  'npm cit --prefix tools/evals',
  'npm install --prefix tools/evals',
  'npm i zod',
  'npm install-ci-test',
  'npm add zod',
  'npm rebuild',
  'pnpm install',
])('a workflow that runs %s is flagged with the install line', (command) => {
  const broken = goodWorkflow.replace('npm ci --ignore-scripts --prefix tools/evals', command);

  assert.notEqual(broken, goodWorkflow);
  assert.deepEqual(workflowFindings(broken), [`an npm install runs install scripts: - run: ${command}`]);
});

test('an npm command that installs nothing is not flagged', () => {
  assert.deepEqual(workflowFindings(goodWorkflow.replace('npm ci --ignore-scripts --prefix tools/evals', 'npm --prefix tools/evals run check')), []);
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

test('the marketplace carries the TDDux identity and migrates the old plugin name', () => {
  const marketplace = parseJson(read('.claude-plugin', 'marketplace.json'), marketplaceSchema, 'marketplace.json');

  assert.equal(marketplace.name, 'tddux');
  assert.match(marketplace.description, /If it quacks like a bug\.\.\./);
  assert.deepEqual(
    marketplace.plugins.map(({ name, displayName, source }) => ({ name, displayName, source })),
    [{ name: 'tddux', displayName: 'TDDux', source: './plugins/tddux' }],
  );
  assert.deepEqual(Object.values(marketplace.renames), ['tddux']);
  assert.equal(parseJson(read('plugins', 'tddux', '.claude-plugin', 'plugin.json'), pluginManifestSchema, 'plugin.json').name, 'tddux');
});

test('the README names TDDux, its install commands, its skills and the migration section', () => {
  const readme = read('README.md');

  assert.match(readme, /^# TDDux$/m);
  assert.match(readme, /If it quacks like a bug\.\.\./);
  assert.match(readme, /\/plugin marketplace add tddux\/tddux/);
  assert.match(readme, /\/plugin install tddux@tddux/);
  assert.match(readme, /^## Moving an existing install$/m);

  skills.forEach((skill) => {
    assert.match(readme, new RegExp(`/tddux:${skill}\\b`));
  });
});

function installLines(text: string): string[] {
  return text.split('\n').filter((line) => line.startsWith('/plugin '));
}

// The text from a level-2 heading to the next one; the root README's migration section has /plugin lines of its own.
function section(text: string, heading: string): string {
  const start = text.indexOf(`\n${heading}\n`);

  if (start === -1) {
    throw new Error(`no "${heading}" section`);
  }

  const end = text.indexOf('\n## ', start + 1);

  return end === -1 ? text.slice(start) : text.slice(start, end);
}

test('a section runs from its heading to the next level-2 heading, or to the end', () => {
  const text = '# T\n\n## A\n/plugin a\n\n## B\n/plugin b\n';

  assert.equal(section(text, '## A'), '\n## A\n/plugin a\n');
  assert.equal(section(text, '## B'), '\n## B\n/plugin b\n');
  assert.throws(() => section(text, '## C'), /no "## C" section/);
});

test('the plugin README carries the install lines exactly as the root README states them', () => {
  const rootLines = installLines(section(read('README.md'), '## Installation'));

  assert.deepEqual(rootLines, ['/plugin marketplace add tddux/tddux', '/plugin install tddux@tddux']);
  assert.deepEqual(installLines(read('plugins', 'tddux', 'README.md')), rootLines);
});

test('an install line that differs from the root README is flagged', () => {
  const original = read('plugins', 'tddux', 'README.md');
  const edited = original.replace('/plugin install tddux@tddux', '/plugin install tddux@tdux');

  assert.notEqual(edited, original);
  assert.notDeepEqual(installLines(edited), installLines(section(read('README.md'), '## Installation')));
});

// The same planning-id pattern the workspace layout guards apply to comments, plus a .mjs name.
const planningId = /OPEN-\d|\b[A-Z]{1,6}-\d{2}[a-z]?\b|\bPhase \d|\b\d{2}-\d{2}-PLAN\b|\b2\d{5}-[a-z0-9]{3}\b/;

function gitignoreCommentFindings(text: string): string[] {
  return text.split('\n').filter((line) => /^\s*#/.test(line) && (planningId.test(line) || /\.mjs\b/.test(line)));
}

test('no .gitignore comment names a .mjs script or a planning id', () => {
  assert.deepEqual(gitignoreCommentFindings(read('.gitignore')), []);
});

muirTestEach([
  { change: 'a .mjs script', line: '# written by extract-samples.mjs' },
  { change: 'a decision id', line: '# kept apart on purpose (D-22)' },
  { change: 'a phase number', line: '  # Phase 21 suites' },
  { change: 'a quick-task id', line: '# reference eval (quick 260714-nxp)' },
  { change: 'a plan file', line: '# see 26-07-PLAN' },
  { change: 'an open-question id', line: '# OPEN-3 settles this' },
])('a .gitignore comment with $change is flagged', ({ line }) => {
  assert.deepEqual(gitignoreCommentFindings(`node_modules/\n${line}\n*.log\n`), [line]);
});

test('an ignore pattern that names .mjs files is not a comment and is not flagged', () => {
  assert.deepEqual(gitignoreCommentFindings('*.mjs\n# plain words about generated files\n'), []);
});

function named(text: string, pattern: RegExp): string[] {
  return [...new Set([...text.matchAll(pattern)].map((match) => match[1] ?? match[0]))].toSorted();
}

const skillToken = /\btddux-[a-z0-9]+(?:-[a-z0-9]+)*/g;

const listingPlaces = [
  { place: 'README install bullets', path: 'README.md', pattern: /^- \*\*Skill:\*\* `([^`]+)`/gm, from: '**Skill:** `tddux-coach`', to: '**Skill:** `tddux-guide`' },
  { place: 'README command block', path: 'README.md', pattern: /^\/tddux:(\S+)$/gm, from: '\n/tddux:tddux-coach\n', to: '\n/tddux:tddux-guide\n' },
  { place: 'README section headings', path: 'README.md', pattern: /^## What (\S+) does$/gm, from: '## What tddux-coach does', to: '## What tddux-guide does' },
  { place: 'README.md', path: 'README.md', pattern: skillToken, from: 'tddux-coach', to: 'tddux-guide' },
  { place: 'plugins/tddux/README.md', path: 'plugins/tddux/README.md', pattern: skillToken, from: 'tddux-coach', to: 'tddux-guide' },
  { place: 'marketplace.json', path: '.claude-plugin/marketplace.json', pattern: skillToken, from: 'tddux-coach', to: 'tddux-guide' },
  { place: 'plugin.json', path: 'plugins/tddux/.claude-plugin/plugin.json', pattern: skillToken, from: 'tddux-coach', to: 'tddux-guide' },
];

muirTestEach(listingPlaces)('$place names exactly the skill folders', ({ place, path, pattern }) => {
  assert.deepEqual(named(read(path), pattern), skills, `${place} does not name exactly the skills under plugins/tddux/skills`);
});

muirTestEach(listingPlaces)('a renamed skill in $place is flagged', ({ path, pattern, from, to }) => {
  const original = read(path);
  const edited = original.replace(from, to);

  assert.notEqual(edited, original);
  assert.notDeepEqual(named(edited, pattern), skills);
});

// Released sections keep the names they shipped with, so the changelog only has to name every current skill.
function missingFromChangelog(text: string): string[] {
  const tokens = named(text, skillToken);

  return skills.filter((skill) => !tokens.includes(skill));
}

test('CHANGELOG.md names every skill folder', () => {
  assert.deepEqual(missingFromChangelog(read('CHANGELOG.md')), []);
});

test('a CHANGELOG.md that renames a skill everywhere is flagged', () => {
  const original = read('CHANGELOG.md');
  const edited = original.replaceAll('tddux-coach', 'tddux-guide');

  assert.notEqual(edited, original);
  assert.deepEqual(missingFromChangelog(edited), ['tddux-coach']);
});
