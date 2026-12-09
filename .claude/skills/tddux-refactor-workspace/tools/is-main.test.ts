import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isMain } from './is-main.ts';

test('isMain passes import.meta.main through and refuses a Node.js that does not set it', () => {
  assert.deepEqual([isMain(true, 'cli.ts'), isMain(false, 'cli.ts')], [true, false]);
  assert.throws(() => isMain(undefined, 'cli.ts'), { message: 'cli.ts needs Node.js >= 22.18.0 (import.meta.main)' });
});
