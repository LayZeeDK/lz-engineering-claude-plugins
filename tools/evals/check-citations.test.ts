import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { evalRepo } from './cases.ts';
import { argumentTrees, conceptNames, creditNeedles, lintCitations, ordinaryWords } from './check-citations.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-check-citations-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

interface Sections {
  readonly books?: string;
  readonly talks?: string;
  readonly articles?: string;
}

// An ATTRIBUTION.md with the three credit sections; each defaults to one credit.
function attribution({
  books = '- Jo Ash, _Two Words: A Subtitle_ (2001).',
  talks = '- Pat Quill: Quiet Talk (2010).',
  articles = '- Sam Wren: Plain Piece (2003).',
}: Sections = {}): string {
  return `# Attribution\n\n## Books\n\n${books}\n\n## Talks, interviews and podcasts\n\n${talks}\n\n## Articles\n\n${articles}\n`;
}

let repos = 0;

// A fresh repository under the temp root holding each file at its path under plugins/tddux; ATTRIBUTION.md is the
// default attribution() unless the contents name their own.
function repo(contents: Record<string, string>): string {
  repos++;
  const dir = `${root}/r${String(repos)}`;

  for (const [path, text] of Object.entries({ 'ATTRIBUTION.md': attribution(), ...contents })) {
    const file = `${dir}/plugins/tddux/${path}`;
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
    citations: ['plugins/tddux/notes.md:1:5: Ch. 9'],
    files: 2,
  });
});

test('a plugin with no citation reports nothing', () => {
  assert.deepEqual(lintCitations(repo({ 'notes.md': 'Write the failing test first.' })), { problems: [], citations: [], files: 2 });
});

const checker = new URL('check-citations.ts', import.meta.url);

interface Run {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

// The check run as a script in the repository, with the test's environment naming that repository.
function script(dir: string, args: readonly string[] = []): Run {
  const { status, stdout, stderr } = spawnSync(process.execPath, [fileURLToPath(checker), ...args], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: dir },
  });

  return { status, stdout, stderr };
}

test('run as a script, the check prints each hit and exits 1', () => {
  assert.deepEqual(script(repo({ 'notes.md': 'See Ch. 9 for more' })), {
    status: 1,
    stdout: 'plugins/tddux/notes.md:1:5: Ch. 9\n[ERROR] 1 citation(s); name the practice instead and credit the work in ATTRIBUTION.md\n',
    stderr: '',
  });
});

test('run as a script on a plugin with no citation, the check prints the OK line and exits 0', () => {
  assert.deepEqual(script(repo({ 'notes.md': 'Write the failing test first.' })), {
    status: 0,
    stdout: '[OK] no citations in 2 files\n',
    stderr: '',
  });
});

test('run as a script, a problem is printed with its summary and exits 1', () => {
  assert.deepEqual(script(repo({ 'notes.md': 'See Ch. 9 for more' }), ['plugins/tddux/refernces']), {
    status: 1,
    stdout: 'plugins/tddux/refernces: no such file or folder\n[ERROR] 1 problem(s) above; no citation was checked\n',
    stderr: '',
  });
});

test('run as a script with a path, the check scans only that path, resolved from the working folder', () => {
  assert.deepEqual(script(repo({ 'notes.md': 'See Ch. 9 for more', 'clean.md': 'Write the failing test first.' }), ['plugins/tddux/clean.md']), {
    status: 0,
    stdout: '[OK] no citations in 1 files\n',
    stderr: '',
  });
});

test('run as a script with paths outside the repository, the check prints the usage line naming them and exits 2', () => {
  const dir = repo({ 'notes.md': 'See Ch. 9 for more' });

  assert.deepEqual(script(dir, ['../a', 'plugins/tddux/notes.md', '../b']), {
    status: 2,
    stdout: '',
    stderr: `usage: node tools/evals/check-citations.ts [path...]\n  paths inside ${dir}; outside: ../a, ../b\n`,
  });
  assert.deepEqual(script(dir, ['../a']), {
    status: 2,
    stdout: '',
    stderr: `usage: node tools/evals/check-citations.ts [path...]\n  paths inside ${dir}; outside: ../a\n`,
  });
});

test('imported, not run, the check prints nothing and leaves the exit status alone', () => {
  const result = spawnSync(process.execPath, ['--import', checker.href, '-e', ''], {
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: repo({ 'notes.md': 'See Ch. 9 for more' }) },
  });

  assert.deepEqual([result.status, result.stdout], [0, '']);
});

test('the command-line paths become repository-relative trees, and the repository itself and paths above it are outside', () => {
  assert.deepEqual(argumentTrees('/repo', ['/repo/plugins/tddux', '/repo', '/other/x'], 'linux'), {
    trees: ['plugins/tddux', '', '../other/x'],
    outside: ['', '../other/x'],
  });
});

test('on Windows a path on another drive is outside, and backslashes become slashes', () => {
  assert.deepEqual(argumentTrees('C:/repo', ['C:\\repo\\plugins\\tddux\\a.md', 'D:\\x'], 'win32'), {
    trees: ['plugins/tddux/a.md', 'D:/x'],
    outside: ['D:/x'],
  });
});

test('a chapter range and a spelled-out chapter are each reported with line and column', () => {
  assert.deepEqual(citations({ 'notes.md': 'Intro.\nSee Ch.6-11, then chapter 8; Chapters 2 stays.' }), [
    'plugins/tddux/notes.md:2:5: Ch.6-11',
    'plugins/tddux/notes.md:2:19: chapter 8',
  ]);
});

test('an italic book title from ATTRIBUTION.md is reported, but not its subtitle alone or a one-word title', () => {
  assert.deepEqual(
    citations({
      'ATTRIBUTION.md': attribution({ books: '- Jo Ash, _Two Words: A Subtitle_ (2001).\n- Lee Rowe, _Single_ (2003).' }),
      'notes.md': 'Read Two Words today.\nA Subtitle is not it, and Single is a plain word.',
    }),
    ['plugins/tddux/notes.md:1:6: Two Words'],
  );
});

test('dated talk and article titles are each a title, also when the list item wraps', () => {
  assert.deepEqual(
    creditNeedles(attribution({ talks: '- Jo Ash: First Talk (2010); Second Piece (2012).\n- Lee Rowe: A Long\n  Wrapped Title (2014).' }), []).titles,
    ['Two Words: A Subtitle', 'Two Words', 'First Talk', 'Second Piece', 'A Long Wrapped Title', 'Plain Piece'],
  );
});

test('an author full name and surname are reported in prose as written, whole words only', () => {
  assert.deepEqual(citations({ 'notes.md': 'Jo Ash wrote it. Ash again; ash stays, Ashley too.' }), [
    'plugins/tddux/notes.md:1:1: Jo Ash',
    'plugins/tddux/notes.md:1:18: Ash',
  ]);
});

test('each of four authors on one book line is a needle', () => {
  assert.deepEqual(
    citations({
      'ATTRIBUTION.md': attribution({ books: '- Ash, Rowe, Vale and Moss, _Some Book: A Subtitle_ (1999).' }),
      'notes.md': 'Moss, Vale, Rowe and Ash agree.',
    }),
    ['plugins/tddux/notes.md:1:1: Moss', 'plugins/tddux/notes.md:1:7: Vale', 'plugins/tddux/notes.md:1:13: Rowe', 'plugins/tddux/notes.md:1:22: Ash'],
  );
});

test('the authors before the colon of a talk or article line are needles', () => {
  assert.deepEqual(creditNeedles(attribution({ articles: '- Lee Kent and Jo Ash: A Talk: Its Subtitle (2010); Other Piece (2011).' }), []).authors, [
    'Jo Ash',
    'Pat Quill',
    'Lee Kent',
  ]);
});

test('a surname in any case inside a link target or a plugin-root path is reported', () => {
  assert.deepEqual(citations({ 'notes.md': 'See [notes](refs/ash-notes.md) and ${CLAUDE_PLUGIN_ROOT}/refs/ash-notes.md here.' }), [
    'plugins/tddux/notes.md:1:18: ash',
    'plugins/tddux/notes.md:1:63: ash',
  ]);
});

function byLine(found: readonly string[]): string[] {
  return found.map((line) => line.replace(/^plugins\/tddux\/notes\.md:(\d+):\d+: /, '$1 '));
}

test('stand-ins for a source are reported in any case, group labels only as written', () => {
  const text = [
    'The book, the talk, The article, the essay, the post, the author, the authors.',
    'She and her, hers; He and his, him, himself.',
    'GoF, Gang of Four, GOOS, POODR, Uncle Bob.',
    'gof, gang of four, goos, uncle bob, theme, hero, history, bookish.',
  ].join('\n');

  assert.deepEqual(byLine(citations({ 'notes.md': text })), [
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
  ]);
});

test('"the chapter" and "the blog" stand in for a source in any case', () => {
  assert.deepEqual(byLine(citations({ 'notes.md': 'As the chapter says; The Blog agrees. A chapter heading stays.' })), ['1 the chapter', '1 The Blog']);
});

test('a lower-case group label inside a link target or a plugin-root path is reported, but not in prose', () => {
  assert.deepEqual(
    byLine(
      citations({
        'notes.md': '[v](references/gof-catalog/visitor.md), [g](../goos-notes.md), ${CLAUDE_PLUGIN_ROOT}/poodr.md; gof in prose stays.',
      }),
    ),
    ['1 gof', '1 goos', '1 poodr'],
  );
});

test('a surname or group label joined by a hyphen, slash or underscore, before an extension or in quotes is reported in any case', () => {
  const text = [
    'Open ash-catalog, ../quill/ and WREN_NOTES; see wren.md.',
    '{ "keywords": ["quill", "gof"] }',
    'the sibling catalogs (gof / ash / extra) differ.',
    'ash, quill and wren in prose stay, and so does a gof.',
  ].join('\n');

  assert.deepEqual(byLine(citations({ 'notes.md': text })), ['1 ash', '1 quill', '1 WREN', '1 wren', '2 quill', '2 gof', '3 gof', '3 ash']);
});

test('a surname or group label inside a code span is reported in any case', () => {
  assert.deepEqual(byLine(citations({ 'notes.md': 'Run `make quill now` or `gof`; quill between spans stays.' })), ['1 quill', '1 gof']);
});

test('the hyphenated group labels and the cleancoder host are reported in any case, and a surname anywhere in a URL', () => {
  const text = ['The classic Gang-of-Four patterns; gang-of-four; Uncle-Bob.', 'https://blog.cleancoder.com/uncle-bob/x.html and https://example.org/joash/'].join('\n');

  assert.deepEqual(byLine(citations({ 'notes.md': text })), ['1 Gang-of-Four', '1 gang-of-four', '1 Uncle-Bob', '2 cleancoder', '2 uncle-bob', '2 ash']);
});

test('a title or full name broken across a line break is reported at its start line, with single spaces', () => {
  assert.deepEqual(byLine(citations({ 'notes.md': 'Intro.\nRead Two\n  Words today; Pat\nQuill spoke.' })), ['2 Two Words', '3 Pat Quill']);
});

test('a title or name in underscore italics is reported', () => {
  assert.deepEqual(byLine(citations({ 'notes.md': 'Read _Two Words_ as _Ash_ wrote.' })), ['1 Two Words', '1 Ash']);
});

test('a title of three words or more matches in any case, a two-word one as written, and trailing ?, . or ! is optional', () => {
  assert.deepEqual(
    byLine(
      citations({
        'ATTRIBUTION.md': attribution({ talks: '- Pat Quill: The Long Quiet Talk? (2010).', articles: '- Sam Wren: Plain Piece. (2003).' }),
        'notes.md': 'the long quiet talk here.\nPlain Piece without its dot; plain piece stays.',
      }),
    ),
    ['1 the long quiet talk', '2 Plain Piece'],
  );
});

test('a title with a comma subtitle also yields its main part alone', () => {
  assert.deepEqual(creditNeedles(attribution({ books: '- Jo Ash, _Two Words, Guided by Tests_ (2001).' }), []).titles, [
    'Two Words, Guided by Tests',
    'Two Words',
    'Quiet Talk',
    'Plain Piece',
  ]);
});

test('a chapter citation is reported without the dot and in any case, but not a plural', () => {
  assert.deepEqual(byLine(citations({ 'notes.md': 'See Ch 9, ch. 9 and CHAPTER 9; Chapters 2 stays.' })), ['1 Ch 9', '1 ch. 9', '1 CHAPTER 9']);
});

test('an "et al." author yields the named author as a needle', () => {
  assert.deepEqual(creditNeedles(attribution({ books: '- Gamma et al., _Two Words: A Subtitle_ (1994).' }), []).authors, ['Gamma', 'Pat Quill', 'Sam Wren']);
});

test('a nested list item under a credit is a problem, not part of the credit above it', () => {
  assert.deepEqual(creditNeedles(attribution({ articles: '- Sam Wren: Plain Piece (2003).\n  - Hidden Piece (2007).' })).problems, [
    'plugins/tddux/ATTRIBUTION.md:14: unreadable credit "  - Hidden Piece (2007)."',
  ]);
});

test('ATTRIBUTION.md itself gets only the chapter rule among the citation rules', () => {
  assert.deepEqual(
    citations({
      'ATTRIBUTION.md': attribution({ talks: '- Jo Ash: First Talk (2010); his Second Piece, see Ch. 3 (2012).' }),
    }),
    ['plugins/tddux/ATTRIBUTION.md:9:52: Ch. 3'],
  );
});

test('a missing ATTRIBUTION.md fails the run and names the file', () => {
  const dir = repo({ 'notes.md': 'Write the failing test first.' });
  rmSync(`${dir}/plugins/tddux/ATTRIBUTION.md`);

  assert.throws(() => lintCitations(dir), /ATTRIBUTION\.md/);
});

test('an ATTRIBUTION.md with CRLF line endings yields the same titles and names', () => {
  assert.deepEqual(
    citations({ 'ATTRIBUTION.md': attribution().replaceAll('\n', '\r\n'), 'notes.md': 'Read Two Words today.\r\nPat Quill spoke.\r\n' }),
    ['plugins/tddux/notes.md:1:6: Two Words', 'plugins/tddux/notes.md:2:1: Pat Quill'],
  );
});

test('an ATTRIBUTION.md with no credit section fails the run instead of passing every file', () => {
  assert.deepEqual(lintCitations(repo({ 'ATTRIBUTION.md': '# Attribution\n', 'notes.md': 'Jo Ash wrote it.' })), {
    problems: [
      'plugins/tddux/ATTRIBUTION.md: no "## Books" heading',
      'plugins/tddux/ATTRIBUTION.md: no "## Talks, interviews and podcasts" heading',
      'plugins/tddux/ATTRIBUTION.md: no "## Articles" heading',
    ],
    citations: [],
    files: 0,
  });
});

test('an unknown heading is a problem, so a renamed credit section cannot drop out of the scan', () => {
  assert.deepEqual(creditNeedles(attribution().replace('## Books\n', '## Books \n')).problems, [
    'plugins/tddux/ATTRIBUTION.md:3: unknown heading "Books "',
    'plugins/tddux/ATTRIBUTION.md: no "## Books" heading',
  ]);
});

test('a credit line that yields no author or no title is a problem with its line number', () => {
  assert.deepEqual(
    creditNeedles(
      attribution({
        books: '- Jo Ash, *Two Words* (2001).\nNotes on the list.',
        articles: '- Sam Wren: Plain Piece (2003).\n- Kim Vale: an essay on naming (2004).',
      }),
    ).problems,
    [
      'plugins/tddux/ATTRIBUTION.md:5: unreadable credit "- Jo Ash, *Two Words* (2001)."',
      'plugins/tddux/ATTRIBUTION.md:6: unreadable credit "Notes on the list."',
      'plugins/tddux/ATTRIBUTION.md:15: unreadable credit "- Kim Vale: an essay on naming (2004)."',
    ],
  );
});

test('a credit section with no credit in it is a problem', () => {
  assert.deepEqual(creditNeedles(attribution({ books: '' })).problems, ['plugins/tddux/ATTRIBUTION.md: no credit under "## Books"']);
});

test('the full "Title: Subtitle" form is reported in any case, colon or not, while the short title is allowlisted', () => {
  const dir = repo({ 'notes.md': 'Two Words stays.\nTwo Words: A Subtitle goes.\nRead two words a subtitle too.' });

  assert.deepEqual(lintCitations(dir, undefined, [{ name: 'Two Words', reason: 'the usual name of the idea itself' }]).citations, [
    'plugins/tddux/notes.md:2:1: Two Words: A Subtitle',
    'plugins/tddux/notes.md:3:6: two words a subtitle',
  ]);
});

test('a one-word short title drops out, and its full form stays a needle', () => {
  assert.deepEqual(creditNeedles(attribution({ books: '- Lee Rowe, _Single: The Long Subtitle_ (2003).' }), []).titles, [
    'Single: The Long Subtitle',
    'Quiet Talk',
    'Plain Piece',
  ]);
});

test('a title without a year is a needle, a "The" title also without "The", and a lower-case description is not', () => {
  assert.deepEqual(
    creditNeedles(
      attribution({
        talks: '- Jo Ash: First Talk (2010); The Second Talk; and a discussion of Other Things.\n- Lee Rowe: Video Course, a video series.',
        articles: '- Sam Wren: Plain Piece (2003); an article on naming that says little (2007).',
      }),
      [],
    ),
    {
      titles: ['Two Words: A Subtitle', 'Two Words', 'First Talk', 'The Second Talk', 'Second Talk', 'Video Course', 'Plain Piece'],
      authors: ['Jo Ash', 'Lee Rowe', 'Sam Wren'],
      problems: [],
    },
  );
});

test('a "The" title is reported with and without its leading "The"', () => {
  assert.deepEqual(citations({ 'ATTRIBUTION.md': attribution({ talks: '- Pat Quill: The Quiet Talk (2010).' }), 'notes.md': 'Quiet Talk and The Quiet Talk.' }), [
    'plugins/tddux/notes.md:1:1: Quiet Talk',
    'plugins/tddux/notes.md:1:16: The Quiet Talk',
  ]);
});

test('the committed ATTRIBUTION.md parses without a problem into these needles, less the production allowlist', () => {
  assert.deepEqual(creditNeedles(readFileSync(`${evalRepo(process.env)}/plugins/tddux/ATTRIBUTION.md`, 'utf8')), {
    titles: [
      'Test-Driven Development: By Example',
      'Tidy First?',
      'Refactoring: Improving the Design of Existing Code',
      'Refactoring to Patterns',
      'Design Patterns: Elements of Reusable Object-Oriented Software',
      'Design Patterns',
      'Working Effectively with Legacy Code',
      'Clean Code: A Handbook of Agile Software Craftsmanship',
      'Clean Code',
      'Unit Testing: Principles, Practices, and Patterns',
      'Unit Testing',
      'Growing Object-Oriented Software, Guided by Tests',
      'Growing Object-Oriented Software',
      'xUnit Test Patterns: Refactoring Test Code',
      'xUnit Test Patterns',
      '99 Bottles of OOP',
      '99 Bottles',
      'Practical Object-Oriented Design: An Agile Primer Using Ruby',
      'Practical Object-Oriented Design',
      'The Magic Tricks of Testing',
      'Magic Tricks of Testing',
      'The Magic Tricks',
      'Magic Tricks',
      'The Design of Tests',
      'Design of Tests',
      'TDD: Where Did It All Go Wrong?',
      'Fib. The T-P Premise.',
      'TDD is Kanban for Code',
      'Canon TDD',
      'TDD is Not Hill Climbing',
      'Inversion of Control Containers and the Dependency Injection pattern',
      'Introducing BDD',
      '3A - Arrange, Act, Assert',
      '3A - Arrange',
      'Naming standards for unit tests',
    ],
    authors: [
      'Kent Beck',
      'Martin Fowler',
      'Joshua Kerievsky',
      'Gamma',
      'Helm',
      'Johnson',
      'Vlissides',
      'Michael Feathers',
      'Robert C. Martin',
      'Vladimir Khorikov',
      'Steve Freeman',
      'Nat Pryce',
      'Gerard Meszaros',
      'Sandi Metz',
      'Katrina Owen',
      'TJ Stankus',
      'Gary Bernhardt',
      'Ian Cooper',
      'Dan North',
      'Bill Wake',
      'Roy Osherove',
    ],
    problems: [],
  });
});

test('a named path that does not exist is a problem, not a crash', () => {
  assert.deepEqual(lintCitations(repo({}), ['plugins/tddux/refernces']), {
    problems: ['plugins/tddux/refernces: no such file or folder'],
    citations: [],
    files: 0,
  });
});

test('a title or author equal to an allowlisted concept, a leading "The" dropped, is not reported', () => {
  const dir = repo({
    'ATTRIBUTION.md': attribution({
      books: '- Jo Ash, _The Two Words: A Subtitle_ (2001).\n- Lee Rowe, _Other Title_ (2002).',
      articles: '- Kim Vale: Some Piece (2003).',
    }),
    'notes.md': 'The Two Words and Two Words stay; Other Title goes; Kim Vale stays.',
  });

  assert.deepEqual(
    lintCitations(dir, undefined, [
      { name: 'Two Words', reason: 'the usual name of the idea itself' },
      { name: 'Kim Vale', reason: 'a person name that names a concept' },
    ]).citations,
    ['plugins/tddux/notes.md:1:35: Other Title'],
  );
});

test('entries under Technical references add no title and no author', () => {
  const text = `${attribution()}\n## Technical references\n\n- Tool docs, version 4: https://example.org/\n- Other Tool: Its Guide (2020).\n- Some Kit, _Big Kit_ (2021).\n`;

  assert.deepEqual(creditNeedles(text, []), {
    titles: ['Two Words: A Subtitle', 'Two Words', 'Quiet Talk', 'Plain Piece'],
    authors: ['Jo Ash', 'Pat Quill', 'Sam Wren'],
    problems: [],
  });
});

test('a title "Words of Something" also yields the words before " of ", when two or more words stay after "The"', () => {
  assert.deepEqual(
    creditNeedles(attribution({ books: '- Jo Ash, _Ninety Bottles of Code_ (2001).', talks: '- Pat Quill: The Long Tricks of Testing (2010); The Shape of Tests.' }), [])
      .titles,
    [
      'Ninety Bottles of Code',
      'Ninety Bottles',
      'The Long Tricks of Testing',
      'Long Tricks of Testing',
      'The Long Tricks',
      'Long Tricks',
      'The Shape of Tests',
      'Shape of Tests',
      'Plain Piece',
    ],
  );
  assert.deepEqual(
    byLine(citations({ 'ATTRIBUTION.md': attribution({ books: '- Jo Ash, _Ninety Bottles of Code_ (2001).' }), 'notes.md': 'Per Ninety Bottles, name it.' })),
    ['1 Ninety Bottles'],
  );
});

test('the common abbreviations of credited books are reported, and as tokens inside a path', () => {
  const text = [
    'As in TDDbE, TDDBE, TDD by Example and TDD By Example, fake it first.',
    'WELC and xUTP agree; see welc-notes.md and refs/xutp/.',
    'A welcome tddbe in prose stays.',
  ].join('\n');

  assert.deepEqual(byLine(citations({ 'notes.md': text })), [
    '1 TDDbE',
    '1 TDDBE',
    '1 TDD by Example',
    '1 TDD By Example',
    '2 WELC',
    '2 xUTP',
    '2 welc',
    '2 xutp',
  ]);
});

test('an author name or surname in all caps is reported in prose', () => {
  assert.deepEqual(byLine(citations({ 'notes.md': 'ASH said so, and so did JO ASH; Ash too.' })), ['1 ASH', '1 JO ASH', '1 Ash']);
});

test('a surname inside a double-backtick code span is reported, and text after a closed span is not inside one', () => {
  assert.deepEqual(byLine(citations({ 'notes.md': 'Read ``ash`` here.\nRun ``make`` and then quill stays.\nRun ``make`` then `quill`.' })), [
    '1 ash',
    '3 quill',
  ]);
});

const ordinaryWordCredits = attribution({ articles: '- Bill Wake: Plain Piece (2003).\n- Dan North: Other Piece (2006).\n- Ann Helm: Third Piece (2007).' });

test('a surname that is an ordinary word stays clean in a hyphenated compound, a code span, inside a URL word and in prose', () => {
  const text = [
    'A martini, a beckoning wake-up and an owner.',
    'A north-south split; north and wake in prose.',
    'Call `wake()` then `helm` and `north`.',
    'See https://example.org/docs/wakeup.html and https://example.org/northwind/.',
    'Before the post-refactor run, check the author of the test and the authors of each change.',
  ].join('\n');

  assert.deepEqual(citations({ 'ATTRIBUTION.md': ordinaryWordCredits, 'notes.md': text }), []);
});

test('a surname that is an ordinary word is still reported as a full name, as written, in all caps and inside a path', () => {
  const text = [
    'Bill Wake and Dan North agree; Wake said so, and HELM too.',
    'See refs/wake-notes.md, [n](north.md), `references/helm/x.md` and https://example.org/wake/.',
    'The post says so, and so does the author.',
  ].join('\n');

  assert.deepEqual(byLine(citations({ 'ATTRIBUTION.md': ordinaryWordCredits, 'notes.md': text })), [
    '1 Bill Wake',
    '1 Dan North',
    '1 Wake',
    '1 HELM',
    '2 wake',
    '2 north',
    '2 helm',
    '2 wake',
    '3 The post',
    '3 the author',
  ]);
});

test('every surname is reported in a file name whose later parts start with a digit, as an ordinary-word one is', () => {
  assert.deepEqual(byLine(citations({ 'ATTRIBUTION.md': ordinaryWordCredits, 'notes.md': 'Open wake.1.md and quill.2.json.' })), ['1 wake', '1 quill']);
});

test('a surname that is not an ordinary word is still reported in a hyphenated compound, a code span and inside a URL word', () => {
  assert.deepEqual(
    byLine(citations({ 'notes.md': 'An ash-up, a `quill()` call and https://example.org/joashwind/.' })),
    ['1 ash', '1 quill', '1 ash'],
  );
});

test('each allowlisted concept and ordinary word says why in words', () => {
  assert.deepEqual(
    [...conceptNames, ...ordinaryWords].filter(({ reason }) => !/^[a-z].* [a-z]+/.test(reason)),
    [],
  );
});

test('a chapter number of two digits is reported whole', () => {
  assert.deepEqual(byLine(citations({ 'notes.md': 'See Ch. 12 and chapter 10.' })), ['1 Ch. 12', '1 chapter 10']);
});

test('only a trailing "et al." is dropped from the authors', () => {
  assert.deepEqual(creditNeedles(attribution({ books: '- Gamma et al. and Helm, _Two Words_ (1994).' }), []).authors, [
    'Gamma et al.',
    'Helm',
    'Pat Quill',
    'Sam Wren',
  ]);
});

test('a book title is read after the authors, so italics in an author name add no title', () => {
  assert.deepEqual(creditNeedles(attribution({ books: '- _Jo Ash_, _Two Words_ (2001).' }), []).titles, ['Two Words', 'Quiet Talk', 'Plain Piece']);
});

test('a book with no author, a talk with no colon and a line that is no list item are each a problem', () => {
  assert.deepEqual(
    creditNeedles(
      attribution({
        books: '- , _Two Words_ (2001).',
        talks: '- J. Quill, Quiet Talk (2010).',
        articles: '- Sam Wren: Plain Piece (2003).\nKim Vale:  Second (2011).',
      }),
    ).problems,
    [
      'plugins/tddux/ATTRIBUTION.md:5: unreadable credit "- , _Two Words_ (2001)."',
      'plugins/tddux/ATTRIBUTION.md:9: unreadable credit "- J. Quill, Quiet Talk (2010)."',
      'plugins/tddux/ATTRIBUTION.md:14: unreadable credit "Kim Vale:  Second (2011)."',
    ],
  );
});

test('an indented line joins only a list item above it, and a line of spaces is blank', () => {
  assert.deepEqual(
    creditNeedles(attribution({ books: '- Jo Ash, _Two Words_ (2001).\n   \n- Lee Rowe, _Other Title_ (2002).\nNotes on the list.\n  continued here' }))
      .problems,
    [
      'plugins/tddux/ATTRIBUTION.md:8: unreadable credit "Notes on the list."',
      'plugins/tddux/ATTRIBUTION.md:9: unreadable credit "  continued here"',
    ],
  );
});

test('works apart by more than one space and a line ending in spaces still give their titles, a closing dot dropped', () => {
  assert.deepEqual(creditNeedles(attribution({ talks: '- Jo Ash: First Talk (2010);  Second Piece.  ' }), []).titles, [
    'Two Words: A Subtitle',
    'Two Words',
    'First Talk',
    'Second Piece',
    'Plain Piece',
  ]);
});

test('an ATTRIBUTION.md with carriage returns alone as line endings yields the same needles', () => {
  assert.deepEqual(creditNeedles(attribution().replaceAll('\n', '\r'), []), creditNeedles(attribution(), []));
});

test('a heading counts only at the start of a line', () => {
  assert.deepEqual(creditNeedles(attribution({ books: '- Jo Ash, _Two Words_ (2001), see ## Other' }), []), {
    titles: ['Two Words', 'Quiet Talk', 'Plain Piece'],
    authors: ['Jo Ash', 'Pat Quill', 'Sam Wren'],
    problems: [],
  });
});

test('a "The" inside the words before " of " still makes them a title form', () => {
  assert.deepEqual(creditNeedles(attribution({ books: '- Jo Ash, _Go The Way of Code_ (2001).' }), []).titles, [
    'Go The Way of Code',
    'Go The Way',
    'Quiet Talk',
    'Plain Piece',
  ]);
});

test('only a leading "The" is dropped before a title is compared with a concept', () => {
  assert.deepEqual(creditNeedles(attribution({ books: '- Jo Ash, _Big The Way_ (2001).' }), [{ name: 'Big Way', reason: 'a test concept' }]).titles, [
    'Big The Way',
    'Quiet Talk',
    'Plain Piece',
  ]);
});

test('the author of a commit, function, class, method or module, singular or after "a", is ordinary prose', () => {
  const text = 'the author of a commit, the author of the function, the author of the class, the author of the method, the author of the module.';

  assert.deepEqual(citations({ 'notes.md': text }), []);
});

test('a surname is the last word of a name of three words', () => {
  assert.deepEqual(byLine(citations({ 'ATTRIBUTION.md': attribution({ articles: '- Lee Ann Rowe: Plain Piece (2003).' }), 'notes.md': 'Ann and Rowe.' })), [
    '1 Rowe',
  ]);
});

test('a ? inside a title is part of it; only a closing one is optional', () => {
  assert.deepEqual(byLine(citations({ 'ATTRIBUTION.md': attribution({ talks: '- Pat Quill: Why? Not Now (2010).' }), 'notes.md': 'Why? Not Now here.' })), [
    '1 Why? Not Now',
  ]);
});

test('a title with no closing mark matches no longer word', () => {
  assert.deepEqual(citations({ 'notes.md': 'Two Wordss here.' }), []);
});

test('a title of exactly three words matches in any case', () => {
  assert.deepEqual(
    byLine(citations({ 'ATTRIBUTION.md': attribution({ talks: '- Pat Quill: Long Quiet Talk (2010).' }), 'notes.md': 'a long quiet talk here.' })),
    ['1 long quiet talk'],
  );
});

test('a single problem in ATTRIBUTION.md stops the scan', () => {
  assert.deepEqual(lintCitations(repo({ 'ATTRIBUTION.md': attribution({ books: '' }), 'notes.md': 'Pat Quill spoke.' })), {
    problems: ['plugins/tddux/ATTRIBUTION.md: no credit under "## Books"'],
    citations: [],
    files: 0,
  });
});

test('a title holding a regex metacharacter matches only its literal text', () => {
  assert.deepEqual(
    citations({
      'ATTRIBUTION.md': attribution({ books: '- Jo (Ash), _Tidy Up?_ (2001).' }),
      'notes.md': 'See Tidy Up? here; Tidy U is not it.',
    }),
    ['plugins/tddux/notes.md:1:5: Tidy Up?'],
  );
});
