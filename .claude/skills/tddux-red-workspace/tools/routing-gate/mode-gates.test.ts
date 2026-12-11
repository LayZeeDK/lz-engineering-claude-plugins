import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import type { RoutingCase } from '../lib/routing/case-routing.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext, readContext, textOf } from './context.ts';
import { delegationPhrases, modeGateReasons, modeGates } from './mode-gates.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');

const gate: RoutingSurface = {
  id: 'fixture-modes',
  file: 'fixture.md',
  heading: 'Two modes',
  kind: 'mode-gate',
  owner: 'tddux-red',
  parseMode: 'sentences',
  variantScope: 'all',
};

const cases: readonly RoutingCase[] = [
  { id: 'c2', expectedOwner: 'tddux-red', expectedSecondHop: null, matchTokens: ['what test', ' '] },
  { id: 'c3', expectedOwner: 'tddux-red', expectedSecondHop: null, matchTokens: ['good test'] },
  { id: 'c6', expectedOwner: 'tddux-tpp', expectedSecondHop: null, matchTokens: ['failing test pass'] },
];

const doing = '- Doing mode: asks what test comes next, or whether this is a good test; step 1 classifies the ask.';
const explain = '- Explain mode: asks to explain a good test. The failing test pass is explained here.';

test('the delegation phrases', () => {
  assert.deepEqual(delegationPhrases, ['step 1 classifies the ask', 'step 1 classifies the request', 'step 1 decides which skill owns']);
});

test('a doing bullet that admits every owned case and delegates gives no reason', () => {
  assert.deepEqual(modeGateReasons(`${doing}\n${explain}\n`, gate, cases), { reasons: [], delegates: ['step 1 classifies the ask'] });
});

test('an owned case the doing bullet does not affirm is not admitted, even when the explain bullet names it', () => {
  const body = `- Doing mode: asks what test comes next, never a good test; step 1 classifies the ask.\n${explain}\n`;

  assert.deepEqual(modeGateReasons(body, gate, cases).reasons, [
    'coach clause does not admit [c3], which tddux-red OWNS -- the gate runs before step 1, so an ask it excludes never reaches the routing branches',
  ]);
});

test('a doing bullet that does not delegate fails', () => {
  assert.deepEqual(modeGateReasons(`${doing.replace('step 1 classifies the ask', 'we decide')}\n${explain}\n`, gate, cases).reasons, [
    'coach clause does not DELEGATE classification to step 1; expected one of [step 1 classifies the ask | step 1 classifies the request | step 1 decides which skill owns]',
  ]);
});

test('missing doing and explain labels fail, so the admission cannot read the whole section', () => {
  assert.deepEqual(modeGateReasons('- Coach mode: what test comes next, a good test; step 1 classifies the ask.\n', gate, cases).reasons, [
    'no `- Doing mode:` bullet found in this section',
    'no `- Explain mode:` bullet found in this section, so the doing bullet runs to its end',
  ]);
});

test('an empty doing bullet fails, and an owner with no corpus case fails', () => {
  assert.deepEqual(modeGateReasons(`- Doing mode:\n${explain}\n`, { ...gate, owner: 'tddux-refactor' }, cases).reasons, [
    'no `- Doing mode:` bullet found in this section',
    'no corpus case is owned by tddux-refactor, so this assertion would be vacuous',
    'coach clause does not DELEGATE classification to step 1; expected one of [step 1 classifies the ask | step 1 classifies the request | step 1 decides which skill owns]',
  ]);
});

test('the family prints the admitted cases, the reasons, or the absent heading', () => {
  const context = buildContext({
    corpusShown: '',
    cases,
    surfaces: [gate, { ...gate, id: 'tpp-modes', owner: 'tddux-tpp' }, { ...gate, id: 'gone', file: 'gone.md' }],
    texts: new Map([['fixture.md', `## Two modes\n\n${doing}\n${explain}\n`]]),
  });

  assert.deepEqual(modeGates(context).map(formatLine), [
    '[cls-03] mode gates -- each admits what its own skill owns and delegates the rest',
    `  [PASS] [cls-03] mode gate admission -- fixture-modes admits tddux-red's own cases and delegates -- admits [c2, c3] and delegates via "step 1 classifies the ask"`,
    "  [FAIL] [cls-03] mode gate admission -- tpp-modes admits tddux-tpp's own cases and delegates -- coach clause does not admit [c6], which tddux-tpp OWNS -- the gate runs before step 1, so an ask it excludes never reaches the routing branches",
    '  [FAIL] [cls-03] mode gate admission -- gone -- heading "## Two modes" absent',
    '',
  ]);
});

test('a bullet label takes any run of whitespace after its dash, and counts only at a line start', () => {
  const coach = 'what test comes next, or whether this is a good test; step 1 classifies the ask.';

  assert.deepEqual(
    [
      modeGateReasons(`-  Doing mode: ${coach}\n-  Explain mode: x\n`, gate, cases).reasons,
      modeGateReasons(`Intro - Doing mode: ${coach}\n- Explain mode: x\n`, gate, cases).reasons,
      modeGateReasons(`${doing} - Explain mode: x\n`, gate, cases).reasons,
    ],
    [[], ['no `- Doing mode:` bullet found in this section'], ['no `- Explain mode:` bullet found in this section, so the doing bullet runs to its end']],
  );
});

test('the family lists every admitted case, every delegation, every case not admitted and every reason', () => {
  const twoDelegations = '- Doing mode: asks what test comes next, or whether this is a good test; step 1 classifies the ask, and step 1 classifies the request.';
  const context = buildContext({
    corpusShown: '',
    cases,
    surfaces: [gate, { ...gate, id: 'bare', file: 'bare.md' }],
    texts: new Map([
      ['fixture.md', `## Two modes\n\n${twoDelegations}\n${explain}\n`],
      ['bare.md', '## Two modes\n\n- Doing mode: asks nothing; step 1 classifies the ask.\n'],
    ]),
  });

  assert.deepEqual(modeGates(context).map(formatLine).slice(1, 3), [
    `  [PASS] [cls-03] mode gate admission -- fixture-modes admits tddux-red's own cases and delegates -- admits [c2, c3] and delegates via "step 1 classifies the ask", "step 1 classifies the request"`,
    "  [FAIL] [cls-03] mode gate admission -- bare admits tddux-red's own cases and delegates -- no `- Explain mode:` bullet found in this section, so the doing bullet runs to its end; coach clause does not admit [c2, c3], which tddux-red OWNS -- the gate runs before step 1, so an ask it excludes never reaches the routing branches",
  ]);
});

test('the real tree passes every mode gate', () => {
  const result = readContext(repoRoot);

  assert.ok(result.ok);
  assert.deepEqual(
    modeGates(result.context).map(formatLine).filter((line) => line.startsWith('  [')).map((line) => line.slice(0, 8)),
    ['  [PASS]', '  [PASS]', '  [PASS]'],
  );
});

const redModes = "[cls-03] mode gate admission -- red-modes admits tddux-red's own cases and delegates";

[
  { id: 'c11', words: 'already writes its tests' },
  { id: 'c12', words: 'structure this test' },
  { id: 'c13', words: 'fail for the right reason' },
].forEach(({ id, words }) => {
  test(`the red-modes gate stops admitting ${id} when the doing bullet loses that ask`, () => {
    const result = readContext(repoRoot);

    assert.ok(result.ok);

    const file = 'plugins/tddux/skills/tddux-red/SKILL.md';
    const text = textOf(result.context, file);
    const at = text.indexOf('## Two modes');
    const edited = text.slice(0, at) + text.slice(at).replace(new RegExp(words.split(' ').join('\\s+')), '');
    const redRow = (texts: ReadonlyMap<string, string>): string | undefined =>
      modeGates(buildContext({ ...result.context, texts }))
        .map(formatLine)
        .find((line) => line.includes(redModes));

    assert.ok(at >= 0);
    assert.notEqual(edited, text);
    assert.deepEqual(
      [redRow(result.context.texts), redRow(new Map(result.context.texts).set(file, edited))],
      [
        `  [PASS] ${redModes} -- admits [c2, c3, c4, c8, c10, c11, c12, c13] and delegates via "step 1 classifies the ask"`,
        `  [FAIL] ${redModes} -- coach clause does not admit [${id}], which tddux-red OWNS -- the gate runs before step 1, so an ask it excludes never reaches the routing branches`,
      ],
    );
  });
});
