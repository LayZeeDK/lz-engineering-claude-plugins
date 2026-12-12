import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { bindingFloor, bindingFloorRows, correctCounts, stepBindings, stepBindingsIn, stepOwner, steps } from './bindings.ts';
import { buildContext, type GateContext, readContext } from './context.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');

const beck = 'plugins/tddux/references/red-green-refactor.md';
const red = 'plugins/tddux/skills/tddux-red/SKILL.md';
const laws = 'plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md';
const refactor = 'plugins/tddux/skills/tddux-refactor/SKILL.md';
const tpp = 'plugins/tddux/skills/tddux-tpp/SKILL.md';

const fixture = (markdown: Readonly<Record<string, string>>): GateContext =>
  buildContext({ corpusShown: '', cases: [], corpusProblems: [], surfaces: [], texts: new Map(), markdown: new Map(Object.entries(markdown)) });

const one = 'The red step is tddux-red. The green step is tddux-tpp. The refactor step is tddux-refactor.';

// Text that meets every listed floor exactly.
const atFloor: Readonly<Record<string, string>> = {
  [beck]: `${one} ${one}`,
  [red]: 'The red step is tddux-red. The green step is tddux-tpp, the green step goes to tddux-tpp. The refactor step; use tddux-refactor. The refactor step belongs to tddux-refactor; the refactor step is the tddux-refactor.',
  [laws]: one,
  [refactor]: one,
  [tpp]: `${one} The red step is tddux-red. The refactor step is tddux-refactor.`,
};

test('each step is owned by its own skill', () => {
  assert.deepEqual([steps, stepOwner], [['red', 'green', 'refactor'], { red: 'tddux-red', green: 'tddux-tpp', refactor: 'tddux-refactor' }]);
});

test('stepBindingsIn reads every binding shape, wrapped across lines and in any case, in order', () => {
  assert.deepEqual(
    stepBindingsIn(
      [
        'The RED step is TDDUX-RED. The green step and its sibling skill tddux-tpp.',
        'The refactor step; use tddux-refactor. The green step is the',
        '  tddux-tpp. The red step belongs to tddux-red. The green step goes to tddux-refactor.',
        'The refactor step, is tddux-refactor.',
      ].join('\n'),
    ),
    [
      { step: 'red', skill: 'tddux-red' },
      { step: 'green', skill: 'tddux-tpp' },
      { step: 'refactor', skill: 'tddux-refactor' },
      { step: 'green', skill: 'tddux-tpp' },
      { step: 'red', skill: 'tddux-red' },
      { step: 'green', skill: 'tddux-refactor' },
      { step: 'refactor', skill: 'tddux-refactor' },
    ],
  );
});

test('stepBindingsIn reads no binding in other wording, inside a longer word, or without a slug', () => {
  assert.deepEqual(
    [
      stepBindingsIn('The red step hands work to tddux-red.'),
      stepBindingsIn('The infrared step is tddux-red.'),
      stepBindingsIn('The red steps is tddux-red.'),
      stepBindingsIn('The green step is the next one.'),
      stepBindingsIn(''),
    ],
    [[], [], [], [], []],
  );
});

test('correctCounts counts only the bindings that pair a step with its own skill', () => {
  assert.deepEqual(
    correctCounts([
      { step: 'red', skill: 'tddux-red' },
      { step: 'red', skill: 'tddux-tpp' },
      { step: 'green', skill: 'tddux-tpp' },
      { step: 'green', skill: 'tddux-tpp' },
      { step: 'green', skill: 'tddux-red' },
      { step: 'refactor', skill: 'tddux-refactor' },
      { step: 'refactor', skill: 'tddux-red' },
    ]),
    { red: 1, green: 2, refactor: 1 },
  );
});

test('step binding: one row per file that binds, in map order, skipping files with no binding', () => {
  assert.deepEqual(stepBindings(fixture({ 'plugins/tddux/z.md': one, 'plugins/tddux/none.md': 'No binding.', 'plugins/tddux/a.md': 'The green step is tddux-tpp.' })).map(formatLine), [
    '[cls-01] step binding -- every step-to-skill binding in the plugin pairs a step with its own skill',
    '  [PASS] [cls-01] step binding -- plugins/tddux/z.md -- 3 binding(s), each step to its own skill',
    '  [PASS] [cls-01] step binding -- plugins/tddux/a.md -- 1 binding(s), each step to its own skill',
    '',
  ]);
});

test('step binding: a step bound to another skill fails, naming each wrong binding', () => {
  const lines = stepBindings(
    fixture({ [beck]: "The red step is tddux-red's concern, the green step is tddux-refactor's. The refactor step is tddux-red." }),
  ).map(formatLine);

  assert.deepEqual(lines[1], `  [FAIL] [cls-01] step binding -- ${beck} -- wrong: green step -> tddux-refactor, expected tddux-tpp; refactor step -> tddux-red, expected tddux-refactor`);
});

test('the binding floor table measured on the shipped tree', () => {
  assert.deepEqual(bindingFloor, {
    [beck]: { red: 2, green: 2, refactor: 2 },
    [red]: { red: 1, green: 2, refactor: 3 },
    [laws]: { red: 1, green: 1, refactor: 1 },
    [refactor]: { red: 1, green: 1, refactor: 1 },
    [tpp]: { red: 2, green: 1, refactor: 2 },
  });
});

test('binding floor: text exactly at every floor passes with its counts', () => {
  assert.deepEqual(bindingFloorRows(fixture(atFloor)).map(formatLine), [
    '[cls-01] binding floor -- each file keeps the correct bindings it carries today',
    `  [PASS] [cls-01] binding floor -- ${beck} -- red 2 (floor 2), green 2 (floor 2), refactor 2 (floor 2)`,
    `  [PASS] [cls-01] binding floor -- ${red} -- red 1 (floor 1), green 2 (floor 2), refactor 3 (floor 3)`,
    `  [PASS] [cls-01] binding floor -- ${laws} -- red 1 (floor 1), green 1 (floor 1), refactor 1 (floor 1)`,
    `  [PASS] [cls-01] binding floor -- ${refactor} -- red 1 (floor 1), green 1 (floor 1), refactor 1 (floor 1)`,
    `  [PASS] [cls-01] binding floor -- ${tpp} -- red 2 (floor 2), green 1 (floor 1), refactor 2 (floor 2)`,
    '',
  ]);
});

test('binding floor: more is fine, one fewer of any step fails, a wrong binding does not count, a missing file fails', () => {
  const lines = bindingFloorRows(
    fixture({
      [beck]: `${one} ${one} ${one}`,
      [red]: atFloor[red]?.replace('The red step is tddux-red.', 'The red step is tddux-tpp.') ?? '',
      [laws]: one.replace('The green step is tddux-tpp.', ''),
      [tpp]: one,
    }),
  ).map(formatLine);

  assert.deepEqual(lines.slice(1, 6), [
    `  [PASS] [cls-01] binding floor -- ${beck} -- red 3 (floor 2), green 3 (floor 2), refactor 3 (floor 2)`,
    `  [FAIL] [cls-01] binding floor -- ${red} -- red 0 (floor 1), green 2 (floor 2), refactor 3 (floor 3); below the floor at [red]`,
    `  [FAIL] [cls-01] binding floor -- ${laws} -- red 1 (floor 1), green 0 (floor 1), refactor 1 (floor 1); below the floor at [green]`,
    `  [FAIL] [cls-01] binding floor -- ${refactor} -- file missing, so its floor cannot hold`,
    `  [FAIL] [cls-01] binding floor -- ${tpp} -- red 1 (floor 2), green 1 (floor 1), refactor 1 (floor 2); below the floor at [red, refactor]`,
  ]);
});

test('the real tree passes both rules; a dropped description or intro binding and a flipped reference intro fail', () => {
  const result = readContext(repoRoot);

  assert.ok(result.ok);

  const { markdown } = result.context;
  const edited = (rel: string, find: string, repl: string): GateContext => {
    const source = markdown.get(rel) ?? '';

    assert.ok(source.includes(find), `anchor missing: ${find}`);

    return { ...result.context, markdown: new Map(markdown).set(rel, source.replace(find, repl)) };
  };
  const failing = (context: GateContext): string[] =>
    [...stepBindings(context), ...bindingFloorRows(context)].map(formatLine).filter((line) => line.startsWith('  [FAIL]')).map((line) => line.split(' -- ')[1] ?? '');

  assert.deepEqual(
    [
      failing(result.context),
      failing(edited(tpp, 'that is the refactor step; use tddux-refactor instead', 'tddux-refactor is a catalog lookup only')),
      failing(edited(red, 'sibling skill tddux-tpp;', 'own work too;')),
      failing(edited(beck, 'the green step is tddux-tpp\'s', 'the green step is tddux-refactor\'s')),
    ],
    [[], [tpp], [red], [beck, beck]],
  );
});
