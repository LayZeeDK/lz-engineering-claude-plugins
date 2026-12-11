// Slim run templates: a kata at a pinned commit with its toolchain installed from a sha256-checked
// lockfile, optionally given overlays (copied in order, before the arm) and armed (an approvals snapshot written and
// proved), committed as one git repository. Each slim run starts in a fresh copy of one. Repository-only; nothing here ships with the plugin.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix, sep, win32 } from 'node:path';
import { assertName, errorMessage, isRecord, readJson } from './guards.ts';
import { forwardSlashes } from './run-set.ts';
import { archiveInto, git, gitIn } from './stage.ts';

export interface Recipe {
  readonly clone: string;
  readonly commit: string;
  // null: the repository root, so the whole commit is the template.
  readonly subdir: string | null;
  // `from`: the lockfile is committed below evals/tddux-apply in this repository and copied to `path` in the checkout
  // (for a kata whose own lockfile npm cannot install). Absent: the clone holds it at `path`.
  readonly lockfile: { readonly path: string; readonly sha256: string; readonly from?: string };
  readonly arm: { readonly spec: string; readonly snapshot: string; readonly blob: string } | null;
  // A list is copied in order, a later folder replacing an earlier one's file at the same path.
  readonly overlay: string | readonly string[] | null;
  readonly red: { readonly spec: string } | null;
  // A package script `npm run` starts after npm ci. Absent keys stay absent, so a recipe without them keeps its
  // template folder name.
  readonly build?: string;
  // true: make a pnpm project an npm one (see npmProject). Absent like build.
  readonly npm?: true;
  // true: the build proves every vitest test passes apart from the red spec's. Absent like build.
  readonly green?: true;
}

const segment = /^[A-Za-z0-9._-]+$/;

// A path relative to the clone or the template: forward slashes, no drive, no `.` or `..` segment.
function relativePath(value: unknown, what: string): string {
  if (typeof value !== 'string' || !value.split('/').every((part) => segment.test(part) && part !== '.' && part !== '..')) {
    throw new Error(`${what} must be a relative path of plain names, not ${JSON.stringify(value)}`);
  }

  return value;
}

function hex(value: unknown, length: number, what: string): string {
  if (typeof value !== 'string' || !new RegExp(`^[0-9a-f]{${String(length)}}$`).test(value)) {
    throw new Error(`${what} must be ${String(length)} lowercase hex digits`);
  }

  return value;
}

function only(value: unknown, keys: readonly string[], what: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new Error(`${what} must be a JSON object`);
  }

  const unknown = Object.keys(value).filter((key) => !keys.includes(key));

  if (unknown.length > 0) {
    throw new Error(`${what}: unknown keys ${unknown.join(', ')}`);
  }

  return value;
}

function buildOf(value: unknown, what: string): string {
  if (typeof value !== 'string' || !/^[a-z0-9][a-z0-9:._-]*$/i.test(value)) {
    throw new Error(`${what} build must be a package script name`);
  }

  return value;
}

// A string stays a string, so an existing recipe keeps its JSON and its template folder name.
function overlayOf(value: unknown, what: string): string | readonly string[] | null {
  if (value === null) {
    return null;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      throw new Error(`${what} must be a relative path or a non-empty list of them`);
    }

    return value.map((entry) => relativePath(entry, what));
  }

  return relativePath(value, what);
}

function recipe(value: unknown, what: string): Recipe {
  const fields = only(value, ['clone', 'commit', 'subdir', 'lockfile', 'arm', 'overlay', 'red', 'build', 'npm', 'green'], what);

  for (const flag of ['npm', 'green']) {
    if (fields[flag] !== undefined && fields[flag] !== true) {
      throw new Error(`${what} ${flag} must be true or absent`);
    }
  }

  const lockfile = only(fields['lockfile'], ['path', 'sha256', 'from'], `${what} lockfile`);
  const arm = fields['arm'] ?? null;
  const red = fields['red'] ?? null;
  const overlay = fields['overlay'] ?? null;
  const clone = relativePath(fields['clone'], `${what} clone`);

  if (clone.split('/').length !== 2) {
    throw new Error(`${what} clone must be <org>/<repo> below _TDDUX_INTERNAL_EVAL_CLONES`);
  }

  const armFields = arm === null ? null : only(arm, ['spec', 'snapshot', 'blob'], `${what} arm`);
  const redFields = red === null ? null : only(red, ['spec'], `${what} red`);

  // Key order is fixed here, so the recipe hash in the template folder name is stable.
  return {
    clone,
    commit: hex(fields['commit'], 40, `${what} commit`),
    subdir: fields['subdir'] === null ? null : relativePath(fields['subdir'], `${what} subdir`),
    lockfile: {
      path: relativePath(lockfile['path'], `${what} lockfile path`),
      sha256: hex(lockfile['sha256'], 64, `${what} lockfile sha256`),
      ...(lockfile['from'] === undefined ? {} : { from: relativePath(lockfile['from'], `${what} lockfile from`) }),
    },
    arm:
      armFields === null
        ? null
        : {
            spec: relativePath(armFields['spec'], `${what} arm spec`),
            snapshot: relativePath(armFields['snapshot'], `${what} arm snapshot`),
            blob: hex(armFields['blob'], 40, `${what} arm blob`),
          },
    overlay: overlayOf(overlay, `${what} overlay`),
    red: redFields === null ? null : { spec: relativePath(redFields['spec'], `${what} red spec`) },
    ...(fields['build'] === undefined ? {} : { build: buildOf(fields['build'], what) }),
    ...(fields['npm'] === true ? { npm: true } : {}),
    ...(fields['green'] === true ? { green: true } : {}),
  };
}

// A pnpm project's scripts call `pnpm <script>` and its pnpm files point a session at pnpm, which a run's allow list
// does not grant. The template drops those files and has every script call `npm run <script>` instead.
function npmProject(dir: string): void {
  rmSync(`${dir}/pnpm-lock.yaml`, { force: true });
  rmSync(`${dir}/pnpm-workspace.yaml`, { force: true });
  const file = `${dir}/package.json`;
  const manifest = readJson(file);

  if (!isRecord(manifest)) {
    throw new Error(`${file} is not a JSON object`);
  }

  const scripts = manifest['scripts'];

  if (isRecord(scripts)) {
    for (const [name, command] of Object.entries(scripts)) {
      if (typeof command === 'string') {
        scripts[name] = command.replace(/(^|[\s&|;(])pnpm (?=[a-z])/g, '$1npm run ');
      }
    }
  }

  writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);
}

export function templatesFile(repo: string): string {
  return `${repo}/evals/tddux-apply/templates.json`;
}

export function readTemplates(repo: string): Map<string, Recipe> {
  const file = templatesFile(repo);
  const value = readJson(file);

  if (!isRecord(value)) {
    throw new Error(`${file} is not a JSON object`);
  }

  return new Map(Object.entries(value).map(([name, entry]) => [assertName('template', name), recipe(entry, `${file} ${name}`)]));
}

function sha256(text: string | Buffer): string {
  return createHash('sha256').update(text).digest('hex');
}

export function templateDir(slimRoot: string, name: string, template: Recipe): string {
  return `${slimRoot}/templates/${name}-${template.commit.slice(0, 12)}-${sha256(JSON.stringify(template)).slice(0, 8)}`;
}

// Inside .git, so a copy carries it without git status or the session seeing an untracked file.
function markerOf(dir: string): string {
  return `${dir}/.git/template.json`;
}

export interface TestRun {
  readonly status: number | null;
  // The end of the runner's output, for the error when a run goes wrong.
  readonly output: string;
}

// The install and the test runs, replaceable so the unit tests stay offline.
export interface Toolchain {
  readonly install: (dir: string) => void;
  readonly vitest: (dir: string, args: readonly string[]) => TestRun;
  // Starts a package script in dir (`npm run <script>`).
  readonly run: (dir: string, script: string) => TestRun;
}

// What third-party code a run starts gets: PATH, SystemRoot (Windows needs it to start a program), the given HOME and
// TMPDIR, and none of the harness's secrets such as API keys and tokens.
export function cleanEnv(env: NodeJS.ProcessEnv, home: string): NodeJS.ProcessEnv {
  const find = (wanted: string): string | undefined => env[Object.keys(env).find((name) => name.toUpperCase() === wanted) ?? wanted];
  const systemRoot = find('SYSTEMROOT');

  return {
    PATH: find('PATH') ?? '',
    HOME: home,
    TMPDIR: tmpdir(),
    ...(systemRoot === undefined ? {} : { SystemRoot: systemRoot }),
  };
}

// The child's environment with <dir>/node_modules/.bin first on its PATH, as `npx` gives a script: the kata's
// approvals spec starts `ts-node` by name. Windows spells the variable Path, so the existing key is kept.
export function withLocalBin(dir: string, env: NodeJS.ProcessEnv, platform: NodeJS.Platform = process.platform): NodeJS.ProcessEnv {
  const key = Object.keys(env).find((name) => name.toUpperCase() === 'PATH') ?? 'PATH';
  const separator = platform === 'win32' ? ';' : ':';
  const bin = join(dir, 'node_modules', '.bin');

  return { ...env, [key]: env[key] === undefined || env[key] === '' ? bin : `${bin}${separator}${env[key]}` };
}

export function npmCliPath(execPath: string, platform: NodeJS.Platform): string {
  if (platform === 'win32') {
    return win32.join(win32.dirname(execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  }

  return posix.join(posix.dirname(posix.dirname(execPath)), 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js');
}

// A .cmd shim cannot be spawned without a shell, so npm runs as its own script under this Node.js.
const npmCli = npmCliPath(process.execPath, process.platform);

// Stryker disable all: starts real npm and vitest processes, in the tests too (eval.test.ts runs eval.ts with this toolchain)
export const kataToolchain: Toolchain = {
  install: (dir) => {
    const result = spawnSync(process.execPath, [npmCli, 'ci', '--ignore-scripts', '--no-audit', '--no-fund'], {
      cwd: dir,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      windowsHide: true,
    });

    if (result.status !== 0) {
      throw new Error(`npm ci in ${dir} exited ${String(result.status)}: ${(result.stderr ?? '').slice(-1500)}`);
    }
  },
  vitest: (dir, args) => {
    const home = mkdtempSync(join(tmpdir(), 'tddux-eval-home-'));
    const result = spawnSync(process.execPath, ['node_modules/vitest/vitest.mjs', ...args], {
      cwd: dir,
      env: withLocalBin(dir, cleanEnv(process.env, home)),
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      windowsHide: true,
    });
    rmSync(home, { recursive: true, force: true });

    return { status: result.status, output: `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`.slice(-2000) };
  },
  // The package's own script is third-party code, so it gets the clean environment the test runs get.
  run: (dir, script) => {
    const home = mkdtempSync(join(tmpdir(), 'tddux-eval-home-'));
    const result = spawnSync(process.execPath, [npmCli, 'run', script], {
      cwd: dir,
      env: withLocalBin(dir, cleanEnv(process.env, home)),
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      windowsHide: true,
    });
    rmSync(home, { recursive: true, force: true });

    return { status: result.status, output: `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`.slice(-2000) };
  },
};
// Stryker restore all

function arm(dir: string, template: Recipe, toolchain: Toolchain): void {
  if (template.arm === null) {
    return;
  }

  // The update flag is explicit and --ci is never passed: CI mode refuses to write a new snapshot.
  const wrote = toolchain.vitest(dir, ['run', template.arm.spec, '-u']);

  if (wrote.status !== 0) {
    throw new Error(`arming ${template.arm.spec} failed: the update run exited ${String(wrote.status)}:\n${wrote.output}`);
  }

  const proved = toolchain.vitest(dir, ['run', template.arm.spec]);

  if (proved.status !== 0) {
    throw new Error(`arming ${template.arm.spec} failed: the plain re-run exited ${String(proved.status)}:\n${proved.output}`);
  }

  const blob = git(dir, ['hash-object', template.arm.snapshot]);

  if (blob !== template.arm.blob) {
    throw new Error(`the armed snapshot ${template.arm.snapshot} is blob ${blob}, not ${template.arm.blob}`);
  }
}

// The red spec must fail on an assertion: at least one failed test, and no failed file without tests (which is a
// compile or collection error, not a red test).
function proveRed(dir: string, template: Recipe, toolchain: Toolchain): void {
  if (template.red === null) {
    return;
  }

  const report = `${dirname(dir)}/red-${String(process.pid)}.json`;

  try {
    const { status } = toolchain.vitest(dir, ['run', template.red.spec, '--reporter=json', `--outputFile=${report}`]);
    const json = existsSync(report) ? readJson(report) : null;
    const failed = isRecord(json) && typeof json['numFailedTests'] === 'number' ? json['numFailedTests'] : 0;
    const broken =
      isRecord(json) && Array.isArray(json['testResults'])
        ? json['testResults'].filter(
            (file) => isRecord(file) && file['status'] === 'failed' && (!Array.isArray(file['assertionResults']) || file['assertionResults'].length === 0),
          ).length
        : 0;

    if (status === 0 || failed < 1 || broken > 0) {
      throw new Error(`${template.red.spec} is not red on an assertion: exit ${String(status)}, ${String(failed)} failed tests, ${String(broken)} files failed without tests`);
    }
  } finally {
    rmSync(report, { force: true });
  }
}

// The overlays' committed trees are part of the key, so a folder built from older overlay content is rebuilt; a marker
// without them is a template with no overlay.
// The whole vitest suite passes apart from the red spec: every failed file is the red spec.
function proveGreen(dir: string, name: string, template: Recipe, toolchain: Toolchain): void {
  if (template.green !== true) {
    return;
  }

  const report = `${dirname(dir)}/green-${String(process.pid)}.json`;

  try {
    const { status, output } = toolchain.vitest(dir, ['run', '--reporter=json', `--outputFile=${report}`]);
    const json = existsSync(report) ? readJson(report) : null;

    if (!isRecord(json) || !Array.isArray(json['testResults'])) {
      throw new Error(`${name}: the vitest suite wrote no JSON report (exit ${String(status)}):\n${output}`);
    }

    const red = template.red === null ? null : `/${template.red.spec}`;
    const failed = json['testResults']
      .filter((file) => !isRecord(file) || file['status'] !== 'passed')
      .map((file) => (isRecord(file) && typeof file['name'] === 'string' ? forwardSlashes(file['name']) : String(file)))
      .filter((file) => red === null || !file.endsWith(red));

    if (failed.length > 0) {
      const apart = template.red === null ? '' : ` apart from ${template.red.spec}`;
      throw new Error(`${name} is not green${apart}: ${failed.join(', ')} failed`);
    }
  } finally {
    rmSync(report, { force: true });
  }
}

function sameRecipe(dir: string, template: Recipe, overlayTrees: readonly string[]): boolean {
  const marker = markerOf(dir);
  const value = existsSync(marker) ? readJson(marker) : null;

  return (
    isRecord(value) &&
    JSON.stringify(value['recipe']) === JSON.stringify(template) &&
    JSON.stringify(value['overlayTrees'] ?? []) === JSON.stringify(overlayTrees)
  );
}

// Builds the template once in <dir>.tmp-<pid> and renames it into place, so a template folder exists only when
// complete; a folder already built from the same recipe and overlay trees is reused as it is. The folder name hashes
// only the recipe, so a changed overlay rebuilds the folder in place.
export function buildTemplate(
  repo: string,
  slimRoot: string,
  clonesRoot: string,
  name: string,
  toolchain: Toolchain = kataToolchain,
): string {
  const template = readTemplates(repo).get(name);

  if (template === undefined) {
    throw new Error(`${templatesFile(repo)} has no template ${name}`);
  }

  const overlays = (template.overlay === null ? [] : [template.overlay].flat()).map((folder) => `evals/tddux-apply/${folder}`);
  const overlayTrees = overlays.map((overlay) => {
    const tree = gitIn(repo, ['rev-parse', '--verify', '--quiet', `HEAD:${overlay}`]);

    if (tree.status !== 0) {
      throw new Error(`${name}: overlay missing: commit ${overlay}`);
    }

    return tree.stdout.trim();
  });
  const dir = templateDir(slimRoot, name, template);

  if (sameRecipe(dir, template, overlayTrees)) {
    return dir;
  }

  const clone = `${clonesRoot}/${template.clone}`;

  if (gitIn(clone, ['cat-file', '-e', `${template.commit}^{commit}`]).status !== 0) {
    throw new Error(`fetch ${template.commit} into ${clone}`);
  }

  const { subdir } = template;
  const prefix = subdir === null ? '' : `${subdir}/`;

  if (!template.lockfile.path.startsWith(prefix)) {
    throw new Error(`${name}: the lockfile ${template.lockfile.path} is not below ${String(subdir)}`);
  }

  // Read from HEAD, as the overlay is, so the bytes are the committed ones whatever the working tree holds.
  const committedLock = template.lockfile.from === undefined ? null : `evals/tddux-apply/${template.lockfile.from}`;
  const committedText = committedLock === null ? null : gitIn(repo, ['cat-file', 'blob', `HEAD:${committedLock}`]);

  if (committedText !== null && committedText.status !== 0) {
    throw new Error(`${name}: lockfile missing: commit ${String(committedLock)}`);
  }

  const tmp = `${dir}.tmp-${String(process.pid)}`;
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });

  try {
    archiveInto(clone, subdir === null ? template.commit : `${template.commit}:${subdir}`, tmp, tmp);
    const lockfile = `${tmp}/${template.lockfile.path.slice(prefix.length)}`;

    if (committedText === null) {
      copyFileSync(`${clone}/${template.lockfile.path}`, lockfile);
    } else {
      writeFileSync(lockfile, committedText.stdout);
    }

    const lockHash = sha256(readFileSync(lockfile));

    if (lockHash !== template.lockfile.sha256) {
      const source = committedLock ?? `${clone}/${template.lockfile.path}`;
      throw new Error(`${source} has sha256 ${lockHash}, not the pinned ${template.lockfile.sha256}`);
    }

    if (template.npm === true) {
      npmProject(tmp);
    }

    toolchain.install(tmp);

    if (template.build !== undefined) {
      const built = toolchain.run(tmp, template.build);

      if (built.status !== 0) {
        throw new Error(`npm run ${template.build} exited ${String(built.status)}:\n${built.output}`);
      }
    }

    // Before the arm, so an overlay can change what the snapshot records.
    for (const tree of overlayTrees) {
      archiveInto(repo, tree, tmp, `${tmp}-overlay`);
    }

    arm(tmp, template, toolchain);
    proveRed(tmp, template, toolchain);
    proveGreen(tmp, name, template, toolchain);
    git(tmp, ['init', '-q']);
    // The kata's own .gitignore keeps node_modules and the lockfile out of the commit.
    git(tmp, ['add', '-A']);
    // A Windows checkout has no exec bit to stage, so the clone's tree supplies it (srvx's bin/srvx.mjs).
    const executables = git(clone, ['ls-tree', '-r', '-z', subdir === null ? template.commit : `${template.commit}:${subdir}`])
      .split('\0')
      .filter((line) => line.startsWith('100755 '))
      .map((line) => line.slice(line.indexOf('\t') + 1));
    // With no paths after -- git changes nothing and exits 0.
    git(tmp, ['update-index', '--chmod=+x', '--', ...executables]);
    git(tmp, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', `template ${name}`]);
    const tree = git(tmp, ['rev-parse', 'HEAD^{tree}']);
    writeFileSync(markerOf(tmp), `${JSON.stringify({ name, recipe: template, overlayTrees, tree }, null, 2)}\n`);
    rmSync(dir, { recursive: true, force: true });
    renameSync(tmp, dir);
  } catch (error) {
    // A crashed build can keep the folder undeletable for a while (EPERM on Windows); its error still comes first. The
    // folder was made before the try, so it exists here.
    try {
      // Stryker disable next-line MuirProteusJsNumericLiteral: one retry or 1 ms more or less only paces the cleanup of a folder another process holds; no test can make a folder free up at a set retry
      rmSync(tmp, { recursive: true, maxRetries: 5, retryDelay: 200 });
    } catch (cleanup) {
      const why = errorMessage(error);
      const left = errorMessage(cleanup);

      throw new Error(`${why}\n(${tmp} could not be removed: ${left}; delete it before the next build)`, { cause: error });
    }

    throw error;
  }

  return dir;
}

// The harness deletes and fills only folders it made below its runs root; anything else is refused.
export function assertBelowRuns(slimRoot: string, cwd: string, verb: 'delete' | 'fill' | 'resume in'): void {
  const runsRoot = `${forwardSlashes(slimRoot)}/runs/`;

  if (!forwardSlashes(cwd).startsWith(runsRoot)) {
    throw new Error(`${cwd} is not below ${runsRoot}; refusing to ${verb} it`);
  }
}

function realPathOf(path: string): string | null {
  try {
    return realpathSync.native(path);
  } catch {
    return null;
  }
}

// Both sides go through realpathSync.native: plain realpathSync keeps a Windows 8.3 short path that .native expands.
function assertLinkInside(dir: string, root: string, link: string): void {
  const path = join(dir, link);
  const target = readlinkSync(path);
  const resolved = realPathOf(path);

  if (resolved === null) {
    throw new Error(`${link} links to ${target}, which does not resolve; refusing to copy it`);
  }

  if (resolved !== root && !resolved.startsWith(`${root}${sep}`)) {
    throw new Error(`${link} links to ${target}, outside the template ${dir}; refusing to copy it`);
  }
}

// Every link in the template must resolve to the template folder or below it. The walk enters only real folders,
// never a link, so a link loop cannot hold it up.
export function assertLinksInside(dir: string): void {
  const root = realpathSync.native(dir);
  const visit = (folder: string): void => {
    readdirSync(join(dir, folder), { withFileTypes: true }).forEach((entry) => {
      const relative = posix.join(folder, entry.name);

      if (entry.isSymbolicLink()) {
        assertLinkInside(dir, root, relative);
      } else if (entry.isDirectory()) {
        visit(relative);
      }
    });
  };

  visit('');
}

// A real copy of every file, with links inside the template followed, so a run's node_modules goes with its run
// folder. A link outside the template, or one that does not resolve, is refused before anything is copied, so the
// session can reach neither the template, the clone, nor anything outside them.
export function copyTemplate(dir: string, cwd: string, slimRoot: string): void {
  assertBelowRuns(slimRoot, cwd, 'fill');

  if (existsSync(cwd) && readdirSync(cwd).length > 0) {
    throw new Error(`${cwd} is not empty; a run starts in an empty folder`);
  }

  if (!existsSync(markerOf(dir))) {
    throw new Error(`${dir} is not a built template`);
  }

  assertLinksInside(dir);
  cpSync(dir, cwd, {
    recursive: true,
    dereference: true,
    // Without a filter, Node.js hands the copy to its native cpSyncCopyDir, which ignores dereference for nested links.
    filter: () => true,
  });
}
