import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext, type GateContext, readContext, textOf } from './context.ts';
import { askClasses, askClassDrift } from './drift.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');

function realContext(): GateContext {
  const result = readContext(repoRoot);

  assert.ok(result.ok);

  return result.context;
}

function failures(rendered: readonly string[]): string[] {
  return rendered.filter((line) => line.startsWith('  [FAIL]'));
}

const lines = (context: GateContext): string[] => askClassDrift(context).map(formatLine);

const rowOf = (context: GateContext, surfaceId: string): string | undefined =>
  lines(context).find((line) => line.includes(`ask-class drift -- ${surfaceId} matches`));

const withText = (context: GateContext, file: string, edited: string): GateContext =>
  buildContext({ ...context, texts: new Map(context.texts).set(file, edited) });

// Edits the first match at or after the surface's own heading, so a word the file also carries earlier stays put.
function editInSection(context: GateContext, surfaceId: string, pattern: RegExp, replacement: string): GateContext {
  const surface = context.surfaces.find((s) => s.id === surfaceId);

  assert.ok(surface !== undefined);

  const text = textOf(context, surface.file);
  const at = text.indexOf(`## ${surface.heading}`);
  const edited = text.slice(0, at) + text.slice(at).replace(pattern, replacement);

  assert.ok(at >= 0);
  assert.notEqual(edited, text);

  return withText(context, surface.file, edited);
}

function tokenPattern(classId: string): RegExp {
  const askClass = askClasses.find((c) => c.id === classId);

  assert.ok(askClass !== undefined);

  return new RegExp(askClass.tokens.join(' ').split(' ').join('\\s+'));
}

const tpp = 'plugins/tddux/skills/tddux-tpp/SKILL.md';
const red = 'plugins/tddux/skills/tddux-red/SKILL.md';
const refactor = 'plugins/tddux/skills/tddux-refactor/SKILL.md';
const laws = 'plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md';
const narrativeOmits = 'pins, clean-up, tidy-test-file, dedupe, just-finished, test-itself';

test('the real tree prints one passing ask-class drift row per guarded copy', () => {
  assert.deepEqual(lines(realContext()), [
    "[cls-05] ask-class drift -- each copy carries the seam's ask classes, minus its declared omissions",
    '  [PASS] [cls-05] ask-class drift -- refactor-step1 matches beck-seam -- 16 ask classes, omits []',
    `  [PASS] [cls-05] ask-class drift -- refactor-narrative matches beck-seam -- 10 ask classes, omits [${narrativeOmits}]`,
    '  [PASS] [cls-05] ask-class drift -- red-step1 matches beck-seam -- 16 ask classes, omits []',
    `  [PASS] [cls-05] ask-class drift -- red-narrative matches beck-seam -- 10 ask classes, omits [${narrativeOmits}]`,
    '  [PASS] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- 16 ask classes, omits []',
    '  [PASS] [cls-05] ask-class drift -- tpp-narrative matches beck-seam -- 9 ask classes, omits [pins, clean-up, tidy-test-file, dedupe, just-finished, no-tests, test-itself]',
    '  [PASS] [cls-05] ask-class drift -- laws-classify matches beck-seam -- 14 ask classes, omits [test-file-code, no-tests]',
    '',
  ]);
});

test('removing de-duplicate this module from the tpp step-1 table fails only the tpp-step1 row', () => {
  const context = realContext();
  const text = textOf(context, tpp);
  const edited = text.replace(/,\s+de-duplicate\s+this\s+module(?=\s+--\s+or\s+saying)/, '');

  assert.notEqual(edited, text);
  assert.deepEqual(failures(lines(withText(context, tpp, edited))), [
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
    row: `  [FAIL] [cls-05] ask-class drift -- refactor-step1 matches beck-seam -- ${refactor}: MISSING test-itself (beck-seam #s7 -> tddux-refactor>tddux-red)`,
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
];

test('removing one carried ask class from each guarded copy fails only that copy with MISSING', () => {
  const context = realContext();

  assert.deepEqual(
    removals.map(({ surface, askClass }) => failures(lines(editInSection(context, surface, tokenPattern(askClass), '')))),
    removals.map(({ row }) => [row]),
  );
});

test('adding tidy this test file to the tpp narrative fails only the tpp-narrative row with EXTRA', () => {
  const context = editInSection(
    realContext(),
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

test('every finding of one copy is joined into its row', () => {
  assert.equal(
    rowOf(fixture(procedure('Asking what test comes next: that is tddux-red.', 'Asking to clean up this function: that is tddux-refactor.')), 'tpp-step1'),
    '  [FAIL] [cls-05] ask-class drift -- tpp-step1 matches beck-seam -- copy.md: MISSING make-pass (beck-seam #s2 -> tddux-tpp); EXTRA clean-up (#1b -> tddux-refactor)',
  );
});
