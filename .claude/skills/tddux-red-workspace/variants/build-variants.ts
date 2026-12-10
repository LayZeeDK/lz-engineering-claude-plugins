// Regenerates the placement variant plugin trees from tracked inputs, one per variant that is not the tracked tree.
// Repository-only; nothing here ships with the plugin.
//
//   out/tddux-variant-b -- the shared routing table PLUS a short inline classify-first rationale in each of the three
//                          SKILL.md files. Each file keeps its sibling-seam heading and its step-1 branch list.
//   out/tddux-variant-c -- the shared routing table REPLACING the three per-skill narrative sections: the section is
//                          deleted and step 1's closing pointer links out to the table instead of naming a now-absent
//                          heading. The step-1 branch list stays inline.
//
// There is no variant A entry: the tracked tree is variant A, so it needs no generated copy, and selfcheck-routing.ts
// asserts it is the composition anchor.
//
// A build script instead of committed copies: plugins/tddux is about 200 files and each variant differs in four. The
// trees are built on demand into the gitignored `out/`. The shipped tree is never mutated -- it is the baseline arm --
// so it is hashed before and after and the equality asserted. Everything fails closed: a silently skipped transform
// would give a tree whose lever is absent, and the A/B would measure nothing while looking healthy.
//
//   node .claude/skills/tddux-red-workspace/variants/build-variants.ts
//
// Exit: 0 on success, 1 on an assert failure, 2 on an IO or usage error.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { isMain } from '../../../../tools/evals/is-main.ts';

const here = import.meta.dirname;
// variants -> tddux-red-workspace -> skills -> .claude -> repo root
export const repoRoot = path.resolve(here, '../../../..');
export const sourceDir = path.join(repoRoot, 'plugins', 'tddux');

const artifactName = 'rgr-routing.md';
const artifactSrc = path.join(here, artifactName);
export const artifactRel = path.join('references', artifactName);
export const manifestRel = path.join('.claude-plugin', 'plugin.json');

// The three shipped skills, in a fixed order so every report reads the same way twice.
export const skillNames = ['tddux-red', 'tddux-tpp', 'tddux-refactor'] as const;

type SkillName = (typeof skillNames)[number];

export const skillRels: Readonly<Record<SkillName, string>> = {
  'tddux-red': path.join('skills', 'tddux-red', 'SKILL.md'),
  'tddux-tpp': path.join('skills', 'tddux-tpp', 'SKILL.md'),
  'tddux-refactor': path.join('skills', 'tddux-refactor', 'SKILL.md'),
};

// The operation vocabulary. Every operation is used by at least one variant, and each asserts its anchor before the
// edit (it resolves exactly once: zero is a silent no-op after a rewording, more is ambiguous) and its own marker
// after it. deleteSection has no marker: its pre-assert finds the heading exactly once and the delete removes that
// line, so the heading occurs zero times afterwards. replaceRun covers an insert at an anchor: pass the anchor line as
// `from` and the anchor plus the new lines as `to`.
interface AddFile {
  readonly op: 'addFile';
  readonly file: string;
  readonly src: string;
  readonly marker: string;
}

interface ReplaceSection {
  readonly op: 'replaceSection';
  readonly file: string;
  readonly heading: string;
  readonly body: readonly string[];
  readonly marker: string;
}

interface DeleteSection {
  readonly op: 'deleteSection';
  readonly file: string;
  readonly heading: string;
}

interface ReplaceRun {
  readonly op: 'replaceRun';
  readonly file: string;
  readonly from: readonly string[];
  readonly to: readonly string[];
  readonly marker: string;
}

export type Transform = AddFile | ReplaceSection | DeleteSection | ReplaceRun;

export interface Variant {
  readonly id: string;
  readonly outName: string;
  readonly lever: string;
  readonly transforms: readonly Transform[];
  readonly expectedDeltas: readonly string[];
}

// The heading the routing artifact carries in the workspace and must not carry inside a plugin tree: it says the
// file is staged for an experiment, and a model under test must never be told that.
const stagingHeading = 'Staging note -- workspace artifact, not shipped';

// The artifact's H1, the addFile marker: it survives the staging strip, occurs once, and never in the shipped tree.
const artifactH1 = '# Red-green-refactor routing table';

// The sibling-seam narrative heading in each shipped SKILL.md, matched exactly: a rewording makes the pre-assert see
// zero matches and fail. Step 1 of each file cites its own by name, which is why variant C rewrites that pointer
// in the same breath as deleting the section.
const narrativeHeading: Readonly<Record<SkillName, string>> = {
  'tddux-red': 'RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)',
  'tddux-tpp': 'The green step vs the red step (tddux-red) and the refactor step (tddux-refactor)',
  'tddux-refactor': 'Refactoring vs the red step (tddux-red) and the green step (tddux-tpp)',
};

// Inline code, never a Markdown link: the reference checker reads a variable-prefixed link target as a relative path
// and checks that it exists, which it never does. Single-quoted so the dollar-brace stays literal.
const tableCite = '`${CLAUDE_PLUGIN_ROOT}/references/rgr-routing.md`';

// Variant B's replacement body for each sibling-seam section, identical in all three files: three divergent
// rationales would be a fourth variant.
const bRationaleLines = [
  'Classify the request before acting, by what the developer is asking for and never by the state of',
  'the suite. Classifying first is what keeps exactly one owner per request: the red step (choosing',
  'and writing the next failing test) is tddux-red, the green step (making a failing test pass by',
  'changing behavior) is tddux-tpp, and the refactor step (changing structure without changing behavior)',
  'is tddux-refactor. A request outside all three is not a red-green-refactor-loop request and no skill',
  'in this loop owns it. The full case-to-owner table, the two-hop rule and the edge cases live in the',
  'plugin-wide routing reference ' + tableCite + '; read it',
  'rather than restating it here.',
];

// Variant C's step-1 closing pointer per skill: `from` is the exact run in the shipped file; `to` swaps the "See
// <heading> above" pointer for a link to the shared table. The branch list stays inline: reference-file retrieval
// has a measured zero rate here, so moving it would put the rule where it may never be read.
const cPointer: Readonly<Record<SkillName, { readonly from: readonly string[]; readonly to: readonly string[] }>> = {
  'tddux-red': {
    from: [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. See',
      '   "RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)" above; do not restate it.',
      '   Take the FIRST branch that matches:',
    ],
    to: [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. The',
      '   full case-to-owner table, the two-hop rule and the edge cases live in the plugin-wide routing',
      '   reference ' + tableCite + '; read it rather than',
      '   restating it here. Take the FIRST branch that matches:',
    ],
  },
  'tddux-tpp': {
    from: [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. A',
      '   cleanup ask is a structure-only refactoring that belongs to tddux-refactor, so it is never',
      '   priority-ranked here. See "The green step vs the red step (tddux-red) and the refactor step',
      '   (tddux-refactor)" above; do not restate it. Take the FIRST branch that matches:',
    ],
    to: [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. A',
      '   cleanup ask is a structure-only refactoring that belongs to tddux-refactor, so it is never',
      '   priority-ranked here. The full case-to-owner table, the two-hop rule and the edge cases live',
      '   in the plugin-wide routing reference ' + tableCite + '; read it',
      '   rather than restating it here. Take the FIRST branch that matches:',
    ],
  },
  'tddux-refactor': {
    from: [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. See',
      '   "Refactoring vs the red step (tddux-red) and the green step (tddux-tpp)" above; do not restate it.',
      '   Take the FIRST branch that matches:',
    ],
    to: [
      '1. Classify the request by what the developer is asking for, never by the state of the suite. The',
      '   full case-to-owner table, the two-hop rule and the edge cases live in the plugin-wide routing',
      '   reference ' + tableCite + '; read it rather than restating it here.',
      '   Take the FIRST branch that matches:',
    ],
  },
};

// Both variants change the same four paths and differ in how, which makes placement the only variable between them.
export const expectedDeltas: readonly string[] = [`added   ${artifactRel}`, ...skillNames.map((name) => `edited  ${skillRels[name]}`)];

// Every variant starts by copying the shared table in and stripping its staging note; one definition, so the two
// copies of the table cannot drift into two treatments.
const sharedTableTransforms = (): Transform[] => [
  { op: 'addFile', file: artifactRel, src: artifactSrc, marker: artifactH1 },
  { op: 'deleteSection', file: artifactRel, heading: stagingHeading },
];

export const variants: readonly Variant[] = [
  {
    id: 'variant-b',
    outName: 'tddux-variant-b',
    lever: 'shared routing table PLUS a short inline classify-first rationale in each SKILL.md',
    transforms: [
      ...sharedTableTransforms(),
      ...skillNames.map(
        (name): Transform => ({ op: 'replaceSection', file: skillRels[name], heading: narrativeHeading[name], body: bRationaleLines, marker: tableCite }),
      ),
    ],
    expectedDeltas,
  },
  {
    id: 'variant-c',
    outName: 'tddux-variant-c',
    lever: 'shared routing table REPLACING the three per-skill narrative sections; branch lists stay inline',
    transforms: [
      ...sharedTableTransforms(),
      ...skillNames.map((name): Transform => ({ op: 'deleteSection', file: skillRels[name], heading: narrativeHeading[name] })),
      ...skillNames.map(
        (name): Transform => ({ op: 'replaceRun', file: skillRels[name], from: cPointer[name].from, to: cPointer[name].to, marker: tableCite }),
      ),
    ],
    expectedDeltas,
  },
];

// An assert failure. Thrown, so an importer is never ended by a builder function; the entry prints it and exits 1.
export class BuildFailure extends Error {}

function fail(message: string): never {
  throw new BuildFailure(message);
}

function hashFile(file: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

// relative path -> content hash, for every file at any depth.
export function hashTree(root: string): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (dir: string): void => {
    fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
      const full = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        out.set(path.relative(root, full), hashFile(full));
      }
    });
  };

  walk(root);

  return out;
}

// sha256 of the leading YAML frontmatter block, delimiters included: a body edit is invisible to it and a
// description edit is not.
export function frontmatterHash(file: string): string {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);

  if (lines[0] !== '---') {
    fail(`${file}: no leading '---' frontmatter delimiter, so the description block cannot be extracted`);
  }

  const closeAt = lines.indexOf('---', 1);

  if (closeAt === -1) {
    fail(`${file}: frontmatter is never closed by a second '---', so the description block cannot be extracted`);
  }

  return crypto.createHash('sha256').update(lines.slice(0, closeAt + 1).join('\n')).digest('hex');
}

// The destination the build deletes recursively first, so it is hardcoded with no environment override. The run-e2e
// driver's variant folders are fixed to the same paths, and selfcheck-routing.ts walks these.
export function variantDest(outName: string): string {
  return path.resolve(path.join(repoRoot, 'out', outName));
}

function exactLineIndexes(lines: readonly string[], wanted: string): number[] {
  return lines.flatMap((line, i) => (line === wanted ? [i] : []));
}

// Start index of every occurrence of the contiguous run of exact lines. Past the end, lines[i + k] is undefined and
// never equals a wanted string, so a run that would overrun the end does not match.
function runIndexes(lines: readonly string[], run: readonly string[]): number[] {
  return lines.flatMap((_, i) => (run.every((wanted, k) => lines[i + k] === wanted) ? [i] : []));
}

// [start, end) of the one level-2 section with this heading: the heading line through the line before the next `## `
// heading, or the end. Anything but exactly one match fails.
function sectionRange(lines: readonly string[], heading: string, failure: (count: number) => string): { readonly start: number; readonly end: number } {
  const at = exactLineIndexes(lines, `## ${heading}`);
  const start = at.length === 1 ? at[0] : undefined;

  if (start === undefined) {
    return fail(failure(at.length));
  }

  const next = lines.findIndex((line, i) => i > start && line.startsWith('## '));

  return { start, end: next === -1 ? lines.length : next };
}

function occurrences(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

function readLines(file: string): string[] {
  return fs.readFileSync(file, 'utf8').split(/\r?\n/);
}

function writeLines(file: string, lines: readonly string[]): void {
  fs.writeFileSync(file, lines.join('\n'));
}

function addFile(where: string, transform: AddFile, target: string): void {
  if (!fs.existsSync(transform.src)) {
    fail(`${where}: source artifact missing: ${transform.src}`);
  }

  // An existing destination means the shipped tree has this path, so the delta would be `edited`, not the declared
  // `added`.
  if (fs.existsSync(target)) {
    fail(`${where}: destination already exists in the copied tree, so this is not an added file`);
  }

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(transform.src, target);

  const count = occurrences(fs.readFileSync(target, 'utf8'), transform.marker);

  if (count !== 1) {
    fail(`${where}: marker ${JSON.stringify(transform.marker)} occurs ${count} time(s) in the copy, expected exactly 1`);
  }
}

function replaceSection(where: string, transform: ReplaceSection, target: string, lines: readonly string[]): void {
  const range = sectionRange(
    lines,
    transform.heading,
    (count) =>
      `${where}: heading ${JSON.stringify(transform.heading)} matched ${count} time(s), expected exactly 1. ` +
      'A zero-match replace would leave the section unchanged and yield a tree whose lever is absent.',
  );

  writeLines(target, [...lines.slice(0, range.start + 1), '', ...transform.body, '', ...lines.slice(range.end)]);

  const after = fs.readFileSync(target, 'utf8');
  const headingCount = exactLineIndexes(after.split(/\r?\n/), `## ${transform.heading}`).length;

  if (headingCount !== 1) {
    fail(`${where}: the heading survived ${headingCount} time(s) after the replace, expected exactly 1`);
  }

  const markerCount = occurrences(after, transform.marker);

  if (markerCount !== 1) {
    fail(`${where}: marker ${JSON.stringify(transform.marker)} occurs ${markerCount} time(s) after the replace, expected exactly 1`);
  }
}

function deleteSection(where: string, transform: DeleteSection, target: string, lines: readonly string[]): void {
  const range = sectionRange(
    lines,
    transform.heading,
    (count) =>
      `${where}: heading ${JSON.stringify(transform.heading)} matched ${count} time(s), expected exactly 1. ` +
      'A zero-match delete would leave the section in place and yield a tree whose lever is absent.',
  );

  writeLines(target, [...lines.slice(0, range.start), ...lines.slice(range.end)]);
}

function replaceRun(where: string, transform: ReplaceRun, target: string, lines: readonly string[]): void {
  const at = runIndexes(lines, transform.from);
  const start = at.length === 1 ? at[0] : undefined;

  if (start === undefined) {
    fail(
      `${where}: the ${transform.from.length}-line run matched ${at.length} time(s), expected exactly 1. ` +
        `First line: ${JSON.stringify(transform.from[0])}. A zero-match replace would leave the pointer ` +
        'naming a section this variant deletes.',
    );
  }

  writeLines(target, [...lines.slice(0, start), ...transform.to, ...lines.slice(start + transform.from.length)]);

  const afterLines = readLines(target);

  if (runIndexes(afterLines, transform.from).length !== 0) {
    fail(`${where}: the original run survived the replace`);
  }

  const markerCount = occurrences(afterLines.join('\n'), transform.marker);

  if (markerCount !== 1) {
    fail(`${where}: marker ${JSON.stringify(transform.marker)} occurs ${markerCount} time(s) after the replace, expected exactly 1`);
  }
}

function applyTransform(variant: Variant, transform: Transform, dest: string): void {
  const where = `${variant.id}: ${transform.op} in ${transform.file}`;
  const target = path.join(dest, transform.file);

  if (transform.op === 'addFile') {
    addFile(where, transform, target);

    return;
  }

  if (!fs.existsSync(target)) {
    fail(`${where}: target file missing from the copied tree: ${target}`);
  }

  const lines = readLines(target);

  switch (transform.op) {
    case 'replaceSection': {
      replaceSection(where, transform, target, lines);
      break;
    }

    case 'deleteSection': {
      deleteSection(where, transform, target, lines);
      break;
    }

    case 'replaceRun': {
      replaceRun(where, transform, target, lines);
      break;
    }
  }
}

// Builds one variant tree from `source` into root/out/<outName>; main passes the shipped tree and the repo root.
export function buildVariant(variant: Variant, source: string, before: ReadonlyMap<string, string>, root: string): void {
  // Asserted before anything is deleted.
  const dest = path.resolve(path.join(root, 'out', variant.outName));

  if (dest !== root && !dest.startsWith(root + path.sep)) {
    fail(`destination ${dest} is outside the repo root ${root}; refusing to delete anything`);
  }

  // A resolved path ends in outName only when outName is one plain folder name, which puts dest in root/out.
  if (path.basename(dest) !== variant.outName) {
    fail(`destination ${dest} does not end in out/${variant.outName}; refusing to delete anything`);
  }

  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(source, dest, { recursive: true });
  variant.transforms.forEach((transform) => applyTransform(variant, transform, dest));

  const manifestPath = path.join(dest, manifestRel);

  if (!fs.existsSync(manifestPath)) {
    fail(`${variant.id}: generated tree has no ${manifestRel}; --plugin-dir would not load it`);
  }

  // Object() boxes null and every other JSON primitive, and none of them has a `name`, so those read as undefined.
  const name: unknown = Reflect.get(Object(JSON.parse(fs.readFileSync(manifestPath, 'utf8'))), 'name');

  if (name !== 'tddux') {
    fail(
      `${variant.id}: generated manifest name is ${JSON.stringify(name)}, expected "tddux". Any other name ` +
        'breaks the plugin-root variable and the skill namespace, turning this arm into a second baseline.',
    );
  }

  const after = hashTree(dest);
  const deltas = [
    ...[...after].flatMap(([rel, hash]) => {
      if (!before.has(rel)) {
        return [`added   ${rel}`];
      }

      return before.get(rel) === hash ? [] : [`edited  ${rel}`];
    }),
    ...[...before.keys()].filter((rel) => !after.has(rel)).map((rel) => `removed ${rel}`),
  ];
  const expected = [...variant.expectedDeltas].sort();
  const sorted = [...deltas].sort();

  if (sorted.join('|') !== expected.join('|')) {
    fail(`${variant.id}: expected exactly ${expected.length} delta(s) (${expected.join(', ')}), got ${deltas.length}:\n  ` + deltas.join('\n  '));
  }

  console.log(`[OK] ${variant.id} tree built at ${path.relative(root, dest)} -- lever: ${variant.lever} (plugin name: ${name})`);
  sorted.forEach((delta) => console.log(`[OK] ${variant.id} delta: ${delta}`));
}

// An arm id and the root of its plugin tree.
export type Tree = readonly [string, string];

// The shipped tree is the baseline arm and the transform input: a mutated source would corrupt every comparison.
export function untouchedLine(source: string, before: ReadonlyMap<string, string>, root: string): string {
  const afterSource = hashTree(source);
  const moved = [...before.keys()].filter((rel) => afterSource.get(rel) !== before.get(rel));
  const appeared = [...afterSource.keys()].filter((rel) => !before.has(rel));

  if (moved.length > 0 || appeared.length > 0) {
    fail(
      `the shipped tree was MUTATED by the build: ${moved.length} changed/removed, ${appeared.length} added:\n  ` +
        [...moved, ...appeared].join('\n  '),
    );
  }

  return `[OK] source tree ${path.relative(root, source)} UNTOUCHED: ${before.size} files hashed before and after, all identical`;
}

// Per SKILL.md, so a variant that changed one file cannot hide behind another file's difference.
export function distinctLine(trees: readonly Tree[]): string {
  skillNames.forEach((name) => {
    const bodies = trees.map(([id, treeRoot]) => [id, fs.readFileSync(path.join(treeRoot, skillRels[name]), 'utf8')] as const);

    bodies.forEach(([idA, textA], i) => {
      bodies.slice(i + 1).forEach(([idB, textB]) => {
        if (textA === textB) {
          fail(`${idA} vs ${idB}: ${skillRels[name]} is IDENTICAL, so those arms are not distinct`);
        }
      });
    });
  });

  return `[OK] pairwise DISTINCT: all 3 pairs differ for each of the ${skillNames.length} SKILL.md files (9 comparisons)`;
}

// B and C differ in placement only; a drifted table copy would make them two treatments.
export function sharedTableLine(rootB: string, rootC: string): string {
  const tableB = hashFile(path.join(rootB, artifactRel));
  const tableC = hashFile(path.join(rootC, artifactRel));

  if (tableB !== tableC) {
    fail(`the shared table differs between variant-b (${tableB.slice(0, 12)}) and variant-c (${tableC.slice(0, 12)}); placement would not be the only variable`);
  }

  return `[OK] shared table BYTE-IDENTICAL in variant-b and variant-c (${tableB.slice(0, 12)})`;
}

export function stagingLine(trees: readonly Tree[]): string {
  trees.forEach(([id, treeRoot]) => {
    const artifact = path.join(treeRoot, artifactRel);

    if (fs.existsSync(artifact) && occurrences(fs.readFileSync(artifact, 'utf8'), stagingHeading) !== 0) {
      fail(`${id}: the copied table still carries the staging note, which would tell a model under test it is inside an experiment`);
    }
  });

  return '[OK] no generated tree carries the staging note';
}

// The description drives auto-triggering and every arm uses a natural prompt, so a one-byte drift would make the
// A/B measure triggering instead of placement. selfcheck-routing.ts re-asserts this at measurement time.
export function frontmatterLines(trees: readonly Tree[]): string[] {
  return skillNames.map((name) => {
    const hashes = trees.map(([id, treeRoot]) => [id, frontmatterHash(path.join(treeRoot, skillRels[name]))] as const);
    const distinct = [...new Set(hashes.map(([, hash]) => hash))];
    const hash = distinct.length === 1 ? distinct[0] : undefined;

    if (hash === undefined) {
      return fail(
        `${name}: frontmatter differs across the three trees, so the A/B would measure triggering rather than placement:\n  ` +
          hashes.map(([id, treeHash]) => `${id} ${treeHash}`).join('\n  '),
      );
    }

    return `[OK] ${name} frontmatter IDENTICAL across all 3 trees -- ${hash.slice(0, 16)}`;
  });
}

export function main(): void {
  const root = path.resolve(repoRoot);

  if (!fs.existsSync(sourceDir)) {
    fail(`source plugin tree missing: ${sourceDir}`);
  }

  if (!fs.existsSync(artifactSrc)) {
    fail(`shared routing table missing: ${artifactSrc}`);
  }

  const before = hashTree(sourceDir);

  variants.forEach((variant) => buildVariant(variant, sourceDir, before, root));

  const trees: readonly Tree[] = [
    // Stryker disable next-line StringLiteral: main prints this id only when the shipped tree equals a generated SKILL.md or differs in frontmatter, and every variant edits each SKILL.md body (its declared deltas) and no frontmatter line
    ['variant-a', sourceDir],
    ...variants.map((variant): Tree => [variant.id, variantDest(variant.outName)]),
  ];

  console.log(untouchedLine(sourceDir, before, root));
  console.log(distinctLine(trees));
  console.log(sharedTableLine(variantDest('tddux-variant-b'), variantDest('tddux-variant-c')));
  console.log(stagingLine(trees));
  frontmatterLines(trees).forEach((line) => console.log(line));
  console.log('');
  console.log(
    `SUMMARY: variants GREEN -- ${variants.length} tree(s) built, each with ${expectedDeltas.length} declared delta(s) matched exactly; ` +
      'source untouched; 3 arms pairwise distinct per SKILL.md; frontmatter byte-identical across all 3 trees',
  );
}

if (isMain(import.meta.main, import.meta.filename)) {
  try {
    main();
  } catch (error) {
    if (error instanceof BuildFailure) {
      console.error(`[FAIL] ${error.message}`);
      process.exitCode = 1;
    } else {
      console.error(`[ERROR] ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 2;
    }
  }
}
