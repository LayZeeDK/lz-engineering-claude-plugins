// The offline proof that the three-arm placement instrument composes and measures what it claims to, before any
// metered claude -p run. Repository-only; nothing here ships with the plugin. It never calls claude: every step is a
// --dry-run compose, a walk over tracked or generated files, or a pure assertion.
//
// Six numbered checks:
//   1. Arm composition: `--arm placement` composes variant_a, variant_b and variant_c with three distinct
//      --plugin-dir values; variant_a is the shipped plugin dir; the other two equal e2e-nx/arms.ts's exported
//      variantBDir / variantCDir, which in turn equal the builder's destinations (if they drift, an arm loads a
//      stale or absent tree and degrades into a second variant_a, the failure that looks healthiest); every argv
//      blocks the editing and command tools, since recommend mode must yield prose, not a diff; and each arm's argv
//      equals variant_a's outside --plugin-dir, so the tree is the only variable.
//   2. Prompt parity: for every prompt, the -p value is byte-identical across the three arms (check 1's argv identity
//      outside --plugin-dir covers -p) and is a non-empty prompt that starts with no slash.
//   3. Description identity: per skill, the frontmatter block is byte-identical across the three trees. The builder
//      proves this at generation time; this proves it at measurement time with its own code, because a tree can be
//      rebuilt or hand-touched in between, and a one-byte drift turns the placement A/B into a triggering one.
//   4. Delta declaration: each generated tree's delta set against the shipped tree equals the builder's declaration,
//      measured by an independent byte-comparing walk.
//   5. Corpus derivation: exactly one prompt file per corpus case, the ids equal as sets, no orphan on either side.
//   6. Grader alignment: every expected label round-trips through the grader's own extractor, and the one two-hop
//      case's ordered pair is representable.
//
// It names its suite folder directly instead of discovering e2e-red-* siblings: that namespace bans test-state
// tokens in prompts, and the routing corpus must carry them because routing has to ignore them.
//
//   node .claude/skills/tddux-red-workspace/selfcheck-routing.ts
//
// Exit: 0 on success, 1 on a check failure or an unreadable or invalid suite.json, 2 on any other error. Nothing
// metered runs.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';

import { variantBDir, variantCDir } from '../../../.claude/skills/tddux-refactor-workspace/e2e-nx/arms.ts';
import { isMain } from '../../../tools/evals/is-main.ts';
import { extractDestination } from './tools/grading/extract.ts';
import { type CorpusCase, expectedLabelFor, loadCorpus } from './tools/grading/grade.ts';
import { skillNames, skillRels, sourceDir, variantDest, variants } from './variants/build-variants.ts';

const here = import.meta.dirname;
// tddux-red-workspace -> skills -> .claude -> repo root
const repoRoot = resolve(here, '..', '..', '..');
const runE2e = join(repoRoot, '.claude', 'skills', 'tddux-refactor-workspace', 'e2e-nx', 'run-e2e.ts');
const routingSuiteDir = join(here, 'e2e-rgr-routing');
const promptsDir = join(routingSuiteDir, 'prompts');
const corpusPath = join(here, 'tools', 'rgr-cases.json');

// The plugin tree under test: variant_a must resolve here and the other two must not, or the treatment arms are
// extra baselines.
const pluginUnderTest = join(repoRoot, 'plugins', 'tddux');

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

function fail(message: string): never {
  throw new CheckFailure(message);
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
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

// relative path -> absolute path, for every file at any depth.
export function walkFiles(root: string): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (dir: string): void => {
    fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
      const full = join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        out.set(relative(root, full), full);
      }
    });
  };

  walk(root);

  return out;
}

// The delta set of `treeRoot` against `sourceRoot`, in the builder's reporting format. It compares bytes rather than
// reusing the builder's hash walk, so a defect there cannot make both sides agree with each other.
export function deltaSet(sourceRoot: string, treeRoot: string): string[] {
  const src = walkFiles(sourceRoot);
  const tree = walkFiles(treeRoot);

  return [
    ...[...tree].flatMap(([rel, full]) => {
      const source = src.get(rel);

      if (source === undefined) {
        return [`added   ${rel}`];
      }

      return fs.readFileSync(source).equals(fs.readFileSync(full)) ? [] : [`edited  ${rel}`];
    }),
    ...[...src.keys()].filter((rel) => !tree.has(rel)).map((rel) => `removed ${rel}`),
  ].sort();
}

export function hashOf(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex');
}

// The leading YAML frontmatter block, delimiters included; written here rather than imported from the builder, so the
// verdict comes from independent code.
export function frontmatterBlock(file: string): string {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);

  if (lines[0] !== '---') {
    fail(`[crux 3] ${file}: no leading '---' frontmatter delimiter, so the description cannot be extracted`);
  }

  const closeAt = lines.indexOf('---', 1);

  if (closeAt === -1) {
    fail(`[crux 3] ${file}: frontmatter is never closed by a second '---', so the description cannot be extracted`);
  }

  return lines.slice(0, closeAt + 1).join('\n');
}

export function readSuiteJson(file: string): unknown {
  let raw: string;

  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (error) {
    fail(`cannot read the routing suite at ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }

  try {
    const value: unknown = JSON.parse(raw);

    return value;
  } catch (error) {
    fail(`invalid JSON in the routing suite at ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export function parseSuite(value: unknown): Suite {
  const record = isRecord(value) ? value : {};
  const prompts = record['prompts'];

  if (!Array.isArray(prompts) || prompts.length === 0) {
    fail('the routing suite declares no prompts, so every crux below would be vacuous');
  }

  return {
    name: String(record['name']),
    prompts: prompts.map((entry: unknown) => {
      const prompt = isRecord(entry) ? entry : {};
      const file = prompt['file'];

      return { id: String(prompt['id']), file: typeof file === 'string' ? file : '' };
    }),
  };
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
        fail(`[crux 1] ${label}: dry-run did not compose the ${name} arm (got: ${[...arms.keys()].join(', ')})`);
      }

      return argv;
    };
    const composed = placementArms.map((name) => [name, argvOf(name)] as const);
    const pluginDir = (argv: readonly string[]): string => flagValue(argv, '--plugin-dir') ?? '';

    composed.forEach(([name, argv]) => {
      const dir = pluginDir(argv);

      if (dir === '') {
        fail(`[crux 1] ${label}: ${name} composes no --plugin-dir, so it runs without any plugin tree`);
      }

      const blocked = flagValues(argv, '--disallowedTools');
      const missing = blockedTools.filter((tool) => !blocked.includes(tool));

      if (missing.length > 0) {
        fail(
          `[crux 1] ${label}: ${name} does not block ${JSON.stringify(missing)}; recommend mode must yield coaching ` +
            `prose rather than an applied diff (got ${JSON.stringify(blocked)})`,
        );
      }

      const previous = seenPluginDirs.get(name);

      if (previous !== undefined && previous !== dir) {
        fail(`[crux 1] ${name}: --plugin-dir changed between prompts (${JSON.stringify(previous)} then ${JSON.stringify(dir)})`);
      }

      seenPluginDirs.set(name, dir);
    });

    // Two arms resolving to one tree is the silent collapse.
    composed.forEach(([a, argvA], i) => {
      composed.slice(i + 1).forEach(([b, argvB]) => {
        if (samePath(pluginDir(argvA), pluginDir(argvB))) {
          fail(`[crux 1] ${label}: ${a} and ${b} name the SAME --plugin-dir (${JSON.stringify(pluginDir(argvB))}), so those arms collapse into one`);
        }
      });
    });

    const dirA = pluginDir(argvOf('variant_a'));
    const dirB = pluginDir(argvOf('variant_b'));
    const dirC = pluginDir(argvOf('variant_c'));

    if (!samePath(dirA, inputs.pluginUnderTest)) {
      fail(`[crux 1] ${label}: variant_a --plugin-dir is not the shipped plugin dir (D-24): ${JSON.stringify(dirA)}`);
    }

    // Against the driver's own exported values, never a path recomputed here, which would agree with a drifted one.
    if (!samePath(dirB, inputs.variantBDir)) {
      fail(`[crux 1] ${label}: variant_b --plugin-dir ${JSON.stringify(dirB)} is not the driver's VARIANT_B_DIR ${JSON.stringify(inputs.variantBDir)}`);
    }

    if (!samePath(dirC, inputs.variantCDir)) {
      fail(`[crux 1] ${label}: variant_c --plugin-dir ${JSON.stringify(dirC)} is not the driver's VARIANT_C_DIR ${JSON.stringify(inputs.variantCDir)}`);
    }

    // The tree is the only variable: prompt bytes, model, effort and tool policy must all match.
    const base = JSON.stringify(withoutPluginDir(argvOf('variant_a')));

    composed.forEach(([name, argv]) => {
      if (JSON.stringify(withoutPluginDir(argv)) !== base) {
        fail(
          `[crux 1] ${label}: ${name} argv differs from variant_a OUTSIDE --plugin-dir (prompt bytes, model, effort ` +
            `or tool policy drifted): ${JSON.stringify(argv)}`,
        );
      }
    });

    // The argv identity above makes -p byte-identical across the arms.
    const prompts = composed.map(([name, argv]) => [name, flagValue(argv, '-p') ?? ''] as const);

    prompts.forEach(([name, prompt]) => {
      if (prompt === '') {
        fail(`[crux 2] ${label}: ${name} composes an empty -p`);
      }

      if (prompt.startsWith('/')) {
        fail(`[crux 2] ${label}: ${name} -p must be a natural prompt (no leading slash command): ${JSON.stringify(prompt.slice(0, 40))}`);
      }
    });
  });

  // The driver reads these paths and the builder writes them; a drift loads a stale or absent tree.
  inputs.builderVariants.forEach((variant) => {
    const driverDir = variant.outName.endsWith('variant-b') ? inputs.variantBDir : inputs.variantCDir;

    if (!samePath(driverDir, inputs.variantDest(variant.outName))) {
      fail(
        `[crux 1] ${variant.id}: the driver reads ${JSON.stringify(driverDir)} but the builder writes ` +
          `${JSON.stringify(inputs.variantDest(variant.outName))}; the arm would load a stale or absent tree`,
      );
    }
  });

  print(`[crux 1] OK -- placement composed 3 arms x ${suite.prompts.length} prompt(s); 3 distinct plugin dirs; variant_a is the shipped tree`);
  print(`[crux 1] OK -- variant_b/variant_c match the driver's exported consts; all argv identical outside --plugin-dir; ${blockedTools.length} tools blocked`);
  print('[crux 1] OK -- builder destinations and driver consts are in SYNC for both generated trees');
  print(`[crux 2] OK -- all ${suite.prompts.length} prompts BYTE-IDENTICAL across the 3 arms, none forced with a slash command`);
}

// Check 3. `skills` pairs each skill name with its SKILL.md path inside a tree.
export function checkDescriptionIdentity(
  trees: readonly (readonly [string, string])[],
  skills: readonly (readonly [string, string])[],
  print: Print,
): void {
  skills.forEach(([name, rel]) => {
    const hashes = trees.map(([id, root]) => [id, hashOf(frontmatterBlock(join(root, rel)))] as const);
    const distinct = [...new Set(hashes.map(([, hash]) => hash))];

    if (distinct.length !== 1) {
      fail(
        `[crux 3] ${name}: frontmatter is NOT identical across the three trees, so the A/B would measure triggering ` +
          `rather than placement (D-11):\n  ` + hashes.map(([id, hash]) => `${id} ${hash}`).join('\n  '),
      );
    }

    print(`[crux 3] OK -- ${name} frontmatter identical across all 3 trees (${distinct[0]?.slice(0, 16)})`);
  });
}

// Check 4.
export function checkDeltaDeclaration(
  declared: readonly { readonly id: string; readonly outName: string; readonly expectedDeltas: readonly string[] }[],
  source: string,
  destOf: (outName: string) => string,
  print: Print,
): void {
  declared.forEach((variant) => {
    const dest = destOf(variant.outName);

    if (!fs.existsSync(dest)) {
      fail(`[crux 4] ${variant.id}: generated tree missing at ${dest}. Build it first: node variants/build-variants.ts`);
    }

    const measured = deltaSet(source, dest);
    const expected = [...variant.expectedDeltas].sort();

    if (measured.join('|') !== expected.join('|')) {
      fail(
        `[crux 4] ${variant.id}: measured delta set does not equal the builder's declaration.\n  declared:\n    ` +
          expected.join('\n    ') + '\n  measured:\n    ' + measured.join('\n    '),
      );
    }

    print(`[crux 4] OK -- ${variant.id} delta set equals its declaration exactly (${measured.length} path(s))`);
  });
}

// Check 5.
export function checkCorpusDerivation(suite: Suite, cases: readonly CorpusCase[], prompts: string, print: Print): void {
  const caseIds = cases.map((c) => c.id);
  const promptIds = suite.prompts.map((p) => p.id);

  if (caseIds.length === 0) {
    fail('[crux 5] the corpus carries no cases, so the derivation check would be vacuous');
  }

  if (new Set(promptIds).size !== promptIds.length) {
    fail(`[crux 5] the suite declares a duplicate prompt id: ${JSON.stringify(promptIds)}`);
  }

  const missing = caseIds.filter((id) => !promptIds.includes(id));
  const orphanIds = promptIds.filter((id) => !caseIds.includes(id));

  if (missing.length > 0 || orphanIds.length > 0) {
    fail(
      `[crux 5] the corpus ids and the suite prompt ids are not the same set -- the guard's corpus and the eval's ` +
        `prompts have diverged. cases without a prompt: ${JSON.stringify(missing)}; prompts without a case: ${JSON.stringify(orphanIds)}`,
    );
  }

  const referenced = new Set(
    suite.prompts.map((entry) => {
      if (entry.file === '') {
        fail(`[crux 5] suite prompt ${entry.id} declares no file`);
      }

      if (!fs.existsSync(join(prompts, entry.file))) {
        fail(`[crux 5] suite prompt ${entry.id} names ${entry.file}, which does not exist in ${prompts}`);
      }

      return entry.file;
    }),
  );
  const onDisk = fs.readdirSync(prompts).filter((f) => f.endsWith('.md'));
  const orphanFiles = onDisk.filter((f) => !referenced.has(f));

  if (orphanFiles.length > 0) {
    fail(`[crux 5] ${JSON.stringify(orphanFiles)} exist under prompts/ but no corpus case declares them`);
  }

  print(`[crux 5] OK -- one-to-one corpus-to-prompt derivation: ${caseIds.length} cases, ${promptIds.length} prompt ids, ${onDisk.length} files, no orphan on either side`);
}

// An answer that designates the owner in ordinary coaching register: the expected label has to be one the grader's
// own extractor produces, not a second literal that merely looks like one.
export function syntheticAnswer(owner: string, secondHop: string | null): string {
  if (owner === 'NONE') {
    return 'That is a general design question outside the loop, so I will answer it directly here.';
  }

  if (secondHop !== null) {
    return `Start with ${owner} to open the work. Once that is done, ${secondHop} takes it from there.`;
  }

  return `The owner of this request is ${owner}.`;
}

// Check 6.
export function checkGraderAlignment(
  cases: readonly CorpusCase[],
  print: Print,
  extract: (answerText: string) => { readonly label: string | null } = extractDestination,
): void {
  const otherOwner = (owner: string): string => (owner === 'tddux-red' ? 'tddux-refactor' : 'tddux-red');

  cases.forEach((caseSpec) => {
    const expected = expectedLabelFor(caseSpec);
    const got = extract(syntheticAnswer(caseSpec.expectedOwner, caseSpec.expectedSecondHop)).label;

    if (got !== expected) {
      fail(
        `[crux 6] ${caseSpec.id}: the expected label ${JSON.stringify(expected)} is NOT one the grader produces -- ` +
          `a synthetic answer designating that owner extracted ${JSON.stringify(got)}. The corpus and the grader's ` +
          'closed label vocabulary have diverged.',
      );
    }

    // A round trip that passes for every input proves nothing, so a decoy owner must not give the expected label.
    const decoyOwner = caseSpec.expectedOwner === 'NONE' ? 'tddux-tpp' : otherOwner(caseSpec.expectedOwner);
    const decoy = extract(syntheticAnswer(decoyOwner, null)).label;

    if (decoy === expected) {
      fail(`[crux 6] ${caseSpec.id}: a synthetic naming ${decoyOwner} also extracted ${JSON.stringify(expected)}, so the round trip is vacuous`);
    }
  });

  const twoHop = cases.flatMap((c) => (c.expectedSecondHop === null ? [] : [{ ...c, secondHop: c.expectedSecondHop }]));
  const only = twoHop.length === 1 ? twoHop[0] : undefined;

  if (only === undefined) {
    fail(`[crux 6] expected exactly ONE ordered two-hop case in the corpus, found ${twoHop.length} (${twoHop.map((c) => c.id).join(', ')})`);
  }

  const hopLabel = expectedLabelFor(only);
  const reversed = extract(syntheticAnswer(only.secondHop, only.expectedOwner)).label;

  if (reversed === hopLabel) {
    fail(`[crux 6] ${only.id}: the REVERSED pair extracts the same label ${JSON.stringify(hopLabel)}, so order is not represented and D-02's ordering claim is unmeasurable`);
  }

  print(`[crux 6] OK -- all ${cases.length} expected labels round-trip through the grader's extractor, decoys rejected`);
  print(`[crux 6] OK -- the single ordered two-hop (${only.id}: ${hopLabel}) is representable and its reverse is a DIFFERENT label`);
}

// `node run-e2e.ts --dry-run ...` from the repo root, the suite's documented invocation folder. CLAUDE_BIN names a
// file that is never created, so no session can start; Node.js names it in an ENOENT error and the runner prints
// `spawn error` if one is attempted, and either fails the check.
export interface DryRunResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

// The verdict on one dry run: it must exit 0, attempt no session, and name the stub as its claude binary, which
// proves CLAUDE_BIN reached the runner.
export function checkDryRun(extraArgs: readonly string[], claudeBin: string, r: DryRunResult): string {
  const label = `dry-run '${extraArgs.join(' ')}'`;

  if (r.status !== 0) {
    fail(`${label} exited ${String(r.status)}: ${r.stderr.trim()}`);
  }

  const output = `${r.stdout}${r.stderr}`;

  if (output.includes('spawn error') || output.includes('ENOENT')) {
    fail(`${label} tried to start a session`);
  }

  if (!r.stdout.split('\n').includes(`claude   : ${claudeBin}`)) {
    fail(`${label} does not name CLAUDE_BIN ${claudeBin} as its claude binary`);
  }

  return r.stdout;
}

function dryRun(claudeBin: string, extraArgs: readonly string[]): string {
  const r = spawnSync(process.execPath, [runE2e, '--dry-run', ...extraArgs], {
    cwd: repoRoot,
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_BIN: claudeBin },
  });

  return checkDryRun(extraArgs, claudeBin, r);
}

export interface DeclaredVariant {
  readonly id: string;
  readonly outName: string;
  readonly expectedDeltas: readonly string[];
}

// Variant A first: the tracked tree is variant A and needs no generated copy. `declared` and `destOf` are the
// generated trees check 4 measures; check 1 always compares the builder's own destinations with the driver's.
export function main(
  print: Print,
  trees: readonly (readonly [string, string])[] = [
    ['variant_a', pluginUnderTest],
    ['variant_b', variantDest('tddux-variant-b')],
    ['variant_c', variantDest('tddux-variant-c')],
  ] as const,
  declared: readonly DeclaredVariant[] = variants,
  destOf: (outName: string) => string = variantDest,
): void {
  const suite = parseSuite(readSuiteJson(join(routingSuiteDir, 'suite.json')));
  const cases = loadCorpus(corpusPath);

  trees.forEach(([id, root]) => {
    if (!fs.existsSync(root)) {
      fail(`${id}: plugin tree missing at ${root}. Build the generated trees first: node variants/build-variants.ts`);
    }
  });

  // Stryker disable next-line StringLiteral: the prefix only names the stub folder; without it the folder is made next to the temp folder and removed the same way
  const stubDir = fs.mkdtempSync(join(tmpdir(), 'tddux-selfcheck-routing-'));
  // Stryker disable next-line StringLiteral: without the name CLAUDE_BIN is the empty stub folder, which can start no process either and which the runner names the same way
  const claudeBin = join(stubDir, 'claude-must-not-start');

  print(`selfcheck-routing -- offline placement-arm proof (zero spend)`);
  print(`  suite:  ${suite.name} (${relative(repoRoot, routingSuiteDir).split(sep).join('/')})`);
  print(`  corpus: ${cases.length} cases`);
  print('');

  try {
    checkComposition(
      {
        suite,
        composeArms: (promptId) =>
          armMap(dryRun(claudeBin, ['--suite', routingSuiteDir, '--mode', 'recommend', '--arm', 'placement', '--prompt', promptId])),
        pluginUnderTest,
        variantBDir,
        variantCDir,
        builderVariants: variants,
        variantDest,
      },
      print,
    );
  } finally {
    // The stub folder is never filled, so a plain rmdir removes it and fails if anything was written there.
    fs.rmdirSync(stubDir);
  }

  checkDescriptionIdentity(trees, skillNames.map((name) => [name, skillRels[name]] as const), print);
  checkDeltaDeclaration(declared, sourceDir, destOf, print);
  checkCorpusDerivation(suite, cases, promptsDir, print);
  checkGraderAlignment(cases, print);

  print('');
  print(
    `SUMMARY: routing selfcheck GREEN -- 6/6 cruxes PASS. 3 placement arms compose distinctly off ${suite.prompts.length} ` +
      `byte-identical prompts with byte-identical descriptions across all 3 trees; both generated deltas match their ` +
      `declaration; ${cases.length} cases map one-to-one to prompts and round-trip through the grader. Zero spend.`,
  );
}

// The CLI's stderr line and exit code for an error main threw.
export function failureReport(error: unknown): readonly [string, number] {
  if (error instanceof CheckFailure) {
    return [`selfcheck-routing: FAIL -- ${error.message}`, 1];
  }

  // Anything else is an IO or usage error.
  return [`selfcheck-routing: ERROR -- ${error instanceof Error ? error.message : String(error)}`, 2];
}

if (isMain(import.meta.main, import.meta.filename)) {
  try {
    main(console.log);
  } catch (error) {
    const [line, code] = failureReport(error);

    console.error(line);
    process.exitCode = code;
  }
}
