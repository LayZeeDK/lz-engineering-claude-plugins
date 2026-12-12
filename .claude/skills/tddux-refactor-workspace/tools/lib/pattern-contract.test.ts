import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Leaf } from './catalog-walk.ts';
import { patternContractMissing } from './pattern-contract.ts';

const complete = [
  '# Null Object',
  '## Intent',
  'Stand in for nothing.',
  '## Applicability',
  '',
  'Use when callers test for null.',
  '## Consequences',
  'Fewer null checks.',
  '## Example',
  '```ts',
  'export {};',
  '```',
  '## Related patterns',
  'Strategy.',
].join('\n');

function leaf(text: string, base = 'null-object'): Leaf {
  return { name: 'Null Object', file: `catalog/${base}.md`, base, text, h1Count: 1 };
}

const rows: ReadonlyMap<string, readonly string[]> = new Map([['null-object', ['| [Null Object](null-object.md) | Use when callers test for null. |']]]);

test('a complete leaf misses nothing, and its own rules get the Consequences body', () => {
  const seen: (string | null)[] = [];

  assert.deepEqual(
    patternContractMissing('Null Object', leaf(complete), rows, (consequences) => {
      seen.push(consequences);

      return [];
    }),
    [],
  );
  assert.deepEqual(seen.map((body) => body?.trim()), ['Fewer null checks.']);
});

test('every missing part is listed in contract order, with the own rules after Consequences', () => {
  const text = ['# Null Object', '## Applicability', 'Use when other.', '## Consequences', '', '## Example', 'no fence', 'TODO: draft'].join('\n');

  assert.deepEqual(
    patternContractMissing('Null Object', leaf(text, 'null'), rows, () => ['own rule']),
    [
      'filename null.md != null-object.md',
      '## Intent',
      '## Related patterns',
      'ts fence in ## Example',
      '## Consequences empty (needs >=1 content line)',
      'own rule',
      'scaffolding phrase /\\bTODO\\b/',
      'Applicability first line not mirrored in README row',
    ],
  );
});

test('a leaf without a README row says so, and a leaf with no Applicability line is not checked against the README', () => {
  const withoutApplicability = complete.replace('## Applicability\n\nUse when callers test for null.\n', '');

  assert.deepEqual(patternContractMissing('Null Object', leaf(complete), new Map(), () => []), ['no README index row']);
  assert.deepEqual(patternContractMissing('Null Object', leaf(withoutApplicability), new Map(), () => []), ['## Applicability']);
});

test('a decorated Example heading and a fence outside Example both fail the fence rule', () => {
  const decorated = complete.replace('## Example', '## Example (TypeScript)');
  const outside = complete.replace('## Example\n```ts\nexport {};\n```', '## Example\nprose').concat('\n```ts\nx\n```');

  assert.deepEqual(patternContractMissing('Null Object', leaf(decorated), rows, () => []), ['## Example', 'ts fence in ## Example']);
  assert.deepEqual(patternContractMissing('Null Object', leaf(outside), rows, () => []), ['ts fence in ## Example']);
});
