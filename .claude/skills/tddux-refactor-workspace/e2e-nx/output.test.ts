import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { comb, passAtK, passHatK, report } from './output.ts';

const temps: string[] = [];

after(() => {
  temps.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'tddux-output-'));

  temps.push(dir);

  return dir;
}

function writeMeta(results: string, rel: string, meta: unknown): void {
  mkdirSync(join(results, rel), { recursive: true });
  writeFileSync(join(results, rel, 'meta.json'), JSON.stringify(meta));
}

test('comb counts combinations and is 0 outside 0..n', () => {
  assert.deepEqual([comb(5, 2), comb(5, 3), comb(4, 0), comb(4, 4), comb(6, 3)], [10, 10, 1, 1, 20]);
  assert.deepEqual([comb(2, 3), comb(4, -1)], [0, 0]);
});

test('passAtK and passHatK on small known values, null when k exceeds n', () => {
  assert.equal(passAtK(3, 1, 1), 1 - 2 / 3);
  assert.equal(passAtK(3, 2, 3), 1);
  assert.equal(passAtK(4, 1, 2), 0.5);
  assert.equal(passAtK(3, 0, 1), 0);
  assert.equal(passHatK(3, 2, 3), 0);
  assert.equal(passHatK(3, 3, 3), 1);
  assert.equal(passHatK(4, 2, 2), 1 / 6);
  assert.deepEqual([passAtK(2, 1, 3), passHatK(2, 1, 3)], [null, null]);
});

test('comb keeps the shorter product, so a large C(n, r) stays exact', () => {
  assert.deepEqual([comb(23, 21), comb(24, 20), comb(24, 23)], [253, 10626, 24]);
});

// Each run sits in a folder named so that the folders list in the reverse of the report's order: the report must
// sort by mode, then arm, then prompt, then run index, a missing index counting as 0, and the reliability and pooled
// tables must sort their own keys.
test('the report sorts runs, prompt groups and pooled arms by their own keys, whatever order the folders list in', (t) => {
  const results = join(tempDir(), 'results');
  const run = (mode: string, arm: string, promptId: string, runIdx: number | null, extra: object = {}): object => ({
    mode,
    arm,
    prompt_id: promptId,
    ...(runIdx === null ? {} : { run_idx: runIdx }),
    target: 'T',
    exit_code: 0,
    elapsed_ms: 1499,
    answer_chars: 1,
    ...extra,
  });
  const ordered = [
    run('apply', 'b_arm', 'p1', 1),
    run('recommend', 'a_arm', 'p1', 1),
    run('recommend', 'a_arm', 'p2', 1),
    run('recommend', 'b_arm', 'p1', 1),
    run('recommend', 'c_arm', 'p1', 2),
    run('recommend', 'c_arm', 'p2', 1),
    run('recommend', 'c_arm', 'p3', 1),
    run('recommend', 'c_arm', 'p3', 2),
    run('recommend', 'd_arm', 'p1', -2),
    run('recommend', 'd_arm', 'p1', null),
    run('recommend', 'd_arm', 'p1', 0.5),
    run('recommend', 'e_arm2', 'p1', 1),
    run('recommend', 'e_arm', 'p1', 1),
    run('recommend', 'f_arm', 'p1', 1, { used_refactor: true }),
    run('recommend', 'f_arm', 'p1', 2),
    run('recommend', 'f_arm', 'p1', 3),
    run('recommend', 'g_arm', 'p1', 1),
    run('recommend', 'g_arm', 'P2', 1),
  ];

  ordered.forEach((meta, index) => {
    writeMeta(results, `run-${String(99 - index)}`, meta);
  });

  const log = t.mock.method(console, 'log', () => {});

  report(results);

  const tail = '   exit 0     1s  1 chars  NO tddux skill invoked';

  assert.deepEqual(log.mock.calls.map((call) => String(call.arguments[0])), [
    '\n=== captured runs ===',
    `apply     b_arm      p1 run-1 T${tail}`,
    `recommend a_arm      p1 run-1 T${tail}`,
    `recommend a_arm      p2 run-1 T${tail}`,
    `recommend b_arm      p1 run-1 T${tail}`,
    `recommend c_arm      p1 run-2 T${tail}`,
    `recommend c_arm      p2 run-1 T${tail}`,
    `recommend c_arm      p3 run-1 T${tail}`,
    `recommend c_arm      p3 run-2 T${tail}`,
    `recommend d_arm      p1 run--2 T${tail}`,
    `recommend d_arm      p1 run-1 T${tail}`,
    `recommend d_arm      p1 run-0.5 T${tail}`,
    `recommend e_arm2     p1 run-1 T${tail}`,
    `recommend e_arm      p1 run-1 T${tail}`,
    'recommend f_arm      p1 run-1 T   exit 0     1s  1 chars  used: tddux-refactor',
    `recommend f_arm      p1 run-2 T${tail}`,
    `recommend f_arm      p1 run-3 T${tail}`,
    `recommend g_arm      p1 run-1 T${tail}`,
    `recommend g_arm      P2 run-1 T${tail}`,
    '\n=== skill-fire reliability (fired = any tddux skill invoked) ===',
    'mode/arm/prompt          n  fired  pass@1  pass@3  pass^3   skills',
    'apply/b_arm/p1           1   0/1   0.00     -       -     -',
    'recommend/a_arm/p1       1   0/1   0.00     -       -     -',
    'recommend/a_arm/p2       1   0/1   0.00     -       -     -',
    'recommend/b_arm/p1       1   0/1   0.00     -       -     -',
    'recommend/c_arm/p1       1   0/1   0.00     -       -     -',
    'recommend/c_arm/p2       1   0/1   0.00     -       -     -',
    'recommend/c_arm/p3       2   0/2   0.00     -       -     -',
    'recommend/d_arm/p1       3   0/3   0.00   0.00   0.00   -',
    'recommend/e_arm2/p1      1   0/1   0.00     -       -     -',
    'recommend/e_arm/p1       1   0/1   0.00     -       -     -',
    'recommend/f_arm/p1       3   1/3   0.33   1.00   0.00   tddux-refactor',
    'recommend/g_arm/P2       1   0/1   0.00     -       -     -',
    'recommend/g_arm/p1       1   0/1   0.00     -       -     -',
    '\n=== overall (pooled across prompts) ===',
    'apply/b_arm              1   0/1   pass@1 0.00',
    'recommend/a_arm          2   0/2   pass@1 0.00',
    'recommend/b_arm          1   0/1   pass@1 0.00',
    'recommend/c_arm          4   0/4   pass@1 0.00',
    'recommend/d_arm          3   0/3   pass@1 0.00',
    'recommend/e_arm          1   0/1   pass@1 0.00',
    'recommend/e_arm2         1   0/1   pass@1 0.00',
    'recommend/f_arm          3   1/3   pass@1 0.33',
    'recommend/g_arm          2   0/2   pass@1 0.00',
    '\n18 runs captured. (Pass@k on skill-firing; grade answer quality by reading answer.md vs targets.json.)',
  ]);
});

test('a missing results folder prints one line', (t) => {
  const log = t.mock.method(console, 'log', () => {});

  report(join(tempDir(), 'results'));
  assert.deepEqual(
    log.mock.calls.map((call) => call.arguments),
    [['no results/ dir yet -- nothing to report']],
  );
});

test('the report lists every captured run, the per-prompt reliability and the pooled rate', (t) => {
  const results = join(tempDir(), 'results');
  const base = { mode: 'recommend', prompt_id: 'p1', run_idx: 1, target: 'T1', exit_code: 0 };
  const apply = { mode: 'apply', arm: 'invoke_skill', prompt_id: 'p2', target: 'T2', exit_code: 0, elapsed_ms: 2000, answer_chars: 10 };

  writeMeta(results, 'recommend/with_skill/p1/run-1', { ...base, arm: 'with_skill', elapsed_ms: 61500, answer_chars: 120, used_refactor: true });
  writeMeta(results, 'recommend/no_skill/p1/run-1', { ...base, arm: 'no_skill', elapsed_ms: 1000, answer_chars: 80 });
  writeMeta(results, 'apply/invoke_skill/p2/run-2', { ...apply, run_idx: 2, used_tpp: true });
  writeMeta(results, 'apply/invoke_skill/p2/run-1', { ...apply, run_idx: 1, used_tpp: true });
  writeMeta(results, 'apply/invoke_skill/p2/run-3', { ...apply, run_idx: 3, target: undefined });
  writeFileSync(join(results, 'apply', 'invoke_skill', 'p2', 'run-1', 'answer.md'), 'not a meta');

  const log = t.mock.method(console, 'log', () => {});

  report(results);
  assert.deepEqual(
    log.mock.calls.map((call) => call.arguments),
    [
      ['\n=== captured runs ==='],
      ['apply     invoke_skill p2 run-1 T2  exit 0     2s  10 chars  used: tddux-tpp'],
      ['apply     invoke_skill p2 run-2 T2  exit 0     2s  10 chars  used: tddux-tpp'],
      ['apply     invoke_skill p2 run-3     exit 0     2s  10 chars  NO tddux skill invoked'],
      ['recommend no_skill   p1 run-1 T1  exit 0     1s  80 chars  baseline'],
      ['recommend with_skill p1 run-1 T1  exit 0    62s  120 chars  used: tddux-refactor'],
      ['\n=== skill-fire reliability (fired = any tddux skill invoked) ==='],
      ['mode/arm/prompt          n  fired  pass@1  pass@3  pass^3   skills'],
      ['apply/invoke_skill/p2    3   2/3   0.67   1.00   0.00   tddux-tpp'],
      ['recommend/no_skill/p1    1   0/1   0.00     -       -     -'],
      ['recommend/with_skill/p1  1   1/1   1.00     -       -     tddux-refactor'],
      ['\n=== overall (pooled across prompts) ==='],
      ['apply/invoke_skill       3   2/3   pass@1 0.67'],
      ['recommend/no_skill       1   0/1   pass@1 0.00'],
      ['recommend/with_skill     1   1/1   pass@1 1.00'],
      ['\n5 runs captured. (Pass@k on skill-firing; grade answer quality by reading answer.md vs targets.json.)'],
    ],
  );
});

test('a run without run_idx or elapsed time prints run-1 and 0s, and pooling adds prompts of one arm', (t) => {
  const results = join(tempDir(), 'results');
  const meta = { mode: 'recommend', arm: 'no_skill', exit_code: 1, answer_chars: 0 };

  writeMeta(results, 'a', { ...meta, prompt_id: 'p1' });
  writeMeta(results, 'b', { ...meta, prompt_id: 'p2', used_refactor: true, used_tpp: true });

  const log = t.mock.method(console, 'log', () => {});

  report(results);

  const lines = log.mock.calls.map((call) => String(call.arguments[0]));

  assert.equal(lines[1], 'recommend no_skill   p1 run-1     exit 1     0s  0 chars  baseline');
  assert.equal(lines[6], 'recommend/no_skill/p2    1   1/1   1.00     -       -     tddux-refactor+tddux-tpp');
  assert.equal(lines[8], 'recommend/no_skill       2   1/2   pass@1 0.50');
});
