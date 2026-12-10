import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isMain } from './is-main.ts';

test('isMain passes import.meta.main through', () => {
  assert.equal(isMain(true, 'cli.ts'), true);
});

test('isMain returns false when the file is imported', () => {
  assert.equal(isMain(false, 'cli.ts'), false);
});

test('isMain refuses a Node.js that does not set import.meta.main', () => {
  assert.throws(() => isMain(undefined, 'cli.ts'), { message: 'cli.ts needs Node.js >= 22.18.0 (import.meta.main)' });
});
