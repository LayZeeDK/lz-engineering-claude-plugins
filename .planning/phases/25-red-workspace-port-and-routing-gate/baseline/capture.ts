// Captures what the red workspace's checks print and their exit codes, and compares a later run with a capture, so
// a port can show that no check changed its output. Planning record only; nothing here ships with the plugin.
//   node capture.ts --write <dir>   write the compared set to <dir> and the record set to <dir>/record
//   node capture.ts --check <dir>   run the compared set again and compare it with <dir>
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { delimiter, join, resolve } from 'node:path';

import { isMain } from '../../../../.claude/skills/tddux-refactor-workspace/tools/is-main.ts';

// baseline -> phase -> phases -> .planning -> repo root
const repoRoot = resolve(import.meta.dirname, '..', '..', '..', '..');
const workspace = join(repoRoot, '.claude', 'skills', 'tddux-red-workspace');

interface Run {
  readonly id: string;
  // A script path relative to the workspace without its extension; null runs `node --run check`, whose output
  // carries timings and an absolute stamp path, so only its exit line is kept.
  readonly base: string | null;
  readonly args: readonly string[];
}

const comparedSet = [
  { id: 'gate', base: 'tools/check-rgr-routing', args: [] },
  { id: 'red-references', base: 'tools/check-red-references', args: [] },
  { id: 'evasions', base: 'tools/check-rgr-routing.evasions', args: [] },
  { id: 'evasions-list', base: 'tools/check-rgr-routing.evasions', args: ['--list'] },
  { id: 'selfcheck-routing', base: 'selfcheck-routing', args: [] },
  { id: 'extract-samples', base: 'extract-samples', args: [] },
  { id: 'check-evals', base: 'check-evals', args: [] },
] as const satisfies readonly Run[];

const recordSet = [
  { id: 'routing-selftest', base: 'tools/check-rgr-routing.selftest', args: [] },
  { id: 'row-guards-selftest', base: 'tools/row-guards.selftest', args: [] },
  { id: 'package-links-selftest', base: 'tools/package-links.selftest', args: [] },
  { id: 'provenance-honesty-selftest', base: 'tools/provenance-honesty.selftest', args: [] },
  { id: 'grade-routing-selfcheck', base: 'grade-routing', args: ['--selfcheck'] },
  { id: 'workspace-check', base: null, args: ['--run', 'check'] },
] as const satisfies readonly Run[];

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

function resolveScript(base: string): string | null {
  return [`${base}.ts`, `${base}.mjs`].map((file) => join(workspace, file)).find((file) => existsSync(file)) ?? null;
}

// The workspace's own tsc comes first on PATH, as under `npm run`, so a global tsc of another version cannot
// change what extract-samples prints.
function childEnv(): NodeJS.ProcessEnv {
  const pathKey = Object.keys(process.env).find((key) => key.toUpperCase() === 'PATH') ?? 'PATH';

  return { ...process.env, [pathKey]: [join(workspace, 'node_modules', '.bin'), process.env[pathKey] ?? ''].join(delimiter) };
}

function capture(argv: readonly string[], exitOnly: boolean): string {
  const result = spawnSync(process.execPath, argv, { cwd: workspace, encoding: 'utf8', env: childEnv() });
  const exitLine = `exit: ${String(result.status)}\n`;

  if (exitOnly) {
    return exitLine;
  }

  const text = `${result.stdout}${result.stderr}`.replaceAll('\r\n', '\n');

  return `${text}${text === '' || text.endsWith('\n') ? '' : '\n'}${exitLine}`;
}

function runCapture(run: Run): string | null {
  if (run.base === null) {
    return capture(run.args, true);
  }

  const script = resolveScript(run.base);

  return script === null ? null : capture([script, ...run.args], false);
}

function write(dir: string): void {
  mkdirSync(join(dir, 'record'), { recursive: true });

  comparedSet.forEach((run) => {
    const text = runCapture(run);

    if (text === null) {
      throw new Error(`no script for ${run.id}: ${run.base}`);
    }

    writeFileSync(join(dir, `${run.id}.txt`), text);
    console.log(`wrote ${run.id}`);
  });

  recordSet.forEach((run) => {
    const text = runCapture(run);

    if (text !== null) {
      writeFileSync(join(dir, 'record', `${run.id}.txt`), text);
      console.log(`wrote ${run.id}`);
    }
  });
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

  const difference = firstDifference(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), actual);

  return difference === null
    ? `same ${run.id}`
    : `DIFFERS ${run.id} at line ${difference.line}: expected ${JSON.stringify(difference.expected)} got ${JSON.stringify(difference.actual)}`;
}

function check(dir: string): number {
  const lines = comparedSet.map((run) => compare(run, dir));
  const differ = lines.filter((line) => line.startsWith('DIFFERS')).length;

  lines.forEach((line) => console.log(line));
  console.log(`capture: ${lines.length - differ} same, ${differ} differ`);

  return differ > 0 ? 1 : 0;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const [mode, dir, ...rest] = process.argv.slice(2);

  if (mode === '--write' && dir !== undefined && rest.length === 0) {
    write(resolve(dir));
  } else if (mode === '--check' && dir !== undefined && rest.length === 0) {
    process.exitCode = check(resolve(dir));
  } else {
    console.log('usage: node capture.ts --write <dir> | --check <dir>');
    process.exitCode = 2;
  }
}
