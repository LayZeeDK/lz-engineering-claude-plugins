import assert from 'node:assert/strict';
import { test } from 'node:test';

import { firstDifference } from './capture.ts';

test('equal texts have no difference', () => {
  assert.equal(firstDifference('a\nb\nexit: 0\n', 'a\nb\nexit: 0\n'), null);
});

test('a changed middle line is reported with its line number and both texts', () => {
  assert.deepEqual(firstDifference('a\nb\nc\n', 'a\nB\nc\n'), { line: 2, expected: 'b', actual: 'B' });
});

test('a missing last line is reported as null on the side that lacks it', () => {
  assert.deepEqual(firstDifference('a\nb\nc', 'a\nb'), { line: 3, expected: 'c', actual: null });
  assert.deepEqual(firstDifference('a\nb', 'a\nb\nc'), { line: 3, expected: null, actual: 'c' });
});
