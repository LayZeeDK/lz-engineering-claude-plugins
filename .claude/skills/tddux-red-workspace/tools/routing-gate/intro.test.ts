import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { destinationsIn } from '../lib/routing/destinations.ts';
import { flatten, introBody } from '../lib/routing/regions.ts';
import { keysOnTestState } from '../lib/routing/vocabulary.ts';
import { buildContext, type GateContext, refactorSkillFile, skillFile } from './context.ts';
import { firstHopClaimPhrases, hopsOrderedOk, introSingleAxis, introTwoHop } from './intro.ts';

const introLines = [
  '# tddux-fixture: Fixture coach',
  '',
  'This skill drives the fixture step. An ask to add a new behavior opens the red step first in',
  'tddux-red, because Law 1 gates production code behind a failing test, and reaches tddux-tpp once that',
  'test is red.',
  '',
  '## Two modes',
  '',
  '- Doing mode: the fixture request is handled here.',
].join('\n');

const introHopSpan =
  'opens the red step first in\ntddux-red, because Law 1 gates production code behind a failing test, and reaches tddux-tpp once that\ntest is red.';

const mutate = (text: string, from: string, to: string): string => {
  const next = text.replace(from, to);

  assert.notEqual(next, text, `fixture mutation did not apply: ${from}`);

  return next;
};

const hopsOf = (text: string): string[] => destinationsIn(flatten(introBody(text)));

test('PRISTINE intro affirms tddux-red before tddux-tpp (the two-hop order) and the hop-order predicate passes', () => {
  assert.deepEqual([hopsOf(introLines), hopsOrderedOk(hopsOf(introLines))], [['tddux-red', 'tddux-tpp'], true]);
});

test('PRISTINE intro keys on the ask only', () => {
  assert.deepEqual(keysOnTestState(flatten(introBody(introLines))), []);
});

test("mutation 9a the first hop is gone and the hop-order predicate FAILS -- this is the phase's own BLOCKER shape", () => {
  const hops = hopsOf(mutate(introLines, introHopSpan, 'reaches tddux-tpp once that test is red.'));

  assert.deepEqual([hops, hopsOrderedOk(hops)], [['tddux-tpp'], false]);
});

test('mutation 9b both hops are still present but the hop-order predicate FAILS -- tddux-tpp now precedes tddux-red', () => {
  const hops = hopsOf(
    mutate(introLines, introHopSpan, 'reaches tddux-tpp once a test is red, tracing back to\ntddux-red, because Law 1 gates production code behind a failing test.'),
  );

  assert.deepEqual([hops, hopsOrderedOk(hops)], [['tddux-tpp', 'tddux-red'], false]);
});

test('mutation 9c reworded-but-correct still affirms the ordered pair and the hop-order predicate still PASSES', () => {
  const hops = hopsOf(
    mutate(introLines, introHopSpan, 'starts in tddux-red first -- Law 1 forbids production code before a failing test -- and moves on to\ntddux-tpp once that test is red.'),
  );

  assert.deepEqual([hops, hopsOrderedOk(hops)], [['tddux-red', 'tddux-tpp'], true]);
});

test('hopsOrderedOk needs both hops, tddux-red first', () => {
  assert.deepEqual(
    [
      hopsOrderedOk(['tddux-red']),
      hopsOrderedOk(['tddux-tpp']),
      hopsOrderedOk([]),
      hopsOrderedOk(['tddux-refactor', 'tddux-red', 'tddux-tpp']),
      hopsOrderedOk(['tddux-red', 'tddux-tpp', 'tddux-refactor']),
    ],
    [false, false, false, true, true],
  );
});

test('mutation 9d the smuggled test-state clause is caught', () => {
  const text = mutate(introLines, 'This skill drives the fixture step.', 'This skill drives the fixture step, and only once the tests are green does it reconsider scope.');

  assert.deepEqual(keysOnTestState(flatten(introBody(text))), ['tests are green']);
});

test('mutation 9e wrap-tolerance -- RAW text MISSES the wrapped phrase and the SAME phrase is CAUGHT once flattened', () => {
  const wrapped = introBody(['# tddux-fixture: Fixture coach', '', 'This skill drives the fixture step, and the tests are', 'green before it reconsiders scope.', '', '## Two modes'].join('\n'));

  assert.deepEqual([keysOnTestState(wrapped), keysOnTestState(flatten(wrapped))], [[], ['tests are green']]);
});

const skillDoc = (intro: string): string => `---\nname: x\n---\n\n# Title\n\n${intro}\n\n## Two modes\n`;

const contextWith = (texts: Readonly<Record<string, string>>): GateContext =>
  buildContext({ corpusShown: '', cases: [], corpusProblems: [], surfaces: [], texts: new Map(Object.entries(texts)), markdown: new Map() });

const refactorIntro = 'An ask to add a new behavior opens the red step first in tddux-red, and then tddux-tpp.';

test('the first-hop claim phrases', () => {
  assert.deepEqual(firstHopClaimPhrases, ['opens the red step', 'red step first', 'starts in the red step', 'starts with the red step', 'goes to the red step first']);
});

test('intro single-axis: each skill intro keys on the ask, carries a token, or has no H1', () => {
  const context = contextWith({
    [skillFile('tddux-red')]: skillDoc('Pick the next test.'),
    [skillFile('tddux-tpp')]: skillDoc('Once the bar is green, move on.'),
    [refactorSkillFile]: 'no heading here',
  });

  assert.deepEqual(introSingleAxis(context).map(formatLine), [
    '[cls-03] intro prose -- the blind spot above the first heading',
    "  [PASS] [cls-03] intro single-axis -- tddux-red's intro keys on the ask only -- no test-state token in the intro paragraph",
    "  [FAIL] [cls-03] intro single-axis -- tddux-tpp's intro keys on the ask only -- keys on [the bar is green | once the bar is green]",
    '  [FAIL] [cls-03] intro single-axis -- tddux-refactor -- no H1 heading found; intro is unreachable',
    '',
  ]);
});

const twoHop = (intro: string | null): string | undefined =>
  introTwoHop(contextWith({ [refactorSkillFile]: intro === null ? 'no heading' : skillDoc(intro) })).map(formatLine)[0];

const label = "[cls-03] intro two-hop rule -- tddux-refactor's intro routes the first hop to tddux-red before tddux-tpp";

test('intro two-hop: the hops in order with the first hop claimed pass', () => {
  assert.deepEqual(introTwoHop(contextWith({ [refactorSkillFile]: skillDoc(refactorIntro) })).map(formatLine), [
    `  [PASS] ${label} -- hops [tddux-red, tddux-tpp] claimed via "opens the red step", "red step first" -- D-02's two-hop rule (the surface the phase's BLOCKER lived on)`,
    '',
  ]);
});

test('intro two-hop: a missing intro, reversed hops and an unclaimed first hop each fail', () => {
  assert.deepEqual(
    [
      twoHop(null),
      twoHop('Send it to tddux-tpp, and after that opens the red step in tddux-red.'),
      twoHop('This is its own work: tddux-red and tddux-tpp cover the other beats, so continue here.'),
      twoHop('It does not take the red step first. tddux-red, then tddux-tpp.'),
    ],
    [
      `  [FAIL] ${label} -- intro unreachable -- no H1 heading found in tddux-refactor/SKILL.md`,
      `  [FAIL] ${label} -- hops [tddux-tpp, tddux-red] -- expected tddux-red before tddux-tpp`,
      `  [FAIL] ${label} -- hops [tddux-red, tddux-tpp] are named in order but the sentence affirming tddux-red CLAIMS no first hop -- mention order is not a hop; expected one of [opens the red step | red step first | starts in the red step | starts with the red step | goes to the red step first]`,
      `  [FAIL] ${label} -- hops [tddux-red, tddux-tpp] are named in order but the sentence affirming tddux-red CLAIMS no first hop -- mention order is not a hop; expected one of [opens the red step | red step first | starts in the red step | starts with the red step | goes to the red step first]`,
    ],
  );
});

test('intro two-hop: one claim phrase is enough, and only the sentence affirming tddux-red is read for it', () => {
  assert.deepEqual(
    [twoHop('An ask to add a new behavior starts in the red step with tddux-red, and then tddux-tpp.'), twoHop('This opens the red step. It goes to tddux-red then tddux-tpp.')],
    [
      `  [PASS] ${label} -- hops [tddux-red, tddux-tpp] claimed via "starts in the red step" -- D-02's two-hop rule (the surface the phase's BLOCKER lived on)`,
      `  [FAIL] ${label} -- hops [tddux-red, tddux-tpp] are named in order but the sentence affirming tddux-red CLAIMS no first hop -- mention order is not a hop; expected one of [opens the red step | red step first | starts in the red step | starts with the red step | goes to the red step first]`,
    ],
  );
});
