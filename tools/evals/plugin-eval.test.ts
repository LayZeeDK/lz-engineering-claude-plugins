import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { z } from 'zod';

import type { Ablation, Suite } from './cases.ts';
import { readJson } from './guards.ts';
import {
  claudeCommand,
  copyTraces,
  normalizePluginEval,
  pluginEvalArgs,
  pluginEvalSchema,
  pluginEvalTarget,
  startPluginEvalRun,
  type Traces,
} from './plugin-eval.ts';
import { resultSchema, type PlannedRun } from './run-set.ts';
import { caseTarget } from './stage.ts';

const sonnet = 'claude-sonnet-5-5';
// A result.json's verdicts as written, with no key dropped and no default filled in.
const writtenArmsSchema = z.object({ arms: z.json() });
// raw/started.json, written as a plugin-eval run starts.
const pluginEvalStartedSchema = z.object({ startedAt: z.string(), argv: z.array(z.string()) });
const limitText = "exit 1: You've hit your 5-hour limit resets 6:30am (Europe/Copenhagen)";

function plannedRun(ablation: Ablation): PlannedRun {
  const suite: Suite = {
    name: 'demo',
    dir: 'W:/repo/evals/tddux/demo',
    backend: 'plugin-eval',
    ablation,
    allowTools: [],
    scaffold: false,
    heavy: false,
    allow: null,
    timeoutMinutes: 15,
    invokeTwin: null,
    target: null,
    skill: null,
  };

  return {
    runDir: `W:/set/head/${sonnet}/demo-01/run-1`,
    runSetName: 'set',
    arm: 'head',
    ref: '0'.repeat(40),
    model: sonnet,
    suite,
    caseInfo: { name: 'demo-01', dir: 'W:/repo/evals/tddux/demo/demo-01', tags: [], body: 'Say hello.\n' },
    recorded: { suite: 'demo', case: 'demo-01' },
    k: 1,
  };
}

function traceOf(model: string, extraUsage: Record<string, unknown> = {}): unknown[] {
  return [
    { type: 'system', subtype: 'init', session_id: 's', model, claude_code_version: '2.1.327' },
    {
      type: 'result',
      total_cost_usd: 0.1,
      num_turns: 2,
      modelUsage: { [model]: { inputTokens: 5, outputTokens: 6 }, ...extraUsage },
    },
  ];
}

function armRun(error: string | null): Record<string, unknown> {
  return {
    score: 1,
    passed: true,
    turns: 2,
    costUsd: 0.1,
    judgeCostUsd: 0.02,
    durationSeconds: 20,
    error,
    tracePath: 'W:/temp/claude-eval-x/out/trace.jsonl',
    graders: [{ name: 'skill-fired', passed: true, weight: 1, withOnly: false, scored: true }],
  };
}

function cliJson(overrides: { partial?: boolean; error?: string | null; withoutError?: string | null; name?: string; ablated?: boolean } = {}): unknown {
  const ablated = overrides.ablated ?? false;

  return {
    schemaVersion: 1,
    durationSeconds: 25,
    partial: overrides.partial ?? false,
    suite: { modelOverride: sonnet },
    cases: [
      {
        name: overrides.name ?? 'demo-01',
        arms: {
          with: [armRun(overrides.error ?? null)],
          without: ablated ? [armRun(overrides.withoutError ?? null)] : [],
        },
      },
    ],
  };
}

const meta = { startedAt: '2026-11-25T00:00:00.000Z', binary: 'W:/bin/claude.exe', pluginTree: 'p'.repeat(40), casesTree: 'c'.repeat(40) };
const bothTraces: Traces = { with: traceOf(sonnet), without: null };

function outcome(json: unknown, traces: Traces = bothTraces, ablation: Ablation = 'none'): string {
  const normalized = normalizePluginEval(json, traces, plannedRun(ablation), meta);

  return normalized.outcome === 'done' ? `done${normalized.result.maxTurns ? ' max-turns' : ''}` : normalized.outcome;
}

test('pluginEvalArgs puts the target first, one run per invocation, and --allow-tools last', () => {
  assert.deepEqual(
    pluginEvalArgs({
      target: 'W:/stage/000000000000/tddux',
      caseName: 'demo-01',
      model: sonnet,
      ablation: 'with-without',
      allowTools: ['Write', 'Edit'],
      scaffold: true,
      rawDir: 'W:/set/run-1/raw',
    }),
    [
      'plugin',
      'eval',
      'W:/stage/000000000000/tddux',
      '--case',
      'demo-01',
      '--runs',
      '1',
      '--model',
      sonnet,
      '--ablation',
      'with-without',
      '--threshold',
      '0',
      '--trust-plugin',
      '--no-publish',
      '--keep-temp',
      '--judge-model',
      'claude-sonnet-5-5',
      '--output-dir',
      'W:/set/run-1/raw',
      '--json',
      'W:/set/run-1/raw/plugin-eval.json',
      '--scaffold',
      '--allow-tools',
      'Write',
      'Edit',
    ],
  );
});

test('copyTraces copies each arm trace into raw/ and then removes the kept claude-eval sandbox, and no other folder', () => {
  const root = mkdtempSync(join(tmpdir(), 'tddux-evals-traces-')).replaceAll('\\', '/');

  try {
    const sandbox = `${root}/claude-eval-AbC123`;
    const other = `${root}/elsewhere`;
    const rawDir = `${root}/raw`;
    mkdirSync(`${sandbox}/out`, { recursive: true });
    mkdirSync(`${other}/out`, { recursive: true });
    mkdirSync(rawDir);
    writeFileSync(`${sandbox}/out/trace.jsonl`, '{"type":"system"}\n');
    writeFileSync(`${other}/out/trace.jsonl`, '{"type":"result"}\n');
    const json = {
      cases: [{ arms: { with: [{ tracePath: `${sandbox}/out/trace.jsonl` }], without: [{ tracePath: `${other}/out/trace.jsonl` }] } }],
    };

    assert.deepEqual(copyTraces(json, rawDir, root), { with: [{ type: 'system' }], without: [{ type: 'result' }] });
    assert.equal(readFileSync(`${rawDir}/trace-with.jsonl`, 'utf8'), '{"type":"system"}\n');
    assert.deepEqual([existsSync(sandbox), existsSync(`${other}/out/trace.jsonl`)], [false, true]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('copyTraces keeps a claude-eval folder that is not directly inside the temp folder', () => {
  const root = mkdtempSync(join(tmpdir(), 'tddux-evals-traces-')).replaceAll('\\', '/');

  try {
    const outside = `${root}/project/claude-eval-AbC123`;
    const rawDir = `${root}/raw`;
    mkdirSync(`${outside}/out`, { recursive: true });
    mkdirSync(rawDir);
    writeFileSync(`${outside}/out/trace.jsonl`, '{"type":"system"}\n');
    const json = { cases: [{ arms: { with: [{ tracePath: `${outside}/out/trace.jsonl` }] } }] };

    assert.deepEqual(copyTraces(json, rawDir, root), { with: [{ type: 'system' }], without: null });
    assert.equal(existsSync(`${outside}/out/trace.jsonl`), true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('claudeCommand runs a .ts stand-in under this Node.js and anything else directly', () => {
  assert.deepEqual(claudeCommand({ _TDDUX_INTERNAL_EVAL_CLAUDE: 'W:/tools/stubs.ts' }), { file: process.execPath, prefix: ['W:/tools/stubs.ts'] });
  assert.deepEqual(claudeCommand({ _TDDUX_INTERNAL_EVAL_CLAUDE: 'W:/bin/claude.exe' }), { file: 'W:/bin/claude.exe', prefix: [] });
  assert.match(claudeCommand({}).file, /claude-code[/\\]bin[/\\]claude\.exe$/);
});

test('pluginEvalTarget is the case target of the ref for the cases tree the run records, and refuses an arm without a ref', () => {
  const run = plannedRun('none');
  assert.equal(pluginEvalTarget('W:/stage', run, 'aaa+bbb'), caseTarget('W:/stage', run.ref ?? '', 'aaa+bbb'));
  assert.notEqual(pluginEvalTarget('W:/stage', run, 'aaa+bbb'), pluginEvalTarget('W:/stage', run, 'aaa+ccc'));
  assert.throws(() => pluginEvalTarget('W:/stage', { ...run, ref: null }, 'aaa+bbb'), /no ref/);
});

test('normalizePluginEval sorts every run state the CLI can leave', () => {
  assert.deepEqual(
    [
      outcome(cliJson()),
      outcome(cliJson({ partial: true })),
      outcome(cliJson({ error: limitText })),
      outcome(cliJson({ error: 'exit 1: Reached maximum number of turns (3)' })),
      outcome(cliJson({ error: 'exit 1: API Error' })),
      outcome(null),
      outcome(cliJson(), { with: null, without: null }),
      outcome(cliJson(), { with: traceOf('claude-opus-5-5'), without: null }),
      outcome(cliJson(), { with: traceOf(sonnet, { 'claude-haiku-4-5-20251001': { inputTokens: 1 } }), without: null }),
      outcome(cliJson({ name: 'demo-02' })),
      outcome(cliJson({ ablated: true }), { with: traceOf(sonnet), without: traceOf(sonnet) }, 'with-without'),
      outcome(cliJson({ ablated: true, withoutError: limitText }), { with: traceOf(sonnet), without: traceOf(sonnet) }, 'with-without'),
      outcome(cliJson({ ablated: true }), { with: traceOf(sonnet), without: null }, 'with-without'),
      outcome(cliJson({ ablated: true }), { with: traceOf(sonnet), without: traceOf(sonnet) }, 'none'),
    ],
    [
      'done',
      'failed',
      'limit',
      'done max-turns',
      'failed',
      'failed',
      'failed',
      'failed',
      'done',
      'failed',
      'done',
      'limit',
      'failed',
      'failed',
    ],
  );
});

test('a model mismatch fails with a reason naming both models', () => {
  const normalized = normalizePluginEval(cliJson(), { with: traceOf('claude-opus-5-5'), without: null }, plannedRun('none'), meta);

  assert.deepEqual(
    normalized.outcome === 'done' ? null : normalized.reason,
    'model mismatch: claude-opus-5-5 ran where claude-sonnet-5-5 was requested',
  );
});

// A CLI result whose one case holds these arm runs; `without` left out drops the key.
function armsJson(withRuns: readonly unknown[], withoutRuns?: readonly unknown[], extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    schemaVersion: 1,
    durationSeconds: 25,
    partial: false,
    ...extra,
    cases: [{ name: 'demo-01', arms: withoutRuns === undefined ? { with: withRuns } : { with: withRuns, without: withoutRuns } }],
  };
}

function verdict(json: unknown, traces: Traces = bothTraces, ablation: Ablation = 'none'): string {
  const normalized = normalizePluginEval(json, traces, plannedRun(ablation), meta);

  return normalized.outcome === 'done' ? 'done' : `${normalized.outcome}: ${normalized.reason}`;
}

const both: Traces = { with: traceOf(sonnet), without: traceOf(sonnet) };

test('normalizePluginEval gives the reason for each run it refuses', () => {
  const ok = armRun(null);
  const { error: _dropped, ...noError } = ok;

  assert.deepEqual(
    [
      verdict({ ...armsJson([ok], []), schemaVersion: 2 }),
      verdict({ ...armsJson([ok], []), cases: [{ name: 'demo-01', arms: { with: [ok] } }, { name: 'demo-01', arms: { with: [ok] } }] }),
      verdict(armsJson([], [])),
      verdict(armsJson([ok, ok], [])),
      verdict(armsJson([ok], [], { partial: true })),
      verdict(armsJson([ok], [], { partial: true, partialReason: 'the judge crashed' })),
      verdict(armsJson([ok], [{ ...ok, aborted: true }]), both, 'with-without'),
      verdict(armsJson([armRun('exit 12: API Error')], [])),
      verdict(armsJson([armRun('API Error exit 1: later')], [])),
      verdict(armsJson([armRun(limitText)], [])),
      verdict(armsJson([ok], [{ ...ok, error_type: 'rate_limit' }]), both, 'with-without'),
      verdict(armsJson([ok], [ok]), { with: traceOf(sonnet), without: null }, 'with-without'),
      verdict(armsJson([ok], []), { with: null, without: null }),
      verdict(armsJson([ok], [{ ...ok, graders: [{ name: 'x', passed: 'yes' }] }]), both, 'with-without'),
      verdict(armsJson([{ ...ok, graders: ['x'] }], [])),
      verdict(armsJson([{ ...ok, graders: [{ name: 1, passed: true }] }], [])),
      verdict(armsJson([{ ...ok, graders: [{ name: 'a', passed: true }, { name: 'b' }] }], [])),
      verdict(armsJson([noError], [])),
      verdict(armsJson([ok])),
    ],
    [
      'failed: plugin-eval.json is missing or not schemaVersion 1',
      'failed: plugin-eval.json does not hold exactly the case demo-01',
      'failed: plugin-eval.json does not hold one run per arm',
      'failed: plugin-eval.json does not hold one run per arm',
      'failed: the run is partial (no reason given)',
      'failed: the run is partial (the judge crashed)',
      'failed: the run is partial (no reason given)',
      'failed: the run reports an error: API Error',
      'failed: the run reports an error: API Error exit 1: later',
      `limit: usage limit: ${limitText.replace('exit 1: ', '')}`,
      'limit: usage limit: rate-limit error type',
      'failed: a trace is missing',
      'failed: a trace is missing',
      'failed: an arm run has no readable graders',
      'failed: an arm run has no readable graders',
      'failed: an arm run has no readable graders',
      'failed: an arm run has no readable graders',
      'done',
      'done',
    ],
  );
});

test('a CLI verdict whose scored is absent or not a boolean counts as scored, and false stays unscored', () => {
  const graders = [
    { name: 'absent', passed: true },
    { name: 'text', passed: true, scored: 'yes' },
    { name: 'unscored', passed: false, scored: false },
  ];
  const json = armsJson([{ ...armRun(null), graders }], []);

  assert.deepEqual(
    pluginEvalSchema('demo-01').parse(json).cases[0].arms.with[0]?.graders?.map(({ name, scored }) => [name, scored]),
    [
      ['absent', true],
      ['text', true],
      ['unscored', false],
    ],
  );
});

test('normalizePluginEval reads output that is not an object, another case, arms that are not an object and arm runs that are not objects', () => {
  const ok = armRun(null);
  const oneCase = (only: unknown): unknown => ({ ...armsJson([ok], []), cases: [only] });

  assert.deepEqual(
    [
      verdict(null),
      verdict(oneCase({ name: 'demo-02', arms: { with: [ok] } })),
      verdict(oneCase({ name: 'demo-01', arms: [] })),
      verdict(oneCase({ name: 'demo-01', arms: { with: 'x' } })),
      verdict(oneCase({ name: 'demo-01', arms: { with: [ok], without: [7] } }), both, 'with-without'),
      verdict(oneCase({ name: 'demo-01', arms: { with: [ok], without: null } })),
    ],
    [
      'failed: plugin-eval.json is missing or not schemaVersion 1',
      'failed: plugin-eval.json does not hold exactly the case demo-01',
      'failed: plugin-eval.json does not hold exactly the case demo-01',
      'failed: plugin-eval.json does not hold one run per arm',
      'failed: plugin-eval.json does not hold one run per arm',
      'done',
    ],
  );
});

test('the plugin-eval.json schema names the reason a run refuses for each malformed part', () => {
  const ok = armRun(null);
  const oneCase = (only: unknown): unknown => ({ ...armsJson([ok], []), cases: [only] });
  const reasons = [
    null,
    { ...armsJson([ok], []), schemaVersion: 2 },
    { ...armsJson([ok], []), cases: [] },
    oneCase('x'),
    oneCase({ name: 'demo-01', arms: [] }),
    oneCase({ name: 'demo-01', arms: { with: 'x' } }),
    oneCase({ name: 'demo-01', arms: { with: [7] } }),
  ].map((json) => pluginEvalSchema('demo-01').safeParse(json).error?.issues[0]?.message);

  assert.deepEqual(reasons, [
    'plugin-eval.json is missing or not schemaVersion 1',
    'plugin-eval.json is missing or not schemaVersion 1',
    'plugin-eval.json does not hold exactly the case demo-01',
    'plugin-eval.json does not hold exactly the case demo-01',
    'plugin-eval.json does not hold exactly the case demo-01',
    'plugin-eval.json does not hold one run per arm',
    'plugin-eval.json does not hold one run per arm',
  ]);
});

test('normalizePluginEval reads a partial flag that is not a boolean as partial, and missing counts and costs as 0', () => {
  const { turns: _turns, costUsd: _cost, judgeCostUsd: _judge, ...uncounted } = armRun(null);
  const { durationSeconds: _seconds, ...untimed } = armsJson([uncounted], []);
  const normalized = normalizePluginEval(untimed, bothTraces, plannedRun('none'), meta);

  assert.deepEqual(
    [
      verdict(armsJson([armRun(null)], [], { partial: 'no' })),
      normalized.outcome === 'done' ? [normalized.result.seconds, normalized.result.turns, normalized.result.costUsd, normalized.result.judgeCostUsd] : normalized.reason,
    ],
    ['failed: the run is partial (no reason given)', [0, 0, 0, 0]],
  );
});

test('copyTraces copies nothing for output that names no trace', () => {
  assert.deepEqual(copyTraces(null, tmpdir()), { with: null, without: null });
});

test('a done run of one arm records the scored flag of each grader, the CLI version and that it was graded', () => {
  const normalized = normalizePluginEval(
    armsJson([{ ...armRun(null), graders: [{ name: 'a', passed: false, scored: false }, { name: 'b', passed: true }] }], []),
    bothTraces,
    plannedRun('none'),
    meta,
  );

  assert.deepEqual(
    normalized.outcome === 'done'
      ? [normalized.result.arms, normalized.result.claudeCodeVersion, normalized.result.graded, normalized.result.maxTurns]
      : normalized.reason,
    [
      {
        with: [
          { name: 'a', passed: false, scored: false },
          { name: 'b', passed: true, scored: true },
        ],
        without: null,
      },
      '2.1.327',
      true,
      false,
    ],
  );
});

test('pluginEvalArgs leaves out --scaffold and passes a single allowed tool', () => {
  assert.deepEqual(
    pluginEvalArgs({ target: 'W:/t', caseName: 'c', model: sonnet, ablation: 'none', allowTools: ['Write'], scaffold: false, rawDir: 'W:/raw' }).slice(-4),
    ['--json', 'W:/raw/plugin-eval.json', '--allow-tools', 'Write'],
  );
  assert.deepEqual(
    pluginEvalArgs({ target: 'W:/t', caseName: 'c', model: sonnet, ablation: 'none', allowTools: [], scaffold: false, rawDir: 'W:/raw' }).slice(-2),
    ['--json', 'W:/raw/plugin-eval.json'],
  );
});

test('copyTraces removes only a folder named claude-eval-<letters and digits> whose trace sits in out/', () => {
  const root = mkdtempSync(join(tmpdir(), 'tddux-evals-traces-')).replaceAll('\\', '/');

  try {
    const kept = [`${root}/claude-eval-AbC/notout`, `${root}/xclaude-eval-AbC/out`, `${root}/claude-eval-AbC-x/out`];
    const rawDir = `${root}/raw`;
    mkdirSync(rawDir);

    for (const folder of kept) {
      mkdirSync(folder, { recursive: true });
      writeFileSync(`${folder}/trace.jsonl`, '{"type":"system"}\n');
      copyTraces({ cases: [{ arms: { with: [{ tracePath: `${folder}/trace.jsonl` }] } }] }, rawDir, root);
    }

    assert.deepEqual(
      kept.map((folder) => existsSync(`${folder}/trace.jsonl`)),
      [true, true, true],
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

const stubs = join(import.meta.dirname, 'stubs.ts');
const trees = { pluginTree: 'p'.repeat(40), casesTree: 'c'.repeat(40) };

test('startPluginEvalRun runs the claude stand-in, records its argv and settles a done run into result.json', async () => {
  const root = mkdtempSync(join(tmpdir(), 'tddux-evals-start-')).replaceAll('\\', '/');

  try {
    const run = { ...plannedRun('with-without'), runDir: `${root}/set/head/${sonnet}/demo-01/run-1` };
    const rawDir = `${run.runDir}/raw`;
    const ctx = { stageRoot: `${root}/stage`, claude: { file: process.execPath, prefix: [stubs] }, trees: () => trees };

    assert.equal(await startPluginEvalRun(run, ctx), 'done');

    const started = readJson(`${rawDir}/started.json`, pluginEvalStartedSchema);
    assert.deepEqual(started.argv, [
      stubs,
      ...pluginEvalArgs({
        target: caseTarget(`${root}/stage`, run.ref ?? '', trees.casesTree),
        caseName: 'demo-01',
        model: sonnet,
        ablation: 'with-without',
        allowTools: [],
        scaffold: false,
        rawDir,
      }),
    ]);

    const result = readJson(`${run.runDir}/result.json`, resultSchema);
    assert.deepEqual(
      [result.backend, result.binary, result.startedAt, result.pluginTree, result.casesTree, result.initModel, readJson(`${run.runDir}/result.json`, writtenArmsSchema)],
      [
        'plugin-eval',
        stubs,
        started.startedAt,
        trees.pluginTree,
        trees.casesTree,
        sonnet,
        { arms: { with: [{ name: 'stub', passed: true, scored: true }], without: [{ name: 'stub', passed: true, scored: true }] } },
      ],
    );
    assert.deepEqual(
      ['trace-with.jsonl', 'trace-without.jsonl', 'plugin-eval.stdout.txt', 'plugin-eval.stderr.txt', 'refused.txt'].map((name) => existsSync(`${rawDir}/${name}`)),
      [true, true, true, true, false],
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('startPluginEvalRun stops a stand-in still running at twice the suite timeout and fails the run with no result', async () => {
  const root = mkdtempSync(join(tmpdir(), 'tddux-evals-start-')).replaceAll('\\', '/');

  try {
    const hang = `${root}/hang.ts`;
    writeFileSync(hang, 'setInterval(() => undefined, 60_000);\n');
    const base = plannedRun('none');
    const run = { ...base, runDir: `${root}/run-1`, suite: { ...base.suite, timeoutMinutes: 0.005 } };
    const ctx = { stageRoot: `${root}/stage`, claude: { file: process.execPath, prefix: [hang] }, trees: () => trees };

    assert.equal(await startPluginEvalRun(run, ctx), 'failed');
    assert.deepEqual(
      [readFileSync(`${root}/run-1/raw/refused.txt`, 'utf8').replace(/^exit \S+: /, ''), existsSync(`${root}/run-1/result.json`)],
      ['timed out after 0.01 min\n', false],
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// A wait on a real clock while setTimeout is mocked (setInterval stays real); it keeps no process alive.
function realWait(ms: number): Promise<void> {
  return new Promise((resume) => {
    const interval = setInterval(() => {
      clearInterval(interval);
      resume();
    }, ms);
    interval.unref();
  });
}

test('startPluginEvalRun stops the stand-in at twice the suite timeout to the millisecond, not one earlier', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const root = mkdtempSync(join(tmpdir(), 'tddux-evals-start-')).replaceAll('\\', '/');
  const hang = `${root}/hang.ts`;
  writeFileSync(hang, 'setInterval(() => undefined, 60_000);\n');
  const base = plannedRun('none');
  const run = { ...base, runDir: `${root}/run-1`, suite: { ...base.suite, timeoutMinutes: 0.5 } };
  const ctx = { stageRoot: `${root}/stage`, claude: { file: process.execPath, prefix: [hang] }, trees: () => trees };
  const settled: string[] = [];
  const started = startPluginEvalRun(run, ctx).then((outcome) => {
    settled.push(outcome);
  });

  try {
    t.mock.timers.tick(59_999);
    await realWait(1000);
    const early = [...settled];
    t.mock.timers.tick(1);
    await Promise.race([started, realWait(10_000)]);

    assert.deepEqual(
      [early, settled, readFileSync(`${root}/run-1/raw/refused.txt`, 'utf8').replace(/^exit \S+: /, '')],
      [[], ['failed'], 'timed out after 1 min\n'],
    );
  } finally {
    t.mock.timers.tick(60_000);
    await started;
    rmSync(root, { recursive: true, force: true });
  }
});

test('a done run carries the verdicts, the models from the traces and the cost of both arms', () => {
  const normalized = normalizePluginEval(
    cliJson({ ablated: true }),
    { with: traceOf(sonnet, { 'claude-haiku-4-5-20251001': { inputTokens: 1 } }), without: traceOf(sonnet) },
    plannedRun('with-without'),
    meta,
  );

  assert.equal(normalized.outcome, 'done');

  if (normalized.outcome === 'done') {
    const { result } = normalized;
    assert.deepEqual(
      {
        initModel: result.initModel,
        modelsUsed: result.modelsUsed,
        costUsd: result.costUsd,
        judgeCostUsd: result.judgeCostUsd,
        seconds: result.seconds,
        turns: result.turns,
        tokens: result.tokens,
        arms: result.arms,
        claudeCodeVersion: result.claudeCodeVersion,
      },
      {
        initModel: sonnet,
        modelsUsed: [sonnet, 'claude-haiku-4-5-20251001'],
        costUsd: 0.2,
        judgeCostUsd: 0.04,
        seconds: 25,
        turns: 2,
        tokens: { input: 11, output: 12, cacheRead: 0, cacheCreation: 0 },
        arms: {
          with: [{ name: 'skill-fired', passed: true, scored: true }],
          without: [{ name: 'skill-fired', passed: true, scored: true }],
        },
        claudeCodeVersion: '2.1.327',
      },
    );
  }
});
