// End-to-end functional test of the tddux-refactor skill against a real repo (nrwl/nx @ 23.0.x).
//
// Unlike the trigger/recall evals (which force-inject an ephemeral skill), this drives a real
// `claude -p` session against real nx code and observes whether tddux-refactor -- loaded naturally
// via `--plugin-dir` -- steers the model to the right NAMED refactoring for a curated smell.
//
// Two arms:
//   with_skill : `claude -p ... --plugin-dir <tddux>`  (tddux-refactor available, auto-triggers by description)
//   no_skill   : same command WITHOUT --plugin-dir      (baseline)
// The ONLY difference between arms is the presence of the plugin. `--setting-sources project`
// drops the user's global plugins ("minimize user plugin interference"); the nx repo's own
// project settings load identically in both arms, so they do not bias the A/B.
//
// Two modes:
//   recommend : read-only. Edit/Write/Bash are hard-blocked. The skill coaches; nothing is applied.
//   apply     : the driving agent may Edit + run Bash (tsc/tests). MUST run in a throwaway branch
//               checkout of nx (pass --cwd), never the pristine 23.0.x working tree.
//
// Usage:
//   node run-e2e.ts --dry-run                         # print composed prompts + commands, spend nothing
//   node run-e2e.ts --mode recommend --arm with_skill # run the recommend-only with-skill suite
//   node run-e2e.ts --mode recommend --arm both       # run with_skill and no_skill for comparison
//   node run-e2e.ts --prompt p1 --prompt p3           # subset of prompts
//   node run-e2e.ts --mode apply --arm with_skill --cwd <nx-branch-checkout>
//   node run-e2e.ts --report                          # summarize captured runs, run nothing
//
// Env: CLAUDE_BIN (override CLI path), E2E_MODEL (override model, default claude-opus-5 -- see the
// pin note at `model` in command.ts; it must track the current default Claude Code model, so
// re-check it per model generation and pass E2E_MODEL to reproduce an older round).
import path from 'node:path';

import { isMain } from '../../../../tools/evals/is-main.ts';
import { argVal, parseArgs, usageLine } from './args.ts';
import type { Args } from './args.ts';
import { expandArms, pluginDir } from './arms.ts';
import type { Arm } from './arms.ts';
import { buildCmd, cmdLine, composePrompt, effort, model, resolveClaude } from './command.ts';
import { report } from './output.ts';
import { runLoop } from './run-loop.ts';
import { loadSuite } from './suite.ts';
import type { PromptEntry, Suite } from './suite.ts';
import { buildSyntheticBase } from './synthetic-base.ts';

const here = import.meta.dirname;

function printDryRun(suite: Suite, args: Args, arms: readonly Arm[], selected: readonly PromptEntry[], cwd: string): void {
  let claude: string;

  try {
    claude = resolveClaude();
  } catch (e) {
    claude = `(unresolved: ${e instanceof Error ? e.message : String(e)})`;
  }

  console.log(`DRY RUN -- nothing will be spent.`);
  console.log(`suite    : ${suite.name} (${suite.dir})`);
  console.log(`claude   : ${claude}`);
  console.log(`repo cwd : ${cwd}`);
  console.log(`plugin   : ${pluginDir}`);
  console.log(`model    : ${model}   effort: ${effort}`);
  console.log(`mode     : ${args.mode}   arms: ${arms.join(', ')}   prompts: ${selected.map((p) => p.id).join(', ')}   runs: ${args.runs.join(',')}`);

  selected.forEach((p) => {
    // Build only the loose ROOT commit (no branch/worktree) so code_review can compose its
    // fixed-point command; the borrowed repo stays git-status clean.
    const entry = args.syntheticBase ? { ...p, root_sha: buildSyntheticBase(p, suite, { dryRun: true }).root } : p;

    arms.forEach((arm) => {
      const full = composePrompt(suite, entry, args.mode, arm);
      const cmd = buildCmd(full, arm, args.mode);
      console.log(`\n--- ${args.mode}/${arm}/${p.id} (${p.target}) ---`);
      console.log(cmdLine(cmd));
      // Machine-parseable, untruncated argv for the checks that read the composed command.
      console.log(`argv: ${JSON.stringify(['claude', ...cmd])}`);
    });
  });

  console.log(`\n${selected.length * arms.length * args.runs.length} runs would execute (${args.runs.length} run(s) each; completed runs skip). Re-run without --dry-run to spend.`);
}

function selectPrompts(suite: Suite, args: Args): { readonly selected: readonly PromptEntry[] } | { readonly error: string } {
  const selected = args.prompts.length ? suite.prompts.filter((p) => args.prompts.includes(p.id)) : suite.prompts;

  if (!selected.length) {
    return { error: `no prompts matched: ${args.prompts.join(', ')}` };
  }

  // apply mode only makes sense for prompts with real source to refactor (p1-p4).
  if (args.mode !== 'apply') {
    return { selected };
  }

  const excluded = selected.filter((p) => !p.code).map((p) => p.id);

  if (excluded.length) {
    console.log(`apply mode: skipping non-code prompts ${excluded.join(', ')} (no source to apply to)`);
  }

  const code = selected.filter((p) => p.code);

  if (!code.length) {
    return { error: 'apply mode: no code prompts selected (p1-p4 only)' };
  }

  return { selected: code };
}

// An argument error: the message and the usage line on stderr, exit code 2, and nothing started.
function usageError(message: string): number {
  process.stderr.write(`${message}\n${usageLine()}\n`);

  return 2;
}

export function main(argv: readonly string[]): number {
  const args = parseArgs(argv);

  if ('error' in args) {
    return usageError(args.error);
  }

  const suiteDir = path.resolve(argVal(argv, '--suite', here));
  let suite: Suite;

  try {
    suite = loadSuite(suiteDir);
  } catch (error) {
    return usageError(`cannot load suite ${suiteDir}: ${String(error)}`);
  }

  if (args.report) {
    report(suite.resultsDir);

    return 0;
  }

  const selection = selectPrompts(suite, args);

  if ('error' in selection) {
    return usageError(selection.error);
  }

  const { selected } = selection;
  const arms = expandArms(args.arm);
  const cwd = args.cwd || suite.repo;

  if (args.mode === 'apply' && !args.cwd && !args.syntheticBase) {
    return usageError('apply mode requires --cwd pointing at a THROWAWAY branch checkout of nx (never the pristine tree)');
  }

  if (args.dryRun) {
    printDryRun(suite, args, arms, selected, cwd);

    return 0;
  }

  runLoop(resolveClaude(), suite, args, arms, selected, cwd);

  return 0;
}

if (isMain(import.meta.main, import.meta.filename)) {
  process.exitCode = main(process.argv.slice(2));
}
