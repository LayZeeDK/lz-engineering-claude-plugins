import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { failureCount, formatLine, rowLabels } from './lib/report.ts';
import { repoRootFrom } from './routing-gate/context.ts';
import { editSurface, realGateContext } from './routing-gate/context-edits.ts';
import { runGate, summaryLine } from './check-rgr-routing.ts';

const entry = path.join(import.meta.dirname, 'check-rgr-routing.ts');
const repoRoot = repoRootFrom(undefined, import.meta.dirname);
const corpus = path.join('.claude', 'skills', 'tddux-red-workspace', 'tools', 'rgr-cases.json');

test('the rule families pass on the real tree with 215 rows, the header first', () => {
  const lines = runGate(realGateContext());

  assert.deepEqual(
    [lines.map(formatLine).filter((line) => line.startsWith('  [FAIL]')), rowLabels(lines).length, formatLine(lines[0] ?? { kind: 'text', text: '' })],
    [[], 215, 'RGR routing gate (exhaustive + at-most-one + single-axis over a parsed routing table)'],
  );
});

test('replacing the structure ask with another ask on every surface that carries it, keeping its gloss, turns the gate red', () => {
  const surfaces = ['beck-seam', 'red-step1', 'tpp-step1', 'refactor-step1', 'laws-classify', 'red-modes', 'red-narrative', 'tpp-narrative', 'refactor-narrative'];
  const context = surfaces.reduce(
    (edited, surfaceId) => editSurface(edited, surfaceId, /how\s+to\s+structure\s+the\s+test\s+being\s+written/, 'which assertion library to import'),
    realGateContext(),
  );

  assert.deepEqual(
    runGate(context)
      .map(formatLine)
      .filter((line) => line.startsWith('  [FAIL]')),
    [
      ...['refactor-step1', 'red-step1', 'tpp-step1'].map(
        (table) => `  [FAIL] [cls-01] exhaustive -- ${table} routes c12 -- no branch on this surface routes it to tddux-red; tokens [how to structure | arrange-act-assert | the test being written]`,
      ),
      ...['refactor-narrative', 'red-narrative', 'tpp-narrative', 'laws-classify', 'beck-seam'].map(
        (surfaceId) =>
          `  [FAIL] [cls-01] coverage floor -- ${surfaceId} still claims its measured cases -- ask-words for [c12] have gone MISSING from this surface, which would silently exempt them from the routing assertion below`,
      ),
      "  [FAIL] [cls-03] mode gate admission -- red-modes admits tddux-red's own cases and delegates -- coach clause does not admit [c12], which tddux-red OWNS -- the gate runs before step 1, so an ask it excludes never reaches the routing branches",
      '  [FAIL] [cls-05] ask-class registry -- beck-seam carries every registered class -- beck-seam lacks [shape]',
    ],
  );
});

test('dropping only "being written" from the tpp step-1 table turns the gate red there', () => {
  const context = editSurface(realGateContext(), 'tpp-step1', /\s+being\s+written(?=\s+\(arrange-act-assert)/, '');

  assert.deepEqual(
    runGate(context)
      .map(formatLine)
      .filter((line) => line.startsWith('  [FAIL]')),
    [
      '  [FAIL] [cls-01] exhaustive -- tpp-step1 routes c12 -- no branch on this surface routes it to tddux-red; tokens [how to structure | arrange-act-assert | the test being written]',
      '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- plugins/tddux/skills/tddux-tpp/SKILL.md: MISSING shape (beck-seam #s3 -> tddux-red)',
    ],
  );
});

test('the summary line is GREEN with the counts, or RED with the failure count', () => {
  const context = realGateContext();

  assert.deepEqual(
    [summaryLine(context, failureCount(runGate(context))), summaryLine(context, 2)],
    [
      'SUMMARY: RGR-ROUTING GREEN -- 13 corpus cases exhaustive and at-most-one over 3 step-1 procedures, no bare catch-all terminal, no test-state key in any of 11 surfaces, in any intro paragraph, or in any of 3 step-1 lead-ins, citations resolve, descriptions within the 1536-char cap and single-axis',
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
