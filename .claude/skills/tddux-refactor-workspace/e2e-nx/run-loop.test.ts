import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import type { TestContext } from 'node:test';

import type { Args } from './args.ts';
import { model } from './command.ts';
import { runLoop, runOne } from './run-loop.ts';
import { defaultPreambles, readJson } from './suite.ts';
import type { Suite } from './suite.ts';

['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_COMMON_DIR'].forEach((key) => {
  delete process.env[key];
});
Object.assign(process.env, {
  GIT_AUTHOR_NAME: 'tddux test',
  GIT_COMMITTER_NAME: 'tddux test',
  GIT_AUTHOR_EMAIL: 'larsbrinknielsen@gmail.com',
  GIT_COMMITTER_EMAIL: 'larsbrinknielsen@gmail.com',
  GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z',
  GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z',
});

const temps: string[] = [];

after(() => {
  temps.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

// A suite in its own temp folder, and the claude path every cell gets: a file in that folder that is never
// created, so no process can start and an attempt fails with ENOENT naming it.
function setup(overrides: Partial<Suite> = {}): { readonly suite: Suite; readonly claude: string; readonly dir: string } {
  const dir = realpathSync.native(mkdtempSync(join(tmpdir(), 'tddux-run-loop-')));

  temps.push(dir);
  mkdirSync(join(dir, 'prompts'));
  writeFileSync(join(dir, 'prompts', 'p1.md'), 'Look at a.ts.\n');

  const suite: Suite = {
    dir,
    name: 'run-loop-test',
    repo: dir,
    promptsDir: join(dir, 'prompts'),
    resultsDir: join(dir, 'results'),
    prompts: [{ id: 'p1', file: 'p1.md', target: 'T1', code: true }],
    protectedBranches: ['main', 'master'],
    targetsById: new Map(),
    trackSkills: ['tddux-refactor', 'tddux-tpp'],
    skillCommand: '/tddux:tddux-refactor',
    applyBase: undefined,
    preambles: defaultPreambles,
    ...overrides,
  };

  return { suite, claude: join(dir, 'claude-must-not-start'), dir };
}

const entry = { id: 'p1', file: 'p1.md', target: 'T1', code: true };

function logged(t: TestContext): () => string[] {
  const log = t.mock.method(console, 'log', () => {});

  return () => log.mock.calls.map((call) => String(call.arguments[0]));
}

function runDir(suite: Suite, mode: string, arm: string, runIdx = 1): string {
  return join(suite.resultsDir, mode, arm, 'p1', `run-${runIdx}`);
}

test('a done run is skipped and starts nothing', (t) => {
  const { suite, claude } = setup();
  const done = { exit_code: 0, arm: 'with_skill', note: 'earlier run' };

  mkdirSync(runDir(suite, 'recommend', 'with_skill'), { recursive: true });
  writeFileSync(join(runDir(suite, 'recommend', 'with_skill'), 'meta.json'), JSON.stringify(done));

  const lines = logged(t);
  const meta = runOne({ claude, suite, promptEntry: entry, arm: 'with_skill', mode: 'recommend', cwd: suite.repo, runIdx: 1, force: false });

  assert.deepEqual(meta, done);
  assert.deepEqual(lines(), ['  [recommend/with_skill] p1 run-1: already done (exit 0), skip']);
  assert.equal(existsSync(join(runDir(suite, 'recommend', 'with_skill'), 'outputs')), false);
});

test('a run that is not done tries to start the sentinel path, which fails with ENOENT', (t) => {
  const { suite, claude } = setup();
  const lines = logged(t);
  const meta = runOne({ claude, suite, promptEntry: entry, arm: 'invoke_skill', mode: 'recommend', cwd: suite.repo, runIdx: 2, force: false });
  const out = runDir(suite, 'recommend', 'invoke_skill', 2);
  const printed = lines();

  assert.equal(printed.length, 2);
  assert.ok(printed[0]?.startsWith('  [recommend/invoke_skill] p1: spawn error -- '), printed[0]);
  assert.ok(printed[0]?.includes(claude), printed[0]);
  assert.ok(printed[0]?.includes('ENOENT'), printed[0]);
  assert.match(String(printed[1]), /^ {2}\[recommend\/invoke_skill\] p1 run-2 \(T1\) -> exit null, \d+s, 0 chars, forced: \/tddux:tddux-refactor \(no model-choice Skill call\)$/);
  assert.equal(readFileSync(join(out, 'answer.md'), 'utf8'), '(no result text captured)\n');
  assert.match(readFileSync(join(out, 'outputs', 'spawn-error.log'), 'utf8'), /ENOENT/);
  assert.equal(readFileSync(join(out, 'outputs', 'transcript.stream.jsonl'), 'utf8'), '');
  assert.equal(existsSync(join(out, 'diff.patch')), false);
  assert.deepEqual(readJson(join(out, 'meta.json')), meta);
  assert.deepEqual(
    [meta['exit_code'], meta['skill_forced'], meta['forced_skill'], meta['pristine'], meta['changed_files'], meta['model'], meta['prompt_used']],
    [null, true, '/tddux:tddux-refactor', null, [], model, `/tddux:tddux-refactor ${defaultPreambles.recommend}Look at a.ts.`],
  );
});

test('a failed, unreadable or forced earlier run is run again', (t) => {
  const { suite, claude } = setup();
  const dir = runDir(suite, 'recommend', 'no_skill');
  const lines = logged(t);
  const cell = (force: boolean) => runOne({ claude, suite, promptEntry: entry, arm: 'no_skill', mode: 'recommend', cwd: suite.repo, runIdx: 1, force });

  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'meta.json'), JSON.stringify({ exit_code: 1 }));
  cell(false);
  writeFileSync(join(dir, 'meta.json'), '{');
  cell(false);
  writeFileSync(join(dir, 'meta.json'), JSON.stringify({ exit_code: 0 }));
  cell(true);

  assert.equal(lines().filter((line) => line.includes(': spawn error -- ')).length, 3);
  assert.equal(lines().filter((line) => line.includes('already done')).length, 0);
});

test('the loop runs every arm per run index, then sums up the with_skill runs', (t) => {
  const { suite, claude } = setup();
  const lines = logged(t);
  const args: Args = {
    mode: 'recommend',
    arm: 'both',
    prompts: [],
    runs: [1, 2],
    dryRun: false,
    report: false,
    cwd: null,
    force: false,
    syntheticBase: false,
  };

  runLoop(claude, suite, args, ['with_skill', 'no_skill'], suite.prompts, suite.repo);

  const printed = lines();

  assert.equal(printed[0], `running up to 4 claude -p sessions (mode=recommend, model=${model}, runs=[1,2]; completed runs skipped)...`);
  assert.deepEqual(
    printed.filter((line) => line.includes(' -> exit ')).map((line) => line.slice(0, line.indexOf(' -> '))),
    ['  [recommend/with_skill] p1 run-1 (T1)', '  [recommend/no_skill] p1 run-1 (T1)', '  [recommend/with_skill] p1 run-2 (T1)', '  [recommend/no_skill] p1 run-2 (T1)'],
  );
  assert.equal(printed.filter((line) => line.includes(`: spawn error -- spawnSync ${claude} ENOENT`)).length, 4);
  assert.deepEqual(printed.slice(-3), [
    '\ndone. 4 runs captured under results/recommend/',
    'with_skill: 0/2 runs model-fired a tracked skill (tddux-refactor or tddux-tpp).',
    'next: read results/recommend/<arm>/<pN>/answer.md and grade against targets.json.',
  ]);
});

function scratchRepo(dir: string, branch: string): string {
  const repo = join(dir, 'repo');

  mkdirSync(repo);
  writeFileSync(join(repo, 'a.ts'), 'export const a = 1;\n');
  execFileSync('git', ['init', '--quiet', '-b', branch], { cwd: repo });
  execFileSync('git', ['add', 'a.ts'], { cwd: repo });
  execFileSync('git', ['commit', '--quiet', '-m', 'a'], { cwd: repo });

  return repo;
}

test('apply mode refuses a protected branch before anything starts', (t) => {
  const { suite, claude, dir } = setup({ applyBase: 'HEAD' });
  const repo = scratchRepo(dir, 'main');
  const lines = logged(t);

  assert.throws(() => runOne({ claude, suite, promptEntry: entry, arm: 'with_skill', mode: 'apply', cwd: repo, runIdx: 1, force: false }), {
    message: `apply mode refuses to reset --hard on protected branch 'main' in ${repo}. Checkout a throwaway branch there first (e.g. git checkout -b tddux-refactor-e2e-apply).`,
  });
  assert.deepEqual(lines(), []);
});

test('apply mode refuses a branch ahead of the apply base', (t) => {
  const { suite, claude, dir } = setup({ applyBase: 'HEAD~1' });
  const repo = scratchRepo(dir, 'throwaway');

  writeFileSync(join(repo, 'b.ts'), '');
  execFileSync('git', ['add', 'b.ts'], { cwd: repo });
  execFileSync('git', ['commit', '--quiet', '-m', 'b'], { cwd: repo });
  logged(t);
  assert.throws(() => runOne({ claude, suite, promptEntry: entry, arm: 'with_skill', mode: 'apply', cwd: repo, runIdx: 1, force: false }), {
    message:
      `apply mode refuses to reset --hard in ${repo}: HEAD has commit(s) ahead of HEAD~1 (HEAD~1..HEAD) that the reset would orphan. ` +
      'Checkout a throwaway branch at or behind HEAD~1 first.',
  });
});

test('apply mode resets the tree, records it pristine and captures an empty diff', (t) => {
  const { suite, claude, dir } = setup({ applyBase: 'HEAD' });
  const repo = scratchRepo(dir, 'throwaway');
  const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim();

  writeFileSync(join(repo, 'a.ts'), 'export const a = 2;\n');
  writeFileSync(join(repo, 'stray.ts'), '');

  const lines = logged(t);
  const meta = runOne({ claude, suite, promptEntry: entry, arm: 'no_skill', mode: 'apply', cwd: repo, runIdx: 1, force: false });

  assert.deepEqual(meta['pristine'], { head, base: head, porcelain_lines: 0, ok: true });
  assert.deepEqual(meta['changed_files'], []);
  assert.equal(readFileSync(join(runDir(suite, 'apply', 'no_skill'), 'diff.patch'), 'utf8'), '');
  assert.equal(readFileSync(join(repo, 'a.ts'), 'utf8'), 'export const a = 1;\n');
  assert.equal(existsSync(join(repo, 'stray.ts')), false);
  assert.ok(lines()[0]?.includes('ENOENT'));
});

test('apply mode without an apply base refuses before anything starts', (t) => {
  const { suite, claude, dir } = setup();
  const repo = scratchRepo(dir, 'throwaway');

  logged(t);
  assert.throws(() => runOne({ claude, suite, promptEntry: entry, arm: 'no_skill', mode: 'apply', cwd: repo, runIdx: 1, force: false }), {
    message: 'apply mode needs an apply base: set applyBase in suite.json or E2E_APPLY_BASE',
  });
});
