// A run set: `<run set>/run-set.json` names cells (an arm, its packaged ref, models with runs per model, suites), and
// each run gets `<run set>/<arm>/<model>/<case>/run-<k>/`. A run is done when the harness has written its
// result.json. Repository-only; nothing here ships with the plugin.
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, relative, resolve } from 'node:path';

import { z } from 'zod';

import { findSuite, listCases, type CaseInfo, type Suite } from './cases.ts';
import { assertName, errorMessage, exactObject, readJson } from './guards.ts';
import { currentName, oldName } from './names.ts';

const namesError = { error: 'must be a list of names' };
const names = z.array(z.string(namesError), namesError);

const suiteSelectSchema = exactObject({
  suite: z.string({ error: 'must be a suite name' }),
  tags: names.optional(),
  cases: names.optional(),
});

export type SuiteSelect = z.infer<typeof suiteSelectSchema>;

const refError = { error: 'must be a full 40-hex commit or null' };
const runsError = { error: 'must be a positive whole number' };
const modelsError = { error: 'must map models to runs per model' };
const suitesError = { error: 'needs at least one suite' };

const cellSchema = exactObject({
  arm: z.string({ error: 'must be an arm name' }),
  ref: z.string(refError).regex(/^[0-9a-f]{40}$/, refError).nullable(),
  models: z.record(z.string(), z.int(runsError).min(1, runsError), modelsError).refine((models) => Object.keys(models).length > 0, modelsError),
  suites: z.array(suiteSelectSchema, suitesError).min(1, suitesError),
});

export type Cell = z.infer<typeof cellSchema>;

// A recorded pass rate the run set reproduces. case-fired counts a case whose grader passed in at least half its runs
// (the old harness's "fired = rate >= 0.5"), case-quiet one whose grader passed in more than half (fired rate below
// 0.5), and run counts each run.
const recordedCellSchema = exactObject({
  label: z.string(),
  cell: z.string(),
  model: z.string(),
  suite: z.string(),
  tags: z.array(z.string()).optional(),
  grader: z.string(),
  unit: z.enum(['case-fired', 'case-quiet', 'run']),
  passed: z.int().min(0),
  total: z.int().min(0),
}).refine(({ passed, total }) => passed <= total, { path: ['passed'], error: 'must not exceed total' });

export type RecordedCell = z.infer<typeof recordedCellSchema>;

const cellsError = { error: 'must be a non-empty list' };

const runSetSchema = exactObject({
  cells: z.array(cellSchema, cellsError).min(1, cellsError),
  record: z.array(recordedCellSchema, { error: 'must be a list' }).default([]),
  timing: z.boolean({ error: 'must be true or false' }).default(false),
});

export interface RunSet {
  readonly dir: string;
  readonly name: string;
  readonly cells: readonly Cell[];
  readonly record: readonly RecordedCell[];
  // Set only when wall clock is a measured result: the paid run then books a timing-sensitive lock slot.
  readonly timing: boolean;
}

export interface PlannedRun {
  readonly runDir: string;
  readonly runSetName: string;
  readonly arm: string;
  readonly ref: string | null;
  readonly model: string;
  readonly suite: Suite;
  readonly caseInfo: CaseInfo;
  // The suite and case names the run set wrote: its run folder, recheck key, result.json and RESULTS.md use them. A run
  // set recorded before the rename spells them the old way, while suite and caseInfo name the current folders.
  readonly recorded: { readonly suite: string; readonly case: string };
  readonly k: number;
}

export type RunOutcome = 'done' | 'failed' | 'limit';

// A verdict without `scored`, or with any value but false, counts as scored.
const graderVerdictSchema = z.object({ name: z.string(), passed: z.boolean(), scored: z.boolean().catch(true) }).readonly();

export type GraderVerdict = z.infer<typeof graderVerdictSchema>;

export const verdictListSchema = z.array(graderVerdictSchema).readonly();

const tokensSchema = z.object({ input: z.number(), output: z.number(), cacheRead: z.number(), cacheCreation: z.number() }).readonly();

export type Tokens = z.infer<typeof tokensSchema>;

// The packaged plugin's tree (null for a cell without a plugin) and the committed cases' trees a run was started on.
export interface Trees {
  readonly pluginTree: string | null;
  readonly casesTree: string | null;
}

// result.json, beside resultPath; extra keys are allowed and dropped.
export const resultSchema = z
  .object({
    schemaVersion: z.literal(1),
    backend: z.enum(['plugin-eval', 'slim']),
    runSet: z.string(),
    arm: z.string(),
    ref: z.string().nullable(),
    pluginTree: z.string().nullable(),
    casesTree: z.string().nullable(),
    suite: z.string(),
    case: z.string(),
    k: z.number(),
    requestedModel: z.string(),
    initModel: z.string().nullable(),
    modelsUsed: z.array(z.string()).readonly(),
    claudeCodeVersion: z.string().nullable(),
    binary: z.string(),
    startedAt: z.string(),
    seconds: z.number(),
    turns: z.number(),
    costUsd: z.number(),
    judgeCostUsd: z.number(),
    tokens: tokensSchema,
    maxTurns: z.boolean(),
    graded: z.boolean(),
    arms: z.object({ with: verdictListSchema, without: verdictListSchema.nullable() }).readonly(),
  })
  .readonly();

export type RunResult = z.infer<typeof resultSchema>;

// crosscheck's view of a result.json: each arm is read on its own, so one arm that does not parse leaves the other
// checked, and a cases tree that is not a string reads as none.
export const resultArmsSchema = z.object({ casesTree: z.string().catch(''), arms: z.record(z.string(), z.unknown()).catch({}) });

export function forwardSlashes(path: string): string {
  return resolve(path).replaceAll('\\', '/');
}

export function readRunSet(dir: string): RunSet {
  const root = forwardSlashes(dir);
  const file = `${root}/run-set.json`;
  const { cells, record, timing } = readJson(file, runSetSchema);

  inFile(file, () => {
    cells.forEach(({ arm, models, suites }) => {
      Object.keys(models).forEach((model) => assertName('model', model));
      suites.forEach(({ suite, cases }) => {
        assertName('suite', suite);
        cases?.forEach((name) => assertName('case', name));
      });
      assertName('arm', arm);
    });
    record.forEach(({ cell, model, suite }) => {
      assertName('arm', cell);
      assertName('model', model);
      assertName('suite', suite);
    });
  });
  const arms = cells.map(({ arm }) => arm);

  if (new Set(arms).size !== arms.length) {
    throw new Error(`${file}: two cells share an arm name`);
  }

  return {
    dir: root,
    // A run set folder is named for its phase (pilot-22.1), so it may hold dots, but never start with one.
    name: assertName('run set', basename(root), /^[a-z0-9][a-z0-9.-]*$/),
    cells,
    record,
    timing,
  };
}

// A bad name deep in a cell still names the file it came from.
function inFile(file: string, check: () => void): void {
  try {
    check();
  } catch (error) {
    throw new Error(`${file}: ${errorMessage(error)}`);
  }
}

// The run count `aggregate` lists a case at in recheck.json, and the most that file may hold.
export const recheckRuns = 5;

// recheck.json, written by `aggregate`: {"<arm>/<model>/<case>": runs}.
export const recheckSchema = z.record(z.string(), z.int({ error: 'must be a run count' }).min(0), {
  error: 'must map <arm>/<model>/<case> to a run count',
});

function readRecheck(runSetDir: string): Map<string, number> {
  const file = `${runSetDir}/recheck.json`;

  if (!existsSync(file)) {
    return new Map();
  }

  const value = readJson(file, recheckSchema);

  // Each count plans that many paid runs, so a hand-raised or tampered count stops the plan.
  const tooMany = Object.entries(value).filter(([, runs]) => runs > recheckRuns);

  if (tooMany.length > 0) {
    throw new Error(
      `${file}: ${tooMany.map(([key, runs]) => `${key} asks for ${String(runs)} runs`).join(', ')}; aggregate lists a case at ${String(recheckRuns)} runs, the most a recheck count may be`,
    );
  }

  return new Map(Object.entries(value));
}

function selected(tags: readonly string[], name: string, select: SuiteSelect): boolean {
  const tagged = (select.tags ?? []).every((tag) => tags.includes(tag));
  const named = select.cases === undefined || select.cases.includes(name);

  return tagged && named;
}

function isOld(name: string): boolean {
  return currentName(name) !== name;
}

// A run set recorded before the rename names a suite or case the old way in run-set.json, or, when it selects only
// suites whose names hold no skill token, has a run folder under an old case name.
function recordedOld(runSet: RunSet): boolean {
  const listed = runSet.cells.some(({ suites }) => suites.some(({ suite, cases }) => isOld(suite) || cases?.some(isOld) === true));
  const modelDirs = runSet.cells.flatMap(({ arm, models }) => Object.keys(models).map((model) => `${runSet.dir}/${arm}/${model}`));

  return listed || modelDirs.some((dir) => existsSync(dir) && readdirSync(dir).some(isOld));
}

// Every cell x model x selected case x k = 1..runs; a case recheck.json lists gets its recheck count when that is more
// (a case that passes on Sonnet and fails on Opus reruns on Opus at n=5 before it counts).
// A run set recorded before the rename names every suite and case the old way: its suites are found under their
// current names, and each planned run keeps the recorded spelling in `recorded`.
export function planRuns(runSet: RunSet, roots: readonly string[]): PlannedRun[] {
  const recheck = readRecheck(runSet.dir);
  const spell = recordedOld(runSet) ? oldName : (name: string): string => name;
  const plan = runSet.cells.flatMap((entry) =>
    entry.suites.flatMap((select) => {
      const suite = findSuite(roots, currentName(select.suite));
      const all = listCases(suite).map((caseInfo) => ({ caseInfo, recorded: { suite: select.suite, case: spell(caseInfo.name) } }));
      const unknown = (select.cases ?? []).filter((name) => !all.some(({ recorded }) => recorded.case === name));

      if (unknown.length > 0) {
        throw new Error(`${runSet.name}: suite ${select.suite} has no case ${unknown.join(', ')}`);
      }

      const cases = all.filter(({ caseInfo, recorded }) => selected(caseInfo.tags, recorded.case, select));

      if (cases.length === 0) {
        throw new Error(`${runSet.name}: suite ${select.suite}: the selection matches no case`);
      }

      return Object.entries(entry.models).flatMap(([model, runs]) =>
        cases.flatMap(({ caseInfo, recorded }) =>
          Array.from({ length: Math.max(runs, recheck.get(`${entry.arm}/${model}/${recorded.case}`) ?? runs) }, (_, index) => ({
            runDir: `${runSet.dir}/${entry.arm}/${model}/${recorded.case}/run-${String(index + 1)}`,
            runSetName: runSet.name,
            arm: entry.arm,
            ref: entry.ref,
            model,
            suite,
            caseInfo,
            recorded,
            k: index + 1,
          })),
        ),
      );
    }),
  );
  const owners = new Map<string, string>();

  plan.forEach((run) => {
    const owner = owners.get(run.runDir);

    if (owner !== undefined) {
      throw new Error(`two plan entries resolve to the run folder ${run.runDir} (suites ${owner} and ${run.recorded.suite}); a run folder is paid for once`);
    }

    owners.set(run.runDir, run.recorded.suite);
  });

  return plan;
}

function pidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);

    return true;
  } catch (error) {
    // EPERM means the process exists and belongs to someone else.
    return error instanceof Error && 'code' in error && error.code === 'EPERM';
  }
}

// The `.lock` file acquireRunSetLock writes.
export const lockSchema = z.object({ pid: z.number() });

function lockedPid(file: string): number | null {
  try {
    return readJson(file, lockSchema).pid;
  } catch {
    return null;
  }
}

// One harness process at a time works a run set: `run`, `rerun` and `resume` decide what to start from the folders on
// disk, so a second process would pay for the same runs. A lock whose process is dead is reported and taken over.
// Gives back the release, which removes the lock only while it is still this process's.
export function acquireRunSetLock(dir: string): () => void {
  const file = `${dir}/.lock`;
  const claim = (): void => writeFileSync(file, `${JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() })}\n`, { flag: 'wx' });

  try {
    claim();
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'EEXIST')) {
      throw error;
    }

    const pid = lockedPid(file);

    if (pid !== null && pidAlive(pid)) {
      throw new Error(`${dir} is locked by the running process pid ${String(pid)}; wait for it or stop it first`);
    }

    console.error(`stale lock in ${dir} (pid ${String(pid)} is not running); taking it over`);
    rmSync(file);
    claim();
  }

  return () => {
    if (lockedPid(file) === process.pid) {
      rmSync(file);
    }
  };
}

export function resultPath(runDir: string): string {
  return `${runDir}/result.json`;
}

// The backend makes raw/ right before it spawns, so raw/ without a result is a run that died.
export function runState(runDir: string): 'done' | 'died' | 'new' {
  if (existsSync(resultPath(runDir))) {
    return 'done';
  }

  return existsSync(`${runDir}/raw`) ? 'died' : 'new';
}

// `run` starts only these, so raising a model's runs adds runs and leaves the finished ones alone.
export function newRuns(plan: readonly PlannedRun[]): PlannedRun[] {
  return plan.filter((run) => runState(run.runDir) === 'new');
}

// Runs that started and left no result: `run` refuses them until `rerun` (or `resume`, for slim) says what to do.
export function diedRuns(plan: readonly PlannedRun[]): PlannedRun[] {
  return plan.filter((run) => runState(run.runDir) === 'died');
}

// Moves what a rerun replaces into the first free set-aside-<n>, keeping its place below the root for a look later.
export function setAside(root: string, paths: readonly string[]): void {
  let number = 1;

  while (existsSync(`${root}/set-aside-${String(number)}`)) {
    number += 1;
  }

  paths
    .filter((path) => existsSync(path))
    .forEach((path) => {
      const aside = `${root}/set-aside-${String(number)}/${relative(root, path)}`;
      mkdirSync(dirname(aside), { recursive: true });
      renameSync(path, aside);
    });
}

// A rename is atomic, so a write killed halfway never leaves a result.json that reads as done.
export function writeResult(runDir: string, result: RunResult): void {
  const file = resultPath(runDir);

  if (existsSync(file)) {
    throw new Error(`${runDir} already has a result; a finished result is never overwritten`);
  }

  writeFileSync(`${file}.tmp`, `${JSON.stringify(result, null, 2)}\n`);
  renameSync(`${file}.tmp`, file);
}

export type Normalized =
  | { readonly outcome: 'done'; readonly result: RunResult }
  | { readonly outcome: 'failed' | 'limit'; readonly reason: string };

// Where a run's outcome lands on disk for both backends: result.json only when done, else raw/refused.txt with the
// reason and every raw file kept.
export function settleRun(runDir: string, normalized: Normalized, status: number | null): RunOutcome {
  if (normalized.outcome === 'done') {
    writeResult(runDir, normalized.result);

    return 'done';
  }

  mkdirSync(`${runDir}/raw`, { recursive: true });
  writeFileSync(`${runDir}/raw/refused.txt`, `exit ${String(status)}: ${normalized.reason}\n`);

  return normalized.outcome;
}

export function stageDir(stageRoot: string, ref: string): string {
  return `${stageRoot}/${ref.slice(0, 12)}`;
}

// The lock slot a part books without a measured estimate: each run's timeout plus 2 minutes, with plugin-eval runs
// sharing `concurrency` workers and slim runs one after another.
export function defaultLockMinutes(runs: readonly PlannedRun[], concurrency: number): number {
  const minutes = (backend: 'plugin-eval' | 'slim'): number =>
    runs.filter((run) => run.suite.backend === backend).reduce((total, run) => total + run.suite.timeoutMinutes + 2, 0);

  return Math.ceil(minutes('plugin-eval') / concurrency) + minutes('slim');
}

export interface RunOutcomeEntry {
  readonly run: PlannedRun;
  readonly outcome: RunOutcome;
}

// Starts the runs, `concurrency` at a time, and gives back each started run's outcome. After a usage-limit stop no
// worker takes a new run: every one would hit the same limit.
export async function runAll(
  runs: readonly PlannedRun[],
  concurrency: number,
  start: (run: PlannedRun) => Promise<RunOutcome>,
): Promise<RunOutcomeEntry[]> {
  const queue = [...runs];
  const outcomes: RunOutcomeEntry[] = [];
  const next = (): PlannedRun | undefined => (outcomes.some(({ outcome }) => outcome === 'limit') ? undefined : queue.shift());
  const worker = async (): Promise<void> => {
    for (let run = next(); run !== undefined; run = next()) {
      let outcome: RunOutcome;

      try {
        outcome = await start(run);
      } catch (error) {
        console.error(`${run.runDir}: ${errorMessage(error)}`);
        outcome = 'failed';
      }

      console.log(`${run.runDir} ${outcome}`);
      outcomes.push({ run, outcome });
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, runs.length) }, worker));

  return outcomes;
}
