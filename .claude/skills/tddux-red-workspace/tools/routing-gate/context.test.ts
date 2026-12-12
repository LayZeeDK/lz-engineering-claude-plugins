import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { parseCorpus } from '../lib/routing/corpus.ts';
import { type RoutingSurface, routingSurfaces } from '../lib/routing/surfaces.ts';
import {
  beckReferenceFile,
  buildContext,
  header,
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
  const context = buildContext({ corpusShown: 'c.json', cases: [], corpusProblems: [], surfaces: routingSurfaces, texts: new Map(), markdown: new Map() });

  assert.deepEqual(
    [context.step1Surfaces.map((s) => s.id), context.routerSurfaces.length, context.parsed.size, context.parsed.get('red-step1')?.ok],
    [['refactor-step1', 'red-step1', 'tpp-step1'], 8, 11, false],
  );
});

test('a lettered mode gate is not a step-1 procedure', () => {
  const surface = routingSurfaces[0];

  assert.ok(surface !== undefined);

  const letteredGate: RoutingSurface = { ...surface, id: 'lettered-gate', kind: 'mode-gate' };
  const context = buildContext({ corpusShown: 'c.json', cases: [], corpusProblems: [], surfaces: [letteredGate], texts: new Map(), markdown: new Map() });

  assert.deepEqual([context.step1Surfaces, context.routerSurfaces], [[], []]);
});

test('textOf reads an absent file as empty, parsedOf returns a declared surface parse, and throws on an undeclared one', () => {
  const surface: RoutingSurface = { id: 'extra', file: 'x.md', heading: 'H', kind: 'router', owner: 'tddux-red', parseMode: 'lettered', variantScope: 'all' };
  const texts = new Map([['x.md', '## H\n\n1. Lead.\n   a. that is tddux-red\n']]);
  const declared = buildContext({ corpusShown: '', cases: [], corpusProblems: [], surfaces: [surface], texts, markdown: new Map() });
  const undeclared = buildContext({ corpusShown: '', cases: [], corpusProblems: [], surfaces: [], texts, markdown: new Map() });

  assert.deepEqual([textOf(declared, 'missing.md'), parsedOf(declared, surface).branches.map((b) => b.destinations)], ['', [['tddux-red']]]);
  assert.throws(() => parsedOf(undeclared, surface), { message: "surface extra is not one of the gate's declared surfaces" });
});

test('readContext on the real tree loads the corpus and every surface file', () => {
  const result = readContext(repoRoot);

  assert.ok(result.ok);
  assert.deepEqual(
    [result.context.cases.length, result.context.corpusShown, result.context.texts.size, [...result.context.texts.values()].every((t) => t.length > 0)],
    [13, corpusShown, 5, true],
  );
});

test('readContext carries the corpus problems, and the case keeps a one-hop reading of a non-string second hop', (t) => {
  const result = readContext(scratch(t, '{"cases": [{"id": "a", "expectedOwner": "tddux-red", "expectedSecondHop": 5}]}'));

  assert.ok(result.ok);
  assert.deepEqual(
    [result.context.corpusProblems, result.context.cases.map((c) => c.expectedSecondHop)],
    [['case "a" has an expectedSecondHop that is not a string'], [null]],
  );
});

test('readContext reads a missing surface file as empty', (t) => {
  const result = readContext(scratch(t, '{"cases": []}'));

  assert.ok(result.ok);
  assert.deepEqual([...result.context.texts.values()], ['', '', '', '', '']);
});

test('readContext reads every plugin .md file, sorted, with forward-slash paths; none when the plugin folder is missing', (t) => {
  const real = readContext(repoRoot);
  const missing = readContext(scratch(t, '{"cases": []}'));
  const root = scratch(t, '{"cases": []}');

  mkdirSync(path.join(root, 'plugins', 'tddux', 'skills', 'x'), { recursive: true });
  writeFileSync(path.join(root, 'plugins', 'tddux', 'skills', 'x', 'b.md'), 'B');
  writeFileSync(path.join(root, 'plugins', 'tddux', 'a.md'), 'A');
  writeFileSync(path.join(root, 'plugins', 'tddux', 'skip.json'), '{}');

  const staged = readContext(root);

  assert.ok(real.ok && missing.ok && staged.ok);

  const keys = [...real.context.markdown.keys()];

  assert.deepEqual(
    [
      [...staged.context.markdown],
      missing.context.markdown.size,
      keys.every((key) => key.startsWith('plugins/tddux/') && key.endsWith('.md') && !key.includes('\\')),
      keys.includes(beckReferenceFile) && keys.includes(skillFile('tddux-red')),
      [...keys].sort().join('\n') === keys.join('\n'),
    ],
    [[['plugins/tddux/a.md', 'A'], ['plugins/tddux/skills/x/b.md', 'B']], 0, true, true, true],
  );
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
  const context = buildContext({ corpusShown: 'here.json', cases: parseCorpus({ cases: [{}, {}] }).cases, corpusProblems: [], surfaces: routingSurfaces, texts: new Map(), markdown: new Map() });

  assert.deepEqual(header(context).map(formatLine), [
    'RGR routing gate (exhaustive + at-most-one + single-axis over a parsed routing table)',
    '  surfaces: 11 (8 router, 3 mode-gate)',
    '  corpus:   2 cases from here.json',
    '',
  ]);
});
