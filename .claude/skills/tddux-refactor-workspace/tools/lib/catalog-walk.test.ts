import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import {
  anchoredLink,
  anchorsOf,
  catalogFolders,
  collectH1Lines,
  fences,
  githubSlug,
  headingAnchors,
  isDir,
  leafFiles,
  markdownFiles,
  plainLink,
  readLeaves,
  readmeRowsBySlug,
  referencesDir,
  relativeOrAnchoredLink,
  slugFor,
} from './catalog-walk.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-catalog-walk-'));

after(() => {
  rmSync(root, { recursive: true, force: true });
});

// A folder holding the given files, each path relative to it; a path with a slash makes its subfolder.
function folder(files: Readonly<Record<string, string>>): string {
  const dir = mkdtempSync(join(root, 'catalog-'));

  Object.entries(files).forEach(([name, content]) => {
    const file = join(dir, name);

    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, content);
  });

  return dir;
}

// The .md names directly in dir, in readdirSync order, minus the excluded ones.
function namesInReaddirOrder(dir: string, excluded: readonly string[]): string[] {
  return readdirSync(dir).filter((name) => name.endsWith('.md') && !excluded.includes(name));
}

function slugsMatched(pattern: RegExp, line: string): string[] {
  return [...line.matchAll(pattern)].map((match) => match[1] ?? '');
}

test('an H1 outside a fence is collected, with CRLF line ends too', () => {
  assert.deepEqual(collectH1Lines('# Title\r\ntext\r\n#   Spaced title\n'), ['# Title', '#   Spaced title']);
});

test('a # line inside a backtick fence or a tilde fence is no H1', () => {
  const text = ['```bash', '# a comment', '```', '~~~yaml', '# another', '~~~', '# After'].join('\n');

  assert.deepEqual(collectH1Lines(text), ['# After']);
});

test('a closing run shorter than the opener does not close the fence', () => {
  const text = ['````md', '```', '# inside', '````', '# outside'].join('\n');

  assert.deepEqual(collectH1Lines(text), ['# outside']);
});

test('a closing run with an info string does not close the fence', () => {
  const text = ['```ts', '```ts', '# inside', '```', '# outside'].join('\n');

  assert.deepEqual(collectH1Lines(text), ['# outside']);
});

test('a run of the other fence character does not close the fence', () => {
  const text = ['```', '~~~', '# inside', '```', '# outside'].join('\n');

  assert.deepEqual(collectH1Lines(text), ['# outside']);
});

test('a longer closing run closes the fence', () => {
  assert.deepEqual(collectH1Lines(['```', '# inside', '`````', '# outside'].join('\n')), ['# outside']);
});

test('a closing run with trailing spaces closes the fence', () => {
  assert.deepEqual(collectH1Lines(['```', '# inside', '```  ', '# outside'].join('\n')), ['# outside']);
});

test('a run after other text, or before a lone carriage return, opens no fence', () => {
  assert.deepEqual(collectH1Lines(['x ```', '# one', '```\rx', '# two'].join('\n')), ['# one', '# two']);
});

test('a fence indented by up to three spaces hides its # lines, and the line after it is read again', () => {
  assert.deepEqual(collectH1Lines(['# first', '   ```', '# inside', '   ```', '# outside'].join('\n')), ['# first', '# outside']);
});

test('fences gives each fence its info, language, delimiter lines and body, and marks one left open', () => {
  const markdown = ['```TS ignore', 'a', '```', 'prose', '~~~', 'b', 'c'].join('\n');

  assert.deepEqual(fences(markdown), [
    { info: 'TS ignore', language: 'ts', open: 0, close: 2, body: ['a'], terminated: true },
    { info: '', language: '', open: 4, close: 7, body: ['b', 'c'], terminated: false },
  ]);
});

test('fences reads no fence from a four-space or tab indent, or from a backtick run whose info holds a backtick', () => {
  assert.deepEqual(fences(['    ```ts', 'a', '\t```ts', 'b', '``` `x`', 'c'].join('\n')), []);
});

test('a tilde fence may carry a backtick in its info string', () => {
  assert.deepEqual(fences(['~~~ `x`', 'a', '~~~'].join('\n')), [{ info: '`x`', language: '`x`', open: 0, close: 2, body: ['a'], terminated: true }]);
});

test('a ## line, a # without text and a #word are no H1', () => {
  assert.deepEqual(collectH1Lines(['## Section', '#', '# ', '#word', ' # indented'].join('\n')), []);
});

test('githubSlug lowercases and turns each space into a hyphen', () => {
  assert.equal(githubSlug('Extract Function'), 'extract-function');
});

test('githubSlug drops punctuation, so One/Many gives onemany', () => {
  assert.equal(githubSlug('Replace One/Many Distinctions with Composite'), 'replace-onemany-distinctions-with-composite');
  assert.equal(githubSlug('What (and why)?'), 'what-and-why');
});

test('githubSlug keeps hyphens and underscores and turns a whitespace run into one hyphen', () => {
  assert.equal(githubSlug('a  b\tc-d_e'), 'a-b-c-d_e');
});

test('slugFor turns each non-alphanumeric run into one hyphen and trims hyphens at both ends', () => {
  assert.equal(slugFor('Replace One/Many Distinctions with Composite'), 'replace-one-many-distinctions-with-composite');
  assert.equal(slugFor(' (Odd)  Name! '), 'odd-name');
});

test('referencesDir names the tddux-refactor references folder and catalogFolders its catalog folders', () => {
  assert.equal(referencesDir('repo'), join('repo', 'plugins', 'tddux', 'skills', 'tddux-refactor', 'references'));
  assert.deepEqual(catalogFolders, {
    refactorings: 'refactorings-catalog',
    patternRefactorings: 'pattern-refactorings-catalog',
    patterns: 'patterns-catalog',
    extraPatterns: 'extra-patterns-catalog',
    functional: 'functional-catalog',
    smells: 'smells',
  });
});

test('isDir is true for a folder and false for a file or a missing path', () => {
  const dir = folder({ 'a.md': '' });

  assert.equal(isDir(dir), true);
  assert.equal(isDir(join(dir, 'a.md')), false);
  assert.equal(isDir(join(dir, 'missing')), false);
});

test('markdownFiles walks subfolders, keeps only .md files and gives none for a file or a missing folder', () => {
  const dir = folder({ 'a.md': '', 'b.txt': '', 'sub/c.md': '', 'sub/deeper/d.md': '', 'sub/e.mdx': '' });

  assert.deepEqual(markdownFiles(dir).toSorted(), [join(dir, 'a.md'), join(dir, 'sub', 'c.md'), join(dir, 'sub', 'deeper', 'd.md')].toSorted());
  assert.deepEqual(markdownFiles(join(dir, 'a.md')), []);
  assert.deepEqual(markdownFiles(join(dir, 'missing')), []);
});

test('leafFiles skips README in any case, keeps walkthroughs by default and keeps the readdirSync order', () => {
  const dir = folder({ 'zeta.md': '', 'README.md': '', 'alpha.md': '', 'move-x-walkthrough.md': '', 'notes.txt': '' });

  assert.deepEqual(
    leafFiles(dir),
    namesInReaddirOrder(dir, ['README.md']).map((name) => join(dir, name)),
  );
  const mixedCase = folder({ 'Readme.md': '', 'a.md': '' });

  assert.deepEqual(leafFiles(mixedCase), [join(mixedCase, 'a.md')]);
});

test('leafFiles with skipWalkthrough also skips each -walkthrough.md file, in any case', () => {
  const dir = folder({ 'b.md': '', 'move-x-walkthrough.md': '', 'Move-Y-Walkthrough.md': '', 'walkthrough.md': '', 'readme.md': '' });

  assert.deepEqual(
    leafFiles(dir, { skipWalkthrough: true }),
    namesInReaddirOrder(dir, ['move-x-walkthrough.md', 'Move-Y-Walkthrough.md', 'readme.md']).map((name) => join(dir, name)),
  );
  assert.equal(leafFiles(dir, { skipWalkthrough: false }).length, 4);
});

test('readLeaves gives h1Count 0, 1 and 2, a name only for exactly one H1, and prints nothing', (t) => {
  const repo = mkdtempSync(join(root, 'repo-'));
  const dir = join(repo, 'catalog');

  mkdirSync(dir);
  writeFileSync(join(dir, 'none.md'), '## Only a section\n');
  writeFileSync(join(dir, 'one.md'), '#  Extract Function  [web-only]  \nUse when: x\n```sh\n# not a heading\n```\n');
  writeFileSync(join(dir, 'two.md'), '# First\n# Second\n');
  writeFileSync(join(dir, 'README.md'), '# Index\n');

  const log = t.mock.method(console, 'log', () => undefined);
  const leaves = readLeaves(dir, repo).toSorted((a, b) => a.base.localeCompare(b.base));

  assert.deepEqual(leaves, [
    { name: null, file: join('catalog', 'none.md'), base: 'none', text: '## Only a section\n', h1Count: 0 },
    {
      name: 'Extract Function',
      file: join('catalog', 'one.md'),
      base: 'one',
      text: '#  Extract Function  [web-only]  \nUse when: x\n```sh\n# not a heading\n```\n',
      h1Count: 1,
    },
    { name: null, file: join('catalog', 'two.md'), base: 'two', text: '# First\n# Second\n', h1Count: 2 },
  ]);
  assert.equal(log.mock.callCount(), 0);
});

test('readLeaves keeps a heading without a tag whole and passes skipWalkthrough on', () => {
  const repo = mkdtempSync(join(root, 'repo-'));

  writeFileSync(join(repo, 'a.md'), '# Form Template Method\n');
  writeFileSync(join(repo, 'a-walkthrough.md'), '# Walkthrough\n');

  assert.deepEqual(
    readLeaves(repo, repo, { skipWalkthrough: true }).map((leaf) => [leaf.name, leaf.file]),
    [['Form Template Method', 'a.md']],
  );
  assert.equal(readLeaves(repo, repo).length, 2);
});

test('readLeaves strips a bracketed tag only at the end of the heading', () => {
  const repo = mkdtempSync(join(root, 'repo-'));

  writeFileSync(join(repo, 'a.md'), '# A [x] B\n');
  writeFileSync(join(repo, 'b.md'), '# B [x]yz\n');
  writeFileSync(join(repo, 'c.md'), '#\tC [x]\n');

  assert.deepEqual(
    readLeaves(repo, repo)
      .map((leaf) => leaf.name)
      .toSorted(),
    ['A [x] B', 'B [x]yz', 'C'],
  );
});

test('each named link pattern matches its own link form and not the forms of the others', () => {
  const line = '[p](plain.md) [a](anchored.md#a-b-1) [r](./relative.md) [w](wide.md#Wide_Anchor) [n](-bad.md)';

  assert.deepEqual(slugsMatched(plainLink, line), ['plain']);
  assert.deepEqual(slugsMatched(anchoredLink, line), ['plain', 'anchored']);
  assert.deepEqual(slugsMatched(relativeOrAnchoredLink, line), ['plain', 'anchored', 'relative', 'wide']);
  assert.deepEqual(slugsMatched(relativeOrAnchoredLink, '[x](../up.md) [y](a.md#with space)'), []);
});

test('readmeRowsBySlug maps each linked slug to every README line that links it', () => {
  const dir = folder({
    'README.md': '| [A](alpha.md) | x |\r\n| [B](beta.md#beta) and [A again](alpha.md) |\n| no link |\n',
  });
  const readme = join(dir, 'README.md');

  assert.deepEqual(
    [...readmeRowsBySlug(readme, plainLink)],
    [['alpha', ['| [A](alpha.md) | x |', '| [B](beta.md#beta) and [A again](alpha.md) |']]],
  );
  assert.deepEqual(
    [...readmeRowsBySlug(readme, anchoredLink)],
    [
      ['alpha', ['| [A](alpha.md) | x |', '| [B](beta.md#beta) and [A again](alpha.md) |']],
      ['beta', ['| [B](beta.md#beta) and [A again](alpha.md) |']],
    ],
  );
  assert.equal(readmeRowsBySlug(join(dir, 'missing.md'), plainLink).size, 0);
});

test('headingAnchors gives the GitHub slug of each heading and numbers a repeated one', () => {
  const text = ['# What (and why)?', '## Setup', 'text', '## Setup', '### Setup ###', '#word', '####### Seven', '  ## Indented', '##  Spaced'].join('\r\n');

  assert.deepEqual([...headingAnchors(text)], ['what-and-why', 'setup', 'setup-1', 'setup-2', 'spaced']);
});

test('anchorsOf reads a file once, so a second call after the file is deleted still answers', () => {
  const dir = folder({ 'leaf.md': '# Leaf\n## Example\n' });
  const file = join(dir, 'leaf.md');

  assert.deepEqual([...anchorsOf(file)], ['leaf', 'example']);
  rmSync(file);
  assert.deepEqual([...anchorsOf(file)], ['leaf', 'example']);
  assert.throws(() => anchorsOf(join(dir, 'never.md')), { code: 'ENOENT' });
});
