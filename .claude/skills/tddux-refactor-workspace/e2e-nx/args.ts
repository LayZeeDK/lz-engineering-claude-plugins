// The e2e runner's command-line arguments and arm groups.
import type { Mode } from './suite.ts';

// APPENDED, never reordered: the three placement arms plus their group token came last.
export const armTokens = [
  'with_skill',
  'no_skill',
  'invoke_skill',
  'invoke_treatment',
  'invoke_forcing',
  'code_review',
  'both',
  'all',
  'd12',
  'variant_a',
  'variant_b',
  'variant_c',
  'placement',
] as const;

export type ArmToken = (typeof armTokens)[number];
export type Arm = Exclude<ArmToken, 'both' | 'all' | 'd12' | 'placement'>;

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

// --suite <dir> selects the suite (default: the runner's own dir = the nx suite). Scanned from argv
// before parseArgs, so the suite loads before any flag is parsed, as it always has.
export function argVal(argv: readonly string[], flag: string, def: string): string {
  const i = argv.indexOf(flag);
  const value = i >= 0 ? argv[i + 1] : undefined;

  return value ? value : def;
}

function isMode(value: unknown): value is Mode {
  return value === 'recommend' || value === 'apply';
}

function isArmToken(value: unknown): value is ArmToken {
  return armTokens.some((token) => token === value);
}

export function parseArgs(argv: readonly string[]): Args {
  let mode: string | undefined = 'recommend';
  let arm: string | undefined = 'with_skill';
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
      arm = argv[++i];
    } else if (a === '--prompt') {
      prompts.push(argv[++i] ?? '');
    } else if (a === '--run') {
      runs.push(Number(argv[++i]));
    } else if (a === '--runs') {
      // --runs N is shorthand for run indices 1..N
      const n = Number(argv[++i]);

      for (let k = 1; k <= n; k++) {
        runs.push(k);
      }
    } else if (a === '--cwd') {
      cwd = argv[++i] ?? null;
    } else if (a === '--suite') {
      // consumed before parsing via argVal; accept it here too
      i++;
    } else {
      throw new Error(`unknown arg: ${String(a)}`);
    }
  }

  if (!isMode(mode)) {
    throw new Error(`--mode must be recommend|apply, got ${String(mode)}`);
  }

  if (!isArmToken(arm)) {
    throw new Error(`--arm must be ${armTokens.join('|')}, got ${String(arm)}`);
  }

  // code_review's fixed point is the synthetic empty-root SHA; without --synthetic-base there is none.
  if (arm === 'code_review' && !syntheticBase) {
    throw new Error('--arm code_review requires --synthetic-base (code-review needs a synthetic empty-root diff baseline as its fixed point)');
  }

  if (!runs.length) {
    runs.push(1);
  }

  if (runs.some((k) => !Number.isInteger(k) || k < 1)) {
    throw new Error(`--run/--runs indices must be positive integers, got ${runs.join(', ')}`);
  }

  return { mode, arm, prompts, runs, dryRun, report, cwd, force, syntheticBase };
}

// Arm aliases. The run loop is `for k { for prompt { for arm } }`, so a multi-arm list interleaves
// the arms BY RUN INDEX natively -- one invocation, no shell loop. `all` expands to the LEGACY trio,
// so a round that invokes once per arm gives each arm its own contiguous block of wall clock, and
// arm is perfectly confounded with time-of-run.
//
// `d12` and `placement` are NEW tokens rather than edits to an existing one: the nx `--arm all`
// dry-run is pinned byte-for-byte, so adding a token keeps that guarantee structural instead of
// merely tested. `placement` expands to the three placement variants in variant order.
export function expandArms(token: ArmToken): readonly Arm[] {
  switch (token) {
    case 'both': {
      return ['with_skill', 'no_skill'];
    }

    case 'all': {
      return ['with_skill', 'no_skill', 'invoke_skill'];
    }

    case 'd12': {
      return ['invoke_skill', 'invoke_treatment', 'invoke_forcing'];
    }

    case 'placement': {
      return ['variant_a', 'variant_b', 'variant_c'];
    }

    default: {
      return [token];
    }
  }
}
