import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseCorpus } from '../lib/routing/corpus.ts';
import type { RoutingSurface } from '../lib/routing/surfaces.ts';
import { buildContext, type GateContext, textOf } from './context.ts';
import { casesById, editSurface, realGateContext, withoutWords, wordsPattern } from './context-edits.ts';

test('realGateContext reads the repository tree this workspace sits in', () => {
  const context = realGateContext();

  assert.deepEqual(
    [context.corpusShown.split(/[\\/]/).join('/'), context.cases.length, context.texts.size, textOf(context, 'plugins/tddux/references/red-green-refactor.md').length > 0],
    ['.claude/skills/tddux-red-workspace/tools/rgr-cases.json', 13, 5, true],
  );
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
  corpusProblems: [],
  markdown: new Map(),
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
  const context = buildContext({ ...editable, cases: parseCorpus({ cases: [{ id: 'c1' }, { id: 'c2' }] }).cases });

  assert.deepEqual(
    casesById(context, ['c2', 'c1']).map(({ id }) => id),
    ['c2', 'c1'],
  );
  assert.throws(() => casesById(context, ['c3']), { message: 'the corpus has no case c3' });
});
