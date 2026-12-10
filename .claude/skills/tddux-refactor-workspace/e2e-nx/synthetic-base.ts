// The runner's git child processes, and the equal-input review branch the code_review arm diffs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import type { SpawnSyncReturns } from 'node:child_process';

import type { PromptEntry, Suite } from './suite.ts';

export interface GitOptions {
  readonly mustSucceed?: boolean;
  readonly env?: Readonly<Record<string, string>>;
}

// Run a git command in a given working dir (the throwaway apply branch). Used by apply mode for
// pristine reset + diff capture; runs as the runner's own child process, so it is not gated by the
// Claude Code permission classifier.
export function git(cwd: string, gitArgs: readonly string[], { mustSucceed = false, env }: GitOptions = {}): SpawnSyncReturns<string> {
  const r = spawnSync('git', gitArgs, {
    cwd,
    env: env ? { ...process.env, ...env } : process.env,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });

  // A silently-failed reset/clean leaves run k's edits in the tree so run k+1 stacks on top -- the
  // k samples stop being independent and changed_files becomes cumulative garbage.
  if (mustSucceed && r.status !== 0) {
    throw new Error(`git ${gitArgs.join(' ')} failed (exit ${String(r.status)}) in ${cwd}: ${(r.stderr || '').trim()}`);
  }

  return r;
}

export interface SyntheticBase {
  readonly root: string;
  readonly gitRoot: string;
  readonly rootRelPath: string;
  readonly prefix: string;
  readonly branchName: string;
  readonly tip: string | null;
  readonly tree: string | null;
  readonly armCwd: string | null;
  readonly worktree: string | null;
  readonly teardown: () => void;
}

export type SuiteContext = Pick<Suite, 'repo' | 'applyBase' | 'targetsById' | 'protectedBranches'>;

// Universal empty-tree object -> a real empty-root commit (the fixed point). The empty TREE itself
// is NOT usable as code-review's fixed point (three-dot diff exits 128).
const emptyTree = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';

// Equal-input baseline for one target: a throwaway `review-<target>` branch whose tip adds ONLY the
// target file (from the pristine applyBase, NOT HEAD) on top of an empty-root commit. code-review's
// fixed point is that empty ROOT, so `git diff ROOT...TIP` is exactly the whole target file
// (three-dot, on code-review's documented grain). Runs as the runner's own ungated git child. dryRun
// builds only the loose ROOT commit (for command composition) and touches no branch/worktree, so the
// borrowed repo stays git-status clean. Returns a finally-style teardown.
export function buildSyntheticBase(
  promptEntry: PromptEntry,
  suiteCtx: SuiteContext,
  { dryRun = false }: { readonly dryRun?: boolean } = {},
): SyntheticBase {
  const { repo, applyBase, targetsById, protectedBranches } = suiteCtx;
  const target = targetsById.get(promptEntry.target);

  if (!target || !target.file) {
    throw new Error(`--synthetic-base: target ${promptEntry.target} has no file in targets.json (prompt ${promptEntry.id})`);
  }

  // The suite repo may be a subdir of the git root (kata: TypeScript/). Run every plumbing step from
  // the git root with a ROOT-relative target path; the arm cwd gets the subdir back.
  const gitRoot = (git(repo, ['rev-parse', '--show-toplevel'], { mustSucceed: true }).stdout || '').trim();
  const rel = path.relative(path.resolve(gitRoot), path.resolve(repo)).split(path.sep).join('/');
  const prefix = rel ? `${rel}/` : '';
  const rootRelPath = prefix + target.file;

  // Process-unique (same token the worktree path uses below) so concurrent same-target runs never
  // collide on the branch name. Still starts with `review-` so a `review-*` glob finds leftovers.
  const branchName = `review-${promptEntry.target}-${process.pid}-${Date.now()}`;

  if (protectedBranches.includes(branchName)) {
    throw new Error(`--synthetic-base refuses to build on a protected branch name '${branchName}'`);
  }

  const root = (git(gitRoot, ['commit-tree', emptyTree, '-m', 'review base: empty'], { mustSucceed: true }).stdout || '').trim();

  if (dryRun) {
    return { root, gitRoot, rootRelPath, prefix, branchName, tip: null, tree: null, armCwd: null, worktree: null, teardown: () => {} };
  }

  // Build a tree holding ONLY the target path, from the pristine applyBase blob, via a throwaway index
  // (never touches the working tree). Scoping to one path keeps code-review reviewing the same file
  // tddux-refactor scans, not the whole repo.
  const idxFile = path.join(os.tmpdir(), `tddux-review-index-${process.pid}-${Date.now()}`);
  const blob = (git(gitRoot, ['rev-parse', `${String(applyBase)}:${rootRelPath}`], { mustSucceed: true }).stdout || '').trim();
  const idxEnv = { GIT_INDEX_FILE: idxFile };
  git(gitRoot, ['read-tree', '--empty'], { mustSucceed: true, env: idxEnv });
  git(gitRoot, ['update-index', '--add', '--cacheinfo', `100644,${blob},${rootRelPath}`], { mustSucceed: true, env: idxEnv });
  const tree = (git(gitRoot, ['write-tree'], { mustSucceed: true, env: idxEnv }).stdout || '').trim();

  try {
    fs.rmSync(idxFile, { force: true });
  } catch {
    // best-effort; the temp index lives outside the repo and is harmless if it lingers
  }

  const tip = (git(gitRoot, ['commit-tree', tree, '-p', root, '-m', 'target under review'], { mustSucceed: true }).stdout || '').trim();
  git(gitRoot, ['branch', branchName, tip], { mustSucceed: true });

  const worktree = path.join(os.tmpdir(), `tddux-review-wt-${promptEntry.target}-${process.pid}-${Date.now()}`);
  git(gitRoot, ['worktree', 'add', worktree, branchName], { mustSucceed: true });

  // The arm cwd is the worktree's copy of the suite subdir, so tddux-refactor resolves the subdir-relative
  // target the prompt names (e.g. kata app/gilded-rose.ts) and code-review diffs ROOT...HEAD there.
  const armCwd = prefix ? path.join(worktree, prefix.replace(/\/$/, '')) : worktree;

  const teardown = (): void => {
    git(gitRoot, ['worktree', 'remove', '--force', worktree]);
    git(gitRoot, ['worktree', 'prune']);
    git(gitRoot, ['branch', '-D', branchName]);
  };

  return { root, gitRoot, rootRelPath, prefix, branchName, tip, tree, armCwd, worktree, teardown };
}
