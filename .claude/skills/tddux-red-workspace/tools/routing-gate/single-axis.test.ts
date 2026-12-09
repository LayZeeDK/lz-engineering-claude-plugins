import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext, type GateContext } from './context.ts';
import { branchSingleAxis, step1LeadInAxis, wholeSection } from './single-axis.ts';

const step1: RoutingSurface = {
  id: 'fixture-step1',
  file: 'fixture.md',
  heading: 'Decision procedure',
  kind: 'router',
  owner: 'tddux-red',
  parseMode: 'lettered',
  variantScope: 'all',
};

const modes: RoutingSurface = { ...step1, id: 'fixture-modes', heading: 'Two modes', kind: 'mode-gate', parseMode: 'sentences' };
const gone: RoutingSurface = { ...step1, id: 'gone-step1', file: 'gone.md' };

const fixture = (text: string, surfaces: readonly RoutingSurface[] = [step1, modes, gone]): GateContext =>
  buildContext({ corpusShown: '', cases: [], surfaces, texts: new Map([['fixture.md', text]]) });

const doc = (lead: string, branchA: string, item2: string, modesText: string): string =>
  `## Decision procedure\n\n1. ${lead}\n   a. ${branchA}\n   b. That is tddux-tpp.\n2. ${item2}\n\n## Two modes\n\n- Doing mode: ${modesText}\n`;

const clean = doc('Classify the ask.', 'That is tddux-red.', 'Name the step.', 'asks for a move.');

test('branch single-axis: branches keyed on the ask pass with their count', () => {
  assert.deepEqual(branchSingleAxis(fixture(clean)).map(formatLine), [
    '[cls-03] single-axis -- no branch keys on test state',
    '  [PASS] [cls-03] single-axis -- fixture-step1 has no test-state-keyed branch -- 2 branch(es) key on the ask only',
    '  [PASS] [cls-03] single-axis -- fixture-modes has no test-state-keyed branch -- 1 branch(es) key on the ask only',
    '  [PASS] [cls-03] single-axis -- gone-step1 has no test-state-keyed branch -- 0 branch(es) key on the ask only',
    '',
  ]);
});

test('branch single-axis: each test-state-keyed branch is named with its tokens', () => {
  const text = doc('Classify the ask.', 'Once the bar is green and nothing is failing yet, tddux-red.', 'Name the step.', 'the tests are green.');

  assert.deepEqual(branchSingleAxis(fixture(text)).map(formatLine).slice(1, 3), [
    '  [FAIL] [cls-03] single-axis -- fixture-step1 has no test-state-keyed branch -- #1a keys on [nothing is failing yet | the bar is green | once the bar is green]',
    '  [FAIL] [cls-03] single-axis -- fixture-modes has no test-state-keyed branch -- #s1 keys on [tests are green]',
  ]);
});

test('step-1 lead-in: a clean lead-in, a lead-in without letters, and an unreachable one', () => {
  const unlettered = buildContext({
    corpusShown: '',
    cases: [],
    surfaces: [step1, { ...step1, id: 'blob-step1', file: 'blob.md' }, gone],
    texts: new Map([
      ['fixture.md', clean],
      ['blob.md', '## Decision procedure\n\n1. One prose blob, no letters.\n'],
    ]),
  });

  assert.deepEqual(step1LeadInAxis(unlettered).map(formatLine), [
    '[cls-03] step-1 lead-in -- the blind spot before the first lettered branch',
    '  [PASS] [cls-03] step-1 lead-in single-axis -- fixture-step1 -- no test-state token in the lead-in prose',
    '  [PASS] [cls-03] step-1 lead-in single-axis -- blob-step1 -- no lettered sub-items, so the whole item is one branch and already judged above',
    '  [FAIL] [cls-03] step-1 lead-in single-axis -- gone-step1 -- lead-in unreachable -- no "## Decision procedure" section or no numbered item 1 in gone.md',
    '',
  ]);
});

test('step-1 lead-in: a token before the first lettered branch fails, and mode gates are not read', () => {
  const text = doc('Confirm all prior tests green first.', 'That is tddux-red.', 'Name the step.', 'the tests are green.');

  assert.deepEqual(step1LeadInAxis(fixture(text, [step1, modes])).map(formatLine).slice(1), [
    '  [FAIL] [cls-03] step-1 lead-in single-axis -- fixture-step1 -- keys on [all prior tests green]',
    '',
  ]);
});

test('whole-section: a token in item 2, outside every parsed branch, fails; an absent section fails', () => {
  const text = doc('Classify the ask.', 'That is tddux-red.', 'Wait until the suite is green.', 'asks for a move.');

  assert.deepEqual(wholeSection(fixture(text)).map(formatLine), [
    '[cls-03] whole-section single-axis -- no test-state token anywhere in a declared surface',
    '  [FAIL] [cls-03] whole-section single-axis -- fixture-step1 -- keys on [the suite is green] somewhere in the section (may be outside any parsed branch)',
    '  [PASS] [cls-03] whole-section single-axis -- fixture-modes -- no test-state token anywhere in the section, filtered or not',
    '  [FAIL] [cls-03] whole-section single-axis -- gone-step1 -- section unreachable -- no "## Decision procedure" line in gone.md',
    '',
  ]);
});

test('whole-section: a token wrapped across lines is caught once the section is flattened', () => {
  const text = doc('Classify the ask.', 'That is tddux-red.', 'Wait until the suite is\n   green.', 'asks for a move.');

  assert.equal(wholeSection(fixture(text, [step1])).map(formatLine)[1]?.startsWith('  [FAIL]'), true);
});
