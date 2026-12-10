import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkHygiene, summaryLine } from './check-hygiene.ts';
import { type ReportLine, row, text } from './lib/report.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const leafParts = ['plugins', 'tddux', 'skills', 'tddux-refactor', 'references', 'refactorings-catalog', 'extract-variable.md'];
const scopeLabel = '[cls] hygiene scope floor -- plugin-wide references + README + ATTRIBUTION.md + tddux-tpp reached';
const anchorLabel = 'scan floor -- identity-bearing anchors present (SKILL.md + both manifests + plugin-root files + plugin-wide reference)';
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-check-hygiene-'));

after(() => rmSync(root, { recursive: true, force: true }));

function failing(lines: readonly ReportLine[]): ReportLine[] {
  return lines.filter((line) => line.kind === 'row' && !line.ok);
}

// A copy of every file the checker scans; returns the copy's repository root.
function scannedCopy(): string {
  const copy = mkdtempSync(join(root, 'repo-'));

  cpSync(join(repo, 'plugins', 'tddux'), join(copy, 'plugins', 'tddux'), { recursive: true });
  ['README.md', 'CHANGELOG.md', 'LICENSE'].forEach((file) => cpSync(join(repo, file), join(copy, file)));
  mkdirSync(join(copy, '.claude-plugin'));
  cpSync(join(repo, '.claude-plugin', 'marketplace.json'), join(copy, '.claude-plugin', 'marketplace.json'));

  return copy;
}

const totals = (wide: number, verbatim: number): string => `wide ${String(wide)} / verbatim ${String(verbatim)} (197 / 190 before the D-21 widen)`;

// An address on no allowlist, put together here so that no line of this file holds one.
const foreignEmail = ['someone', String.fromCharCode(64), 'example.invalid'].join('');

test('importing check-hygiene.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'check-hygiene.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});

test('the checked-out public surface is clean on every axis, and the narrower set leaves out LICENSE and the manifests', () => {
  const { lines, counts } = checkHygiene(repo);

  assert.deepEqual(lines, [
    text('Hygiene check (ASCII + work-email allowlist + no-verbatim heuristic)'),
    text('  scope: the skill trees + the plugin-wide README/ATTRIBUTION/references + root README/CHANGELOG/LICENSE + both manifests'),
    text(`  files: ${String(counts.wide)}`),
    text(''),
    row(true, anchorLabel, ''),
    row(true, scopeLabel, totals(counts.wide, counts.verbatim)),
    row(true, 'ASCII-only', `${String(counts.wide)} files clean`),
    row(true, 'no non-allowlisted emails', ''),
    row(true, 'no verbatim-looking quoted runs (DST-04)', `${String(counts.verbatim)} files clean`),
    text(''),
  ]);
  assert.equal(counts.wide - counts.verbatim, 3);
  assert.ok(counts.verbatim > 150, `only ${String(counts.verbatim)} files in the narrower set`);
  assert.equal(
    summaryLine(counts, 0),
    `SUMMARY: hygiene GREEN -- ASCII + work-email (${String(counts.wide)} files) + no-verbatim (${String(counts.verbatim)} files) all clean`,
  );
});

test('summaryLine gives the RED line when a gate failed', () => {
  assert.equal(summaryLine({ wide: 9, verbatim: 8 }, 2), 'SUMMARY: hygiene RED -- 2 hard failure(s)');
});

test('a copy of the scanned files matches the checked-out tree', () => {
  assert.deepEqual(checkHygiene(scannedCopy()), checkHygiene(repo));
});

test('one non-ASCII byte in a reference leaf fails the ASCII row at its byte offset', () => {
  const copy = scannedCopy();
  const offset = readFileSync(join(copy, ...leafParts)).length + 1;

  appendFileSync(join(copy, ...leafParts), `\n${String.fromCharCode(0xe9)}\n`);

  assert.deepEqual(failing(checkHygiene(copy).lines), [row(false, 'ASCII-only', `${join(...leafParts)}@byte${String(offset)}`)]);
});

test('an email-shaped token other than the approved gmail fails the allowlist row; the approved one in capitals passes', () => {
  const copy = scannedCopy();

  appendFileSync(join(copy, ...leafParts), `\nWrite to ${foreignEmail} or ${'larsbrinknielsen@gmail.com'.toUpperCase()}; again ${foreignEmail}.\n`);
  appendFileSync(join(copy, 'LICENSE'), `\n${foreignEmail}\n`);

  assert.deepEqual(failing(checkHygiene(copy).lines), [
    row(false, 'no non-allowlisted emails', `${foreignEmail} (${join(...leafParts)}), ${foreignEmail} (LICENSE)`),
  ]);
});

test('a quoted run of 120 characters fails the no-verbatim row, one of 119 passes, and LICENSE is not scanned for it', () => {
  const copy = scannedCopy();

  appendFileSync(join(copy, ...leafParts), `\n"${'x'.repeat(119)}" and "${'y'.repeat(120)}"\n`);
  appendFileSync(join(copy, 'LICENSE'), `\n"${'z'.repeat(200)}"\n`);

  assert.deepEqual(failing(checkHygiene(copy).lines), [row(false, 'no verbatim-looking quoted runs (DST-04)', `${join(...leafParts)}: 120 chars`)]);
});

test('a missing plugin-root file fails the scan floor and the scope floor on both sets', () => {
  const base = checkHygiene(repo).counts;
  const copy = scannedCopy();

  rmSync(join(copy, 'plugins', 'tddux', 'ATTRIBUTION.md'));

  assert.deepEqual(failing(checkHygiene(copy).lines), [
    row(false, anchorLabel, 'missing: plugins/tddux/ATTRIBUTION.md'),
    row(
      false,
      scopeLabel,
      `wideTargets is missing plugins/tddux/ATTRIBUTION.md; verbatimTargets is missing plugins/tddux/ATTRIBUTION.md -- ${totals(base.wide - 1, base.verbatim - 1)}`,
    ),
  ]);
});

test('a scope-floor folder that holds no file fails on both sets', () => {
  const base = checkHygiene(repo).counts;
  const copy = scannedCopy();
  const tppReferences = join(copy, 'plugins', 'tddux', 'skills', 'tddux-tpp', 'references');
  const removed = readdirSync(tppReferences, { recursive: true }).filter((file) => String(file).endsWith('.md')).length;

  rmSync(tppReferences, { recursive: true });

  assert.deepEqual(failing(checkHygiene(copy).lines), [
    row(
      false,
      scopeLabel,
      `wideTargets reaches no file under plugins/tddux/skills/tddux-tpp/references; verbatimTargets reaches no file under plugins/tddux/skills/tddux-tpp/references -- ${totals(base.wide - removed, base.verbatim - removed)}`,
    ),
  ]);
});

test('missing anchors fail the scan floor; the plugin-wide reference was the only file in its scope-floor folder', () => {
  const base = checkHygiene(repo).counts;
  const copy = scannedCopy();

  rmSync(join(copy, '.claude-plugin', 'marketplace.json'));
  rmSync(join(copy, 'plugins', 'tddux', '.claude-plugin', 'plugin.json'));
  rmSync(join(copy, 'plugins', 'tddux', 'skills', 'tddux-refactor', 'SKILL.md'));
  rmSync(join(copy, 'plugins', 'tddux', 'references', 'red-green-refactor.md'));

  assert.deepEqual(failing(checkHygiene(copy).lines), [
    row(false, anchorLabel, 'missing: SKILL.md, plugin.json, marketplace.json, plugins/tddux/references/red-green-refactor.md'),
    row(
      false,
      scopeLabel,
      `wideTargets reaches no file under plugins/tddux/references; verbatimTargets reaches no file under plugins/tddux/references -- ${totals(base.wide - 4, base.verbatim - 2)}`,
    ),
  ]);
});
