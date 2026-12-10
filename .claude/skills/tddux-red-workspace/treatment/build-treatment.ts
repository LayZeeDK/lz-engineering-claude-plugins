// Regenerates the two non-baseline plugin trees of the test-double A/B from tracked inputs, one per lever.
// Repository-only; nothing here ships with the plugin.
//
//   out/tddux-treatment -- the PASSIVE lever: shipped tddux with the test-double taxonomy composed inline into
//                          tddux-red's SKILL.md body. Drives --arm invoke_treatment.
//   out/tddux-forcing   -- the ACTIVE lever: shipped tddux plus an always-active enumerate-then-decide step in
//                          tddux-red's SKILL.md, and no reference artifact. Drives --arm invoke_forcing.
//
// Both are measured against the same baseline, --arm invoke_skill (plugins/tddux, untouched). Passive skill content
// was 0-for-5 on this repo's output axis; the one probe that moved it was an active step (tddux-refactor's
// always-active loop audit, 0/3 to 5/5). Separate arms against one baseline make a null on either interpretable, so
// the lever separation is enforced: the forcing tree adds no file, carries no artifact copy, and its inserted block
// is scanned for taxonomy content.
//
// A build script instead of committed copies: plugins/tddux is about 195 files and each tree differs in one. The
// trees are built on demand into the gitignored `out/`. The shipped tree is never mutated. Everything fails closed: a
// silently skipped insertion would give a tree whose lever is absent.
//
//   node .claude/skills/tddux-red-workspace/treatment/build-treatment.ts
//
// Exit: 0 on success, 1 on an assert failure, 2 on an IO error.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { isMain } from '../../../../tools/evals/is-main.ts';

const here = import.meta.dirname;
// treatment -> tddux-red-workspace -> skills -> .claude -> repo root
export const repoRoot = path.resolve(here, '../../../..');
export const sourceDir = path.join(repoRoot, 'plugins', 'tddux');

const artifactName = 'test-double-taxonomy.md';
const artifactSrc = path.join(here, artifactName);
export const skillRel = path.join('skills', 'tddux-red', 'SKILL.md');
export const manifestRel = path.join('.claude-plugin', 'plugin.json');

// The passive lever is inlined rather than cited: when the artifact shipped in references/ and was cited from the
// reference list, zero of six runs opened it, so the dose was zero and the arm measured retrieval. It goes right
// before the reference-material heading, after the numbered procedure and the worked RED example. Known confound,
// declared rather than fixed: the arms are not matched on SKILL.md length (measured 167, 174 and 282 lines).
const taxonomyAnchor = '## Reference material';
// Not the artifact's own H1 reworded: a heading containing the H1 would defeat the header-strip assertion.
const taxonomyHeading = '## Which side of the line a term names';
// Once in the artifact and never in the shipped SKILL.md, so the marker count stays meaningful.
const taxonomyMarker = 'HARD RULE ON EMPTINESS';

// The active lever goes at the end of coach step 1, right before step 2: step 1 runs on every coach request,
// and appending avoids renumbering steps the procedure cross-references. It supplies no taxonomy and says
// nothing about what to do after the verdict -- actionability is a scored rubric dimension -- and it does not use
// the contested word itself.
const forcingAnchor = '2. Hold the Three Laws spine. Law 1 gates entry: write no production code until a failing test asks';
const forcingMarker = 'audit the stand-in vocabulary in the request';
const forcingLines = [
  '   Also before you answer, ' + forcingMarker + ' (run this on every request,',
  '   including one that hands off to a sibling skill in the paragraph above and never reaches the',
  '   later steps). List every word the developer used for something that stands in for something',
  '   else -- their words, not yours, and list it even when only one such word appears. For each,',
  '   DECIDE from the request alone whether its wording settles which side of the line that word',
  '   names -- answer settled or unsettled, with a one-line reason quoting the wording you decided',
  '   from. State those verdicts before the rest of your answer.',
];

// The lever-separation tripwire: the content the passive arm exists to supply. Scanned against the inserted lines
// only; the shipped SKILL.md carries "production-side" and "collaborator-side" in step 6 for every arm.
export const taxonomyTokens = [
  'Dummy Object', 'Test Stub', 'Test Spy', 'Mock Object', 'Fake Object', 'Responder', 'Saboteur',
  'Temporary Test Stub', 'Test Double', 'Meszaros', 'Fowler', 'Bernhardt', 'Kerievsky', 'Metz',
  'production-side', 'collaborator-side', 'census',
] as const;

export interface TreatmentVariant {
  readonly id: string;
  readonly outName: string;
  readonly lever: string;
  // Lever identity, which the two lever-separation guards key on.
  readonly activeLever: boolean;
  readonly anchor: string;
  readonly lines: readonly string[];
  readonly marker: string;
  readonly expectedDeltas: readonly string[];
}

// An assert failure. Thrown, so an importer is never ended by a builder function; the entry prints it and exits 1.
export class BuildFailure extends Error {}

function fail(message: string): never {
  throw new BuildFailure(message);
}

// The artifact body with its dev-time header (an H1 and two workspace notes that would tell a model under test it is
// in an experiment) sliced off at the first `## ` heading, not at a line count that a rewording would break.
export function taxonomyBodyLines(artifactFile: string): string[] {
  if (!fs.existsSync(artifactFile)) {
    fail(`treatment: taxonomy artifact missing: ${artifactFile}`);
  }

  const lines = fs.readFileSync(artifactFile, 'utf8').split(/\r?\n/);
  const h1 = lines[0];
  const firstHeadingAt = lines.findIndex((l) => l.startsWith('## '));

  if (firstHeadingAt < 0) {
    fail(`treatment: ${artifactName} carries no '## ' heading, so the dev-time header cannot be sliced off deterministically`);
  }

  const body = lines.slice(firstHeadingAt);

  if (body.some((l) => l === h1)) {
    fail(`treatment: the artifact's H1 ${JSON.stringify(h1)} survived the header strip; a dev-time notice must never reach a SKILL.md`);
  }

  if (!body.some((l) => l.includes(taxonomyMarker))) {
    fail(`treatment: the sliced block does not carry the marker ${JSON.stringify(taxonomyMarker)}, so the marker-count assertion would be vacuous`);
  }

  // A trailing blank separates the inlined section from the reference-material heading it precedes.
  return [taxonomyHeading, '', ...body, ''];
}

export function treatmentVariants(artifactFile: string): readonly TreatmentVariant[] {
  return [
    {
      id: 'treatment',
      outName: 'tddux-treatment',
      lever: 'PASSIVE (taxonomy content, inlined into the SKILL.md body)',
      activeLever: false,
      anchor: taxonomyAnchor,
      lines: taxonomyBodyLines(artifactFile),
      marker: taxonomyMarker,
      expectedDeltas: [`edited  ${skillRel}`],
    },
    {
      id: 'forcing',
      outName: 'tddux-forcing',
      lever: 'ACTIVE (always-active enumerate-then-decide step)',
      activeLever: true,
      anchor: forcingAnchor,
      lines: forcingLines,
      marker: forcingMarker,
      expectedDeltas: [`edited  ${skillRel}`],
    },
  ];
}

// The taxonomy tokens a block carries, case-insensitively.
export function smuggledTokens(lines: readonly string[]): string[] {
  const block = lines.join('\n').toLowerCase();

  return taxonomyTokens.filter((token) => block.includes(token.toLowerCase()));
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

// Builds one lever tree from `source` into root/out/<outName>; main passes the shipped tree and the repo root.
export function buildVariant(variant: TreatmentVariant, source: string, before: ReadonlyMap<string, string>, root: string): void {
  // Hardcoded with no environment override, and checked before anything is deleted: the first thing done to this
  // path is a recursive delete. The runner's tree folders are fixed to the same paths.
  const dest = path.resolve(path.join(root, 'out', variant.outName));

  if (dest !== root && !dest.startsWith(root + path.sep)) {
    fail(`destination ${dest} is outside the repo root ${root}; refusing to delete anything`);
  }

  // A resolved path ends in outName only when outName is one plain folder name, which puts dest in root/out.
  if (path.basename(dest) !== variant.outName) {
    fail(`destination ${dest} does not end in out/${variant.outName}; refusing to delete anything`);
  }

  // Only the passive lever may carry taxonomy content; otherwise the active arm is the treatment arm in disguise.
  if (variant.activeLever) {
    const smuggled = smuggledTokens(variant.lines);

    if (smuggled.length > 0) {
      fail(
        `${variant.id}: the inserted block carries taxonomy content ${JSON.stringify(smuggled)}. The ACTIVE lever must ` +
          'tell the model to look, not hand it the table -- otherwise this arm is the treatment arm in disguise and the ' +
          'experiment cannot tell the two levers apart.',
      );
    }
  }

  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(source, dest, { recursive: true });

  const skillPath = path.join(dest, skillRel);

  if (!fs.existsSync(skillPath)) {
    fail(`${variant.id}: copied skill missing: ${skillPath}`);
  }

  const skillLines = fs.readFileSync(skillPath, 'utf8').split(/\r?\n/);
  const anchorAt = skillLines.flatMap((line, i) => (line.includes(variant.anchor) ? [i] : []));
  const insertAt = anchorAt.length === 1 ? anchorAt[0] : undefined;

  if (insertAt === undefined) {
    fail(
      `${variant.id}: anchor count is ${anchorAt.length}, expected exactly 1, in ${skillRel}. A zero-match insertion ` +
        'would yield a tree whose lever is absent.',
    );
  }

  fs.writeFileSync(skillPath, [...skillLines.slice(0, insertAt), ...variant.lines, ...skillLines.slice(insertAt)].join('\n'));

  const manifestPath = path.join(dest, manifestRel);

  if (!fs.existsSync(manifestPath)) {
    fail(`${variant.id}: generated tree has no ${manifestRel}; --plugin-dir would not load it`);
  }

  // Object() boxes null and every other JSON primitive, and none of them has a `name`, so those read as undefined.
  const name: unknown = Reflect.get(Object(JSON.parse(fs.readFileSync(manifestPath, 'utf8'))), 'name');

  if (name !== 'tddux') {
    fail(
      `${variant.id}: generated manifest name is ${JSON.stringify(name)}, expected "tddux". Any other name ` +
        'breaks the forced slash command and the plugin-root variable, turning this arm into a second baseline.',
    );
  }

  const markerCount = fs.readFileSync(skillPath, 'utf8').split(variant.marker).length - 1;

  if (markerCount !== 1) {
    fail(`${variant.id}: the inserted marker occurs ${markerCount} time(s) in the generated ${skillRel}, expected exactly 1`);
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

  if ([...deltas].sort().join('|') !== expected.join('|')) {
    fail(`${variant.id}: expected exactly ${expected.length} delta(s) (${expected.join(', ')}), got ${deltas.length}:\n  ` + deltas.join('\n  '));
  }

  // The active arm carries no copy of the artifact under any name; stated directly rather than read off the deltas.
  if (variant.activeLever) {
    const copies = [...after.keys()].filter((rel) => rel.toLowerCase().includes('test-double-taxonomy'));

    if (copies.length > 0) {
      fail(`${variant.id}: the ACTIVE arm's tree carries a taxonomy copy ${JSON.stringify(copies)}; the two levers must stay separate`);
    }
  }

  console.log(`[OK] ${variant.id} tree built at ${path.relative(root, dest)} -- lever: ${variant.lever} (plugin name: ${name})`);
  deltas.forEach((delta) => console.log(`[OK] ${variant.id} delta: ${delta}`));
}

// The two generated SKILL.md files must differ from each other and from the baseline, or two arms are one tree.
export function distinctArmsLine(treatmentSkill: string, forcingSkill: string, baselineSkill: string): string {
  const pairs = [
    [treatmentSkill, forcingSkill, 'treatment vs forcing'],
    [treatmentSkill, baselineSkill, 'treatment vs baseline'],
    [forcingSkill, baselineSkill, 'forcing vs baseline'],
  ] as const;

  pairs.forEach(([a, b, label]) => {
    if (a === b) {
      fail(`${label}: the two ${skillRel} files are IDENTICAL, so those arms are not distinct`);
    }
  });

  return `[OK] all three arms carry a DISTINCT ${skillRel} (baseline, treatment, forcing pairwise different)`;
}

export function main(): void {
  const root = path.resolve(repoRoot);

  if (!fs.existsSync(sourceDir)) {
    fail(`source plugin tree missing: ${sourceDir}`);
  }

  const before = hashTree(sourceDir);

  treatmentVariants(artifactSrc).forEach((variant) => buildVariant(variant, sourceDir, before, root));

  console.log(
    distinctArmsLine(
      fs.readFileSync(path.join(root, 'out', 'tddux-treatment', skillRel), 'utf8'),
      fs.readFileSync(path.join(root, 'out', 'tddux-forcing', skillRel), 'utf8'),
      fs.readFileSync(path.join(sourceDir, skillRel), 'utf8'),
    ),
  );
  console.log(`[OK] source tree ${path.relative(root, sourceDir)} untouched: ${before.size} files read, 0 written`);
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
