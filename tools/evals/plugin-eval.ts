// The `claude plugin eval` backend: one invocation per arm x model x case x run, since the command has no resume. The
// CLI's JSON goes to raw/plugin-eval.json and its traces are copied into raw/ at once (they live in temp folders that
// are not kept); the harness writes result.json only after its own checks. Repository-only; nothing here ships with
// the plugin.
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { z } from 'zod';
import type { Ablation } from './cases.ts';
import { jsonLines, readJson } from './guards.ts';
import { settleRun, type Normalized, type PlannedRun, type RunOutcome, type Trees } from './run-set.ts';
import { scriptOrBinary, spawnLogged, type Command } from './spawn.ts';
import { caseTarget } from './stage.ts';
import { limitStopped, modelRefusal, traceLineSchema, traceModels, traceResult } from './trace.ts';

// A count or cost the CLI wrote; anything but a number reads as 0.
const countOrZero = z.number().catch(0);

export function claudeCommand(env: NodeJS.ProcessEnv): Command {
  return scriptOrBinary(
    env['_TDDUX_INTERNAL_EVAL_CLAUDE'] ?? join(homedir(), '.local/bin/node_modules/@anthropic-ai/claude-code/bin/claude.exe'),
  );
}

export interface PluginEvalInput {
  readonly target: string;
  readonly caseName: string;
  readonly model: string;
  readonly ablation: Ablation;
  readonly allowTools: readonly string[];
  readonly scaffold: boolean;
  readonly rawDir: string;
}

// The target goes first and --allow-tools last: that flag reads every following word as a tool name.
export function pluginEvalArgs(input: PluginEvalInput): string[] {
  return [
    ...['plugin', 'eval', input.target, '--case', input.caseName, '--runs', '1', '--model', input.model],
    // Without --keep-temp the CLI deletes the sandbox that holds the trace before it exits (2.1.327, measured).
    ...['--ablation', input.ablation, '--threshold', '0', '--trust-plugin', '--no-publish', '--keep-temp'],
    ...['--judge-model', 'claude-sonnet-5-5', '--output-dir', input.rawDir, '--json', `${input.rawDir}/plugin-eval.json`],
    ...(input.scaffold ? ['--scaffold'] : []),
    ...(input.allowTools.length > 0 ? ['--allow-tools', ...input.allowTools] : []),
  ];
}

export interface Traces {
  readonly with: readonly unknown[] | null;
  readonly without: readonly unknown[] | null;
}

export interface RunMeta extends Trees {
  readonly startedAt: string;
  readonly binary: string;
}

const oneRunPerArm = 'plugin-eval.json does not hold one run per arm';
const notVersion1 = 'plugin-eval.json is missing or not schemaVersion 1';

function notTheCase(caseName: string): string {
  return `plugin-eval.json does not hold exactly the case ${caseName}`;
}

function failed(reason: string): Normalized {
  return { outcome: 'failed', reason };
}

// One arm run. Every field reads leniently, so only a run that is not an object makes its arm unreadable; the keys
// the schema does not name stay, for limitStopped to read an error type from.
const armRunSchema = z.looseObject(
  {
    error: z.unknown().optional(),
    aborted: z.boolean().catch(false),
    // A grader without a string name and a boolean passed leaves the run without readable graders; one whose `scored`
    // is absent or not a boolean counts as scored.
    graders: z
      .array(z.object({ name: z.string(), passed: z.boolean(), scored: z.boolean().catch(true) }).readonly())
      .readonly()
      .nullable()
      .catch(null),
    turns: countOrZero,
    costUsd: countOrZero,
    judgeCostUsd: countOrZero,
    tracePath: z.string().nullable().catch(null),
  },
  { error: oneRunPerArm },
);

export type ArmRun = z.infer<typeof armRunSchema>;

// An arm's runs; absent or null is none, and anything but a list of objects fails the parse.
const armRunsSchema = z
  .array(armRunSchema, { error: oneRunPerArm })
  .nullish()
  .transform((runs): ArmRun[] => runs ?? []);

// The `--json` output of `claude plugin eval` for one case; each part that fails the parse names the reason the run
// refuses with.
export function pluginEvalSchema(caseName: string) {
  const notThisCase = { error: notTheCase(caseName) };

  return z.object(
    {
      schemaVersion: z.literal(1, { error: notVersion1 }),
      cases: z.tuple(
        [z.object({ name: z.string().nullable().catch(null), arms: z.object({ with: armRunsSchema, without: armRunsSchema }, notThisCase) }, notThisCase)],
        notThisCase,
      ),
      partial: z.boolean().catch(true),
      partialReason: z.unknown().optional(),
      durationSeconds: countOrZero,
    },
    { error: notVersion1 },
  );
}

// raw/started.json, written as a plugin-eval run starts.
export const pluginEvalStartedSchema = z.object({ startedAt: z.string(), argv: z.array(z.string()) });

// Verdicts come from each arm run's graders[], never from score or passRate: under with-without the CLI leaves
// tool_used Skill graders out of the score.
export function normalizePluginEval(json: unknown, traces: Traces, run: PlannedRun, meta: RunMeta): Normalized {
  const parsed = pluginEvalSchema(run.caseInfo.name).safeParse(json);

  if (!parsed.success) {
    return failed(parsed.error.issues[0]?.message ?? notVersion1);
  }

  const {
    cases: [only],
  } = parsed.data;

  if (only.name !== run.caseInfo.name) {
    return failed(notTheCase(run.caseInfo.name));
  }

  const { with: withRuns, without: withoutRuns } = only.arms;
  const ablated = run.suite.ablation === 'with-without';

  const armRun = withRuns[0];
  const baselineRun = withoutRuns[0];

  if (armRun === undefined || withRuns.length !== 1 || withoutRuns.length !== (ablated ? 1 : 0)) {
    return failed(oneRunPerArm);
  }

  const sideRuns = [armRun, ...(baselineRun === undefined ? [] : [baselineRun])];
  const errors = sideRuns.flatMap(({ error }) => {
    return error === null || error === undefined ? [] : [typeof error === 'string' ? error.replace(/^exit \d+: /, '') : String(error)];
  });
  const limited = errors.find((error) => limitStopped(error)) ?? (sideRuns.some((side) => limitStopped(null, side)) ? 'rate-limit error type' : undefined);

  // A usage-limited run scores 0 and the suite is not marked partial, so its error text is the only sign.
  if (limited !== undefined) {
    return { outcome: 'limit', reason: `usage limit: ${limited}` };
  }

  if (parsed.data.partial || sideRuns.some((side) => side.aborted)) {
    return failed(`the run is partial (${String(parsed.data.partialReason ?? 'no reason given')})`);
  }

  const otherError = errors.find((error) => !error.startsWith('Reached maximum number of turns'));

  if (otherError !== undefined) {
    return failed(`the run reports an error: ${otherError}`);
  }

  const wanted = ablated ? [traces.with, traces.without] : [traces.with];
  const traceList = wanted.filter((trace) => trace !== null);

  if (traceList.length !== wanted.length) {
    return failed('a trace is missing');
  }

  const models = traceList.map((trace) => traceModels(trace));
  const refusal = models.map(({ init, used }) => modelRefusal(run.model, init, used)).find((reason) => reason !== null);

  if (refusal !== undefined) {
    return failed(refusal);
  }

  const withVerdicts = armRun.graders;
  const withoutVerdicts = baselineRun?.graders ?? null;

  if (withVerdicts === null || (ablated && withoutVerdicts === null)) {
    return failed('an arm run has no readable graders');
  }

  // A trace without a result line names no used model, so the refusal above has already failed it.
  const facts = traceList.map((trace) => traceResult(trace)).filter((fact) => fact !== null);
  const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

  return {
    outcome: 'done',
    result: {
      schemaVersion: 1,
      backend: 'plugin-eval',
      runSet: run.runSetName,
      arm: run.arm,
      ref: run.ref,
      pluginTree: meta.pluginTree,
      casesTree: meta.casesTree,
      suite: run.recorded.suite,
      case: run.recorded.case,
      k: run.k,
      requestedModel: run.model,
      initModel: models[0]?.init ?? null,
      modelsUsed: [...new Set(models.flatMap(({ used }) => used))],
      claudeCodeVersion: models[0]?.claudeCodeVersion ?? null,
      binary: meta.binary,
      startedAt: meta.startedAt,
      seconds: parsed.data.durationSeconds,
      turns: armRun.turns,
      costUsd: sum(sideRuns.map((side) => side.costUsd)),
      judgeCostUsd: sum(sideRuns.map((side) => side.judgeCostUsd)),
      tokens: {
        input: sum(facts.map((fact) => fact.tokens.input)),
        output: sum(facts.map((fact) => fact.tokens.output)),
        cacheRead: sum(facts.map((fact) => fact.tokens.cacheRead)),
        cacheCreation: sum(facts.map((fact) => fact.tokens.cacheCreation)),
      },
      // Every error left is a max-turns stop: any other error failed the run above.
      maxTurns: errors.length > 0,
      graded: true,
      arms: { with: withVerdicts, without: ablated ? withoutVerdicts : null },
    },
  };
}

// The trace path of each arm's first run, read whatever the rest of the output holds, so a run that fails its checks
// still has its traces copied and its sandbox removed.
const firstTracePath = z
  .tuple([z.object({ tracePath: z.string() })], z.unknown())
  .transform(([first]): string | null => first.tracePath)
  .catch(null);
const tracePathsSchema = z.object({
  cases: z.tuple([z.object({ arms: z.object({ with: firstTracePath, without: firstTracePath }) })], z.unknown()),
});

// Copies each arm's trace into raw/ before anything else reads it, and gives back the copies' entries. The sandbox
// --keep-temp kept (<sandbox>/out/trace.jsonl, named claude-eval-<id>, directly inside the temp folder) goes once both
// traces are copied. The path comes from the CLI's output, so a folder anywhere else is left alone.
export function copyTraces(json: unknown, rawDir: string, tempRoot: string = tmpdir()): Traces {
  const realTempRoot = realpathSync.native(tempRoot);
  const sandboxes = new Set<string>();
  const paths = tracePathsSchema.safeParse(json).data?.cases[0].arms;
  const copy = (side: 'with' | 'without'): unknown[] | null => {
    const source = paths?.[side] ?? null;

    if (source === null || !existsSync(source)) {
      return null;
    }

    const target = `${rawDir}/trace-${side}.jsonl`;
    copyFileSync(source, target);

    const sandbox = dirname(dirname(source));

    if (
      basename(dirname(source)) === 'out' &&
      /^claude-eval-[A-Za-z0-9]+$/.test(basename(sandbox)) &&
      realpathSync.native(dirname(sandbox)) === realTempRoot
    ) {
      sandboxes.add(sandbox);
    }

    return jsonLines(readFileSync(target, 'utf8'), traceLineSchema);
  };
  const traces = { with: copy('with'), without: copy('without') };

  for (const sandbox of sandboxes) {
    rmSync(sandbox, { recursive: true });
  }

  return traces;
}

function readCliJson(file: string): unknown {
  try {
    return existsSync(file) ? readJson(file, z.json()) : null;
  } catch {
    return null;
  }
}

export interface PluginEvalContext {
  readonly stageRoot: string;
  readonly claude: Command;
  readonly trees: (run: PlannedRun) => Trees;
}

export function pluginEvalTarget(stageRoot: string, run: PlannedRun, cases: string | null): string {
  if (run.ref === null || cases === null) {
    throw new Error(`arm ${run.arm} has no ref; a plugin-eval suite needs a packaged plugin`);
  }

  return caseTarget(stageRoot, run.ref, cases);
}

export async function startPluginEvalRun(run: PlannedRun, ctx: PluginEvalContext): Promise<RunOutcome> {
  const rawDir = `${run.runDir}/raw`;
  const trees = ctx.trees(run);
  const args = pluginEvalArgs({
    target: pluginEvalTarget(ctx.stageRoot, run, trees.casesTree),
    caseName: run.caseInfo.name,
    model: run.model,
    ablation: run.suite.ablation,
    allowTools: run.suite.allowTools,
    scaffold: run.suite.scaffold,
    rawDir,
  });
  const startedAt = new Date().toISOString();
  mkdirSync(rawDir, { recursive: true });
  writeFileSync(`${rawDir}/started.json`, `${JSON.stringify({ startedAt, argv: [...ctx.claude.prefix, ...args] }, null, 2)}\n`);
  // One invocation runs the with arm, the without arm and the judge, so it gets twice the suite's timeout.
  const minutes = run.suite.timeoutMinutes * 2;
  const { status, timedOut } = await spawnLogged(ctx.claude, args, rawDir, 'plugin-eval', minutes * 60_000);

  if (timedOut) {
    return settleRun(run.runDir, { outcome: 'failed', reason: `timed out after ${String(minutes)} min` }, status);
  }

  const json = readCliJson(`${rawDir}/plugin-eval.json`);
  const traces = copyTraces(json, rawDir);
  const normalized = normalizePluginEval(json, traces, run, {
    startedAt,
    binary: ctx.claude.prefix[0] ?? ctx.claude.file,
    ...trees,
  });

  return settleRun(run.runDir, normalized, status);
}
