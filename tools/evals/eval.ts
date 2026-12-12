// The tddux eval harness command line. Repository-only; nothing here ships with the plugin.
//
//   node tools/evals/eval.ts run <run set dir> [--concurrency 3]            start every run that has no folder yet
//   node tools/evals/eval.ts rerun <run set dir> <run dir>... [--concurrency 3]
//   node tools/evals/eval.ts resume <run set dir> <run dir>...              continue stopped slim sessions
//   run, rerun and resume take [--heavy-lock <path>]: the heavy-lock.ts script, and [--lock-owner <name>]: the slot's
//   owner, both required whenever the lock is held; [--lock-minutes <1-1440>]: the lock slot to book, the part's
//   measured estimate; and [--lock-note <text>]: appended to the slot's task, such as "part 2 of 6"
//   node tools/evals/eval.ts aggregate <run set dir> [--allow-stub]          write RESULTS.md and recheck.json
//   aggregate writes both files into the run set, so copy a recorded run set before aggregating it again; a run set
//   recorded under the old suite and case names is read through the alias table in names.ts
//   node tools/evals/eval.ts stage <ref>                                     package <ref> and the committed cases
//   node tools/evals/eval.ts crosscheck <run set dir>                        grade plugin-eval traces with the model
//   node tools/evals/eval.ts template <name>                                 build one slim template by hand
//
// A slim suite's `target` names a template in evals/tddux-apply/templates.json: a kata at a pinned commit with its
// sha256-checked lockfile (the clone's, or one committed below evals/tddux-apply) installed with
// `npm ci --ignore-scripts`, then its `build` script if it names one, optionally armed and given a known-red overlay, built
// once below <slim root>/templates/ from the clone at <_TDDUX_INTERNAL_EVAL_CLONES>/<org>/<repo>. `run` builds every template its
// runs need before the first spawn, and each run starts in a fresh copy.
// `crosscheck` re-grades every finished plugin-eval run from its copied traces with the harness's grader model and
// exits 1 on any verdict that differs from the CLI's, or on a run it could not grade.
// `run`, `rerun` and `resume` refuse while evals/tddux or evals/tddux-apply has uncommitted changes, then stage
// every ref their runs need (dist/eval/<sha12>/plugin from `git archive`, and tddux-<cases key>/ = plugin/ plus the committed
// plugin-eval cases), so a run never tests the working tree.
// <run set dir>/run-set.json names the cells: {"cells": [{"arm", "ref", "models": {"<model>": <runs>}, "suites":
// [{"suite", "tags"?, "cases"?}]}], "record"?: [...], "timing"?: true}. A run is done when its result.json exists, and `run` never
// starts it again; a run folder without one is a run that died, which `run` leaves alone and names. `rerun` moves
// the named runs into set-aside-<n> and starts them fresh; `resume` continues a slim run's own session into
// raw/result-resume-<n>.json (plugin eval has no resume). Both refuse a run that has a result. A <run dir> is a path
// relative to the run set (head/claude-sonnet-5-5/<case>/run-1) or an absolute one. `run` starts plugin-eval runs on
// --concurrency workers, then slim runs one at a time. A paid run (any backend but stubs.ts) holds the machine's
// heavy-run lock for all its suites, as a timing-sensitive slot only when the run set sets "timing": true (wall clock
// is then a measured result); a stub run holds it only for a slim suite marked heavy.
// Environment: _TDDUX_INTERNAL_EVAL_REPO (the repository whose evals/ the harness reads; default this repository),
// _TDDUX_INTERNAL_EVAL_CLAUDE (the claude binary; a .ts file runs under this Node.js), _TDDUX_INTERNAL_EVAL_RUN_SLIM (default
// ~/.claude/references/slim-claude-p/run-slim.ts), _TDDUX_INTERNAL_EVAL_STAGE_ROOT (default <repo>/dist/eval), _TDDUX_INTERNAL_EVAL_SLIM_ROOT
// (default D:/tmp/slim-claude-p), _TDDUX_INTERNAL_EVAL_PROJECTS_DIR (default ~/.claude/projects), _TDDUX_INTERNAL_EVAL_CLONES (default
// D:/projects/github, the clone root the templates name <org>/<repo> below) and _TDDUX_INTERNAL_EVAL_BASH (the bash for scaffold
// scripts; default Git Bash).
import { existsSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { aggregate, isStubBinary, mergeRecheck, recheckCases, renderResults } from './aggregate.ts';
import { evalRepo, evalsRoots, type Backend } from './cases.ts';
import { crosscheckRunSet } from './grade.ts';
import { assertName, readJson } from './guards.ts';
import { isMain } from './is-main.ts';
import { claudeCommand, startPluginEvalRun, type PluginEvalContext } from './plugin-eval.ts';
import {
  acquireRunSetLock,
  defaultLockMinutes,
  diedRuns,
  newRuns,
  planRuns,
  readRunSet,
  recheckSchema,
  runAll,
  runState,
  setAside,
  type PlannedRun,
  type RunOutcome,
  type RunOutcomeEntry,
  type RunSet,
  type Trees,
} from './run-set.ts';
import {
  heavyLockOf,
  readCaseInputs,
  resumeSlimRun,
  runSlimCommand,
  sessionId,
  startSlimRun,
  withHeavyLock,
  type LockFlags,
  type LockMode,
  type SlimContext,
} from './slim.ts';
import type { Command } from './spawn.ts';
import { casesTree, git, resolveCommit, stageRef } from './stage.ts';
import { buildTemplate } from './templates.ts';

const usage =
  'usage: eval.ts run <run set dir> [--concurrency 3] | rerun <run set dir> <run dir>... [--concurrency 3] | resume <run set dir> <run dir>... | aggregate <run set dir> [--allow-stub] | crosscheck <run set dir> | stage <ref> | template <name>; run, rerun and resume also take [--heavy-lock <path>] [--lock-owner <name>] [--lock-minutes <1-1440>] [--lock-note <text>]';

// planRuns puts every run folder below the run set's own folder, so its name there is what follows that prefix.
function shortName(runSet: RunSet, runDir: string): string {
  return runDir.slice(runSet.dir.length + 1);
}

interface Context extends PluginEvalContext, SlimContext {}

type Start = (run: PlannedRun) => Promise<RunOutcome>;

interface BackendEntry {
  // How the lock task line names the backend's runs.
  readonly label: string;
  readonly command: (env: NodeJS.ProcessEnv) => Command;
  readonly start: (run: PlannedRun, ctx: Context) => Promise<RunOutcome>;
  readonly resume: ((run: PlannedRun, ctx: Context, session: string) => Promise<RunOutcome>) | null;
  // Whether the backend's runs share the --concurrency workers; otherwise they go one at a time.
  readonly sharesWorkers: boolean;
  // Whether a suite's `heavy: true` books the heavy lock for the backend's runs when no paid run already does.
  readonly heavySuites: boolean;
  // Whether a run reads its case from its ref's stage, which holds each case under its current name only.
  readonly runsFromStage: boolean;
  // Whether the harness grades the backend's runs, so their graders and scaffold script are read before any starts.
  readonly gradedByHarness: boolean;
  // Whether a fresh run starts in a copy of its suite's target template.
  readonly startsInTemplate: boolean;
}

const backends = {
  'plugin-eval': {
    label: 'plugin eval',
    command: claudeCommand,
    start: startPluginEvalRun,
    resume: null,
    sharesWorkers: true,
    heavySuites: false,
    runsFromStage: true,
    gradedByHarness: false,
    startsInTemplate: false,
  },
  slim: {
    label: 'slim claude -p',
    command: runSlimCommand,
    start: startSlimRun,
    resume: resumeSlimRun,
    sharesWorkers: false,
    heavySuites: true,
    runsFromStage: false,
    gradedByHarness: true,
    startsInTemplate: true,
  },
} satisfies Record<Backend, BackendEntry>;

// How a refusal or the lock task line names the backends of some runs, each once.
export function backendLabels(runs: readonly { readonly suite: { readonly backend: Backend } }[]): string {
  return [...new Set(runs.map((run) => backends[run.suite.backend].label))].join(' and ');
}

// The order the backends' runs start in.
const backendOrder: readonly Backend[] = ['plugin-eval', 'slim'];

function backendRuns(runs: readonly PlannedRun[], backend: Backend): PlannedRun[] {
  return runs.filter((run) => run.suite.backend === backend);
}

// Each backend's runs in backendOrder, one backend after another, with the start `startOf` gives for its entry, on
// `concurrency` workers when the entry shares them and one at a time otherwise. A backend with no start runs none,
// and after a usage-limit stop no later backend starts.
async function runByBackend(
  runs: readonly PlannedRun[],
  concurrency: number,
  startOf: (entry: BackendEntry) => Start | null,
): Promise<RunOutcomeEntry[]> {
  return backendOrder.reduce<Promise<RunOutcomeEntry[]>>(async (earlier, backend) => {
    const outcomes = await earlier;
    const entry = backends[backend];
    const start = startOf(entry);

    if (start === null || outcomes.some(({ outcome }) => outcome === 'limit')) {
      return outcomes;
    }

    return [...outcomes, ...(await runAll(backendRuns(runs, backend), entry.sharesWorkers ? concurrency : 1, start))];
  }, Promise.resolve([]));
}

// Only committed cases run: staging reads them from HEAD, and a case edited since would run as its old self.
function refuseUncommittedCases(repo: string): void {
  const dirty = git(repo, ['status', '--porcelain', '--', ...evalsRoots(repo)]);

  if (dirty !== '') {
    throw new Error(`commit the cases first; uncommitted under evals/:\n${dirty}`);
  }
}

// Stages every ref the runs about to start need, checks that each plugin-eval case is in its stage, and gives back
// the trees each run's result.json records.
function stageRuns(repo: string, runs: readonly PlannedRun[], stageRoot: string): (run: PlannedRun) => Trees {
  const fromStage = runs.filter((run) => backends[run.suite.backend].runsFromStage);
  // A stage holds each case under its current name, which a run set recorded under the old names does not use.
  const renamed = fromStage.filter((run) => run.recorded.case !== run.caseInfo.name);

  if (renamed.length > 0) {
    throw new Error(
      `the run set was recorded under the old suite and case names and takes no new plugin-eval runs: ${[...new Set(renamed.map((run) => run.recorded.case))].join(', ')}`,
    );
  }

  const refs = [...new Set(runs.flatMap((run) => (run.ref === null ? [] : [run.ref])))];
  const stages = new Map(refs.map((ref) => [ref, stageRef(repo, stageRoot, resolveCommit(repo, ref))]));
  const missing = fromStage.filter(
    // Every ref of these runs was staged just above, so stages.get finds it.
    (run) => run.ref !== null && stages.get(run.ref)?.cases.includes(run.caseInfo.name) !== true,
  );

  if (missing.length > 0) {
    throw new Error(`not in the staged cases (commit them): ${[...new Set(missing.map((run) => run.caseInfo.name))].join(', ')}`);
  }

  const cases = casesTree(repo);

  return (run) => {
    const info = run.ref === null ? undefined : stages.get(run.ref);

    return { pluginTree: info?.pluginTree ?? null, casesTree: info?.casesTree ?? cases };
  };
}

function namedRuns(runSet: RunSet, plan: readonly PlannedRun[], runDirs: readonly string[]): PlannedRun[] {
  const wanted = runDirs.map((runDir) => resolve(runSet.dir, runDir).replaceAll('\\', '/'));
  const unknown = wanted.filter((runDir) => !plan.some((run) => run.runDir === runDir));

  if (unknown.length > 0) {
    throw new Error(`not planned runs of ${runSet.name}: ${unknown.join(', ')}`);
  }

  return plan.filter((run) => wanted.includes(run.runDir));
}

function reportDied(runSet: RunSet, died: readonly PlannedRun[]): void {
  for (const run of died) {
    const name = shortName(runSet, run.runDir);
    const resume = backends[run.suite.backend].resume === null ? '' : `, or continue its session with: node tools/evals/eval.ts resume ${runSet.dir} ${name}`;
    console.error(`died, no result: ${name}; start it over with: node tools/evals/eval.ts rerun ${runSet.dir} ${name}${resume}`);
  }
}

function reportOutcomes(runSet: RunSet, outcomes: readonly RunOutcomeEntry[]): boolean {
  const notDone = outcomes.filter(({ outcome }) => outcome !== 'done');

  for (const { run, outcome } of notDone) {
    console.error(`${outcome}, no result: ${shortName(runSet, run.runDir)} (see its raw/refused.txt)`);
  }

  if (outcomes.some(({ outcome }) => outcome === 'limit')) {
    console.error('the usage limit stopped the run set; once the limit resets, restart the limit-stopped runs with: node tools/evals/eval.ts rerun <run set dir> <run dir>... (run leaves a run that started and has no result alone)');
  }

  return notDone.length === 0;
}

function writeRecheck(runSet: RunSet, listed: Record<string, number>): void {
  const file = `${runSet.dir}/recheck.json`;
  const before = existsSync(file) ? readJson(file, recheckSchema) : {};
  const merged = mergeRecheck(before, listed);

  if (Object.keys(merged).length > 0) {
    writeFileSync(file, `${JSON.stringify(merged, null, 2)}\n`);
  }
}

// A paid run holds a heavy slot; it holds a timing-sensitive one only when its run set measures wall clock.
function lockMode(runSet: RunSet, runs: readonly PlannedRun[], env: NodeJS.ProcessEnv): LockMode {
  const paid = runs.some((run) => {
    const command = backends[run.suite.backend].command(env);

    return !isStubBinary(command.prefix[0] ?? command.file);
  });

  if (paid) {
    return runSet.timing ? 'timing' : 'heavy';
  }

  return runs.some((run) => backends[run.suite.backend].heavySuites && run.suite.heavy) ? 'heavy' : 'none';
}

// Each backend's runs in backendOrder, on the workers or one at a time as its entry says, all in one lock slot when one
// is needed. `prepare` runs once the slot is held, so a refused slot changes nothing on disk.
async function startRuns(
  runSet: RunSet,
  runs: readonly PlannedRun[],
  concurrency: number,
  minutes: number,
  note: string,
  lock: LockFlags,
  ctx: Context,
  prepare: () => void,
): Promise<RunOutcomeEntry[]> {
  const groups = backendOrder.map((backend) => {
    const entry = backends[backend];
    const pace = entry.sharesWorkers ? `${String(concurrency)} at a time` : 'one at a time';

    return `${String(backendRuns(runs, backend).length)} ${entry.label} runs, ${pace}`;
  });

  return withHeavyLock(
    lockMode(runSet, runs, process.env),
    `tddux eval ${runSet.name}: ${groups.join(', then ')}${note}`,
    minutes,
    async () => {
      prepare();

      return runByBackend(runs, concurrency, (entry) => (run) => entry.start(run, ctx));
    },
    lock,
  );
}

export interface HarnessRoots {
  readonly stageRoot: string;
  readonly slimRoot: string;
  readonly clonesRoot: string;
  readonly projectsDir: string;
}

// The folders the harness stages into, builds and runs slim sessions below, clones templates from and finds slim
// transcripts in; each environment variable overrides its default.
export function harnessRoots(env: NodeJS.ProcessEnv, repo: string): HarnessRoots {
  return {
    stageRoot: env['_TDDUX_INTERNAL_EVAL_STAGE_ROOT'] ?? `${repo}/dist/eval`,
    slimRoot: env['_TDDUX_INTERNAL_EVAL_SLIM_ROOT'] ?? 'D:/tmp/slim-claude-p',
    clonesRoot: env['_TDDUX_INTERNAL_EVAL_CLONES'] ?? 'D:/projects/github',
    projectsDir: env['_TDDUX_INTERNAL_EVAL_PROJECTS_DIR'] ?? join(homedir(), '.claude/projects'),
  };
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      concurrency: { type: 'string', default: '3' },
      'heavy-lock': { type: 'string' },
      'lock-owner': { type: 'string' },
      'lock-minutes': { type: 'string' },
      'lock-note': { type: 'string' },
      'allow-stub': { type: 'boolean', default: false },
    },
  });
  const [command, runSetDir, ...runDirs] = positionals;
  const takesRuns = command === 'rerun' || command === 'resume';

  if (
    runSetDir === undefined ||
    (takesRuns && runDirs.length === 0) ||
    (!takesRuns && runDirs.length > 0) ||
    !['run', 'rerun', 'resume', 'aggregate', 'stage', 'crosscheck', 'template'].includes(String(command))
  ) {
    throw new Error(usage);
  }

  const repo = evalRepo(process.env);
  const { stageRoot, slimRoot, clonesRoot, projectsDir } = harnessRoots(process.env, repo);

  if (command === 'run' || command === 'rerun' || command === 'resume' || command === 'template') {
    refuseUncommittedCases(repo);
  }

  if (command === 'stage') {
    console.log(stageRef(repo, stageRoot, resolveCommit(repo, runSetDir)).target);
  } else if (command === 'template') {
    console.log(buildTemplate(repo, slimRoot, clonesRoot, assertName('template', runSetDir)));
  } else if (command === 'crosscheck') {
    const runSet = readRunSet(runSetDir);
    const report = crosscheckRunSet(planRuns(runSet, evalsRoots(repo)), stageRoot);

    for (const { caseName, run, side, grader, cli, model } of report.disagree) {
      console.error(`disagree: ${caseName} ${shortName(runSet, run)} ${side} ${grader}: CLI ${String(cli)}, model ${String(model)}`);
    }

    for (const { run, reason } of report.unchecked) {
      console.error(`unchecked: ${shortName(runSet, run)}: ${reason}`);
    }

    console.log(`crosscheck: ${String(report.agree)} agree, ${String(report.disagree.length)} disagree, ${String(report.unchecked.length)} unchecked`);

    if (report.disagree.length > 0 || report.unchecked.length > 0) {
      process.exitCode = 1;
    }
  } else if (command === 'aggregate') {
    const runSet = readRunSet(runSetDir);
    const plan = planRuns(runSet, evalsRoots(repo));
    const summary = aggregate(runSet.dir, plan, { allowStub: values['allow-stub'], record: runSet.record });
    writeFileSync(`${runSet.dir}/RESULTS.md`, renderResults(summary));
    writeRecheck(runSet, recheckCases(summary));
    console.log(`wrote ${runSet.dir}/RESULTS.md`);
  } else {
    console.log(`eval pid ${String(process.pid)}`);
    const concurrency = Number(values.concurrency);

    if (!Number.isInteger(concurrency) || concurrency < 1) {
      throw new Error(`--concurrency must be a whole number of at least 1, not ${values.concurrency}`);
    }

    // The slot a part books is its measured estimate; without one, the runs' timeouts as defaultLockMinutes adds them.
    const minutesFlag = values['lock-minutes'];
    const booked = minutesFlag === undefined ? null : Number(minutesFlag);

    if (booked !== null && (!Number.isInteger(booked) || booked < 1 || booked > 1440)) {
      throw new Error(`--lock-minutes must be a whole number from 1 to 1440, not ${String(minutesFlag)}`);
    }

    const lockMinutes = (runs: readonly PlannedRun[]): number => booked ?? defaultLockMinutes(runs, concurrency);
    const note = values['lock-note'] === undefined ? '' : ` (${values['lock-note']})`;
    const lockFlags: LockFlags = { path: values['heavy-lock'], owner: values['lock-owner'] };

    const runSet = readRunSet(runSetDir);
    // Taken before anything reads the run folders; the exit event also fires after an uncaught error.
    process.on('exit', acquireRunSetLock(runSet.dir));
    const plan = planRuns(runSet, evalsRoots(repo));
    const died = command === 'run' ? diedRuns(plan) : [];
    const todo = command === 'run' ? newRuns(plan) : namedRuns(runSet, plan, runDirs);
    const done = todo.filter((run) => runState(run.runDir) === 'done');

    // Every refusal comes before the first spawn and before the lock is taken.
    if (done.length > 0) {
      throw new Error(`each of these runs has a result, which ${String(command)} never replaces: ${done.map((run) => shortName(runSet, run.runDir)).join(', ')}`);
    }

    if (lockMode(runSet, todo, process.env) !== 'none') {
      heavyLockOf(lockFlags);

      const minutes = lockMinutes(todo);

      // heavy-lock.ts refuses a slot above 1440 minutes.
      if (minutes > 1440) {
        throw new Error(
          `the default lock booking is ${String(minutes)} minutes, above 1440; pass --lock-minutes with the part's measured estimate, or split the runs into parts`,
        );
      }
    }

    const unresumable = todo.filter((run) => backends[run.suite.backend].resume === null);

    if (command === 'resume' && unresumable.length > 0) {
      throw new Error(`${backendLabels(unresumable)} has no resume; rerun it: ${unresumable.map((run) => shortName(runSet, run.runDir)).join(', ')}`);
    }

    // A run the harness grades is graded after it has paid for the session, so its graders must read now; they and the
    // scaffold script are kept from here on, so a case edited while the runs go on changes none of them.
    const graded = todo.filter((run) => backends[run.suite.backend].gradedByHarness);
    const cases = new Map([...new Set(graded.map((run) => run.caseInfo.dir))].map((dir) => [dir, readCaseInputs(dir)]));
    const trees = stageRuns(repo, todo, stageRoot);
    // A resumed session goes on in the folder it has; only a fresh start copies a template.
    const targets =
      command === 'resume' ? [] : todo.flatMap((run) => (backends[run.suite.backend].startsInTemplate && run.suite.target !== null ? [run.suite.target] : []));
    const templates = new Map([...new Set(targets)].map((name) => [name, buildTemplate(repo, slimRoot, clonesRoot, name)]));
    const ctx: Context = {
      stageRoot,
      claude: claudeCommand(process.env),
      slimRoot,
      checkout: repo,
      runSlim: runSlimCommand(process.env),
      projectsDir,
      trees,
      templates,
      cases,
    };
    let outcomes: RunOutcomeEntry[] = [];

    if (command === 'resume') {
      // A run that never started has no raw/ folder, so sessionId finds no session for it.
      const sessions = new Map(todo.map((run) => [run.runDir, sessionId(run.runDir, projectsDir)]));
      const missing = todo.filter((run) => sessions.get(run.runDir) === null);

      if (missing.length > 0) {
        throw new Error(`no session to resume; rerun it: ${missing.map((run) => shortName(runSet, run.runDir)).join(', ')}`);
      }

      outcomes = await withHeavyLock(
        lockMode(runSet, todo, process.env),
        `tddux eval ${runSet.name}: resume ${String(todo.length)} ${backendLabels(todo)} runs${note}`,
        lockMinutes(todo),
        // Every run here has a session and a backend that resumes: any other run was refused above. Only slim runs
        // resume, and they run one at a time whatever the concurrency.
        () => runByBackend(todo, concurrency, ({ resume }) => (resume === null ? null : (run) => resume(run, ctx, String(sessions.get(run.runDir))))),
        lockFlags,
      );
    } else if (todo.length === 0 && died.length === 0) {
      console.log(`every run of ${runSet.name} has a result; raise runs in run-set.json for more`);
    } else {
      const setRerunsAside = (): void => {
        if (command === 'rerun') {
          setAside(runSet.dir, todo.map((run) => run.runDir));
        }
      };
      outcomes = await startRuns(runSet, todo, concurrency, lockMinutes(todo), note, lockFlags, ctx, setRerunsAside);
    }

    reportDied(runSet, died);

    if (!reportOutcomes(runSet, outcomes) || died.length > 0) {
      process.exitCode = 1;
    }
  }
}
