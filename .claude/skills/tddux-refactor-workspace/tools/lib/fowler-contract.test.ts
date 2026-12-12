import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Leaf } from './catalog-walk.ts';
import { fowlerContractMissing } from './fowler-contract.ts';

const complete = [
  '# Extract Function',
  '',
  'Use when: a fragment needs a name.',
  '## Motivation',
  'Name the intent.',
  '## Mechanics',
  '1. Extract.',
  '## Example',
  '```js',
  'export {};',
  '```',
].join('\n');

function leaf(text: string, base = 'extract-function'): Leaf {
  return { name: 'Extract Function', file: `catalog/${base}.md`, base, text, h1Count: 1 };
}

const rows: ReadonlyMap<string, readonly string[]> = new Map([['extract-function', ['| [Extract Function](extract-function.md) | a fragment needs a name. |']]]);

test('a complete leaf misses nothing', () => {
  assert.deepEqual(fowlerContractMissing('Extract Function', leaf(complete), rows, []), []);
});

test('every missing part is listed in contract order, with the own rules after the fence', () => {
  const text = ['# Extract Function', 'Use when: other.', '## Example', 'no fence', 'TODO: draft'].join('\n');

  assert.deepEqual(fowlerContractMissing('Extract Function', leaf(text, 'extract'), rows, ['own rule']), [
    'filename extract.md != extract-function.md',
    '## Motivation',
    '## Mechanics',
    'ts/js fence in ## Example',
    'own rule',
    'scaffolding phrase /\\bTODO\\b/',
    'Use-when not mirrored in README row',
  ]);
});

test('a leaf without a README row says so, and a leaf with no Use when line is not checked against the README', () => {
  const withoutUseWhen = complete.replace('Use when: a fragment needs a name.\n', '');

  assert.deepEqual(fowlerContractMissing('Extract Function', leaf(complete), new Map(), []), ['no README index row']);
  assert.deepEqual(fowlerContractMissing('Extract Function', leaf(withoutUseWhen), new Map(), []), ['Use when: line']);
});

test('a decorated Example heading and a fence under Motivation both fail the fence rule', () => {
  const decorated = complete.replace('## Example', '## Example (Before -> After)');
  const underMotivation = complete.replace('```js\nexport {};\n```', 'prose').replace('Name the intent.', '```ts\nx\n```');

  assert.deepEqual(fowlerContractMissing('Extract Function', leaf(decorated), rows, []), ['## Example', 'ts/js fence in ## Example']);
  assert.deepEqual(fowlerContractMissing('Extract Function', leaf(underMotivation), rows, []), ['ts/js fence in ## Example']);
});
