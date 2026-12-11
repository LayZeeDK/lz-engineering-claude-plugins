// The e2e runner's command-line arguments.
import { arms, expandArms, groups, isArm, isGroup } from './arms.ts';
import type { ArmToken } from './arms.ts';
import type { Mode } from './suite.ts';

export interface Args {
  readonly mode: Mode;
  readonly arm: ArmToken;
  readonly prompts: readonly string[];
  readonly runs: readonly number[];
  readonly dryRun: boolean;
  readonly report: boolean;
  readonly cwd: string | null;
  readonly force: boolean;
  readonly syntheticBase: boolean;
}

export interface ArgsError {
  readonly error: string;
}

export function usageLine(): string {
  const armTokens = [...Object.keys(arms), ...Object.keys(groups)].join('|');

  return (
    `usage: node run-e2e.ts [--suite <dir>] [--mode recommend|apply] [--arm ${armTokens}] [--prompt <id>]... ` +
    '[--run <n>]... [--runs <n>] [--cwd <dir>] [--synthetic-base] [--force] [--dry-run] [--report]'
  );
}

// --suite <dir> selects the suite (default: the runner's own dir = the nx suite). Read from argv after parseArgs
// has accepted the line, so the suite loads only for a valid command.
export function argVal(argv: readonly string[], flag: string, def: string): string {
  const i = argv.indexOf(flag);
  const value = i >= 0 ? argv[i + 1] : undefined;

  return value ? value : def;
}

function isMode(value: unknown): value is Mode {
  return value === 'recommend' || value === 'apply';
}

const valueFlags: readonly string[] = ['--mode', '--arm', '--prompt', '--run', '--runs', '--cwd', '--suite'];

export function parseArgs(argv: readonly string[]): Args | ArgsError {
  // A value flag with nothing after it, an empty value or another flag next has no value; read as one,
  // `--runs --dry-run` would take --dry-run as the count and start paid sessions.
  const bare = argv.find((a, i) => {
    const next = argv[i + 1];

    return valueFlags.includes(a) && (!next || next.startsWith('--'));
  });

  if (bare !== undefined) {
    return { error: `${bare} needs a value` };
  }

  let mode: string | undefined = 'recommend';
  let arm = 'with_skill';
  let dryRun = false;
  let report = false;
  let cwd: string | null = null;
  let force = false;
  let syntheticBase = false;
  const prompts: string[] = [];
  const runs: number[] = [];

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];

    if (a === '--dry-run') {
      dryRun = true;
    } else if (a === '--report') {
      report = true;
    } else if (a === '--force') {
      force = true;
    } else if (a === '--synthetic-base') {
      syntheticBase = true;
    } else if (a === '--mode') {
      mode = argv[++i];
    } else if (a === '--arm') {
      arm = String(argv[++i]);
    } else if (a === '--prompt') {
      prompts.push(String(argv[++i]));
    } else if (a === '--run') {
      runs.push(Number(argv[++i]));
    } else if (a === '--runs') {
      // --runs N is shorthand for run indices 1..N
      const value = String(argv[++i]);
      const n = Number(value);

      if (!Number.isInteger(n) || n < 1) {
        return { error: `--runs must be a positive integer, got ${value}` };
      }

      for (let k = 1; k <= n; k++) {
        runs.push(k);
      }
    } else if (a === '--cwd') {
      cwd = String(argv[++i]);
    } else if (a === '--suite') {
      // read after parsing via argVal; accept it here too
      i++;
    } else {
      return { error: `unknown arg: ${String(a)}` };
    }
  }

  if (!isMode(mode)) {
    return { error: `--mode must be recommend|apply, got ${String(mode)}` };
  }

  if (!isArm(arm) && !isGroup(arm)) {
    return { error: `unknown arm: ${arm}` };
  }

  // The code-review prompt's fixed point is the synthetic empty-root SHA; without --synthetic-base there is none.
  // Stryker disable next-line MethodExpression: every token expands to one arm or to a group with no codeReview arm, so some and every agree
  if (!syntheticBase && expandArms(arm).some((name) => arms[name].prompt === 'codeReview')) {
    return {
      error: `--arm ${arm} requires --synthetic-base (code-review needs a synthetic empty-root diff baseline as its fixed point)`,
    };
  }

  if (!runs.length) {
    runs.push(1);
  }

  if (runs.some((k) => !Number.isInteger(k) || k < 1)) {
    return { error: `--run/--runs indices must be positive integers, got ${runs.join(', ')}` };
  }

  return { mode, arm, prompts, runs, dryRun, report, cwd, force, syntheticBase };
}
