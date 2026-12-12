import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { z } from 'zod';

import { assertName, errorMessage, exactObject, jsonLines, matching, nameSchema, parseJson, parseValue, readJson } from './guards.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-guards-'));

after(() => rmSync(root, { recursive: true, force: true }));

test('assertName lets lowercase names through and stops anything that could leave the run set', () => {
  assert.equal(assertName('case', 'demo-01'), 'demo-01');
  assert.deepEqual(
    ['../x', 'A', '', '-x', 'a/b', 'a.b', 'C:'].map((name) => {
      try {
        assertName('case', name);

        return 'passed';
      } catch (error) {
        return error instanceof Error && error.message.startsWith('case name') ? 'refused' : 'other';
      }
    }),
    ['refused', 'refused', 'refused', 'refused', 'refused', 'refused', 'refused'],
  );
});

test('nameSchema refuses a value that is no string, and a name off the pattern at its path, also as a record key', () => {
  const schema = z.object({ arm: nameSchema('arm').optional(), models: z.record(nameSchema('model'), z.number()).optional() });
  const pattern = '/^[a-z0-9][a-z0-9-]*$/';

  assert.deepEqual(parseValue({ arm: 'head-1', models: { m: 1 } }, schema, 'f'), { arm: 'head-1', models: { m: 1 } });
  assert.throws(() => parseValue({ arm: 1 }, schema, 'f'), { message: 'f: arm must be a string' });
  assert.throws(() => parseValue({ arm: '-x' }, schema, 'f'), { message: `f: arm arm name "-x" must match ${pattern}` });
  assert.throws(() => parseValue({ models: { Opus: 1 } }, schema, 'f'), { message: `f: models.Opus model name "Opus" must match ${pattern}` });
});

test('matching keeps, in order, the parsed values that match the schema', () => {
  assert.deepEqual(matching([{ a: 1 }, 'x', { a: 'y' }, { a: 3, b: 4 }], z.object({ a: z.number() })), [{ a: 1 }, { a: 3 }]);
});

test('jsonLines keeps, in order, the parsed lines that are JSON and match the schema', () => {
  assert.deepEqual(jsonLines('{"a":1}\r\nnot json\n\n{"a":"x"}\n[2]\n{"a":3,"b":4}\n', z.object({ a: z.number() })), [{ a: 1 }, { a: 3 }]);
});

test('errorMessage gives an Error its message and anything else thrown its String form', () => {
  assert.deepEqual(
    [new Error('boom'), new TypeError('typed'), 'plain', 42, undefined].map((thrown) => errorMessage(thrown)),
    ['boom', 'typed', 'plain', '42', 'undefined'],
  );
});

test('readJson names the file it cannot parse', () => {
  const good = join(root, 'good.json');
  const bad = join(root, 'bad.json');
  writeFileSync(good, '{"a":1}');
  writeFileSync(bad, '{"a":');
  assert.deepEqual(readJson(good, z.json()), { a: 1 });
  assert.throws(() => readJson(bad, z.json()), (error: unknown) => error instanceof Error && error.message.includes(bad));
});

test('parseValue gives back what the schema parses and names each failing path in order', () => {
  const schema = z.object({ a: z.number({ error: 'must be a number' }), b: z.array(z.string({ error: 'must be a name' })) });

  assert.deepEqual(parseValue({ a: 1, b: ['x'], c: true }, schema, 'thing'), { a: 1, b: ['x'] });
  assert.throws(() => parseValue({ a: 'x', b: ['y', 2] }, schema, 'thing'), { message: 'thing: a must be a number; b.1 must be a name' });
  assert.throws(() => parseValue(1, z.string({ error: 'must be text' }), 'thing'), { message: 'thing: must be text' });
});

test('parseJson names text that is not JSON with the runtime message, then parses through the schema', () => {
  assert.deepEqual(parseJson('{"a":[1]}', z.json(), 'thing'), { a: [1] });
  assert.throws(() => parseJson('{"a":', z.json(), 'thing'), { message: /^thing is not valid JSON: \S/ });
  assert.throws(() => parseJson('1', z.string({ error: 'must be text' }), 'thing'), { message: 'thing: must be text' });
});

test('readJson with a schema names the file when it is not JSON and when it does not match', () => {
  const good = join(root, 'schema-good.json');
  const bad = join(root, 'schema-bad.json');
  const wrong = join(root, 'schema-wrong.json');
  writeFileSync(good, '{"a":1}');
  writeFileSync(bad, '{"a":');
  writeFileSync(wrong, '{"a":"x"}');
  const schema = z.object({ a: z.number({ error: 'must be a number' }) });

  assert.deepEqual(readJson(good, schema), { a: 1 });
  assert.throws(() => readJson(bad, schema), (error: unknown) => error instanceof Error && error.message.startsWith(`${bad} is not valid JSON: `));
  assert.throws(() => readJson(wrong, schema), { message: `${wrong}: a must be a number` });
});

test('exactObject refuses a value that is not an object and names unknown keys, nested ones by path', () => {
  const schema = exactObject({ a: z.array(exactObject({ b: z.number() })).optional() });

  assert.deepEqual(parseValue({ a: [{ b: 1 }] }, schema, 'thing'), { a: [{ b: 1 }] });
  assert.deepEqual(
    [[], null, 'x', { a: [[]] }, { x: 1, y: 2 }, { a: [{ b: 1, c: 2 }] }].map((value) => {
      try {
        parseValue(value, schema, 'thing');

        return 'passed';
      } catch (error) {
        return errorMessage(error);
      }
    }),
    [
      'thing: must be a JSON object',
      'thing: must be a JSON object',
      'thing: must be a JSON object',
      'thing: a.0 must be a JSON object',
      'thing: unknown keys x, y',
      'thing: a.0 unknown keys c',
    ],
  );
});
