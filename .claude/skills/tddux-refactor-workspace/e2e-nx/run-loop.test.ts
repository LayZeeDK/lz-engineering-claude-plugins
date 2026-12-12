import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import type { TestContext } from 'node:test';
import { pathToFileURL } from 'node:url';

import type { Args } from './args.ts';
import { model } from './command.ts';
import { endSession, runLoop, runOne, seconds, spawnOptions } from './run-loop.ts';
import type { SessionResult } from './run-loop.ts';
import { defaultPreambles, isRecord, readJson } from './suite.ts';
import type { Suite } from './suite.ts';

['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_COMMON_DIR'].forEach((key) => {
  delete process.env[key];
});
// An empty global config and no system config, so the developer's signing, hooks and templates stay out of the commits.
const gitConfigDir = mkdtempSync(join(tmpdir(), 'tddux-gitconfig-'));

// Built from parts so the only literal address in the repository stays the maintainer's public one.
const testEmail = ['test', 'example.invalid'].join(String.fromCharCode(64));

writeFileSync(join(gitConfigDir, 'config'), '');
Object.assign(process.env, {
  GIT_CONFIG_GLOBAL: join(gitConfigDir, 'config'),
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test',
  GIT_COMMITTER_NAME: 'Test',
  GIT_AUTHOR_EMAIL: testEmail,
  GIT_COMMITTER_EMAIL: testEmail,
  GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z',
  GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z',
});

const temps: string[] = [gitConfigDir];

after(() => {
  temps.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

test('git in these tests reads no global or system config', () => {
  assert.doesNotMatch(execFileSync('git', ['config', '--list', '--show-scope'], { cwd: gitConfigDir, encoding: 'utf8' }), /^(global|system)\t/m);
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

test('apply mode refuses to spend when untracked repositories survive the reset, listing the first ten', (t) => {
  const { suite, claude, dir } = setup({ applyBase: 'HEAD' });
  const repo = scratchRepo(dir, 'throwaway');
  const nested = Array.from({ length: 11 }, (_, index) => `n${String(index).padStart(2, '0')}`);

  nested.forEach((name) => {
    execFileSync('git', ['init', '--quiet', name], { cwd: repo });
  });

  const lines = logged(t);

  assert.throws(() => runOne({ claude, suite, promptEntry: entry, arm: 'no_skill', mode: 'apply', cwd: repo, runIdx: 1, force: false }), {
    message:
      `apply mode refuses to spend in ${repo}: the tracked tree is NOT pristine after reset --hard HEAD + clean -fd -- ` +
      `git status --porcelain reports 11 line(s):\n  ${nested
        .slice(0, 10)
        .map((name) => `?? ${name}/`)
        .join('\n  ')}`,
  });
  assert.deepEqual(lines(), []);
});

test('apply mode captures what changed during the session and leaves the index as it was', (t) => {
  const { suite, claude, dir } = setup({ applyBase: 'HEAD' });
  const repo = scratchRepo(dir, 'throwaway');
  // The session cannot start, so the edits it would make land while the runner reports the spawn error.
  const log = t.mock.method(console, 'log', (line: unknown) => {
    if (String(line).includes(': spawn error -- ')) {
      writeFileSync(join(repo, 'a.ts'), 'export const a = 3;\n');
      writeFileSync(join(repo, 'b.ts'), 'export const b = 1;\n');
    }
  });
  const meta = runOne({ claude, suite, promptEntry: entry, arm: 'no_skill', mode: 'apply', cwd: repo, runIdx: 1, force: false });
  const patch = readFileSync(join(runDir(suite, 'apply', 'no_skill'), 'diff.patch'), 'utf8');

  assert.ok(String(log.mock.calls[0]?.arguments[0]).includes(`spawn error -- spawnSync ${claude} ENOENT`));
  assert.deepEqual(meta['changed_files'], ['a.ts', 'b.ts']);
  assert.match(patch, /^diff --git a\/a\.ts b\/a\.ts\n/);
  assert.match(patch, /\n-export const a = 1;\n\+export const a = 3;\n/);
  assert.match(patch, /\ndiff --git a\/b\.ts b\/b\.ts\nnew file mode 100644\n/);
  assert.equal(execFileSync('git', ['diff', '--cached', '--name-only'], { cwd: repo, encoding: 'utf8' }), '');
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: repo, encoding: 'utf8' }), ' M a.ts\n?? b.ts\n');
});

test('recommend mode captures no diff even when the suite names an apply base', (t) => {
  const { suite, claude, dir } = setup({ applyBase: 'HEAD' });
  const repo = scratchRepo(dir, 'throwaway');
  const lines = logged(t);
  const meta = runOne({ claude, suite, promptEntry: entry, arm: 'with_skill', mode: 'recommend', cwd: repo, runIdx: 1, force: false });

  assert.ok(lines()[0]?.includes(`spawn error -- spawnSync ${claude} ENOENT`));
  assert.deepEqual([meta['changed_files'], meta['pristine'], meta['skill_forced'], meta['forced_skill']], [[], null, false, null]);
  assert.equal(existsSync(join(runDir(suite, 'recommend', 'with_skill'), 'diff.patch')), false);
  assert.equal(typeof meta['elapsed_ms'], 'number');
  assert.ok(Number(meta['elapsed_ms']) >= 0 && Number(meta['elapsed_ms']) < 60000, String(meta['elapsed_ms']));
});

test('a session process gets the environment without CLAUDECODE, a 128 MiB buffer, a hidden window and, in apply mode, the timeout', () => {
  const base = { cwd: 'w', env: { KEEP: '1' }, encoding: 'utf8', maxBuffer: 134217728, windowsHide: true };

  assert.deepEqual(spawnOptions('w', 'recommend', { KEEP: '1', CLAUDECODE: '1' }), base);
  assert.deepEqual(spawnOptions('w', 'apply', { KEEP: '1', CLAUDECODE: '1' }), { ...base, timeout: 1200000 });
});

test('the apply timeout is 20 minutes unless E2E_APPLY_TIMEOUT_MS replaces it', () => {
  const script = [
    `const { spawnOptions } = await import(${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'run-loop.ts')).href)});`,
    "console.log(spawnOptions('w', 'apply', {}).timeout);",
  ].join('\n');
  const timeoutWith = (env: NodeJS.ProcessEnv): readonly unknown[] => {
    const { status, stdout, stderr } = spawnSync(process.execPath, ['--input-type=module', '--eval', script], { encoding: 'utf8', env });

    return [status, stdout, stderr];
  };
  const env: NodeJS.ProcessEnv = { ...process.env };

  delete env['E2E_APPLY_TIMEOUT_MS'];
  assert.deepEqual(timeoutWith(env), [0, '1200000\n', '']);
  assert.deepEqual(timeoutWith({ ...env, E2E_APPLY_TIMEOUT_MS: '5' }), [0, '5\n', '']);
});

// endSession never starts anything itself: the kill goes through the run function the caller passes, here a recorder.
test('a timed-out or signalled session has its process tree killed by pid; any other outcome kills nothing', () => {
  const { dir } = setup();
  const timedOut = Object.assign(new Error('t'), { code: 'ETIMEDOUT' });
  const missing = Object.assign(new Error('m'), { code: 'ENOENT' });
  const cases: readonly (readonly [string, Pick<SessionResult, 'error' | 'signal' | 'pid'>, boolean])[] = [
    ['timeout and signal', { error: timedOut, signal: 'SIGTERM', pid: 42 }, true],
    ['timeout alone', { error: timedOut, signal: null, pid: 42 }, true],
    ['signal alone', { error: missing, signal: 'SIGTERM', pid: 42 }, true],
    ['signal with a code-less error', { error: new Error('x'), signal: 'SIGTERM', pid: 42 }, true],
    ['another error', { error: missing, signal: null, pid: 42 }, false],
    ['a code-less error', { error: new Error('x'), signal: null, pid: 42 }, false],
    ['no error', { signal: 'SIGTERM', pid: 42 }, false],
    ['no pid', { error: timedOut, signal: 'SIGTERM', pid: 0 }, false],
  ];

  cases.forEach(([name, outcome, kills], index) => {
    const calls: unknown[] = [];
    const rawDir = join(dir, `case-${String(index)}`);

    mkdirSync(rawDir);
    endSession(rawDir, { ...outcome, stdout: '', stderr: '' }, (command, args, options) => calls.push([command, args, options]));
    assert.deepEqual(calls, kills ? [['taskkill', ['/PID', '42', '/T', '/F'], { windowsHide: true }]] : [], name);
  });
  mkdirSync(join(dir, 'throws'));
  assert.equal(
    endSession(join(dir, 'throws'), { error: timedOut, signal: null, pid: 42, stdout: 'kept', stderr: '' }, () => {
      throw new Error('taskkill missing');
    }),
    'kept',
  );
});

test('the raw outputs hold the stream, stderr when there is any, and the spawn error stack or message', () => {
  const { dir } = setup();
  const withStack = new Error('with stack');
  const withoutStack = new Error('without stack');
  const noKill = (): never => assert.fail('nothing to kill');

  delete withoutStack.stack;
  mkdirSync(join(dir, 'a'));
  mkdirSync(join(dir, 'b'));
  mkdirSync(join(dir, 'c'));

  assert.equal(
    endSession(join(dir, 'a'), { stdout: '{"type":"result"}\n', stderr: 'warn\n', error: withStack, signal: null, pid: 0 }, noKill),
    '{"type":"result"}\n',
  );
  assert.deepEqual(
    ['transcript.stream.jsonl', 'stderr.log', 'spawn-error.log'].map((name) => readFileSync(join(dir, 'a', name), 'utf8')),
    ['{"type":"result"}\n', 'warn\n', String(withStack.stack)],
  );
  endSession(join(dir, 'b'), { stdout: '', stderr: '', error: withoutStack, signal: null, pid: 0 }, noKill);
  assert.equal(readFileSync(join(dir, 'b', 'spawn-error.log'), 'utf8'), 'Error: without stack');
  assert.equal(existsSync(join(dir, 'b', 'stderr.log')), false);
  endSession(join(dir, 'c'), { stdout: 'x', stderr: '', signal: null, pid: 7 }, noKill);
  assert.deepEqual(readdirSync(join(dir, 'c')).sort(), ['transcript.stream.jsonl']);
});

test('a run line rounds its wall time to whole seconds', () => {
  assert.deepEqual([seconds(0), seconds(1499), seconds(1501), seconds(61500)], ['0', '1', '2', '62']);
});

test('the with_skill summary counts with_skill runs only, and is left out when no with_skill run was made', (t) => {
  const { suite, claude } = setup();
  const lines = logged(t);
  const args: Args = { mode: 'recommend', arm: 'all', prompts: [], runs: [1], dryRun: false, report: false, cwd: null, force: false, syntheticBase: false };

  runLoop(claude, suite, args, ['with_skill', 'no_skill', 'invoke_skill'], suite.prompts, suite.repo);
  runLoop(claude, setup().suite, { ...args, arm: 'no_skill' }, ['no_skill'], suite.prompts, suite.repo);

  const printed = lines();

  assert.equal(printed.filter((line) => line.includes(`: spawn error -- spawnSync ${claude} ENOENT`)).length, 4);
  assert.deepEqual(
    printed.filter((line) => line.startsWith('with_skill: ')),
    ['with_skill: 0/1 runs model-fired a tracked skill (tddux-refactor or tddux-tpp).'],
  );
});

test('--synthetic-base runs every cell in a review worktree per prompt and tears each one down', (t) => {
  const { suite, claude, dir } = setup({ applyBase: 'HEAD' });
  const repo = scratchRepo(dir, 'throwaway');

  writeFileSync(join(dir, 'prompts', 'p2.md'), 'Look at a.ts again.\n');

  const prompts = [entry, { ...entry, id: 'p2', file: 'p2.md' }];
  const synSuite: Suite = { ...suite, repo, prompts, targetsById: new Map([['T1', { id: 'T1', file: 'a.ts' }]]) };
  const lines = logged(t);
  const args: Args = { mode: 'recommend', arm: 'code_review', prompts: [], runs: [1, 2], dryRun: false, report: false, cwd: null, force: false, syntheticBase: true };

  runLoop(claude, synSuite, args, ['code_review', 'no_skill'], prompts, repo);

  const metas = ['p1', 'p2'].map((id) => readJson(join(suite.resultsDir, 'recommend', 'code_review', id, 'run-2', 'meta.json')));
  const roots = metas.map((meta) => (isRecord(meta) ? String(meta['prompt_used']).replace('/mattpocock-skills:code-review ', '') : ''));
  const cwds = metas.map((meta) => (isRecord(meta) ? String(meta['cwd']) : ''));
  const printed = lines();

  assert.deepEqual(
    printed.filter((line) => !line.includes(' -> exit ') && !line.includes(': spawn error -- ')),
    [
      'running synthetic-base cells (mode=recommend, arms=[code_review,no_skill], prompts=[p1,p2], runs=[1,2])...',
      `  [synthetic-base] p1 (T1) ROOT=${String(roots[0]).slice(0, 10)} cwd=${String(cwds[0])}`,
      `  [synthetic-base] p2 (T1) ROOT=${String(roots[1]).slice(0, 10)} cwd=${String(cwds[1])}`,
      '\ndone. 8 runs captured under results/recommend/. Borrowed repo torn down (worktree + review-* branch removed).',
      'next: read results/recommend/<arm>/<pN>/answer.md and grade against targets.json.',
    ],
  );
  assert.equal(printed.filter((line) => line.includes(`: spawn error -- spawnSync ${claude} ENOENT`)).length, 8);
  assert.match(String(roots[0]), /^[0-9a-f]{40}$/);
  assert.match(String(cwds[0]), /tddux-review-wt-T1-/);
  assert.equal(existsSync(String(cwds[0])), false);
  assert.equal(execFileSync('git', ['branch', '--list', 'review-*'], { cwd: repo, encoding: 'utf8' }), '');
  assert.doesNotMatch(execFileSync('git', ['worktree', 'list'], { cwd: repo, encoding: 'utf8' }), /tddux-review-wt-/);
});
