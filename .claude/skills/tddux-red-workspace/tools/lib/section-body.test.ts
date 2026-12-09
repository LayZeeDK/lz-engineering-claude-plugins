import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sectionBody } from './section-body.ts';

const doc = ['# Title', '', '## Example', 'first', '### Detail', 'inner', '## Consequences', 'last', 'lines', ''].join('\n');

test('a body runs from its heading line to the next level-2 heading', () => {
  assert.equal(sectionBody(doc, 'Example'), '\nfirst\n### Detail\ninner\n');
});

test('a level-3 heading stays inside the body', () => {
  assert.match(sectionBody(doc, 'Example') ?? '', /### Detail\ninner/);
});

test('the last section runs to the end of the text', () => {
  assert.equal(sectionBody(doc, 'Consequences'), '\nlast\nlines\n');
});

test('an absent heading gives null', () => {
  assert.equal(sectionBody(doc, 'Detail'), null);
  assert.equal(sectionBody('', 'Example'), null);
});

test('a heading with regex metacharacters matches literally', () => {
  const text = '## When (a|b) fits?\nbody\n## Next\n';

  assert.equal(sectionBody(text, 'When (a|b) fits?'), '\nbody\n');
  assert.equal(sectionBody('## Whenafits\nbody\n', 'When (a|b) fits?'), null);
  assert.equal(sectionBody('## a+b\nx\n', 'a.b'), null);
});

test('trailing spaces after the heading are allowed, extra words are not', () => {
  assert.equal(sectionBody('## Example   \nx\n', 'Example'), '\nx\n');
  assert.equal(sectionBody('## Example (Before -> After)\nx\n', 'Example'), null);
});

test('a heading followed at once by the next section gives an empty body', () => {
  assert.equal(sectionBody('## Example\n## Next\nx\n', 'Example'), '\n');
});
