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
  casesById,
  editSurface,
  flatten,
  type GateContext,
  header,
  parseCorpus,
  parsedOf,
  readContext,
  refactorSkillFile,
  repoRootFrom,
  skillFile,
  textOf,
  withoutWords,
  wordsPattern,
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

test('a lettered mode gate is not a step-1 procedure, and a corpus that is not an object has no cases even with a cases property', () => {
  const surface = routingSurfaces[0];

  assert.ok(surface !== undefined);

  const letteredGate: RoutingSurface = { ...surface, id: 'lettered-gate', kind: 'mode-gate' };
  const context = buildContext({ corpusShown: 'c.json', cases: [], surfaces: [letteredGate], texts: new Map() });
  const corpusFunction = Object.assign(() => undefined, { cases: [{ id: 'f1' }] });

  assert.deepEqual([context.step1Surfaces, context.routerSurfaces, parseCorpus(corpusFunction)], [[], [], []]);
});

test('textOf reads an absent file as empty, parsedOf returns a declared surface parse, and throws on an undeclared one', () => {
  const surface: RoutingSurface = { id: 'extra', file: 'x.md', heading: 'H', kind: 'router', owner: 'tddux-red', parseMode: 'lettered', variantScope: 'all' };
  const texts = new Map([['x.md', '## H\n\n1. Lead.\n   a. that is tddux-red\n']]);
  const declared = buildContext({ corpusShown: '', cases: [], surfaces: [surface], texts });
  const undeclared = buildContext({ corpusShown: '', cases: [], surfaces: [], texts });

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
      buildContext({ corpusShown: '', cases: [], surfaces: [], texts: new Map() }).markdown.size,
    ],
    [[['plugins/tddux/a.md', 'A'], ['plugins/tddux/skills/x/b.md', 'B']], 0, true, true, true, 0],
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

test('wordsPattern matches its words across any run of whitespace, and only those words', () => {
  const pattern = wordsPattern('fail for the right reason');

  assert.deepEqual(
    ['fail for\n  the right reason', 'fail for the right\treason', 'fails for the right reason', 'failfor the right reason'].map((s) => pattern.test(s)),
    [true, true, false, false],
  );
});

test('wordsPattern reads every character of its words literally and ignores surrounding whitespace', () => {
  const pattern = wordsPattern('  what  now? (a+b) ');

  assert.deepEqual(
    ['what now? (a+b)', 'what\n now?  (a+b)', 'what no (aab)', 'what now (a+b)', 'what now? a+b'].map((s) => pattern.test(s)),
    [true, true, false, false, false],
  );
});

const editSurfaces: readonly RoutingSurface[] = [
  { id: 'steps', file: 'skill.md', heading: 'Steps', kind: 'router', owner: 'tddux-red', parseMode: 'sentences', variantScope: 'all' },
];

const editable = buildContext({
  corpusShown: '',
  cases: [],
  surfaces: editSurfaces,
  texts: new Map([['skill.md', '# Skill\n\nwrite the test first\n\n## Steps\n\nwrite the test first, then run it\n']]),
});

test('editSurface replaces the first match at or after the surface heading and leaves earlier text alone', () => {
  const edited = editSurface(editable, 'steps', wordsPattern('write the test first'), 'pick a test');

  assert.equal(textOf(edited, 'skill.md'), '# Skill\n\nwrite the test first\n\n## Steps\n\npick a test, then run it\n');
});

test('editSurface edits a file whose first line is the surface heading', () => {
  const headed = buildContext({ ...editable, texts: new Map([['skill.md', '## Steps\n\nwrite the test first\n']]) });

  assert.equal(textOf(editSurface(headed, 'steps', /write/, 'pick'), 'skill.md'), '## Steps\n\npick the test first\n');
});

test('editSurface throws when the surface is undeclared, its heading is absent, or nothing after it matches', () => {
  const headless = buildContext({ ...editable, texts: new Map([['skill.md', '# Skill\n\nwrite the test first\n']]) });

  assert.throws(() => editSurface(editable, 'missing', /x/, ''), { message: 'surface missing is not declared' });
  assert.throws(() => editSurface(headless, 'steps', /write/, ''), { message: 'skill.md: no "## Steps" heading' });
  assert.throws(() => editSurface(editable, 'steps', /absent/, ''), { message: 'skill.md: /absent/ changes nothing in "## Steps"' });
});

test('editSurface edits only inside its own section, found by its exact heading line', () => {
  const withTexts = (text: string): GateContext => buildContext({ ...editable, texts: new Map([['skill.md', text]]) });
  const later = withTexts('## Steps\n\nwrite it\n\n## Later\n\nrun it\n### Steps\n');

  assert.deepEqual(
    [
      textOf(editSurface(later, 'steps', /write it/, 'write them'), 'skill.md'),
      textOf(editSurface(withTexts('# S\n\n## Steps \t\nwrite'), 'steps', /write/, 'run'), 'skill.md'),
      textOf(editSurface(withTexts('## Steps\nx ## y\n### z run\n## Later'), 'steps', /z run/, 'done'), 'skill.md'),
    ],
    ['## Steps\n\nwrite them\n\n## Later\n\nrun it\n### Steps\n', '# S\n\n## Steps \t\nrun', '## Steps\nx ## y\n### done\n## Later'],
  );
  assert.throws(() => editSurface(later, 'steps', /run/, ''), { message: 'skill.md: /run/ changes nothing in "## Steps"' });
  assert.throws(() => editSurface(withTexts('### Steps\nrun\n## Steps and more\nrun\nx## Steps\n'), 'steps', /run/, ''), {
    message: 'skill.md: no "## Steps" heading',
  });
});

test('withoutWords removes each phrase on its own, so phrases apart in the text all go', () => {
  const edited = withoutWords(editable, 'steps', ['write the', 'run it']);

  assert.equal(textOf(edited, 'skill.md'), '# Skill\n\nwrite the test first\n\n## Steps\n\n test first, then \n');
});

test('casesById returns the named corpus cases in the order asked, and throws on an id the corpus lacks', () => {
  const context = buildContext({ ...editable, cases: parseCorpus({ cases: [{ id: 'c1' }, { id: 'c2' }] }) });

  assert.deepEqual(
    casesById(context, ['c2', 'c1']).map(({ id }) => id),
    ['c2', 'c1'],
  );
  assert.throws(() => casesById(context, ['c3']), { message: 'the corpus has no case c3' });
});
