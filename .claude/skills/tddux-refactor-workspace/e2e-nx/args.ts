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
const switches: readonly string[] = ['--dry-run', '--report', '--force', '--synthetic-base'];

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

  // Each flag with the word after it; a word that follows a value flag is that flag's value, not a flag. Every value
  // is a word that does not start with --, so a value never reads as a value flag.
  const tokens = argv.flatMap((flag, i) => (valueFlags.some((valueFlag) => argv[i - 1] === valueFlag) ? [] : [{ flag, value: argv[i + 1] }]));
  // The first unknown flag or bad --runs count, in argument order. --suite is read after parsing via argVal.
  const [firstError] = tokens.flatMap(({ flag, value }) => {
    if (flag === '--runs') {
      const n = Number(value);

      return Number.isInteger(n) && n >= 1 ? [] : [`--runs must be a positive integer, got ${String(value)}`];
    }

    return switches.includes(flag) || valueFlags.includes(flag) ? [] : [`unknown arg: ${flag}`];
  });

  if (firstError !== undefined) {
    return { error: firstError };
  }

  const values = (flag: string): (string | undefined)[] => tokens.filter((token) => token.flag === flag).map(({ value }) => value);
  const has = (flag: string): boolean => tokens.some((token) => token.flag === flag);
  // The last of a repeated value flag wins.
  const mode = values('--mode').at(-1) ?? 'recommend';
  const arm = values('--arm').at(-1) ?? 'with_skill';
  const syntheticBase = has('--synthetic-base');
  // --runs N is shorthand for run indices 1..N.
  const runs = tokens.flatMap(({ flag, value }) => {
    if (flag === '--run') {
      return [Number(value)];
    }

    return flag === '--runs' ? Array.from({ length: Number(value) }, (_, k) => k + 1) : [];
  });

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

  if (runs.some((k) => !Number.isInteger(k) || k < 1)) {
    return { error: `--run/--runs indices must be positive integers, got ${runs.join(', ')}` };
  }

  return {
    mode,
    arm,
    prompts: values('--prompt').map(String),
    runs: runs.length === 0 ? [1] : runs,
    dryRun: has('--dry-run'),
    report: has('--report'),
    cwd: values('--cwd').at(-1) ?? null,
    force: has('--force'),
    syntheticBase,
  };
}
