import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { attributedAuthors, attributedTitles, chapterCitations, main, sourceMentions } from './check-citations.ts';

const root = mkdtempSync(join(tmpdir(), 'lz-evals-check-citations-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

let folders = 0;

// A fresh folder under the temp root holding each file at its relative path.
function tree(contents: Record<string, string>): string {
  folders++;
  const dir = `${root}/t${String(folders)}`;

  for (const [path, text] of Object.entries(contents)) {
    const file = `${dir}/${path}`;
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
  }

  return dir;
}

const attribution = '# Attribution\n\n## Books\n\n- Jo Ash, _Two Words: A Subtitle_ (2001).\n';

function run(paths: readonly string[]): { code: number; lines: string[] } {
  const lines: string[] = [];
  const code = main(paths, (line) => {
    lines.push(line);
  });

  return { code, lines };
}

test('a chapter citation is reported with its file, line and column, then the error count', () => {
  const dir = tree({ 'ATTRIBUTION.md': attribution, 'notes.md': 'See Ch. 9 for more' });
  const { code, lines } = run([dir]);

  assert.equal(lines[0], `${dir}/notes.md:1:5: Ch. 9`);
  assert.match(lines[1] ?? '', /^\[ERROR\] 1 citation\(s\)/);
  assert.equal(code, 1);
});

test('a folder with no citation prints the OK line and returns 0', () => {
  const dir = tree({ 'ATTRIBUTION.md': attribution, 'notes.md': 'Write the failing test first.' });

  assert.deepEqual(run([dir]), { code: 0, lines: ['[OK] no citations'] });
});

test('run as a script, the check prints each hit and exits 1', () => {
  const dir = tree({ 'ATTRIBUTION.md': attribution, 'notes.md': 'See Ch. 9 for more' });
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('check-citations.ts', import.meta.url)), dir], {
    encoding: 'utf8',
  });

  assert.equal(result.status, 1);
  assert.match(result.stdout, /notes\.md:1:5: Ch\. 9/);
});

test('a chapter range and a spelled-out chapter are each reported with line and column', () => {
  assert.deepEqual(chapterCitations('Intro.\nSee Ch.6-11, then chapter 8; Chapters 2 stays.'), [
    { line: 2, column: 5, citation: 'Ch.6-11' },
    { line: 2, column: 19, citation: 'chapter 8' },
  ]);
});

test('an italic book title from ATTRIBUTION.md is reported, but not its subtitle or a one-word title', () => {
  const dir = tree({
    'ATTRIBUTION.md': '# Attribution\n\n## Books\n\n- Jo Ash, _Two Words: A Subtitle_ (2001).\n- Lee Rowe, _Single_ (2003).\n',
    'notes.md': 'Read Two Words today.\nA Subtitle is not it, and Single is a plain word.',
  });
  const { code, lines } = run([dir]);

  assert.deepEqual(lines.slice(0, -1), [`${dir}/notes.md:1:6: Two Words`]);
  assert.equal(code, 1);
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
  assert.deepEqual(sourceMentions('Jo Ash wrote it. Ash again; ash stays, Ashley too.', [], ['Jo Ash']), [
    { line: 1, column: 1, citation: 'Jo Ash' },
    { line: 1, column: 18, citation: 'Ash' },
  ]);
});

test('each of four authors on one book line is a needle', () => {
  const dir = tree({
    'ATTRIBUTION.md': '# Attribution\n\n## Books\n\n- Ash, Rowe, Vale and Moss, _Some Book: A Subtitle_ (1999).\n',
    'notes.md': 'Moss, Vale, Rowe and Ash agree.',
  });

  assert.deepEqual(run([dir]).lines.slice(0, -1), [
    `${dir}/notes.md:1:1: Moss`,
    `${dir}/notes.md:1:7: Vale`,
    `${dir}/notes.md:1:13: Rowe`,
    `${dir}/notes.md:1:22: Ash`,
  ]);
});

test('the authors before the colon of a talk or article line are needles', () => {
  assert.deepEqual(attributedAuthors('## Articles\n\n- Lee Kent and Jo Ash: A Talk: Its Subtitle (2010); Other Piece (2011).\n'), [
    'Lee Kent',
    'Jo Ash',
  ]);
});

test('a surname in any case inside a link target or a plugin-root path is reported', () => {
  assert.deepEqual(sourceMentions('See [notes](refs/ash-notes.md) and ${CLAUDE_PLUGIN_ROOT}/refs/ash-notes.md here.', [], ['Jo Ash']), [
    { line: 1, column: 18, citation: 'ash' },
    { line: 1, column: 63, citation: 'ash' },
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
    sourceMentions(text, [], []).map(({ line, citation }) => `${String(line)} ${citation}`),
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
  const dir = tree({
    'ATTRIBUTION.md': '# Attribution\n\nThe book list, see Ch. 3.\n\n## Talks, interviews and podcasts\n\n- Jo Ash: First Talk (2010); his Second Piece (2012).\n',
  });

  assert.deepEqual(run([dir]).lines.slice(0, -1), [`${dir}/ATTRIBUTION.md:3:20: Ch. 3`]);
});

test('a run with no ATTRIBUTION.md among the scanned files fails and names the missing file', () => {
  const dir = tree({ 'notes.md': 'Write the failing test first.' });
  const { code, lines } = run([dir]);

  assert.equal(lines.length, 1);
  assert.match(lines[0] ?? '', /^\[ERROR\] .*ATTRIBUTION\.md/);
  assert.equal(code, 1);
});

test('a run that scans no file at all fails and says so', () => {
  const dir = tree({});
  mkdirSync(dir, { recursive: true });
  const { code, lines } = run([dir]);

  assert.equal(lines.length, 1);
  assert.match(lines[0] ?? '', /^\[ERROR\] no file to scan .*no ATTRIBUTION\.md/);
  assert.equal(code, 1);
});

test('a title or author equal to an allowlisted concept, a leading "The" dropped, is not reported', () => {
  const dir = tree({
    'ATTRIBUTION.md':
      '# Attribution\n\n## Books\n\n- Jo Ash, _The Two Words: A Subtitle_ (2001).\n- Lee Rowe, _Other Title_ (2002).\n\n## Articles\n\n- Kim Vale: Some Piece (2003).\n',
    'notes.md': 'The Two Words and Two Words stay; Other Title goes; Kim Vale stays.',
  });
  const lines: string[] = [];
  const code = main(
    [dir],
    (line) => {
      lines.push(line);
    },
    [
      { name: 'Two Words', reason: 'the usual name of the idea itself' },
      { name: 'Kim Vale', reason: 'a person name that names a concept' },
    ],
  );

  assert.deepEqual(lines.slice(0, -1), [`${dir}/notes.md:1:35: Other Title`]);
  assert.equal(code, 1);
});

test('entries under Technical references add no title and no author', () => {
  const credits =
    '# Attribution\n\n## Articles\n\n- Jo Ash: Some Piece (2003).\n\n## Technical references\n\n- Tool docs, version 4: https://example.org/\n- Other Tool: Its Guide (2020).\n- Some Kit, _Two Words_ (2021).\n';

  assert.deepEqual({ titles: attributedTitles(credits), authors: attributedAuthors(credits) }, { titles: ['Some Piece'], authors: ['Jo Ash'] });
});

test('a plugin.json is scanned like a Markdown file, and a .ts or .txt file is not', () => {
  const dir = tree({
    'ATTRIBUTION.md': attribution,
    '.claude-plugin/plugin.json': '{ "description": "See Ch. 2" }',
    'src/sample.ts': '// See Ch. 3',
    'notes.txt': 'See Ch. 4',
  });

  assert.deepEqual(run([dir]).lines.slice(0, -1), [`${dir}/.claude-plugin/plugin.json:1:23: Ch. 2`]);
});

test('Markdown inside node_modules is not scanned', () => {
  const dir = tree({ 'ATTRIBUTION.md': attribution, 'node_modules/dep/README.md': 'See Ch. 5' });

  assert.deepEqual(run([dir]).lines, ['[OK] no citations']);
});

test('a title holding a regex metacharacter matches only its literal text', () => {
  assert.deepEqual(sourceMentions('See Tidy Up? here; Tidy U is not it.', ['Tidy Up?'], ['Jo (Ash)']), [
    { line: 1, column: 5, citation: 'Tidy Up?' },
  ]);
});
