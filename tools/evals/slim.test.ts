import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, mock, test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';
import { z } from 'zod';

import type { Suite } from './cases.ts';
import { projectFolder, readGraders } from './grade.ts';
import { jsonLines, readJson } from './guards.ts';
import { forwardSlashes, resultSchema, type PlannedRun } from './run-set.ts';
import {
  bashOf,
  normalizeSlim,
  readCaseInputs,
  resumeArgs,
  resumeSlimRun,
  runScaffold,
  runSlimCommand,
  scaffoldScript,
  sessionId,
  settleSlim,
  slimArgs,
  slimCwd,
  slimInput,
  slimPluginDir,
  slimStartedSchema,
  startSlimRun,
  withHeavyLock,
  type CaseInputs,
  type SlimContext,
} from './slim.ts';
import { slimOutputSchema, type SlimOutput } from './trace.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-slim-')).replaceAll('\\', '/');
// A result.json's verdicts as written, with no key dropped and no default filled in.
const writtenArmsSchema = z.object({ arms: z.json() });

// One line of a fake lock tool's call log: its argv.
const argvSchema = z.array(z.string());

after(() => rmSync(root, { recursive: true, force: true }));

const sonnet = 'claude-sonnet-5-5';
const sessionA = '11111111-2222-4333-8444-555555555555';
const sessionB = '66666666-7777-4888-9999-aaaaaaaaaaaa';

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

function plannedRun(runDir: string, heavy = false): PlannedRun {
  const suite: Suite = {
    name: 'apply',
    dir: 'W:/repo/evals/tddux-apply/apply',
    backend: 'slim',
    ablation: 'none',
    allowTools: [],
    scaffold: false,
    heavy,
    allow: null,
    timeoutMinutes: 20,
    invokeTwin: null,
    target: null,
    skill: null,
  };

  return {
    runDir,
    runSetName: 'set',
    arm: 'head',
    ref: '0'.repeat(40),
    model: sonnet,
    suite,
    caseInfo: { name: 'apply-01', dir: 'W:/repo/evals/tddux-apply/apply/apply-01', tags: [], body: 'Make it pass.\n' },
    recorded: { suite: 'apply', case: 'apply-01' },
    k: 2,
  };
}

function outFile(session: string | null, text: string, models: readonly string[] = [sonnet], ms = 2000): string {
  const result = {
    type: 'result',
    is_error: false,
    session_id: session,
    total_cost_usd: 0.3,
    num_turns: 4,
    result: text,
    modelUsage: Object.fromEntries(models.map((model) => [model, { inputTokens: 10, outputTokens: 5 }])),
  };

  return JSON.stringify({ cwd: 'S:/cwd', args: [], prompt: 'x', status: 0, ms, stdout: session === null ? '' : JSON.stringify(result), stderr: '' });
}

const meta = { binary: 'W:/bin/run-slim.ts', pluginTree: 'p'.repeat(40), casesTree: 'c'.repeat(40) };
// Each finished session below has a transcript here, which settleSlim grades from.
const projects = `${root}/settle-projects`;
put(`${projects}/${projectFolder('S:/cwd')}/${sessionA}.jsonl`, '{"type":"user","message":{"content":"Make it pass."}}\n');

const input = {
  cwd: 'S:/slim/runs/set-abc',
  rawDir: 'W:/set/head/m/c/run-1/raw',
  model: sonnet,
  timeoutMinutes: 20,
  pluginDir: null,
  allow: null,
};

test('slimArgs passes cwd, prompt, out, model, no rules, the timeout and --offline always, and the plugin and allow rules only when set', () => {
  assert.deepEqual(slimArgs(input), [
    '--cwd',
    'S:/slim/runs/set-abc',
    '--prompt-file',
    'W:/set/head/m/c/run-1/raw/prompt.txt',
    '--out',
    'W:/set/head/m/c/run-1/raw/result.json',
    '--model',
    sonnet,
    '--rules',
    'none',
    '--timeout-min',
    '20',
    '--offline',
  ]);
  assert.deepEqual(slimArgs({ ...input, pluginDir: 'W:/stage/000000000000/plugin', allow: 'Bash(npm test)' }).slice(12), [
    '--offline',
    '--plugin-dir',
    'W:/stage/000000000000/plugin',
    '--allow',
    'Bash(npm test)',
  ]);
});

test('slimArgs turns {plugin} into the staged plugin folder as a drive-rooted rule path, and drops its rules with no plugin', () => {
  const allow = 'Edit Read({plugin}/**) Bash(npx vitest:*)';
  const allowOf = (args: readonly string[]): string | undefined => args[args.indexOf('--allow') + 1];

  assert.equal(
    allowOf(slimArgs({ ...input, pluginDir: 'D:/repo/dist/eval/000000000000/plugin', allow })),
    'Edit Read(//d/repo/dist/eval/000000000000/plugin/**) Bash(npx vitest:*)',
  );
  assert.equal(
    allowOf(slimArgs({ ...input, pluginDir: 'D:\\repo\\dist\\eval\\000000000000\\plugin', allow })),
    'Edit Read(//d/repo/dist/eval/000000000000/plugin/**) Bash(npx vitest:*)',
  );
  assert.equal(allowOf(slimArgs({ ...input, pluginDir: '/srv/stage/plugin', allow })), 'Edit Read(//srv/stage/plugin/**) Bash(npx vitest:*)');
  assert.equal(allowOf(slimArgs({ ...input, allow })), 'Edit Bash(npx vitest:*)');
  assert.throws(() => slimArgs({ ...input, pluginDir: 'D:/my repo/plugin', allow }), /plugin folder/);
});

test('resumeArgs writes the next result-resume-<n>.json from continue.txt and resumes the session', () => {
  const rawDir = `${root}/resume/raw`;
  put(`${rawDir}/result.json`, '{}');
  put(`${rawDir}/result-resume-1.json`, '{}');
  const args = resumeArgs({ ...input, rawDir }, sessionA);

  assert.deepEqual(
    [args[args.indexOf('--prompt-file') + 1], args[args.indexOf('--out') + 1], args.slice(-2)],
    [`${rawDir}/continue.txt`, `${rawDir}/result-resume-2.json`, ['--resume', sessionA]],
  );
  assert.ok(args.includes('--offline'), 'a resumed run keeps the offline permission set');
});

test('projectFolder turns every character outside letters and digits into a dash', () => {
  assert.equal(projectFolder('D:/tmp/slim-claude-p/runs/set-abc'), 'D--tmp-slim-claude-p-runs-set-abc');
});

test('slimCwd is short, below the slim root and the same for the same run in the same checkout', () => {
  const run = plannedRun('W:/set/head/m/c/run-2');

  assert.match(slimCwd('S:/slim', 'W:/repo', run), /^S:\/slim\/runs\/set-[0-9a-f]{12}$/);
  assert.equal(slimCwd('S:/slim', 'W:/repo', run), slimCwd('S:/slim', 'W:/repo', { ...run }));
  assert.notEqual(slimCwd('S:/slim', 'W:/repo', run), slimCwd('S:/slim', 'W:/repo', { ...run, k: 3 }));
});

test('slimCwd gives two checkouts running the same run two folders', () => {
  const run = plannedRun('W:/set/head/m/c/run-2');

  assert.notEqual(slimCwd('S:/slim', 'W:/repo', run), slimCwd('S:/slim', 'W:/other-repo', run));
});

test('sessionId reads the latest --out file, else the single transcript written since the run started', () => {
  const projects = `${root}/projects`;
  const startedAt = new Date(Date.now() - 60_000);
  const started = (runDir: string, cwd: string): void =>
    put(`${runDir}/raw/started.json`, JSON.stringify({ startedAt: startedAt.toISOString(), cwd }));

  const fromOut = `${root}/s1`;
  started(fromOut, 'S:/a');
  put(`${fromOut}/raw/result.json`, outFile(sessionA, 'partial'));
  put(`${fromOut}/raw/result-resume-1.json`, outFile(sessionB, 'more'));

  const fromTranscript = `${root}/s2`;
  started(fromTranscript, 'S:/b');
  put(`${projects}/${projectFolder('S:/b')}/${sessionA}.jsonl`, '{}\n');
  const old = `${projects}/${projectFolder('S:/b')}/${sessionB}.jsonl`;
  put(old, '{}\n');
  const before = new Date(startedAt.getTime() - 60_000);
  utimesSync(old, before, before);

  const twoTranscripts = `${root}/s3`;
  started(twoTranscripts, 'S:/c');
  put(`${projects}/${projectFolder('S:/c')}/${sessionA}.jsonl`, '{}\n');
  put(`${projects}/${projectFolder('S:/c')}/${sessionB}.jsonl`, '{}\n');

  const none = `${root}/s4`;
  started(none, 'S:/d');

  assert.deepEqual(
    [fromOut, fromTranscript, twoTranscripts, none].map((runDir) => sessionId(runDir, projects)),
    [sessionB, sessionA, null, null],
  );
});

test('settleSlim writes result.json for a finished run and refuses a limit stop, a model mismatch and a missing --out', () => {
  const settle = (name: string, out: string | null): { outcome: string; result: boolean; refused: string } => {
    const runDir = `${root}/settle-${name}`;
    put(`${runDir}/raw/started.json`, JSON.stringify({ startedAt: '2026-11-25T00:00:00.000Z', cwd: 'S:/x' }));

    if (out !== null) {
      put(`${runDir}/raw/result.json`, out);
    }

    const outcome = settleSlim(plannedRun(runDir), `${runDir}/raw/result.json`, 0, meta, projects, []);

    return {
      outcome,
      result: existsSync(`${runDir}/result.json`),
      refused: existsSync(`${runDir}/raw/refused.txt`) ? readFileSync(`${runDir}/raw/refused.txt`, 'utf8') : '',
    };
  };

  const finished = settle('done', outFile(sessionA, 'All tests pass.', [sonnet, 'claude-haiku-4-5-20251001']));
  const limited = settle('limit', outFile(sessionA, "You've hit your 5-hour limit resets 6:30am (Europe/Copenhagen)"));
  const mismatch = settle('model', outFile(sessionA, 'Done.', ['claude-opus-5-5']));
  const missing = settle('missing', null);

  assert.deepEqual(
    [finished, limited, mismatch, missing].map(({ outcome, result }) => [outcome, result]),
    [
      ['done', true],
      ['limit', false],
      ['failed', false],
      ['failed', false],
    ],
  );
  assert.match(mismatch.refused, /model mismatch/);
  assert.match(limited.refused, /usage limit/);
});

test('a resumed run sums turns and seconds over its --out files and keeps the highest cost', () => {
  const runDir = `${root}/timing`;
  put(`${runDir}/raw/started.json`, JSON.stringify({ startedAt: '2026-11-25T00:00:00.000Z', cwd: 'S:/x' }));
  put(`${runDir}/raw/result.json`, outFile(sessionA, 'stopped', [sonnet], 3000));
  put(`${runDir}/raw/result-resume-1.json`, outFile(sessionA, 'Done.', [sonnet], 5000));

  assert.equal(settleSlim(plannedRun(runDir), `${runDir}/raw/result-resume-1.json`, 0, meta, projects, []), 'done');
  const result = readJson(`${runDir}/result.json`, resultSchema);
  assert.deepEqual(
    [result.turns, result.seconds, result.costUsd, result.graded, result.backend, result.pluginTree, result.casesTree, result.binary],
    [8, 8, 0.3, true, 'slim', meta.pluginTree, meta.casesTree, meta.binary],
  );
});

test('a finished slim run is graded from its transcript with the case graders; one without a transcript fails', () => {
  const caseDir = `${root}/graded-case`;
  put(`${caseDir}/graders/fired.md`, '---\ntype: tool_used\ntool: Skill\ninput_match: \'"skill"\\s*:\\s*"(?:[\\w-]+:)?tddux-tpp"\'\n---\n');
  put(`${caseDir}/graders/ran-tests.md`, "---\ntype: tool_used\ntool: Bash\ninput_match: 'vitest'\n---\n");
  put(`${caseDir}/graders/green.md`, "---\ntype: regex\npattern: 'GREEN: [^\\n]+\\s*$'\n---\n");
  const run = (runDir: string): PlannedRun => ({ ...plannedRun(runDir), caseInfo: { ...plannedRun(runDir).caseInfo, dir: caseDir } });
  const cwd = 'S:/graded';
  const entries = [
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 's1', name: 'Skill', input: { skill: 'tddux:tddux-tpp' } }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 's1', content: 'ok' }] } },
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'b1', name: 'Bash', input: { command: 'npx vitest run' } }] } },
  ];
  put(`${projects}/${projectFolder(cwd)}/${sessionB}.jsonl`, `${entries.map((entry) => JSON.stringify(entry)).join('\n')}\n`);
  const out = (session: string): string => outFile(session, 'Done.\n\nGREEN: x -- y passes; 3 tests green').replace('"cwd":"S:/cwd"', `"cwd":"${cwd}"`);

  const gradedDir = `${root}/graded-run`;
  put(`${gradedDir}/raw/started.json`, JSON.stringify({ startedAt: '2026-11-25T00:00:00.000Z', cwd }));
  put(`${gradedDir}/raw/result.json`, out(sessionB));
  assert.equal(settleSlim(run(gradedDir), `${gradedDir}/raw/result.json`, 0, meta, projects, readGraders(caseDir)), 'done');
  assert.deepEqual([readJson(`${gradedDir}/result.json`, resultSchema).graded, readJson(`${gradedDir}/result.json`, writtenArmsSchema)], [
    true,
    {
      arms: {
        with: [
          { name: 'fired', passed: true, scored: true },
          { name: 'green', passed: true, scored: true },
          { name: 'ran-tests', passed: true, scored: true },
        ],
        without: null,
      },
    },
  ]);

  const lostDir = `${root}/lost-transcript`;
  const lost = '99999999-9999-4999-8999-999999999999';
  put(`${lostDir}/raw/started.json`, JSON.stringify({ startedAt: '2026-11-25T00:00:00.000Z', cwd }));
  put(`${lostDir}/raw/result.json`, out(lost));
  assert.equal(settleSlim(run(lostDir), `${lostDir}/raw/result.json`, 0, meta, projects, readGraders(caseDir)), 'failed');
  assert.match(readFileSync(`${lostDir}/raw/refused.txt`, 'utf8'), new RegExp(`no transcript for session ${lost}`));
  assert.equal(existsSync(`${lostDir}/result.json`), false);
});

test('settleSlim grades with the graders it is handed, not the ones in the case folder now', () => {
  const caseDir = `${root}/snapshot-case`;
  put(`${caseDir}/graders/edited-later.md`, "---\ntype: regex\npattern: 'never'\n---\n");
  const run: PlannedRun = { ...plannedRun(`${root}/snapshot-run`), caseInfo: { ...plannedRun('').caseInfo, dir: caseDir } };
  const cwd = 'S:/snapshot';
  put(`${projects}/${projectFolder(cwd)}/${sessionA}.jsonl`, '{"type":"user","message":{"content":"Make it pass."}}\n');
  put(`${run.runDir}/raw/started.json`, JSON.stringify({ startedAt: '2026-11-25T00:00:00.000Z', cwd }));
  put(`${run.runDir}/raw/result.json`, outFile(sessionA, 'Done.').replace('"cwd":"S:/cwd"', `"cwd":"${cwd}"`));
  const snapshot = [{ name: 'said-done', type: 'regex' as const, pattern: 'Done', flags: '', tool: null, inputMatch: null, min: 1, max: null, arm: null, target: 'last_message' as const }];

  assert.equal(settleSlim(run, `${run.runDir}/raw/result.json`, 0, meta, projects, snapshot), 'done');
  assert.deepEqual(readJson(`${run.runDir}/result.json`, writtenArmsSchema), {
    arms: { with: [{ name: 'said-done', passed: true, scored: true }], without: null },
  });
});

const noLock = 'W:/no/such/heavy-lock.ts';

// A lock mode and a missing value: undefined when the option is absent, '' when it is empty.
const missingLockValues: ReadonlyArray<['heavy' | 'timing', string | undefined]> = [
  ['heavy', undefined],
  ['heavy', ''],
  ['timing', undefined],
  ['timing', ''],
];

muirTestEach(missingLockValues)('withHeavyLock refuses a %s lock with --heavy-lock %j', async (mode, path) => {
  await assert.rejects(withHeavyLock(mode, 'task', 5, async () => 'ran', { path, owner: 'owner' }), /pass --heavy-lock <path to heavy-lock\.ts>/);
});

muirTestEach(missingLockValues)('withHeavyLock refuses a %s lock with --lock-owner %j', async (mode, owner) => {
  await assert.rejects(withHeavyLock(mode, 'task', 5, async () => 'ran', { path: noLock, owner }), /pass --lock-owner <name>/);
});

test('withHeavyLock never calls the lock when none is needed', async () => {
  assert.equal(await withHeavyLock('none', 'task', 5, async () => 'ran', { path: noLock, owner: 'owner' }), 'ran');
  assert.equal(await withHeavyLock('none', 'task', 5, async () => 'ran', { path: undefined, owner: undefined }), 'ran');
});

test('withHeavyLock waits, acquires with --timing only for a timing-sensitive slot, and releases', async () => {
  const log = `${root}/fake-lock.jsonl`;
  const lock = `${root}/fake-lock.ts`;
  put(lock, `import { appendFileSync } from 'node:fs';\nappendFileSync(${JSON.stringify(log)}, JSON.stringify(process.argv.slice(2)) + '\\n');\n`);
  const flags = { path: lock, owner: 'owner' };

  assert.equal(await withHeavyLock('timing', 'task', 5, async () => 'ran', flags), 'ran');
  assert.equal(await withHeavyLock('heavy', 'task', 5, async () => 'ran', flags), 'ran');
  const slot = ['--owner', 'owner', '--task', 'task', '--minutes', '5'];
  const pid = ['--pid', String(process.pid)];
  assert.deepEqual(
    jsonLines(readFileSync(log, 'utf8'), argvSchema),
    [
      ['wait', ...slot],
      ['acquire', ...slot, '--timing', ...pid],
      ['release', '--owner', 'owner'],
      ['wait', ...slot],
      ['acquire', ...slot, ...pid],
      ['release', '--owner', 'owner'],
    ],
  );
});

test('scaffoldScript names the case.yaml scaffold script inside the case folder, and refuses one outside it', () => {
  const caseDir = `${root}/scaffold-case`;
  assert.equal(scaffoldScript(caseDir), null);
  put(`${caseDir}/case.yaml`, 'name: demo\ncontext:\n  scaffold_script: checkout.sh\n');
  assert.equal(scaffoldScript(caseDir), `${caseDir}/checkout.sh`);
  put(`${caseDir}/case.yaml`, 'name: demo\n');
  assert.equal(scaffoldScript(caseDir), null);
  put(`${caseDir}/case.yaml`, 'context:\n  scaffold_script: ../other/checkout.sh\n');
  assert.throws(() => scaffoldScript(caseDir), /must name a file inside the case folder/);
});

test('readCaseInputs keeps the scaffold script bytes as read, so a later edit of the file changes nothing', () => {
  const caseDir = `${root}/inputs-case`;
  put(`${caseDir}/case.yaml`, 'name: demo\ncontext:\n  scaffold_script: checkout.sh\n');
  put(`${caseDir}/checkout.sh`, 'echo first\n');
  const inputs = readCaseInputs(caseDir);
  put(`${caseDir}/checkout.sh`, 'echo edited\n');

  assert.equal(String(inputs.scaffold), 'echo first\n');
  assert.equal(readCaseInputs(`${root}/inputs-none`).scaffold, null);
});

const bashCases: ReadonlyArray<[NodeJS.ProcessEnv, NodeJS.Platform, string]> = [
  [{}, 'win32', 'C:/Program Files/Git/bin/bash.exe'],
  [{}, 'linux', 'bash'],
  [{ _TDDUX_INTERNAL_EVAL_BASH: 'W:/bin/bash' }, 'win32', 'W:/bin/bash'],
  [{ _TDDUX_INTERNAL_EVAL_BASH: 'W:/bin/bash' }, 'linux', 'W:/bin/bash'],
];

muirTestEach(bashCases)('bashOf(%j, %s) is %s', (env, platform, bash) => {
  assert.equal(bashOf(env, platform), bash);
});

test('runScaffold runs the script bytes it is handed from raw/scaffold.sh', () => {
  const cwd = `${root}/bytes-cwd`;
  const rawDir = `${root}/bytes-raw`;
  mkdirSync(cwd, { recursive: true });

  runScaffold(Buffer.from('echo snapshot > out.txt\n'), cwd, rawDir, process.env);
  assert.deepEqual([readFileSync(`${cwd}/out.txt`, 'utf8'), readFileSync(`${rawDir}/scaffold.sh`, 'utf8')], [
    'snapshot\n',
    'echo snapshot > out.txt\n',
  ]);
});

test('runScaffold runs bash in the run folder with PATH, a temp HOME and TMPDIR only, and fails on a non-zero exit', () => {
  const cwd = `${root}/scaffold-cwd`;
  const rawDir = `${root}/scaffold-raw`;
  mkdirSync(cwd, { recursive: true });
  const script = `${root}/scaffold.sh`;
  put(script, 'printf "%s|%s|%s" "$(pwd -W 2>/dev/null || pwd)" "${TDDUX_TEST_SECRET-unset}" "${HOME:+home}" > env.txt\necho scaffolded\n');
  const env = { ...process.env, TDDUX_TEST_SECRET: 'leaked' };

  runScaffold(readFileSync(script), cwd, rawDir, env);
  const [where, secret, home] = readFileSync(`${cwd}/env.txt`, 'utf8').split('|');
  assert.deepEqual([where?.replaceAll('\\', '/').toLowerCase(), secret, home], [cwd.toLowerCase(), 'unset', 'home']);
  assert.equal(readFileSync(`${rawDir}/scaffold.stdout.txt`, 'utf8'), 'scaffolded\n');

  put(script, 'echo broken >&2\nexit 3\n');
  assert.throws(() => runScaffold(readFileSync(script), cwd, rawDir, env), /exited 3/);
  assert.equal(readFileSync(`${rawDir}/scaffold.stderr.txt`, 'utf8'), 'broken\n');
});

test('runScaffold removes the temp HOME it made, also when the script filled or removed it', () => {
  const cwd = `${root}/home-cwd`;
  const rawDir = `${root}/home-raw`;
  mkdirSync(cwd, { recursive: true });
  const homeOf = 'printf "%s" "$(cd "$HOME" && (pwd -W 2>/dev/null || pwd))" > home.txt\n';

  runScaffold(Buffer.from(`${homeOf}echo kept > "$HOME/file.txt"\n`), cwd, rawDir, process.env);
  const filled = readFileSync(`${cwd}/home.txt`, 'utf8');
  runScaffold(Buffer.from(`${homeOf}rm -rf "$HOME"\n`), cwd, rawDir, process.env);
  const removed = readFileSync(`${cwd}/home.txt`, 'utf8');

  assert.deepEqual(
    [filled === removed, [filled, removed].map((home) => [existsSync(home), /[/\\]tddux-eval-home-[^/\\]+$/.test(home)])],
    [
      false,
      [
        [false, true],
        [false, true],
      ],
    ],
  );
});

test('runScaffold fails naming the spawn error when the bash it names does not exist, and keeps empty output files', () => {
  const cwd = `${root}/no-bash-cwd`;
  const rawDir = `${root}/no-bash-raw`;
  const bash = `${root}/no-such-bash`;
  mkdirSync(cwd, { recursive: true });

  assert.throws(() => runScaffold(Buffer.from('echo never\n'), cwd, rawDir, { ...process.env, _TDDUX_INTERNAL_EVAL_BASH: bash }), {
    message: `scaffold ${rawDir}/scaffold.sh exited null (spawnSync ${bash} ENOENT)`,
  });
  assert.deepEqual(
    ['stdout', 'stderr'].map((stream) => readFileSync(`${rawDir}/scaffold.${stream}.txt`, 'utf8')),
    ['', ''],
  );
});

test('runSlimCommand runs the maintainer run-slim.ts under this Node.js unless _TDDUX_INTERNAL_EVAL_RUN_SLIM names another', () => {
  assert.deepEqual(runSlimCommand({}), { file: process.execPath, prefix: [join(homedir(), '.claude/references/slim-claude-p/run-slim.ts')] });
  assert.deepEqual(runSlimCommand({ _TDDUX_INTERNAL_EVAL_RUN_SLIM: 'W:/bin/run-slim' }), { file: 'W:/bin/run-slim', prefix: [] });
});

test('slimPluginDir is the staged plugin folder of the run ref, or null for the no-plugin arm', () => {
  const run = plannedRun('W:/set/head/m/c/run-2');

  assert.deepEqual([slimPluginDir('W:/stage', run), slimPluginDir('W:/stage', { ...run, ref: null })], ['W:/stage/000000000000/plugin', null]);
});

test('slimArgs drops a {plugin} rule at the start of the allow list, and keeps a colon after the first path segment', () => {
  const allowOf = (args: readonly string[]): string | undefined => args[args.indexOf('--allow') + 1];

  assert.deepEqual(
    [
      allowOf(slimArgs({ ...input, allow: 'Read({plugin}/**) Edit' })),
      allowOf(slimArgs({ ...input, pluginDir: '/srv/x:y/plugin', allow: 'Read({plugin}/**)' })),
    ],
    ['Edit', 'Read(//srv/x:y/plugin/**)'],
  );
});

test('resumeArgs counts resumes of more than one digit, and only from the --out file names', () => {
  const twelve = `${root}/resume-twelve/raw`;
  put(`${twelve}/result.json`, '{}');
  put(`${twelve}/result-resume-12.json`, '{}');
  const named = `${root}/result-resume-9.json/raw`;
  put(`${named}/result.json`, '{}');
  const outOf = (args: readonly string[]): string | undefined => args[args.indexOf('--out') + 1];

  assert.deepEqual(
    [outOf(resumeArgs({ ...input, rawDir: twelve }, sessionA)), outOf(resumeArgs({ ...input, rawDir: named }, sessionA))],
    [`${twelve}/result-resume-13.json`, `${named}/result-resume-1.json`],
  );
});

test('sessionId reads the last of three --out files', () => {
  const runDir = `${root}/s-three`;
  put(`${runDir}/raw/result.json`, outFile(sessionA, 'partial'));
  put(`${runDir}/raw/result-resume-1.json`, outFile(sessionB, 'more'));
  put(`${runDir}/raw/result-resume-2.json`, outFile(sessionA, 'done'));

  assert.equal(sessionId(runDir, `${root}/projects-three`), sessionA);
});

test('sessionId counts only transcript files, by their exact name, written at or after the start', () => {
  const projects = `${root}/projects-names`;
  const startedAt = new Date(Math.floor(Date.now() / 1000) * 1000 - 60_000);
  const started = (runDir: string, cwd: string): void =>
    put(`${runDir}/raw/started.json`, JSON.stringify({ startedAt: startedAt.toISOString(), cwd }));

  const distractors = `${root}/s-names`;
  started(distractors, 'S:/names');
  const folder = `${projects}/${projectFolder('S:/names')}`;
  put(`${folder}/${sessionA}.jsonl`, '{}\n');
  put(`${folder}/x${sessionB}.jsonl`, '{}\n');
  put(`${folder}/${sessionB}.jsonl.bak`, '{}\n');
  put(`${folder}/notes.txt`, '\n');

  const atStart = `${root}/s-at-start`;
  started(atStart, 'S:/at-start');
  const transcript = `${projects}/${projectFolder('S:/at-start')}/${sessionB}.jsonl`;
  put(transcript, '{}\n');
  utimesSync(transcript, startedAt, startedAt);

  assert.deepEqual([sessionId(distractors, projects), sessionId(atStart, projects)], [sessionA, sessionB]);
});

function slimOut(result: Record<string, unknown>, ms = 2000, status: number | null = 0): SlimOutput {
  return { cwd: 'S:/cwd', status, ms, result, session: sessionA };
}

function finishedResult(modelUsage: unknown, costUsd = 0.3): Record<string, unknown> {
  return { type: 'result', is_error: false, total_cost_usd: costUsd, num_turns: 4, result: 'Done.', modelUsage };
}

test('normalizeSlim builds the whole result record of a finished run, naming the requested model even when listed second', () => {
  const runDir = `${root}/normalize-full`;
  put(`${runDir}/raw/started.json`, JSON.stringify({ startedAt: '2026-11-25T00:00:00.000Z', cwd: 'S:/x' }));
  const usage = {
    'claude-haiku-4-5-20251001': { inputTokens: 1 },
    [sonnet]: { inputTokens: 10, outputTokens: 20, cacheReadInputTokens: 30, cacheCreationInputTokens: 40 },
  };
  const out = slimOut(finishedResult(usage), 1500);

  assert.deepEqual(normalizeSlim(plannedRun(runDir), [out], out, meta), {
    outcome: 'done',
    result: {
      schemaVersion: 1,
      backend: 'slim',
      runSet: 'set',
      arm: 'head',
      ref: '0'.repeat(40),
      pluginTree: meta.pluginTree,
      casesTree: meta.casesTree,
      suite: 'apply',
      case: 'apply-01',
      k: 2,
      requestedModel: sonnet,
      initModel: sonnet,
      modelsUsed: ['claude-haiku-4-5-20251001', sonnet],
      claudeCodeVersion: null,
      binary: meta.binary,
      startedAt: '2026-11-25T00:00:00.000Z',
      seconds: 2,
      turns: 4,
      costUsd: 0.3,
      judgeCostUsd: 0,
      tokens: { input: 11, output: 20, cacheRead: 30, cacheCreation: 40 },
      maxTurns: false,
      graded: false,
      arms: { with: [], without: null },
    },
  });
});

// Milliseconds, the cost and each token count of one --out file, then the seconds, cost and token count expected.
const edgeNumbers: ReadonlyArray<[number, number, number, number, number, number]> = [
  [1499, -5, -5, 1, 0, 0],
  [1500, 0, 0, 2, 0, 0],
];

muirTestEach(edgeNumbers)('normalizeSlim rounds %i ms to seconds and floors a cost of %d and token counts of %i at 0', (ms, cost, count, seconds, costUsd, tokens) => {
  const usage = { [sonnet]: { inputTokens: count, outputTokens: count, cacheReadInputTokens: count, cacheCreationInputTokens: count } };
  const out = slimOut(finishedResult(usage, cost), ms);
  const normalized = normalizeSlim(plannedRun(`${root}/normalize-edge-unstarted`), [out], out, meta);

  assert.deepEqual(
    normalized.outcome === 'done'
      ? [normalized.result.seconds, normalized.result.costUsd, normalized.result.judgeCostUsd, normalized.result.tokens, normalized.result.startedAt]
      : normalized,
    [seconds, costUsd, 0, { input: tokens, output: tokens, cacheRead: tokens, cacheCreation: tokens }, ''],
  );
});

// An --out file's result, its status, and the reason the run fails.
const failedOuts: ReadonlyArray<[Record<string, unknown> | null, number | null, string]> = [
  [null, 0, 'run-slim wrote no --out file'],
  [finishedResult({ [sonnet]: {} }), 1, 'the session ended with status 1 or an error result'],
  [{ ...finishedResult({ [sonnet]: {} }), is_error: true }, 0, 'the session ended with status 0 or an error result'],
  [{ type: 'result', result: 'Done.', modelUsage: { [sonnet]: {} } }, 0, 'the session ended with status 0 or an error result'],
  [{ type: 'result', is_error: false, result: 'Done.' }, 0, `the CLI output names no model; ${sonnet} was requested`],
];

muirTestEach(failedOuts)('normalizeSlim fails a run whose --out result is %j with status %j: %s', (result, status, reason) => {
  const latest = result === null ? null : slimOut(result, 2000, status);

  assert.deepEqual(normalizeSlim(plannedRun(`${root}/normalize-failed`), latest === null ? [] : [latest], latest, meta), { outcome: 'failed', reason });
});

const refusedScripts: readonly string[] = ['a b.sh', 'a.sh~', '~a.sh', 'sub/./a.sh'];

muirTestEach(refusedScripts.map((script) => [script] as const))('scaffoldScript refuses scaffold_script %s', (script) => {
  const caseDir = `${root}/refused-script-${String(refusedScripts.indexOf(script))}`;
  put(`${caseDir}/case.yaml`, `context:\n  scaffold_script: ${script}\n`);

  assert.throws(() => scaffoldScript(caseDir), {
    message: `${caseDir}/case.yaml: scaffold_script must name a file inside the case folder, not ${JSON.stringify(script)}`,
  });
});

// A fake heavy-lock.ts under dir that logs its argv and answers the first acquire by running firstAcquire.
function fakeLock(dir: string, firstAcquire: string): { readonly lock: string; readonly log: () => string[][] } {
  const lock = `${dir}/fake-lock.ts`;
  const logFile = `${dir}/lock.jsonl`;
  const once = `${dir}/acquired-once`;
  put(
    lock,
    [
      "import { appendFileSync, existsSync, writeFileSync } from 'node:fs';",
      `appendFileSync(${JSON.stringify(logFile)}, JSON.stringify(process.argv.slice(2)) + '\\n');`,
      `if (process.argv[2] === 'acquire' && !existsSync(${JSON.stringify(once)})) {`,
      `  writeFileSync(${JSON.stringify(once)}, '');`,
      `  ${firstAcquire}`,
      '}',
      '',
    ].join('\n'),
  );

  return {
    lock,
    log: () => (existsSync(logFile) ? jsonLines(readFileSync(logFile, 'utf8'), argvSchema) : []),
  };
}

const lockSlot = ['--owner', 'owner', '--task', 'task', '--minutes', '5'];
const lockAcquire = ['acquire', ...lockSlot, '--pid', String(process.pid)];

// A wait on a real clock while setTimeout is mocked. Its timer holds the event loop open, as Node.js 22 cancels a test
// whose awaited promise has nothing left on the event loop; aborting signal clears the timer and leaves the wait pending.
function realWait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resume) => {
    const interval = setInterval(() => {
      clearInterval(interval);
      resume();
    }, ms);
    signal?.addEventListener('abort', () => clearInterval(interval));
  });
}

// The first acquire's exit code, and the lock calls made before the retry.
const retried: ReadonlyArray<[number, unknown[]]> = [
  [2, [['wait', ...lockSlot], lockAcquire]],
  [4, [['wait', ...lockSlot], lockAcquire, ['wait', ...lockSlot]]],
];

muirTestEach(retried)('withHeavyLock retries an acquire that exited %i after exactly 30 s', async (code, beforeRetry) => {
  const dir = `${root}/retry-${String(code)}`;
  const { lock, log } = fakeLock(dir, `process.exitCode = ${String(code)};`);
  mock.timers.enable({ apis: ['setTimeout'] });
  const ran: string[] = [];
  const result = withHeavyLock('heavy', 'task', 5, async () => {
    ran.push('work');

    return 'ran';
  }, { path: lock, owner: 'owner' });
  const guard = new AbortController();

  try {
    mock.timers.tick(29_999);
    await realWait(200);
    const early = [log(), [...ran]];
    mock.timers.tick(1);
    const settled = await Promise.race([result, realWait(10_000, guard.signal).then(() => 'still waiting')]);

    assert.deepEqual(
      [early, settled, log()],
      [[beforeRetry, []], 'ran', [...beforeRetry, lockAcquire, ['release', '--owner', 'owner']]],
    );
  } finally {
    guard.abort();
    mock.timers.tick(60_000);
    mock.timers.reset();
    await result.catch(() => undefined);
  }
});

// What the first acquire does, and the exit code withHeavyLock reports.
const refusedAcquires: ReadonlyArray<[string, number]> = [
  ['process.exitCode = 3;', 3],
  ["process.kill(process.pid, 'SIGKILL');", 1],
];

muirTestEach(refusedAcquires)('withHeavyLock rejects when the first acquire runs %s, with no work and no release', async (firstAcquire, code) => {
  const dir = `${root}/refused-acquire-${String(code)}`;
  const { lock, log } = fakeLock(dir, firstAcquire);
  const ran: string[] = [];

  await assert.rejects(
    withHeavyLock('heavy', 'task', 5, async () => {
      ran.push('work');

      return 'ran';
    }, { path: lock, owner: 'owner' }),
    { message: `heavy-lock acquire exited ${String(code)}` },
  );
  assert.deepEqual([log(), ran], [[['wait', ...lockSlot], lockAcquire], []]);
});

test('withHeavyLock lets the lock print to the output of the process that takes it', () => {
  const dir = `${root}/lock-stdio`;
  const { lock } = fakeLock(dir, "console.log('lock says hello');");
  const child = `${dir}/take-lock.ts`;
  put(
    child,
    `import { withHeavyLock } from ${JSON.stringify(new URL('./slim.ts', import.meta.url).href)};\n` +
      `await withHeavyLock('heavy', 'task', 5, async () => 'ran', { path: ${JSON.stringify(lock)}, owner: 'owner' });\n`,
  );
  const { status, stdout } = spawnSync(process.execPath, [child], { encoding: 'utf8' });

  assert.deepEqual([status, stdout.replaceAll('\r\n', '\n')], [0, 'lock says hello\n']);
});

test('withHeavyLock releases the lock only after the work has settled', async () => {
  const { lock, log } = fakeLock(`${root}/release-after`, '');

  const seen = await withHeavyLock('heavy', 'task', 5, async () => {
    await realWait(50);

    return log().length;
  }, { path: lock, owner: 'owner' });

  assert.deepEqual([seen, log().length], [2, 3]);
});

const stubs = join(import.meta.dirname, 'stubs.ts');
const trees = { pluginTree: 'p'.repeat(40), casesTree: 'c'.repeat(40) };

// A slim context whose run-slim is the stubs.ts stand-in, which writes its transcripts below <base>/projects.
function stubContext(base: string, run: PlannedRun, inputs: CaseInputs | null, templates: ReadonlyMap<string, string> = new Map()): SlimContext {
  return {
    stageRoot: `${base}/stage`,
    slimRoot: `${base}/slim`,
    checkout: 'W:/repo',
    runSlim: { file: process.execPath, prefix: [stubs] },
    projectsDir: `${base}/projects`,
    trees: () => trees,
    templates,
    cases: inputs === null ? new Map() : new Map([[run.caseInfo.dir, inputs]]),
  };
}

// The run-slim stand-in reads where to write transcripts, and whether to end on a usage limit, from the environment the
// spawned session inherits.
async function withStubProjects<T>(ctx: SlimContext, work: () => Promise<T>, limit = false): Promise<T> {
  process.env['_TDDUX_INTERNAL_EVAL_PROJECTS_DIR'] = ctx.projectsDir;

  if (limit) {
    process.env['_TDDUX_INTERNAL_EVAL_STUB_ERROR'] = 'limit';
  }

  try {
    return await work();
  } finally {
    delete process.env['_TDDUX_INTERNAL_EVAL_PROJECTS_DIR'];
    delete process.env['_TDDUX_INTERNAL_EVAL_STUB_ERROR'];
  }
}

test('startSlimRun starts run-slim in a fresh folder, records how, and settles a done run', async () => {
  const base = `${root}/start-done`;
  const run = plannedRun(`${base}/set/head/run-2`);
  const ctx = stubContext(base, run, { graders: [], scaffold: null });
  const input = slimInput(run, ctx);
  const rawDir = `${run.runDir}/raw`;

  assert.equal(await withStubProjects(ctx, () => startSlimRun(run, ctx)), 'done');

  const started = readJson(`${rawDir}/started.json`, slimStartedSchema.extend({ argv: z.array(z.string()) }));
  const result = readJson(`${run.runDir}/result.json`, resultSchema);
  assert.deepEqual(
    [started.cwd, started.argv, readFileSync(`${rawDir}/prompt.txt`, 'utf8'), existsSync(input.cwd)],
    [input.cwd, [stubs, ...slimArgs(input)], 'Make it pass.\n', true],
  );
  assert.deepEqual(
    [result.backend, result.binary, result.startedAt, result.pluginTree, result.casesTree, result.initModel, result.graded],
    ['slim', stubs, started.startedAt, trees.pluginTree, trees.casesTree, sonnet, true],
  );
  assert.deepEqual(
    ['run-slim.stdout.txt', 'run-slim.stderr.txt', 'refused.txt'].map((name) => existsSync(`${rawDir}/${name}`)),
    [true, true, false],
  );
});

test('resumeSlimRun continues a stopped session from continue.txt into the next numbered --out file and log', async () => {
  const base = `${root}/resume-stopped`;
  const run = plannedRun(`${base}/set/head/run-2`);
  const ctx = stubContext(base, run, { graders: [], scaffold: null });
  const rawDir = `${run.runDir}/raw`;

  assert.equal(await withStubProjects(ctx, () => startSlimRun(run, ctx), true), 'limit');

  const session = sessionId(run.runDir, ctx.projectsDir) ?? '';
  rmSync(`${rawDir}/refused.txt`);
  assert.equal(await withStubProjects(ctx, () => resumeSlimRun(run, ctx, session), true), 'limit');
  assert.equal(await withStubProjects(ctx, () => resumeSlimRun(run, ctx, session)), 'done');
  assert.deepEqual(
    [
      readFileSync(`${rawDir}/continue.txt`, 'utf8'),
      existsSync(`${rawDir}/refused.txt`),
      ['result-resume-1.json', 'result-resume-2.json', 'run-slim-resume-1.stdout.txt', 'run-slim-resume-2.stdout.txt'].map((name) => existsSync(`${rawDir}/${name}`)),
      readJson(`${run.runDir}/result.json`, resultSchema).turns,
    ],
    ['Continue the task from where you stopped.\n', false, [true, true, true, true], 3],
  );
});

function recordStart(runDir: string, cwd: string): void {
  put(`${runDir}/raw/started.json`, JSON.stringify({ startedAt: new Date().toISOString(), cwd }));
}

function resumedIn(runDir: string): unknown {
  return readJson(`${runDir}/raw/result-resume-1.json`, slimOutputSchema).cwd;
}

test('resumeSlimRun continues in the folder raw/started.json records, not the one the run key computes', async () => {
  const base = `${root}/resume-recorded`;
  const run = plannedRun(`${base}/set/head/run-2`);
  const ctx = stubContext(base, run, { graders: [], scaffold: null });
  const recorded = `${ctx.slimRoot}/runs/started-here`;
  recordStart(run.runDir, recorded);

  assert.equal(await withStubProjects(ctx, () => resumeSlimRun(run, ctx, sessionA), true), 'limit');
  assert.deepEqual([resumedIn(run.runDir), slimInput(run, ctx).cwd === recorded], [recorded, false]);
});

test('resumeSlimRun continues in the folder the run key computes when raw/started.json is missing', async () => {
  const base = `${root}/resume-unrecorded`;
  const run = plannedRun(`${base}/set/head/run-2`);
  const ctx = stubContext(base, run, { graders: [], scaffold: null });
  mkdirSync(`${run.runDir}/raw`, { recursive: true });

  assert.equal(await withStubProjects(ctx, () => resumeSlimRun(run, ctx, sessionA), true), 'limit');
  assert.equal(resumedIn(run.runDir), slimInput(run, ctx).cwd);
});

test('resumeSlimRun refuses a raw/started.json its schema refuses, naming the file, rather than resuming in the computed folder', async () => {
  const base = `${root}/resume-corrupt`;
  const run = plannedRun(`${base}/set/head/run-2`);
  const ctx = stubContext(base, run, { graders: [], scaffold: null });
  put(`${run.runDir}/raw/started.json`, JSON.stringify({ startedAt: new Date().toISOString() }));

  await assert.rejects(withStubProjects(ctx, () => resumeSlimRun(run, ctx, sessionA)), {
    message: `${run.runDir}/raw/started.json: cwd Invalid input: expected string, received undefined`,
  });
  assert.equal(existsSync(`${run.runDir}/raw/continue.txt`), false);
});

test('resumeSlimRun refuses a recorded folder outside <slim root>/runs/ and starts nothing', async () => {
  const base = `${root}/resume-outside`;
  const run = plannedRun(`${base}/set/head/run-2`);
  const ctx = stubContext(base, run, { graders: [], scaffold: null });
  const rawDir = `${run.runDir}/raw`;
  const outside = `${ctx.slimRoot}/outside`;
  recordStart(run.runDir, outside);
  put(`${rawDir}/refused.txt`, 'kept');

  await assert.rejects(withStubProjects(ctx, () => resumeSlimRun(run, ctx, sessionA)), {
    message: `${outside} is not below ${forwardSlashes(ctx.slimRoot)}/runs/; refusing to resume in it`,
  });
  assert.deepEqual(
    ['continue.txt', 'refused.txt', 'result-resume-1.json', 'run-slim-resume-1.stdout.txt'].map((name) => existsSync(`${rawDir}/${name}`)),
    [false, true, false, false],
  );
});

test('startSlimRun empties a used run folder and fills it from the suite template', async () => {
  const base = `${root}/start-template`;
  const plain = plannedRun(`${base}/set/head/run-2`);
  const run: PlannedRun = { ...plain, suite: { ...plain.suite, target: 'kata' } };
  const template = `${base}/templates/kata`;
  put(`${template}/.git/template.json`, '{}');
  put(`${template}/package.json`, '{}');
  const ctx = stubContext(base, run, { graders: [], scaffold: null }, new Map([['kata', template]]));
  const { cwd } = slimInput(run, ctx);
  put(`${cwd}/stale.txt`, 'from an earlier run');

  assert.equal(await withStubProjects(ctx, () => startSlimRun(run, ctx)), 'done');
  assert.deepEqual([existsSync(`${cwd}/stale.txt`), existsSync(`${cwd}/package.json`)], [false, true]);
});

test('startSlimRun refuses a suite template that was not built, and a case whose inputs were not read', async () => {
  const base = `${root}/start-refused`;
  const plain = plannedRun(`${base}/set/head/run-2`);
  const run: PlannedRun = { ...plain, suite: { ...plain.suite, target: 'gone' } };

  await assert.rejects(startSlimRun(run, stubContext(base, run, { graders: [], scaffold: null })), { message: 'template gone was not built' });
  await assert.rejects(startSlimRun(plain, stubContext(base, plain, null)), {
    message: 'the inputs of apply-01 were not read before the first spawn',
  });
});

test('startSlimRun refuses to empty a run folder that resolves outside <slim root>/runs/', async () => {
  const base = `${root}/start-outside`;
  const run: PlannedRun = { ...plannedRun(`${base}/set/head/run-2`), runSetName: '../outside' };
  const ctx = stubContext(base, run, { graders: [], scaffold: null });
  const { cwd } = slimInput(run, ctx);
  put(`${base}/slim/outside-keep.txt`, 'kept');

  await assert.rejects(startSlimRun(run, ctx), { message: `${cwd} is not below ${forwardSlashes(ctx.slimRoot)}/runs/; refusing to delete it` });
  assert.equal(existsSync(`${base}/slim/outside-keep.txt`), true);
});

test('startSlimRun runs the case scaffold in the run folder before the session, and fails the run when it fails', async () => {
  const base = `${root}/start-scaffold`;
  const made = plannedRun(`${base}/made/run-2`);
  const madeCtx = stubContext(base, made, { graders: [], scaffold: Buffer.from('echo scaffolded > made.txt\n') });

  assert.equal(await withStubProjects(madeCtx, () => startSlimRun(made, madeCtx)), 'done');
  assert.equal(readFileSync(`${slimInput(made, madeCtx).cwd}/made.txt`, 'utf8'), 'scaffolded\n');

  const broken = { ...plannedRun(`${base}/broken/run-2`), k: 3 };
  const brokenCtx = stubContext(base, broken, { graders: [], scaffold: Buffer.from('exit 3\n') });
  const rawDir = `${broken.runDir}/raw`;

  assert.equal(await withStubProjects(brokenCtx, () => startSlimRun(broken, brokenCtx)), 'failed');
  assert.deepEqual(
    [readFileSync(`${rawDir}/refused.txt`, 'utf8'), existsSync(`${rawDir}/prompt.txt`), existsSync(`${broken.runDir}/result.json`)],
    [`exit null: scaffold ${rawDir}/scaffold.sh exited 3\n`, false, false],
  );
});
