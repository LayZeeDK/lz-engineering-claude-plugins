import assert from 'node:assert/strict';
import { test } from 'node:test';

import { firstDifference, normalize, startAttempt } from './capture.ts';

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

const root = 'C:\\work\\repo';

test('normalize replaces the native spelling of a path', () => {
  assert.equal(normalize('suite (C:\\work\\repo\\e2e)', [{ path: root, token: '<repo>' }]), 'suite (<repo>\\e2e)');
});

test('normalize replaces the forward-slash spelling of a path', () => {
  assert.equal(normalize('claude : C:/work/repo/stub', [{ path: root, token: '<repo>' }]), 'claude : <repo>/stub');
});

test('normalize replaces the JSON-escaped spelling of a path', () => {
  assert.equal(
    normalize('["--plugin-dir","C:\\\\work\\\\repo\\\\plugins"]', [{ path: root, token: '<repo>' }]),
    '["--plugin-dir","<repo>\\\\plugins"]',
  );
});

test('normalize replaces every occurrence of a path, in the order the replacements are given', () => {
  assert.equal(
    normalize('C:\\work\\repo\\tmp and C:\\work\\repo', [
      { path: 'C:\\work\\repo\\tmp', token: '<scratch>' },
      { path: root, token: '<repo>' },
    ]),
    '<scratch> and <repo>',
  );
  assert.equal(normalize('C:/work/repo C:/work/repo', [{ path: root, token: '<repo>' }]), '<repo> <repo>');
});

test('startAttempt is false for a dry run and true for a spawn error or an ENOENT message', () => {
  assert.deepEqual(
    [
      startAttempt('DRY RUN -- nothing will be spent.\nclaude   : <scratch>/claude-capture-stub\n'),
      startAttempt('  [recommend/with_skill] p1: spawn error -- boom\n'),
      startAttempt('Error: spawnSync <scratch>/claude-capture-stub ENOENT\n'),
    ],
    [false, true, true],
  );
});
