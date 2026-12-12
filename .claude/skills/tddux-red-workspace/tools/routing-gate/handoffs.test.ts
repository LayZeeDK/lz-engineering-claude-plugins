import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { buildContext, type GateContext, readContext, skillFile } from './context.ts';
import { forwardHandoffs, forwardHandoffsIn, handoffFloor, nextSkill } from './handoffs.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');

const fixture = (texts: Readonly<Record<string, string>>): GateContext =>
  buildContext({ corpusShown: '', corpusProblems: [], markdown: new Map(), cases: [], surfaces: [], texts: new Map(Object.entries(texts)) });

const shipped = {
  [skillFile('tddux-red')]: '6. Hand off forward to tddux-tpp. Once the test is red, making it pass is the green step.',
  [skillFile('tddux-tpp')]: 'Then it hands forward to tddux-refactor.',
  [skillFile('tddux-refactor')]: 'No handoff sentence here; the red you hand forward is elsewhere.',
};

test('the next skill in the loop for each skill', () => {
  assert.deepEqual(nextSkill, { 'tddux-red': 'tddux-tpp', 'tddux-tpp': 'tddux-refactor', 'tddux-refactor': 'tddux-red' });
});

test('forwardHandoffsIn reads both phrase shapes across a line wrap and in any case, in order', () => {
  assert.deepEqual(
    [
      forwardHandoffsIn('Hand off forward to tddux-tpp. Then HANDS FORWARD TO TDDUX-RED.'),
      forwardHandoffsIn('hand off\n   forward to\ntddux-refactor'),
      forwardHandoffsIn('hand forward to tddux-tpp'),
      forwardHandoffsIn('the red you hand forward to the green step'),
      forwardHandoffsIn('handoff forward to tddux-tpp, beckhand forward to tddux-red'),
      forwardHandoffsIn(''),
    ],
    [['tddux-tpp', 'tddux-red'], ['tddux-refactor'], ['tddux-tpp'], [], [], []],
  );
});

test('the handoff floor holds the handoffs each skill carries today', () => {
  assert.deepEqual(handoffFloor, { 'tddux-red': 1, 'tddux-tpp': 0, 'tddux-refactor': 0 });
});

test('the shipped wording passes, and a skill whose floor is 0 passes with no handoff', () => {
  assert.deepEqual(forwardHandoffs(fixture(shipped)).map(formatLine), [
    '[cls-01] forward handoff -- each skill hands forward to the next skill in the loop',
    '  [PASS] [cls-01] forward handoff -- tddux-red -- hands forward to [tddux-tpp]',
    '  [PASS] [cls-01] forward handoff -- tddux-tpp -- hands forward to [tddux-refactor]',
    '  [PASS] [cls-01] forward handoff -- tddux-refactor -- no forward handoff carried today (floor 0), so nothing to hold',
    '',
  ]);
});

test('a skill that loses the handoff it carries today fails below its floor', () => {
  const lines = forwardHandoffs(
    fixture({
      ...shipped,
      [skillFile('tddux-red')]: '6. Pass the test on to tddux-tpp.',
    }),
  ).map(formatLine);

  assert.deepEqual(lines.slice(1, 2), ['  [FAIL] [cls-01] forward handoff -- tddux-red -- 0 forward handoff(s) found; floor 1']);
});

test('a handoff naming any skill but the next one fails with the label, even beside a correct one', () => {
  const lines = forwardHandoffs(
    fixture({
      [skillFile('tddux-red')]: '6. Hand off forward to tddux-refactor.',
      [skillFile('tddux-tpp')]: 'Hand off forward to tddux-refactor. Then hand off forward to tddux-tpp.',
      [skillFile('tddux-refactor')]: 'Hands forward to tddux-red.',
    }),
  ).map(formatLine);

  assert.deepEqual(lines.slice(1, 4), [
    '  [FAIL] [cls-01] forward handoff -- tddux-red -- hands forward to [tddux-refactor]; expected only tddux-tpp',
    '  [FAIL] [cls-01] forward handoff -- tddux-tpp -- hands forward to [tddux-refactor, tddux-tpp]; expected only tddux-refactor',
    '  [PASS] [cls-01] forward handoff -- tddux-refactor -- hands forward to [tddux-red]',
  ]);
});

test('a skill whose every handoff names the next skill lists each one', () => {
  assert.equal(
    forwardHandoffs(fixture({ ...shipped, [skillFile('tddux-red')]: 'Hand off forward to tddux-tpp. Later it hands forward to tddux-tpp again.' })).map(formatLine)[1],
    '  [PASS] [cls-01] forward handoff -- tddux-red -- hands forward to [tddux-tpp, tddux-tpp]',
  );
});

test('the real tree passes: tddux-red hands forward to tddux-tpp', () => {
  const result = readContext(repoRoot);

  assert.ok(result.ok);
  assert.deepEqual(forwardHandoffs(result.context).map(formatLine).slice(1, 4), [
    '  [PASS] [cls-01] forward handoff -- tddux-red -- hands forward to [tddux-tpp]',
    '  [PASS] [cls-01] forward handoff -- tddux-tpp -- no forward handoff carried today (floor 0), so nothing to hold',
    '  [PASS] [cls-01] forward handoff -- tddux-refactor -- no forward handoff carried today (floor 0), so nothing to hold',
  ]);
});
