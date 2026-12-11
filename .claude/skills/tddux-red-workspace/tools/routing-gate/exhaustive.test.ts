import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import type { RoutingCase } from '../lib/routing/case-routing.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext, type GateContext, readContext, textOf } from './context.ts';
import { atMostOne, exhaustive, nonStep1Routers } from './exhaustive.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');

const step1 = (owner: string): RoutingSurface => ({
  id: `${owner}-step1`,
  file: `${owner}.md`,
  heading: 'Decision procedure',
  kind: 'router',
  owner,
  parseMode: 'lettered',
  variantScope: 'all',
});

const narrative: RoutingSurface = { ...step1('tddux-red'), id: 'red-narrative', heading: 'Narrative', parseMode: 'sentences' };

const procedure = (...branches: string[]): string =>
  ['## Decision procedure', '', '1. Lead.', ...branches.map((b, i) => `   ${'abcdef'.charAt(i)}. ${b}`), ''].join('\n');

const residual = 'None of the above: not a red-green-refactor-loop request; no skill in this loop owns it.';
const redBranch = 'Asking what test comes next: that is tddux-red.';

const cases: readonly RoutingCase[] = [
  { id: 'c2', expectedOwner: 'tddux-red', expectedSecondHop: null, matchTokens: ['what test'] },
  { id: 'c9', expectedOwner: 'NONE', expectedSecondHop: null, matchTokens: ['argument parsing'] },
];

const fixture = (texts: Record<string, string>, surfaces: readonly RoutingSurface[] = [step1('tddux-red'), step1('tddux-tpp'), step1('tddux-refactor')]): GateContext =>
  buildContext({ corpusShown: '', cases, surfaces, texts: new Map(Object.entries(texts)) });

const allRouting = {
  'tddux-red.md': procedure(redBranch, residual),
  'tddux-tpp.md': procedure(redBranch, residual),
  'tddux-refactor.md': procedure(redBranch, residual),
};

const lines = (context: GateContext, family: (c: GateContext) => ReturnType<typeof exhaustive>): string[] => family(context).map(formatLine);

function realContext(): GateContext {
  const result = readContext(repoRoot);

  assert.ok(result.ok);

  return result.context;
}

function failures(rendered: readonly string[]): string[] {
  return rendered.filter((line) => line.startsWith('  [FAIL]'));
}

test('the real tree passes exhaustive, non-step-1 and at-most-one with one row per pair', () => {
  const context = realContext();
  const rendered = [exhaustive, nonStep1Routers, atMostOne].map((family) => lines(context, family));

  assert.deepEqual(
    [rendered.flatMap(failures), rendered.map((r) => r.filter((line) => line.startsWith('  [PASS]')).length)],
    [[], [39, 37, 13]],
  );
});

// Removes the words at their first place at or after the surface's own heading, so a skill's other sections keep them.
function withoutWords(context: GateContext, surfaceId: string, words: string): GateContext {
  const surface = context.surfaces.find((s) => s.id === surfaceId);

  assert.ok(surface !== undefined);

  const text = textOf(context, surface.file);
  const at = text.indexOf(`## ${surface.heading}`);
  const edited = text.slice(0, at) + text.slice(at).replace(new RegExp(words.split(' ').join('\\s+')), '');

  assert.ok(at >= 0);
  assert.notEqual(edited, text);

  return buildContext({ ...context, texts: new Map(context.texts).set(surface.file, edited) });
}

const asks: readonly { readonly id: string; readonly words: string }[] = [
  { id: 'c11', words: 'already writes its tests' },
  { id: 'c12', words: 'structure this test' },
  { id: 'c13', words: 'fail for the right reason' },
];

['red-step1', 'tpp-step1', 'refactor-step1'].forEach((table) => {
  asks.forEach(({ id, words }) => {
    test(`removing the ${id} ask from ${table} fails only its exhaustive row there`, () => {
      const context = realContext();
      const rowOf = (rendered: readonly string[]): string | undefined => rendered.find((line) => line.includes(`exhaustive -- ${table} routes ${id} --`));

      assert.deepEqual(
        [rowOf(lines(context, exhaustive)), failures(lines(withoutWords(context, table, words), exhaustive))],
        [
          `  [PASS] [cls-01] exhaustive -- ${table} routes ${id} -- tddux-red via #1a`,
          [`  [FAIL] [cls-01] exhaustive -- ${table} routes ${id} -- no branch on this surface routes it to tddux-red; tokens [${words}]`],
        ],
      );
    });
  });
});

test('exhaustive routes every case on every step-1 surface', () => {
  assert.deepEqual(lines(fixture(allRouting), exhaustive), [
    '[cls-01] exhaustive -- every step-1 procedure independently routes every corpus case',
    '  [PASS] [cls-01] exhaustive -- tddux-red-step1 routes c2 -- tddux-red via #1a',
    '  [PASS] [cls-01] exhaustive -- tddux-red-step1 routes c9 -- declared residual claims no owner, and nothing captures it via #1b',
    '  [PASS] [cls-01] exhaustive -- tddux-tpp-step1 routes c2 -- tddux-red via #1a',
    '  [PASS] [cls-01] exhaustive -- tddux-tpp-step1 routes c9 -- declared residual claims no owner, and nothing captures it via #1b',
    '  [PASS] [cls-01] exhaustive -- tddux-refactor-step1 routes c2 -- tddux-red via #1a',
    '  [PASS] [cls-01] exhaustive -- tddux-refactor-step1 routes c9 -- declared residual claims no owner, and nothing captures it via #1b',
    '',
  ]);
});

test('exhaustive fails the one surface that lost its own branch, naming the tokens', () => {
  assert.deepEqual(failures(lines(fixture({ ...allRouting, 'tddux-tpp.md': procedure(residual) }), exhaustive)), [
    '  [FAIL] [cls-01] exhaustive -- tddux-tpp-step1 routes c2 -- no branch on this surface routes it to tddux-red; tokens [what test]',
  ]);
});

test('a non-step-1 router routes the no-owner case and every case it covers', () => {
  const context = fixture({ 'tddux-red.md': `${procedure(redBranch, residual)}\n## Narrative\n\nAsking what test comes next is tddux-tpp. ${residual}\n` }, [
    step1('tddux-red'),
    { ...narrative, id: 'other-narrative' },
  ]);

  assert.deepEqual(lines(context, nonStep1Routers), [
    '[cls-01] non-step-1 routers -- every case a surface CLAIMS, it routes correctly',
    '  [PASS] [cls-01] coverage floor -- other-narrative still claims its measured cases -- covers [c2] (floor [])',
    '  [FAIL] [cls-01] non-step-1 router -- other-narrative routes c2 -- no branch on this surface routes it to tddux-red; tokens [what test]',
    '  [PASS] [cls-01] non-step-1 router -- other-narrative routes c9 -- declared residual claims no owner, and nothing captures it via #s2',
    '',
  ]);
});

test('a non-step-1 router skips a case it does not cover, and its floor fails when measured cases go missing', () => {
  const context = fixture({ 'tddux-red.md': `${procedure(redBranch, residual)}\n## Narrative\n\nA good test is tddux-red's.\n` }, [step1('tddux-red'), narrative]);

  assert.deepEqual(lines(context, nonStep1Routers), [
    '[cls-01] non-step-1 routers -- every case a surface CLAIMS, it routes correctly',
    '  [FAIL] [cls-01] coverage floor -- red-narrative still claims its measured cases -- ask-words for [c3, c4, c5, c6] have gone MISSING from this surface, which would silently exempt them from the routing assertion below',
    '  [FAIL] [cls-01] non-step-1 router -- red-narrative routes c9 -- no declared residual terminal on this surface; tokens [argument parsing]',
    '',
  ]);
});

test('a router with no coverage floor of its own has an empty floor', () => {
  const context = fixture({ 'tddux-red.md': `${procedure(redBranch, residual)}\n## Narrative\n\nThat is tddux-red. ${residual}\n` }, [
    step1('tddux-red'),
    { ...narrative, id: 'other-narrative' },
  ]);

  assert.equal(lines(context, nonStep1Routers)[1], '  [PASS] [cls-01] coverage floor -- other-narrative still claims its measured cases -- covers [] (floor [])');
});

test('at-most-one passes a case claimed by one procedure and a no-owner case claimed by none', () => {
  assert.deepEqual(lines(fixture(allRouting), atMostOne), [
    '[cls-02] at-most-one -- no case is self-claimed by two step-1 procedures',
    '  [PASS] [cls-02] at-most-one -- c2 claimed by at most one step-1 procedure -- claimed by tddux-red-step1',
    '  [PASS] [cls-02] at-most-one -- c9 (no-owner case) claimed by NO step-1 procedure -- claimed by no procedure for itself',
    '',
  ]);
});

test('at-most-one fails a case two procedures claim for themselves, and a no-owner case one claims', () => {
  const tppClaims = 'Asking what test comes next, or about argument parsing: that is tddux-tpp.';

  assert.deepEqual(failures(lines(fixture({ ...allRouting, 'tddux-tpp.md': procedure(tppClaims, residual) }), atMostOne)), [
    '  [FAIL] [cls-02] at-most-one -- c2 claimed by at most one step-1 procedure -- claimed for itself by 2 procedures: tddux-red-step1, tddux-tpp-step1',
    '  [FAIL] [cls-02] at-most-one -- c9 (no-owner case) claimed by NO step-1 procedure -- a no-owner case must be claimed by nobody, but 1 procedure(s) claim it for themselves: tddux-tpp-step1',
  ]);
});

test('a pass names every branch it went through, a failure every token, and a no-owner case lists every claimant', () => {
  const twoTokenCases: readonly RoutingCase[] = [
    { id: 'c2', expectedOwner: 'tddux-red', expectedSecondHop: null, matchTokens: ['what test', 'comes next'] },
    { id: 'c9', expectedOwner: 'NONE', expectedSecondHop: null, matchTokens: ['argument parsing'] },
  ];
  const claims = (owner: string): string => `Asking about argument parsing: that is ${owner}.`;
  const context = buildContext({
    corpusShown: '',
    cases: twoTokenCases,
    surfaces: [step1('tddux-red'), step1('tddux-tpp')],
    texts: new Map([
      ['tddux-red.md', procedure(redBranch, 'Asking what test comes next, again: tddux-red.', claims('tddux-red'), residual)],
      ['tddux-tpp.md', procedure(claims('tddux-tpp'), residual)],
    ]),
  });

  assert.deepEqual(
    [lines(context, exhaustive)[1], lines(context, exhaustive)[3], failures(lines(context, atMostOne))],
    [
      '  [PASS] [cls-01] exhaustive -- tddux-red-step1 routes c2 -- tddux-red via #1a, #1b',
      '  [FAIL] [cls-01] exhaustive -- tddux-tpp-step1 routes c2 -- no branch on this surface routes it to tddux-red; tokens [what test | comes next]',
      [
        '  [FAIL] [cls-02] at-most-one -- c9 (no-owner case) claimed by NO step-1 procedure -- a no-owner case must be claimed by nobody, but 2 procedure(s) claim it for themselves: tddux-red-step1, tddux-tpp-step1',
      ],
    ],
  );
});

test('the real red-step1 losing its own branch (a) fails exhaustive on that surface only', () => {
  const context = realContext();
  const file = 'plugins/tddux/skills/tddux-red/SKILL.md';
  const text = textOf(context, file);
  const edited = text.replace(/^ {3}a\. Asking which test to write next[^\n]*\n(?: {6}[^\n]*\n)*/m, '');

  assert.notEqual(edited, text);
  assert.deepEqual(
    failures(lines(buildContext({ ...context, texts: new Map(context.texts).set(file, edited) }), exhaustive)).map((line) => line.split(' -- ')[1]),
    ['red-step1 routes c2', 'red-step1 routes c3', 'red-step1 routes c8', 'red-step1 routes c10', 'red-step1 routes c11', 'red-step1 routes c12', 'red-step1 routes c13'],
  );
});
