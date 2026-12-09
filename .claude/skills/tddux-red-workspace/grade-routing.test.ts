import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { argVal, usage } from './grade-routing.ts';

const entry = join(import.meta.dirname, 'grade-routing.ts');
const root = mkdtempSync(join(tmpdir(), 'grade-routing-'));

after(() => rmSync(root, { recursive: true, force: true }));

function run(args: readonly string[]) {
  const result = spawnSync(process.execPath, [entry, ...args], { encoding: 'utf8', env: { ...process.env } });

  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

function runDir(parent: string, answer: string): string {
  mkdirSync(parent, { recursive: true });
  writeFileSync(
    join(parent, 'meta.json'),
    JSON.stringify({ prompt_id: 'c1', arm: 'variant_a', run_idx: 1, exit_code: 0, routing_table_read: false }),
  );
  writeFileSync(join(parent, 'answer.md'), answer);

  return parent;
}

test('argVal reads the value after a flag, and nothing for a missing flag, a missing value or another flag', () => {
  assert.equal(argVal(['--run', 'a', '--out', 'b'], '--out'), 'b');
  assert.equal(argVal(['--run', 'a'], '--run'), 'a');
  assert.equal(argVal(['x', '--run'], '--out'), null);
  assert.equal(argVal(['--run'], '--run'), null);
  assert.equal(argVal(['--run', ''], '--run'), null);
  assert.equal(argVal(['--run', '--out', 'b'], '--run'), null);
});

test('importing the entry prints nothing', () => {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(new URL('./grade-routing.ts', import.meta.url).href)});`], {
    encoding: 'utf8',
    env: { ...process.env },
  });

  assert.deepEqual([result.status, result.stdout, result.stderr], [0, '', '']);
});

test('no argument, an unknown flag or the removed self-check flag gives the usage line and exit 2', () => {
  const expected = { status: 2, stdout: '', stderr: `${usage}\n` };

  assert.equal(usage, 'usage: node grade-routing.ts --run <runDir> [--out <path>] | --suite <suiteDir>');
  assert.deepEqual(run([]), expected);
  assert.deepEqual(run(['--bogus']), expected);
  assert.deepEqual(run(['--selfcheck']), expected);
});

test('--run grades one captured run and writes the grade to --out', () => {
  const dir = runDir(join(root, 'run'), 'This belongs to tddux-refactor.');
  const out = join(root, 'out', 'grade.json');

  mkdirSync(join(root, 'out'));

  const result = run(['--run', dir, '--out', out]);
  const grade: unknown = JSON.parse(readFileSync(out, 'utf8'));

  assert.deepEqual(result, {
    status: 0,
    stdout: `graded variant_a/c1/run-1: tddux-refactor vs expected tddux-refactor [pass=true] -> ${out}\n`,
    stderr: '',
  });
  assert.ok(typeof grade === 'object' && grade !== null && 'pass' in grade && grade.pass === true);
});

test('--run without --out writes beside the run, at the preliminary path while a judge is needed', () => {
  const dir = runDir(join(root, 'pending'), 'Write one small test.');

  assert.deepEqual(run(['--run', dir]), {
    status: 0,
    stdout: `graded variant_a/c1/run-1: NONE vs expected tddux-refactor [PRELIMINARY -- needs a blind judge] -> ${join(dir, 'routing-grade.preliminary.json')}\n`,
    stderr: '',
  });
  assert.equal(existsSync(join(dir, 'routing-grade.json')), false);
});

test('--suite on an empty suite fails without --allow-empty and passes with it', () => {
  const suite = join(root, 'empty-suite');
  const recommend = join(suite, 'results', 'recommend');

  mkdirSync(suite);
  writeFileSync(join(suite, 'suite.json'), '{}\n');

  assert.deepEqual(run(['--suite', suite]), {
    status: 2,
    stdout: '',
    stderr: `grade-routing: no captured runs under ${recommend} (fail closed; pass --allow-empty if an empty suite is expected)\n`,
  });
  assert.deepEqual(run(['--suite', suite, '--allow-empty']), {
    status: 0,
    stdout: `no captured runs under ${recommend} -- nothing to grade (--allow-empty).\n`,
    stderr: '',
  });
});

test('--suite grades every captured run and counts the ones that need a judge', () => {
  const suite = join(root, 'suite');
  const recommend = join(suite, 'results', 'recommend', 'variant_a', 'c1');

  mkdirSync(suite);
  writeFileSync(join(suite, 'suite.json'), '{}\n');
  runDir(join(recommend, 'run-1'), 'This belongs to tddux-refactor.');
  runDir(join(recommend, 'run-2'), 'Write one small test.');

  assert.deepEqual(run(['--suite', suite]), {
    status: 0,
    stdout:
      '  variant_a/c1/run-1: tddux-refactor vs tddux-refactor -> routing-grade.json\n' +
      '  variant_a/c1/run-1: NONE vs tddux-refactor -> routing-grade.preliminary.json\n' +
      '\ngraded 2 run(s); 1 need a blind judge and were written to routing-grade.preliminary.json rather than ' +
      'routing-grade.json. A rollup over routing-grade.json therefore fails closed on those runs instead of tabulating them.\n',
    stderr: '',
  });
});
