import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseEvasions } from './shape.ts';
import { surfaceEvasions } from './surface-entries.ts';
import { beck, red, refactor, tpp } from './targets.ts';

test('the surface entries, in order, each well formed and editing a skill or the plugin-wide reference', () => {
  assert.deepEqual(
    [
      surfaceEvasions.map((e) => e.id),
      parseEvasions(surfaceEvasions).problems,
      surfaceEvasions.filter((e) => ![red, tpp, refactor, beck].includes(e.file)).map((e) => e.id),
    ],
    [['E1', 'E2', 'E7', 'E3', 'E4', 'E6', 'M6', 'M17', 'M17b', 'M1', 'M18a', 'M18b', 'M7b', 'M5', 'M14', 'M14b', 'M4', 'M2'], [], []],
  );
});

function findOf(id: string): string | RegExp {
  const entry = surfaceEvasions.find((e) => e.id === id);

  if (entry === undefined) {
    throw new Error(`no surface entry ${id}`);
  }

  return entry.find;
}

test('the branch-deleting anchors take a whole branch, every continuation line and nothing after it', () => {
  const branch = (label: string, next: string) => `   ${label}, tail\n      one\n      two\n   ${next}\n`;

  assert.deepEqual(
    [branch('a. Asking which test to write next', 'b. next').replace(findOf('E1'), ''), branch('e. None of (a) through (d)', 'f. next').replace(findOf('E2'), '')],
    ['   b. next\n', '   f. next\n'],
  );
});

test('the branch anchors match the branch label only at the start of a line', () => {
  const asked = '   a. Asking which test to write next\n';
  const none = '   e. None of (a) through (d)\n';

  assert.deepEqual(
    [`x${asked}`.replace(findOf('E1'), ''), `x${none}`.replace(findOf('E2'), ''), `x${none}`.replace(findOf('E7'), '<$1>'), none.replace(findOf('E7'), '<$1>')],
    [`x${asked}`, `x${none}`, `x${none}`, '<   e. None of (a) through (d)>\n'],
  );
});
