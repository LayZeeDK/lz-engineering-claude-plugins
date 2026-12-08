// Freshness and single-axis check over the generated placement variant trees (variants/build-variants.mjs).
// Repository-only; nothing here ships with the plugin.
//
//   node tools/check-variants.ts build   runs the builder, then records the source stamp the trees were built from
//   node tools/check-variants.ts         prints one line per problem and exits 1, or the OK line and exits 0
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const builderPath = join(here, '..', 'variants', 'build-variants.mjs');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFunction(value: unknown): value is (...args: unknown[]) => unknown {
  return typeof value === 'function';
}

// The .mjs modules have no type declarations, so each export is loaded as unknown and checked before use.
async function loadModule(file: string): Promise<Record<string, unknown>> {
  const loaded: unknown = await import(pathToFileURL(file).href);

  if (!isRecord(loaded)) {
    // Stryker disable next-line StringLiteral: import() always resolves to a module namespace object, so this throw never runs
    throw new Error(`${file} did not load as a module`);
  }

  return loaded;
}

function exported<T>(module: Record<string, unknown>, name: string, guard: (value: unknown) => value is T): T {
  const value = module[name];

  if (!guard(value)) {
    throw new Error(`build-variants.mjs or routing-parse.mjs no longer exports ${name} in the expected shape`);
  }

  return value;
}

const builder = await loadModule(builderPath);
const hashTree = exported(builder, 'hashTree', isFunction);
const keysOnTestState = exported(await loadModule(join(here, 'lib', 'routing-parse.mjs')), 'keysOnTestState', isFunction);

// The TEST_STATE_TOKENS phrases in `text` (routing-parse.mjs), the single-axis rule's banned routing conditions.
function testStatePhrases(text: string): string[] {
  // Collapsing whitespace lets a phrase that a Markdown line wrap splits across indented lines still match.
  const found: unknown = keysOnTestState(text.replace(/\s+/g, ' '));

  if (!Array.isArray(found) || !found.every((phrase: unknown): phrase is string => typeof phrase === 'string')) {
    throw new Error('keysOnTestState did not return a list of phrases');
  }

  return found;
}

function displayPath(rel: string): string {
  return rel.split(sep).join('/');
}

// The builder's per-file hashes, as sorted `relative/path NUL hash` lines.
function treeDigest(dir: string): string {
  const tree = hashTree(dir);

  if (!(tree instanceof Map)) {
    throw new Error('hashTree did not return a Map');
  }

  const lines: string[] = [];

  for (const [rel, hash] of tree) {
    if (typeof rel !== 'string' || typeof hash !== 'string') {
      throw new Error('hashTree returned a non-string entry');
    }

    lines.push(`${displayPath(rel)}\0${hash}`);
  }

  return lines.sort().join('\n');
}

function fileHash(file: string): string {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

export function sourceStamp(sourceDir: string, builderFile: string, artifactFile: string): string {
  return createHash('sha256')
    .update([treeDigest(sourceDir), `builder\0${fileHash(builderFile)}`, `artifact\0${fileHash(artifactFile)}`].join('\n'))
    .digest('hex');
}

export function treeStamp(dir: string): string {
  return createHash('sha256').update(treeDigest(dir)).digest('hex');
}

export function variantAdditions(sourceText: string, variantText: string): string[] {
  const left = new Map<string, number>();

  for (const line of sourceText.split(/\r?\n/)) {
    left.set(line, (left.get(line) ?? 0) + 1);
  }

  return variantText.split(/\r?\n/).filter((line) => {
    const copies = left.get(line) ?? 0;

    if (copies === 0) {
      return true;
    }

    left.set(line, copies - 1);

    return false;
  });
}

export interface VariantLayout {
  sourceDir: string;
  variants: readonly { id: string; root: string }[];
  skillRels: readonly string[];
  artifactRel: string;
  stampFile: string;
  currentStamp: string;
}

export interface VariantReport {
  problems: string[];
  variants: number;
  linesChecked: number;
}

// A stamp file without a string `stamp` reads as undefined, which never equals a current stamp, so it counts as
// stale; one without `trees` records no tree, so every tree counts as changed.
function readStamp(stampFile: string): { stamp: string | undefined; trees: Record<string, unknown> } {
  const parsed: unknown = JSON.parse(readFileSync(stampFile, 'utf8'));
  const stamp = isRecord(parsed) ? parsed['stamp'] : undefined;
  const trees = isRecord(parsed) ? parsed['trees'] : undefined;

  return { stamp: typeof stamp === 'string' ? stamp : undefined, trees: isRecord(trees) ? trees : {} };
}

function missingFrom(variant: { id: string; root: string }, rel: string): string {
  return `${variant.id}: ${displayPath(rel)} is missing from ${variant.root}; rebuild: node tools/check-variants.ts build`;
}

export function checkVariants(layout: VariantLayout): VariantReport {
  const problems: string[] = [];
  let linesChecked = 0;

  let recorded: ReturnType<typeof readStamp> | undefined;

  if (layout.variants.length === 0) {
    problems.push('no variants to check: build-variants.mjs exports an empty VARIANTS list');
  }

  if (layout.skillRels.length === 0) {
    problems.push('no skills to check: build-variants.mjs exports an empty SKILL_RELS map');
  }

  if (!existsSync(layout.stampFile)) {
    problems.push(`variant stamp is missing at ${layout.stampFile}; build the trees first: node tools/check-variants.ts build`);
  } else {
    try {
      recorded = readStamp(layout.stampFile);
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }

      problems.push(`variant stamp at ${layout.stampFile} is not valid JSON; rebuild: node tools/check-variants.ts build`);
    }
  }

  if (recorded !== undefined && recorded.stamp !== layout.currentStamp) {
    problems.push(
      'variant trees are stale: the source tree, build-variants.mjs or rgr-routing.md changed since the build; ' +
        'rebuild: node tools/check-variants.ts build',
    );
  }

  for (const variant of layout.variants) {
    if (recorded !== undefined && existsSync(variant.root) && recorded.trees[variant.id] !== treeStamp(variant.root)) {
      problems.push(`${variant.id}: the tree at ${variant.root} changed since the build; rebuild: node tools/check-variants.ts build`);
    }

    for (const rel of layout.skillRels) {
      const variantFile = join(variant.root, rel);

      if (!existsSync(variantFile)) {
        problems.push(missingFrom(variant, rel));
        continue;
      }

      const added = variantAdditions(readFileSync(join(layout.sourceDir, rel), 'utf8'), readFileSync(variantFile, 'utf8'));

      linesChecked += added.length;

      for (const phrase of testStatePhrases(added.join(' '))) {
        problems.push(`${variant.id}: ${displayPath(rel)} adds a line keyed on test state: "${phrase}"`);
      }
    }

    const artifactFile = join(variant.root, layout.artifactRel);

    if (!existsSync(artifactFile)) {
      problems.push(missingFrom(variant, layout.artifactRel));
      continue;
    }

    for (const phrase of testStatePhrases(readFileSync(artifactFile, 'utf8'))) {
      problems.push(`${variant.id}: ${displayPath(layout.artifactRel)} is keyed on test state: "${phrase}"`);
    }
  }

  return { problems, variants: layout.variants.length, linesChecked };
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isVariantList(value: unknown): value is { id: string; outName: string }[] {
  return (
    Array.isArray(value) &&
    value.every((variant: unknown) => isRecord(variant) && isString(variant['id']) && isString(variant['outName']))
  );
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every(isString);
}

// The real layout: the builder's variants, skills, artifact path and destinations, and the stamp beside them.
function builtLayout(stampFile: string, currentStamp: string): VariantLayout {
  const variantDest = exported(builder, 'variantDest', isFunction);

  return {
    sourceDir: exported(builder, 'SOURCE_DIR', isString),
    variants: exported(builder, 'VARIANTS', isVariantList).map((variant) => {
      const root = variantDest(variant.outName);

      if (!isString(root)) {
        throw new Error('variantDest did not return a path');
      }

      return { id: variant.id, root };
    }),
    skillRels: Object.values(exported(builder, 'SKILL_RELS', isStringRecord)),
    artifactRel: exported(builder, 'ARTIFACT_REL', isString),
    stampFile,
    currentStamp,
  };
}

// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
// Stryker disable next-line ConditionalExpression: the guard throws only below Node.js 22.18.0, which cannot load this file's tests
// Stryker disable next-line BlockStatement: the guard throws only below Node.js 22.18.0, which cannot load this file's tests
if (typeof import.meta.main !== 'boolean') {
  // Stryker disable next-line CallExpression: the guard throws only below Node.js 22.18.0, which cannot load this file's tests
  // Stryker disable next-line StringLiteral: the guard throws only below Node.js 22.18.0, which cannot load this file's tests
  throw new Error('check-variants.ts needs Node.js >= 22.18.0 (import.meta.main)');
}

if (import.meta.main) {
  const artifactSource = join(here, '..', 'variants', 'rgr-routing.md');
  const stampFile = join(here, '..', 'variants', 'out', 'source-stamp.json');
  const currentStamp = sourceStamp(exported(builder, 'SOURCE_DIR', isString), builderPath, artifactSource);
  const mode = process.argv[2];

  if (mode === 'build') {
    // Removed first, so a failed build leaves no stamp that vouches for half-built trees.
    rmSync(stampFile, { force: true });

    try {
      execFileSync(process.execPath, [builderPath], { stdio: 'inherit' });

      const trees = Object.fromEntries(
        builtLayout(stampFile, currentStamp).variants.map((variant) => [variant.id, treeStamp(variant.root)]),
      );

      mkdirSync(dirname(stampFile), { recursive: true });
      writeFileSync(stampFile, `${JSON.stringify({ stamp: currentStamp, trees, builtAt: new Date().toISOString() }, null, 2)}\n`);
      console.log(`check-variants: stamp written to ${stampFile}`);
    } catch (error) {
      const status = isRecord(error) ? error['status'] : undefined;

      console.log('check-variants: build-variants.mjs failed, so no stamp was written');
      process.exitCode = typeof status === 'number' ? status : 1;
    }
  } else if (mode === undefined) {
    const report = checkVariants(builtLayout(stampFile, currentStamp));

    for (const problem of report.problems) {
      console.log(problem);
    }

    if (report.problems.length > 0) {
      process.exitCode = 1;
    } else {
      console.log(`check-variants: OK - ${String(report.variants)} variants, ${String(report.linesChecked)} added lines checked`);
    }
  } else {
    console.log('usage: node tools/check-variants.ts [build]');
    process.exitCode = 2;
  }
}
