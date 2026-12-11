import assert from 'node:assert/strict';
import { test } from 'node:test';

import { classifyCardinality, extractDestination, hop, noneLabel, skillLabels } from './extract.ts';

const affirmed = (text: string): readonly string[] => extractDestination(text).affirmed;

test('the closed label set, the residual label and the hop separator', () => {
  assert.deepEqual([skillLabels, noneLabel, hop], [['tddux-red', 'tddux-tpp', 'tddux-refactor'], 'NONE', ' -> ']);
});

test('classifyCardinality sorts zero, one and several names apart', () => {
  assert.deepEqual(
    [[], ['a'], ['a', 'b'], ['a', 'b', 'c']].map((list) => classifyCardinality(list)),
    ['zero', 'exactly-one', 'multiple', 'multiple'],
  );
});

test('one affirmed name is its own label', () => {
  assert.deepEqual(extractDestination('hand it to tddux-red'), { affirmed: ['tddux-red'], cardinality: 'exactly-one', label: 'tddux-red' });
});

test('no affirmed name is the residual label', () => {
  assert.deepEqual(extractDestination('Write one small test.'), { affirmed: [], cardinality: 'zero', label: 'NONE' });
});

test('two names keep their order of first affirmation in an informational label', () => {
  assert.deepEqual(extractDestination('Start in tddux-tpp. Later tddux-red.'), {
    affirmed: ['tddux-tpp', 'tddux-red'],
    cardinality: 'multiple',
    label: 'tddux-tpp -> tddux-red',
  });
});

test('three names have no label', () => {
  assert.deepEqual(extractDestination('tddux-refactor. tddux-red. tddux-tpp.'), {
    affirmed: ['tddux-refactor', 'tddux-red', 'tddux-tpp'],
    cardinality: 'multiple',
    label: null,
  });
});

test('a longer name that only starts with a tracked one, or one glued to a letter or digit, is refused', () => {
  assert.deepEqual(affirmed('use tddux-redux for state'), []);
  assert.deepEqual(affirmed('see .claude/skills/tddux-red-workspace/x'), []);
  assert.deepEqual(affirmed('xtddux-red and tddux-red9 and -tddux-red'), []);
  assert.deepEqual(affirmed('Hand it to TDDUX-RED.'), ['tddux-red']);
});

test('a name negated before or after it in its clause is not affirmed', () => {
  assert.deepEqual(affirmed('Do not hand this to tddux-refactor. Use tddux-red.'), ['tddux-red']);
  assert.deepEqual(affirmed('tddux-refactor is not the owner. tddux-red is.'), ['tddux-red']);
  assert.deepEqual(affirmed("It isn't tddux-tpp"), []);
});

test('a contrast word ends the negated part of the clause before a name', () => {
  assert.deepEqual(affirmed('not tddux-tpp but tddux-red'), ['tddux-red']);
  assert.deepEqual(affirmed('never tddux-tpp yet tddux-red'), ['tddux-red']);
});

test('a boundary word ends the clause after a name', () => {
  assert.deepEqual(affirmed('tddux-red and not tddux-tpp'), ['tddux-red']);
  assert.deepEqual(affirmed('tddux-red plus no extras'), ['tddux-red']);
  assert.deepEqual(affirmed('tddux-red because tddux-tpp cannot'), ['tddux-red']);
});

test('punctuation ends a clause in both directions', () => {
  assert.deepEqual(affirmed('No. tddux-red owns it.'), ['tddux-red']);
  assert.deepEqual(affirmed('tddux-red; no doubt.'), ['tddux-red']);
  assert.deepEqual(affirmed('no\ntddux-red'), ['tddux-red']);
});

test('a hedged guess retracted later in its sentence is not affirmed', () => {
  assert.deepEqual(affirmed('You might think tddux-tpp, but actually it is tddux-red.'), ['tddux-red']);
  assert.deepEqual(affirmed('At first glance tddux-tpp fits.'), ['tddux-tpp']);
  assert.deepEqual(affirmed('You might think about it. tddux-tpp, but really yes.'), ['tddux-tpp']);
  assert.deepEqual(affirmed('Initially tddux-tpp; in fact the job is done.'), []);
});

test('a negation counts only inside the clause: after the last mark and contrast word before a name, before the first mark after it', () => {
  assert.deepEqual(affirmed('a, no x, tddux-red'), ['tddux-red']);
  assert.deepEqual(affirmed('never x but not y yet tddux-red'), ['tddux-red']);
});

test('a hedge counts only in the sentence of the name, and so does the contrast that takes it back', () => {
  assert.deepEqual(affirmed('Fine. You might think tddux-tpp, but actually tddux-red.'), ['tddux-red']);
  assert.deepEqual(affirmed('You might think tddux-tpp. Really.'), ['tddux-tpp']);
});

test('every hedge and contrast phrase allows more than one space between its words', () => {
  assert.deepEqual(
    [
      'You might  think tddux-tpp, but actually it is tddux-red.',
      'You might be  tempted by tddux-tpp, but actually it is tddux-red.',
      'At  first tddux-tpp, but actually it is tddux-red.',
      'On  first  read tddux-tpp, but actually it is tddux-red.',
      'It is tempting  to  say tddux-tpp, but actually it is tddux-red.',
      'Initially tddux-tpp, in  fact tddux-red.',
    ].map(affirmed),
    [['tddux-red'], ['tddux-red'], ['tddux-red'], ['tddux-red'], ['tddux-red'], ['tddux-red']],
  );
});

// 50,000 characters with no mark and no contrast word: each clause and sentence reader takes well under a
// millisecond when it reads from the start of the text, and seconds when it retries from every position.
test('a long answer with no punctuation is read in linear time', () => {
  const started = performance.now();
  const names = affirmed(`${'word '.repeat(10_000)}tddux-red`);

  assert.deepEqual([names, performance.now() - started < 500], [['tddux-red'], true]);
});

test('a later affirmed occurrence counts at its own position', () => {
  assert.deepEqual(affirmed('Not tddux-tpp. Use tddux-red, then tddux-tpp.'), ['tddux-red', 'tddux-tpp']);
});
