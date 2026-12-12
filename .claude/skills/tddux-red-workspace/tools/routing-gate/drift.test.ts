import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { covers } from '../lib/routing/case-routing.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext, type GateContext, parsedOf } from './context.ts';
import { editSurface, realGateContext, withoutWords } from './context-edits.ts';
import { type AskClass, askClasses, askClassDrift, classMap, classOwner, omits, registryProblems } from './drift.ts';

function failures(rendered: readonly string[]): string[] {
  return rendered.filter((line) => line.startsWith('  [FAIL]'));
}

const lines = (context: GateContext): string[] => askClassDrift(context).map(formatLine);

const rowOf = (context: GateContext, surfaceId: string): string | undefined =>
  lines(context).find((line) => line.includes(`ask-class drift -- ${surfaceId} matches`));

function withoutClass(context: GateContext, surfaceId: string, classId: string): GateContext {
  const askClass = askClasses.find((c) => c.id === classId);

  assert.ok(askClass !== undefined);

  return withoutWords(context, surfaceId, askClass.matchTokens);
}

const tpp = 'plugins/tddux/skills/tddux-tpp/SKILL.md';
const red = 'plugins/tddux/skills/tddux-red/SKILL.md';
const refactor = 'plugins/tddux/skills/tddux-refactor/SKILL.md';
const laws = 'plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md';
const registry = '[cls-05] ask-class registry -- beck-seam carries every registered class';
const narrativeOmits = 'pins, clean-up, tidy-test-file, dedupe, just-finished, test-itself';

test('the real tree prints one passing ask-class drift row per guarded copy', () => {
  assert.deepEqual(lines(realGateContext()), [
    "[cls-05] ask-class drift -- each copy carries the seam's ask classes, minus its declared omissions",
    '  [PASS] [cls-05] ask-class drift -- refactor-step1 matches beck-seam -- 19 ask classes, omits []',
    `  [PASS] [cls-05] ask-class drift -- refactor-narrative matches beck-seam -- 13 ask classes, omits [${narrativeOmits}]`,
    '  [PASS] [cls-05] ask-class drift -- red-step1 matches beck-seam -- 19 ask classes, omits []',
    `  [PASS] [cls-05] ask-class drift -- red-narrative matches beck-seam -- 13 ask classes, omits [${narrativeOmits}]`,
    '  [PASS] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- 19 ask classes, omits []',
    '  [PASS] [cls-05] ask-class drift -- tpp-narrative matches beck-seam -- 12 ask classes, omits [pins, clean-up, tidy-test-file, dedupe, just-finished, no-tests, test-itself]',
    '  [PASS] [cls-05] ask-class drift -- laws-classify matches beck-seam -- 17 ask classes, omits [test-file-code, no-tests]',
    `  [PASS] ${registry} -- 19 classes`,
    '',
  ]);
});

test('removing an ask from the seam and every copy at once fails the registry row, though no copy drifts', () => {
  const context = ['beck-seam', 'red-step1', 'tpp-step1', 'refactor-step1', 'laws-classify'].reduce(
    (edited, surfaceId) => withoutWords(edited, surfaceId, [', de-duplicate this module']),
    realGateContext(),
  );

  assert.deepEqual(failures(lines(context)), [`  [FAIL] ${registry} -- beck-seam lacks [dedupe]`]);
});

test('the seam, each step-1 table, each narrative and the laws paragraph route the stance, shape and right-reason asks to tddux-red', () => {
  const context = realGateContext();
  const owners = ['beck-seam', 'red-step1', 'tpp-step1', 'refactor-step1', 'laws-classify', 'red-narrative', 'tpp-narrative', 'refactor-narrative'].map((surfaceId) => {
    const surface = context.routerSurfaces.find((s) => s.id === surfaceId);

    assert.ok(surface !== undefined);

    const parsed = parsedOf(context, surface);

    assert.ok(parsed.ok);

    const map = classMap(parsed.branches);

    return ['stance', 'shape', 'right-reason'].map((id) => map.get(id));
  });
  const redAt = (branchId: string) => Array.from({ length: 3 }, () => ({ branchId, owner: 'tddux-red' }));

  assert.deepEqual(owners, [redAt('s3'), redAt('1a'), redAt('1a'), redAt('1a'), redAt('s20'), redAt('s5'), redAt('s7'), redAt('s4')]);
});

test('removing arrange-act-assert, or the structure ask while its gloss stays, from the tpp step-1 table fails only that row with MISSING shape', () => {
  const missingShape = [`  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- ${tpp}: MISSING shape (beck-seam #s3 -> tddux-red)`];

  assert.deepEqual(
    [
      failures(lines(editSurface(realGateContext(), 'tpp-step1', /arrange-act-assert\s+or\s+(?=given-when-then\),\s+whether\s+this)/, ''))),
      failures(lines(editSurface(realGateContext(), 'tpp-step1', /how\s+to\s+structure\s+the\s+test\s+being\s+written/, 'which assertion library to import'))),
    ],
    [missingShape, missingShape],
  );
});

test('removing the three asks from the seam fails each step-1 table, each narrative and the laws paragraph with EXTRA on all three', () => {
  const context = editSurface(
    realGateContext(),
    'beck-seam',
    /\s+how\s+to\s+structure\s+the\s+test\s+being\s+written\s+\(arrange-act-assert\s+or\s+given-when-then\),\s+whether\s+this\s+test\s+fails\s+or\s+will\s+fail\s+for\s+the\s+right\s+reason,\s+how\s+to\s+fit\s+a\s+new\s+test\s+to\s+the\s+way\s+the\s+codebase\s+already\s+writes\s+its\s+tests,(?=\s+whether\s+this\s+is\s+a\s+good\s+test)/,
    '',
  );
  const extras = (branchId: string): string =>
    `EXTRA stance (#${branchId} -> tddux-red); EXTRA shape (#${branchId} -> tddux-red); EXTRA right-reason (#${branchId} -> tddux-red)`;

  assert.deepEqual(failures(lines(context)), [
    `  [FAIL] [cls-05] ask-class drift -- refactor-step1 matches beck-seam -- ${refactor}: ${extras('1a')}`,
    `  [FAIL] [cls-05] ask-class drift -- refactor-narrative matches beck-seam -- ${refactor}: ${extras('s4')}`,
    `  [FAIL] [cls-05] ask-class drift -- red-step1 matches beck-seam -- ${red}: ${extras('1a')}`,
    `  [FAIL] [cls-05] ask-class drift -- red-narrative matches beck-seam -- ${red}: ${extras('s5')}`,
    `  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- ${tpp}: ${extras('1a')}`,
    `  [FAIL] [cls-05] ask-class drift -- tpp-narrative matches beck-seam -- ${tpp}: ${extras('s7')}`,
    `  [FAIL] [cls-05] ask-class drift -- laws-classify matches beck-seam -- ${laws}: ${extras('s20')}`,
    `  [FAIL] ${registry} -- beck-seam lacks [stance, shape, right-reason]`,
  ]);
});

test('removing de-duplicate this module from the tpp step-1 table fails only the tpp-step1 row', () => {
  const context = editSurface(realGateContext(), 'tpp-step1', /,\s+de-duplicate\s+this\s+module(?=\s+--\s+or\s+saying)/, '');

  assert.deepEqual(failures(lines(context)), [
    `  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- ${tpp}: MISSING dedupe (beck-seam #s6 -> tddux-refactor)`,
  ]);
});

const removals: readonly { readonly surface: string; readonly askClass: string; readonly row: string }[] = [
  {
    surface: 'red-step1',
    askClass: 'tidy-test-file',
    row: `  [FAIL] [cls-05] ask-class drift -- red-step1 matches beck-seam -- ${red}: MISSING tidy-test-file (beck-seam #s6 -> tddux-refactor)`,
  },
  {
    surface: 'tpp-step1',
    askClass: 'clean-up',
    row: `  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- ${tpp}: MISSING clean-up (beck-seam #s6 -> tddux-refactor)`,
  },
  {
    surface: 'refactor-step1',
    askClass: 'test-itself',
    row: `  [FAIL] [cls-05] ask-class drift -- refactor-step1 matches beck-seam -- ${refactor}: MISSING test-itself (beck-seam #s8 -> tddux-red)`,
  },
  {
    surface: 'red-narrative',
    askClass: 'assert',
    row: `  [FAIL] [cls-05] ask-class drift -- red-narrative matches beck-seam -- ${red}: MISSING assert (beck-seam #s3 -> tddux-red)`,
  },
  {
    surface: 'tpp-narrative',
    askClass: 'make-pass',
    row: `  [FAIL] [cls-05] ask-class drift -- tpp-narrative matches beck-seam -- ${tpp}: MISSING make-pass (beck-seam #s4 -> tddux-tpp)`,
  },
  {
    surface: 'refactor-narrative',
    askClass: 'change-behavior',
    row: `  [FAIL] [cls-05] ask-class drift -- refactor-narrative matches beck-seam -- ${refactor}: MISSING change-behavior (beck-seam #s5 -> tddux-red>tddux-tpp)`,
  },
  {
    surface: 'laws-classify',
    askClass: 'clean-up',
    row: `  [FAIL] [cls-05] ask-class drift -- laws-classify matches beck-seam -- ${laws}: MISSING clean-up (beck-seam #s6 -> tddux-refactor)`,
  },
  {
    surface: 'laws-classify',
    askClass: 'right-reason',
    row: `  [FAIL] [cls-05] ask-class drift -- laws-classify matches beck-seam -- ${laws}: MISSING right-reason (beck-seam #s3 -> tddux-red)`,
  },
  {
    surface: 'laws-classify',
    askClass: 'shape',
    row: `  [FAIL] [cls-05] ask-class drift -- laws-classify matches beck-seam -- ${laws}: MISSING shape (beck-seam #s3 -> tddux-red)`,
  },
  {
    surface: 'red-narrative',
    askClass: 'stance',
    row: `  [FAIL] [cls-05] ask-class drift -- red-narrative matches beck-seam -- ${red}: MISSING stance (beck-seam #s3 -> tddux-red)`,
  },
  {
    surface: 'tpp-narrative',
    askClass: 'shape',
    row: `  [FAIL] [cls-05] ask-class drift -- tpp-narrative matches beck-seam -- ${tpp}: MISSING shape (beck-seam #s3 -> tddux-red)`,
  },
  {
    surface: 'refactor-narrative',
    askClass: 'right-reason',
    row: `  [FAIL] [cls-05] ask-class drift -- refactor-narrative matches beck-seam -- ${refactor}: MISSING right-reason (beck-seam #s3 -> tddux-red)`,
  },
];

test('removing one carried ask class from each guarded copy fails only that copy with MISSING', () => {
  const context = realGateContext();

  assert.deepEqual(
    removals.map(({ surface, askClass }) => failures(lines(withoutClass(context, surface, askClass)))),
    removals.map(({ row }) => [row]),
  );
});

test('adding tidy this test file to the tpp narrative fails only the tpp-narrative row with EXTRA', () => {
  const context = editSurface(
    realGateContext(),
    'tpp-narrative',
    /without\s+changing\s+behavior\s+--\s+including/,
    'without changing behavior, tidy this test file -- including',
  );

  assert.deepEqual(failures(lines(context)), [
    `  [FAIL] [cls-05] ask-class drift -- tpp-narrative matches beck-seam -- ${tpp}: EXTRA tidy-test-file (#s9 -> tddux-refactor)`,
  ]);
});

const seamSurface: RoutingSurface = {
  id: 'beck-seam',
  file: 'seam.md',
  heading: 'Seam',
  kind: 'router',
  owner: 'plugin',
  parseMode: 'sentences',
  variantScope: 'all',
};

const tableSurface: RoutingSurface = {
  id: 'tpp-step1',
  file: 'copy.md',
  heading: 'Decision procedure',
  kind: 'router',
  owner: 'tddux-tpp',
  parseMode: 'lettered',
  variantScope: 'all',
};

const seam = [
  '## Seam',
  '',
  'An ask about which test comes next is the red step, and the red step is tddux-red. An ask to make a failing',
  'test pass is the green step, and the green step is tddux-tpp.',
  '',
].join('\n');

const procedure = (...branches: string[]): string =>
  ['## Decision procedure', '', '1. Classify the ask.', ...branches.map((b, i) => `   ${'abcde'.charAt(i)}. ${b}`), ''].join('\n');

const fixture = (copy: string): GateContext =>
  buildContext({
    corpusShown: '',
    corpusProblems: [],
    markdown: new Map(),
    cases: [],
    surfaces: [tableSurface, seamSurface],
    texts: new Map([
      ['seam.md', seam],
      ['copy.md', copy],
    ]),
  });

test('a fixture copy that matches the seam passes, naming its class count', () => {
  assert.equal(
    rowOf(fixture(procedure('Asking what test comes next: that is tddux-red.', 'Asking to make a failing test pass: that is tddux-tpp.')), 'tpp-step1'),
    '  [PASS] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- 2 ask classes, omits []',
  );
});

test('a fixture copy lacking a seam class fails with MISSING, and one with a class the seam lacks fails with EXTRA', () => {
  assert.deepEqual(
    [
      rowOf(fixture(procedure('Asking what test comes next: that is tddux-red.')), 'tpp-step1'),
      rowOf(
        fixture(
          procedure(
            'Asking what test comes next: that is tddux-red.',
            'Asking to make a failing test pass: that is tddux-tpp.',
            'Asking to clean up this function: that is tddux-refactor.',
          ),
        ),
        'tpp-step1',
      ),
    ],
    [
      '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: MISSING make-pass (beck-seam #s2 -> tddux-tpp)',
      '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: EXTRA clean-up (#1c -> tddux-refactor)',
    ],
  );
});

test('a fixture copy that routes a seam class to another skill fails with OWNER, naming both branches and owners', () => {
  assert.equal(
    rowOf(fixture(procedure('Asking what test comes next: that is tddux-red.', 'Asking to make a failing test pass: that is tddux-red.')), 'tpp-step1'),
    '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: OWNER make-pass (#1b -> tddux-red, beck-seam #s2 -> tddux-tpp)',
  );
});

const testItself: AskClass = { id: 'test-itself', matchTokens: ['how it reads as a test'], cases: [] };

const lettered = (id: string, conditionText: string, destinations: readonly string[]) => ({ branchId: id, conditionText, destinations });

test('a tidy ask to restructure an existing test satisfies neither the c12 case nor the shape class', () => {
  const c12 = realGateContext().cases.find((kase) => kase.id === 'c12');
  const shape = askClasses.find((askClass) => askClass.id === 'shape');
  const tidy = 'Asking to restructure this test, or to restructure the test file: that is tddux-refactor.';

  assert.ok(c12 !== undefined && shape !== undefined);
  assert.deepEqual(
    [covers({ conditionText: tidy }, c12), classOwner([lettered('1d', tidy, ['tddux-refactor'])], shape)],
    [false, null],
  );
});

test('the test-itself class holds a judgement of how a test reads, never a tidy of it', () => {
  const realTestItself = askClasses.find((askClass) => askClass.id === 'test-itself');

  assert.ok(realTestItself !== undefined);
  assert.deepEqual(
    [
      'An ask about the test itself -- whether it reads well as a test -- is (a).',
      'Asking to make this test easier to read, to improve how it reads as a test: that is tddux-refactor.',
    ].map((conditionText) => covers({ conditionText }, realTestItself)),
    [true, false],
  );
});

test('a sentence that names no skill but says is (x) takes lettered branch 1x as its owner', () => {
  const branches = [
    lettered('1a', 'Asking what test comes next: that is tddux-red.', ['tddux-red']),
    lettered('1d', 'Tidy code: that is tddux-refactor. An ask about how it reads as a test is (a).', ['tddux-refactor']),
    lettered('1e', 'Tidy code: that is tddux-refactor. Asking how it reads as a test is (e).', ['tddux-tpp']),
  ];

  assert.deepEqual(
    [classOwner(branches, testItself), classOwner(branches.slice(2), testItself)],
    [
      { branchId: '1d', owner: 'tddux-red' },
      { branchId: '1e', owner: 'tddux-tpp' },
    ],
  );
});

test('a skill-less sentence without a branch reference takes its own branch as its owner', () => {
  const owners = [
    'Tidy code: that is tddux-refactor. Also how it reads as a test.',
    'Tidy code: that is tddux-refactor. How it reads as a test is what this (a) covers.',
  ].map((conditionText) => classOwner([lettered('1a', 'Asking what test comes next.', ['tddux-red']), lettered('1d', conditionText, ['tddux-refactor', 'tddux-tpp'])], testItself));

  assert.deepEqual(owners, [
    { branchId: '1d', owner: 'tddux-refactor>tddux-tpp' },
    { branchId: '1d', owner: 'tddux-refactor>tddux-tpp' },
  ]);
});

test('a back-reference takes every skill of the branch it names, in order', () => {
  assert.deepEqual(
    classOwner([lettered('1c', 'Asking to add a behavior.', ['tddux-red', 'tddux-tpp']), lettered('1d', 'Tidy code: tddux-refactor. How it reads as a test is (c).', ['tddux-refactor'])], testItself),
    { branchId: '1d', owner: 'tddux-red>tddux-tpp' },
  );
});

test('a back-reference to a lettered branch the surface lacks is dangling, whatever its letter', () => {
  const owners = ['(c)', '(f)'].map((ref) =>
    classOwner([lettered('1a', 'Asking what test comes next.', ['tddux-red']), lettered('1d', `Tidy code: tddux-refactor. How it reads as a test is ${ref}.`, ['tddux-refactor'])], testItself),
  );

  assert.deepEqual(owners, [
    { branchId: '1d', dangling: 'c' },
    { branchId: '1d', dangling: 'f' },
  ]);
});

test('a dangling back-reference fails the copy row, and in the source fails every copy row', () => {
  const danglingCopy = procedure('Asking what test comes next is (f).', 'Asking to make a failing test pass: that is tddux-tpp.');
  const letteredSeam = { ...seamSurface, parseMode: 'lettered' as const };
  const context = buildContext({
    corpusShown: '',
    corpusProblems: [],
    markdown: new Map(),
    cases: [],
    surfaces: [tableSurface, letteredSeam],
    texts: new Map([
      ['seam.md', procedure('Asking what test comes next is (f).', 'Asking to make a failing test pass: that is tddux-tpp.').replace('## Decision procedure', '## Seam')],
      ['copy.md', procedure('Asking what test comes next: that is tddux-red.', 'Asking to make a failing test pass: that is tddux-tpp.')],
    ]),
  });

  assert.deepEqual(
    [rowOf(fixture(danglingCopy), 'tpp-step1'), rowOf(context, 'tpp-step1')],
    [
      '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: DANGLING next-test (#1a says is (f), and no branch 1f exists)',
      '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: DANGLING next-test (beck-seam #1a says is (f), and no branch 1f exists)',
    ],
  );
});

test('the sentence holding the class decides, and the first covering branch wins', () => {
  assert.deepEqual(
    [
      classOwner([lettered('1d', 'Tidy code: that is tddux-refactor. Asking how it reads as a test is tddux-red.', ['tddux-refactor', 'tddux-red'])], testItself),
      classOwner(
        [lettered('1b', 'How it reads as a test: that is tddux-tpp.', ['tddux-tpp']), lettered('1c', 'How it reads as a test: that is tddux-red.', ['tddux-red'])],
        testItself,
      ),
      classOwner([lettered('1d', 'Tidy code: that is tddux-refactor.', ['tddux-refactor'])], testItself),
    ],
    [{ branchId: '1d', owner: 'tddux-red' }, { branchId: '1b', owner: 'tddux-tpp' }, null],
  );
});

test('joining the seam sentence back at its semicolon fails each copy on the three classes it then routes twice', () => {
  const context = editSurface(realGateContext(), 'beck-seam', /(first\))\. An(\s+ask)/, '$1; an$2');
  const joined = 'beck-seam #s7 -> tddux-refactor>tddux-red';

  assert.deepEqual(failures(lines(context)), [
    `  [FAIL] [cls-05] ask-class drift -- refactor-step1 matches beck-seam -- ${refactor}: OWNER test-file-code (#1d -> tddux-refactor, ${joined}); OWNER no-tests (#1d -> tddux-refactor, ${joined}); OWNER test-itself (#1d -> tddux-red, ${joined})`,
    `  [FAIL] [cls-05] ask-class drift -- refactor-narrative matches beck-seam -- ${refactor}: OWNER test-file-code (#s7 -> tddux-refactor, ${joined}); OWNER no-tests (#s7 -> tddux-refactor, ${joined})`,
    `  [FAIL] [cls-05] ask-class drift -- red-step1 matches beck-seam -- ${red}: OWNER test-file-code (#1d -> tddux-refactor, ${joined}); OWNER no-tests (#1d -> tddux-refactor, ${joined}); OWNER test-itself (#1d -> tddux-red, ${joined})`,
    `  [FAIL] [cls-05] ask-class drift -- red-narrative matches beck-seam -- ${red}: OWNER test-file-code (#s8 -> tddux-refactor, ${joined}); OWNER no-tests (#s8 -> tddux-refactor, ${joined})`,
    `  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- ${tpp}: OWNER test-file-code (#1d -> tddux-refactor, ${joined}); OWNER no-tests (#1d -> tddux-refactor, ${joined}); OWNER test-itself (#1d -> tddux-red, ${joined})`,
    `  [FAIL] [cls-05] ask-class drift -- tpp-narrative matches beck-seam -- ${tpp}: OWNER test-file-code (#s9 -> tddux-refactor, ${joined})`,
    `  [FAIL] [cls-05] ask-class drift -- laws-classify matches beck-seam -- ${laws}: OWNER test-itself (#s24 -> tddux-red, ${joined})`,
  ]);
});

const otherCopies = [...omits.keys()].filter((id) => id !== 'tpp-step1');

const undeclared = otherCopies.map(
  (id) => `  [FAIL] [cls-05] ask-class drift -- ${id} matches beck-seam -- the omission list for ${id} names no router copy this gate declares`,
);

test('an omission list for a surface the gate does not declare is a FAIL row of its own', () => {
  assert.deepEqual(lines(fixture(procedure('Asking what test comes next: that is tddux-red.', 'Asking to make a failing test pass: that is tddux-tpp.'))), [
    "[cls-05] ask-class drift -- each copy carries the seam's ask classes, minus its declared omissions",
    '  [PASS] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- 2 ask classes, omits []',
    ...undeclared,
    `  [FAIL] ${registry} -- beck-seam lacks [${askClasses
      .map(({ id }) => id)
      .filter((id) => id !== 'next-test' && id !== 'make-pass')
      .join(', ')}]`,
    '',
  ]);
});

test('a router surface without an omission list fails', () => {
  const stray: RoutingSurface = { ...tableSurface, id: 'stray-step1' };
  const context = buildContext({
    corpusShown: '',
    corpusProblems: [],
    markdown: new Map(),
    cases: [],
    surfaces: [stray, seamSurface],
    texts: new Map([
      ['seam.md', seam],
      ['copy.md', procedure('Asking what test comes next: that is tddux-red.')],
    ]),
  });

  assert.equal(
    rowOf(context, 'stray-step1'),
    '  [FAIL] [cls-05] ask-class drift -- stray-step1 matches beck-seam -- copy.md: no omission list is declared for stray-step1',
  );
});

test('an absent or unparsed source fails every copy row, and an unparsed copy fails its own row', () => {
  const copy = procedure('Asking what test comes next: that is tddux-red.');
  const contextOf = (surfaces: readonly RoutingSurface[], seamText: string, copyText: string): GateContext =>
    buildContext({
      corpusShown: '',
      corpusProblems: [],
      markdown: new Map(),
      cases: [],
      surfaces,
      texts: new Map([
        ['seam.md', seamText],
        ['copy.md', copyText],
      ]),
    });

  const registryRowOf = (context: GateContext): string | undefined => lines(context).find((line) => line.includes(registry));

  assert.deepEqual(
    [
      rowOf(contextOf([tableSurface], seam, copy), 'tpp-step1'),
      rowOf(contextOf([tableSurface, seamSurface], '', copy), 'tpp-step1'),
      rowOf(contextOf([tableSurface, seamSurface], seam, '# no table\n'), 'tpp-step1'),
      registryRowOf(contextOf([tableSurface], seam, copy)),
      registryRowOf(contextOf([tableSurface, seamSurface], '', copy)),
    ],
    [
      '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: the source surface beck-seam is not declared',
      '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: the source beck-seam does not parse: surface text is empty -- unreadable file or empty document, so heading "Seam" is unreachable',
      '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: heading absent -- no "## Decision procedure" line in this file',
      `  [FAIL] ${registry} -- the source surface beck-seam is not declared`,
      `  [FAIL] ${registry} -- the source beck-seam does not parse: surface text is empty -- unreadable file or empty document, so heading "Seam" is unreachable`,
    ],
  );
});

test('an omission that names no registered class fails the registry row, and every registry problem joins it', () => {
  const madeUp = new Map([...omits, ['red-step1', ['made-up', 'other']]]);
  const withoutDedupe = ['beck-seam', 'red-step1', 'tpp-step1', 'refactor-step1', 'laws-classify'].reduce(
    (edited, surfaceId) => withoutWords(edited, surfaceId, [', de-duplicate this module']),
    realGateContext(),
  );

  assert.deepEqual(
    [failures(askClassDrift(realGateContext(), madeUp).map(formatLine)), failures(askClassDrift(withoutDedupe, madeUp).map(formatLine))],
    [
      [`  [FAIL] ${registry} -- red-step1 omits "made-up", which is not a registered class; red-step1 omits "other", which is not a registered class`],
      [
        `  [FAIL] ${registry} -- beck-seam lacks [dedupe]; red-step1 omits "made-up", which is not a registered class; red-step1 omits "other", which is not a registered class`,
      ],
    ],
  );
});

test('the ask-class registry has unique ids and usable tokens, and every omission names a registered class', () => {
  const broken: readonly AskClass[] = [
    { id: 'pins', matchTokens: ['code that already works'], cases: [] },
    { id: '', matchTokens: ['test comes next'], cases: [] },
    { id: 'tokenless', matchTokens: [], cases: [] },
    { id: 'blank', matchTokens: ['good test', ' '], cases: [] },
  ];

  assert.deepEqual(
    [registryProblems(askClasses, omits), registryProblems([...askClasses, ...broken], new Map([['red-step1', ['shape', 'made-up']]]))],
    [
      [],
      [
        'blank or repeated id "pins"',
        'blank or repeated id ""',
        '"tokenless" has a blank token or none',
        '"blank" has a blank token or none',
        'red-step1 omits "made-up", which is not a registered class',
      ],
    ],
  );
});

test('every finding of one copy is joined into its row', () => {
  assert.equal(
    rowOf(fixture(procedure('Asking what test comes next: that is tddux-red.', 'Asking to clean up this function: that is tddux-refactor.')), 'tpp-step1'),
    '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: MISSING make-pass (beck-seam #s2 -> tddux-tpp); EXTRA clean-up (#1b -> tddux-refactor)',
  );
});
