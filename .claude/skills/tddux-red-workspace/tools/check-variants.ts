// Freshness and single-axis check over the generated placement variant trees (variants/build-variants.ts).
// Repository-only; nothing here ships with the plugin.
//
//   node tools/check-variants.ts build   runs the builder, then records the source stamp the trees were built from
//   node tools/check-variants.ts         prints one line per problem and exits 1, or the OK line and exits 0
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';

import { artifactRel, skillRels, variantDest, variants } from '../variants/build-variants.ts';
import { hashFile, hashTree, sourceDir } from './plugin-tree.ts';
import { isMain } from '../../../../tools/evals/is-main.ts';
import { isRecord, readJson } from './lib/guards.ts';
import { keysOnTestState } from './lib/routing/vocabulary.ts';

const here = import.meta.dirname;
const builderPath = join(here, '..', 'variants', 'build-variants.ts');

// The test-state phrases in `text` (lib/routing/vocabulary.ts), the single-axis rule's banned routing conditions.
function testStatePhrases(text: string): string[] {
  // Collapsing whitespace lets a phrase that a Markdown line wrap splits across indented lines still match.
  return keysOnTestState(text.replace(/\s+/g, ' '));
}

function displayPath(rel: string): string {
  return rel.split(sep).join('/');
}

// The builder's per-file hashes, as sorted `relative/path NUL hash` lines.
function treeDigest(dir: string): string {
  return [...hashTree(dir)]
    .map(([rel, hash]) => `${displayPath(rel)}\0${hash}`)
    .sort()
    .join('\n');
}

export function sourceStamp(sourceDir: string, builderFile: string, artifactFile: string): string {
  return createHash('sha256')
    .update([treeDigest(sourceDir), `builder\0${hashFile(builderFile)}`, `artifact\0${hashFile(artifactFile)}`].join('\n'))
    .digest('hex');
}

export function treeStamp(dir: string): string {
  return createHash('sha256').update(treeDigest(dir)).digest('hex');
}

export function variantAdditions(sourceText: string, variantText: string): string[] {
  const left = new Map<string, number>();

  sourceText.split(/\r?\n/).forEach((line) => {
    left.set(line, (left.get(line) ?? 0) + 1);
  });

  return variantText.split(/\r?\n/).filter((line) => {
    const copies = left.get(line) ?? 0;

    if (copies === 0) {
      return true;
    }

    left.set(line, copies - 1);

    return false;
  });
}

interface VariantRoot {
  readonly id: string;
  readonly root: string;
}

export interface VariantLayout {
  readonly sourceDir: string;
  readonly variants: readonly VariantRoot[];
  readonly skillRels: readonly string[];
  readonly artifactRel: string;
  readonly stampFile: string;
  readonly currentStamp: string;
}

export interface VariantReport {
  readonly problems: readonly string[];
  readonly variants: number;
  readonly linesChecked: number;
}

interface RecordedStamp {
  readonly stamp: string | undefined;
  readonly trees: Readonly<Record<string, unknown>>;
}

// A stamp file without a string `stamp` reads as undefined, which never equals a current stamp, so it counts as
// stale; one without `trees` records no tree, so every tree counts as changed.
function stampOf(parsed: unknown): RecordedStamp {
  const stamp = isRecord(parsed) ? parsed['stamp'] : undefined;
  const trees = isRecord(parsed) ? parsed['trees'] : undefined;

  return { stamp: typeof stamp === 'string' ? stamp : undefined, trees: isRecord(trees) ? trees : {} };
}

function missingFrom(variant: VariantRoot, rel: string): string {
  return `${variant.id}: ${displayPath(rel)} is missing from ${variant.root}; rebuild: node tools/check-variants.ts build`;
}

export function checkVariants(layout: VariantLayout): VariantReport {
  const problems: string[] = [];
  let linesChecked = 0;

  let recorded: RecordedStamp | undefined;

  if (layout.variants.length === 0) {
    problems.push('no variants to check: build-variants.ts exports an empty variants list');
  }

  if (layout.skillRels.length === 0) {
    problems.push('no skills to check: build-variants.ts exports an empty skillRels map');
  }

  if (!existsSync(layout.stampFile)) {
    problems.push(`variant stamp is missing at ${layout.stampFile}; build the trees first: node tools/check-variants.ts build`);
  } else {
    const read = readJson(layout.stampFile);

    if (read.ok) {
      recorded = stampOf(read.value);
    } else if (read.step === 'parse') {
      problems.push(`variant stamp at ${layout.stampFile} is not valid JSON; rebuild: node tools/check-variants.ts build`);
    } else {
      problems.push(`variant stamp at ${layout.stampFile} cannot be read (${read.reason}); rebuild: node tools/check-variants.ts build`);
    }
  }

  if (recorded !== undefined && recorded.stamp !== layout.currentStamp) {
    problems.push(
      'variant trees are stale: the source tree, build-variants.ts or rgr-routing.md changed since the build; ' +
        'rebuild: node tools/check-variants.ts build',
    );
  }

  layout.variants.forEach((variant) => {
    if (recorded !== undefined && existsSync(variant.root) && recorded.trees[variant.id] !== treeStamp(variant.root)) {
      problems.push(`${variant.id}: the tree at ${variant.root} changed since the build; rebuild: node tools/check-variants.ts build`);
    }

    layout.skillRels.forEach((rel) => {
      const variantFile = join(variant.root, rel);

      if (!existsSync(variantFile)) {
        problems.push(missingFrom(variant, rel));

        return;
      }

      const added = variantAdditions(readFileSync(join(layout.sourceDir, rel), 'utf8'), readFileSync(variantFile, 'utf8'));

      linesChecked += added.length;
      testStatePhrases(added.join(' ')).forEach((phrase) => {
        problems.push(`${variant.id}: ${displayPath(rel)} adds a line keyed on test state: "${phrase}"`);
      });
    });

    const artifactFile = join(variant.root, layout.artifactRel);

    if (!existsSync(artifactFile)) {
      problems.push(missingFrom(variant, layout.artifactRel));

      return;
    }

    testStatePhrases(readFileSync(artifactFile, 'utf8')).forEach((phrase) => {
      problems.push(`${variant.id}: ${displayPath(layout.artifactRel)} is keyed on test state: "${phrase}"`);
    });
  });

  return { problems, variants: layout.variants.length, linesChecked };
}

// The real layout: the builder's variants, skills, artifact path and destinations, and the stamp beside them.
function builtLayout(stampFile: string, currentStamp: string): VariantLayout {
  return {
    sourceDir,
    variants: variants.map((variant) => ({ id: variant.id, root: variantDest(variant.outName) })),
    skillRels: Object.values(skillRels),
    artifactRel,
    stampFile,
    currentStamp,
  };
}

if (isMain(import.meta.main, import.meta.filename)) {
  const artifactSource = join(here, '..', 'variants', 'rgr-routing.md');
  const stampFile = join(here, '..', 'variants', 'out', 'source-stamp.json');
  const currentStamp = sourceStamp(sourceDir, builderPath, artifactSource);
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

      console.log('check-variants: build-variants.ts failed, so no stamp was written');
      process.exitCode = typeof status === 'number' ? status : 1;
    }
  } else if (mode === undefined) {
    const report = checkVariants(builtLayout(stampFile, currentStamp));

    report.problems.forEach((problem) => console.log(problem));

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
