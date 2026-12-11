// Staging: a packaged copy of the plugin at one commit, from `git archive`, and beside it the same plugin with
// every committed plugin-eval case flattened under evals/<case>/, which is where `claude plugin eval` reads cases.
// Nothing is read from the plugin's working tree. Repository-only; nothing here ships with the plugin.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { win32 } from 'node:path';
import { suiteSchema } from './cases.ts';
import { parseJson } from './guards.ts';
import { stageDir } from './run-set.ts';

export interface GitResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

export function gitIn(repo: string, args: readonly string[]): GitResult {
  // Stryker disable next-line MuirProteusJsNumericLiteral: a factor one higher or lower moves the 256 MiB output limit by less than 1 MiB, and no git output the harness reads comes near it
  // Stryker disable next-line BooleanLiteral: windowsHide only hides a console window on Windows; git's status and output are the same
  const result = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, windowsHide: true });

  return { status: result.status, stdout: result.stdout ?? '', stderr: result.stderr ?? '' };
}

// Gives back git's trimmed output, or throws with its error text.
export function git(repo: string, args: readonly string[]): string {
  const result = gitIn(repo, args);

  if (result.status !== 0) {
    throw new Error(`git ${args.join(' ')} in ${repo} exited ${String(result.status)}: ${result.stderr.trim()}`);
  }

  return result.stdout.trim();
}

export function resolveCommit(repo: string, ref: string): string {
  const result = gitIn(repo, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);

  if (result.status !== 0) {
    throw new Error(`${ref} names no commit in ${repo}`);
  }

  return result.stdout.trim();
}

// The one folder under <sha>:plugins, whatever its name, so a commit on either side of a plugin-folder rename stages
// from the same code. A commit without exactly one such folder is refused rather than guessed at.
export function pluginDir(repo: string, sha: string): string {
  // A failed ls-tree prints nothing on stdout, so a commit without plugins/ counts 0 folders.
  const names = gitIn(repo, ['ls-tree', '--name-only', '-d', `${sha}:plugins`]).stdout.split('\n').filter((name) => name !== '');
  const [name, ...others] = names;

  if (name === undefined || others.length > 0) {
    throw new Error(`${sha} has ${String(names.length)} plugin folders under plugins/; staging needs exactly one`);
  }

  return `plugins/${name}`;
}

export function pluginTree(repo: string, sha: string): string {
  return git(repo, ['rev-parse', `${sha}:${pluginDir(repo, sha)}`]);
}

// The committed trees of the two case roots, `<evals/tddux>+<evals/tddux-apply>` (`none` for a root HEAD lacks), or
// `none` when HEAD has neither. Run sets under evals/results stay out, so committing one never changes a run's cases.
export function casesTree(repo: string): string {
  const trees = ['evals/tddux', 'evals/tddux-apply'].map((root) => {
    const result = gitIn(repo, ['rev-parse', '--verify', '--quiet', `HEAD:${root}`]);

    return result.status === 0 ? result.stdout.trim() : 'none';
  });

  return trees.every((tree) => tree === 'none') ? 'none' : trees.join('+');
}

// Git Bash's GNU tar reads `C:` in a path as a remote host, so Windows uses its own tar.
export function tarCommand(platform: NodeJS.Platform, env: NodeJS.ProcessEnv): string {
  return platform === 'win32' ? win32.join(env['SystemRoot'] ?? 'C:/Windows', 'System32/tar.exe') : 'tar';
}

export function extractTar(tarFile: string, dest: string): void {
  const tar = tarCommand(process.platform, process.env);
  mkdirSync(dest, { recursive: true });
  // Stryker disable next-line BooleanLiteral: windowsHide only hides a console window on Windows; tar's status and output are the same
  const result = spawnSync(tar, ['-xf', tarFile, '-C', dest], { encoding: 'utf8', windowsHide: true });

  if (result.status !== 0) {
    throw new Error(`${tar} -xf ${tarFile} exited ${String(result.status)}: ${(result.stderr ?? '').trim()}`);
  }
}

// Unpacks `git archive <treeish>` into dest.
export function archiveInto(repo: string, treeish: string, dest: string, scratch: string): void {
  const tarFile = `${scratch}.tar`;
  git(repo, ['archive', '--format=tar', '-o', tarFile, treeish]);

  try {
    extractTar(tarFile, dest);
  } finally {
    // git archive wrote the file before the try, so it is always there.
    rmSync(tarFile);
  }
}

function exists(repo: string, treeish: string): boolean {
  return gitIn(repo, ['rev-parse', '--verify', '--quiet', treeish]).status === 0;
}

// The committed plugin-eval suites under evals/tddux at HEAD, read from git rather than the working tree.
function committedPluginEvalSuites(repo: string): string[] {
  if (!exists(repo, 'HEAD:evals/tddux')) {
    return [];
  }

  return git(repo, ['ls-tree', '--name-only', 'HEAD:evals/tddux'])
    .split('\n')
    .filter((name) => exists(repo, `HEAD:evals/tddux/${name}/suite.json`))
    .filter((name) => {
      const path = `HEAD:evals/tddux/${name}/suite.json`;

      return parseJson(git(repo, ['show', path]), suiteSchema.nullable().catch(null), path)?.backend === 'plugin-eval';
    });
}

// Each committed cases tree gets its own case target beside plugin/, so a process running plugin-eval cases from one
// tree never sees them replaced by another process staging a later tree.
export function caseTarget(stageRoot: string, ref: string, cases: string): string {
  return `${stageDir(stageRoot, ref)}/tddux-${createHash('sha256').update(cases).digest('hex').slice(0, 12)}`;
}

function caseNames(target: string): string[] {
  const evals = `${target}/evals`;

  return existsSync(evals)
    ? readdirSync(evals, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort()
    : [];
}

// Copies plugin/ and every committed plugin-eval case into <target>.tmp-<pid>, then renames it into place; a target
// another process renamed into place first is kept and this copy dropped.
export function buildCaseTarget(repo: string, dir: string, target: string): void {
  const tmp = `${target}.tmp-${String(process.pid)}`;
  rmSync(tmp, { recursive: true, force: true });
  cpSync(`${dir}/plugin`, tmp, { recursive: true });
  const scratch = mkdtempSync(`${dir}/suites-`);
  const cases = new Set<string>();

  try {
    for (const suite of committedPluginEvalSuites(repo)) {
      const unpacked = `${scratch}/${suite}`;
      archiveInto(repo, `HEAD:evals/tddux/${suite}`, unpacked, unpacked);
      const names = readdirSync(unpacked, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && existsSync(`${unpacked}/${entry.name}/prompt.md`))
        .map((entry) => entry.name);

      for (const name of names) {
        if (cases.has(name)) {
          throw new Error(`two committed cases are named ${name}; case names must be unique across plugin-eval suites`);
        }

        cases.add(name);
        mkdirSync(`${tmp}/evals`, { recursive: true });
        renameSync(`${unpacked}/${name}`, `${tmp}/evals/${name}`);
      }
    }
  } catch (error) {
    rmSync(tmp, { recursive: true });

    throw error;
  } finally {
    rmSync(scratch, { recursive: true });
  }

  try {
    renameSync(tmp, target);
  } catch (error) {
    rmSync(tmp, { recursive: true });

    if (!existsSync(target)) {
      throw error;
    }
  }
}

// Archives the commit's plugin folder into <dir>.tmp-<pid>/plugin, then renames it to <dir>/plugin; a copy another
// process renamed into place first is kept and this one dropped.
export function buildPlugin(repo: string, dir: string, sha: string, folder: string): void {
  const tmp = `${dir}.tmp-${String(process.pid)}`;
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });

  try {
    archiveInto(repo, `${sha}:${folder}`, `${tmp}/plugin`, `${tmp}/plugin`);
    mkdirSync(dir, { recursive: true });
    renameSync(`${tmp}/plugin`, `${dir}/plugin`);
  } catch (error) {
    // Kept without comparing contents: <dir> is named by the first 12 hex of a full sha, so a copy of another commit
    // needs a 48-bit prefix collision.
    if (!existsSync(`${dir}/plugin`)) {
      throw error;
    }
  } finally {
    rmSync(tmp, { recursive: true });
  }
}

export interface StagedRef {
  readonly sha: string;
  readonly pluginTree: string;
  readonly casesTree: string;
  readonly cases: readonly string[];
  // The `claude plugin eval` target: plugin/ plus the committed plugin-eval cases of casesTree.
  readonly target: string;
}

// Builds plugin/ once per commit, and the case target of HEAD's committed cases tree once per tree.
export function stageRef(repo: string, stageRoot: string, sha: string): StagedRef {
  const dir = stageDir(stageRoot, sha);
  const folder = pluginDir(repo, sha);
  const plugin = git(repo, ['rev-parse', `${sha}:${folder}`]);

  if (!existsSync(`${dir}/plugin`)) {
    buildPlugin(repo, dir, sha, folder);
  }

  const cases = casesTree(repo);
  const target = caseTarget(stageRoot, sha, cases);

  if (!existsSync(target)) {
    buildCaseTarget(repo, dir, target);
  }

  return { sha, pluginTree: plugin, casesTree: cases, cases: caseNames(target), target };
}
