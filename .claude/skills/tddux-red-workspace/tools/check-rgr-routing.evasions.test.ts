import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

import { evasions, stayGreen } from './check-rgr-routing.evasions.ts';
import { attackEvasions } from './evasions/attack-entries.ts';
import { shapeProblems } from './evasions/shape.ts';
import { surfaceEvasions } from './evasions/surface-entries.ts';

test('the suite runs the surface entries, then the attack entries, and no stay-green entry', () => {
  assert.deepEqual([evasions, stayGreen], [[...surfaceEvasions, ...attackEvasions], []]);
});

test('the shipped table has no shape problem and no repeated id', () => {
  const ids = evasions.map((e) => e.id);

  assert.deepEqual([shapeProblems(evasions), ids.filter((id, index) => ids.indexOf(id) !== index)], [[], []]);
});

test('the command line runs one real entry against the real gate', () => {
  const result = spawnSync(process.execPath, [join(import.meta.dirname, 'check-rgr-routing.evasions.ts'), '--only', 'E1'], {
    encoding: 'utf8',
    env: { ...process.env },
  });

  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
  assert.match(result.stdout, /^ {2}\[CAUGHT {2}\] E1 \(closed\) -- exhaustive -- red-step1 routes$/m);
});

test('the command line lists every entry with --list, and refuses an --only that names none', () => {
  const run = (args: readonly string[]) =>
    spawnSync(process.execPath, [join(import.meta.dirname, 'check-rgr-routing.evasions.ts'), ...args], { encoding: 'utf8', env: { ...process.env } });
  const listed = run(['--list']);
  const refused = run(['--only', 'no-such-entry']);

  assert.deepEqual(
    [listed.status, listed.stdout.split('\n').filter((line) => /^ {2}\S/.test(line)).length, refused.status, refused.stdout],
    [0, evasions.length, 1, 'SUMMARY: EVASIONS RED -- --only no-such-entry names no entry; nothing was run\n'],
  );
});
