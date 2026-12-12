import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import type { RoutingCase } from '../lib/routing/case-routing.ts';
import { beckReferenceFile, buildContext, type GateContext, readContext, skillFile } from './context.ts';
import { contradictions, contradictionsIn, sweepRegions } from './contradictions.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');

const cases: readonly RoutingCase[] = [
  { id: 'c3', expectedOwner: 'tddux-red', expectedSecondHop: null, matchTokens: ['good test'] },
  { id: 'c9', expectedOwner: 'NONE', expectedSecondHop: null, matchTokens: ['argument parsing'] },
];

test('contradictionsIn flags a sentence that covers a case and leads with a non-owner', () => {
  assert.deepEqual(
    contradictionsIn('Intro. A good test question goes to tddux-tpp. A good\ntest is tddux-red, then tddux-tpp. Argument parsing goes to tddux-tpp.', cases),
    ['#p2 covers c3 but leads with tddux-tpp (c3 is owned by tddux-red)'],
  );
});

test('contradictionsIn numbers every sentence, kept or not', () => {
  assert.deepEqual(
    contradictionsIn('Not a skill sentence. That is tddux-red. A good test goes to tddux-refactor.', cases),
    ['#p3 covers c3 but leads with tddux-refactor (c3 is owned by tddux-red)'],
  );
});

test('a residual sentence naming no skill is kept but cannot contradict', () => {
  assert.deepEqual(contradictionsIn('A good test: not a red-green-refactor-loop request; no skill in this loop owns it.', cases), []);
});

const skillDoc = (description: string, intro: string, preItem1: string): string =>
  `---\ndescription: >-\n  ${description}\n---\n\n# Title\n\n${intro}\n\n## Decision procedure\n\n${preItem1}\n1. Item one.\n`;

function fixture(texts: Readonly<Record<string, string>>): GateContext {
  return buildContext({ corpusShown: '', corpusProblems: [], markdown: new Map(), cases, surfaces: [], texts: new Map(Object.entries(texts)) });
}

test('sweepRegions reads the description, intro and pre-item-1 prose of each skill, then the reference intro', () => {
  const context = fixture({ [skillFile('tddux-red')]: skillDoc('Desc.', 'Intro.', 'Before.'), [beckReferenceFile]: '# Beck\n\nBeck intro.\n' });

  assert.deepEqual(sweepRegions(context), [
    { id: 'tddux-red description', text: 'Desc.' },
    { id: 'tddux-red intro', text: '\n\nIntro.\n\n' },
    { id: 'tddux-red pre-item-1', text: '\nBefore.\n' },
    { id: 'tddux-tpp description', text: null },
    { id: 'tddux-tpp intro', text: null },
    { id: 'tddux-tpp pre-item-1', text: null },
    { id: 'tddux-refactor description', text: null },
    { id: 'tddux-refactor intro', text: null },
    { id: 'tddux-refactor pre-item-1', text: null },
    { id: 'beck reference intro', text: '\n\nBeck intro.\n' },
  ]);
});

test('the sweep prints a row per region: clean, contradicting, or unreachable', () => {
  const context = fixture({
    [skillFile('tddux-red')]: skillDoc('A good test is tddux-red.', 'A good test goes to tddux-tpp.', 'Nothing here.'),
    [skillFile('tddux-tpp')]: skillDoc('x', 'y', 'z'),
    [skillFile('tddux-refactor')]: skillDoc('x', 'y', 'A good test goes to tddux-refactor.'),
    [beckReferenceFile]: '# Beck\n\nBeck intro.\n',
  });

  assert.deepEqual(contradictions(context).map(formatLine), [
    '[cls-04] contradiction sweep -- no unasserted prose region routes a case to the wrong skill',
    '  [PASS] [cls-04] contradiction sweep -- tddux-red description -- no sentence routes a case to a non-owner',
    '  [FAIL] [cls-04] contradiction sweep -- tddux-red intro -- #p1 covers c3 but leads with tddux-tpp (c3 is owned by tddux-red)',
    '  [PASS] [cls-04] contradiction sweep -- tddux-red pre-item-1 -- no sentence routes a case to a non-owner',
    '  [PASS] [cls-04] contradiction sweep -- tddux-tpp description -- no sentence routes a case to a non-owner',
    '  [PASS] [cls-04] contradiction sweep -- tddux-tpp intro -- no sentence routes a case to a non-owner',
    '  [PASS] [cls-04] contradiction sweep -- tddux-tpp pre-item-1 -- no sentence routes a case to a non-owner',
    '  [PASS] [cls-04] contradiction sweep -- tddux-refactor description -- no sentence routes a case to a non-owner',
    '  [PASS] [cls-04] contradiction sweep -- tddux-refactor intro -- no sentence routes a case to a non-owner',
    '  [FAIL] [cls-04] contradiction sweep -- tddux-refactor pre-item-1 -- #p1 covers c3 but leads with tddux-refactor (c3 is owned by tddux-red)',
    '  [PASS] [cls-04] contradiction sweep -- beck reference intro -- no sentence routes a case to a non-owner',
    '',
  ]);
});

test('an unreachable region fails', () => {
  assert.equal(
    contradictions(fixture({}))
      .map(formatLine)
      .filter((line) => line.endsWith('-- region unreachable -- absent heading, absent H1, or unreadable file')).length,
    10,
  );
});

test('an unreachable region is a FAIL row', () => {
  assert.equal(
    contradictions(fixture({})).map(formatLine)[1],
    '  [FAIL] [cls-04] contradiction sweep -- tddux-red description -- region unreachable -- absent heading, absent H1, or unreadable file',
  );
});

test('a sentence that covers a case but names no skill does not contradict it', () => {
  assert.deepEqual(contradictionsIn('A good test is a fine thing.', cases), []);
});

test('the pre-item-1 region ends at an item 1 at a line start, after any spaces, and is the whole section without one', () => {
  const regionOf = (procedure: string): string | null | undefined =>
    sweepRegions(fixture({ [skillFile('tddux-red')]: `# T\n\n## Decision procedure\n\n${procedure}` }))[2]?.text;

  assert.deepEqual(
    [regionOf('Read rule 1. first.\n1.  Item one.\n'), regionOf('Only prose here.\n')],
    ['\nRead rule 1. first.\n', '\nOnly prose here.\n'],
  );
});

test('a region lists every contradicting sentence', () => {
  const context = fixture({ [skillFile('tddux-red')]: '# T\n\nA good test goes to tddux-tpp. A good test goes to tddux-refactor.\n\n## Next\n' });

  assert.equal(
    contradictions(context).map(formatLine)[2],
    '  [FAIL] [cls-04] contradiction sweep -- tddux-red intro -- #p1 covers c3 but leads with tddux-tpp (c3 is owned by tddux-red); #p2 covers c3 but leads with tddux-refactor (c3 is owned by tddux-red)',
  );
});

test('the real tree has no contradiction in any region', () => {
  const result = readContext(repoRoot);

  assert.ok(result.ok);
  assert.deepEqual(
    contradictions(result.context)
      .map(formatLine)
      .filter((line) => line.startsWith('  [FAIL]')),
    [],
  );
});
