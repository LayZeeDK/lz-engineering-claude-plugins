import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { usageLine } from './args.ts';
import type { Arm } from './arms.ts';
import { pluginDir } from './arms.ts';
import { buildCmd, cmdLine, composePrompt } from './command.ts';
import { loadSuite } from './suite.ts';
import type { PromptEntry } from './suite.ts';

// git ranks these above cwd, so an inherited value would aim the scratch-repository calls elsewhere.
['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_COMMON_DIR', 'E2E_APPLY_BASE'].forEach((key) => {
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

const runner = join(import.meta.dirname, 'run-e2e.ts');
const temps: string[] = [gitConfigDir];

after(() => {
  temps.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

test('git in these tests reads no global or system config', () => {
  assert.doesNotMatch(execFileSync('git', ['config', '--list', '--show-scope'], { cwd: gitConfigDir, encoding: 'utf8' }), /^(global|system)\t/m);
});

// A temp folder and a CLAUDE_BIN path inside it that is never created: a missing file can start no
// process, so no session can begin, and an attempt surfaces as ENOENT naming this path.
function sentinel(): { readonly dir: string; readonly claudeBin: string } {
  const dir = realpathSync.native(mkdtempSync(join(tmpdir(), 'tddux-run-e2e-')));

  temps.push(dir);

  return { dir, claudeBin: join(dir, 'claude-must-not-start') };
}

interface ScratchPrompt {
  readonly id: string;
  readonly code: boolean;
}

function scratchSuite(dir: string, prompts: readonly ScratchPrompt[] = [{ id: 'p1', code: true }], repo = dir): string {
  const suite = join(dir, 'suite');

  mkdirSync(join(suite, 'prompts'), { recursive: true });
  writeFileSync(
    join(suite, 'suite.json'),
    JSON.stringify({ name: 'run-e2e-test', repo, prompts: prompts.map(({ id, code }) => ({ id, file: `${id}.md`, target: 'T1', code })) }),
  );
  writeFileSync(join(suite, 'targets.json'), JSON.stringify({ targets: [{ id: 'T1', file: 'target.ts' }] }));
  prompts.forEach(({ id }) => {
    writeFileSync(join(suite, 'prompts', `${id}.md`), `Look at target.ts for ${id}.\n`);
  });

  return suite;
}

// The runner's environment: CLAUDE_BIN as given, no override of what a run records, and a PATH holding only the
// given folder (by default an empty one in the leg's temp folder), so not even a runner that ignored CLAUDE_BIN
// could find a claude binary.
function childEnv(dir: string, claudeBin: string, pathDir = join(dir, 'empty-path')): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, CLAUDE_BIN: claudeBin };

  mkdirSync(pathDir, { recursive: true });
  Object.keys(env)
    .filter((key) => ['E2E_MODEL', 'E2E_EFFORT', 'E2E_APPLY_BASE', 'E2E_APPLY_TIMEOUT_MS'].includes(key) || key.toUpperCase() === 'PATH')
    .forEach((key) => {
      delete env[key];
    });

  return { ...env, PATH: pathDir };
}

interface RunResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

function runRunner(argv: readonly string[], env: NodeJS.ProcessEnv): RunResult {
  const { status, stdout, stderr } = spawnSync(process.execPath, [runner, ...argv], { encoding: 'utf8', env });

  return { status, stdout, stderr };
}

// A dry run starts nothing: no spawn error, no ENOENT and no results folder.
function assertNothingStarted(result: RunResult, suite: string): void {
  assert.ok(!`${result.stdout}${result.stderr}`.includes('spawn error'), result.stdout);
  assert.ok(!`${result.stdout}${result.stderr}`.includes('ENOENT'), result.stderr);
  assert.equal(existsSync(join(suite, 'results')), false);
}

// The lines a dry run prints for one prompt and arm, from the same builders the runner uses.
function cellLines(suiteDir: string, entry: PromptEntry, mode: 'recommend' | 'apply', arm: Arm): readonly string[] {
  const cmd = buildCmd(composePrompt(loadSuite(suiteDir), entry, mode, arm), arm, mode);

  return ['', `--- ${mode}/${arm}/${entry.id} (${entry.target}) ---`, cmdLine(cmd), `argv: ${JSON.stringify(['claude', ...cmd])}`];
}

test('a dry run of every arm in the all group prints the plan and starts no session', () => {
  const { dir, claudeBin } = sentinel();
  const suite = scratchSuite(dir);
  const result = runRunner(['--dry-run', '--arm', 'all', '--suite', suite], childEnv(dir, claudeBin));
  const lines = result.stdout.split(/\r?\n/);

  assert.equal(result.status, 0, result.stderr);
  assert.equal(lines[0], 'DRY RUN -- nothing will be spent.');
  assert.ok(lines.includes(`claude   : ${claudeBin}`), result.stdout);
  assert.ok(lines.includes(`suite    : run-e2e-test (${suite})`), result.stdout);
  assert.ok(lines.includes('mode     : recommend   arms: with_skill, no_skill, invoke_skill   prompts: p1   runs: 1'), result.stdout);
  assert.deepEqual(
    lines.filter((line) => line.startsWith('--- ')),
    ['--- recommend/with_skill/p1 (T1) ---', '--- recommend/no_skill/p1 (T1) ---', '--- recommend/invoke_skill/p1 (T1) ---'],
  );
  assert.ok(lines.includes('3 runs would execute (1 run(s) each; completed runs skip). Re-run without --dry-run to spend.'), result.stdout);
  assertNothingStarted(result, suite);
});

test('a dry run prints every header line and, per prompt and arm, the cmd: and argv: lines', () => {
  const { dir, claudeBin } = sentinel();
  const suite = scratchSuite(dir, [
    { id: 'p1', code: true },
    { id: 'p2', code: false },
  ]);
  const result = runRunner(['--dry-run', '--arm', 'both', '--runs', '2', '--suite', suite], childEnv(dir, claudeBin));
  const entries = [
    { id: 'p1', file: 'p1.md', target: 'T1', code: true },
    { id: 'p2', file: 'p2.md', target: 'T1', code: false },
  ];

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.split('\n'), [
    'DRY RUN -- nothing will be spent.',
    `suite    : run-e2e-test (${suite})`,
    `claude   : ${claudeBin}`,
    `repo cwd : ${dir}`,
    `plugin   : ${pluginDir}`,
    'model    : claude-opus-5   effort: high',
    'mode     : recommend   arms: with_skill, no_skill   prompts: p1, p2   runs: 1,2',
    ...entries.flatMap((entry) => (['with_skill', 'no_skill'] as const).flatMap((arm) => cellLines(suite, entry, 'recommend', arm))),
    '',
    '8 runs would execute (2 run(s) each; completed runs skip). Re-run without --dry-run to spend.',
    '',
  ]);
  assertNothingStarted(result, suite);
});

test('a dry run limited by --prompt shows only that prompt', () => {
  const { dir, claudeBin } = sentinel();
  const suite = scratchSuite(dir, [
    { id: 'p1', code: true },
    { id: 'p2', code: true },
  ]);
  const result = runRunner(['--dry-run', '--prompt', 'p2', '--suite', suite], childEnv(dir, claudeBin));
  const lines = result.stdout.split('\n');

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(
    lines.filter((line) => line.startsWith('--- ')),
    ['--- recommend/with_skill/p2 (T1) ---'],
  );
  assert.ok(lines.includes('1 runs would execute (1 run(s) each; completed runs skip). Re-run without --dry-run to spend.'), result.stdout);
  assertNothingStarted(result, suite);
});

test('an apply dry run names every skipped non-code prompt and plans the code prompts in the given checkout', () => {
  const { dir, claudeBin } = sentinel();
  const suite = scratchSuite(dir, [
    { id: 'p1', code: true },
    { id: 'p2', code: false },
    { id: 'p3', code: false },
  ]);
  const result = runRunner(['--dry-run', '--mode', 'apply', '--cwd', 'checkout', '--suite', suite], childEnv(dir, claudeBin));
  const lines = result.stdout.split('\n');

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(lines.slice(0, 2), ['apply mode: skipping non-code prompts p2, p3 (no source to apply to)', 'DRY RUN -- nothing will be spent.']);
  assert.ok(lines.includes('repo cwd : checkout'), result.stdout);
  assert.ok(lines.includes('mode     : apply   arms: with_skill   prompts: p1   runs: 1'), result.stdout);
  assertNothingStarted(result, suite);
});

test('a dry run with no claude to be found says so on its claude line', () => {
  const { dir } = sentinel();
  const suite = scratchSuite(dir);
  const result = runRunner(['--dry-run', '--suite', suite], childEnv(dir, ''));

  assert.equal(result.status, 0, result.stderr);
  assert.ok(
    result.stdout.split('\n').includes("claude   : (unresolved: could not resolve a native 'claude.exe'; set CLAUDE_BIN to its full path)"),
    result.stdout,
  );
  assertNothingStarted(result, suite);
});

// git's own folder on PATH, for the leg that needs git: CLAUDE_BIN still names the missing sentinel.
function gitFolder(): string {
  const found = String(process.env['PATH'])
    .split(delimiter)
    .find((folder) => existsSync(join(folder, process.platform === 'win32' ? 'git.exe' : 'git')));

  if (found === undefined) {
    assert.fail('git is not on PATH');
  }

  return found;
}

test('a --synthetic-base dry run gives code_review the loose empty root and leaves the repository untouched', () => {
  const { dir, claudeBin } = sentinel();
  const repo = join(dir, 'repo');

  mkdirSync(repo);
  writeFileSync(join(repo, 'target.ts'), 'export const a = 1;\n');
  execFileSync('git', ['init', '--quiet', '-b', 'throwaway'], { cwd: repo });
  execFileSync('git', ['add', 'target.ts'], { cwd: repo });
  execFileSync('git', ['commit', '--quiet', '-m', 'a'], { cwd: repo });

  const suite = scratchSuite(dir, [{ id: 'p1', code: true }], repo);
  const root = execFileSync('git', ['commit-tree', '4b825dc642cb6eb9a060e54bf8d69288fbee4904', '-m', 'review base: empty'], {
    cwd: repo,
    encoding: 'utf8',
  }).trim();
  const result = runRunner(['--dry-run', '--synthetic-base', '--arm', 'code_review', '--suite', suite], childEnv(dir, claudeBin, gitFolder()));
  const argvLine = result.stdout.split('\n').find((line) => line.startsWith('argv: '));

  assert.equal(result.status, 0, result.stderr);
  assert.ok(String(argvLine).includes(JSON.stringify(`/mattpocock-skills:code-review ${root}`)), argvLine);
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: repo, encoding: 'utf8' }), '');
  assert.equal(execFileSync('git', ['branch', '--list'], { cwd: repo, encoding: 'utf8' }), '* throwaway\n');
  assert.doesNotMatch(execFileSync('git', ['worktree', 'list'], { cwd: repo, encoding: 'utf8' }), /tddux-review-wt-/);
  assertNothingStarted(result, suite);
});

test('--report with no results folder says so, exits 0 and starts nothing', () => {
  const { dir, claudeBin } = sentinel();
  const suite = scratchSuite(dir);
  const result = runRunner(['--report', '--suite', suite], childEnv(dir, claudeBin));

  assert.deepEqual(result, { status: 0, stdout: 'no results/ dir yet -- nothing to report\n', stderr: '' });
  assertNothingStarted(result, suite);
});

test('a run without --dry-run tries to start the missing CLAUDE_BIN, prints the spawn error and exits 0', () => {
  const { dir, claudeBin } = sentinel();
  const suite = scratchSuite(dir);
  const result = runRunner(['--arm', 'no_skill', '--suite', suite], childEnv(dir, claudeBin));
  const lines = result.stdout.split('\n');

  assert.deepEqual([result.status, result.stderr], [0, '']);
  assert.equal(lines[0], 'running up to 1 claude -p sessions (mode=recommend, model=claude-opus-5, runs=[1]; completed runs skipped)...');
  assert.equal(lines[1], `  [recommend/no_skill] p1: spawn error -- spawnSync ${claudeBin} ENOENT`);
  assert.match(String(lines[2]), /^ {2}\[recommend\/no_skill\] p1 run-1 \(T1\) -> exit null, \d+s, 0 chars, baseline$/);
  assert.equal(existsSync(join(suite, 'results', 'recommend', 'no_skill', 'p1', 'run-1', 'meta.json')), true);
});

// No leg passes --dry-run: a line the runner wrongly accepted would go on to start the missing CLAUDE_BIN, which
// prints `spawn error` and `ENOENT` and changes the exit code, so each exact assertion below fails.
function runArgumentError(argv: readonly string[], prompts?: readonly ScratchPrompt[]): RunResult {
  const { dir, claudeBin } = sentinel();
  const suite = scratchSuite(dir, prompts);
  const result = runRunner(['--suite', suite, ...argv], childEnv(dir, claudeBin));

  assertNothingStarted(result, suite);

  return result;
}

test('each argument error exits 2 with its message and the usage line before any session starts', () => {
  const cases: readonly (readonly [readonly string[], string])[] = [
    [['--arm', 'bogus'], 'unknown arm: bogus'],
    [['--bogus'], 'unknown arg: --bogus'],
    [['--mode', 'write'], '--mode must be recommend|apply, got write'],
    [['--arm', 'code_review'], '--arm code_review requires --synthetic-base (code-review needs a synthetic empty-root diff baseline as its fixed point)'],
    [['--run', '0'], '--run/--runs indices must be positive integers, got 0'],
    [['--runs', 'abc'], '--runs must be a positive integer, got abc'],
    [['--arm', 'both', '--runs', '--dry-run'], '--runs needs a value'],
    [['--cwd'], '--cwd needs a value'],
    [['--mode', 'apply'], 'apply mode requires --cwd pointing at a THROWAWAY branch checkout of nx (never the pristine tree)'],
    [['--prompt', 'p9'], 'no prompts matched: p9'],
    [['--prompt', 'p8', '--prompt', 'p9'], 'no prompts matched: p8, p9'],
  ];

  cases.forEach(([argv, message]) => {
    assert.deepEqual(runArgumentError(argv), { status: 2, stdout: '', stderr: `${message}\n${usageLine()}\n` }, argv.join(' '));
  });
});

test('a --suite folder that does not exist, or a bare --suite, exits 2 with the usage line before any session starts', () => {
  const { dir, claudeBin } = sentinel();
  const missing = join(dir, 'no-such-suite');
  const result = runRunner(['--suite', missing], childEnv(dir, claudeBin));

  assert.equal(result.status, 2, result.stderr);
  assert.equal(result.stdout, '');
  assert.ok(result.stderr.startsWith(`cannot load suite ${missing}: Error: `), result.stderr);
  assert.ok(result.stderr.endsWith(`\n${usageLine()}\n`), result.stderr);
  assert.ok(!result.stderr.includes('spawn error'), result.stderr);
  assert.deepEqual(runRunner(['--suite'], childEnv(dir, claudeBin)), { status: 2, stdout: '', stderr: `--suite needs a value\n${usageLine()}\n` });
});

test('apply mode with no code prompt exits 2 after naming the skipped prompts', () => {
  assert.deepEqual(runArgumentError(['--mode', 'apply', '--cwd', 'checkout'], [{ id: 'p1', code: false }]), {
    status: 2,
    stdout: 'apply mode: skipping non-code prompts p1 (no source to apply to)\n',
    stderr: `apply mode: no code prompts selected (p1-p4 only)\n${usageLine()}\n`,
  });
});

test('importing the runner prints nothing and runs nothing', () => {
  const { dir, claudeBin } = sentinel();
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(runner).href)});`],
    { encoding: 'utf8', env: childEnv(dir, claudeBin) },
  );

  assert.deepEqual([status, stdout, stderr], [0, '', '']);
});
