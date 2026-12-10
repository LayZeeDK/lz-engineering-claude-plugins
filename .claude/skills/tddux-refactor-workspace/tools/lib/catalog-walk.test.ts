import assert from 'node:assert/strict';
import { test } from 'node:test';

import { collectH1Lines, githubSlug } from './catalog-walk.ts';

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
