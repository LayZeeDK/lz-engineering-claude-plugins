import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { defaultPreambles, isRecord, loadSuite, parseSuite, parseTargets, readJson } from './suite.ts';

delete process.env['E2E_APPLY_BASE'];

const temps: string[] = [];

after(() => {
  temps.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

function suiteDir(suite: unknown, targets: unknown): string {
  const dir = mkdtempSync(join(tmpdir(), 'tddux-suite-'));

  temps.push(dir);
  mkdirSync(join(dir, 'prompts'));
  writeFileSync(join(dir, 'suite.json'), JSON.stringify(suite));
  writeFileSync(join(dir, 'targets.json'), JSON.stringify(targets));

  return dir;
}

function errorOf(run: () => unknown): string {
  try {
    run();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }

  return 'no error';
}

const minimal = { name: 's', repo: 'r', prompts: [{ id: 'p1', file: 'p1.md', target: 'T1' }] };

test('a minimal suite loads with every default', () => {
  const dir = suiteDir(minimal, { targets: [{ id: 'T1', file: 'a.ts' }, { id: 'T2', file: null }, { id: 'T3' }] });

  assert.deepEqual(loadSuite(dir), {
    dir,
    name: 's',
    repo: 'r',
    promptsDir: join(dir, 'prompts'),
    resultsDir: join(dir, 'results'),
    prompts: [{ id: 'p1', file: 'p1.md', target: 'T1', code: false }],
    protectedBranches: ['main', 'master'],
    trackSkills: ['tddux-refactor', 'tddux-tpp'],
    skillCommand: '/tddux:tddux-refactor',
    applyBase: undefined,
    preambles: defaultPreambles,
    targetsById: new Map([
      ['T1', { id: 'T1', file: 'a.ts' }],
      ['T2', { id: 'T2', file: null }],
      ['T3', { id: 'T3', file: null }],
    ]),
  });
});

test('a suite overrides branches, skills, command, base and one preamble', () => {
  const suite = parseSuite('d', {
    ...minimal,
    prompts: [{ id: 'p1', file: 'p1.md', target: 'T1', code: true }],
    protectedBranches: ['23.0.x'],
    trackSkills: ['tddux-red'],
    skillCommand: '/tddux:tddux-red',
    applyBase: 'origin/main',
    preambles: { apply: 'Apply:\n\n' },
  });

  assert.deepEqual(
    [suite.prompts, suite.protectedBranches, suite.trackSkills, suite.skillCommand, suite.applyBase, suite.preambles],
    [
      [{ id: 'p1', file: 'p1.md', target: 'T1', code: true }],
      ['23.0.x'],
      ['tddux-red'],
      '/tddux:tddux-red',
      'origin/main',
      { recommend: defaultPreambles.recommend, apply: 'Apply:\n\n' },
    ],
  );
  assert.equal(parseSuite('d', { ...minimal, preambles: { recommend: 'R' } }).preambles.apply, defaultPreambles.apply);
});

test('E2E_APPLY_BASE wins over the suite applyBase', () => {
  process.env['E2E_APPLY_BASE'] = 'origin/env';

  try {
    assert.equal(parseSuite('d', { ...minimal, applyBase: 'origin/main' }).applyBase, 'origin/env');
  } finally {
    delete process.env['E2E_APPLY_BASE'];
  }
});

test('a malformed suite.json throws naming what is wrong', () => {
  assert.equal(errorOf(() => parseSuite('d', [])), `${join('d', 'suite.json')} is not a JSON object`);
  assert.equal(errorOf(() => parseSuite('d', { name: 's', repo: 'r' })), 'suite.json needs a prompts array');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, name: 1 })), 'suite.json needs a string name and repo');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, repo: null })), 'suite.json needs a string name and repo');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, prompts: ['p1'] })), 'suite.json prompts[0] is not an object');
  assert.equal(
    errorOf(() => parseSuite('d', { ...minimal, prompts: [{ id: 'p1', file: 'p1.md' }] })),
    'suite.json prompts[0] needs string id, file and target',
  );
  assert.equal(
    errorOf(() => parseSuite('d', { ...minimal, prompts: [{ id: 'p1', target: 'T1' }] })),
    'suite.json prompts[0] needs string id, file and target',
  );
  assert.equal(
    errorOf(() => parseSuite('d', { ...minimal, prompts: [{ file: 'p1.md', target: 'T1' }] })),
    'suite.json prompts[0] needs string id, file and target',
  );
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, protectedBranches: 'main' })), 'suite.json protectedBranches is not a string array');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, trackSkills: [1] })), 'suite.json trackSkills is not a string array');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, preambles: 'x' })), 'suite.json preambles is not an object');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, preambles: { apply: 1 } })), 'suite.json preambles.apply is not a string');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, preambles: { recommend: 1 } })), 'suite.json preambles.recommend is not a string');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, skillCommand: 1 })), 'suite.json skillCommand is not a string');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, applyBase: 1 })), 'suite.json applyBase is not a string');
});

test('a targets file without a targets array gives no targets', () => {
  assert.equal(parseTargets({ suite: 'x' }).size, 0);
  assert.equal(parseTargets(null).size, 0);
});

test('a targets file with a non-string target id or file throws', () => {
  assert.equal(errorOf(() => parseTargets({ targets: [{ id: 7, file: 'a.ts' }] })), 'targets.json targets[0] has no string id');
  assert.equal(errorOf(() => parseTargets({ targets: ['T1'] })), 'targets.json targets[0] has no string id');
  assert.equal(errorOf(() => parseTargets({ targets: [{ id: 'T1', file: 3 }] })), 'targets.json target T1 has a file that is not a string');
});

test('readJson parses a file and throws on invalid JSON', () => {
  const dir = suiteDir(minimal, {});

  assert.deepEqual(readJson(join(dir, 'suite.json')), minimal);
  writeFileSync(join(dir, 'bad.json'), '{');
  assert.throws(() => readJson(join(dir, 'bad.json')), SyntaxError);
});

test('the default preambles are the neutral tddux-refactor texts, byte for byte', () => {
  assert.deepEqual(defaultPreambles, {
    recommend:
      'You are pair-programming with me. Read what I point you at and tell me how you would approach it. ' +
      'Do NOT edit any file and do NOT run any command. Here is my question:\n\n',
    apply:
      'You are pair-programming with me. Read what I point you at and make the improvement in small steps. ' +
      'After editing, typecheck the touched file(s) and run the affected tests to confirm nothing broke. ' +
      'Leave your edits in the working tree; do not commit. Here is my question:\n\n',
  });
});

test('a string array with one non-string item is refused', () => {
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, protectedBranches: ['main', 1] })), 'suite.json protectedBranches is not a string array');
  assert.equal(errorOf(() => parseSuite('d', { ...minimal, trackSkills: ['tddux-red', null] })), 'suite.json trackSkills is not a string array');
});

test('isRecord takes objects only', () => {
  assert.deepEqual([isRecord({}), isRecord([]), isRecord(null), isRecord('x')], [true, false, false, false]);
});
