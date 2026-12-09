import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext, type GateContext } from './context.ts';
import { noBareCatchAll, noSelfClaim } from './claims.ts';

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
