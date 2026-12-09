import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { type RoutingSurface, routingSurfaces } from '../lib/routing/surfaces.ts';
import {
  beckReferenceFile,
  buildContext,
  flatten,
  header,
  parseCorpus,
  parsedOf,
  readContext,
  refactorSkillFile,
  repoRootFrom,
  skillFile,
  textOf,
} from './context.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');
const corpusShown = path.join('.claude', 'skills', 'tddux-red-workspace', 'tools', 'rgr-cases.json');

function scratch(t: { after: (fn: () => void) => void }, corpus: string | null): string {
  const root = mkdtempSync(path.join(tmpdir(), 'routing-context-'));

  t.after(() => rmSync(root, { recursive: true, force: true }));

  if (corpus !== null) {
    mkdirSync(path.join(root, path.dirname(corpusShown)), { recursive: true });
    writeFileSync(path.join(root, corpusShown), corpus);
  }

  return root;
}

test('parseCorpus reads each case field by field', () => {
  assert.deepEqual(
    parseCorpus({
      cases: [
        { id: 'c1', request: 'r', expectedOwner: 'tddux-red', expectedSecondHop: 'tddux-tpp', matchTokens: ['a', 1, 'b'] },
        { id: 7, expectedOwner: null, expectedSecondHop: '', matchTokens: 'a' },
        'not a case',
        { id: 'c3', expectedOwner: 'NONE', expectedSecondHop: 5, matchTokens: [] },
      ],
    }),
    [
      { id: 'c1', expectedOwner: 'tddux-red', expectedSecondHop: 'tddux-tpp', matchTokens: ['a', 'b'] },
      { id: '7', expectedOwner: 'null', expectedSecondHop: null, matchTokens: [] },
      { id: 'undefined', expectedOwner: 'undefined', expectedSecondHop: null, matchTokens: [] },
      { id: 'c3', expectedOwner: 'NONE', expectedSecondHop: '5', matchTokens: [] },
    ],
  );
});

test('parseCorpus finds no cases without a cases array', () => {
  assert.deepEqual([parseCorpus(null), parseCorpus([]), parseCorpus({ cases: {} }), parseCorpus('x')], [[], [], [], []]);
});

test('repoRootFrom takes a non-empty override, else four folders above the tools folder', () => {
  const tools = path.join(repoRoot, '.claude', 'skills', 'tddux-red-workspace', 'tools');

  assert.deepEqual([repoRootFrom(undefined, tools), repoRootFrom('', tools), repoRootFrom('elsewhere', tools)], [repoRoot, repoRoot, path.resolve('elsewhere')]);
});

test('the skill and reference paths are repository-relative', () => {
  assert.deepEqual(
    [skillFile('tddux-red'), refactorSkillFile, beckReferenceFile],
    ['plugins/tddux/skills/tddux-red/SKILL.md', 'plugins/tddux/skills/tddux-refactor/SKILL.md', 'plugins/tddux/references/red-green-refactor.md'],
  );
});

test('buildContext derives the step-1 and router lists and parses every surface', () => {
  const context = buildContext({ corpusShown: 'c.json', cases: [], surfaces: routingSurfaces, texts: new Map() });

  assert.deepEqual(
    [context.step1Surfaces.map((s) => s.id), context.routerSurfaces.length, context.parsed.size, context.parsed.get('red-step1')?.ok],
    [['refactor-step1', 'red-step1', 'tpp-step1'], 8, 11, false],
  );
});

test('textOf reads an absent file as empty, and parsedOf parses a surface the context did not', () => {
  const surface: RoutingSurface = { id: 'extra', file: 'x.md', heading: 'H', kind: 'router', owner: 'tddux-red', parseMode: 'lettered', variantScope: 'all' };
  const context = buildContext({ corpusShown: '', cases: [], surfaces: [], texts: new Map([['x.md', '## H\n\n1. Lead.\n   a. that is tddux-red\n']]) });

  assert.deepEqual([textOf(context, 'missing.md'), parsedOf(context, surface).branches.map((b) => b.destinations)], ['', [['tddux-red']]]);
});

test('readContext on the real tree loads the corpus and every surface file', () => {
  const result = readContext(repoRoot);

  assert.ok(result.ok);
  assert.deepEqual(
    [result.context.cases.length, result.context.corpusShown, result.context.texts.size, [...result.context.texts.values()].every((t) => t.length > 0)],
    [9, corpusShown, 5, true],
  );
});

test('readContext reads a missing surface file as empty', (t) => {
  const result = readContext(scratch(t, '{"cases": []}'));

  assert.ok(result.ok);
  assert.deepEqual([...result.context.texts.values()], ['', '', '', '', '']);
});

test('readContext returns the error line when the corpus is not JSON', (t) => {
  const result = readContext(scratch(t, '{ not json'));

  assert.ok(!result.ok);
  assert.match(result.message, /^SUMMARY: RGR-ROUTING ERROR -- cannot read or parse \.claude[\\/]skills[\\/]tddux-red-workspace[\\/]tools[\\/]rgr-cases\.json: \S/);
});

test('readContext returns the error line when the corpus is missing', (t) => {
  const result = readContext(scratch(t, null));

  assert.ok(!result.ok);
  assert.match(result.message, /^SUMMARY: RGR-ROUTING ERROR -- cannot read or parse .*rgr-cases\.json: ENOENT/);
});

test('header prints the surface split and the corpus source', () => {
  const context = buildContext({ corpusShown: 'here.json', cases: parseCorpus({ cases: [{}, {}] }), surfaces: routingSurfaces, texts: new Map() });

  assert.deepEqual(header(context).map(formatLine), [
    'RGR routing gate (exhaustive + at-most-one + single-axis over a parsed routing table)',
    '  surfaces: 11 (8 router, 3 mode-gate)',
    '  corpus:   2 cases from here.json',
    '',
  ]);
});

test('flatten is the parser flatten', () => {
  assert.equal(flatten(' a \n b '), 'a b');
});
