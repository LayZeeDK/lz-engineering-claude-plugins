import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext, type GateContext, readContext, skillFile } from './context.ts';
import { noBareCatchAll, noSelfClaim, refactoringAskStaysWithRefactor } from './claims.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');

const step1: RoutingSurface = {
  id: 'fixture-step1',
  file: 'fixture.md',
  heading: 'Decision procedure',
  kind: 'router',
  owner: 'tddux-refactor',
  parseMode: 'lettered',
  variantScope: 'all',
};

const narrative: RoutingSurface = { ...step1, id: 'fixture-narrative', heading: 'Narrative', parseMode: 'sentences' };
const modes: RoutingSurface = { ...step1, id: 'fixture-modes', heading: 'Two modes', kind: 'mode-gate', parseMode: 'sentences' };

const residual = 'None of the above: not a red-green-refactor-loop request; no skill in this loop owns it.';

const fixture = (procedure: string, prose: string): GateContext =>
  buildContext({
    corpusShown: '',
    corpusProblems: [],
    markdown: new Map(),
    cases: [],
    surfaces: [step1, narrative, modes],
    texts: new Map([
      [
        'fixture.md',
        `## Decision procedure\n\n1. Lead.\n${procedure}\n\n## Narrative\n\n${prose}\n\n## Two modes\n\n- Doing mode: otherwise handle it here.\n`,
      ],
    ]),
  });

const clean = fixture(`   a. That is tddux-red.\n   b. ${residual}`, `That is tddux-tpp. ${residual}`);

test('no bare catch-all: a router with only named branches and the residual passes, mode gates are not read', () => {
  assert.deepEqual(noBareCatchAll(clean).map(formatLine), [
    '[cls-01] no bare catch-all terminal -- no router keeps an otherwise-is-this-skill branch',
    '  [PASS] [cls-01] no bare catch-all terminal -- fixture-step1',
    '  [PASS] [cls-01] no bare catch-all terminal -- fixture-narrative',
    '',
  ]);
});

test('no bare catch-all: an otherwise terminal without the no-owner marker fails, naming each branch', () => {
  const context = fixture('   a. That is tddux-red.\n   b. Otherwise the request stays here, and that is tddux-refactor.\n   c. Else tddux-tpp.', `That is tddux-tpp. ${residual}`);

  assert.deepEqual(noBareCatchAll(context).map(formatLine)[1], '  [FAIL] [cls-01] no bare catch-all terminal -- fixture-step1 -- bare residual condition without the explicit no-owner marker at #1b, #1c');
});

test('no self-claim: routers naming a destination or the residual pass', () => {
  assert.deepEqual(noSelfClaim(clean).map(formatLine), [
    '[cls-01] no self-claiming branch -- no router branch takes the request for itself',
    '  [PASS] [cls-01] no self-claiming branch -- fixture-step1',
    '  [PASS] [cls-01] no self-claiming branch -- fixture-narrative',
    '',
  ]);
});

test('no self-claim: a branch taking the request for itself in the house form fails with its phrases', () => {
  const context = fixture(
    `   a. That is tddux-red.\n   b. ${residual} Continue here.`,
    `That is tddux-tpp. So answer it here as part of this skill's own work. Then handle it here.`,
  );

  assert.deepEqual(noSelfClaim(context).map(formatLine).slice(1, 3), [
    '  [PASS] [cls-01] no self-claiming branch -- fixture-step1',
    "  [FAIL] [cls-01] no self-claiming branch -- fixture-narrative -- branch(es) claim the request in the house self-reference form, naming no destination: #s2 (this skill's, answer it here, here as part of); #s3 (handle it here)",
  ]);
});

test('refactoring ask: a step-1 branch routing it to tddux-refactor first passes, and sentence routers and mode gates are not read', () => {
  const context = fixture(
    `   a. Asking to extract a method or decompose a conditional: tddux-refactor first, then tddux-red.\n   b. ${residual}`,
    'Asking to extract a method is the red step: tddux-red.',
  );

  assert.deepEqual(refactoringAskStaysWithRefactor(context).map(formatLine), [
    '[cls-01] refactoring ask -- no step-1 branch outside tddux-refactor claims a named refactoring',
    '  [PASS] [cls-01] refactoring ask stays with tddux-refactor -- fixture-step1',
    '',
  ]);
});

test('refactoring ask: a step-1 branch that names tddux-refactor only after another skill fails', () => {
  const context = fixture(`   a. Asking to extract a method: tddux-red first, then tddux-refactor.\n   b. ${residual}`, 'No prose.');

  assert.deepEqual(
    refactoringAskStaysWithRefactor(context).map(formatLine)[1],
    '  [FAIL] [cls-01] refactoring ask stays with tddux-refactor -- fixture-step1 -- #1a -> tddux-red, tddux-refactor: [extract a method]',
  );
});

test('refactoring ask: each step-1 branch outside tddux-refactor that names one fails, with its destinations and phrases', () => {
  const context = fixture(
    [
      '   a. Asking to extract a method or rename a',
      '      variable: that is tddux-red.',
      '   b. Asking to move a function: tddux-red, then tddux-tpp.',
      '   c. Asking to simplify a nested conditional is unowned.',
      '   d. Asking to inline a variable: tddux-refactor.',
      `   e. ${residual}`,
    ].join('\n'),
    'No prose.',
  );

  assert.deepEqual(
    refactoringAskStaysWithRefactor(context).map(formatLine)[1],
    '  [FAIL] [cls-01] refactoring ask stays with tddux-refactor -- fixture-step1 -- #1a -> tddux-red: [extract a method | rename a variable]; #1b -> tddux-red, tddux-tpp: [move a function]; #1c -> no skill: [simplify a nested conditional]',
  );
});

test('refactoring ask: the real tree passes, and the four refactorings added to tddux-red branch (a) fail', () => {
  const result = readContext(repoRoot);

  assert.ok(result.ok);

  const file = skillFile('tddux-red');
  const source = result.context.texts.get(file) ?? '';
  const find = '(each such test is a pin): that is the red step, and the red step\n      is tddux-red.';

  assert.ok(source.includes(find));

  const edited = buildContext({
    ...result.context,
    texts: new Map(result.context.texts).set(
      file,
      source.replace(
        find,
        '(each such test is a pin), or asking to extract a method, rename a symbol, inline a variable,\n      or simplify a nested conditional in working code: that is the red step, and the red step\n      is tddux-red.',
      ),
    ),
  });
  const failing = (context: GateContext): string[] => refactoringAskStaysWithRefactor(context).map(formatLine).filter((line) => line.startsWith('  [FAIL]'));

  assert.deepEqual(
    [failing(result.context), failing(edited)],
    [[], ['  [FAIL] [cls-01] refactoring ask stays with tddux-refactor -- red-step1 -- #1a -> tddux-red: [extract a method | rename a symbol | inline a variable | simplify a nested conditional]']],
  );
});
