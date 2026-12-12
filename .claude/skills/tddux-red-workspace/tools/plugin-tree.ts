// What the two plugin-tree builders (variants/build-variants.ts and treatment/build-treatment.ts) share: the paths,
// the guarded fresh copy, the tree hash, the manifest check, the delta check, the untouched-source line and the
// entry's exit codes. Each builder keeps only its own transforms. Repository-only; nothing here ships with the plugin.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { errorMessage, isRecord, readJson } from './lib/guards.ts';

// tools -> tddux-red-workspace -> skills -> .claude -> repo root
export const repoRoot = path.resolve(import.meta.dirname, '../../../..');
export const sourceDir = path.join(repoRoot, 'plugins', 'tddux');
export const manifestRel = path.join('.claude-plugin', 'plugin.json');

// An assert failure. Thrown, so an importer is never ended by a builder function; the entry prints it and exits 1.
export class BuildFailure extends Error {}

export function fail(message: string): never {
  throw new BuildFailure(message);
}

export function hashFile(file: string): string {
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

// Replaces root/out/<outName> with a copy of `source` and returns that path. The path has no environment override,
// and it is checked before anything is deleted, because the first thing done to it is a recursive delete. The
// runners' tree folders are fixed to the same paths.
export function freshCopy(source: string, root: string, outName: string): string {
  const dest = path.resolve(path.join(root, 'out', outName));

  if (dest !== root && !dest.startsWith(root + path.sep)) {
    fail(`destination ${dest} is outside the repo root ${root}; refusing to delete anything`);
  }

  // A resolved path ends in outName only when outName is one plain folder name, which puts dest in root/out.
  if (path.basename(dest) !== outName) {
    fail(`destination ${dest} does not end in out/${outName}; refusing to delete anything`);
  }

  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(source, dest, { recursive: true });

  return dest;
}

// The generated tree's plugin name, which must be "tddux"; `breaks` says what any other name breaks in this arm.
export function pluginName(id: string, dest: string, breaks: string): string {
  const manifestPath = path.join(dest, manifestRel);

  if (!fs.existsSync(manifestPath)) {
    fail(`${id}: generated tree has no ${manifestRel}; --plugin-dir would not load it`);
  }

  const read = readJson(manifestPath);

  // An unreadable or garbled manifest is an IO error (exit 2), not a failed assert.
  if (!read.ok) {
    throw new Error(`${id}: generated ${manifestRel} ${read.step === 'read' ? 'cannot be read' : 'is not valid JSON'}: ${read.reason}`);
  }

  const name = isRecord(read.value) ? read.value['name'] : undefined;

  if (name !== 'tddux') {
    fail(`${id}: generated manifest name is ${JSON.stringify(name)}, expected "tddux". Any other name breaks ${breaks}, turning this arm into a second baseline.`);
  }

  return name;
}

// The hashes of `dest` and its sorted delta lines against the source hashes `before`, which must equal the declared
// deltas in any order.
export function declaredDeltas(
  id: string,
  dest: string,
  before: ReadonlyMap<string, string>,
  expectedDeltas: readonly string[],
): { readonly after: ReadonlyMap<string, string>; readonly deltas: readonly string[] } {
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
  const expected = [...expectedDeltas].sort();
  const sorted = [...deltas].sort();

  if (sorted.join('|') !== expected.join('|')) {
    fail(`${id}: expected exactly ${expected.length} delta(s) (${expected.join(', ')}), got ${deltas.length}:\n  ` + deltas.join('\n  '));
  }

  return { after, deltas: sorted };
}

// The shipped tree is the baseline arm and the transform input: a mutated source would corrupt every comparison.
export function untouchedLine(source: string, before: ReadonlyMap<string, string>, root: string): string {
  const afterSource = hashTree(source);
  const moved = [...before.keys()].filter((rel) => afterSource.get(rel) !== before.get(rel));
  const appeared = [...afterSource.keys()].filter((rel) => !before.has(rel));

  if (moved.length > 0 || appeared.length > 0) {
    fail(`the shipped tree was MUTATED by the build: ${moved.length} changed/removed, ${appeared.length} added:\n  ` + [...moved, ...appeared].join('\n  '));
  }

  return `[OK] source tree ${path.relative(root, source)} UNTOUCHED: ${before.size} files hashed before and after, all identical`;
}

// A builder entry's exit codes: 1 on an assert failure, 2 on any other error, such as an unreadable or garbled file.
export function runBuilder(main: () => void): void {
  try {
    main();
  } catch (error) {
    if (error instanceof BuildFailure) {
      console.error(`[FAIL] ${error.message}`);
      process.exitCode = 1;
    } else {
      console.error(`[ERROR] ${errorMessage(error)}`);
      process.exitCode = 2;
    }
  }
}
