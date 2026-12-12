import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { parseRoutingBranches } from '../lib/routing/branches.ts';
import type { RoutingCase } from '../lib/routing/case-routing.ts';
import { type RoutingSurface, routingSurfaces } from '../lib/routing/surfaces.ts';
import { buildContext, type GateContext } from './context.ts';
import { casesById, editSurface, realGateContext, withoutWords } from './context-edits.ts';
import { nonStep1Routers } from './exhaustive.ts';
import { corpusFloor, corpusFloorOk, corpusFloorReasons, coverageFloor, scanFloor, scanFloorOk } from './floors.ts';

const pristine = [
  '# Fixture coach',
  '',
  '## Decision procedure',
  '',
  '1. Classify the request by what the developer is asking for.',
  '   a. Asking what test to write next -> the red step. That is tddux-red.',
  '   b. None of the above: this is not a red-green-refactor-loop request; no skill in this loop owns it.',
  '',
  '## Two modes',
  '',
  '- Doing mode: the request names code and asks which refactoring to apply.',
].join('\n');

const router: RoutingSurface = {
  id: 'fixture-router',
  file: 'fixture/coach.md',
  heading: 'Decision procedure',
  kind: 'router',
  owner: 'tddux-refactor',
  parseMode: 'lettered',
  variantScope: 'all',
};

const modeGate: RoutingSurface = { ...router, id: 'fixture-modes', heading: 'Two modes', kind: 'mode-gate', parseMode: 'sentences' };

const kase = (id: string, expectedOwner: string, expectedSecondHop: string | null, matchTokens: readonly string[]): RoutingCase => ({
  id,
  expectedOwner,
  expectedSecondHop,
  matchTokens,
});

const fixtureCases = [
  kase('f1', 'tddux-refactor', null, ['finished', 'test pass', 'what now']),
  kase('f2', 'tddux-red', 'tddux-tpp', ['add a new behavior']),
  kase('f3', 'NONE', null, ['argument parsing']),
];

const parseWith = (text: string) => (surface: RoutingSurface) => parseRoutingBranches(text, surface);

test('mutation 8 the corpus floor holds on the fixture corpus', () => {
  assert.equal(corpusFloorOk(fixtureCases), true);
});

test('mutation 8 an EMPTIED corpus fails the corpus floor', () => {
  assert.equal(corpusFloorOk([]), false);
});

test('mutation 8 a case with no usable matchTokens fails the corpus floor', () => {
  assert.equal(corpusFloorOk([...fixtureCases, kase('fx', 'tddux-red', null, ['  '])]), false);
});

test('the corpus floor fails without exactly three step-1 procedures', () => {
  assert.deepEqual(
    [corpusFloorOk(fixtureCases, routingSurfaces.filter((s) => s.id !== 'tpp-step1')), corpusFloorOk(fixtureCases, [...routingSurfaces, { ...router, id: 'extra-step1' }])],
    [false, false],
  );
});

test('mutation 8 the scan floor holds on the fixture surfaces', () => {
  assert.equal(scanFloorOk([router, modeGate], parseWith(pristine)), true);
});

test('mutation 8 an EMPTIED surface list fails the scan floor', () => {
  assert.equal(scanFloorOk([], parseWith(pristine)), false);
});

test('mutation 8 a surface whose text vanished fails the scan floor', () => {
  assert.deepEqual([scanFloorOk([router], parseWith('')), scanFloorOk([router, modeGate], parseWith(pristine.replace('## Two modes', '## Moved')))], [false, false]);
});

test('corpusFloorReasons names every broken claim, in order', () => {
  assert.deepEqual(corpusFloorReasons([], []), [
    'corpus carries zero cases',
    'surface list is empty',
    'expected 3 step-1 router surfaces, found 0',
    "expected exactly 1 no-owner case (D-01's declared residual), found 0",
    'expected exactly 1 ordered two-hop case (D-02), found 0 -- the ordered-pair arm of owns() is untested without it',
  ]);
  assert.deepEqual(
    corpusFloorReasons(
      [
        kase('a', 'NONE', 'tddux-tpp', ['x']),
        kase('b', 'NONE', 'nobody', ['', ' ']),
        kase('c', 'tddux-blue', null, ['y']),
      ],
      routingSurfaces,
    ),
    [
      'case(s) with no usable matchTokens: b',
      "expected exactly 1 no-owner case (D-01's declared residual), found 2 [a, b]",
      'expected exactly 1 ordered two-hop case (D-02), found 2 [a, b] -- the ordered-pair arm of owns() is untested without it',
      'expectedOwner outside [tddux-red | tddux-tpp | tddux-refactor | NONE]: c:tddux-blue',
      'expectedSecondHop outside [tddux-red | tddux-tpp | tddux-refactor]: b:nobody',
    ],
  );
});

test('the corpus floor row names the counts and the two pinned cases, or the reasons', () => {
  const context = (cases: readonly RoutingCase[]) => buildContext({ corpusShown: '', corpusProblems: [], markdown: new Map(), cases, surfaces: routingSurfaces, texts: new Map() });

  assert.deepEqual(
    [corpusFloor(context(fixtureCases)).map(formatLine), corpusFloor(context([])).map(formatLine)[0]?.slice(0, 60)],
    [
      [
        '  [PASS] [cls] corpus floor -- cases loaded with non-empty matchTokens, declared shape intact, over a non-empty surface list -- 3 cases, 11 surfaces, 3 step-1 procedures, 1 no-owner case (f3), 1 ordered two-hop (f2)',
        '',
      ],
      '  [FAIL] [cls] corpus floor -- cases loaded with non-empty m',
    ],
  );
});

test('corpusFloorReasons lists every offending case of a reason, and a lettered mode gate is no step-1 procedure', () => {
  const step1 = routingSurfaces.filter((s) => s.kind === 'router' && s.parseMode === 'lettered');

  assert.deepEqual(
    corpusFloorReasons(
      [
        kase('a', 'NONE', null, [' ']),
        kase('b', 'tddux-red', 'tddux-tpp', ['']),
        kase('c', 'tddux-blue', 'nobody', ['y']),
        kase('d', 'tddux-green', 'nowhere', ['z']),
      ],
      [...step1, { ...modeGate, id: 'lettered-gate', parseMode: 'lettered' }],
    ),
    [
      'case(s) with no usable matchTokens: a, b',
      'expected exactly 1 ordered two-hop case (D-02), found 3 [b, c, d] -- the ordered-pair arm of owns() is untested without it',
      'expectedOwner outside [tddux-red | tddux-tpp | tddux-refactor | NONE]: c:tddux-blue, d:tddux-green',
      'expectedSecondHop outside [tddux-red | tddux-tpp | tddux-refactor]: c:nobody, d:nowhere',
    ],
  );
});

test('a corpus parse problem fails the corpus floor row ahead of the shape reasons', () => {
  const context = buildContext({ corpusShown: '', corpusProblems: ['case "a" has no string expectedOwner'], markdown: new Map(), cases: fixtureCases, surfaces: routingSurfaces, texts: new Map() });

  assert.deepEqual(corpusFloor(context).map(formatLine), [
    '  [FAIL] [cls] corpus floor -- cases loaded with non-empty matchTokens, declared shape intact, over a non-empty surface list -- case "a" has no string expectedOwner',
    '',
  ]);
});

test('a failing corpus floor row joins its reasons', () => {
  assert.deepEqual(corpusFloor(buildContext({ corpusShown: '', corpusProblems: [], markdown: new Map(), cases: [], surfaces: [], texts: new Map() })).map(formatLine), [
    "  [FAIL] [cls] corpus floor -- cases loaded with non-empty matchTokens, declared shape intact, over a non-empty surface list -- corpus carries zero cases; surface list is empty; expected 3 step-1 router surfaces, found 0; expected exactly 1 no-owner case (D-01's declared residual), found 0; expected exactly 1 ordered two-hop case (D-02), found 0 -- the ordered-pair arm of owns() is untested without it",
    '',
  ]);
});

test('the scan floor prints one row per surface, with the branch count or the reason', () => {
  const context = buildContext({ corpusShown: '', corpusProblems: [], markdown: new Map(), cases: [], surfaces: [router, modeGate], texts: new Map([['fixture/coach.md', pristine.replace('## Two modes', '## Moved')]]) });

  assert.deepEqual(scanFloor(context).map(formatLine), [
    '[cls] scan floor -- every declared surface parses to at least one branch',
    '  [PASS] [cls] scan floor -- fixture-router -- 2 branch(es) from fixture/coach.md',
    '  [FAIL] [cls] scan floor -- fixture-modes -- heading absent -- no "## Two modes" line in this file (fixture/coach.md)',
    '',
  ]);
});

test('the coverage floor of each free router is the registry minus its omissions, once per case in corpus order', () => {
  const freeRouters = ['refactor-narrative', 'red-narrative', 'tpp-narrative', 'laws-classify', 'beck-seam'];

  assert.deepEqual(Object.fromEntries(freeRouters.map((id) => [id, coverageFloor(id)])), {
    'refactor-narrative': ['c3', 'c4', 'c5', 'c6', 'c11', 'c12', 'c13'],
    'red-narrative': ['c3', 'c4', 'c5', 'c6', 'c11', 'c12', 'c13'],
    'tpp-narrative': ['c3', 'c4', 'c5', 'c6', 'c11', 'c12', 'c13'],
    'laws-classify': ['c1', 'c3', 'c4', 'c5', 'c6', 'c10', 'c11', 'c12', 'c13'],
    'beck-seam': ['c1', 'c3', 'c4', 'c5', 'c6', 'c10', 'c11', 'c12', 'c13'],
  });
});

test('a surface with no omission list has an empty coverage floor', () => {
  assert.deepEqual(coverageFloor('other-narrative'), []);
});

const seamFloor = '[cls-01] coverage floor -- beck-seam still claims its measured cases';
const seamCases = '[c1, c3, c4, c5, c6, c10, c11, c12, c13]';

const floorRow = (context: GateContext, surfaceId = 'beck-seam'): string | undefined =>
  nonStep1Routers(context)
    .map(formatLine)
    .find((line) => line.includes(`coverage floor -- ${surfaceId} `));

const narrativeCases = '[c3, c4, c5, c6, c11, c12, c13]';

[
  { surfaceId: 'beck-seam', covered: seamCases },
  { surfaceId: 'laws-classify', covered: seamCases },
  { surfaceId: 'red-narrative', covered: narrativeCases },
  { surfaceId: 'tpp-narrative', covered: narrativeCases },
  { surfaceId: 'refactor-narrative', covered: narrativeCases },
].forEach(({ surfaceId, covered }) => {
  const floor = `[cls-01] coverage floor -- ${surfaceId} still claims its measured cases`;

  casesById(realGateContext(), ['c11', 'c12', 'c13']).forEach(({ id, matchTokens }) => {
    test(`the ${surfaceId} floor fails for ${id} when that surface loses the ask`, () => {
      const real = realGateContext();

      assert.deepEqual(
        [floorRow(real, surfaceId), floorRow(withoutWords(real, surfaceId, matchTokens), surfaceId)],
        [
          `  [PASS] ${floor} -- covers ${covered} (floor ${covered})`,
          `  [FAIL] ${floor} -- ask-words for [${id}] have gone MISSING from this surface, which would silently exempt them from the routing assertion below`,
        ],
      );
    });
  });
});

test('the beck-seam floor fails for c10 when the seam loses the pins clause', () => {
  const real = realGateContext();
  const edited = editSurface(real, 'beck-seam', /,\s+which\s+tests\s+to\s+add\s+to\s+code\s+that\s+already\s+works\s+\(each\s+such\s+test\s+is\s+a\s+pin\)/, '');

  assert.deepEqual(
    [floorRow(real), floorRow(edited)],
    [
      `  [PASS] ${seamFloor} -- covers ${seamCases} (floor ${seamCases})`,
      '  [FAIL] [cls-01] coverage floor -- beck-seam still claims its measured cases -- ask-words for [c10] have gone MISSING from this surface, which would silently exempt them from the routing assertion below',
    ],
  );
});
