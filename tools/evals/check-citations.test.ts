import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { attributedAuthors, attributedTitles, lintCitations } from './check-citations.ts';

const root = mkdtempSync(join(tmpdir(), 'lz-evals-check-citations-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

let repos = 0;

const credits = '# Attribution\n\n## Books\n\n- Jo Ash, _Two Words: A Subtitle_ (2001).\n';

// A fresh repository under the temp root holding each file at its path under plugins/lz-tdd; ATTRIBUTION.md is the
// credits above unless the contents name their own.
function repo(contents: Record<string, string>): string {
  repos++;
  const dir = `${root}/r${String(repos)}`;

  for (const [path, text] of Object.entries({ 'ATTRIBUTION.md': credits, ...contents })) {
    const file = `${dir}/plugins/lz-tdd/${path}`;
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
  }

  return dir;
}

function citations(contents: Record<string, string>): readonly string[] {
  return lintCitations(repo(contents)).citations;
}

test('a chapter citation is reported with its repository path, line and column', () => {
  assert.deepEqual(lintCitations(repo({ 'notes.md': 'See Ch. 9 for more' })), {
    problems: [],
    citations: ['plugins/lz-tdd/notes.md:1:5: Ch. 9'],
    files: 2,
  });
});

test('a plugin with no citation reports nothing', () => {
  assert.deepEqual(lintCitations(repo({ 'notes.md': 'Write the failing test first.' })), { problems: [], citations: [], files: 2 });
});

test('run as a script, the check prints each hit and exits 1', () => {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('check-citations.ts', import.meta.url))], {
    encoding: 'utf8',
    env: { ...process.env, LZ_EVAL_REPO: repo({ 'notes.md': 'See Ch. 9 for more' }) },
  });

  assert.equal(result.status, 1);
  assert.match(result.stdout, /^plugins\/lz-tdd\/notes\.md:1:5: Ch\. 9\n\[ERROR\] 1 citation\(s\)/);
});

test('a chapter range and a spelled-out chapter are each reported with line and column', () => {
  assert.deepEqual(citations({ 'notes.md': 'Intro.\nSee Ch.6-11, then chapter 8; Chapters 2 stays.' }), [
    'plugins/lz-tdd/notes.md:2:5: Ch.6-11',
    'plugins/lz-tdd/notes.md:2:19: chapter 8',
  ]);
});

test('an italic book title from ATTRIBUTION.md is reported, but not its subtitle or a one-word title', () => {
  assert.deepEqual(
    citations({
      'ATTRIBUTION.md': '# Attribution\n\n## Books\n\n- Jo Ash, _Two Words: A Subtitle_ (2001).\n- Lee Rowe, _Single_ (2003).\n',
      'notes.md': 'Read Two Words today.\nA Subtitle is not it, and Single is a plain word.',
    }),
    ['plugins/lz-tdd/notes.md:1:6: Two Words'],
  );
});

test('dated talk and article titles are each a title, also when the list item wraps', () => {
  assert.deepEqual(
    attributedTitles(
      '## Talks, interviews and podcasts\n\n- Jo Ash: First Talk (2010); Second Piece (2012).\n- Lee Rowe: A Long\n  Wrapped Title (2014).\n',
    ),
    ['First Talk', 'Second Piece', 'A Long Wrapped Title'],
  );
});

test('an author full name and surname are reported in prose as written, whole words only', () => {
  assert.deepEqual(
    citations({
      'ATTRIBUTION.md': '# Attribution\n\n## Articles\n\n- Jo Ash: Some Piece (2003).\n',
      'notes.md': 'Jo Ash wrote it. Ash again; ash stays, Ashley too.',
    }),
    ['plugins/lz-tdd/notes.md:1:1: Jo Ash', 'plugins/lz-tdd/notes.md:1:18: Ash'],
  );
});

test('each of four authors on one book line is a needle', () => {
  assert.deepEqual(
    citations({
      'ATTRIBUTION.md': '# Attribution\n\n## Books\n\n- Ash, Rowe, Vale and Moss, _Some Book: A Subtitle_ (1999).\n',
      'notes.md': 'Moss, Vale, Rowe and Ash agree.',
    }),
    ['plugins/lz-tdd/notes.md:1:1: Moss', 'plugins/lz-tdd/notes.md:1:7: Vale', 'plugins/lz-tdd/notes.md:1:13: Rowe', 'plugins/lz-tdd/notes.md:1:22: Ash'],
  );
});

test('the authors before the colon of a talk or article line are needles', () => {
  assert.deepEqual(attributedAuthors('## Articles\n\n- Lee Kent and Jo Ash: A Talk: Its Subtitle (2010); Other Piece (2011).\n'), [
    'Lee Kent',
    'Jo Ash',
  ]);
});

test('a surname in any case inside a link target or a plugin-root path is reported', () => {
  assert.deepEqual(citations({ 'notes.md': 'See [notes](refs/ash-notes.md) and ${CLAUDE_PLUGIN_ROOT}/refs/ash-notes.md here.' }), [
    'plugins/lz-tdd/notes.md:1:18: ash',
    'plugins/lz-tdd/notes.md:1:63: ash',
  ]);
});

test('stand-ins for a source are reported in any case, group labels only as written', () => {
  const text = [
    'The book, the talk, The article, the essay, the post, the author, the authors.',
    'She and her, hers; He and his, him, himself.',
    'GoF, Gang of Four, GOOS, POODR, Uncle Bob.',
    'gof, gang of four, goos, uncle bob, theme, hero, history, bookish.',
  ].join('\n');

  assert.deepEqual(
    citations({ 'notes.md': text }).map((line) => line.replace(/^plugins\/lz-tdd\/notes\.md:(\d+):\d+: /, '$1 ')),
    [
      '1 The book',
      '1 the talk',
      '1 The article',
      '1 the essay',
      '1 the post',
      '1 the author',
      '1 the authors',
      '2 She',
      '2 her',
      '2 hers',
      '2 He',
      '2 his',
      '2 him',
      '2 himself',
      '3 GoF',
      '3 Gang of Four',
      '3 GOOS',
      '3 POODR',
      '3 Uncle Bob',
    ],
  );
});

test('ATTRIBUTION.md itself gets only the chapter rule', () => {
  assert.deepEqual(
    citations({
      'ATTRIBUTION.md': '# Attribution\n\nThe book list, see Ch. 3.\n\n## Talks, interviews and podcasts\n\n- Jo Ash: First Talk (2010); his Second Piece (2012).\n',
    }),
    ['plugins/lz-tdd/ATTRIBUTION.md:3:20: Ch. 3'],
  );
});

test('a missing ATTRIBUTION.md fails the run and names the file', () => {
  const dir = repo({ 'notes.md': 'Write the failing test first.' });
  rmSync(`${dir}/plugins/lz-tdd/ATTRIBUTION.md`);

  assert.throws(() => lintCitations(dir), /ATTRIBUTION\.md/);
});

test('a named folder with no Markdown in it is a problem, not a clean scan', () => {
  const dir = repo({ 'src/sample.ts': '// See Ch. 3' });

  assert.deepEqual(lintCitations(dir, ['plugins/lz-tdd/src']), { problems: ['no file to scan under plugins/lz-tdd/src'], citations: [], files: 0 });
});

test('a named path that does not exist is a problem, not a crash', () => {
  assert.deepEqual(lintCitations(repo({}), ['plugins/lz-tdd/refernces']), {
    problems: ['plugins/lz-tdd/refernces: no such file or folder'],
    citations: [],
    files: 0,
  });
});

test('named files and folders are scanned, each file once', () => {
  const dir = repo({ 'skills/a/SKILL.md': 'See Ch. 1', 'skills/b/SKILL.md': 'See Ch. 2' });

  assert.deepEqual(lintCitations(dir, ['plugins/lz-tdd/skills/a', 'plugins/lz-tdd/skills/a/SKILL.md']), {
    problems: [],
    citations: ['plugins/lz-tdd/skills/a/SKILL.md:1:5: Ch. 1'],
    files: 1,
  });
});

test('a title or author equal to an allowlisted concept, a leading "The" dropped, is not reported', () => {
  const dir = repo({
    'ATTRIBUTION.md':
      '# Attribution\n\n## Books\n\n- Jo Ash, _The Two Words: A Subtitle_ (2001).\n- Lee Rowe, _Other Title_ (2002).\n\n## Articles\n\n- Kim Vale: Some Piece (2003).\n',
    'notes.md': 'The Two Words and Two Words stay; Other Title goes; Kim Vale stays.',
  });

  assert.deepEqual(
    lintCitations(dir, undefined, [
      { name: 'Two Words', reason: 'the usual name of the idea itself' },
      { name: 'Kim Vale', reason: 'a person name that names a concept' },
    ]).citations,
    ['plugins/lz-tdd/notes.md:1:35: Other Title'],
  );
});

test('entries under Technical references add no title and no author', () => {
  const text =
    '# Attribution\n\n## Articles\n\n- Jo Ash: Some Piece (2003).\n\n## Technical references\n\n- Tool docs, version 4: https://example.org/\n- Other Tool: Its Guide (2020).\n- Some Kit, _Two Words_ (2021).\n';

  assert.deepEqual({ titles: attributedTitles(text), authors: attributedAuthors(text) }, { titles: ['Some Piece'], authors: ['Jo Ash'] });
});

test('a plugin.json is scanned like a Markdown file, and a .ts or .txt file is not', () => {
  assert.deepEqual(
    citations({ '.claude-plugin/plugin.json': '{ "description": "See Ch. 2" }', 'src/sample.ts': '// See Ch. 3', 'notes.txt': 'See Ch. 4' }),
    ['plugins/lz-tdd/.claude-plugin/plugin.json:1:23: Ch. 2'],
  );
});

test('Markdown inside node_modules is not scanned', () => {
  assert.deepEqual(citations({ 'node_modules/dep/README.md': 'See Ch. 5' }), []);
});

test('a title holding a regex metacharacter matches only its literal text', () => {
  assert.deepEqual(
    citations({
      'ATTRIBUTION.md': '# Attribution\n\n## Books\n\n- Jo (Ash), _Tidy Up?_ (2001).\n',
      'notes.md': 'See Tidy Up? here; Tidy U is not it.',
    }),
    ['plugins/lz-tdd/notes.md:1:5: Tidy Up?'],
  );
});
