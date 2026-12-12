import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';
import { z } from 'zod';

import { evalsRoots } from './cases.ts';
import { errorMessage, readJson } from './guards.ts';
import { renamedSkills } from './names.ts';
import {
  acquireRunSetLock,
  defaultLockMinutes,
  diedRuns,
  forwardSlashes,
  lockSchema,
  newRuns,
  planRuns,
  readRunSet,
  resultPath,
  runAll,
  runResultPattern,
  runState,
  setAside,
  writeResult,
  type PlannedRun,
  type RunOutcome,
  type RunResult,
  type SuiteSelect,
} from './run-set.ts';
import { git } from './stage.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-run-set-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

const zeros = '0'.repeat(40);
const sonnet = 'claude-sonnet-5-5';
const opus = 'claude-opus-5-5';

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

// A repository whose one commit holds a minimal plugin and the demo suite; the cell tests that commit.
function scenario(name: string, models: Record<string, number>): { repo: string; ref: string; setDir: string; env: NodeJS.ProcessEnv } {
  const base = `${root}/${name}`;
  const repo = `${base}/repo`;
  mkdirSync(repo, { recursive: true });
  git(repo, ['init', '-q']);
  put(`${repo}/plugins/tddux/.claude-plugin/plugin.json`, '{"name":"tddux"}\n');
  put(`${repo}/evals/tddux/demo/suite.json`, '{"backend":"plugin-eval"}');
  put(`${repo}/evals/tddux/demo/demo-01/prompt.md`, '---\ntags: [a]\n---\nOne.\n');
  put(`${repo}/evals/tddux/demo/demo-02/prompt.md`, '---\ntags: [a, b]\n---\nTwo.\n');
  git(repo, ['add', '-A']);
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'demo']);
  const ref = git(repo, ['rev-parse', 'HEAD']);
  const setDir = `${base}/set`;
  writeRunSet(setDir, ref, models);

  return {
    repo,
    ref,
    setDir,
    env: {
      _TDDUX_INTERNAL_EVAL_REPO: repo,
      _TDDUX_INTERNAL_EVAL_STAGE_ROOT: `${base}/stage`,
      _TDDUX_INTERNAL_EVAL_CLAUDE: join(import.meta.dirname, 'stubs.ts'),
      _TDDUX_INTERNAL_EVAL_STUB_DIR: `${base}/stub`,
    },
  };
}

function writeRunSet(setDir: string, ref: string, models: Record<string, number>): void {
  put(`${setDir}/run-set.json`, JSON.stringify({ cells: [{ arm: 'head', ref, models, suites: [{ suite: 'demo' }] }] }));
}

function plan(repo: string, setDir: string): PlannedRun[] {
  return planRuns(readRunSet(setDir), [`${repo}/evals/tddux`, `${repo}/evals/tddux-apply`]);
}

function evalCli(args: readonly string[], env: NodeJS.ProcessEnv): { status: number | null; output: string } {
  const result = spawnSync(process.execPath, [join(import.meta.dirname, 'eval.ts'), ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });

  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

function stubCalls(env: NodeJS.ProcessEnv): number {
  const file = `${env['_TDDUX_INTERNAL_EVAL_STUB_DIR'] ?? ''}/argv.jsonl`;

  return existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter((line) => line !== '').length : 0;
}

function fakeResult(runDir: string): void {
  put(resultPath(runDir), '{"schemaVersion":1}\n');
}

test('runState is done with result.json, died with raw/ and no result, new with neither', () => {
  put(`${root}/state/done/result.json`, '{}');
  mkdirSync(`${root}/state/done/raw`, { recursive: true });
  mkdirSync(`${root}/state/died/raw`, { recursive: true });
  mkdirSync(`${root}/state/new`, { recursive: true });

  assert.deepEqual(
    ['done', 'died', 'new', 'missing'].map((name) => runState(`${root}/state/${name}`)),
    ['done', 'died', 'new', 'new'],
  );
});

test('planRuns expands cell x model x selected case x run into run folders, filtering by tags and names', () => {
  const { repo, setDir } = scenario('plan', { [sonnet]: 2, [opus]: 1 });
  const all = plan(repo, setDir).map((run) => run.runDir.slice(setDir.length + 1));

  assert.deepEqual(all, [
    `head/${sonnet}/demo-01/run-1`,
    `head/${sonnet}/demo-01/run-2`,
    `head/${sonnet}/demo-02/run-1`,
    `head/${sonnet}/demo-02/run-2`,
    `head/${opus}/demo-01/run-1`,
    `head/${opus}/demo-02/run-1`,
  ]);

  put(
    `${setDir}/run-set.json`,
    JSON.stringify({ cells: [{ arm: 'head', ref: zeros, models: { [opus]: 1 }, suites: [{ suite: 'demo', tags: ['b'] }] }] }),
  );
  assert.deepEqual(
    plan(repo, setDir).map((run) => run.caseInfo.name),
    ['demo-02'],
  );
  put(
    `${setDir}/run-set.json`,
    JSON.stringify({ cells: [{ arm: 'head', ref: zeros, models: { [opus]: 1 }, suites: [{ suite: 'demo', cases: ['demo-01'] }] }] }),
  );
  assert.deepEqual(
    plan(repo, setDir).map((run) => run.caseInfo.name),
    ['demo-01'],
  );
});

test('runResultPattern matches the result.json of every planned run below its run set, and not a raw file or a set-aside run', () => {
  const { repo, setDir } = scenario('pattern', { [sonnet]: 2 });
  const results = plan(repo, setDir).map((run) => resultPath(run.runDir).slice(setDir.length + 1));

  assert.deepEqual(
    results.map((path) => runResultPattern.test(path)),
    results.map(() => true),
  );
  assert.equal(runResultPattern.test(`head/${sonnet}/demo-01/run-1/raw/result.json`), false);
  assert.equal(runResultPattern.test(`set-aside-1/head/${sonnet}/demo-01/run-1/result.json`), false);
});

test('planRuns refuses a selection that names a case the suite does not have', () => {
  const { repo, setDir, ref } = scenario('unknown-case', { [opus]: 1 });
  put(
    `${setDir}/run-set.json`,
    JSON.stringify({ cells: [{ arm: 'head', ref, models: { [opus]: 1 }, suites: [{ suite: 'demo', cases: ['demo-01', 'demo-03'] }] }] }),
  );

  assert.throws(() => plan(repo, setDir), /suite demo has no case demo-03/);
});

test('planRuns refuses a selection that matches no case, such as a misspelt tag', () => {
  const { repo, setDir, ref } = scenario('no-match', { [opus]: 1 });
  put(`${setDir}/run-set.json`, JSON.stringify({ cells: [{ arm: 'head', ref, models: { [opus]: 1 }, suites: [{ suite: 'demo', tags: ['bb'] }] }] }));

  assert.throws(() => plan(repo, setDir), /suite demo: the selection matches no case/);
});

// A tddux skill's name before the rename, read from the alias table so no test spells it.
function oldSkill(current: string): string {
  return String(Object.entries(renamedSkills).find(([, name]) => name === current)?.[0]);
}

const oldRed = oldSkill('tddux-red');
const oldTpp = oldSkill('tddux-tpp');

// Suites under their current names: a skill suite with an invoke twin, and a suite of no one skill whose cases carry
// skill names.
function renamedRepo(name: string): { repo: string; setDir: string } {
  const repo = `${root}/${name}/repo`;
  put(`${repo}/evals/tddux/doing-tddux-red/suite.json`, '{"backend":"plugin-eval","invokeTwin":"doing-tddux-red-invoke"}');
  put(`${repo}/evals/tddux/doing-tddux-red/doing-tddux-red-01/prompt.md`, '---\ntags: [a]\n---\nOne.\n');
  put(`${repo}/evals/tddux/doing-tddux-red/doing-tddux-red-02/prompt.md`, '---\ntags: [a, b]\n---\nTwo.\n');
  put(`${repo}/evals/tddux/doing-tddux-red-invoke/suite.json`, '{"backend":"plugin-eval"}');
  put(`${repo}/evals/tddux/doing-tddux-red-invoke/doing-tddux-red-invoke-01/prompt.md`, 'One.\n');
  put(`${repo}/evals/tddux/advice-only/suite.json`, '{"backend":"plugin-eval"}');
  put(`${repo}/evals/tddux/advice-only/advice-only-tddux-red/prompt.md`, 'Red.\n');
  put(`${repo}/evals/tddux/advice-only/advice-only-tddux-tpp/prompt.md`, 'Tpp.\n');

  return { repo, setDir: `${root}/${name}/set` };
}

function writeSuites(setDir: string, suites: readonly SuiteSelect[]): void {
  put(`${setDir}/run-set.json`, JSON.stringify({ cells: [{ arm: 'head', ref: zeros, models: { [opus]: 1 }, suites }] }));
}

test('planRuns keeps the suite and case of a run set recorded under the old names as read, and gives the recorded spelling to its run folder and recheck key', () => {
  const { repo, setDir } = renamedRepo('renamed-plan');
  const suite = `doing-${oldRed}`;
  writeSuites(setDir, [{ suite }]);
  put(`${setDir}/recheck.json`, JSON.stringify({ [`head/${opus}/${suite}-02`]: 2 }));

  assert.deepEqual(
    plan(repo, setDir).map((run) => [
      run.runDir.slice(setDir.length + 1),
      run.recorded,
      run.suite.name,
      run.suite.invokeTwin,
      run.caseInfo.name,
      run.caseInfo.dir.slice(repo.length + 1),
      run.caseInfo.body,
    ]),
    [
      [`head/${opus}/${suite}-01/run-1`, { suite, case: `${suite}-01` }, 'doing-tddux-red', 'doing-tddux-red-invoke', 'doing-tddux-red-01', 'evals/tddux/doing-tddux-red/doing-tddux-red-01', 'One.\n'],
      [`head/${opus}/${suite}-02/run-1`, { suite, case: `${suite}-02` }, 'doing-tddux-red', 'doing-tddux-red-invoke', 'doing-tddux-red-02', 'evals/tddux/doing-tddux-red/doing-tddux-red-02', 'Two.\n'],
      [`head/${opus}/${suite}-02/run-2`, { suite, case: `${suite}-02` }, 'doing-tddux-red', 'doing-tddux-red-invoke', 'doing-tddux-red-02', 'evals/tddux/doing-tddux-red/doing-tddux-red-02', 'Two.\n'],
    ],
  );
});

test('planRuns selects the cases of an old run set by their recorded names and tags, and refuses an unknown one', () => {
  const { repo, setDir } = renamedRepo('renamed-select');
  const suite = `doing-${oldRed}`;
  writeSuites(setDir, [{ suite, cases: [`${suite}-02`] }, { suite: `${suite}-invoke`, tags: [] }]);

  assert.deepEqual(
    plan(repo, setDir).map((run) => [run.recorded.case, run.caseInfo.name]),
    [
      [`${suite}-02`, 'doing-tddux-red-02'],
      [`${suite}-invoke-01`, 'doing-tddux-red-invoke-01'],
    ],
  );

  writeSuites(setDir, [{ suite, tags: ['b'] }]);
  assert.deepEqual(
    plan(repo, setDir).map((run) => run.recorded.case),
    [`${suite}-02`],
  );
  writeSuites(setDir, [{ suite, cases: [`${suite}-01`, `${suite}-03`] }]);
  assert.throws(() => plan(repo, setDir), { message: `set: suite ${suite} has no case ${suite}-03` });
});

test('planRuns reads a run set that names no old token as old when a run folder of one of its models has an old case name', () => {
  const { repo, setDir } = renamedRepo('renamed-folders');
  const recordedCases = (): string[] => plan(repo, setDir).map((run) => run.recorded.case);
  writeSuites(setDir, [{ suite: 'advice-only' }]);

  assert.deepEqual(recordedCases(), ['advice-only-tddux-red', 'advice-only-tddux-tpp']);

  mkdirSync(`${setDir}/head/${opus}/advice-only-tddux-red/run-1`, { recursive: true });
  assert.deepEqual(recordedCases(), ['advice-only-tddux-red', 'advice-only-tddux-tpp']);
  mkdirSync(`${setDir}/head/${opus}/advice-only-${oldTpp}/run-1`, { recursive: true });
  assert.deepEqual(recordedCases(), [`advice-only-${oldRed}`, `advice-only-${oldTpp}`]);
  assert.deepEqual(
    plan(repo, setDir).map((run) => run.caseInfo.name),
    ['advice-only-tddux-red', 'advice-only-tddux-tpp'],
  );
});

test('planRuns reads a run set as old when one model has an old run folder and another model has no folder yet', () => {
  const { repo, setDir } = renamedRepo('renamed-one-model');
  put(`${setDir}/run-set.json`, JSON.stringify({ cells: [{ arm: 'head', ref: zeros, models: { [opus]: 1, [sonnet]: 1 }, suites: [{ suite: 'advice-only' }] }] }));
  mkdirSync(`${setDir}/head/${opus}/advice-only-${oldTpp}/run-1`, { recursive: true });

  assert.deepEqual(
    plan(repo, setDir).map((run) => run.recorded.case),
    [`advice-only-${oldRed}`, `advice-only-${oldTpp}`, `advice-only-${oldRed}`, `advice-only-${oldTpp}`],
  );
});

test('planRuns spells the cases of a suite of no one skill the old way when any cell, suite or case of its run set has an old name', () => {
  const { repo, setDir } = renamedRepo('renamed-advice');
  const caseNames = (): string[] => plan(repo, setDir).map((run) => run.recorded.case);
  writeSuites(setDir, [{ suite: 'advice-only', cases: [`advice-only-${oldTpp}`] }]);

  assert.deepEqual(caseNames(), [`advice-only-${oldTpp}`]);

  writeSuites(setDir, [{ suite: `doing-${oldRed}`, cases: [`doing-${oldRed}-01`] }, { suite: 'advice-only' }]);
  assert.deepEqual(caseNames(), [`doing-${oldRed}-01`, `advice-only-${oldRed}`, `advice-only-${oldTpp}`]);
  put(
    `${setDir}/run-set.json`,
    JSON.stringify({
      cells: [
        { arm: 'head', ref: zeros, models: { [opus]: 1 }, suites: [{ suite: 'advice-only', cases: ['advice-only-tddux-red'] }] },
        { arm: 'base', ref: zeros, models: { [opus]: 1 }, suites: [{ suite: `doing-${oldRed}`, cases: [`doing-${oldRed}-02`] }] },
      ],
    }),
  );
  assert.throws(() => plan(repo, setDir), { message: 'set: suite advice-only has no case advice-only-tddux-red' });
  writeSuites(setDir, [{ suite: 'advice-only', cases: ['advice-only-tddux-red', `advice-only-${oldTpp}`] }]);
  assert.throws(() => plan(repo, setDir), { message: 'set: suite advice-only has no case advice-only-tddux-red' });
  writeSuites(setDir, [{ suite: 'doing-tddux-red', cases: ['doing-tddux-red-01'] }, { suite: 'advice-only' }]);
  assert.deepEqual(
    plan(repo, setDir).map((run) => [run.recorded.case, run.recorded.suite, run.caseInfo.name, run.suite.name]),
    [
      ['doing-tddux-red-01', 'doing-tddux-red', 'doing-tddux-red-01', 'doing-tddux-red'],
      ['advice-only-tddux-red', 'advice-only', 'advice-only-tddux-red', 'advice-only'],
      ['advice-only-tddux-tpp', 'advice-only', 'advice-only-tddux-tpp', 'advice-only'],
    ],
  );
});

test('planRuns refuses a run set that names one suite under its old and its current name, since both plan one run folder', () => {
  const { repo, setDir } = renamedRepo('renamed-twice');
  writeSuites(setDir, [{ suite: `doing-${oldRed}` }, { suite: 'doing-tddux-red' }]);

  assert.throws(() => plan(repo, setDir), {
    message: `two plan entries resolve to the run folder ${setDir}/head/${opus}/doing-${oldRed}-01/run-1 (suites doing-${oldRed} and doing-tddux-red); a run folder is paid for once`,
  });
});

// The error planning a committed run set throws, or null when it plans.
function planError(repo: string, dir: string): string | null {
  try {
    planRuns(readRunSet(dir), evalsRoots(repo));

    return null;
  } catch (error) {
    return errorMessage(error);
  }
}

test('every committed run set plans, through the alias table where it was recorded under the old names, except tpp-turns-22.1', () => {
  const repo = join(import.meta.dirname, '..', '..').replaceAll('\\', '/');
  const results = `${repo}/evals/results`;
  const failed = readdirSync(results)
    .filter((name) => existsSync(`${results}/${name}/run-set.json`))
    .flatMap((name) => {
      const error = planError(repo, `${results}/${name}`);

      return error === null ? [] : [{ name, error }];
    });

  assert.deepEqual(
    failed.map(({ name, error }) => [name, /^suite trigger-\S+-turns10: expected one folder with a suite\.json under .*, found 0$/.test(error)]),
    [['tpp-turns-22.1', true]],
  );
});

test('defaultLockMinutes books plugin-eval runs by their concurrency and slim runs one after another', () => {
  const { repo, setDir } = scenario('lock-minutes', { [opus]: 1 });
  const pluginRuns = plan(repo, setDir);
  const [first] = pluginRuns;
  assert.ok(first !== undefined);
  const slimRun: PlannedRun = { ...first, suite: { ...first.suite, backend: 'slim', timeoutMinutes: 20 } };

  assert.deepEqual(
    [defaultLockMinutes([...pluginRuns, slimRun], 3), defaultLockMinutes([...pluginRuns, slimRun], 1), defaultLockMinutes(pluginRuns, 3)],
    [12 + 22, 34 + 22, 12],
  );
});

test('rerun refuses a default booking above 1440 minutes before it sets a run aside or calls the lock', () => {
  const { repo, setDir, env } = scenario('lock-cap', { [opus]: 1 });
  put(`${repo}/evals/tddux/demo/suite.json`, '{"backend":"plugin-eval","timeoutMinutes":1500}');
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-am', 'long timeout']);
  const runDir = `${setDir}/head/${opus}/demo-01/run-1`;
  mkdirSync(`${runDir}/raw`, { recursive: true });
  const lockLog = `${root}/lock-cap/lock.log`;
  const lock = `${root}/lock-cap/fake-lock.ts`;
  put(lock, `import { appendFileSync } from 'node:fs';\nappendFileSync(${JSON.stringify(lockLog)}, process.argv.slice(2).join(' ') + '\\n');\n`);
  const paid = { ...env, _TDDUX_INTERNAL_EVAL_CLAUDE: `${root}/lock-cap/claude.ts` };

  const refused = evalCli(['rerun', setDir, runDir, '--concurrency', '1', '--heavy-lock', lock, '--lock-owner', 'owner'], paid);
  assert.equal(refused.status, 1, refused.output);
  assert.match(refused.output, /1502 minutes.*above 1440.*--lock-minutes/);
  assert.deepEqual([existsSync(`${setDir}/set-aside-1`), existsSync(`${runDir}/raw`), existsSync(lockLog)], [false, true, false]);
});

test('rerun sets its runs aside only once the lock is held, so a refused acquire leaves the run set as it was', () => {
  const { setDir, env } = scenario('lock-refused', { [opus]: 1 });
  const runDir = `${setDir}/head/${opus}/demo-01/run-1`;
  mkdirSync(`${runDir}/raw`, { recursive: true });
  const lock = `${root}/lock-refused/fake-lock.ts`;
  put(lock, "process.exitCode = process.argv[2] === 'acquire' ? 1 : 0;\n");
  const paid = { ...env, _TDDUX_INTERNAL_EVAL_CLAUDE: `${root}/lock-refused/claude.ts` };

  const refused = evalCli(['rerun', setDir, runDir, '--heavy-lock', lock, '--lock-owner', 'owner'], paid);
  assert.equal(refused.status, 1, refused.output);
  assert.match(refused.output, /heavy-lock acquire exited 1/);
  assert.deepEqual([existsSync(`${setDir}/set-aside-1`), existsSync(`${runDir}/raw`)], [false, true]);
});

test('a plugin-eval run still going at twice its suite timeout is stopped and counted as failed, never done', () => {
  const { repo, setDir, env } = scenario('pe-timeout', { [opus]: 1 });
  put(`${repo}/evals/tddux/demo/suite.json`, '{"backend":"plugin-eval","timeoutMinutes":0.02}');
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-am', 'short timeout']);
  put(`${setDir}/run-set.json`, JSON.stringify({ cells: [{ arm: 'head', ref: git(repo, ['rev-parse', 'HEAD']), models: { [opus]: 1 }, suites: [{ suite: 'demo', cases: ['demo-01'] }] }] }));
  const runDir = `${setDir}/head/${opus}/demo-01/run-1`;

  const result = spawnSync(process.execPath, [join(import.meta.dirname, 'eval.ts'), 'run', setDir], {
    encoding: 'utf8',
    env: { ...process.env, ...env, _TDDUX_INTERNAL_EVAL_STUB_HANG_AFTER: '0' },
    timeout: 60_000,
  });
  assert.equal(result.status, 1, `${result.stdout}${result.stderr}`);
  assert.equal(runState(runDir), 'died');
  assert.match(readFileSync(`${runDir}/raw/refused.txt`, 'utf8'), /timed out after 0\.04 min/);
});

test('planRuns refuses a plan in which two entries resolve to one run folder, naming the folder and both suites', () => {
  const { repo, setDir, ref } = scenario('dup', { [opus]: 1 });
  put(
    `${setDir}/run-set.json`,
    JSON.stringify({
      cells: [{ arm: 'head', ref, models: { [opus]: 1 }, suites: [{ suite: 'demo', tags: ['a'] }, { suite: 'demo', tags: ['b'] }] }],
    }),
  );

  assert.throws(() => plan(repo, setDir), (error: Error) => /head\/claude-opus-5-5\/demo-02\/run-1/.test(error.message) && /demo.*demo/.test(error.message));
});

function deadPid(): number {
  return spawnSync(process.execPath, ['-e', '']).pid;
}

function lockPid(dir: string): number {
  return readJson(`${dir}/.lock`, lockSchema).pid;
}

test('acquireRunSetLock refuses while a live process holds the lock and releases it for the next', () => {
  const dir = `${root}/lock-live`;
  mkdirSync(dir, { recursive: true });
  const release = acquireRunSetLock(dir);

  assert.equal(lockPid(dir), process.pid);
  assert.throws(() => acquireRunSetLock(dir), new RegExp(`pid ${String(process.pid)}`));

  release();

  assert.equal(existsSync(`${dir}/.lock`), false);
  acquireRunSetLock(dir)();
});

test('acquireRunSetLock reports a lock whose process is dead and takes it over', () => {
  const dir = `${root}/lock-stale`;
  const dead = deadPid();
  put(`${dir}/.lock`, JSON.stringify({ pid: dead, startedAt: '2026-11-25T00:00:00.000Z' }));
  const release = acquireRunSetLock(dir);

  assert.equal(lockPid(dir), process.pid);

  release();
});

test('acquireRunSetLock prints that it takes over a stale lock, naming the folder and the dead pid', (t) => {
  const dir = `${root}/lock-stale-message`;
  const dead = deadPid();
  put(`${dir}/.lock`, JSON.stringify({ pid: dead }));
  const errors = t.mock.method(console, 'error', () => undefined);

  acquireRunSetLock(dir)();

  assert.deepEqual(
    errors.mock.calls.map((call) => call.arguments),
    [[`stale lock in ${dir} (pid ${String(dead)} is not running); taking it over`]],
  );
});

test('acquireRunSetLock counts a lock held by another user\'s live process as held', () => {
  const dir = `${root}/lock-foreign`;
  // A system process: kill(pid, 0) on it fails with EPERM for a normal user.
  const foreign = process.platform === 'win32' ? 4 : 1;
  put(`${dir}/.lock`, JSON.stringify({ pid: foreign }));

  assert.throws(() => acquireRunSetLock(dir), {
    message: `${dir} is locked by the running process pid ${String(foreign)}; wait for it or stop it first`,
  });
});

test('acquireRunSetLock passes on an error other than an existing lock and takes nothing over', (t) => {
  const errors = t.mock.method(console, 'error', () => undefined);

  assert.throws(() => acquireRunSetLock(`${root}/no-such-folder`), { code: 'ENOENT' });
  assert.equal(errors.mock.callCount(), 0);
});

test('acquireRunSetLock takes over a lock whose pid is not a number or that is not JSON, as one with no pid', (t) => {
  const dir = `${root}/lock-unreadable`;
  const errors = t.mock.method(console, 'error', () => undefined);

  [JSON.stringify({ pid: String(process.pid) }), '{"pid":'].forEach((text) => {
    put(`${dir}/.lock`, text);
    acquireRunSetLock(dir)();
  });

  assert.deepEqual(
    errors.mock.calls.map((call) => call.arguments),
    [[`stale lock in ${dir} (pid null is not running); taking it over`], [`stale lock in ${dir} (pid null is not running); taking it over`]],
  );
});

test('a lock release leaves a lock another process has taken since', () => {
  const dir = `${root}/lock-taken`;
  mkdirSync(dir, { recursive: true });
  const release = acquireRunSetLock(dir);
  put(`${dir}/.lock`, JSON.stringify({ pid: deadPid() }));

  release();

  assert.equal(existsSync(`${dir}/.lock`), true);
});

test('run, resume and rerun refuse while a live process holds the run set lock, and release it afterwards', () => {
  const { repo, setDir, env } = scenario('lock-cli', { [opus]: 1 });
  const runDir = `${setDir}/head/${opus}/demo-01/run-1`;
  put(`${setDir}/.lock`, JSON.stringify({ pid: process.pid, startedAt: '2026-11-25T00:00:00.000Z' }));

  const results = [
    evalCli(['run', setDir], env),
    evalCli(['rerun', setDir, runDir], env),
    evalCli(['resume', setDir, runDir], env),
  ];

  for (const refused of results) {
    assert.equal(refused.status, 1, refused.output);
    assert.match(refused.output, new RegExp(`pid ${String(process.pid)}`));
  }

  assert.equal(stubCalls(env), 0);
  rmSync(`${setDir}/.lock`);

  const ok = evalCli(['run', setDir], env);

  assert.equal(ok.status, 0, ok.output);
  assert.equal(existsSync(`${setDir}/.lock`), false);
  assert.equal(plan(repo, setDir).every((run) => runState(run.runDir) === 'done'), true);
});

test('readRunSet refuses bad names, refs, run counts, keys and records, naming the file', () => {
  const bad = [
    { cells: [{ arm: '../x', ref: zeros, models: { [sonnet]: 1 }, suites: [{ suite: 'demo' }] }] },
    { cells: [{ arm: 'head', ref: 'abc', models: { [sonnet]: 1 }, suites: [{ suite: 'demo' }] }] },
    { cells: [{ arm: 'head', ref: zeros, models: { [sonnet]: 0 }, suites: [{ suite: 'demo' }] }] },
    { cells: [{ arm: 'head', ref: zeros, models: { [sonnet]: 1.5 }, suites: [{ suite: 'demo' }] }] },
    { cells: [{ arm: 'head', ref: zeros, models: { Sonnet: 1 }, suites: [{ suite: 'demo' }] }] },
    { cells: [{ arm: 'head', ref: zeros, models: { [sonnet]: 1 }, suites: [] }] },
    { cells: [{ arm: 'head', ref: zeros, models: { [sonnet]: 1 }, suites: [{ suite: 'demo' }], extra: 1 }] },
    { cells: [], other: 1 },
    { cells: [{ arm: 'head', ref: zeros, models: { [sonnet]: 1 }, suites: [{ suite: 'demo' }] }], record: [{ label: 'x' }] },
    {
      cells: [
        { arm: 'head', ref: zeros, models: { [sonnet]: 1 }, suites: [{ suite: 'demo' }] },
        { arm: 'head', ref: null, models: { [sonnet]: 1 }, suites: [{ suite: 'demo' }] },
      ],
    },
  ];

  assert.deepEqual(
    bad.map((value, index) => {
      const dir = `${root}/bad-${String(index)}`;
      put(`${dir}/run-set.json`, JSON.stringify(value));

      try {
        readRunSet(dir);

        return 'read';
      } catch (error) {
        return error instanceof Error && error.message.includes('run-set.json') ? 'refused' : 'other';
      }
    }),
    bad.map(() => 'refused'),
  );
});

test('readRunSet takes a dotted run set folder name such as pilot-22.1, and refuses one that starts with a dot', () => {
  const value = { cells: [{ arm: 'head', ref: zeros, models: { [sonnet]: 1 }, suites: [{ suite: 'demo' }] }] };
  put(`${root}/pilot-22.1/run-set.json`, JSON.stringify(value));
  put(`${root}/.hidden/run-set.json`, JSON.stringify(value));

  assert.equal(readRunSet(`${root}/pilot-22.1`).name, 'pilot-22.1');
  assert.throws(() => readRunSet(`${root}/.hidden`), /run set name ".hidden" must match/);
});

test('readRunSet reads recorded cells for the reproduction table', () => {
  const dir = `${root}/recorded`;
  const record = {
    label: 'tddux-tpp recall 2026-07',
    cell: 'old',
    model: 'claude-opus-4-8',
    suite: 'trigger-tddux-tpp',
    tags: ['forward'],
    grader: 'skill-fired',
    unit: 'case-fired',
    passed: 13,
    total: 13,
  };
  put(
    `${dir}/run-set.json`,
    JSON.stringify({ cells: [{ arm: 'old', ref: null, models: { 'claude-opus-4-8': 3 }, suites: [{ suite: 'demo' }] }], record: [record] }),
  );

  assert.deepEqual(readRunSet(dir).record, [record]);
});

const cellOk = { arm: 'head', ref: zeros, models: { [sonnet]: 1 }, suites: [{ suite: 'demo' }] };
const recordOk = { label: 'lbl', cell: 'head', model: sonnet, suite: 'demo', grader: 'g', unit: 'run', passed: 1, total: 2 };
let refusalCount = 0;

// The message readRunSet throws for this run-set.json, with the file name it starts with taken off once.
function refusal(value: unknown): string {
  refusalCount += 1;
  const dir = `${root}/refusal-${String(refusalCount)}`;
  const file = `${dir}/run-set.json`;
  put(file, JSON.stringify(value));

  try {
    readRunSet(dir);

    return 'read';
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    return message.startsWith(`${file}: `) ? message.slice(file.length + 2) : message.replace(`${file} `, '');
  }
}

const names = '/^[a-z0-9][a-z0-9-]*$/';

test('readRunSet names the file and what is wrong with each part of run-set.json it refuses', async (t) => {
  const table: [unknown, string][] = [
    [[], 'must be a JSON object'],
    [{}, 'cells must be a non-empty list'],
    [{ cells: [cellOk], record: {} }, 'record must be a list'],
    [{ cells: [cellOk], timing: 'yes' }, 'timing must be true or false'],
    [{ cells: [cellOk], other: 1, more: 2 }, 'unknown keys other, more'],
    [{ cells: [cellOk], other: 1 }, 'unknown keys other'],
    [{ cells: [] }, 'cells must be a non-empty list'],
    [{ cells: ['x'] }, 'cells.0 must be a JSON object'],
    [{ cells: [{ ...cellOk, extra: 1, more: 2 }] }, 'cells.0 unknown keys extra, more'],
    [{ cells: [{ ...cellOk, arm: 1 }] }, 'cells.0.arm must be a string'],
    [{ cells: [{ ...cellOk, arm: '../x' }] }, `cells.0.arm arm name "../x" must match ${names}`],
    [{ cells: [{ ...cellOk, ref: `x${zeros}` }] }, 'cells.0.ref must be a full 40-hex commit or null'],
    [{ cells: [{ ...cellOk, ref: `${zeros}x` }] }, 'cells.0.ref must be a full 40-hex commit or null'],
    [{ cells: [{ ...cellOk, ref: 5 }] }, 'cells.0.ref must be a full 40-hex commit or null'],
    [{ cells: [{ ...cellOk, models: {} }] }, 'cells.0.models must map models to runs per model'],
    [{ cells: [{ ...cellOk, models: [] }] }, 'cells.0.models must map models to runs per model'],
    [{ cells: [{ ...cellOk, models: { [sonnet]: 0 } }] }, `cells.0.models.${sonnet} must be a positive whole number`],
    [{ cells: [{ ...cellOk, models: { [sonnet]: 1.5 } }] }, `cells.0.models.${sonnet} must be a positive whole number`],
    [{ cells: [{ ...cellOk, models: { Sonnet: 1 } }] }, `cells.0.models.Sonnet model name "Sonnet" must match ${names}`],
    [{ cells: [{ ...cellOk, suites: [] }] }, 'cells.0.suites needs at least one suite'],
    [{ cells: [{ ...cellOk, suites: 'demo' }] }, 'cells.0.suites needs at least one suite'],
    [{ cells: [{ ...cellOk, suites: ['demo'] }] }, 'cells.0.suites.0 must be a JSON object'],
    [{ cells: [{ ...cellOk, suites: [{ suite: 1, tags: [1] }] }] }, 'cells.0.suites.0.suite must be a string; cells.0.suites.0.tags.0 must be a list of names'],
    [{ cells: [{ ...cellOk, suites: [{ suite: 'demo', extra: 1, more: 2 }] }] }, 'cells.0.suites.0 unknown keys extra, more'],
    [{ cells: [{ ...cellOk, suites: [{ suite: 'demo', extra: 1 }] }] }, 'cells.0.suites.0 unknown keys extra'],
    [{ cells: [{ ...cellOk, extra: 1 }] }, 'cells.0 unknown keys extra'],
    [{ cells: [{ ...cellOk, suites: [{ suite: 'demo', tags: [1] }] }] }, 'cells.0.suites.0.tags.0 must be a list of names'],
    [{ cells: [{ ...cellOk, suites: [{ suite: 'demo', cases: 'demo-01' }] }] }, 'cells.0.suites.0.cases must be a list of names'],
    [{ cells: [{ ...cellOk, suites: [{ suite: 'demo', cases: [1] }] }] }, 'cells.0.suites.0.cases.0 must be a string'],
    [{ cells: [{ ...cellOk, suites: [{ suite: '../s' }] }] }, `cells.0.suites.0.suite suite name "../s" must match ${names}`],
    [{ cells: [{ ...cellOk, suites: [{ suite: 'demo', cases: ['../c'] }] }] }, `cells.0.suites.0.cases.0 case name "../c" must match ${names}`],
    [{ cells: [cellOk], record: ['x'] }, 'record.0 must be a JSON object'],
    [{ cells: [cellOk], record: [{ ...recordOk, extra: 1 }] }, 'record.0 unknown keys extra'],
    [{ cells: [cellOk], record: [{ ...recordOk, tags: [1] }] }, 'record.0.tags.0 Invalid input: expected string, received number'],
    [{ cells: [cellOk], record: [{ ...recordOk, unit: 'case' }] }, 'record.0.unit Invalid option: expected one of "case-fired"|"case-quiet"|"run"'],
    [{ cells: [cellOk], record: [{ ...recordOk, passed: -1 }] }, 'record.0.passed Too small: expected number to be >=0'],
    [{ cells: [cellOk], record: [{ ...recordOk, passed: 0, total: -1 }] }, 'record.0.total Too small: expected number to be >=0; record.0.passed must not exceed total'],
    [{ cells: [cellOk], record: [{ ...recordOk, passed: '1' }] }, 'record.0.passed Invalid input: expected number, received string'],
    [{ cells: [cellOk], record: [{ ...recordOk, passed: 3 }] }, 'record.0.passed must not exceed total'],
    [{ cells: [cellOk], record: [{ ...recordOk, cell: '../x' }] }, `record.0.cell arm name "../x" must match ${names}`],
    [{ cells: [cellOk], record: [{ ...recordOk, model: 'Opus' }] }, `record.0.model model name "Opus" must match ${names}`],
    [{ cells: [cellOk], record: [{ ...recordOk, suite: '../s' }] }, `record.0.suite suite name "../s" must match ${names}`],
  ];

  await muirTestEach(table)('refuses %j', { parent: t }, (value, message) => {
    assert.equal(refusal(value), message);
  });
});

test('readRunSet reads records of every unit, with no tags and a count of 0, and cells of different arms', () => {
  const record = [
    { ...recordOk, unit: 'case-fired', passed: 0, total: 0 },
    { ...recordOk, unit: 'case-quiet' },
    { ...recordOk, unit: 'run', tags: [] },
  ];
  const dir = `${root}/record-units`;
  put(`${dir}/run-set.json`, JSON.stringify({ cells: [cellOk, { ...cellOk, arm: 'old', ref: null }], record, timing: true }));
  const runSet = readRunSet(dir);

  assert.deepEqual(
    [runSet.cells.map(({ arm }) => arm), runSet.record, runSet.timing],
    [['head', 'old'], record, true],
  );
});

test('readRunSet refuses a run set folder name with a character after the allowed ones', () => {
  put(`${root}/set_x/run-set.json`, JSON.stringify({ cells: [cellOk] }));

  assert.throws(() => readRunSet(`${root}/set_x`), { message: 'run set name "set_x" must match /^[a-z0-9][a-z0-9.-]*$/' });
});

test('forwardSlashes resolves a path and turns its backslashes into slashes', () => {
  assert.equal(forwardSlashes('a\\b').endsWith('/a/b'), true);
});

test('writeResult renames a finished temp file into result.json', () => {
  const runDir = `${root}/write/run-1`;
  mkdirSync(runDir, { recursive: true });
  const result: RunResult = {
    schemaVersion: 1,
    backend: 'slim',
    runSet: 'set',
    arm: 'head',
    ref: null,
    pluginTree: null,
    casesTree: null,
    suite: 'demo',
    case: 'demo-01',
    k: 1,
    requestedModel: sonnet,
    initModel: sonnet,
    modelsUsed: [sonnet],
    claudeCodeVersion: null,
    binary: 'W:/bin/run-slim.ts',
    startedAt: '2026-11-25T00:00:00.000Z',
    seconds: 1,
    turns: 1,
    costUsd: 0,
    judgeCostUsd: 0,
    tokens: { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 },
    maxTurns: false,
    graded: false,
    arms: { with: [], without: null },
  };
  writeResult(runDir, result);

  assert.deepEqual([existsSync(`${runDir}/result.json`), existsSync(`${runDir}/result.json.tmp`)], [true, false]);
  assert.deepEqual(readJson(`${runDir}/result.json`, z.json()), result);

  assert.throws(() => writeResult(runDir, { ...result, costUsd: 9 }), /already has a result/);

  assert.deepEqual(readJson(`${runDir}/result.json`, z.json()), result);
});

test('setAside moves each path into the first free set-aside-<n>, keeping its place below the root', () => {
  const setDir = `${root}/aside`;
  put(`${setDir}/head/m/c/run-1/raw/x.txt`, 'first');
  put(`${setDir}/head/m/c/run-2/raw/x.txt`, 'second');
  setAside(setDir, [`${setDir}/head/m/c/run-1`, `${setDir}/missing`]);
  setAside(setDir, [`${setDir}/head/m/c/run-2`]);

  assert.deepEqual(
    [
      readFileSync(`${setDir}/set-aside-1/head/m/c/run-1/raw/x.txt`, 'utf8'),
      readFileSync(`${setDir}/set-aside-2/head/m/c/run-2/raw/x.txt`, 'utf8'),
      existsSync(`${setDir}/head/m/c/run-1`),
      existsSync(`${setDir}/head/m/c/run-2`),
    ],
    ['first', 'second', false, false],
  );
});

const plannedStub: PlannedRun = {
  runDir: '',
  runSetName: 'set',
  arm: 'head',
  ref: null,
  model: sonnet,
  suite: {
    name: 'demo',
    dir: 'W:/repo/evals/tddux/demo',
    backend: 'plugin-eval',
    ablation: 'none',
    allowTools: [],
    scaffold: false,
    heavy: false,
    allow: null,
    timeoutMinutes: 15,
    invokeTwin: null,
    target: null,
    skill: null,
  },
  caseInfo: { name: 'demo-01', dir: 'W:/repo/evals/tddux/demo/demo-01', tags: [], body: '' },
  recorded: { suite: 'demo', case: 'demo-01' },
  k: 1,
};

test('runAll stops taking new runs after a usage-limit outcome', async () => {
  const answers: Record<string, RunOutcome> = { a: 'done', b: 'limit', c: 'done', d: 'done' };
  const started: string[] = [];
  const outcomes = await runAll(
    ['a', 'b', 'c', 'd'].map((runDir) => ({ ...plannedStub, runDir })),
    1,
    async (run) => {
      started.push(run.runDir);

      return answers[run.runDir] ?? 'failed';
    },
  );

  assert.deepEqual(started, ['a', 'b']);
  assert.deepEqual(
    outcomes.map(({ run, outcome }) => [run.runDir, outcome]),
    [
      ['a', 'done'],
      ['b', 'limit'],
    ],
  );
});

test('runAll counts a start that throws as failed and goes on', async (t) => {
  const errors = t.mock.method(console, 'error', () => undefined);
  const logs = t.mock.method(console, 'log', () => undefined);
  const outcomes = await runAll(
    ['a', 'b'].map((runDir) => ({ ...plannedStub, runDir })),
    2,
    async (run) => {
      if (run.runDir === 'a') {
        throw new Error('spawn went wrong');
      }

      return 'done';
    },
  );

  assert.deepEqual(outcomes.map(({ outcome }) => outcome).sort(), ['done', 'failed']);
  assert.deepEqual(
    [errors.mock.calls.map((call) => call.arguments), logs.mock.calls.map((call) => call.arguments).sort()],
    [[['a: spawn went wrong']], [['a failed'], ['b done']]],
  );
});

test('planRuns plans up to the recheck count for a case listed in recheck.json', () => {
  const { repo, setDir } = scenario('recheck', { [sonnet]: 2, [opus]: 3 });
  put(`${setDir}/recheck.json`, JSON.stringify({ [`head/${opus}/demo-02`]: 5 }));
  const opusRuns = plan(repo, setDir).filter((run) => run.model === opus);

  assert.deepEqual(
    opusRuns.map((run) => `${run.caseInfo.name}/${String(run.k)}`),
    ['demo-01/1', 'demo-01/2', 'demo-01/3', 'demo-02/1', 'demo-02/2', 'demo-02/3', 'demo-02/4', 'demo-02/5'],
  );
});

test('planRuns takes a recheck count of 0 and refuses a recheck.json that is not a map of whole counts, naming the key', () => {
  const { repo, setDir } = scenario('recheck-shape', { [opus]: 1 });
  const file = `${setDir}/recheck.json`;
  const key = `head/${opus}/demo-01`;
  put(file, JSON.stringify({ [key]: 0 }));

  assert.equal(plan(repo, setDir).length, 2);
  assert.deepEqual(
    [[], { [key]: -1 }, { [key]: 1.5 }].map((value) => {
      put(file, JSON.stringify(value));

      try {
        plan(repo, setDir);

        return 'planned';
      } catch (error) {
        return errorMessage(error);
      }
    }),
    [`${file}: must map <arm>/<model>/<case> to a run count`, `${file}: ${key} must be a run count`, `${file}: ${key} must be a run count`],
  );
});

test('planRuns refuses a recheck count above the 5 runs aggregate writes and names the file and the case', async (t) => {
  const { repo, setDir } = scenario('recheck-cap', { [sonnet]: 2, [opus]: 3 });

  await muirTestEach([6, 1e9])('refuses a recheck count of %d', { parent: t }, (runs) => {
    put(`${setDir}/recheck.json`, JSON.stringify({ [`head/${opus}/demo-01`]: 5, [`head/${opus}/demo-02`]: runs }));

    assert.throws(
      () => plan(repo, setDir),
      (error) =>
        error instanceof Error &&
        error.message.includes(`${setDir}/recheck.json`) &&
        error.message.includes(`head/${opus}/demo-02`) &&
        !error.message.includes(`head/${opus}/demo-01`),
    );
  });
});

test('planRuns names every unknown case, every bad recheck entry and every recheck count above 5', () => {
  const { repo, setDir, ref } = scenario('plan-messages', { [opus]: 1 });
  const cell = { arm: 'head', ref, models: { [opus]: 1 }, suites: [{ suite: 'demo' }] };
  put(`${setDir}/run-set.json`, JSON.stringify({ cells: [{ ...cell, suites: [{ suite: 'demo', cases: ['demo-03', 'demo-04'] }] }] }));

  assert.throws(() => plan(repo, setDir), { message: 'set: suite demo has no case demo-03, demo-04' });

  put(`${setDir}/run-set.json`, JSON.stringify({ cells: [cell] }));
  put(`${setDir}/recheck.json`, JSON.stringify({ [`head/${opus}/demo-01`]: 1, [`head/${opus}/demo-02`]: 'x' }));

  assert.throws(() => plan(repo, setDir), { message: `${setDir}/recheck.json: head/${opus}/demo-02 must be a run count` });

  put(`${setDir}/recheck.json`, JSON.stringify({ [`head/${opus}/demo-01`]: 6, [`head/${opus}/demo-02`]: 7 }));

  assert.throws(() => plan(repo, setDir), {
    message: `${setDir}/recheck.json: head/${opus}/demo-01 asks for 6 runs, head/${opus}/demo-02 asks for 7 runs; aggregate lists a case at 5 runs, the most a recheck count may be`,
  });
});

test('run starts only new runs, leaves a died run alone and names it with rerun; rerun sets runs aside; raising n keeps old results', () => {
  const { repo, ref, setDir, env } = scenario('cli', { [sonnet]: 2, [opus]: 2 });
  const all = plan(repo, setDir);
  const at = (model: string, caseName: string, k: number): string => `${setDir}/head/${model}/${caseName}/run-${String(k)}`;
  fakeResult(at(sonnet, 'demo-01', 1));
  fakeResult(at(sonnet, 'demo-02', 1));
  fakeResult(at(opus, 'demo-01', 1));
  const died = at(opus, 'demo-02', 2);
  put(`${died}/raw/started.json`, '{"startedAt":"2026-11-25T00:00:00.000Z"}');

  assert.deepEqual(
    [newRuns(all).length, diedRuns(all).map((run) => run.runDir)],
    [4, [died]],
  );

  const first = evalCli(['run', setDir, '--concurrency', '2'], env);
  assert.equal(first.status, 1, first.output);
  assert.equal(stubCalls(env), 4);
  assert.deepEqual([runState(died), readFileSync(`${died}/raw/started.json`, 'utf8')], ['died', '{"startedAt":"2026-11-25T00:00:00.000Z"}']);
  assert.match(first.output, new RegExp(`rerun .*head/${opus}/demo-02/run-2`));
  assert.equal(diedRuns(all).length, 1);
  assert.equal(all.filter((run) => runState(run.runDir) === 'done').length, 7);

  const refused = evalCli(['rerun', setDir, `head/${sonnet}/demo-01/run-1`], env);
  assert.equal(refused.status, 1, refused.output);
  assert.match(refused.output, /has a result/);
  assert.equal(stubCalls(env), 4);

  const unknown = evalCli(['rerun', setDir, `head/${sonnet}/demo-09/run-1`], env);
  assert.equal(unknown.status, 1, unknown.output);
  assert.match(unknown.output, /not planned runs/);

  const rerun = evalCli(['rerun', setDir, `head/${opus}/demo-02/run-2`], env);
  assert.equal(rerun.status, 0, rerun.output);
  assert.deepEqual(
    [existsSync(`${setDir}/set-aside-1/head/${opus}/demo-02/run-2/raw/started.json`), runState(died)],
    [true, 'done'],
  );

  rmSync(resultPath(at(sonnet, 'demo-02', 2)));
  const second = evalCli(['rerun', setDir, at(sonnet, 'demo-02', 2)], env);
  assert.equal(second.status, 0, second.output);
  assert.equal(existsSync(`${setDir}/set-aside-2/head/${sonnet}/demo-02/run-2/raw`), true);

  const before = all.map((run) => statSync(resultPath(run.runDir)).mtimeMs);
  writeRunSet(setDir, ref, { [sonnet]: 3, [opus]: 2 });
  const raised = plan(repo, setDir);
  assert.deepEqual(
    newRuns(raised).map((run) => run.runDir),
    [at(sonnet, 'demo-01', 3), at(sonnet, 'demo-02', 3)],
  );
  const third = evalCli(['run', setDir], env);
  assert.equal(third.status, 0, third.output);
  assert.deepEqual(
    all.map((run) => statSync(resultPath(run.runDir)).mtimeMs),
    before,
  );
  assert.equal(raised.filter((run) => runState(run.runDir) === 'done').length, 10);

  const nothing = evalCli(['run', setDir], env);
  assert.equal(nothing.status, 0, nothing.output);
  assert.match(nothing.output, /every run of set has a result/);
});
