import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Leaf } from './catalog-walk.ts';
import { checkLeafCatalog, printReport } from './leaf-catalog.ts';
import { row, text } from './report.ts';

function leaf(base: string, name: string | null, h1Count = 1): Leaf {
  return { name, file: `catalog/${base}.md`, base, text: '', h1Count };
}

test('checkLeafCatalog gives a row per entry, a row per leaf without one H1 or with an unknown heading, and the present count', () => {
  const leaves = [leaf('a', 'A'), leaf('b1', 'B'), leaf('b2', 'B'), leaf('x', null, 2), leaf('d', 'D'), leaf('z', 'Z')];
  const result = checkLeafCatalog(
    leaves,
    [{ name: 'A' }, { name: 'B' }, { name: 'C' }, { name: 'D' }],
    ({ name }, { base }) => (name === 'D' ? [`no ${base}`, 'no more'] : []),
  );

  assert.deepEqual(result, {
    headingRows: [row(false, 'leaf x.md has exactly one level-1 heading', 'found 2')],
    entryRows: [
      row(true, 'A', ''),
      row(false, 'B', '2 leaves (expected exactly 1)'),
      row(false, 'C', '0 leaves found'),
      row(false, 'D', 'missing: no d; no more'),
    ],
    unknownRows: [row(false, 'unknown leaf heading: Z', 'catalog/z.md')],
    present: 2,
  });
});

test('checkLeafCatalog labels each row with the given label', () => {
  const { entryRows } = checkLeafCatalog([leaf('a', 'A')], [{ name: 'A', family: 'F' }, { name: 'B', family: 'G' }], () => [], ({ name, family }) => `[${family}] ${name}`);

  assert.deepEqual(entryRows, [row(true, '[F] A', ''), row(false, '[G] B', '0 leaves found')]);
});

test('printReport prints every line and the summary of the failure count, and returns 1 only when a row failed', () => {
  const printed: string[] = [];
  const summary = (failures: number) => `SUMMARY ${String(failures)}`;

  assert.equal(printReport([text('head'), row(true, 'ok', ''), row(false, 'bad', 'why')], summary, (line) => printed.push(line)), 1);
  assert.equal(printReport([row(true, 'ok', '')], summary, (line) => printed.push(line)), 0);
  assert.deepEqual(printed, ['head', '  [PASS] ok', '  [FAIL] bad -- why', 'SUMMARY 1', '  [PASS] ok', 'SUMMARY 0']);
});
