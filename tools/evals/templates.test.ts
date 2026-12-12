import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test, type TestContext } from 'node:test';

import { muirTestEach, muirTestFor } from '@muirjs/madrox-node-test';
import { z } from 'zod';

import { evalRepo } from './cases.ts';
import { errorMessage, parseValue, readJson } from './guards.ts';
import { git } from './stage.ts';
import {
  assertBelowRuns,
  buildTemplate,
  cleanEnv,
  copyTemplate,
  npmCliPath,
  packageJsonSchema,
  readTemplates,
  recipeSchema,
  templateDir,
  templateMarkerSchema,
  withLocalBin,
  type Recipe,
  type Toolchain,
} from './templates.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-templates-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

const lockText = '{"lockfileVersion":3,"packages":{}}\n';
const lockSha = createHash('sha256').update(lockText).digest('hex');
const snapshotText = 'exports[`approvals 1`] = `ok`;\n';

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

function commitAll(repo: string): string {
  git(repo, ['add', '-A']);
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', 'x']);

  return git(repo, ['rev-parse', 'HEAD']);
}

interface Fixture {
  readonly repo: string;
  readonly clones: string;
  readonly slimRoot: string;
  readonly commit: string;
  readonly blob: string;
}

// A kata clone at <clones>/demo/kata with its lockfile ignored in the clone (as the real kata does), and a repository
// whose evals/tddux-apply/templates.json names it.
function fixture(
  name: string,
  recipes: (commit: string, blob: string) => Record<string, unknown>,
  extraFiles: (clone: string) => void = () => {},
): Fixture {
  const base = `${root}/${name}`;
  const clone = `${base}/clones/demo/kata`;
  mkdirSync(clone, { recursive: true });
  git(clone, ['init', '-q']);
  put(`${clone}/ts/package.json`, '{"name":"kata","private":true}\n');
  put(`${clone}/ts/.gitignore`, 'node_modules\npackage-lock.json\n');
  put(`${clone}/ts/test/approvals.spec.ts`, 'test("approvals", () => {});\n');
  // An executable file, as srvx has: Windows checkouts carry no exec bit, so the template must take it from the clone.
  // Linux reads the mode from the disk on every git add, so the file is made executable there too.
  put(`${clone}/ts/bin/kata.mjs`, '#!/usr/bin/env node\n');
  chmodSync(`${clone}/ts/bin/kata.mjs`, 0o755);
  extraFiles(clone);
  git(clone, ['add', '-A']);
  git(clone, ['update-index', '--chmod=+x', 'ts/bin/kata.mjs']);
  const commit = commitAll(clone);
  put(`${clone}/ts/package-lock.json`, lockText);
  const snapshot = `${base}/snapshot.snap`;
  put(snapshot, snapshotText);
  const blob = git(base, ['hash-object', snapshot]);
  const repo = `${base}/repo`;
  mkdirSync(repo, { recursive: true });
  git(repo, ['init', '-q']);
  put(`${repo}/evals/tddux-apply/templates.json`, JSON.stringify(recipes(commit, blob), null, 2));
  commitAll(repo);

  return { repo, clones: `${base}/clones`, slimRoot: `${base}/slim`, commit, blob };
}

function recipe(commit: string, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    clone: 'demo/kata',
    commit,
    subdir: 'ts',
    lockfile: { path: 'ts/package-lock.json', sha256: lockSha },
    arm: null,
    overlay: null,
    red: null,
    ...extra,
  };
}

interface Calls {
  installs: number;
  vitest: string[][];
}

// Stands in for npm ci and vitest: install makes node_modules, and an update run writes the snapshot.
function fakeToolchain(calls: Calls): Toolchain {
  return {
    install: (dir) => {
      calls.installs += 1;
      put(`${dir}/node_modules/vitest/package.json`, '{}\n');
    },
    vitest: (dir, args) => {
      calls.vitest.push([...args]);

      if (args.includes('-u')) {
        put(`${dir}/test/__snapshots__/approvals.spec.ts.snap`, snapshotText);
      }

      return { status: 0, output: '' };
    },
    run: () => {
      throw new Error('this recipe has no build');
    },
  };
}

interface BuildCalls {
  readonly steps: { step: string; dir: string; lockfile: string | null }[];
}

// Stands in for npm ci and npm run: records each step with the lockfile the folder holds at that moment, and a build
// answers with the given status.
function fakeNpmBuild(calls: BuildCalls, buildStatus = 0): Toolchain {
  const lockfileIn = (dir: string): string | null => (existsSync(`${dir}/package-lock.json`) ? readFileSync(`${dir}/package-lock.json`, 'utf8') : null);

  return {
    install: (dir) => {
      calls.steps.push({ step: 'ci', dir, lockfile: lockfileIn(dir) });
    },
    vitest: () => ({ status: 0, output: '' }),
    run: (dir, script) => {
      calls.steps.push({ step: `run ${script}`, dir, lockfile: lockfileIn(dir) });

      return { status: buildStatus, output: buildStatus === 0 ? 'built' : 'obuild crashed at the end' };
    },
  };
}

const rootLockText = '{"name":"kata","lockfileVersion":3,"packages":{"":{"name":"kata"}}}\n';
const rootLockSha = createHash('sha256').update(rootLockText).digest('hex');

// A recipe at the clone root whose package-lock.json is committed to the repository below evals/tddux-apply.
function committedLock(commit: string, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return recipe(commit, { subdir: null, lockfile: { path: 'package-lock.json', sha256: rootLockSha, from: 'lockfiles/kata/package-lock.json' }, ...extra });
}

function commitLockfile(f: Fixture, text = rootLockText): void {
  put(`${f.repo}/evals/tddux-apply/lockfiles/kata/package-lock.json`, text);
  commitAll(f.repo);
}

test('readTemplates reads the recipes and refuses unknown keys, absolute or parent paths and short hashes', () => {
  const f = fixture('read', (commit) => ({ plain: recipe(commit) }));
  const plain = readTemplates(f.repo).get('plain');
  assert.equal(plain?.commit, f.commit);
  assert.deepEqual(plain?.lockfile, { path: 'ts/package-lock.json', sha256: lockSha });

  const refuse = (entry: Record<string, unknown>, pattern: RegExp): void => {
    put(`${f.repo}/evals/tddux-apply/templates.json`, JSON.stringify({ bad: entry }));
    assert.throws(() => readTemplates(f.repo), pattern);
  };

  refuse(recipe(f.commit, { extra: 1 }), /unknown keys extra/);
  refuse(recipe(f.commit, { clone: 'D:/projects/github/demo/kata' }), /clone must be a relative path/);
  refuse(recipe(f.commit, { subdir: '../ts' }), /subdir must be a relative path/);
  refuse(recipe(f.commit, { clone: 'kata' }), /clone must be <org>\/<repo>/);
  refuse(recipe(f.commit.slice(0, 12)), /commit must be 40 lowercase hex digits/);
  refuse(recipe(f.commit, { overlay: [] }), /overlay must be a relative path or a non-empty list of them/);
  refuse(recipe(f.commit, { overlay: ['overlays/a', '../x'] }), /overlay\.1 must be a relative path of plain names/);
});

test('readTemplates reads a one-entry overlay list as a list and an overlay string as a string', () => {
  const f = fixture('read-overlay', (commit) => ({ listed: recipe(commit, { overlay: ['overlays/a'] }), single: recipe(commit, { overlay: 'overlays/a' }) }));
  const templates = readTemplates(f.repo);

  assert.deepEqual([templates.get('listed')?.overlay, templates.get('single')?.overlay], [['overlays/a'], 'overlays/a']);
});

test('buildTemplate builds a committed copy of the kata with its toolchain, and reuses it on the next call', () => {
  const f = fixture('build', (commit) => ({ plain: recipe(commit) }));
  const calls: Calls = { installs: 0, vitest: [] };
  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain(calls));
  const plain = readTemplates(f.repo).get('plain');
  assert.ok(plain !== undefined);
  assert.equal(dir, templateDir(f.slimRoot, 'plain', plain, []));
  assert.match(dir, new RegExp(`/templates/plain-${f.commit.slice(0, 12)}-[0-9a-f]{8}$`));
  assert.equal(readFileSync(`${dir}/package-lock.json`, 'utf8'), lockText);
  assert.ok(existsSync(`${dir}/node_modules/vitest/package.json`));
  // The tree of the template commit equals the kata subfolder at the pinned commit.
  assert.equal(git(dir, ['rev-parse', 'HEAD^{tree}']), git(`${f.clones}/demo/kata`, ['rev-parse', `${f.commit}:ts`]));
  assert.equal(git(dir, ['status', '--porcelain']), '');
  assert.deepEqual(readdirSync(`${f.slimRoot}/templates`), [dir.split('/').at(-1)]);

  const mtime = statSync(dir).mtimeMs;
  assert.equal(buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain(calls)), dir);
  assert.deepEqual([calls.installs, statSync(dir).mtimeMs], [1, mtime]);
});

test('an armed template writes the snapshot with the update flag, proves it with a plain run and checks its blob', () => {
  const f = fixture('armed', (commit, blob) => ({
    armed: recipe(commit, { arm: { spec: 'test/approvals.spec.ts', snapshot: 'test/__snapshots__/approvals.spec.ts.snap', blob } }),
    wrong: recipe(commit, { arm: { spec: 'test/approvals.spec.ts', snapshot: 'test/__snapshots__/approvals.spec.ts.snap', blob: 'f'.repeat(40) } }),
  }));
  const calls: Calls = { installs: 0, vitest: [] };
  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'armed', fakeToolchain(calls));
  assert.deepEqual(calls.vitest, [
    ['run', 'test/approvals.spec.ts', '-u'],
    ['run', 'test/approvals.spec.ts'],
  ]);
  assert.equal(git(dir, ['rev-parse', 'HEAD:test/__snapshots__/approvals.spec.ts.snap']), f.blob);

  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'wrong', fakeToolchain(calls)), /is blob [0-9a-f]{40}, not f{40}/);
  assert.equal(readdirSync(`${f.slimRoot}/templates`).length, 1);
});

test('an armed template copies its overlay in before the update run writes the snapshot', () => {
  const f = fixture('armed-overlay', (commit, blob) => ({
    armed: recipe(commit, { arm: { spec: 'test/approvals.spec.ts', snapshot: 'test/__snapshots__/approvals.spec.ts.snap', blob }, overlay: 'overlays/master' }),
  }));
  put(`${f.repo}/evals/tddux-apply/overlays/master/test/master.txt`, 'golden master\n');
  commitAll(f.repo);
  const calls: Calls = { installs: 0, vitest: [] };
  const seen: (string | null)[] = [];
  const fake = fakeToolchain(calls);
  const toolchain: Toolchain = {
    ...fake,
    vitest: (dir, args) => {
      if (args.includes('-u')) {
        seen.push(existsSync(`${dir}/test/master.txt`) ? readFileSync(`${dir}/test/master.txt`, 'utf8') : null);
      }

      return fake.vitest(dir, args);
    },
  };

  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'armed', toolchain);
  assert.deepEqual(seen, ['golden master\n']);
  assert.equal(git(dir, ['show', 'HEAD:test/master.txt']), 'golden master');
});

test('a recipe overlay may be a list of folders, copied in order before the arm, a later folder winning a shared path', () => {
  const f = fixture('overlay-list', (commit, blob) => ({
    listed: recipe(commit, { arm: { spec: 'test/approvals.spec.ts', snapshot: 'test/__snapshots__/approvals.spec.ts.snap', blob }, overlay: ['overlays/a', 'overlays/b'] }),
  }));
  put(`${f.repo}/evals/tddux-apply/overlays/a/test/shared.txt`, 'from a\n');
  put(`${f.repo}/evals/tddux-apply/overlays/a/test/only-a.txt`, 'only a\n');
  put(`${f.repo}/evals/tddux-apply/overlays/b/test/shared.txt`, 'from b\n');
  commitAll(f.repo);
  const calls: Calls = { installs: 0, vitest: [] };
  const seen: string[][] = [];
  const fake = fakeToolchain(calls);
  const toolchain: Toolchain = {
    ...fake,
    vitest: (dir, args) => {
      if (args.includes('-u')) {
        seen.push(['shared.txt', 'only-a.txt'].map((file) => (existsSync(`${dir}/test/${file}`) ? readFileSync(`${dir}/test/${file}`, 'utf8') : '')));
      }

      return fake.vitest(dir, args);
    },
  };

  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'listed', toolchain);
  assert.deepEqual(seen, [['from b\n', 'only a\n']]);
  assert.deepEqual([git(dir, ['show', 'HEAD:test/shared.txt']), git(dir, ['show', 'HEAD:test/only-a.txt'])], ['from b', 'only a']);
  assert.equal(git(dir, ['status', '--porcelain']), '');
});

test('a changed committed overlay builds a new template folder and leaves the old one as it was', () => {
  const f = fixture('overlay-changed', (commit) => ({ overlaid: recipe(commit, { overlay: 'overlays/o' }) }));
  put(`${f.repo}/evals/tddux-apply/overlays/o/test/o.txt`, 'one\n');
  commitAll(f.repo);
  const calls: Calls = { installs: 0, vitest: [] };
  const first = buildTemplate(f.repo, f.slimRoot, f.clones, 'overlaid', fakeToolchain(calls));
  assert.equal(git(first, ['show', 'HEAD:test/o.txt']), 'one');

  put(`${f.repo}/evals/tddux-apply/overlays/o/test/o.txt`, 'two\n');
  commitAll(f.repo);
  const second = buildTemplate(f.repo, f.slimRoot, f.clones, 'overlaid', fakeToolchain(calls));
  assert.notEqual(second, first);
  assert.match(second, new RegExp(`/templates/overlaid-${f.commit.slice(0, 12)}-[0-9a-f]{8}$`));
  assert.deepEqual([git(first, ['show', 'HEAD:test/o.txt']), git(second, ['show', 'HEAD:test/o.txt'])], ['one', 'two']);
  assert.equal(buildTemplate(f.repo, f.slimRoot, f.clones, 'overlaid', fakeToolchain(calls)), second);
  assert.equal(calls.installs, 2);
});

test('a build that finds the same recipe renamed into place first keeps that copy and drops its own', () => {
  const f = fixture('race-same', (commit) => ({ plain: recipe(commit) }));
  const calls: Calls = { installs: 0, vitest: [] };
  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain(calls));
  const built = `${f.slimRoot}/other-process`;
  writeFileSync(`${dir}/first.txt`, 'first\n');
  renameSync(dir, built);
  // Another process renames its finished copy into place while this build installs.
  const raced: Toolchain = {
    ...fakeToolchain(calls),
    install: (at) => {
      fakeToolchain(calls).install(at);
      renameSync(built, dir);
    },
  };

  assert.equal(buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', raced), dir);
  assert.equal(readFileSync(`${dir}/first.txt`, 'utf8'), 'first\n');
  assert.deepEqual(readdirSync(`${f.slimRoot}/templates`), [dir.split('/').at(-1)]);
  assert.equal(calls.installs, 2);
});

test('buildTemplate refuses a missing commit, a changed lockfile and a missing overlay before any install', () => {
  const f = fixture('refuse', (commit) => ({
    gone: recipe('e'.repeat(40)),
    changed: recipe(commit, { lockfile: { path: 'ts/package-lock.json', sha256: 'a'.repeat(64) } }),
    overlaid: recipe(commit, { overlay: 'overlays/red' }),
    listed: recipe(commit, { overlay: ['overlays/here', 'overlays/gone'] }),
  }));
  put(`${f.repo}/evals/tddux-apply/overlays/here/test/here.txt`, 'here\n');
  commitAll(f.repo);
  const calls: Calls = { installs: 0, vitest: [] };

  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'gone', fakeToolchain(calls)), new RegExp(`fetch e{40} into ${f.clones}/demo/kata`));
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'changed', fakeToolchain(calls)), /has sha256 [0-9a-f]{64}, not the pinned a{64}/);
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'overlaid', fakeToolchain(calls)), /overlay missing/);
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'listed', fakeToolchain(calls)), /overlay missing: commit evals\/tddux-apply\/overlays\/gone$/);
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'nope', fakeToolchain(calls)), /has no template nope/);
  assert.equal(calls.installs, 0);
  assert.equal(existsSync(`${f.slimRoot}/templates`) ? readdirSync(`${f.slimRoot}/templates`).length : 0, 0);
});

test('a red template copies the committed overlay in and requires its spec to fail on an assertion', () => {
  const f = fixture('red', (commit) => ({ red: recipe(commit, { overlay: 'overlays/red', red: { spec: 'test/red.spec.ts' } }) }));
  put(`${f.repo}/evals/tddux-apply/overlays/red/test/red.spec.ts`, 'test("red", () => expect(1).toBe(2));\n');
  commitAll(f.repo);
  const report = (failed: number, files: unknown[]): Toolchain => ({
    install: () => undefined,
    vitest: (_dir, args) => {
      const out = args.find((arg) => arg.startsWith('--outputFile='))?.slice('--outputFile='.length) ?? '';
      put(out, JSON.stringify({ numFailedTests: failed, testResults: files }));

      return { status: failed > 0 || files.length > 0 ? 1 : 0, output: '' };
    },
    run: () => {
      throw new Error('this recipe has no build');
    },
  });

  assert.throws(
    () => buildTemplate(f.repo, f.slimRoot, f.clones, 'red', report(0, [{ status: 'failed', assertionResults: [] }])),
    /not red on an assertion: exit 1, 0 failed tests, 1 files failed without tests/,
  );
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'red', report(0, [])), /not red on an assertion: exit 0/);

  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'red', report(1, [{ status: 'failed', assertionResults: [{ status: 'failed' }] }]));
  assert.equal(readFileSync(`${dir}/test/red.spec.ts`, 'utf8'), 'test("red", () => expect(1).toBe(2));\n');
  assert.equal(git(dir, ['status', '--porcelain']), '');
  assert.deepEqual(readdirSync(`${f.slimRoot}/templates`).filter((name) => name.endsWith('.json')), []);
});

test('a green recipe runs the whole vitest suite after proving red and refuses a failed file other than the red spec', () => {
  const f = fixture('green', (commit) => ({
    'red-green': recipe(commit,{ overlay: 'overlays/red', red: { spec: 'test/red.spec.ts' }, green: true }),
    green: recipe(commit, { green: true }),
  }));
  put(`${f.repo}/evals/tddux-apply/overlays/red/test/red.spec.ts`, 'test("red", () => expect(1).toBe(2));\n');
  commitAll(f.repo);
  const suiteRuns: string[][] = [];
  // The red spec run reports one assertion failure; a whole-suite run reports the given failed files.
  const suite = (failedFiles: readonly string[]): Toolchain => ({
    install: () => undefined,
    vitest: (dir, args) => {
      const out = args.find((arg) => arg.startsWith('--outputFile='))?.slice('--outputFile='.length) ?? '';
      const failed = (file: string): unknown => ({ name: `${dir}/${file}`, status: 'failed', assertionResults: [{ status: 'failed' }] });
      const files = args[1] === 'test/red.spec.ts' ? [failed('test/red.spec.ts')] : failedFiles.map(failed);

      if (args[1] !== 'test/red.spec.ts') {
        suiteRuns.push([...args.slice(0, 2)]);
      }

      put(out, JSON.stringify({ numFailedTests: files.length, testResults: [...files, { name: `${dir}/test/ok.spec.ts`, status: 'passed', assertionResults: [] }] }));

      return { status: files.length > 0 ? 1 : 0, output: '' };
    },
    run: () => {
      throw new Error('this recipe has no build');
    },
  });

  assert.throws(
    () => buildTemplate(f.repo, f.slimRoot, f.clones, 'red-green', suite(['test/red.spec.ts', 'test/other.spec.ts'])),
    /red-green is not green apart from test\/red\.spec\.ts: .*test\/other\.spec\.ts failed/,
  );
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'green', suite(['test/red.spec.ts'])), /green is not green: .*test\/red\.spec\.ts failed/);
  assert.equal(existsSync(`${f.slimRoot}/templates`) ? readdirSync(`${f.slimRoot}/templates`).length : 0, 0);

  const redGreen = buildTemplate(f.repo, f.slimRoot, f.clones, 'red-green',suite(['test/red.spec.ts']));
  const green = buildTemplate(f.repo, f.slimRoot, f.clones, 'green', suite([]));
  assert.deepEqual(suiteRuns.at(-1), ['run', '--reporter=json']);
  assert.deepEqual([git(redGreen, ['status', '--porcelain']), git(green, ['status', '--porcelain'])], ['', '']);
  assert.deepEqual(readdirSync(`${f.slimRoot}/templates`).filter((name) => name.endsWith('.json')), []);

  put(`${f.repo}/evals/tddux-apply/templates.json`, JSON.stringify({ bad: recipe(f.commit, { green: 'yes' }) }));
  assert.throws(() => readTemplates(f.repo), /templates\.json bad: green must be true or absent/);
});

test('copyTemplate copies a built template into an empty run folder below the slim root, and refuses anything else', () => {
  const f = fixture('copy', (commit) => ({ plain: recipe(commit) }));
  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain({ installs: 0, vitest: [] }));
  const cwd = `${f.slimRoot}/runs/set-abc`;
  mkdirSync(cwd, { recursive: true });

  copyTemplate(dir, cwd, f.slimRoot);
  assert.equal(readFileSync(`${cwd}/package.json`, 'utf8'), '{"name":"kata","private":true}\n');
  assert.ok(existsSync(`${cwd}/node_modules/vitest/package.json`));
  assert.equal(git(cwd, ['rev-parse', 'HEAD^{tree}']), git(dir, ['rev-parse', 'HEAD^{tree}']));
  assert.equal(git(cwd, ['status', '--porcelain']), '');
  // A write in the run folder never reaches the template.
  writeFileSync(`${cwd}/node_modules/vitest/package.json`, 'changed');
  assert.equal(readFileSync(`${dir}/node_modules/vitest/package.json`, 'utf8'), '{}\n');

  assert.throws(() => copyTemplate(dir, cwd, f.slimRoot), /is not empty/);
  assert.throws(() => copyTemplate(dir, `${f.slimRoot}/elsewhere`, f.slimRoot), /is not below/);
  assert.throws(() => copyTemplate(dir, `${f.slimRoot}/runs/../escape`, f.slimRoot), /is not below/);
  assert.throws(() => copyTemplate(`${f.slimRoot}/templates`, `${f.slimRoot}/runs/other`, f.slimRoot), /is not a built template/);
});

const guardRoot = `${root}/guard`;
const verbs = ['delete', 'fill'] as const;

// Titles name only the part below the slim root: the root is a fresh temporary folder in every process.
muirTestEach(verbs.flatMap((verb) => ['/runs/a', '\\runs\\a'].map((tail) => [verb, tail] as const)))(
  'assertBelowRuns lets %s go ahead for <slim root>%s',
  (verb, tail) => {
    assert.doesNotThrow(() => assertBelowRuns(guardRoot, `${guardRoot}${tail}`, verb));
  },
);

muirTestEach(verbs.flatMap((verb) => ['/elsewhere/a', '/runs-x/a', '\\elsewhere\\a'].map((tail) => [verb, tail] as const)))(
  'assertBelowRuns refuses to %s <slim root>%s',
  (verb, tail) => {
    const cwd = `${guardRoot}${tail}`;

    assert.throws(() => assertBelowRuns(guardRoot, cwd, verb), { message: `${cwd} is not below ${guardRoot}/runs/; refusing to ${verb} it` });
  },
);

test('cleanEnv keeps PATH, SystemRoot and the given HOME, and drops every other variable', () => {
  assert.deepEqual(cleanEnv({ Path: 'A', SystemRoot: 'W:/win', GH_TOKEN: 'secret', HOME: 'real' }, 'H'), {
    PATH: 'A',
    HOME: 'H',
    TMPDIR: tmpdir(),
    SystemRoot: 'W:/win',
  });
  assert.deepEqual(cleanEnv({ SECRET: 'x' }, 'H'), { PATH: '', HOME: 'H', TMPDIR: tmpdir() });
});

test('withLocalBin puts the template node_modules/.bin first on PATH under the name the environment already uses', () => {
  const bin = join('W:/kata', 'node_modules', '.bin');

  assert.deepEqual(withLocalBin('W:/kata', { Path: 'A', OTHER: 'x' }, 'win32'), { Path: `${bin};A`, OTHER: 'x' });
  assert.deepEqual(withLocalBin('W:/kata', { PATH: 'A' }, 'win32'), { PATH: `${bin};A` });
  assert.deepEqual(withLocalBin('W:/kata', { PATH: 'A' }, 'linux'), { PATH: `${bin}:A` });
  assert.deepEqual(withLocalBin('W:/kata', { PATH: 'A' }, 'darwin'), { PATH: `${bin}:A` });
  assert.deepEqual(withLocalBin('W:/kata', {}, 'linux'), { PATH: bin });
  assert.deepEqual(withLocalBin('W:/kata', { PATH: '' }, 'linux'), { PATH: bin });
});

test('npmCliPath finds npm-cli.js in node_modules beside node.exe on Windows', () => {
  assert.equal(npmCliPath('C:\\nodejs\\node.exe', 'win32'), 'C:\\nodejs\\node_modules\\npm\\bin\\npm-cli.js');
});

test('npmCliPath finds npm-cli.js in <prefix>/lib/node_modules when node is in <prefix>/bin elsewhere', () => {
  assert.equal(npmCliPath('/opt/hostedtoolcache/node/24.22.3/x64/bin/node', 'linux'), '/opt/hostedtoolcache/node/24.22.3/x64/lib/node_modules/npm/bin/npm-cli.js');
});

test('the committed templates.json pins six GildedRose recipes with clone-relative paths and the srvx recipe with its committed npm lockfile', () => {
  const repo = evalRepo(process.env);
  const recipes = readTemplates(repo);
  const kata = (name: string): Recipe | undefined => recipes.get(name);
  const gildedRose = ['gilded-rose-ts', 'gilded-rose-ts-armed', 'gilded-rose-ts-conjured-red'];

  assert.deepEqual([...recipes.keys()], [...gildedRose, 'gilded-rose-ts-armed-green', 'gilded-rose-ts-conjured-red-green', 'gilded-rose-ts-green', 'srvx']);
  // The kata, its lockfile and its arm as gilded-rose-ts-armed has them; the overlays make every test pass first.
  const armed = kata('gilded-rose-ts-armed');
  const armedGreen = kata('gilded-rose-ts-armed-green');
  assert.deepEqual(
    [armedGreen?.clone, armedGreen?.commit, armedGreen?.subdir, armedGreen?.lockfile, armedGreen?.arm?.spec, armedGreen?.arm?.snapshot],
    [armed?.clone, armed?.commit, armed?.subdir, armed?.lockfile, armed?.arm?.spec, armed?.arm?.snapshot],
  );
  assert.deepEqual([armedGreen?.overlay, armedGreen?.red], [['overlays/placeholders-green', 'overlays/golden-master-no-conjured'], null]);
  // The snapshot written from the golden master without the Conjured item.
  assert.equal(armedGreen?.arm?.blob, '46cf244b1c8b23d3cd8bd002ce85678a66ae374d');
  // The same kata, green apart from the step's own red test (conjured-red-green) or green throughout and unarmed (green).
  const kataOf = (entry: Recipe | undefined): unknown[] => [entry?.clone, entry?.commit, entry?.subdir, entry?.lockfile];
  const conjuredRedGreen = kata('gilded-rose-ts-conjured-red-green');
  const green = kata('gilded-rose-ts-green');
  assert.deepEqual([kataOf(conjuredRedGreen), kataOf(green)], [kataOf(armed), kataOf(armed)]);
  assert.deepEqual(
    [conjuredRedGreen?.arm, conjuredRedGreen?.overlay, conjuredRedGreen?.red],
    [armedGreen?.arm, ['overlays/placeholders-green', 'overlays/golden-master-no-conjured', 'overlays/conjured-red'], { spec: 'test/vitest/conjured.spec.ts' }],
  );
  assert.deepEqual([green?.arm, green?.overlay, green?.red], [null, 'overlays/placeholders-green', null]);
  // The build proves each of the three green apart from its red spec.
  assert.deepEqual([armedGreen?.green, conjuredRedGreen?.green, green?.green], [true, true, true]);
  assert.deepEqual(
    gildedRose.map((name) => kata(name)).map((entry) => `${String(entry?.clone)}@${String(entry?.commit)}:${String(entry?.subdir)}`),
    Array.from({ length: 3 }, () => 'emilybache/GildedRose-Refactoring-Kata@3e0085bfd0da7ca9cc2db23129eb882b9d7184fa:TypeScript'),
  );
  assert.deepEqual([kata('gilded-rose-ts')?.arm, kata('gilded-rose-ts-armed')?.arm?.blob], [null, '2998a7711cc40813c573dd5c89b70d1fe8d6b13e']);
  assert.deepEqual([kata('gilded-rose-ts-conjured-red')?.overlay, kata('gilded-rose-ts-conjured-red')?.red?.spec], ['overlays/conjured-red', 'test/vitest/conjured.spec.ts']);
  // No added keys on the GildedRose recipes, so the recipe hash in their template folder names does not change.
  assert.deepEqual(
    gildedRose.map((name) => Object.keys(kata(name) ?? {})),
    Array.from({ length: 3 }, () => ['clone', 'commit', 'subdir', 'lockfile', 'arm', 'overlay', 'red']),
  );
  assert.match(templateDir('S:', 'gilded-rose-ts-armed', kata('gilded-rose-ts-armed') ?? assert.fail(), []), /gilded-rose-ts-armed-3e0085bfd0da-f724b921$/);
  const srvxLock = readFileSync(`${repo}/evals/tddux-apply/lockfiles/srvx/package-lock.json`);
  assert.deepEqual(kata('srvx'), {
    clone: 'h3js/srvx',
    commit: '55d90b39840a5bb7236e23c4e326ee4fc3842d57',
    subdir: null,
    lockfile: { path: 'package-lock.json', sha256: createHash('sha256').update(srvxLock).digest('hex'), from: 'lockfiles/srvx/package-lock.json' },
    arm: null,
    overlay: null,
    red: null,
    build: 'build',
    npm: true,
  });
});

test('readTemplates refuses the old installer key, a build that is not a script name and an empty subdir', () => {
  const f = fixture('npm-read', (commit) => ({ plain: recipe(commit) }));
  const refuse = (entry: Record<string, unknown>, pattern: RegExp): void => {
    put(`${f.repo}/evals/tddux-apply/templates.json`, JSON.stringify({ bad: entry }));
    assert.throws(() => readTemplates(f.repo), pattern);
  };

  refuse(recipe(f.commit, { installer: { pnpm: '11.11.0' } }), /templates\.json bad: unknown keys installer/);
  refuse(recipe(f.commit, { build: 'build && rm -rf /' }), /templates\.json bad: build must be a package script name/);
  refuse(recipe(f.commit, { subdir: '' }), /subdir must be a relative path/);
});

test('a recipe with a committed lockfile copies it from the repository HEAD, runs npm ci, then the build, and commits the whole tree', () => {
  const f = fixture('npm-build', (commit) => ({ root: committedLock(commit, { build: 'build' }) }));
  commitLockfile(f);
  // The working tree differs from HEAD; the template takes the committed bytes.
  put(`${f.repo}/evals/tddux-apply/lockfiles/kata/package-lock.json`, 'uncommitted\n');
  const calls: BuildCalls = { steps: [] };
  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'root', fakeNpmBuild(calls));

  assert.deepEqual(
    calls.steps.map(({ step, lockfile }) => [step, lockfile]),
    [
      ['ci', rootLockText],
      ['run build', rootLockText],
    ],
  );
  assert.ok(calls.steps.every(({ dir: at }) => at.startsWith(`${dir}.tmp-`)));
  assert.equal(readFileSync(`${dir}/package-lock.json`, 'utf8'), rootLockText);
  // The whole clone commit plus the lockfile it lacks, all committed.
  assert.equal(git(dir, ['rev-parse', 'HEAD:ts/package.json']), git(`${f.clones}/demo/kata`, ['rev-parse', `${f.commit}:ts/package.json`]));
  assert.equal(git(dir, ['show', 'HEAD:package-lock.json']), rootLockText.trim());
  assert.equal(git(dir, ['status', '--porcelain']), '');
});

test('a recipe with a committed lockfile refuses a missing or changed lockfile before npm ci, and reports a failed build', () => {
  const f = fixture('npm-refuse', (commit) => ({
    root: committedLock(commit),
    built: committedLock(commit, { build: 'build' }),
  }));
  const calls: BuildCalls = { steps: [] };

  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'root', fakeNpmBuild(calls)), /lockfile missing: commit evals\/tddux-apply\/lockfiles\/kata\/package-lock\.json/);
  commitLockfile(f, 'changed\n');
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'root', fakeNpmBuild(calls)), new RegExp(`lockfiles/kata/package-lock\\.json has sha256 [0-9a-f]{64}, not the pinned ${rootLockSha}`));
  assert.deepEqual(calls.steps, []);

  commitLockfile(f);
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'built', fakeNpmBuild(calls, 3)), /npm run build exited 3:\nobuild crashed at the end/);
  assert.deepEqual(readdirSync(`${f.slimRoot}/templates`), []);
});

test('an npm recipe drops the pnpm files and has package scripts call npm run where they called pnpm', () => {
  const scripts = { lint: 'oxlint .', test: 'pnpm lint && pnpm typecheck && vitest run', bench: 'pnpm --expose-gc node ./b.ts' };
  const f = fixture('npm-only', (commit) => ({ npm: committedLock(commit, { npm: true }), kept: committedLock(commit) }), (clone) => {
    put(`${clone}/package.json`, `${JSON.stringify({ name: 'kata', scripts, version: '1.0.0' })}\n`);
    put(`${clone}/pnpm-lock.yaml`, 'lockfileVersion: 9.0\n');
    put(`${clone}/pnpm-workspace.yaml`, 'packages: []\n');
  });
  commitLockfile(f);
  const npm = buildTemplate(f.repo, f.slimRoot, f.clones, 'npm', fakeNpmBuild({ steps: [] }));
  const kept = buildTemplate(f.repo, f.slimRoot, f.clones, 'kept', fakeNpmBuild({ steps: [] }));

  assert.deepEqual([existsSync(`${npm}/pnpm-lock.yaml`), existsSync(`${npm}/pnpm-workspace.yaml`)], [false, false]);
  // The written file keeps every key in its place: scripts stays between name and version.
  const npmScripts = { lint: 'oxlint .', test: 'npm run lint && npm run typecheck && vitest run', bench: 'pnpm --expose-gc node ./b.ts' };
  assert.equal(readFileSync(`${npm}/package.json`, 'utf8'), `${JSON.stringify({ name: 'kata', scripts: npmScripts, version: '1.0.0' }, null, 2)}\n`);
  assert.equal(git(npm, ['status', '--porcelain']), '');
  assert.deepEqual([existsSync(`${kept}/pnpm-lock.yaml`), readJson(`${kept}/package.json`, packageJsonSchema)['scripts']], [true, scripts]);
});

test('readTemplates names the field and the file in each refusal', () => {
  const f = fixture('refusals', (commit) => ({ plain: recipe(commit) }));
  const file = `${f.repo}/evals/tddux-apply/templates.json`;
  const refuse = (value: unknown, message: string): void => {
    put(file, JSON.stringify(value));
    assert.throws(() => readTemplates(f.repo), { message });
  };
  const bad = (extra: Record<string, unknown>, message: string): void => refuse({ bad: recipe(f.commit, extra) }, `${file} bad${message}`);
  const lockfile = { path: 'ts/package-lock.json', sha256: lockSha };
  const arm = { spec: 'a.spec.ts', snapshot: 's.snap', blob: 'b'.repeat(40) };

  refuse([], `${file}: must be a JSON object`);
  refuse({ 'a b': recipe(f.commit) }, `${file}: a b template name "a b" must match /^[a-z0-9][a-z0-9-]*$/`);
  bad({ extra: 1, more: 2 }, ': unknown keys extra, more');
  bad({ lockfile: 'x' }, ': lockfile must be a JSON object');
  bad({ lockfile: { ...lockfile, size: 1 } }, ': lockfile unknown keys size');
  bad({ lockfile: { ...lockfile, path: '../x' } }, ': lockfile.path must be a relative path of plain names, not "../x"');
  bad({ lockfile: { ...lockfile, path: 1 } }, ': lockfile.path must be a relative path of plain names, not 1');
  bad({ lockfile: { ...lockfile, sha256: 'abc' } }, ': lockfile.sha256 must be 64 lowercase hex digits');
  bad({ lockfile: { ...lockfile, sha256: 1 } }, ': lockfile.sha256 must be 64 lowercase hex digits');
  bad({ arm: { ...arm, extra: 1 } }, ': arm unknown keys extra');
  bad({ arm: { ...arm, spec: '../a' } }, ': arm.spec must be a relative path of plain names, not "../a"');
  bad({ arm: { ...arm, snapshot: '../s' } }, ': arm.snapshot must be a relative path of plain names, not "../s"');
  bad({ red: { spec: '../r' } }, ': red.spec must be a relative path of plain names, not "../r"');
  bad({ overlay: 'overlays/a b' }, ': overlay must be a relative path of plain names, not "overlays/a b"');
  bad({ overlay: 'overlays/./a' }, ': overlay must be a relative path of plain names, not "overlays/./a"');
  bad({ overlay: ['overlays/a', '../x'] }, ': overlay.1 must be a relative path of plain names, not "../x"');
  bad({ overlay: 1 }, ': overlay must be a relative path of plain names, not 1');
  bad({ overlay: [] }, ': overlay must be a relative path or a non-empty list of them');
  bad({ clone: 'kata' }, ': clone must be <org>/<repo> below _TDDUX_INTERNAL_EVAL_CLONES');
  bad({ build: '-build' }, ': build must be a package script name');
  bad({ build: 1 }, ': build must be a package script name');
  bad({ green: false }, ': green must be true or absent');
  bad({ arm: { spec: 'a.spec.ts', snapshot: 's.snap' } }, ': arm.blob must be 40 lowercase hex digits');
  bad({ red: { spec: 'r.spec.ts', reporter: 'json' } }, ': red unknown keys reporter');
  bad({ overlay: ['overlays/a', 1] }, ': overlay.1 must be a relative path of plain names, not 1');
  bad({ npm: 'yes' }, ': npm must be true or absent');
  refuse({ bad: committedLock(f.commit, { lockfile: { path: 'package-lock.json', sha256: rootLockSha, from: '../package-lock.json' } }) }, `${file} bad: lockfile.from must be a relative path of plain names, not "../package-lock.json"`);
  refuse({ bad: committedLock(f.commit, { lockfile: { path: 'package-lock.json', sha256: rootLockSha, from: 'D:/lock.json' } }) }, `${file} bad: lockfile.from must be a relative path of plain names, not "D:/lock.json"`);
});

test('withLocalBin finds the PATH variable among others in any spelling', () => {
  const bin = join('W:/kata', 'node_modules', '.bin');

  assert.deepEqual(withLocalBin('W:/kata', { OTHER: 'x', Path: 'A' }, 'win32'), { OTHER: 'x', Path: `${bin};A` });
});

// Stands in for npm ci and vitest: every vitest run answers with the next of the given results, writing its JSON report
// when the result has one, and records its arguments.
function scripted(results: readonly { status: number; report?: unknown; output?: string }[], args: string[][]): Toolchain {
  let next = 0;

  return {
    install: () => undefined,
    vitest: (dir, runArgs) => {
      args.push([...runArgs]);
      const result = results[next] ?? { status: 0 };
      next += 1;
      const out = runArgs.find((arg) => arg.startsWith('--outputFile='))?.slice('--outputFile='.length);

      if (out !== undefined && result.report !== undefined) {
        put(out, JSON.stringify(result.report));
      }

      if (runArgs.includes('-u')) {
        put(`${dir}/test/__snapshots__/approvals.spec.ts.snap`, snapshotText);
      }

      return { status: result.status, output: result.output ?? '' };
    },
    run: () => {
      throw new Error('this recipe has no build');
    },
  };
}

test('arming reports an update run or a plain re-run that fails, with its exit code and output', () => {
  const f = fixture('arm-fails', (commit, blob) => ({
    armed: recipe(commit, { arm: { spec: 'test/approvals.spec.ts', snapshot: 'test/__snapshots__/approvals.spec.ts.snap', blob } }),
  }));

  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'armed', scripted([{ status: 1, output: 'update broke' }], [])), {
    message: 'arming test/approvals.spec.ts failed: the update run exited 1:\nupdate broke',
  });
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'armed', scripted([{ status: 0 }, { status: 2, output: 'rerun broke' }], [])), {
    message: 'arming test/approvals.spec.ts failed: the plain re-run exited 2:\nrerun broke',
  });
});

test('proving red needs a non-zero exit, a failed test and no file that failed without tests', () => {
  const f = fixture('red-cases', (commit) => ({ red: recipe(commit, { red: { spec: 'test/red.spec.ts' } }) }));
  const failedTest = { status: 'failed', assertionResults: [{ status: 'failed' }] };
  const notRed = (result: { status: number; report?: unknown }, counts: string): void => {
    assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'red', scripted([result], [])), {
      message: `test/red.spec.ts is not red on an assertion: ${counts}`,
    });
  };

  notRed({ status: 0, report: { numFailedTests: 1, testResults: [failedTest] } }, 'exit 0, 1 failed tests, 0 files failed without tests');
  notRed({ status: 1, report: { numFailedTests: 0, testResults: [] } }, 'exit 1, 0 failed tests, 0 files failed without tests');
  notRed(
    { status: 1, report: { numFailedTests: 1, testResults: [failedTest, { status: 'failed', assertionResults: [] }] } },
    'exit 1, 1 failed tests, 1 files failed without tests',
  );
  notRed({ status: 1, report: { numFailedTests: 1, testResults: [failedTest, { status: 'failed' }, 'oops'] } }, 'exit 1, 1 failed tests, 1 files failed without tests');
  notRed({ status: 1, report: { testResults: 'x' } }, 'exit 1, 0 failed tests, 0 files failed without tests');
  notRed({ status: 1, report: 'x' }, 'exit 1, 0 failed tests, 0 files failed without tests');
  notRed({ status: 1 }, 'exit 1, 0 failed tests, 0 files failed without tests');

  const args: string[][] = [];
  buildTemplate(f.repo, f.slimRoot, f.clones, 'red', scripted([{ status: 1, report: { numFailedTests: 1, testResults: [failedTest] } }], args));
  assert.deepEqual(args, [['run', 'test/red.spec.ts', '--reporter=json', `--outputFile=${f.slimRoot}/templates/red-${String(process.pid)}.json`]]);
  assert.deepEqual(readdirSync(`${f.slimRoot}/templates`).filter((name) => name.endsWith('.json')), []);
});

test('proving green reports a suite run that wrote no report, and lists every failed entry, named or not', () => {
  const f = fixture('green-cases', (commit) => ({ green: recipe(commit, { green: true }) }));

  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'green', scripted([{ status: 1, output: 'no reporter' }], [])), {
    message: 'green: the vitest suite wrote no JSON report (exit 1):\nno reporter',
  });

  const report = { testResults: [{ status: 'failed' }, 'oops', { name: 'W:\\kata\\test\\a.spec.ts', status: 'passed' }] };
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'green', scripted([{ status: 1, report }], [])), {
    message: 'green is not green: a file with no name, oops failed',
  });
});

test('a built template is reused when its marker has no overlay trees, and never replaced when it records another recipe', () => {
  const f = fixture('marker', (commit) => ({ plain: recipe(commit) }));
  const calls: Calls = { installs: 0, vitest: [] };
  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain(calls));
  const marker = `${dir}/.git/template.json`;
  const written = readJson(marker, templateMarkerSchema);

  writeFileSync(marker, JSON.stringify({ ...written, overlayTrees: undefined }));
  buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain(calls));
  assert.equal(calls.installs, 1);

  const other = JSON.stringify({ ...written, recipe: { ...parseValue(written.recipe, recipeSchema, marker), red: { spec: 'x' } } });
  writeFileSync(marker, other);
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain(calls)), /rename/);
  assert.deepEqual([calls.installs, readFileSync(marker, 'utf8')], [2, other]);
  assert.deepEqual(readdirSync(`${f.slimRoot}/templates`), [dir.split('/').at(-1)]);
});

test('buildTemplate refuses a lockfile outside the subfolder, names the clone lockfile it hashed, and clears a stale build folder', () => {
  const f = fixture('subdir', (commit) => ({
    outside: recipe(commit, { lockfile: { path: 'other/package-lock.json', sha256: lockSha } }),
    changed: recipe(commit, { lockfile: { path: 'ts/package-lock.json', sha256: 'a'.repeat(64) } }),
    plain: recipe(commit),
  }));
  const calls: Calls = { installs: 0, vitest: [] };

  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'outside', fakeToolchain(calls)), {
    message: 'outside: the lockfile other/package-lock.json is not below ts',
  });
  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'changed', fakeToolchain(calls)), (error: unknown) => {
    assert.ok(error instanceof Error);
    assert.ok(error.message.startsWith(`${f.clones}/demo/kata/ts/package-lock.json has sha256 `), error.message);

    return true;
  });
  assert.equal(calls.installs, 0);

  const plain = readTemplates(f.repo).get('plain') ?? assert.fail();
  const stale = `${templateDir(f.slimRoot, 'plain', plain, [])}.tmp-${String(process.pid)}`;
  put(`${stale}/junk/left.txt`, 'from a crashed build\n');
  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain(calls));
  assert.deepEqual([existsSync(stale), existsSync(`${dir}/junk`)], [false, false]);
});

test('the template takes the exec bit from the clone tree even where git does not read it from the disk', () => {
  const f = fixture('exec-bit', (commit) => ({ plain: recipe(commit) }));
  const saved = [process.env['GIT_CONFIG_COUNT'], process.env['GIT_CONFIG_KEY_0'], process.env['GIT_CONFIG_VALUE_0']];
  // core.fileMode false, as on Windows: git add records every new file as 100644.
  process.env['GIT_CONFIG_COUNT'] = '1';
  process.env['GIT_CONFIG_KEY_0'] = 'core.fileMode';
  process.env['GIT_CONFIG_VALUE_0'] = 'false';

  try {
    const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain({ installs: 0, vitest: [] }));

    assert.deepEqual(
      ['bin/kata.mjs', 'package.json'].map((path) => git(dir, ['ls-files', '-s', path]).split(' ')[0]),
      ['100755', '100644'],
    );
  } finally {
    ['GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0'].forEach((name, index) => {
      const value = saved[index];

      if (value === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = value;
      }
    });
  }
});

test('a failed build reports its own error exactly when the half-built folder is removed', () => {
  const f = fixture('npm-clean-fail', (commit) => ({ built: committedLock(commit, { build: 'build' }) }));
  commitLockfile(f);

  assert.throws(() => buildTemplate(f.repo, f.slimRoot, f.clones, 'built', fakeNpmBuild({ steps: [] }, 3)), {
    message: 'npm run build exited 3:\nobuild crashed at the end',
  });
});

// Read-only on Linux and macOS, where removing an entry needs write access to its folder; held as this process's
// working directory on Windows, which refuses to delete that. A spawned child would hold it only once its own startup
// opens it, which can come after the build has already removed the folder.
test('a failed build adds why the half-built folder could not be removed, keeping its own error as the cause', () => {
  const f = fixture('npm-locked', (commit) => ({ built: committedLock(commit, { build: 'build' }) }));
  commitLockfile(f);
  const failing = fakeNpmBuild({ steps: [] }, 3);
  const held = { dir: '' };
  const cwd = process.cwd();
  const locking: Toolchain = {
    ...failing,
    run: (dir, script) => {
      held.dir = dir;
      process.chdir(dir);
      chmodSync(dir, 0o555);

      return failing.run(dir, script);
    },
  };

  try {
    assert.throws(
      () => buildTemplate(f.repo, f.slimRoot, f.clones, 'built', locking),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        const head = `npm run build exited 3:\nobuild crashed at the end\n(${held.dir} could not be removed: `;
        assert.ok(error.message.startsWith(head), error.message);
        assert.ok(error.message.endsWith('; delete it before the next build)'), error.message);
        assert.doesNotMatch(error.message.slice(head.length), /^Error/);
        assert.ok(error.cause instanceof Error);
        assert.equal(error.cause.message, 'npm run build exited 3:\nobuild crashed at the end');

        return true;
      },
    );
  } finally {
    process.chdir(cwd);
    chmodSync(held.dir, 0o755);
  }
});

test('copyTemplate refuses a run folder holding one entry', () => {
  const f = fixture('copy-one', (commit) => ({ plain: recipe(commit) }));
  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain({ installs: 0, vitest: [] }));
  const one = `${f.slimRoot}/runs/one`;
  put(`${one}/x.txt`, 'x\n');

  assert.throws(() => copyTemplate(dir, one, f.slimRoot), { message: `${one} is not empty; a run starts in an empty folder` });
});

test('copyTemplate copies a nested linked folder as real files', () => {
  const f = fixture('copy-links', (commit) => ({ plain: recipe(commit) }));
  const dir = buildTemplate(f.repo, f.slimRoot, f.clones, 'plain', fakeToolchain({ installs: 0, vitest: [] }));
  const target = `${dir}/vendor/shared`;
  put(`${target}/shared.txt`, 'shared\n');
  mkdirSync(`${dir}/node_modules`, { recursive: true });
  symlinkSync(target, `${dir}/node_modules/linked`, 'dir');
  const cwd = `${f.slimRoot}/runs/linked`;
  copyTemplate(dir, cwd, f.slimRoot);

  assert.deepEqual([lstatSync(`${cwd}/node_modules/linked`).isSymbolicLink(), readFileSync(`${cwd}/node_modules/linked/shared.txt`, 'utf8')], [false, 'shared\n']);
});

interface LinkKata {
  readonly base: string;
  readonly slimRoot: string;
  readonly dir: string;
  readonly cwd: string;
}

// A template folder holding copyTemplate's marker and one file, with a not yet created run folder.
function linkKata(name: string): LinkKata {
  const base = `${root}/links-${name}`;
  const slimRoot = `${base}/slim`;
  const dir = `${slimRoot}/templates/kata`;
  put(`${dir}/.git/template.json`, '{}\n');
  put(`${dir}/src/a.txt`, 'a\n');

  return { base, slimRoot, dir, cwd: `${slimRoot}/runs/run` };
}

// False once the test is skipped because this system refuses to create the link.
function linkOrSkip(t: TestContext, target: string, path: string, type: 'junction' | 'file'): boolean {
  mkdirSync(join(path, '..'), { recursive: true });

  try {
    symlinkSync(target, path, type);
  } catch (error) {
    if (!errorMessage(error).startsWith('EPERM:')) {
      throw error;
    }

    t.skip(`this system refuses to create a ${type} link (EPERM)`);

    return false;
  }

  return true;
}

function outsideMessage(k: LinkKata, link: string): string {
  return `${link} links to ${readlinkSync(`${k.dir}/${link}`)}, outside the template ${k.dir}; refusing to copy it`;
}

test('copyTemplate refuses a link to a folder outside the template and copies nothing', (t) => {
  const k = linkKata('outside');
  put(`${k.base}/outside/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.base}/outside`, `${k.dir}/out`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'out') });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate refuses a link to a file outside the template', (t) => {
  const k = linkKata('outside-file');
  put(`${k.base}/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.base}/secret.txt`, `${k.dir}/secret.txt`, 'file')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'secret.txt') });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate refuses a link that does not resolve and copies nothing', (t) => {
  const k = linkKata('dangling');

  if (linkOrSkip(t, `${k.base}/nowhere`, `${k.dir}/gone`, 'junction')) {
    const message = `gone links to ${readlinkSync(`${k.dir}/gone`)}, which does not resolve; refusing to copy it`;

    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate refuses a link to a sibling folder whose name starts with the template folder name', (t) => {
  const k = linkKata('sibling');
  put(`${k.dir}-evil/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.dir}-evil`, `${k.dir}/evil`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'evil') });
  }
});

test('copyTemplate refuses an outside link two real folders deep', (t) => {
  const k = linkKata('deep');
  put(`${k.base}/outside/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.base}/outside`, `${k.dir}/src/deep/out`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'src/deep/out') });
  }
});

test('copyTemplate names an outside link by its real path, not through an inside link to its folder', (t) => {
  const k = linkKata('through');
  put(`${k.base}/outside/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.base}/outside`, `${k.dir}/real/out`, 'junction') && linkOrSkip(t, `${k.dir}/real`, `${k.dir}/in`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'real/out') });
  }
});

function loopMessage(k: LinkKata, link: string): string {
  return `${link} links to ${readlinkSync(`${k.dir}/${link}`)}, a folder the copy is already inside; refusing to copy it`;
}

test('copyTemplate refuses two links that lead into each other, and copies nothing', (t) => {
  const k = linkKata('loop-pair');
  put(`${k.dir}/pkgs/a/index.txt`, 'a\n');

  if (linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/node_modules/a`, 'junction') && linkOrSkip(t, `${k.dir}/node_modules`, `${k.dir}/pkgs/a/node_modules/c`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: loopMessage(k, 'node_modules/a/node_modules/c') });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate refuses a link back to a folder the copy entered through another link', (t) => {
  const k = linkKata('loop-entered');
  put(`${k.dir}/pkgs/a/index.txt`, 'a\n');

  if (linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/node_modules/a`, 'junction') && linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/pkgs/a/up`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: loopMessage(k, 'node_modules/a/up') });
  }
});

test('copyTemplate copies two links to one folder, and a link to a file, as real copies', (t) => {
  const k = linkKata('loop-shared');
  put(`${k.dir}/pkgs/a/index.txt`, 'a\n');

  if (
    linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/node_modules/a`, 'junction') &&
    linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/node_modules/b`, 'junction') &&
    linkOrSkip(t, `${k.dir}/src/a.txt`, `${k.dir}/pkgs/a/a.txt`, 'file')
  ) {
    copyTemplate(k.dir, k.cwd, k.slimRoot);

    assert.deepEqual(
      [readFileSync(`${k.cwd}/node_modules/a/index.txt`, 'utf8'), readFileSync(`${k.cwd}/node_modules/b/a.txt`, 'utf8')],
      ['a\n', 'a\n'],
    );
  }
});

muirTestFor([
  { what: 'the template folder itself', link: 'root', target: '' },
  { what: 'the folder it sits in', link: 'src/again', target: 'src' },
  { what: 'a folder two levels above it', link: 'src/deep/up', target: 'src' },
] as const)('copyTemplate refuses a link to $what, which the copy would follow without end, and copies nothing', ({ link, target }, t) => {
  const k = linkKata(`loop-${link.replaceAll('/', '-')}`);

  if (linkOrSkip(t, join(k.dir, target), `${k.dir}/${link}`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: loopMessage(k, link) });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate copies a link to a folder beside its own whose name starts with that folder name', (t) => {
  const k = linkKata('loop-prefix');
  put(`${k.dir}/sr/b.txt`, 'b\n');

  if (linkOrSkip(t, `${k.dir}/sr`, `${k.dir}/src/near`, 'junction')) {
    copyTemplate(k.dir, k.cwd, k.slimRoot);

    assert.equal(readFileSync(`${k.cwd}/src/near/b.txt`, 'utf8'), 'b\n');
  }
});

test('an npm recipe whose project has no pnpm files builds, and one whose package.json is not an object is refused', () => {
  const plain = fixture('npm-no-pnpm', (commit) => ({ npm: committedLock(commit, { npm: true }) }), (clone) => {
    put(`${clone}/package.json`, '{"name":"kata"}\n');
  });
  commitLockfile(plain);
  const dir = buildTemplate(plain.repo, plain.slimRoot, plain.clones, 'npm', fakeNpmBuild({ steps: [] }));
  assert.deepEqual(readJson(`${dir}/package.json`, z.json()), { name: 'kata' });

  const listed = fixture('npm-array', (commit) => ({ npm: committedLock(commit, { npm: true }) }), (clone) => {
    put(`${clone}/package.json`, '[]\n');
  });
  commitLockfile(listed);
  assert.throws(() => buildTemplate(listed.repo, listed.slimRoot, listed.clones, 'npm', fakeNpmBuild({ steps: [] })), /\.tmp-\d+\/package\.json: must be a JSON object$/);
});
