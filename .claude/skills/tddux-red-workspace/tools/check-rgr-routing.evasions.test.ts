import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type Evasion, evasions, listLines, parseEvasions, shapeProblems } from './check-rgr-routing.evasions.ts';

const base = { id: 'X1', open: 'closed', what: 'probe what', claim: 'probe claim', file: 'a.md', find: 'old', repl: 'new' };

test('a well-formed table has no shape problem', () => {
  assert.deepEqual(
    shapeProblems([
      { ...base, verdict: 'caught', expect: 'label' },
      { ...base, id: 'X2', verdict: 'open', ceiling: 'reason' },
      { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
    ]),
    [],
  );
});

test('the shipped table has no shape problem', () => {
  assert.deepEqual(shapeProblems(evasions), []);
});

for (const [name, entry, problem] of [
  ['an unknown verdict', { ...base, verdict: 'closed' }, 'X1 -- verdict "closed" is not one of caught, open, ceiling'],
  ['a missing verdict', { ...base, expect: 'label' }, 'X1 -- verdict undefined is not one of caught, open, ceiling'],
  ['a caught entry without `expect`', { ...base, verdict: 'caught', ceiling: 'reason' }, 'X1 -- a caught entry needs an `expect` label'],
  ['an open entry without `ceiling`', { ...base, verdict: 'open', expect: 'label' }, 'X1 -- an open entry needs a `ceiling` reason'],
  ['a ceiling entry without `ceiling`', { ...base, verdict: 'ceiling' }, 'X1 -- an ceiling entry needs a `ceiling` reason'],
  ['a caught entry whose `expect` is not a string', { ...base, verdict: 'caught', expect: 3 }, 'X1 -- a caught entry needs an `expect` label'],
  ['an entry that is not an object', 'X1', 'undefined -- verdict undefined is not one of caught, open, ceiling'],
] as const) {
  test(`${name} gives one shape problem`, () => {
    assert.deepEqual(shapeProblems([{ ...base, id: 'ok', verdict: 'caught', expect: 'label' }, entry]), [problem]);
  });
}

test('parseEvasions keeps each entry and its verdict field', () => {
  const entries: Evasion[] = [
    { ...base, verdict: 'caught', expect: 'label', ceiling: 'ignored' },
    { ...base, id: 'X2', verdict: 'open', ceiling: 'reason' },
    { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
  ];

  assert.deepEqual(parseEvasions(entries), [
    { ...base, verdict: 'caught', expect: 'label' },
    { ...base, id: 'X2', verdict: 'open', ceiling: 'reason' },
    { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
  ]);
});

for (const entry of [
  { ...base, verdict: 'caught' },
  { ...base, verdict: 'open' },
  { ...base, verdict: 'ceiling' },
  { ...base, verdict: 'closed', expect: 'label', ceiling: 'reason' },
]) {
  test(`parseEvasions throws on a ${entry.verdict} entry that shapeProblems rejects`, () => {
    assert.throws(() => parseEvasions([entry]), { message: 'X1 -- malformed entry; check it with shapeProblems first' });
  });
}

test('listLines prints the header, one padded row per entry and the counts', () => {
  assert.deepEqual(
    listLines([
      { ...base, verdict: 'caught', expect: 'label' },
      { ...base, id: 'X22', open: 'OPEN-1', verdict: 'open', ceiling: 'reason' },
      { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
    ]),
    [
      'rgr-routing evasion suite -- recorded reproductions\n',
      '  X1    closed    caught      probe what',
      '  X22   OPEN-1    open        probe what',
      '  X3    closed    ceiling     probe what',
      '\n3 entries -- 1 caught, 1 open, 1 ceiling.',
    ],
  );
});
