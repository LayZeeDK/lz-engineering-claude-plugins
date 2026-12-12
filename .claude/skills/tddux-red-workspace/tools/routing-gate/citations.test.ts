import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { parseRoutingBranches } from '../lib/routing/branches.ts';
import { routingSurfaces } from '../lib/routing/surfaces.ts';
import { affirmsBehaviorChangeAsk, askPairings, askRouting, behaviorChangeAskTokens, citations, doingStepActs } from './citations.ts';
import { buildContext, readContext, refactorSkillFile } from './context.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');
const refactorStep1 = routingSurfaces.filter((s) => s.id === 'refactor-step1');

const branchC = 'Asking to improve structure without changing behavior -> tddux-refactor.';
const sweep = 'A sweep excludes behaviour changes (step 1) -- a make-a-failing-test-pass ask to tddux-tpp, an add-a-new-behavior ask to tddux-red.';

const doc = (options: { readonly c?: string; readonly sweep?: string | null; readonly pointer?: string; readonly anchor?: string } = {}): string =>
  [
    '## Decision procedure',
    '',
    '1. Classify.',
    '   a. Asking to make a failing test pass -> that is tddux-tpp.',
    '   b. Asking to add a new behavior -> tddux-red first, then tddux-tpp.',
    `   c. ${options.c ?? branchC}`,
    `4. ${options.pointer ?? 'Then follow Doing the step.'}`,
    '',
    `## ${options.anchor ?? 'Doing the step'}`,
    '',
    'Do it.',
    '',
    ...(options.sweep === null ? [] : ['## Whole-package / directory sweeps', '', options.sweep ?? sweep, '']),
  ].join('\n');

const run = (text: string): string[] =>
  citations(buildContext({ corpusShown: '', corpusProblems: [], markdown: new Map(), cases: [], surfaces: refactorStep1, texts: new Map([[refactorSkillFile, text]]) })).map(formatLine);

test('the behaviour-change ask tokens', () => {
  assert.deepEqual(behaviorChangeAskTokens, ['changing behavior', 'change behavior', 'add or change behavior', 'add a new behavior', 'failing test pass']);
});

test('affirmsBehaviorChangeAsk: a token counts unless a negator sits just before it', () => {
  assert.deepEqual(
    [
      'Asking to ADD A NEW BEHAVIOR',
      'improve structure without changing behavior',
      'not here; change behavior',
      'preserving the change behavior',
      'rather than add or change behavior',
      'without changing behavior. Then changing behavior',
      `not ${'x'.repeat(41)} changing behavior`,
      'never failing test pass',
      'no failing test pass',
      'tidy the code',
    ].map(affirmsBehaviorChangeAsk),
    [true, false, true, false, false, true, true, false, false, false],
  );
});

test('the citations pass when every cited skill and every pairing resolves against step 1', () => {
  assert.deepEqual(run(doc()), [
    '[cls-03] citations resolve inside tddux-refactor/SKILL.md',
    '  [PASS] [cls-03] sweep-rule citation is DISCRIMINATING -- behaviour-change destinations {tddux-tpp, tddux-red} is a strict subset of the 3 slugs, so a wrong citation can still fail',
    '  [PASS] [cls-03] sweep-rule citation resolves -- cites [tddux-tpp, tddux-red], each a step-1 behavior-change destination',
    '  [PASS] [cls-03] sweep-rule citation PAIRS each ask with the skill step 1 routes it to -- 2 ask-to-skill pairing(s) resolve against step 1',
    '  [PASS] [cls-03] doing-step anchor resolves -- heading present and named verbatim by the procedure',
    '',
  ]);
});

test('a swapped citation still resolves by set membership but fails the pairing', () => {
  const swapped = sweep.replace('ask to tddux-tpp, an add-a-new-behavior ask to tddux-red', 'ask to tddux-red, an add-a-new-behavior ask to tddux-tpp');

  assert.deepEqual(run(doc({ sweep: swapped })).slice(2, 4), [
    '  [PASS] [cls-03] sweep-rule citation resolves -- cites [tddux-red, tddux-tpp], each a step-1 behavior-change destination',
    '  [FAIL] [cls-03] sweep-rule citation PAIRS each ask with the skill step 1 routes it to -- 2 mispaired: "failing test pass" -> tddux-red but step 1 routes it to tddux-tpp; "add a new behavior" -> tddux-tpp but step 1 routes it to tddux-red',
  ]);
});

test('a citation of a skill step 1 does not route a behaviour change to fails', () => {
  assert.equal(
    run(doc({ sweep: 'Sweeps never take behaviour changes (step 1), and tddux-refactor runs them. A make-a-failing-test-pass ask goes to tddux-tpp.' }))[2],
    '  [FAIL] [cls-03] sweep-rule citation resolves -- cites [tddux-refactor], which step 1 does not route a behavior-change ask to',
  );
});

test('a sweep without a (step 1) citation fails both rows', () => {
  assert.deepEqual(run(doc({ sweep: 'A sweep is broad. It goes to tddux-tpp.' })).slice(2, 4), [
    '  [FAIL] [cls-03] sweep-rule citation resolves -- no sweep sentence carries a "(step 1)" citation, so the rule it cites cannot be checked',
    '  [FAIL] [cls-03] sweep-rule citation PAIRS each ask with the skill step 1 routes it to -- no ask-to-skill pairing found in the citing sentence(s), so the pairing cannot be checked -- set membership alone would let a swap pass',
  ]);
});

test('an absent sweep section is one failing row', () => {
  assert.deepEqual(run(doc({ sweep: null })).slice(2, 4), [
    '  [FAIL] [cls-03] sweep-rule citation resolves -- heading absent -- no "## Whole-package / directory sweeps" section',
    '  [PASS] [cls-03] doing-step anchor resolves -- heading present and named verbatim by the procedure',
  ]);
});

test('the discriminating row fails when every slug or no slug is a behaviour-change destination', () => {
  assert.deepEqual(
    [run(doc({ c: 'Asking to change behavior in place -> tddux-refactor.' }))[1], run(doc().replace(/failing test pass|add a new behavior/g, 'tidy'))[1]],
    [
      '  [FAIL] [cls-03] sweep-rule citation is DISCRIMINATING -- all 3 slugs are behavior-change destinations {tddux-tpp, tddux-red, tddux-refactor}, so the citation check below cannot fail -- it has degenerated into "some sentence contains a (step 1) citation"',
      '  [FAIL] [cls-03] sweep-rule citation is DISCRIMINATING -- no step-1 branch affirms a behavior-change ask, so the citation check has nothing to resolve against',
    ],
  );
});

test('the anchor fails without its heading or without the pointer naming it', () => {
  assert.deepEqual(
    [run(doc({ anchor: 'Doing it' })).at(-2), run(doc({ pointer: 'Then do it.' })).at(-2)],
    [
      '  [FAIL] [cls-03] doing-step anchor resolves -- no "## Doing the step" heading in tddux-refactor/SKILL.md',
      '  [FAIL] [cls-03] doing-step anchor resolves -- the decision procedure\'s prose pointer does not name "Doing the step" verbatim',
    ],
  );
});

test('askPairings counts only pairings with a slug after the ask, matched case-insensitively', () => {
  const routing = new Map([['add a new behavior', 'tddux-red']]);

  assert.deepEqual(
    [askPairings(['add a new behavior, no slug here', 'tddux-tpp then add a new behavior'], routing), askPairings(['add a new behavior to TDDUX-RED'], routing)],
    [
      { checked: 0, mispaired: [] },
      { checked: 1, mispaired: [] },
    ],
  );
});

test('askRouting maps each ask to the first destination of the first branch naming it, skipping negated and unrouted ones', () => {
  const surface = refactorStep1[0];

  assert.ok(surface !== undefined);

  const text = [
    '## Decision procedure',
    '',
    '1. Classify.',
    '   a. Asking to keep it without a failing test pass -> tddux-red.',
    '   b. Asking to make a failing-test pass, or change behavior -> that is tddux-tpp, then tddux-red.',
    '   c. Asking to make a failing test pass again -> tddux-refactor.',
    '   d. Asking to add a new behavior here.',
    '',
  ].join('\n');

  assert.deepEqual([...askRouting(parseRoutingBranches(text, surface).branches)], [
    ['change behavior', 'tddux-tpp'],
    ['failing test pass', 'tddux-tpp'],
  ]);
});

const acts = (text: string): string[] =>
  doingStepActs(buildContext({ corpusShown: '', corpusProblems: [], markdown: new Map(), cases: [], surfaces: [], texts: new Map([[refactorSkillFile, text]]) })).map(formatLine);

test('doing step acts: a doing section that acts passes, even when it quotes a request that limits it to advice', () => {
  assert.deepEqual(acts(doc().replace('Do it.', 'Make the change. A request "just suggest" gets the named move; do not commit.')), [
    "[cls-03] doing step -- the doing section tddux-refactor's procedure points to says the step acts",
    '  [PASS] [cls-03] doing step acts -- tddux-refactor -- no advise-only wording in the doing section',
    '',
  ]);
});

test('doing step acts: advise-only wording in the doing section fails, naming each phrase; outside it, nothing is read', () => {
  const advises = doc().replace('Do it.', 'Advise only; never\nact. Leave it, because a request is an invitation, not to change it.');
  const elsewhere = doc({ sweep: 'Advise only (step 1) -- a make-a-failing-test-pass ask to tddux-tpp, an add-a-new-behavior ask to tddux-red.' });

  assert.deepEqual(
    [acts(advises)[1], acts(elsewhere)[1], acts(doc({ anchor: 'Doing it' }))[1]],
    [
      '  [FAIL] [cls-03] doing step acts -- tddux-refactor -- the doing section advises instead of acting: [advise only | never act | not to change it]',
      '  [PASS] [cls-03] doing step acts -- tddux-refactor -- no advise-only wording in the doing section',
      '  [FAIL] [cls-03] doing step acts -- tddux-refactor -- no "## Doing the step" heading in tddux-refactor/SKILL.md',
    ],
  );
});

test('affirmsBehaviorChangeAsk: a negator of two words allows more than one space between them', () => {
  assert.equal(affirmsBehaviorChangeAsk('rather  than change behavior'), false);
});

test('a citation written (step1) counts, and only the citing sentence is read', () => {
  assert.deepEqual(
    [
      run(doc({ sweep: 'A sweep excludes behaviour changes (step1) -- a make-a-failing-test-pass ask to tddux-tpp.' })).slice(2, 4),
      run(doc({ sweep: 'Sweeps leave behaviour changes (step 1) to tddux-tpp. Then tddux-refactor tidies.' }))[2],
    ],
    [
      [
        '  [PASS] [cls-03] sweep-rule citation resolves -- cites [tddux-tpp], each a step-1 behavior-change destination',
        '  [PASS] [cls-03] sweep-rule citation PAIRS each ask with the skill step 1 routes it to -- 1 ask-to-skill pairing(s) resolve against step 1',
      ],
      '  [PASS] [cls-03] sweep-rule citation resolves -- cites [tddux-tpp], each a step-1 behavior-change destination',
    ],
  );
});

test('one behaviour-change destination is discriminating, and every unresolved citation is named', () => {
  const oneDestination = doc({ sweep: 'Sweeps (step 1) go to tddux-red, then tddux-refactor.' }).replace(
    'Asking to add a new behavior -> tddux-red first, then tddux-tpp.',
    'Asking to tidy -> tddux-red.',
  );

  assert.deepEqual(run(oneDestination).slice(1, 3), [
    '  [PASS] [cls-03] sweep-rule citation is DISCRIMINATING -- behaviour-change destinations {tddux-tpp} is a strict subset of the 3 slugs, so a wrong citation can still fail',
    '  [FAIL] [cls-03] sweep-rule citation resolves -- cites [tddux-red, tddux-refactor], which step 1 does not route a behavior-change ask to',
  ]);
});

test('an ask matches its branch and its citing sentence in any letter case', () => {
  const surface = refactorStep1[0];

  assert.ok(surface !== undefined);

  const text = ['## Decision procedure', '', '1. Classify.', '   a. Asking to make a FAILING TEST PASS -> tddux-tpp.', '   b. Other.', ''].join('\n');

  assert.deepEqual(
    [[...askRouting(parseRoutingBranches(text, surface).branches)], askPairings(['A FAILING-TEST-PASS ask to tddux-tpp'], new Map([['failing test pass', 'tddux-tpp']]))],
    [[['failing test pass', 'tddux-tpp']], { checked: 1, mispaired: [] }],
  );
});

test('the anchor row names both reasons when the heading and the pointer are both missing', () => {
  assert.equal(
    run(doc({ anchor: 'Doing it', pointer: 'Then do it.' })).at(-2),
    '  [FAIL] [cls-03] doing-step anchor resolves -- no "## Doing the step" heading in tddux-refactor/SKILL.md; the decision procedure\'s prose pointer does not name "Doing the step" verbatim',
  );
});

test('the real tree passes every citation row and the doing-step row', () => {
  const result = readContext(repoRoot);

  assert.ok(result.ok);
  assert.deepEqual(
    [...citations(result.context), ...doingStepActs(result.context)]
      .map(formatLine)
      .filter((line) => line.startsWith('  [FAIL]')),
    [],
  );
});
