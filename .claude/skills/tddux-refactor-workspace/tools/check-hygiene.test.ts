import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { checkHygiene, scopeFloor, summaryLine } from './check-hygiene.ts';
import { failureCount, formatLine, type ReportLine, row, text } from './lib/report.ts';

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

// check-hygiene.ts reads the tree four folders above itself, so a copy at the same depth, with the modules it imports
// beside it, checks the copy when run.
function stageScript(copy: string): string {
  const script = join(copy, '.claude', 'skills', 'tddux-refactor-workspace', 'tools', 'check-hygiene.ts');
  const evals = join(copy, 'tools', 'evals');

  mkdirSync(join(dirname(script), 'lib'), { recursive: true });
  mkdirSync(evals, { recursive: true });
  cpSync(join(import.meta.dirname, 'check-hygiene.ts'), script);
  ['catalog-walk.ts', 'leaf-catalog.ts', 'report.ts'].forEach((file) => cpSync(join(import.meta.dirname, 'lib', file), join(dirname(script), 'lib', file)));
  cpSync(join(repo, 'tools', 'evals', 'is-main.ts'), join(evals, 'is-main.ts'));
  writeFileSync(join(evals, 'package.json'), '{"type":"module"}\n');

  return script;
}

// What a run prints for the tree at root: every line, then the SUMMARY line.
function expectedOutput(root: string): string {
  const { lines, counts } = checkHygiene(root);

  return [...lines.map(formatLine), summaryLine(counts, failureCount(lines))].join('\n') + '\n';
}

const totals = (wide: number, verbatim: number): string => `wide ${String(wide)} / verbatim ${String(verbatim)}`;
const belowFloor = (axis: 'wide' | 'verbatim', count: number): string =>
  `${axis}Targets holds ${String(count)} files, below the floor of ${String(scopeFloor[axis])}`;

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

test('a run prints every line and the GREEN summary for the checked-out tree and exits 0', () => {
  const { status, stdout } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-hygiene.ts')], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [0, expectedOutput(repo)]);
  assert.match(stdout, /\nSUMMARY: hygiene GREEN -- /);
});

test('a run over a copy without ATTRIBUTION.md prints the failing rows and the RED summary and exits 1', () => {
  const copy = scannedCopy();
  const script = stageScript(copy);

  rmSync(join(copy, 'plugins', 'tddux', 'ATTRIBUTION.md'));

  const { status, stdout } = spawnSync(process.execPath, [script], { encoding: 'utf8' });

  assert.deepEqual([status, stdout], [1, expectedOutput(copy)]);
  assert.match(stdout, /\nSUMMARY: hygiene RED -- 2 hard failure\(s\)\n$/);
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

test('byte 0x7f passes the ASCII row, 0x80 fails it, and two failing files are listed in scan order', () => {
  const copy = scannedCopy();
  const offset = readFileSync(join(copy, ...leafParts)).length + 2;
  const licenseOffset = readFileSync(join(copy, 'LICENSE')).length;

  appendFileSync(join(copy, ...leafParts), Uint8Array.from([0x0a, 0x7f, 0x80, 0x0a]));
  appendFileSync(join(copy, 'LICENSE'), Uint8Array.from([0xff]));

  assert.deepEqual(failing(checkHygiene(copy).lines), [
    row(false, 'ASCII-only', `${join(...leafParts)}@byte${String(offset)}, LICENSE@byte${String(licenseOffset)}`),
  ]);
});

test('an email-shaped token other than the approved gmail fails the allowlist row; the approved one in capitals passes', () => {
  const copy = scannedCopy();

  appendFileSync(join(copy, ...leafParts), `\nWrite to ${foreignEmail} or ${'larsbrinknielsen@gmail.com'.toUpperCase()}; again ${foreignEmail}.\n`);
  appendFileSync(join(copy, 'LICENSE'), `\n${foreignEmail}\n`);

  assert.deepEqual(failing(checkHygiene(copy).lines), [
    row(false, 'no non-allowlisted emails', `${foreignEmail} (${join(...leafParts)}), ${foreignEmail} (LICENSE)`),
  ]);
});

test('quoted runs of 120 and 121 characters fail the no-verbatim row, one of 119 passes, and LICENSE is not scanned for it', () => {
  const copy = scannedCopy();

  appendFileSync(join(copy, ...leafParts), `\n"${'x'.repeat(119)}" and "${'y'.repeat(120)}" and "${'w'.repeat(121)}"\n`);
  appendFileSync(join(copy, 'LICENSE'), `\n"${'z'.repeat(200)}"\n`);

  assert.deepEqual(failing(checkHygiene(copy).lines), [
    row(false, 'no verbatim-looking quoted runs (DST-04)', `${join(...leafParts)}: 120 chars, ${join(...leafParts)}: 121 chars`),
  ]);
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
      [
        'wideTargets is missing plugins/tddux/ATTRIBUTION.md',
        belowFloor('wide', base.wide - 1),
        'verbatimTargets is missing plugins/tddux/ATTRIBUTION.md',
        belowFloor('verbatim', base.verbatim - 1),
      ].join('; ') + ` -- ${totals(base.wide - 1, base.verbatim - 1)}`,
    ),
  ]);
});

test('the checked-out tree holds at least the floor of files in each scan set', () => {
  const { counts } = checkHygiene(repo);

  assert.deepEqual(scopeFloor, { wide: 199, verbatim: 196 });
  assert.ok(counts.wide >= scopeFloor.wide && counts.verbatim >= scopeFloor.verbatim, `wide ${String(counts.wide)} / verbatim ${String(counts.verbatim)}`);
});

test('a copy with one reference leaf removed falls below the floor on both sets and keeps every path', () => {
  const base = checkHygiene(repo).counts;
  const copy = scannedCopy();

  rmSync(join(copy, ...leafParts));

  assert.deepEqual(failing(checkHygiene(copy).lines), [
    row(false, scopeLabel, `${belowFloor('wide', base.wide - 1)}; ${belowFloor('verbatim', base.verbatim - 1)} -- ${totals(base.wide - 1, base.verbatim - 1)}`),
  ]);
});

test('a copy with one more reference leaf stays above the floor', () => {
  const base = checkHygiene(repo).counts;
  const copy = scannedCopy();

  cpSync(join(copy, ...leafParts), join(copy, ...leafParts.slice(0, -1), 'extract-variable-copy.md'));

  const { lines, counts } = checkHygiene(copy);

  assert.deepEqual(failing(lines), []);
  assert.deepEqual(counts, { wide: base.wide + 1, verbatim: base.verbatim + 1 });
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
      [
        'wideTargets reaches no file under plugins/tddux/skills/tddux-tpp/references',
        belowFloor('wide', base.wide - removed),
        'verbatimTargets reaches no file under plugins/tddux/skills/tddux-tpp/references',
        belowFloor('verbatim', base.verbatim - removed),
      ].join('; ') + ` -- ${totals(base.wide - removed, base.verbatim - removed)}`,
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
      [
        'wideTargets reaches no file under plugins/tddux/references',
        belowFloor('wide', base.wide - 4),
        'verbatimTargets reaches no file under plugins/tddux/references',
        belowFloor('verbatim', base.verbatim - 2),
      ].join('; ') + ` -- ${totals(base.wide - 4, base.verbatim - 2)}`,
    ),
  ]);
});
