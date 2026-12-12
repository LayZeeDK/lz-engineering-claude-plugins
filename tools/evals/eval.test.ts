import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { z } from 'zod';

import { backendLabels, harnessRoots } from './eval.ts';
import { projectFolder } from './grade.ts';
import { jsonLines, readJson } from './guards.ts';
import { oldName } from './names.ts';
import { resultSchema } from './run-set.ts';
import { slimStartedSchema } from './slim.ts';
import { caseTarget, casesTree, git, pluginTree } from './stage.ts';

// One line of the lock tool's call log: its argv.
const argvSchema = z.array(z.string());
// A result.json's verdicts as written, with no key dropped and no default filled in.
const writtenArmsSchema = z.object({ arms: z.json() });

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-cli-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

// A repository whose one commit holds a minimal plugin and the demo plugin-eval suite; gives back that commit.
function demoRepo(repo: string): string {
  mkdirSync(repo, { recursive: true });
  git(repo, ['init', '-q']);
  put(`${repo}/plugins/tddux/.claude-plugin/plugin.json`, '{"name":"tddux"}\n');
  put(`${repo}/evals/tddux/demo/suite.json`, '{"backend":"plugin-eval"}\n');
  put(`${repo}/evals/tddux/demo/demo-01/prompt.md`, '---\ntags: [demo]\n---\n\nSay hello.\n');
  put(`${repo}/evals/tddux/demo/demo-01/graders/stub.md`, '---\ntype: regex\npattern: hello\n---\n');
  git(repo, ['add', '-A']);
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'demo']);

  return git(repo, ['rev-parse', 'HEAD']);
}

function evalCli(args: readonly string[], env: NodeJS.ProcessEnv): { status: number | null; output: string } {
  const result = spawnSync(process.execPath, [join(import.meta.dirname, 'eval.ts'), ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });

  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

function argvLines(stubDir: string): number {
  return readFileSync(`${stubDir}/argv.jsonl`, 'utf8').split('\n').filter((line) => line !== '').length;
}

function outputLines(output: string): string[] {
  return output.split(/\r?\n/);
}

// Node.js prints an uncaught error's source line above its message, and that line holds the original text of a
// mutated message too; so a test matches the message on its own `Error: ` line.
function errorLine(output: string): string {
  return outputLines(output).find((line) => line.startsWith('Error: ')) ?? '';
}

interface StubScenario {
  readonly repo: string;
  readonly sha: string;
  readonly setDir: string;
  readonly stubDir: string;
  readonly env: NodeJS.ProcessEnv;
}

// demoRepo plus a slim suite `sl` without a template, committed; every path the stubs write is below `base`.
function stubScenario(base: string, slimSuite = '{"backend":"slim"}'): StubScenario {
  const repo = `${base}/repo`;
  demoRepo(repo);
  put(`${repo}/evals/tddux-apply/sl/suite.json`, `${slimSuite}\n`);
  put(`${repo}/evals/tddux-apply/sl/sl-01/prompt.md`, 'Apply it.\n');
  git(repo, ['add', '-A']);
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'slim suite']);
  const stub = join(import.meta.dirname, 'stubs.ts');

  return {
    repo,
    sha: git(repo, ['rev-parse', 'HEAD']),
    setDir: `${base}/set`,
    stubDir: `${base}/stub`,
    env: {
      _TDDUX_INTERNAL_EVAL_REPO: repo,
      _TDDUX_INTERNAL_EVAL_CLAUDE: stub,
      _TDDUX_INTERNAL_EVAL_RUN_SLIM: stub,
      _TDDUX_INTERNAL_EVAL_STAGE_ROOT: `${base}/stage`,
      _TDDUX_INTERNAL_EVAL_SLIM_ROOT: `${base}/slim`,
      _TDDUX_INTERNAL_EVAL_PROJECTS_DIR: `${base}/projects`,
      _TDDUX_INTERNAL_EVAL_STUB_DIR: `${base}/stub`,
    },
  };
}

function writeRunSet(setDir: string, ref: string | null, models: Record<string, number>, suites: readonly unknown[]): void {
  put(`${setDir}/run-set.json`, JSON.stringify({ cells: [{ arm: 'head', ref, models, suites }] }));
}

test('one plugin-eval run goes from run-set.json to result.json and RESULTS.md, and a second run starts nothing', () => {
  const repo = `${root}/repo`;
  const stageRoot = `${root}/stage`;
  const stubDir = `${root}/stub`;
  const setDir = `${root}/sets/tracer`;
  const sha = demoRepo(repo);
  put(
    `${setDir}/run-set.json`,
    JSON.stringify({ cells: [{ arm: 'head', ref: sha, models: { 'claude-sonnet-5-5': 1 }, suites: [{ suite: 'demo' }] }] }),
  );
  const env = {
    _TDDUX_INTERNAL_EVAL_REPO: repo,
    _TDDUX_INTERNAL_EVAL_STAGE_ROOT: stageRoot,
    _TDDUX_INTERNAL_EVAL_CLAUDE: join(import.meta.dirname, 'stubs.ts'),
    _TDDUX_INTERNAL_EVAL_STUB_DIR: stubDir,
  };

  const first = evalCli(['run', setDir], env);
  assert.equal(first.status, 0, first.output);
  assert.match(first.output, /^eval pid \d+/);
  const resultFile = `${setDir}/head/claude-sonnet-5-5/demo-01/run-1/result.json`;
  const result = readJson(resultFile, resultSchema);
  assert.deepEqual(
    [result.requestedModel, result.initModel, readJson(resultFile, writtenArmsSchema)],
    ['claude-sonnet-5-5', 'claude-sonnet-5-5', { arms: { with: [{ name: 'stub', passed: true, scored: true }], without: null } }],
  );
  assert.deepEqual([result.pluginTree, result.casesTree], [pluginTree(repo, sha), casesTree(repo)]);
  assert.ok(existsSync(`${setDir}/head/claude-sonnet-5-5/demo-01/run-1/raw/trace-with.jsonl`));
  const target = readFileSync(`${stubDir}/argv.jsonl`, 'utf8');
  assert.ok(target.includes(caseTarget(stageRoot, sha, casesTree(repo))), target);
  assert.ok(existsSync(`${caseTarget(stageRoot, sha, casesTree(repo))}/evals/demo-01/prompt.md`));

  const second = evalCli(['run', setDir], env);
  assert.equal(second.status, 0, second.output);
  assert.equal(argvLines(stubDir), 1);

  const allowed = evalCli(['aggregate', setDir, '--allow-stub'], env);
  assert.equal(allowed.status, 0, allowed.output);
  // Every case passed, so none needs more runs and no recheck.json is written.
  assert.equal(existsSync(`${setDir}/recheck.json`), false);
  const results = readFileSync(`${setDir}/RESULTS.md`, 'utf8');
  assert.match(results, /\| demo \| with \| claude-sonnet-5-5 \| stub \| 1\/1 \|/);
  assert.doesNotMatch(results, /[/\\](?:tmp|Temp|sets)[/\\]/i);

  const refused = evalCli(['aggregate', setDir], env);
  assert.equal(refused.status, 1, refused.output);
  assert.match(refused.output, /dry-run stub/);

  // The stub passes every grader, but its trace replies "stub reply", so the model fails the `hello` regex.
  const crosscheck = evalCli(['crosscheck', setDir], env);
  assert.equal(crosscheck.status, 1, crosscheck.output);
  assert.match(crosscheck.output, /disagree: demo-01 head\/claude-sonnet-5-5\/demo-01\/run-1 with stub: CLI true, model false/);
  assert.match(crosscheck.output, /crosscheck: 0 agree, 1 disagree, 0 unchecked/);
});

test('run refuses an uncommitted case before it stages or spawns anything', () => {
  const repo = `${root}/dirty`;
  const stageRoot = `${root}/dirty-stage`;
  const stubDir = `${root}/dirty-stub`;
  const setDir = `${root}/sets/dirty`;
  const sha = demoRepo(repo);
  put(`${repo}/evals/tddux/demo/demo-02/prompt.md`, 'Not committed.\n');
  put(
    `${setDir}/run-set.json`,
    JSON.stringify({ cells: [{ arm: 'head', ref: sha, models: { 'claude-sonnet-5-5': 1 }, suites: [{ suite: 'demo' }] }] }),
  );
  const env = { _TDDUX_INTERNAL_EVAL_REPO: repo, _TDDUX_INTERNAL_EVAL_STAGE_ROOT: stageRoot, _TDDUX_INTERNAL_EVAL_CLAUDE: join(import.meta.dirname, 'stubs.ts'), _TDDUX_INTERNAL_EVAL_STUB_DIR: stubDir };

  const refused = evalCli(['run', setDir], env);
  assert.equal(refused.status, 1, refused.output);
  const lines = outputLines(refused.output);
  const message = lines.indexOf('Error: commit the cases first; uncommitted under evals/:');
  assert.deepEqual(lines.slice(message, message + 2), ['Error: commit the cases first; uncommitted under evals/:', '?? evals/tddux/demo/demo-02/']);
  assert.deepEqual([existsSync(`${stubDir}/argv.jsonl`), existsSync(stageRoot), existsSync(`${setDir}/head`)], [false, false, false]);
});

test('a slim run starts in a copy of its suite template, after its case scaffold ran there', () => {
  const base = `${root}/slim-template`;
  const clone = `${base}/clones/demo/kata`;
  mkdirSync(clone, { recursive: true });
  git(clone, ['init', '-q']);
  put(`${clone}/ts/package.json`, '{"name":"kata","version":"1.0.0","private":true}\n');
  put(`${clone}/ts/.gitignore`, 'node_modules\npackage-lock.json\n');
  git(clone, ['add', '-A']);
  git(clone, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'kata']);
  const lock = '{"name":"kata","version":"1.0.0","lockfileVersion":3,"requires":true,"packages":{"":{"name":"kata","version":"1.0.0"}}}\n';
  put(`${clone}/ts/package-lock.json`, lock);
  const repo = `${base}/repo`;
  const sha = demoRepo(repo);
  put(
    `${repo}/evals/tddux-apply/templates.json`,
    JSON.stringify({
      kata: {
        clone: 'demo/kata',
        commit: git(clone, ['rev-parse', 'HEAD']),
        subdir: 'ts',
        lockfile: { path: 'ts/package-lock.json', sha256: createHash('sha256').update(lock).digest('hex') },
        arm: null,
        overlay: null,
        red: null,
      },
    }),
  );
  put(`${repo}/evals/tddux-apply/apply/suite.json`, '{"backend":"slim","target":"kata"}\n');
  put(`${repo}/evals/tddux-apply/apply/apply-01/prompt.md`, 'Make it pass.\n');
  put(`${repo}/evals/tddux-apply/apply/apply-01/case.yaml`, 'name: apply-01\ncontext:\n  scaffold_script: scaffold.sh\n');
  put(`${repo}/evals/tddux-apply/apply/apply-01/scaffold.sh`, 'echo scaffolded > scaffolded.txt\n');
  git(repo, ['add', '-A']);
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'slim case']);
  const setDir = `${base}/set`;
  put(
    `${setDir}/run-set.json`,
    JSON.stringify({ cells: [{ arm: 'head', ref: sha, models: { 'claude-sonnet-5-5': 1 }, suites: [{ suite: 'apply' }] }] }),
  );
  const env = {
    _TDDUX_INTERNAL_EVAL_REPO: repo,
    _TDDUX_INTERNAL_EVAL_STAGE_ROOT: `${base}/stage`,
    _TDDUX_INTERNAL_EVAL_SLIM_ROOT: `${base}/slim`,
    _TDDUX_INTERNAL_EVAL_CLONES: `${base}/clones`,
    _TDDUX_INTERNAL_EVAL_RUN_SLIM: join(import.meta.dirname, 'stubs.ts'),
    _TDDUX_INTERNAL_EVAL_PROJECTS_DIR: `${base}/projects`,
    _TDDUX_INTERNAL_EVAL_STUB_DIR: `${base}/stub`,
  };

  const ran = evalCli(['run', setDir], env);
  assert.equal(ran.status, 0, ran.output);
  const runDir = `${setDir}/head/claude-sonnet-5-5/apply-01/run-1`;
  const { cwd } = readJson(`${runDir}/raw/started.json`, slimStartedSchema);
  assert.equal(readFileSync(`${cwd}/package.json`, 'utf8'), '{"name":"kata","version":"1.0.0","private":true}\n');
  assert.equal(readFileSync(`${cwd}/scaffolded.txt`, 'utf8').trim(), 'scaffolded');
  // npm ci of a lockfile without packages makes no node_modules; the lockfile itself is copied in.
  assert.equal(readFileSync(`${cwd}/package-lock.json`, 'utf8'), lock);
  assert.equal(git(cwd, ['rev-parse', 'HEAD^{tree}']), git(clone, ['rev-parse', 'HEAD:ts']));
  const result = readJson(`${runDir}/result.json`, resultSchema);
  assert.deepEqual([result.backend, result.graded, result.pluginTree], ['slim', true, pluginTree(repo, sha)]);

  // `template` prints the folder of the template the run built, and refuses a name a folder cannot carry.
  const built = evalCli(['template', 'kata'], env);
  const [folder = ''] = outputLines(built.output);
  assert.deepEqual([built.status, folder.startsWith(`${base}/slim/templates/kata-`), existsSync(`${folder}/package.json`)], [0, true, true]);
  const badName = evalCli(['template', 'Kata'], env);
  assert.deepEqual([badName.status, errorLine(badName.output)], [1, 'Error: template name "Kata" must match /^[a-z0-9][a-z0-9-]*$/']);
});

test('a paid run books the heavy lock for a plugin-eval suite, not timing-sensitive by default, and refuses before any spawn without it', () => {
  const repo = `${root}/paid`;
  const stubDir = `${root}/paid-stub`;
  const setDir = `${root}/sets/paid`;
  const sha = demoRepo(repo);
  put(
    `${setDir}/run-set.json`,
    JSON.stringify({ cells: [{ arm: 'head', ref: sha, models: { 'claude-sonnet-5-5': 1 }, suites: [{ suite: 'demo' }] }] }),
  );
  // Any backend but the stub counts as paid; this one hands its arguments on to the stub.
  const claude = `${root}/paid-claude.ts`;
  const stub = join(import.meta.dirname, 'stubs.ts');
  put(
    claude,
    `import { spawnSync } from 'node:child_process';\nconst ran = spawnSync(process.execPath, [${JSON.stringify(stub)}, ...process.argv.slice(2)], { stdio: 'inherit' });\nprocess.exit(ran.status ?? 1);\n`,
  );
  const log = `${root}/paid-lock.jsonl`;
  const lock = `${root}/paid-lock.ts`;
  put(lock, `import { appendFileSync } from 'node:fs';\nappendFileSync(${JSON.stringify(log)}, JSON.stringify(process.argv.slice(2)) + '\\n');\n`);
  const env = { _TDDUX_INTERNAL_EVAL_REPO: repo, _TDDUX_INTERNAL_EVAL_STAGE_ROOT: `${root}/paid-stage`, _TDDUX_INTERNAL_EVAL_CLAUDE: claude, _TDDUX_INTERNAL_EVAL_STUB_DIR: stubDir };

  const refused = evalCli(['run', setDir], env);
  assert.equal(refused.status, 1, refused.output);
  assert.match(refused.output, /pass --heavy-lock <path to heavy-lock\.ts>/);
  assert.equal(existsSync(`${stubDir}/argv.jsonl`), false);

  const noOwner = evalCli(['run', setDir, '--heavy-lock', lock], env);
  assert.equal(noOwner.status, 1, noOwner.output);
  assert.match(noOwner.output, /pass --lock-owner <name>/);
  assert.deepEqual([existsSync(`${stubDir}/argv.jsonl`), existsSync(log)], [false, false]);

  const locked = ['--heavy-lock', lock, '--lock-owner', 'eval-test'];
  const badMinutes = evalCli(['run', setDir, ...locked, '--lock-minutes', '1441'], env);
  assert.equal(badMinutes.status, 1, badMinutes.output);
  assert.match(badMinutes.output, /--lock-minutes must be a whole number from 1 to 1440/);
  assert.equal(existsSync(log), false);

  const ran = evalCli(['run', setDir, ...locked, '--lock-minutes', '7', '--lock-note', 'part 1 of 3'], env);
  assert.equal(ran.status, 0, ran.output);
  assert.equal(argvLines(stubDir), 1);
  const calls = jsonLines(readFileSync(log, 'utf8'), argvSchema);
  assert.deepEqual(
    calls.map((call) => [call[0], call.includes('--timing'), call.includes('--minutes') ? call[call.indexOf('--minutes') + 1] : null]),
    [['wait', false, '7'], ['acquire', false, '7'], ['release', false, null]],
  );
  const acquired = calls[1] ?? [];
  assert.match(String(acquired[acquired.indexOf('--task') + 1]), /^tddux eval .*\(part 1 of 3\)$/);
  assert.equal(acquired[acquired.indexOf('--owner') + 1], 'eval-test');
  assert.deepEqual(calls[2], ['release', '--owner', 'eval-test']);
});

test('a paid run of a run set that sets timing books a timing-sensitive slot', () => {
  const repo = `${root}/paid-timing`;
  const setDir = `${root}/sets/paid-timing`;
  const sha = demoRepo(repo);
  put(
    `${setDir}/run-set.json`,
    JSON.stringify({ timing: true, cells: [{ arm: 'head', ref: sha, models: { 'claude-sonnet-5-5': 1 }, suites: [{ suite: 'demo' }] }] }),
  );
  const claude = `${root}/paid-timing-claude.ts`;
  const stub = join(import.meta.dirname, 'stubs.ts');
  put(
    claude,
    `import { spawnSync } from 'node:child_process';\nconst ran = spawnSync(process.execPath, [${JSON.stringify(stub)}, ...process.argv.slice(2)], { stdio: 'inherit' });\nprocess.exit(ran.status ?? 1);\n`,
  );
  const log = `${root}/paid-timing-lock.jsonl`;
  const lock = `${root}/paid-timing-lock.ts`;
  put(lock, `import { appendFileSync } from 'node:fs';\nappendFileSync(${JSON.stringify(log)}, JSON.stringify(process.argv.slice(2)) + '\\n');\n`);
  const env = {
    _TDDUX_INTERNAL_EVAL_REPO: repo,
    _TDDUX_INTERNAL_EVAL_STAGE_ROOT: `${root}/paid-timing-stage`,
    _TDDUX_INTERNAL_EVAL_CLAUDE: claude,
    _TDDUX_INTERNAL_EVAL_STUB_DIR: `${root}/paid-timing-stub`,
  };

  const ran = evalCli(['run', setDir, '--heavy-lock', lock, '--lock-owner', 'eval-test', '--lock-minutes', '7'], env);
  assert.equal(ran.status, 0, ran.output);
  const calls = jsonLines(readFileSync(log, 'utf8'), argvSchema);
  assert.deepEqual(
    calls.map((call) => [call[0], call.includes('--timing')]),
    [['wait', false], ['acquire', true], ['release', false]],
  );
  // Without --lock-note the task ends at its own text.
  const acquired = calls[1] ?? [];
  assert.equal(
    acquired[acquired.indexOf('--task') + 1],
    'tddux eval paid-timing: 1 plugin eval runs, 3 at a time, then 0 slim claude -p runs, one at a time',
  );
});

test('stage prints the case target of a ref for the committed cases, and a ref that is no commit fails', () => {
  const repo = `${root}/stage-cli`;
  const stageRoot = `${root}/stage-cli-out`;
  const sha = demoRepo(repo);
  const env = { _TDDUX_INTERNAL_EVAL_REPO: repo, _TDDUX_INTERNAL_EVAL_STAGE_ROOT: stageRoot };

  const staged = evalCli(['stage', 'HEAD'], env);
  assert.equal(staged.status, 0, staged.output);
  assert.equal(staged.output.trim(), caseTarget(stageRoot, sha, casesTree(repo)));
  assert.ok(existsSync(`${staged.output.trim()}/evals/demo-01/prompt.md`));

  const missing = evalCli(['stage', 'no-such-ref'], env);
  assert.equal(missing.status, 1, missing.output);
  assert.match(missing.output, /no-such-ref names no commit/);
});

test('a command line the harness cannot read prints a usage line that names every command with the flags it reads', () => {
  const { status, output } = evalCli([], {});
  const line = output.split('\n').find((text) => text.includes('usage: eval.ts ')) ?? '';
  const [commands = '', shared = ''] = line.slice(line.indexOf('usage: eval.ts ') + 'usage: eval.ts '.length).split('; ');

  assert.equal(status, 1, output);
  assert.deepEqual(commands.split(' | '), [
    'run <run set dir> [--concurrency 3]',
    'rerun <run set dir> <run dir>... [--concurrency 3]',
    'resume <run set dir> <run dir>...',
    'aggregate <run set dir> [--allow-stub]',
    'crosscheck <run set dir>',
    'stage <ref>',
    'template <name>',
  ]);
  assert.equal(
    shared.trim(),
    'run, rerun and resume also take [--heavy-lock <path>] [--lock-owner <name>] [--lock-minutes <1-1440>] [--lock-note <text>]',
  );
});

// git status, which the uncommitted-case refusal reads, leaves ignored files out; the stage holds only committed cases.
test('crosscheck exits 0 when the model agrees on every run, and 1 naming a run it could not check', () => {
  const s = stubScenario(`${root}/crosscheck`);
  // The stub trace replies "stub reply", so a `stub` regex passes for the CLI and the model alike.
  put(`${s.repo}/evals/tddux/demo/demo-01/graders/stub.md`, '---\ntype: regex\npattern: stub\n---\n');
  git(s.repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-am', 'stub grader']);
  writeRunSet(s.setDir, git(s.repo, ['rev-parse', 'HEAD']), { 'claude-sonnet-5-5': 1, 'claude-opus-5-5': 1 }, [{ suite: 'demo' }]);
  assert.equal(evalCli(['run', s.setDir], s.env).status, 0);

  const agreed = evalCli(['crosscheck', s.setDir], s.env);
  assert.deepEqual([agreed.status, outputLines(agreed.output).filter((line) => line !== '')], [0, ['crosscheck: 2 agree, 0 disagree, 0 unchecked']]);

  // The refusal comes after the run set lock is taken; the lock is released on that exit too.
  const redo = evalCli(['rerun', s.setDir, 'head/claude-sonnet-5-5/demo-01/run-1', 'head/claude-opus-5-5/demo-01/run-1'], s.env);
  assert.deepEqual(
    [redo.status, errorLine(redo.output), existsSync(`${s.setDir}/.lock`)],
    [1, 'Error: each of these runs has a result, which rerun never replaces: head/claude-sonnet-5-5/demo-01/run-1, head/claude-opus-5-5/demo-01/run-1', false],
  );

  const trace = `${s.setDir}/head/claude-opus-5-5/demo-01/run-1/raw/trace-with.jsonl`;
  rmSync(trace);
  const unchecked = evalCli(['crosscheck', s.setDir], s.env);
  assert.deepEqual(
    [unchecked.status, outputLines(unchecked.output).filter((line) => line !== '')],
    // evalCli puts stdout before stderr.
    [1, ['crosscheck: 1 agree, 0 disagree, 1 unchecked', `unchecked: head/claude-opus-5-5/demo-01/run-1: with: no copied trace ${trace}`]],
  );
});

test('backendLabels names each backend of the runs once, in the order they first appear', () => {
  const run = (backend: 'plugin-eval' | 'slim'): { suite: { backend: 'plugin-eval' | 'slim' } } => ({ suite: { backend } });

  assert.deepEqual(
    [backendLabels([run('slim')]), backendLabels([run('plugin-eval'), run('slim'), run('plugin-eval')])],
    ['slim claude -p', 'plugin eval and slim claude -p'],
  );
});

test('a stub run of a heavy plugin-eval suite books no heavy lock: only a slim suite books it for being heavy', () => {
  const s = stubScenario(`${root}/heavy-plugin`);
  put(`${s.repo}/evals/tddux/demo/suite.json`, '{"backend":"plugin-eval","heavy":true}\n');
  git(s.repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-am', 'heavy']);
  writeRunSet(s.setDir, git(s.repo, ['rev-parse', 'HEAD']), { 'claude-sonnet-5-5': 1 }, [{ suite: 'demo' }]);

  const ran = evalCli(['run', s.setDir], s.env);
  assert.deepEqual([ran.status, existsSync(`${s.setDir}/head/claude-sonnet-5-5/demo-01/run-1/result.json`)], [0, true]);
});

test('harnessRoots takes each folder from its environment variable, else from its default', () => {
  const set = {
    _TDDUX_INTERNAL_EVAL_STAGE_ROOT: 'stage',
    _TDDUX_INTERNAL_EVAL_SLIM_ROOT: 'slim',
    _TDDUX_INTERNAL_EVAL_CLONES: 'clones',
    _TDDUX_INTERNAL_EVAL_PROJECTS_DIR: 'projects',
  };

  assert.deepEqual(
    [harnessRoots({}, '/repo'), harnessRoots(set, '/repo')],
    [
      { stageRoot: '/repo/dist/eval', slimRoot: 'D:/tmp/slim-claude-p', clonesRoot: 'D:/projects/github', projectsDir: join(homedir(), '.claude/projects') },
      { stageRoot: 'stage', slimRoot: 'slim', clonesRoot: 'clones', projectsDir: 'projects' },
    ],
  );
});

test('run refuses plugin-eval runs of a case the stage lacks, naming each missing case once, before any spawn', () => {
  const repo = `${root}/missing`;
  const stubDir = `${root}/missing-stub`;
  const setDir = `${root}/sets/missing`;
  demoRepo(repo);
  put(`${repo}/evals/tddux/demo/.gitignore`, 'demo-02/\ndemo-03/\n');
  git(repo, ['add', '-A']);
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'ignore']);

  for (const name of ['demo-02', 'demo-03']) {
    put(`${repo}/evals/tddux/demo/${name}/prompt.md`, 'Say hello.\n');
  }

  writeRunSet(setDir, git(repo, ['rev-parse', 'HEAD']), { 'claude-sonnet-5-5': 2 }, [{ suite: 'demo' }]);
  const env = {
    _TDDUX_INTERNAL_EVAL_REPO: repo,
    _TDDUX_INTERNAL_EVAL_STAGE_ROOT: `${root}/missing-stage`,
    _TDDUX_INTERNAL_EVAL_CLAUDE: join(import.meta.dirname, 'stubs.ts'),
    _TDDUX_INTERNAL_EVAL_STUB_DIR: stubDir,
  };

  const refused = evalCli(['run', setDir], env);
  assert.deepEqual(
    [refused.status, errorLine(refused.output), existsSync(`${stubDir}/argv.jsonl`)],
    [1, 'Error: not in the staged cases (commit them): demo-02, demo-03', false],
  );

  // One run of one missing case is refused too.
  const oneDir = `${root}/sets/missing-one`;
  writeRunSet(oneDir, git(repo, ['rev-parse', 'HEAD']), { 'claude-sonnet-5-5': 1 }, [{ suite: 'demo', cases: ['demo-02'] }]);
  const one = evalCli(['run', oneDir], env);
  assert.deepEqual([one.status, errorLine(one.output)], [1, 'Error: not in the staged cases (commit them): demo-02']);
});

test('run refuses new plugin-eval runs of a run set recorded under the old names, naming each case once, before it stages or spawns', () => {
  const repo = `${root}/renamed`;
  const stubDir = `${root}/renamed-stub`;
  const stageRoot = `${root}/renamed-stage`;
  const setDir = `${root}/sets/renamed`;
  demoRepo(repo);
  put(`${repo}/evals/tddux/advice-only/suite.json`, '{"backend":"plugin-eval"}\n');
  put(`${repo}/evals/tddux/advice-only/advice-only-tddux-red/prompt.md`, 'Red.\n');
  put(`${repo}/evals/tddux/advice-only/advice-only-tddux-tpp/prompt.md`, 'Tpp.\n');
  git(repo, ['add', '-A']);
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'advice']);
  const recorded = oldName('advice-only-tddux-red');
  const recordedTpp = oldName('advice-only-tddux-tpp');
  writeRunSet(setDir, git(repo, ['rev-parse', 'HEAD']), { 'claude-sonnet-5-5': 2 }, [{ suite: 'advice-only' }]);
  mkdirSync(`${setDir}/head/claude-sonnet-5-5/${recorded}`, { recursive: true });
  const env = {
    _TDDUX_INTERNAL_EVAL_REPO: repo,
    _TDDUX_INTERNAL_EVAL_STAGE_ROOT: stageRoot,
    _TDDUX_INTERNAL_EVAL_CLAUDE: join(import.meta.dirname, 'stubs.ts'),
    _TDDUX_INTERNAL_EVAL_STUB_DIR: stubDir,
  };

  const refused = evalCli(['run', setDir], env);
  assert.deepEqual(
    [refused.status, errorLine(refused.output), existsSync(stageRoot), existsSync(`${stubDir}/argv.jsonl`)],
    [1, `Error: the run set was recorded under the old suite and case names and takes no new plugin-eval runs: ${recorded}, ${recordedTpp}`, false, false],
  );

  // One run of one case is refused too.
  const oneDir = `${root}/sets/renamed-one`;
  writeRunSet(oneDir, git(repo, ['rev-parse', 'HEAD']), { 'claude-sonnet-5-5': 1 }, [{ suite: 'advice-only', cases: [recorded] }]);
  const one = evalCli(['run', oneDir], env);
  assert.deepEqual(
    [one.status, errorLine(one.output), existsSync(stageRoot)],
    [1, `Error: the run set was recorded under the old suite and case names and takes no new plugin-eval runs: ${recorded}`, false],
  );
});

test('a cell without a ref runs its slim suite with no plugin and stages nothing', () => {
  const s = stubScenario(`${root}/no-ref`);
  writeRunSet(s.setDir, null, { 'claude-sonnet-5-5': 1 }, [{ suite: 'sl' }]);

  const ran = evalCli(['run', s.setDir], s.env);
  const result = readJson(`${s.setDir}/head/claude-sonnet-5-5/sl-01/run-1/result.json`, resultSchema);
  assert.deepEqual([ran.status, result.pluginTree, existsSync(`${root}/no-ref/stage`)], [0, null, false]);
});

test('a slim suite of a run set recorded under the old names still runs, and its result keeps the recorded names', () => {
  const s = stubScenario(`${root}/renamed-slim`);
  put(`${s.repo}/evals/tddux-apply/sl/sl-tddux-red/prompt.md`, 'Apply it.\n');
  git(s.repo, ['add', '-A']);
  git(s.repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'renamed case']);
  const recorded = oldName('sl-tddux-red');
  writeRunSet(s.setDir, null, { 'claude-sonnet-5-5': 1 }, [{ suite: 'sl', cases: [recorded] }]);

  const ran = evalCli(['run', s.setDir], s.env);
  const result = readJson(`${s.setDir}/head/claude-sonnet-5-5/${recorded}/run-1/result.json`, resultSchema);
  assert.deepEqual([ran.status, result.suite, result.case], [0, 'sl', recorded]);
});

test('a run that fails is named with where its reason is, without the usage-limit advice', () => {
  const s = stubScenario(`${root}/failed`);
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 1 }, [{ suite: 'demo' }]);
  // A new run's folder may already hold a file; only rerun sets folders aside.
  const runDir = `${s.setDir}/head/claude-sonnet-5-5/demo-01/run-1`;
  put(`${runDir}/notes.txt`, 'kept\n');

  const failed = evalCli(['run', s.setDir], { ...s.env, _TDDUX_INTERNAL_EVAL_STUB_ERROR: 'other' });
  assert.deepEqual(
    [
      failed.status,
      outputLines(failed.output).filter((line) => /no result|usage limit/.test(line)),
      existsSync(`${runDir}/notes.txt`),
      existsSync(`${s.setDir}/set-aside-1`),
    ],
    [1, ['failed, no result: head/claude-sonnet-5-5/demo-01/run-1 (see its raw/refused.txt)'], true, false],
  );
});

test('a slim run the usage limit stops after the plugin-eval runs finished gets the restart advice', () => {
  const s = stubScenario(`${root}/slim-limit`);
  const limited = `${root}/slim-limit/limited/stubs.ts`;
  put(
    limited,
    `import { spawnSync } from 'node:child_process';\nconst ran = spawnSync(process.execPath, [${JSON.stringify(join(import.meta.dirname, 'stubs.ts'))}, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, _TDDUX_INTERNAL_EVAL_STUB_ERROR: 'limit' } });\nprocess.exit(ran.status ?? 1);\n`,
  );
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 1 }, [{ suite: 'demo' }, { suite: 'sl' }]);

  const ran = evalCli(['run', s.setDir], { ...s.env, _TDDUX_INTERNAL_EVAL_RUN_SLIM: limited });
  assert.deepEqual(
    [ran.status, outputLines(ran.output).filter((line) => /no result|usage limit/.test(line))],
    [
      1,
      [
        'limit, no result: head/claude-sonnet-5-5/sl-01/run-1 (see its raw/refused.txt)',
        'the usage limit stopped the run set; once the limit resets, restart the limit-stopped runs with: node tools/evals/eval.ts rerun <run set dir> <run dir>... (run leaves a run that started and has no result alone)',
      ],
    ],
  );
});

test('a usage-limit stop in the plugin-eval runs starts no slim run', () => {
  const s = stubScenario(`${root}/plugin-limit`);
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 1 }, [{ suite: 'demo' }, { suite: 'sl' }]);

  const ran = evalCli(['run', s.setDir], { ...s.env, _TDDUX_INTERNAL_EVAL_STUB_ERROR: 'limit' });
  assert.deepEqual(
    [
      ran.status,
      existsSync(`${s.setDir}/head/claude-sonnet-5-5/demo-01/run-1/raw/refused.txt`),
      existsSync(`${s.setDir}/head/claude-sonnet-5-5/sl-01`),
    ],
    [1, true, false],
  );
});

test('aggregate adds a case that passes on Sonnet and fails on Opus to recheck.json, keeping what it listed before, and refuses a recheck.json the planner refuses', () => {
  const s = stubScenario(`${root}/recheck`);
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 1, 'claude-opus-5-5': 1 }, [{ suite: 'demo' }]);
  assert.equal(evalCli(['run', s.setDir], s.env).status, 0);
  const opusResult = `${s.setDir}/head/claude-opus-5-5/demo-01/run-1/result.json`;
  const result = readJson(opusResult, resultSchema);
  writeFileSync(opusResult, JSON.stringify({ ...result, arms: { ...result.arms, with: [{ name: 'stub', passed: false, scored: true }] } }));
  const first = evalCli(['aggregate', s.setDir, '--allow-stub'], s.env);
  assert.deepEqual(
    [first.status, readFileSync(`${s.setDir}/recheck.json`, 'utf8')],
    [0, '{\n  "head/claude-opus-5-5/demo-01": 5\n}\n'],
  );
  put(`${s.setDir}/recheck.json`, '{"head/claude-opus-5-5/demo-00": 2}\n');

  const aggregated = evalCli(['aggregate', s.setDir, '--allow-stub'], s.env);
  assert.deepEqual(
    [aggregated.status, outputLines(aggregated.output), readFileSync(`${s.setDir}/recheck.json`, 'utf8')],
    [0, [`wrote ${s.setDir}/RESULTS.md`, ''], '{\n  "head/claude-opus-5-5/demo-00": 2,\n  "head/claude-opus-5-5/demo-01": 5\n}\n'],
  );
  put(`${s.setDir}/recheck.json`, '{"head/claude-opus-5-5/demo-00": "x"}\n');

  const refused = evalCli(['aggregate', s.setDir, '--allow-stub'], s.env);
  assert.deepEqual(
    [refused.status, errorLine(refused.output), readFileSync(`${s.setDir}/recheck.json`, 'utf8')],
    [1, `Error: ${s.setDir}/recheck.json: head/claude-opus-5-5/demo-00 must be a run count`, '{"head/claude-opus-5-5/demo-00": "x"}\n'],
  );
});

test('a stub run of a heavy slim suite needs the heavy lock and refuses before any spawn without it', () => {
  const s = stubScenario(`${root}/heavy`, '{"backend":"slim","heavy":true}');
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 1 }, [{ suite: 'sl' }]);

  const refused = evalCli(['run', s.setDir], s.env);
  assert.deepEqual(
    [refused.status, errorLine(refused.output), existsSync(`${s.stubDir}/argv.jsonl`), existsSync(`${root}/heavy/stage`)],
    [1, 'Error: pass --heavy-lock <path to heavy-lock.ts>', false, false],
  );
});

test('a default lock booking of 1440 minutes is taken, and one minute more is refused before any spawn', () => {
  const lockFile = (base: string): string => {
    put(`${base}/lock.ts`, `import { appendFileSync } from 'node:fs';\nappendFileSync(${JSON.stringify(`${base}/lock.jsonl`)}, JSON.stringify(process.argv.slice(2)) + '\\n');\n`);

    return `${base}/lock.ts`;
  };
  // A slim run books its suite timeout plus 2 minutes.
  const fits = stubScenario(`${root}/book-1440`, '{"backend":"slim","heavy":true,"timeoutMinutes":1438}');
  const over = stubScenario(`${root}/book-1441`, '{"backend":"slim","heavy":true,"timeoutMinutes":1439}');

  for (const s of [fits, over]) {
    writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 1 }, [{ suite: 'sl' }]);
  }

  const taken = evalCli(['run', fits.setDir, '--heavy-lock', lockFile(`${root}/book-1440`), '--lock-owner', 'eval-test'], fits.env);
  const acquire = readFileSync(`${root}/book-1440/lock.jsonl`, 'utf8').split('\n').find((line) => line.startsWith('["acquire"')) ?? '';
  assert.deepEqual([taken.status, acquire.includes('"--minutes","1440"')], [0, true]);

  const refused = evalCli(['run', over.setDir, '--heavy-lock', lockFile(`${root}/book-1441`), '--lock-owner', 'eval-test'], over.env);
  assert.deepEqual(
    [refused.status, errorLine(refused.output), existsSync(`${root}/book-1441/lock.jsonl`), existsSync(`${over.stubDir}/argv.jsonl`)],
    [
      1,
      "Error: the default lock booking is 1441 minutes, above 1440; pass --lock-minutes with the part's measured estimate, or split the runs into parts",
      false,
      false,
    ],
  );
});

test('rerun takes a run folder written with backslashes, and refuses run folders the plan does not have, naming each', () => {
  const s = stubScenario(`${root}/rerun`);
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 1 }, [{ suite: 'demo' }]);
  const run = `${s.setDir}/head/claude-sonnet-5-5/demo-01`;

  const unknown = evalCli(['rerun', s.setDir, 'head/claude-sonnet-5-5/demo-01/run-2', 'head/claude-sonnet-5-5/demo-01/run-3'], s.env);
  assert.deepEqual(
    [unknown.status, errorLine(unknown.output)],
    [1, `Error: not planned runs of set: ${run}/run-2, ${run}/run-3`],
  );

  const rerun = evalCli(['rerun', s.setDir, 'head\\claude-sonnet-5-5\\demo-01\\run-1'], s.env);
  assert.deepEqual([rerun.status, existsSync(`${run}/run-1/result.json`)], [0, true]);
});

test('run names each died run with the rerun that starts it over, and a slim one also with the resume that continues it', () => {
  const s = stubScenario(`${root}/died`);
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 1 }, [{ suite: 'demo' }, { suite: 'sl' }]);
  const plugin = 'head/claude-sonnet-5-5/demo-01/run-1';
  const slim = 'head/claude-sonnet-5-5/sl-01/run-1';
  mkdirSync(`${s.setDir}/${plugin}/raw`, { recursive: true });
  mkdirSync(`${s.setDir}/${slim}/raw`, { recursive: true });

  const ran = evalCli(['run', s.setDir], s.env);
  assert.deepEqual(
    [ran.status, outputLines(ran.output).filter((line) => line.startsWith('died') || line.startsWith('every run')), existsSync(`${s.stubDir}/argv.jsonl`)],
    [
      1,
      [
        `died, no result: ${plugin}; start it over with: node tools/evals/eval.ts rerun ${s.setDir} ${plugin}`,
        `died, no result: ${slim}; start it over with: node tools/evals/eval.ts rerun ${s.setDir} ${slim}, or continue its session with: node tools/evals/eval.ts resume ${s.setDir} ${slim}`,
      ],
      false,
    ],
  );
});

test('rerun and resume without a run folder, a run folder after run, and an unknown command print the usage line', () => {
  const refusals = [['rerun', 'set'], ['resume', 'set'], ['run', 'set', 'head/m/c/run-1'], ['grade', 'set']].map((args) => {
    const { status, output } = evalCli(args, {});

    return [status, errorLine(output).startsWith('Error: usage: eval.ts run <run set dir> ')];
  });

  assert.deepEqual(refusals, [[1, true], [1, true], [1, true], [1, true]]);
});

test('run, rerun, resume and template refuse uncommitted cases; stage does not', () => {
  const repo = `${root}/dirty-commands`;
  demoRepo(repo);
  put(`${repo}/evals/tddux/demo/demo-02/prompt.md`, 'Not committed.\n');
  const env = { _TDDUX_INTERNAL_EVAL_REPO: repo, _TDDUX_INTERNAL_EVAL_STAGE_ROOT: `${root}/dirty-commands-stage` };
  const refused = [['run', 'set'], ['rerun', 'set', 'run-1'], ['resume', 'set', 'run-1'], ['template', 'kata']].map((args) => {
    const { status, output } = evalCli(args, env);

    return [status, errorLine(output)];
  });

  assert.deepEqual(refused, Array.from({ length: 4 }, () => [1, 'Error: commit the cases first; uncommitted under evals/:']));
  assert.equal(evalCli(['stage', 'HEAD'], env).status, 0);
});

test('run refuses a --concurrency or --lock-minutes that is no whole number in range, and takes 1 and 1440 minutes', () => {
  const s = stubScenario(`${root}/flags`);
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 1 }, [{ suite: 'demo' }]);
  assert.equal(evalCli(['run', s.setDir], s.env).status, 0);
  const lines = [['--concurrency', '0'], ['--concurrency', '1.5'], ['--lock-minutes', '0'], ['--lock-minutes', '1.5'], ['--lock-minutes', '1'], ['--lock-minutes', '1440']].map(
    (flag) => {
      const { status, output } = evalCli(['run', s.setDir, ...flag], s.env);

      return [status, errorLine(output) || outputLines(output).find((line) => line.startsWith('every run')) || ''];
    },
  );

  assert.deepEqual(lines, [
    [1, 'Error: --concurrency must be a whole number of at least 1, not 0'],
    [1, 'Error: --concurrency must be a whole number of at least 1, not 1.5'],
    [1, 'Error: --lock-minutes must be a whole number from 1 to 1440, not 0'],
    [1, 'Error: --lock-minutes must be a whole number from 1 to 1440, not 1.5'],
    [0, 'every run of set has a result; raise runs in run-set.json for more'],
    [0, 'every run of set has a result; raise runs in run-set.json for more'],
  ]);
});

test('resume refuses plugin-eval runs and slim runs without a session, naming each', () => {
  const s = stubScenario(`${root}/resume-refused`);
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 2 }, [{ suite: 'demo' }, { suite: 'sl' }]);
  const refusal = (runDirs: readonly string[]): string => errorLine(evalCli(['resume', s.setDir, ...runDirs], s.env).output);

  assert.deepEqual(
    [
      refusal(['head/claude-sonnet-5-5/demo-01/run-1', 'head/claude-sonnet-5-5/demo-01/run-2']),
      refusal(['head/claude-sonnet-5-5/sl-01/run-1']),
      refusal(['head/claude-sonnet-5-5/sl-01/run-1', 'head/claude-sonnet-5-5/sl-01/run-2']),
    ],
    [
      'Error: plugin eval has no resume; rerun it: head/claude-sonnet-5-5/demo-01/run-1, head/claude-sonnet-5-5/demo-01/run-2',
      'Error: no session to resume; rerun it: head/claude-sonnet-5-5/sl-01/run-1',
      'Error: no session to resume; rerun it: head/claude-sonnet-5-5/sl-01/run-1, head/claude-sonnet-5-5/sl-01/run-2',
    ],
  );
});

test('resume continues died slim sessions one at a time in one heavy-lock slot, and builds no template', () => {
  const base = `${root}/resume-heavy`;
  const s = stubScenario(base, '{"backend":"slim","heavy":true,"target":"kata"}');
  // A template whose clone is missing: building it would fail, and resume must not build it.
  put(
    `${s.repo}/evals/tddux-apply/templates.json`,
    JSON.stringify({
      kata: {
        clone: 'demo/kata',
        commit: '0'.repeat(40),
        subdir: null,
        lockfile: { path: 'package-lock.json', sha256: '0'.repeat(64) },
        arm: null,
        overlay: null,
        red: null,
      },
    }),
  );
  git(s.repo, ['add', '-A']);
  git(s.repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'template']);
  writeRunSet(s.setDir, s.sha, { 'claude-sonnet-5-5': 2 }, [{ suite: 'sl' }]);
  const startedAt = new Date(Date.now() - 60_000).toISOString();
  const runDirs = ['head/claude-sonnet-5-5/sl-01/run-1', 'head/claude-sonnet-5-5/sl-01/run-2'];

  for (const runDir of runDirs) {
    const cwd = `${base}/slim/runs/${runDir}`;
    put(`${s.setDir}/${runDir}/raw/started.json`, JSON.stringify({ startedAt, cwd }));
    put(`${base}/projects/${projectFolder(cwd)}/${randomUUID()}.jsonl`, '{"type":"user"}\n');
  }

  // A run-slim stand-in that notes when a second session starts while one is still going.
  const busy = `${base}/busy`;
  const overlap = `${base}/overlap`;
  const oneAtATime = `${base}/one-at-a-time/stubs.ts`;
  put(
    oneAtATime,
    [
      "import { spawnSync } from 'node:child_process';",
      "import { appendFileSync, rmSync, writeFileSync } from 'node:fs';",
      `try { writeFileSync(${JSON.stringify(busy)}, '', { flag: 'wx' }); } catch { appendFileSync(${JSON.stringify(overlap)}, 'x'); }`,
      "spawnSync(process.execPath, ['-e', 'setTimeout(() => {}, 1000)']);",
      `const ran = spawnSync(process.execPath, [${JSON.stringify(join(import.meta.dirname, 'stubs.ts'))}, ...process.argv.slice(2)], { stdio: 'inherit' });`,
      `rmSync(${JSON.stringify(busy)}, { force: true });`,
      'process.exit(ran.status ?? 1);',
      '',
    ].join('\n'),
  );
  const log = `${base}/lock.jsonl`;
  put(`${base}/lock.ts`, `import { appendFileSync } from 'node:fs';\nappendFileSync(${JSON.stringify(log)}, JSON.stringify(process.argv.slice(2)) + '\\n');\n`);

  const resumed = evalCli(
    ['resume', s.setDir, ...runDirs, '--heavy-lock', `${base}/lock.ts`, '--lock-owner', 'eval-test', '--lock-minutes', '9', '--lock-note', 'part 1 of 1'],
    { ...s.env, _TDDUX_INTERNAL_EVAL_RUN_SLIM: oneAtATime },
  );
  const acquired = jsonLines(readFileSync(log, 'utf8'), argvSchema).find((call) => call[0] === 'acquire') ?? [];
  assert.deepEqual(
    [
      resumed.status,
      runDirs.map((runDir) => existsSync(`${s.setDir}/${runDir}/result.json`)),
      existsSync(overlap),
      acquired[acquired.indexOf('--task') + 1],
    ],
    [0, [true, true], false, 'tddux eval set: resume 2 slim claude -p runs (part 1 of 1)'],
  );
});

test('the harness leaves a plugin-eval case.yaml to plugin eval: a field the slim subset rejects does not stop the run', () => {
  const s = stubScenario(`${root}/plugin-case-yaml`);
  put(`${s.repo}/evals/tddux/demo/demo-01/case.yaml`, 'name: demo-01\ntimeout_seconds: 60\n');
  git(s.repo, ['add', '-A']);
  git(s.repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'case.yaml']);
  writeRunSet(s.setDir, git(s.repo, ['rev-parse', 'HEAD']), { 'claude-sonnet-5-5': 1 }, [{ suite: 'demo' }]);

  const ran = evalCli(['run', s.setDir], s.env);
  assert.deepEqual([ran.status, existsSync(`${s.setDir}/head/claude-sonnet-5-5/demo-01/run-1/result.json`)], [0, true]);
});
