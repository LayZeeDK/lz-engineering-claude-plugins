import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { failureCount, formatLine, rowLabels } from './lib/report.ts';
import { readContext, repoRootFrom } from './routing-gate/context.ts';
import { runGate, summaryLine } from './check-rgr-routing.ts';

const entry = path.join(import.meta.dirname, 'check-rgr-routing.ts');
const repoRoot = repoRootFrom(undefined, import.meta.dirname);
const corpus = path.join('.claude', 'skills', 'tddux-red-workspace', 'tools', 'rgr-cases.json');

function realContext() {
  const result = readContext(repoRoot);

  assert.ok(result.ok);

  return result.context;
}

test('the rule families pass on the real tree with 180 rows, the header first', () => {
  const lines = runGate(realContext());

  assert.deepEqual(
    [lines.map(formatLine).filter((line) => line.startsWith('  [FAIL]')), rowLabels(lines).length, formatLine(lines[0] ?? { kind: 'text', text: '' })],
    [[], 180, 'RGR routing gate (exhaustive + at-most-one + single-axis over a parsed routing table)'],
  );
});

test('the summary line is GREEN with the counts, or RED with the failure count', () => {
  const context = realContext();

  assert.deepEqual(
    [summaryLine(context, failureCount(runGate(context))), summaryLine(context, 2)],
    [
      'SUMMARY: RGR-ROUTING GREEN -- 10 corpus cases exhaustive and at-most-one over 3 step-1 procedures, no bare catch-all terminal, no test-state key in any of 11 surfaces, in any intro paragraph, or in any of 3 step-1 lead-ins, citations resolve, descriptions within the 1536-char cap and single-axis',
      'SUMMARY: RGR-ROUTING RED -- 2 hard failure(s)',
    ],
  );
});

test('the entry exits 0 and ends with the GREEN summary line', () => {
  const { status, stdout } = spawnSync(process.execPath, [entry], { encoding: 'utf8', env: { ...process.env } });

  assert.deepEqual([status, stdout.trimEnd().split(/\r?\n/).at(-1)?.startsWith('SUMMARY: RGR-ROUTING GREEN')], [0, true]);
});

test('the entry exits 2 with the error line when the corpus under RGR_ROUTING_ROOT is not JSON, and 1 on a failing check', (t) => {
  const root = mkdtempSync(path.join(tmpdir(), 'rgr-routing-entry-'));

  t.after(() => rmSync(root, { recursive: true, force: true }));
  cpSync(path.join(repoRoot, corpus), path.join(root, corpus));
  cpSync(path.join(repoRoot, 'plugins', 'tddux', 'references'), path.join(root, 'plugins', 'tddux', 'references'), { recursive: true });

  const run = () => spawnSync(process.execPath, [entry], { encoding: 'utf8', env: { ...process.env, RGR_ROUTING_ROOT: root } });
  const failing = run();

  writeFileSync(path.join(root, corpus), '{ not json');

  const broken = run();

  assert.deepEqual(
    [failing.status, failing.stdout.trimEnd().split(/\r?\n/).at(-1)?.startsWith('SUMMARY: RGR-ROUTING RED -- '), broken.status, broken.stdout.startsWith(`SUMMARY: RGR-ROUTING ERROR -- cannot read or parse ${corpus}: `)],
    [1, true, 2, true],
  );
});

// An import is not a run: importing the entry prints nothing.
test('importing check-rgr-routing.ts runs no check', () => {
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(entry).href)});`],
    { encoding: 'utf8', env: { ...process.env } },
  );

  assert.deepEqual([status, stdout], [0, '']);
});
