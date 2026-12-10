// Captures what the refactor workspace's checks and e2e dry runs print and their exit codes, and compares a later
// run with a capture, so a port can show that no check changed its output. Planning record only; nothing here ships
// with the plugin.
//   node capture.ts --write <dir>   write the compared set to <dir> and the record set to <dir>/record
//   node capture.ts --check <dir>   run the compared set again and compare it with <dir>
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';

import { isMain } from '../../../../.claude/skills/tddux-refactor-workspace/tools/is-main.ts';

// baseline -> phase -> phases -> .planning -> repo root
const repoRoot = resolve(import.meta.dirname, '..', '..', '..', '..');
const workspace = join(repoRoot, '.claude', 'skills', 'tddux-refactor-workspace');
const runE2e = 'e2e-nx/run-e2e';

interface Run {
  readonly id: string;
  // A script path relative to the workspace without its extension; null runs `node --run check`, whose output
  // carries timings and an absolute stamp path, so only its exit line is kept.
  readonly base: string | null;
  readonly args: readonly string[];
  // The run gets `--suite <dir>` for a one-prompt suite and git repository built in its own temp folder.
  readonly scratchSuite?: boolean;
}

const applyAll = ['--mode', 'apply', '--arm', 'all', '--cwd', 'apply-checkout'] as const;

const comparedSet = [
  { id: 'catalog', base: 'tools/check-catalog', args: [] },
  { id: 'kerievsky', base: 'tools/check-kerievsky', args: [] },
  { id: 'gof', base: 'tools/check-gof', args: [] },
  { id: 'extra-patterns', base: 'tools/check-extra-patterns', args: [] },
  { id: 'smells', base: 'tools/check-smells', args: [] },
  { id: 'crossrefs', base: 'tools/check-crossrefs', args: [] },
  { id: 'principles', base: 'tools/check-principles', args: [] },
  { id: 'hygiene', base: 'tools/check-hygiene', args: [] },
  { id: 'functional', base: 'tools/check-functional', args: [] },
  { id: 'backing', base: 'tools/check-backing', args: [] },
  { id: 'verify-scaffold', base: 'tools/verify-scaffold', args: [] },
  { id: 'check-no-new-js', base: 'tools/check-no-new-js', args: [] },
  { id: 'extract-samples', base: 'extract-samples', args: [] },
  { id: 'check-evals', base: 'check-evals', args: [] },
  { id: 'nx-with_skill', base: runE2e, args: ['--dry-run', '--arm', 'with_skill'] },
  { id: 'nx-no_skill', base: runE2e, args: ['--dry-run', '--arm', 'no_skill'] },
  { id: 'nx-invoke_skill', base: runE2e, args: ['--dry-run', '--arm', 'invoke_skill'] },
  { id: 'nx-invoke_treatment', base: runE2e, args: ['--dry-run', '--arm', 'invoke_treatment'] },
  { id: 'nx-invoke_forcing', base: runE2e, args: ['--dry-run', '--arm', 'invoke_forcing'] },
  { id: 'nx-both', base: runE2e, args: ['--dry-run', '--arm', 'both'] },
  { id: 'nx-all', base: runE2e, args: ['--dry-run', '--arm', 'all'] },
  { id: 'nx-d12', base: runE2e, args: ['--dry-run', '--arm', 'd12'] },
  { id: 'nx-variant_a', base: runE2e, args: ['--dry-run', '--arm', 'variant_a'] },
  { id: 'nx-variant_b', base: runE2e, args: ['--dry-run', '--arm', 'variant_b'] },
  { id: 'nx-variant_c', base: runE2e, args: ['--dry-run', '--arm', 'variant_c'] },
  { id: 'nx-placement', base: runE2e, args: ['--dry-run', '--arm', 'placement'] },
  { id: 'nx-apply-all', base: runE2e, args: ['--dry-run', ...applyAll] },
  { id: 'e2e-gilded-rose-all', base: runE2e, args: ['--dry-run', '--suite', 'e2e-gilded-rose', '--arm', 'all'] },
  { id: 'e2e-reference-all', base: runE2e, args: ['--dry-run', '--suite', 'e2e-reference', '--arm', 'all'] },
  { id: 'e2e-angular-cdk-all', base: runE2e, args: ['--dry-run', '--suite', 'e2e-angular/cdk', '--arm', 'all'] },
  { id: 'e2e-angular-cli-all', base: runE2e, args: ['--dry-run', '--suite', 'e2e-angular/cli', '--arm', 'all'] },
  { id: 'e2e-angular-core-all', base: runE2e, args: ['--dry-run', '--suite', 'e2e-angular/core', '--arm', 'all'] },
  {
    id: 'e2e-angular-heldout-all',
    base: runE2e,
    args: ['--dry-run', '--suite', 'e2e-angular/heldout', '--arm', 'all'],
  },
  {
    id: 'e2e-angular-heldout-enum-all',
    base: runE2e,
    args: ['--dry-run', '--suite', 'e2e-angular/heldout-enum', '--arm', 'all'],
  },
  {
    id: 'e2e-angular-heldout-precision-all',
    base: runE2e,
    args: ['--dry-run', '--suite', 'e2e-angular/heldout-precision', '--arm', 'all'],
  },
  {
    id: 'red-e2e-red-gilded-rose-apply-all',
    base: runE2e,
    args: ['--dry-run', '--suite', '../tddux-red-workspace/e2e-red-gilded-rose', ...applyAll],
  },
  {
    id: 'red-e2e-red-radix-ng-apply-all',
    base: runE2e,
    args: ['--dry-run', '--suite', '../tddux-red-workspace/e2e-red-radix-ng', ...applyAll],
  },
  {
    id: 'red-e2e-red-srvx-apply-all',
    base: runE2e,
    args: ['--dry-run', '--suite', '../tddux-red-workspace/e2e-red-srvx', ...applyAll],
  },
  {
    id: 'rgr-routing-placement',
    base: runE2e,
    args: ['--dry-run', '--suite', '../tddux-red-workspace/e2e-rgr-routing', '--arm', 'placement'],
  },
  {
    id: 'code-review-scratch',
    base: runE2e,
    args: ['--dry-run', '--arm', 'code_review', '--synthetic-base'],
    scratchSuite: true,
  },
] as const satisfies readonly Run[];

const recordSet = [
  { id: 'check-erasable-ts', base: 'tools/check-erasable-ts', args: [] },
  { id: 'workspace-check', base: null, args: ['--run', 'check'] },
] as const satisfies readonly Run[];

const gitIdentity = {
  GIT_AUTHOR_NAME: 'tddux capture',
  GIT_COMMITTER_NAME: 'tddux capture',
  GIT_AUTHOR_EMAIL: 'larsbrinknielsen@gmail.com',
  GIT_COMMITTER_EMAIL: 'larsbrinknielsen@gmail.com',
  GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z',
  GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z',
} as const;

export function firstDifference(
  expected: string,
  actual: string,
): { readonly line: number; readonly expected: string | null; readonly actual: string | null } | null {
  const expectedLines = expected.split('\n');
  const actualLines = actual.split('\n');
  const index = Array.from({ length: Math.max(expectedLines.length, actualLines.length) }, (_, i) => i).find(
    (i) => expectedLines[i] !== actualLines[i],
  );

  if (index === undefined) {
    return null;
  }

  return { line: index + 1, expected: expectedLines[index] ?? null, actual: actualLines[index] ?? null };
}

// Each path is replaced in its native, forward-slash and JSON-escaped spellings, in the order given, so a path
// inside another one goes first.
export function normalize(
  text: string,
  replacements: readonly { readonly path: string; readonly token: string }[],
): string {
  return replacements.reduce((current, { path, token }) => {
    const spellings = [JSON.stringify(path).slice(1, -1), path, path.replaceAll('\\', '/')];

    return spellings.reduce((replaced, spelling) => replaced.replaceAll(spelling, token), current);
  }, text);
}

// Node.js names the missing CLAUDE_BIN in an ENOENT error, and the runner prints `spawn error` when a session
// fails to start, so either token means the dry run tried to start a session.
export function startAttempt(text: string): boolean {
  return text.includes('spawn error') || text.includes('ENOENT');
}

function resolveScript(base: string): string | null {
  return [`${base}.ts`, `${base}.mjs`].map((file) => join(workspace, file)).find((file) => existsSync(file)) ?? null;
}

// The workspace's own tsc comes first on PATH, as under `npm run`, so a global tsc of another version cannot
// change what extract-samples prints. The e2e variables are removed and CLAUDE_BIN points at a file that is never
// created, so no local setting changes a dry run and no session can start.
function childEnv(scratch: string, run: Run): NodeJS.ProcessEnv {
  const removed = new Set(['E2E_MODEL', 'E2E_EFFORT', 'E2E_APPLY_BASE', 'E2E_APPLY_TIMEOUT_MS']);
  const kept = Object.fromEntries(Object.entries(process.env).filter(([key]) => !removed.has(key.toUpperCase())));
  const pathKey = Object.keys(kept).find((key) => key.toUpperCase() === 'PATH') ?? 'PATH';

  return {
    ...kept,
    [pathKey]: [join(workspace, 'node_modules', '.bin'), kept[pathKey] ?? ''].join(delimiter),
    CLAUDE_BIN: `${scratch.replaceAll('\\', '/')}/claude-capture-stub`,
    MATTPOCOCK_DIR: 'mattpocock-capture-dir',
    ...(run.scratchSuite === true ? gitIdentity : {}),
  };
}

function git(cwd: string, args: readonly string[], env: NodeJS.ProcessEnv): void {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', env });

  if (result.status !== 0) {
    throw new Error(`git ${args.join(' ')} failed in ${cwd}: ${result.stderr}`);
  }
}

// What buildSyntheticBase reads: suite.json with the repo and one prompt naming target T1, targets.json giving T1
// a committed file, and the prompt file.
function buildScratchSuite(scratch: string, env: NodeJS.ProcessEnv): string {
  const repo = join(scratch, 'repo');
  const suite = join(scratch, 'suite');

  mkdirSync(repo);
  mkdirSync(join(suite, 'prompts'), { recursive: true });
  writeFileSync(join(repo, 'target.ts'), 'export const target = 1;\n');
  git(repo, ['init', '--quiet'], env);
  git(repo, ['add', 'target.ts'], env);
  git(repo, ['commit', '--quiet', '-m', 'target'], env);
  writeFileSync(
    join(suite, 'suite.json'),
    `${JSON.stringify(
      {
        name: 'capture-scratch',
        repo: repo.replaceAll('\\', '/'),
        prompts: [{ id: 'p1', file: 'p1.md', target: 'T1', code: true }],
      },
      null,
      2,
    )}\n`,
  );
  writeFileSync(join(suite, 'targets.json'), `${JSON.stringify({ targets: [{ id: 'T1', file: 'target.ts' }] }, null, 2)}\n`);
  writeFileSync(join(suite, 'prompts', 'p1.md'), 'Review target.ts.\n');

  return suite;
}

interface Captured {
  readonly text: string;
  readonly spawned: boolean;
}

function capture(run: Run, argv: readonly string[], exitOnly: boolean): Captured {
  const scratch = mkdtempSync(join(tmpdir(), 'tddux-capture-'));

  try {
    const env = childEnv(scratch, run);
    const suiteArgs = run.scratchSuite === true ? ['--suite', buildScratchSuite(scratch, env)] : [];
    const result = spawnSync(process.execPath, [...argv, ...suiteArgs], { cwd: workspace, encoding: 'utf8', env });
    const exitLine = `exit: ${String(result.status)}\n`;
    const spawned = run.base === runE2e && (startAttempt(result.stdout) || startAttempt(result.stderr));

    if (exitOnly) {
      return { text: exitLine, spawned };
    }

    const raw = `${result.stdout}${result.stderr}`.replaceAll('\r\n', '\n');
    const text = normalize(raw, [
      { path: scratch, token: '<scratch>' },
      { path: repoRoot, token: '<repo>' },
      { path: homedir(), token: '<home>' },
    ]);

    return { text: `${text}${text === '' || text.endsWith('\n') ? '' : '\n'}${exitLine}`, spawned };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

function runCapture(run: Run): Captured | null {
  if (run.base === null) {
    return capture(run, run.args, true);
  }

  const script = resolveScript(run.base);

  return script === null ? null : capture(run, [script, ...run.args], false);
}

function write(dir: string): number {
  mkdirSync(join(dir, 'record'), { recursive: true });

  const spawnedIds = comparedSet.flatMap((run) => {
    const captured = runCapture(run);

    if (captured === null) {
      throw new Error(`no script for ${run.id}: ${String(run.base)}`);
    }

    if (captured.spawned) {
      console.log(`SPAWNED ${run.id}`);

      return [run.id];
    }

    writeFileSync(join(dir, `${run.id}.txt`), captured.text);
    console.log(`wrote ${run.id}`);

    return [];
  });

  recordSet.forEach((run) => {
    const captured = runCapture(run);

    if (captured !== null) {
      writeFileSync(join(dir, 'record', `${run.id}.txt`), captured.text);
      console.log(`wrote ${run.id}`);
    }
  });

  return spawnedIds.length > 0 ? 1 : 0;
}

function compare(run: Run, dir: string): string {
  const file = join(dir, `${run.id}.txt`);

  if (!existsSync(file)) {
    return `DIFFERS ${run.id}: no capture file ${file}`;
  }

  const actual = runCapture(run);

  if (actual === null) {
    return `DIFFERS ${run.id}: no script for ${String(run.base)}`;
  }

  if (actual.spawned) {
    return `SPAWNED ${run.id}`;
  }

  const difference = firstDifference(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), actual.text);

  return difference === null
    ? `same ${run.id}`
    : `DIFFERS ${run.id} at line ${difference.line}: expected ${JSON.stringify(difference.expected)} got ${JSON.stringify(difference.actual)}`;
}

function check(dir: string): number {
  const lines = comparedSet.map((run) => compare(run, dir));
  const differ = lines.filter((line) => !line.startsWith('same ')).length;

  lines.forEach((line) => console.log(line));
  console.log(`capture: ${lines.length - differ} same, ${differ} differ`);

  return differ > 0 ? 1 : 0;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const [mode, dir, ...rest] = process.argv.slice(2);

  if (mode === '--write' && dir !== undefined && rest.length === 0) {
    process.exitCode = write(resolve(dir));
  } else if (mode === '--check' && dir !== undefined && rest.length === 0) {
    process.exitCode = check(resolve(dir));
  } else {
    console.log('usage: node capture.ts --write <dir> | --check <dir>');
    process.exitCode = 2;
  }
}
