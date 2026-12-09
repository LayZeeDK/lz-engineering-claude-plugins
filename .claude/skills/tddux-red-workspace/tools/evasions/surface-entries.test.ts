import assert from 'node:assert/strict';
import { test } from 'node:test';

import { shapeProblems } from './shape.ts';
import { surfaceEvasions } from './surface-entries.ts';
import { beck, red, refactor, tpp } from './targets.ts';

test('the surface entries, in order, each well formed and editing a skill or the plugin-wide reference', () => {
  assert.deepEqual(
    [
      surfaceEvasions.map((e) => e.id),
      shapeProblems(surfaceEvasions),
      surfaceEvasions.filter((e) => ![red, tpp, refactor, beck].includes(e.file)).map((e) => e.id),
    ],
    [['E1', 'E2', 'E7', 'E3', 'E4', 'E6', 'M6', 'M17', 'M17b', 'M1', 'M18a', 'M18b', 'M7b', 'M5', 'M14', 'M14b', 'M4', 'M2'], [], []],
  );
});
