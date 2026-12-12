// Checks 1 and 2 of selfcheck-routing.ts, the arm composition and the prompt parity, with the dry-run argv parsing
// they read, and the failure type every check of the selfcheck throws. Repository-only; nothing here ships with the
// plugin.
import { resolve } from 'node:path';

const placementArms = ['variant_a', 'variant_b', 'variant_c'] as const;

// Recommend mode must produce coaching prose, never an applied diff.
export const blockedTools = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit', 'Bash'] as const;

export interface Suite {
  readonly name: string;
  readonly prompts: readonly { readonly id: string; readonly file: string }[];
}

export type Print = (line: string) => void;

// A check failure; the entry prints it and exits 1.
export class CheckFailure extends Error {}

export function fail(message: string): never {
  throw new CheckFailure(message);
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');
}

// Arm -> argv, pairing each `--- <mode>/<arm>/<pid> ---` header of a dry run with the argv line that follows it.
export function armMap(stdout: string): Map<string, readonly string[]> {
  const map = new Map<string, readonly string[]>();
  let arm: string | null = null;

  stdout.split('\n').forEach((line) => {
    const header = /^--- \S+\/(\S+)\/\S/.exec(line)?.[1];

    if (header !== undefined) {
      arm = header;
    } else if (arm !== null && line.startsWith('argv: ')) {
      const argv: unknown = JSON.parse(line.slice('argv: '.length));

      if (!isStringArray(argv)) {
        throw new Error(`dry-run argv for ${arm} is not a list of strings: ${line}`);
      }

      map.set(arm, argv);
      arm = null;
    }
  });

  return map;
}

export function flagValue(argv: readonly string[], flag: string): string | undefined {
  const i = argv.indexOf(flag);

  return i >= 0 ? argv[i + 1] : undefined;
}

// The values of a repeatable flag: every token after it up to the next `--`-prefixed token.
export function flagValues(argv: readonly string[], flag: string): string[] {
  const i = argv.indexOf(flag);

  if (i < 0) {
    return [];
  }

  const rest = argv.slice(i + 1);
  const stop = rest.findIndex((token) => token.startsWith('--'));

  return stop === -1 ? rest : rest.slice(0, stop);
}

// Drop --plugin-dir and its value, so two arms can be compared on everything else.
export function withoutPluginDir(argv: readonly string[]): string[] {
  const i = argv.indexOf('--plugin-dir');

  return i < 0 ? [...argv] : [...argv.slice(0, i), ...argv.slice(i + 2)];
}

// Path-form-insensitive identity: a raw compare reads a forward-slash spelling of the shipped dir as another tree,
// which is how a hand-typed override collapses an arm while looking clean.
export function samePath(a: unknown, b: unknown, platform: string = process.platform): boolean {
  const norm = (p: unknown): string => (platform === 'win32' ? resolve(String(p)).toLowerCase() : resolve(String(p)));

  return norm(a) === norm(b);
}

export interface CompositionInputs {
  readonly suite: Suite;
  // Arm -> argv of a dry-run compose of one prompt.
  readonly composeArms: (promptId: string) => ReadonlyMap<string, readonly string[]>;
  readonly pluginUnderTest: string;
  readonly variantBDir: unknown;
  readonly variantCDir: unknown;
  readonly builderVariants: readonly { readonly id: string; readonly outName: string }[];
  readonly variantDest: (outName: string) => string;
}

// Checks 1 and 2.
export function checkComposition(inputs: CompositionInputs, print: Print): void {
  const { suite } = inputs;
  const seenPluginDirs = new Map<string, string>();

  suite.prompts.forEach((promptEntry) => {
    const label = `${suite.name}/${promptEntry.id}`;
    const arms = inputs.composeArms(promptEntry.id);
    const argvOf = (name: string): readonly string[] => {
      const argv = arms.get(name);

      if (argv === undefined) {
        fail(`[check 1] ${label}: dry-run did not compose the ${name} arm (got: ${[...arms.keys()].join(', ')})`);
      }

      return argv;
    };
    const composed = placementArms.map((name) => [name, argvOf(name)] as const);
    const pluginDir = (argv: readonly string[]): string => flagValue(argv, '--plugin-dir') ?? '';

    composed.forEach(([name, argv]) => {
      const dir = pluginDir(argv);

      if (dir === '') {
        fail(`[check 1] ${label}: ${name} composes no --plugin-dir, so it runs without any plugin tree`);
      }

      const blocked = flagValues(argv, '--disallowedTools');
      const missing = blockedTools.filter((tool) => !blocked.includes(tool));

      if (missing.length > 0) {
        fail(
          `[check 1] ${label}: ${name} does not block ${JSON.stringify(missing)}; recommend mode must yield coaching ` +
            `prose rather than an applied diff (got ${JSON.stringify(blocked)})`,
        );
      }

      const previous = seenPluginDirs.get(name);

      if (previous !== undefined && previous !== dir) {
        fail(`[check 1] ${name}: --plugin-dir changed between prompts (${JSON.stringify(previous)} then ${JSON.stringify(dir)})`);
      }

      seenPluginDirs.set(name, dir);
    });

    // Two arms resolving to one tree is the silent collapse.
    composed.forEach(([a, argvA], i) => {
      composed.slice(i + 1).forEach(([b, argvB]) => {
        if (samePath(pluginDir(argvA), pluginDir(argvB))) {
          fail(`[check 1] ${label}: ${a} and ${b} name the SAME --plugin-dir (${JSON.stringify(pluginDir(argvB))}), so those arms collapse into one`);
        }
      });
    });

    const dirA = pluginDir(argvOf('variant_a'));
    const dirB = pluginDir(argvOf('variant_b'));
    const dirC = pluginDir(argvOf('variant_c'));

    if (!samePath(dirA, inputs.pluginUnderTest)) {
      fail(`[check 1] ${label}: variant_a --plugin-dir is not the shipped plugin dir: ${JSON.stringify(dirA)}`);
    }

    // Against the driver's own exported values, never a path recomputed here, which would agree with a drifted one.
    if (!samePath(dirB, inputs.variantBDir)) {
      fail(`[check 1] ${label}: variant_b --plugin-dir ${JSON.stringify(dirB)} is not the driver's variantBDir ${JSON.stringify(inputs.variantBDir)}`);
    }

    if (!samePath(dirC, inputs.variantCDir)) {
      fail(`[check 1] ${label}: variant_c --plugin-dir ${JSON.stringify(dirC)} is not the driver's variantCDir ${JSON.stringify(inputs.variantCDir)}`);
    }

    // The tree is the only variable: prompt bytes, model, effort and tool policy must all match.
    const base = JSON.stringify(withoutPluginDir(argvOf('variant_a')));

    composed.forEach(([name, argv]) => {
      if (JSON.stringify(withoutPluginDir(argv)) !== base) {
        fail(
          `[check 1] ${label}: ${name} argv differs from variant_a OUTSIDE --plugin-dir (prompt bytes, model, effort ` +
            `or tool policy drifted): ${JSON.stringify(argv)}`,
        );
      }
    });

    // The argv identity above makes -p byte-identical across the arms.
    const prompts = composed.map(([name, argv]) => [name, flagValue(argv, '-p') ?? ''] as const);

    prompts.forEach(([name, prompt]) => {
      if (prompt === '') {
        fail(`[check 2] ${label}: ${name} composes an empty -p`);
      }

      if (prompt.startsWith('/')) {
        fail(`[check 2] ${label}: ${name} -p must be a natural prompt (no leading slash command): ${JSON.stringify(prompt.slice(0, 40))}`);
      }
    });
  });

  // The driver reads these paths and the builder writes them; a drift loads a stale or absent tree.
  inputs.builderVariants.forEach((variant) => {
    const driverDir = variant.outName.endsWith('variant-b') ? inputs.variantBDir : inputs.variantCDir;

    if (!samePath(driverDir, inputs.variantDest(variant.outName))) {
      fail(
        `[check 1] ${variant.id}: the driver reads ${JSON.stringify(driverDir)} but the builder writes ` +
          `${JSON.stringify(inputs.variantDest(variant.outName))}; the arm would load a stale or absent tree`,
      );
    }
  });

  print(`[check 1] OK -- placement composed 3 arms x ${suite.prompts.length} prompt(s); 3 distinct plugin dirs; variant_a is the shipped tree`);
  print(`[check 1] OK -- variant_b/variant_c match the driver's exported consts; all argv identical outside --plugin-dir; ${blockedTools.length} tools blocked`);
  print('[check 1] OK -- builder destinations and driver consts are in SYNC for both generated trees');
  print(`[check 2] OK -- all ${suite.prompts.length} prompts BYTE-IDENTICAL across the 3 arms, none forced with a slash command`);
}
