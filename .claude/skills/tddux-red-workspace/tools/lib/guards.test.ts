import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { errorMessage, isRecord, readJson, readOrEmpty } from './guards.ts';

const dir = mkdtempSync(join(tmpdir(), 'guards-'));

after(() => rmSync(dir, { recursive: true, force: true }));

function thrownMessage(run: () => unknown): string {
  try {
    run();
  } catch (error) {
    return errorMessage(error);
  }

  return 'nothing thrown';
}

test('readOrEmpty gives a file its text, and an unreadable path the empty string', () => {
  const file = join(dir, 'text.md');

  writeFileSync(file, 'body\n');

  assert.deepEqual([readOrEmpty(file), readOrEmpty(join(dir, 'missing.md')), readOrEmpty(dir)], ['body\n', '', '']);
});

test('isRecord accepts a plain object and refuses null, an array and every primitive', () => {
  assert.deepEqual(
    [{}, { a: 1 }, null, [], [1], 'x', 7, undefined, true].map(isRecord),
    [true, true, false, false, false, false, false, false, false],
  );
});

test('errorMessage reads an Error by its message and anything else as a string', () => {
  assert.deepEqual([errorMessage(new Error('boom')), errorMessage('plain'), errorMessage(7), errorMessage(null)], ['boom', 'plain', '7', 'null']);
});

test('readJson returns the parsed value, or the failed step and the reason', () => {
  const missing = join(dir, 'missing.json');
  const ok = join(dir, 'ok.json');
  const broken = join(dir, 'broken.json');

  writeFileSync(ok, '{"a":[1]}');
  writeFileSync(broken, '{');

  assert.deepEqual(readJson(ok), { ok: true, value: { a: [1] } });
  assert.deepEqual(readJson(missing), { ok: false, step: 'read', reason: thrownMessage(() => readFileSync(missing)) });
  assert.deepEqual(readJson(broken), { ok: false, step: 'parse', reason: thrownMessage(() => JSON.parse('{')) });
});
