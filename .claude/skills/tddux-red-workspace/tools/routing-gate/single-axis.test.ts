import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext, type GateContext, readContext, skillFile } from './context.ts';
import { branchSingleAxis, step1LeadInAxis, step1PreambleRoutesNowhere, wholeSection, wholeSkill } from './single-axis.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');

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
  buildContext({ corpusShown: '', corpusProblems: [], markdown: new Map(), cases: [], surfaces, texts: new Map([['fixture.md', text]]) });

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
    corpusProblems: [],
    markdown: new Map(),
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

const skillDoc = (body: string): string => `---\ndescription: tests are green\n---\n# Skill\n\nIntro: the bar is green.\n\n## First\n\nAsk only.\n\n## Second\n\n${body}\n`;

const skills = (red: string, tpp: string, refactor: string): GateContext =>
  buildContext({
    corpusShown: '',
    corpusProblems: [],
    markdown: new Map(),
    cases: [],
    surfaces: [],
    texts: new Map([
      [skillFile('tddux-red'), red],
      [skillFile('tddux-tpp'), tpp],
      [skillFile('tddux-refactor'), refactor],
    ]),
  });

test('whole-skill: section bodies keyed on the ask pass; the intro, frontmatter, headings and fenced code are not read', () => {
  const fenced = skillDoc('Code:\n\n  ```ts\n  // the tests are green\n  ```\n\nAsk only.');

  assert.deepEqual(wholeSkill(skills(skillDoc('Ask only.'), fenced, '## The suite is green\n\nAsk only.\n')).map(formatLine), [
    '[cls-03] whole-skill single-axis -- no test-state token in any section of a SKILL.md',
    '  [PASS] [cls-03] whole-skill single-axis -- tddux-red -- no test-state token in any section body',
    '  [PASS] [cls-03] whole-skill single-axis -- tddux-tpp -- no test-state token in any section body',
    '  [PASS] [cls-03] whole-skill single-axis -- tddux-refactor -- no test-state token in any section body',
    '',
  ]);
});

test('whole-skill: a token in any section body fails, naming each section, even wrapped or after a closed fence', () => {
  const lines = wholeSkill(
    skills(
      skillDoc('Once the tests are\n   green, stop.'),
      `${skillDoc('```\ncode\n```\nThe suite is green.')}\n## Third\n\nThe bar is green.\n`,
      '## Only\n\nAsk only.\n',
    ),
  ).map(formatLine);

  assert.deepEqual(lines.slice(1, 4), [
    '  [FAIL] [cls-03] whole-skill single-axis -- tddux-red -- ## Second: [tests are green]',
    '  [FAIL] [cls-03] whole-skill single-axis -- tddux-tpp -- ## Second: [the suite is green]; ## Third: [the bar is green]',
    '  [PASS] [cls-03] whole-skill single-axis -- tddux-refactor -- no test-state token in any section body',
  ]);
});

test('whole-skill: an empty SKILL.md or one with no "## " heading fails instead of passing with nothing read', () => {
  const lines = wholeSkill(skills('', '# Skill\n\n### Demoted\n\nAsk only.\n', '## Only\n\nAsk only.\n')).map(formatLine);

  assert.deepEqual(lines.slice(1, 4), [
    `  [FAIL] [cls-03] whole-skill single-axis -- tddux-red -- no "## " section found in ${skillFile('tddux-red')}`,
    `  [FAIL] [cls-03] whole-skill single-axis -- tddux-tpp -- no "## " section found in ${skillFile('tddux-tpp')}`,
    '  [PASS] [cls-03] whole-skill single-axis -- tddux-refactor -- no test-state token in any section body',
  ]);
});

test('step-1 heading region: prose before item 1 naming no skill or step passes; naming either fails; an unreachable region fails', () => {
  const procedure = (preamble: string): string => `## Decision procedure\n\n${preamble}1. Classify.\n   a. That is tddux-red.\n2. Then hand to tddux-tpp.\n`;
  const context = buildContext({
    corpusShown: '',
    corpusProblems: [],
    markdown: new Map(),
    cases: [],
    surfaces: [
      step1,
      { ...step1, id: 'routed-step1', file: 'routed.md' },
      { ...step1, id: 'stepped-step1', file: 'stepped.md' },
      { ...step1, id: 'bare-step1', file: 'bare.md' },
      gone,
      modes,
    ],
    texts: new Map([
      ['fixture.md', procedure('Run these steps in order; a stepwise refactoring is a red stepping stone.\n\n')],
      ['routed.md', procedure('Test files belong to\nTDDUX-Refactor, and tddux-tpp too.\n\n')],
      ['stepped.md', procedure('Test files belong to the Refactor\n   step, and failing ones to the green step.\n\n')],
      ['bare.md', procedure('')],
    ]),
  });

  assert.deepEqual(step1PreambleRoutesNowhere(context).map(formatLine), [
    '[cls-03] step-1 heading region -- the prose before item 1 names no skill',
    '  [PASS] [cls-03] step-1 heading region routes nowhere -- fixture-step1 -- no tddux-* slug or step name before item 1',
    '  [FAIL] [cls-03] step-1 heading region routes nowhere -- routed-step1 -- names [TDDUX-Refactor, tddux-tpp] before item 1',
    '  [FAIL] [cls-03] step-1 heading region routes nowhere -- stepped-step1 -- names [Refactor step, green step] before item 1',
    '  [PASS] [cls-03] step-1 heading region routes nowhere -- bare-step1 -- no tddux-* slug or step name before item 1',
    '  [FAIL] [cls-03] step-1 heading region routes nowhere -- gone-step1 -- region unreachable -- no "## Decision procedure" section or no numbered item 1 in gone.md',
    '',
  ]);
});

test('whole-skill and the step-1 heading region pass on the real tree', () => {
  const result = readContext(repoRoot);

  assert.ok(result.ok);
  assert.deepEqual(
    [...wholeSkill(result.context), ...step1PreambleRoutesNowhere(result.context)].map(formatLine).filter((line) => line.startsWith('  [FAIL]')),
    [],
  );
});

test('the single-axis rows list every offending branch and every token of a lead-in or a section', () => {
  const text = doc('Confirm all prior tests green and nothing failing yet.', 'Once the bar is green, tddux-red.', 'Name the step.', 'asks for a move.').replace(
    'b. That is tddux-tpp.',
    'b. When the suite is green, tddux-tpp.',
  );
  const context = fixture(text, [step1]);

  assert.deepEqual(
    [branchSingleAxis(context).map(formatLine)[1], step1LeadInAxis(context).map(formatLine)[1], wholeSection(context).map(formatLine)[1]],
    [
      '  [FAIL] [cls-03] single-axis -- fixture-step1 has no test-state-keyed branch -- #1a keys on [the bar is green | once the bar is green]; #1b keys on [the suite is green]',
      '  [FAIL] [cls-03] step-1 lead-in single-axis -- fixture-step1 -- keys on [all prior tests green | nothing failing yet]',
      '  [FAIL] [cls-03] whole-section single-axis -- fixture-step1 -- keys on [all prior tests green | nothing failing yet | the bar is green | once the bar is green | the suite is green] somewhere in the section (may be outside any parsed branch)',
    ],
  );
});

test('whole-skill: a section names its trimmed heading and every token, and only a whole fenced block at line starts is removed', () => {
  const lines = wholeSkill(
    skills(
      '## Spaced  \n\nThe tests are green and the code has a smell.\n',
      '## Joined\n\nthe bar is\n```\ncode\n```\ngreen\n\n## Inline\n\na ``` b\nthe tests are green\n```\n',
      '## Closed\n\n```\ncode ``` x\nthe tests are green\n```\n\n## Tail\n\n```\ncode\n``` the tests are green\n',
    ),
  ).map(formatLine);

  assert.deepEqual(lines.slice(1, 4), [
    '  [FAIL] [cls-03] whole-skill single-axis -- tddux-red -- ## Spaced: [tests are green | has a smell]',
    '  [FAIL] [cls-03] whole-skill single-axis -- tddux-tpp -- ## Joined: [the bar is green]; ## Inline: [tests are green]',
    '  [PASS] [cls-03] whole-skill single-axis -- tddux-refactor -- no test-state token in any section body',
  ]);
});

test('whole-section: a token wrapped across lines is caught once the section is flattened', () => {
  const text = doc('Classify the ask.', 'That is tddux-red.', 'Wait until the suite is\n   green.', 'asks for a move.');

  assert.equal(wholeSection(fixture(text, [step1])).map(formatLine)[1]?.startsWith('  [FAIL]'), true);
});
