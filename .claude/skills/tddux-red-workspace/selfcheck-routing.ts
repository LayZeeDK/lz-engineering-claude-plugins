// The offline proof that the three-arm placement instrument composes and measures what it claims to, before any
// metered claude -p run. Repository-only; nothing here ships with the plugin. It never calls claude: every step is a
// --dry-run compose, a walk over tracked or generated files, or a pure assertion.
//
// Six numbered checks (1 and 2 live in selfcheck-composition.ts):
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
import { armMap, CheckFailure, checkComposition, fail, type Print, type Suite } from './selfcheck-composition.ts';
import { extractDestination } from './tools/grading/extract.ts';
import { type CorpusCase, expectedLabelFor, loadCorpus } from './tools/grading/grade.ts';
import { errorMessage, isRecord, readJson } from './tools/lib/guards.ts';
import { sourceDir } from './tools/plugin-tree.ts';
import { skillNames, skillRels, variantDest, variants } from './variants/build-variants.ts';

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
    fail(`[check 3] ${file}: no leading '---' frontmatter delimiter, so the description cannot be extracted`);
  }

  const closeAt = lines.indexOf('---', 1);

  if (closeAt === -1) {
    fail(`[check 3] ${file}: frontmatter is never closed by a second '---', so the description cannot be extracted`);
  }

  return lines.slice(0, closeAt + 1).join('\n');
}

export function readSuiteJson(file: string): unknown {
  const read = readJson(file);

  if (!read.ok) {
    fail(`${read.step === 'read' ? 'cannot read' : 'invalid JSON in'} the routing suite at ${file}: ${read.reason}`);
  }

  return read.value;
}

export function parseSuite(value: unknown): Suite {
  const record = isRecord(value) ? value : {};
  const prompts = record['prompts'];

  if (!Array.isArray(prompts) || prompts.length === 0) {
    fail('the routing suite declares no prompts, so every check below would pass on nothing');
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
        `[check 3] ${name}: frontmatter is NOT identical across the three trees, so the A/B would measure triggering ` +
          `rather than placement:\n  ` + hashes.map(([id, hash]) => `${id} ${hash}`).join('\n  '),
      );
    }

    print(`[check 3] OK -- ${name} frontmatter identical across all 3 trees (${distinct[0]?.slice(0, 16)})`);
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
      fail(`[check 4] ${variant.id}: generated tree missing at ${dest}. Build it first: node variants/build-variants.ts`);
    }

    const measured = deltaSet(source, dest);
    const expected = [...variant.expectedDeltas].sort();

    if (measured.join('|') !== expected.join('|')) {
      fail(
        `[check 4] ${variant.id}: measured delta set does not equal the builder's declaration.\n  declared:\n    ` +
          expected.join('\n    ') + '\n  measured:\n    ' + measured.join('\n    '),
      );
    }

    print(`[check 4] OK -- ${variant.id} delta set equals its declaration exactly (${measured.length} path(s))`);
  });
}

// Check 5.
export function checkCorpusDerivation(suite: Suite, cases: readonly CorpusCase[], prompts: string, print: Print): void {
  const caseIds = cases.map((c) => c.id);
  const promptIds = suite.prompts.map((p) => p.id);

  if (caseIds.length === 0) {
    fail('[check 5] the corpus carries no cases, so the derivation check would say nothing');
  }

  if (new Set(promptIds).size !== promptIds.length) {
    fail(`[check 5] the suite declares a duplicate prompt id: ${JSON.stringify(promptIds)}`);
  }

  const missing = caseIds.filter((id) => !promptIds.includes(id));
  const orphanIds = promptIds.filter((id) => !caseIds.includes(id));

  if (missing.length > 0 || orphanIds.length > 0) {
    fail(
      `[check 5] the corpus ids and the suite prompt ids are not the same set -- the guard's corpus and the eval's ` +
        `prompts have diverged. cases without a prompt: ${JSON.stringify(missing)}; prompts without a case: ${JSON.stringify(orphanIds)}`,
    );
  }

  const referenced = new Set(
    suite.prompts.map((entry) => {
      if (entry.file === '') {
        fail(`[check 5] suite prompt ${entry.id} declares no file`);
      }

      if (!fs.existsSync(join(prompts, entry.file))) {
        fail(`[check 5] suite prompt ${entry.id} names ${entry.file}, which does not exist in ${prompts}`);
      }

      return entry.file;
    }),
  );
  const onDisk = fs.readdirSync(prompts).filter((f) => f.endsWith('.md'));
  const orphanFiles = onDisk.filter((f) => !referenced.has(f));

  if (orphanFiles.length > 0) {
    fail(`[check 5] ${JSON.stringify(orphanFiles)} exist under prompts/ but no corpus case declares them`);
  }

  print(`[check 5] OK -- one-to-one corpus-to-prompt derivation: ${caseIds.length} cases, ${promptIds.length} prompt ids, ${onDisk.length} files, no orphan on either side`);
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
        `[check 6] ${caseSpec.id}: the expected label ${JSON.stringify(expected)} is NOT one the grader produces -- ` +
          `a synthetic answer designating that owner extracted ${JSON.stringify(got)}. The corpus and the grader's ` +
          'closed label vocabulary have diverged.',
      );
    }

    // A round trip that passes for every input proves nothing, so a decoy owner must not give the expected label.
    const decoyOwner = caseSpec.expectedOwner === 'NONE' ? 'tddux-tpp' : otherOwner(caseSpec.expectedOwner);
    const decoy = extract(syntheticAnswer(decoyOwner, null)).label;

    if (decoy === expected) {
      fail(`[check 6] ${caseSpec.id}: a synthetic naming ${decoyOwner} also extracted ${JSON.stringify(expected)}, so the round trip says nothing`);
    }
  });

  const twoHop = cases.flatMap((c) => (c.expectedSecondHop === null ? [] : [{ ...c, secondHop: c.expectedSecondHop }]));
  const only = twoHop.length === 1 ? twoHop[0] : undefined;

  if (only === undefined) {
    fail(`[check 6] expected exactly ONE ordered two-hop case in the corpus, found ${twoHop.length} (${twoHop.map((c) => c.id).join(', ')})`);
  }

  const hopLabel = expectedLabelFor(only);
  const reversed = extract(syntheticAnswer(only.secondHop, only.expectedOwner)).label;

  if (reversed === hopLabel) {
    fail(`[check 6] ${only.id}: the REVERSED pair extracts the same label ${JSON.stringify(hopLabel)}, so order is not represented and the ordering claim is unmeasurable`);
  }

  print(`[check 6] OK -- all ${cases.length} expected labels round-trip through the grader's extractor, decoys rejected`);
  print(`[check 6] OK -- the single ordered two-hop (${only.id}: ${hopLabel}) is representable and its reverse is a DIFFERENT label`);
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
    `SUMMARY: routing selfcheck GREEN -- 6/6 checks PASS. 3 placement arms compose distinctly off ${suite.prompts.length} ` +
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
  return [`selfcheck-routing: ERROR -- ${errorMessage(error)}`, 2];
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
