import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext } from './context.ts';
import { tieBreak, tieBreakRules } from './tie-break.ts';

const surface: RoutingSurface = {
  id: 'fixture-step1',
  file: 'fixture.md',
  heading: 'Decision procedure',
  kind: 'router',
  owner: 'tddux-red',
  parseMode: 'lettered',
  variantScope: 'all',
};

const procedure = (leadIn: string): string => `## Decision procedure\n\n1. ${leadIn}\n   a. That is tddux-red.\n   b. That is tddux-tpp.\n`;

const rules = 'Take the first branch that matches. A report of where they are is context. A multi-ask request goes to its primary ask.';

const run = (texts: Readonly<Record<string, string>>): string[] =>
  tieBreak(
    buildContext({
      corpusShown: '',
      corpusProblems: [],
      markdown: new Map(),
      cases: [],
      surfaces: [surface, { ...surface, id: 'other-step1', file: 'other.md' }, { ...surface, id: 'narrative', heading: 'Narrative', parseMode: 'sentences' }],
      texts: new Map(Object.entries(texts)),
    }),
  ).map(formatLine);

test('the three tie-break rules', () => {
  assert.deepEqual(tieBreakRules, ['first branch that matches', 'report of where they are', 'primary ask']);
});

test('a lead-in stating all three rules passes; a missing or unreachable lead-in fails; other surfaces are not read', () => {
  assert.deepEqual(run({ 'fixture.md': procedure(rules) }), [
    '[cls-04] step-1 tie-break rules -- the three rules that make overlapping branches deterministic',
    '  [PASS] [cls-04] tie-break rules -- fixture-step1 states first-match, self-report-is-context and primary-ask -- all three present',
    '  [FAIL] [cls-04] tie-break rules -- other-step1 -- lead-in unreachable -- heading or item 1 absent',
    '',
  ]);
});

test('a deleted or negated rule is MISSING', () => {
  const edited = rules.replace('Take the first branch', 'Do NOT take the first branch').replace(' A report of where they are is context.', '');

  assert.equal(
    run({ 'fixture.md': procedure(edited), 'other.md': procedure(rules) })[1],
    '  [FAIL] [cls-04] tie-break rules -- fixture-step1 states first-match, self-report-is-context and primary-ask -- MISSING [first branch that matches | report of where they are] -- without these the overlapping branches are non-deterministic and c8 has no single owner',
  );
});
