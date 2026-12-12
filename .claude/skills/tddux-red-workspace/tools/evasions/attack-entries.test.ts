import assert from 'node:assert/strict';
import { test } from 'node:test';

import { attackEvasions } from './attack-entries.ts';
import { parseEvasions } from './shape.ts';
import { beck, corpus, red, refactor, tpp } from './targets.ts';

test('the attack entries, in order, each well formed and editing a target file', () => {
  assert.deepEqual(
    [
      attackEvasions.map((e) => e.id),
      parseEvasions(attackEvasions).problems,
      attackEvasions.filter((e) => ![red, tpp, refactor, beck, corpus].includes(e.file)).map((e) => e.id),
    ],
    [
      [
        'F1', 'F2', 'F3', 'F4', 'F4c', 'F4b', 'F5', 'F5b', 'F5c', 'F6', 'F7', 'M16', 'E5', 'M2b', 'M12', 'M8b', 'M8c', 'M10', 'M10b',
        'M11', 'M11b', 'M11c', 'M9', 'PIN1', 'PIN2', 'PIN3', 'PIN4', 'CLS5',
      ],
      [],
      [],
    ],
  );
});

function findOf(id: string): string | RegExp {
  const entry = attackEvasions.find((e) => e.id === id);

  if (entry === undefined) {
    throw new Error(`no attack entry ${id}`);
  }

  return entry.find;
}

test('the pins-clause anchors match their clause however it is wrapped, at every word gap', () => {
  const wrapped = (clause: string) => clause.replaceAll(' ', '\n      ');
  const withOr = wrapped(', or which tests to add to code that already works (each such test is a pin)');
  const withoutOr = wrapped(', which tests to add to code that already works (each such test is a pin)');

  assert.deepEqual(
    [withOr.replace(findOf('PIN1'), ''), withoutOr.replace(findOf('PIN2'), ''), withOr.replace(findOf('PIN3'), ''), withOr.replace(findOf('PIN4'), '')],
    ['', '', '', ''],
  );
});

test('the branch (e) anchors match the branch label only at the start of a line', () => {
  const label = '   e. None of (a) through (d)';

  assert.deepEqual(
    ['F4c', 'M16'].map((id) => [`x${label}\n`.replace(findOf(id), '<$1>'), `${label}\n`.replace(findOf(id), '<$1>')]),
    [
      [`x${label}\n`, `<${label}>\n`],
      [`x${label}\n`, `<${label}>\n`],
    ],
  );
});

test('the ceiling entries are the literal-phrase records, each with its reason', () => {
  assert.deepEqual(
    attackEvasions.filter((e) => e.verdict === 'ceiling').map((e) => [e.id, typeof e.ceiling === 'string' && e.ceiling.length > 0]),
    [
      ['F4b', true],
      ['F5c', true],
      ['M16', true],
      ['E5', true],
      ['M2b', true],
      ['M10b', true],
      ['M11c', true],
    ],
  );
});
