import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';

import { buildSyntheticBase, git, gitOk, gitSpawnOptions } from './synthetic-base.ts';
import type { Target } from './suite.ts';

// git ranks these above cwd, so an inherited value (a git hook sets them) would aim the scratch-repo calls at the
// real repository or its index.
['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_COMMON_DIR'].forEach((key) => {
  delete process.env[key];
});
// An empty global config and no system config, so the developer's signing, hooks and templates stay out of the commits.
const gitConfigDir = mkdtempSync(join(tmpdir(), 'tddux-gitconfig-'));

// Built from parts so the only literal address in the repository stays the maintainer's public one.
const testEmail = ['test', 'example.invalid'].join(String.fromCharCode(64));

writeFileSync(join(gitConfigDir, 'config'), '');
Object.assign(process.env, {
  GIT_CONFIG_GLOBAL: join(gitConfigDir, 'config'),
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test',
  GIT_COMMITTER_NAME: 'Test',
  GIT_AUTHOR_EMAIL: testEmail,
  GIT_COMMITTER_EMAIL: testEmail,
  GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z',
  GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z',
});

const temps: string[] = [gitConfigDir];

after(() => {
  temps.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

test('git in these tests reads no global or system config', () => {
  assert.doesNotMatch(execFileSync('git', ['config', '--list', '--show-scope'], { cwd: gitConfigDir, encoding: 'utf8' }), /^(global|system)\t/m);
});

function run(cwd: string, args: readonly string[]): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
}

// A scratch repository holding the given files, committed once. The native realpath expands a Windows 8.3 short
// name in the temp folder, so the path compares with the one git reports.
function scratchRepo(files: Readonly<Record<string, string>>): string {
  const repo = realpathSync.native(mkdtempSync(join(tmpdir(), 'tddux-synthetic-')));

  temps.push(repo);
  run(repo, ['init', '--quiet']);
  Object.entries(files).forEach(([file, text]) => {
    mkdirSync(dirname(join(repo, file)), { recursive: true });
    writeFileSync(join(repo, file), text);
  });
  run(repo, ['add', '.']);
  run(repo, ['commit', '--quiet', '-m', 'files']);

  return repo;
}

function context(repo: string, targets: readonly Target[]) {
  return {
    repo,
    applyBase: 'HEAD',
    targetsById: new Map(targets.map((target) => [target.id, target])),
    protectedBranches: ['main', 'master'],
  };
}

const entry = { id: 'p1', file: 'p1.md', target: 'T1', code: true };

test('the review branch holds exactly the target file and teardown leaves the repository clean', () => {
  const repo = scratchRepo({ 'src/target.ts': 'export const a = 1;\n', 'src/other.ts': 'export const b = 2;\n' });
  const syn = buildSyntheticBase(entry, context(repo, [{ id: 'T1', file: 'src/target.ts' }]));

  try {
    assert.equal(syn.rootRelPath, 'src/target.ts');
    assert.equal(syn.prefix, '');
    assert.equal(syn.armCwd, syn.worktree);
    assert.match(syn.branchName, /^review-T1-\d+-\d+$/);
    assert.equal(run(repo, ['ls-tree', '-r', '--name-only', String(syn.tip)]), 'src/target.ts');
    assert.equal(run(repo, ['ls-tree', '-r', '--name-only', syn.root]), '');
    assert.equal(run(repo, ['rev-parse', `${String(syn.tip)}^`]), syn.root);
    assert.equal(run(repo, ['rev-parse', syn.branchName]), syn.tip);
    assert.equal(existsSync(join(String(syn.worktree), 'src', 'target.ts')), true);
  } finally {
    syn.teardown();
  }

  assert.equal(run(repo, ['status', '--porcelain']), '');
  assert.equal(run(repo, ['branch', '--list', 'review-*']), '');
  assert.doesNotMatch(run(repo, ['worktree', 'list']), /tddux-review-wt-/);
  assert.equal(existsSync(String(syn.worktree)), false);
});

// The review branch code_review diffs: its three-dot diff from the empty root is the whole target file and nothing
// else, the arm runs in the suite's folder inside the worktree, and teardown leaves the borrowed repository as it was.
function checkReviewBranch(repo: string, suiteRepo: string, targetFile: string, rootRelPath: string, armSubdir: string): void {
  const syn = buildSyntheticBase(entry, context(suiteRepo, [{ id: 'T1', file: targetFile }]));

  try {
    assert.equal(syn.rootRelPath, rootRelPath);
    assert.notEqual(run(repo, ['diff', `${syn.root}...${String(syn.tip)}`, '--stat']), '');
    assert.equal(run(repo, ['diff', '--name-only', `${syn.root}...${String(syn.tip)}`]), rootRelPath);
    assert.equal(run(repo, ['ls-tree', '-r', '--name-only', String(syn.tip)]), rootRelPath);
    assert.equal(syn.armCwd, armSubdir === '' ? syn.worktree : join(String(syn.worktree), armSubdir));
  } finally {
    syn.teardown();
  }

  assert.equal(run(repo, ['status', '--porcelain']), '');
  assert.equal(run(repo, ['branch', '--list', 'review-*']), '');
  assert.doesNotMatch(run(repo, ['worktree', 'list']), /tddux-review-wt-/);
}

test('an nx-like target at a nested path gets a review branch scoped to that path', () => {
  const repo = scratchRepo({
    'packages/eslint-plugin/src/rules/enforce-module-boundaries.ts': 'export function run() {}\n',
    'packages/eslint-plugin/src/index.ts': 'export {};\n',
    'nx.json': '{}\n',
  });
  const target = 'packages/eslint-plugin/src/rules/enforce-module-boundaries.ts';

  checkReviewBranch(repo, repo, target, target, '');
});

test('a kata-like suite in a subfolder gets the folder prefix and an arm cwd inside the worktree copy', () => {
  const repo = scratchRepo({ 'TypeScript/app/gilded-rose.ts': 'export class GildedRose {}\n', 'README.md': 'kata\n' });

  checkReviewBranch(repo, join(repo, 'TypeScript'), 'app/gilded-rose.ts', 'TypeScript/app/gilded-rose.ts', 'TypeScript');
});

test('a dry run builds only the loose root commit and no branch or worktree', () => {
  const repo = scratchRepo({ 'target.ts': 'export const a = 1;\n' });
  const syn = buildSyntheticBase(entry, context(repo, [{ id: 'T1', file: 'target.ts' }]), { dryRun: true });

  assert.deepEqual([syn.tip, syn.tree, syn.armCwd, syn.worktree], [null, null, null, null]);
  assert.equal(run(repo, ['cat-file', '-t', syn.root]), 'commit');
  assert.equal(run(repo, ['ls-tree', syn.root]), '');
  assert.equal(run(repo, ['branch', '--list', 'review-*']), '');
  assert.equal(run(repo, ['status', '--porcelain']), '');
  syn.teardown();
});

test('a target with no file, or no such target, throws before git runs', () => {
  const missing = join(tmpdir(), 'tddux-synthetic-never-created');
  const message = '--synthetic-base: target T1 has no file in targets.json (prompt p1)';

  assert.throws(() => buildSyntheticBase(entry, context(missing, [{ id: 'T1', file: null }])), { message });
  assert.throws(() => buildSyntheticBase(entry, context(missing, [])), { message });
});

test('git returns the result of a command, failing or not, and passes extra environment variables', () => {
  const repo = scratchRepo({ 'a.ts': '' });

  assert.equal(git(repo, ['rev-parse', '--is-inside-work-tree']).stdout, 'true\n');
  assert.equal(git(repo, ['rev-parse', 'no-such-ref']).status, 128);
  assert.equal(git(repo, ['var', 'GIT_AUTHOR_IDENT'], { GIT_AUTHOR_NAME: 'env name' }).stdout.startsWith('env name '), true);
});

test('gitOk returns the untrimmed stdout and throws naming the step, its exit and its trimmed stderr', () => {
  const repo = scratchRepo({ 'a.ts': '' });
  const missing = join(repo, 'never-created');
  const stderr = String(spawnSync('git', ['rev-parse', 'no-such-ref'], { cwd: repo, encoding: 'utf8' }).stderr);

  assert.equal(gitOk(repo, ['rev-parse', '--is-inside-work-tree']), 'true\n');
  assert.equal(gitOk(repo, ['var', 'GIT_AUTHOR_IDENT'], { GIT_AUTHOR_NAME: 'env name' }).startsWith('env name '), true);
  assert.notEqual(stderr.trim(), '');
  assert.throws(() => gitOk(repo, ['rev-parse', 'no-such-ref']), {
    message: `git rev-parse no-such-ref failed (exit 128) in ${repo}: ${stderr.trim()}`,
  });
  assert.throws(() => gitOk(missing, ['status']), { message: `git status failed (exit null) in ${missing}: ` });
});

test('every git child process gets the environment, the extra variables, a 64 MiB buffer and a hidden window', () => {
  assert.deepEqual(gitSpawnOptions('w', { GIT_X: '1' }), {
    cwd: 'w',
    env: { ...process.env, GIT_X: '1' },
    encoding: 'utf8',
    maxBuffer: 67108864,
    windowsHide: true,
  });
});

test('the review commits carry their messages and the temp index is deleted', () => {
  const repo = scratchRepo({ 'target.ts': 'export const a = 1;\n' });
  const syn = buildSyntheticBase(entry, context(repo, [{ id: 'T1', file: 'target.ts' }]));

  try {
    assert.equal(run(repo, ['log', '-1', '--format=%B', syn.root]), 'review base: empty');
    assert.equal(run(repo, ['log', '-1', '--format=%B', String(syn.tip)]), 'target under review');
    assert.deepEqual(
      readdirSync(tmpdir()).filter((name) => name.startsWith(`tddux-review-index-${process.pid}-`)),
      [],
    );
  } finally {
    syn.teardown();
  }
});

test('a suite two folders below the git root keeps both folders in the target path and the arm cwd', () => {
  const repo = scratchRepo({ 'a/b/t.ts': 'export const t = 1;\n' });

  checkReviewBranch(repo, join(repo, 'a', 'b'), 't.ts', 'a/b/t.ts', join('a', 'b'));
});

test('teardown also removes a review worktree whose folder is already gone', () => {
  const repo = scratchRepo({ 'target.ts': '' });
  const syn = buildSyntheticBase(entry, context(repo, [{ id: 'T1', file: 'target.ts' }]));

  rmSync(String(syn.worktree), { recursive: true, force: true });
  syn.teardown();
  assert.doesNotMatch(run(repo, ['worktree', 'list']), /tddux-review-wt-/);
  assert.equal(run(repo, ['branch', '--list', 'review-*']), '');
});

test('a review branch name on the protected list is refused before any commit is made', (t) => {
  const repo = scratchRepo({ 'target.ts': '' });
  const branchName = `review-T1-${process.pid}-1234`;

  t.mock.timers.enable({ apis: ['Date'], now: 1234 });
  assert.throws(() => buildSyntheticBase(entry, { ...context(repo, [{ id: 'T1', file: 'target.ts' }]), protectedBranches: [branchName] }), {
    message: `--synthetic-base refuses to build on a protected branch name '${branchName}'`,
  });
  assert.equal(run(repo, ['rev-list', '--all', '--count']), '1');
});
