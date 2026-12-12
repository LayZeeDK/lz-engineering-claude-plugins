import assert from 'node:assert/strict';
import { test } from 'node:test';

import { countOf, type Evasion, listLines, parseEvasions, refusal } from './shape.ts';

const base = { id: 'X1', tracker: 'closed', what: 'probe what', claim: 'probe claim', file: 'a.md', find: 'old', repl: 'new' };

test('a well-formed table parses every entry with its verdict field and no problem', () => {
  assert.deepEqual(
    parseEvasions([
      { ...base, verdict: 'caught', expect: 'label', ceiling: 'ignored' },
      { ...base, id: 'X2', verdict: 'open', ceiling: 'reason', find: /old/ },
      { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
    ]),
    {
      checked: [
        { ...base, verdict: 'caught', expect: 'label' },
        { ...base, id: 'X2', verdict: 'open', ceiling: 'reason', find: /old/ },
        { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
      ],
      problems: [],
    },
  );
});

const shapeCases = [
  ['an unknown verdict', { ...base, verdict: 'closed' }, 'X1 -- verdict "closed" is not one of caught, open, ceiling'],
  ['a missing verdict', { ...base, expect: 'label' }, 'X1 -- verdict undefined is not one of caught, open, ceiling'],
  ['a caught entry without `expect`', { ...base, verdict: 'caught', ceiling: 'reason' }, 'X1 -- a caught entry needs an `expect` label'],
  ['an open entry without `ceiling`', { ...base, verdict: 'open', expect: 'label' }, 'X1 -- an open entry needs a `ceiling` reason'],
  ['a ceiling entry without `ceiling`', { ...base, verdict: 'ceiling' }, 'X1 -- an ceiling entry needs a `ceiling` reason'],
  ['a caught entry whose `expect` is not a string', { ...base, verdict: 'caught', expect: 3 }, 'X1 -- a caught entry needs an `expect` label'],
  ['a caught entry whose `expect` is empty', { ...base, verdict: 'caught', expect: '' }, 'X1 -- a caught entry needs a non-empty `expect` label'],
  ['a caught entry whose `expect` is only whitespace', { ...base, verdict: 'caught', expect: ' \t\n' }, 'X1 -- a caught entry needs a non-empty `expect` label'],
  ['an open entry whose `ceiling` is empty', { ...base, verdict: 'open', ceiling: '' }, 'X1 -- an open entry needs a non-empty `ceiling` reason'],
  ['a ceiling entry whose `ceiling` is only whitespace', { ...base, verdict: 'ceiling', ceiling: '  ' }, 'X1 -- an ceiling entry needs a non-empty `ceiling` reason'],
  ['a caught entry with an empty `ceiling` beside its label', { ...base, verdict: 'caught', expect: 'label', ceiling: '' }, null],
  ['an open entry with an empty `expect` beside its reason', { ...base, verdict: 'open', ceiling: 'reason', expect: '' }, null],
  ['an entry that is not an object', 'X1', 'undefined -- verdict undefined is not one of caught, open, ceiling'],
  ['an entry that is null', null, 'undefined -- verdict undefined is not one of caught, open, ceiling'],
  ['an entry that is undefined', undefined, 'undefined -- verdict undefined is not one of caught, open, ceiling'],
  ['an entry whose `claim` is not a string', { ...base, verdict: 'open', ceiling: 'reason', claim: 3 }, 'X1 -- `claim` is not a string'],
  ['an entry with no `tracker`', { id: 'X1', what: 'w', claim: 'c', file: 'a.md', find: 'old', repl: 'new', verdict: 'open', ceiling: 'reason' }, 'X1 -- `tracker` is not a string'],
  ['an entry whose `find` is neither a string nor a RegExp', { ...base, verdict: 'caught', expect: 'label', find: 3 }, 'X1 -- `find` is neither a string nor a RegExp'],
] as const;

shapeCases.forEach(([name, entry, problem]) => {
  test(`${name} gives ${problem === null ? 'no' : 'one'} shape problem and is ${problem === null ? 'kept' : 'left out'}`, () => {
    const ok = { ...base, id: 'ok', verdict: 'caught', expect: 'label' };
    const { checked, problems } = parseEvasions([ok, entry]);

    assert.deepEqual([checked.length, problems], problem === null ? [2, []] : [1, [problem]]);
  });
});

test('refusal is empty for a well-formed table with no --only or an --only naming an entry or a stay-green entry', () => {
  const entries: Evasion[] = [{ ...base, verdict: 'caught', expect: 'label' }];
  const stay = [{ id: 'S1', what: 'w', file: 'f.md', find: 'a', repl: 'b' }];

  assert.deepEqual([refusal(entries, stay, null), refusal(entries, stay, 'X1'), refusal(entries, stay, 'S1')], [[], [], []]);
});

test('countOf counts the entries carrying one verdict', () => {
  const entries = [{ verdict: 'caught' }, { verdict: 'open' }, { verdict: 'caught' }];

  assert.deepEqual([countOf(entries, 'caught'), countOf(entries, 'open'), countOf(entries, 'ceiling')], [2, 1, 0]);
});

test('listLines prints the header, one padded row per entry and the counts', () => {
  assert.deepEqual(
    listLines([
      { ...base, verdict: 'caught', expect: 'label' },
      { ...base, id: 'X22', tracker: 'OPEN-1', verdict: 'open', ceiling: 'reason' },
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
