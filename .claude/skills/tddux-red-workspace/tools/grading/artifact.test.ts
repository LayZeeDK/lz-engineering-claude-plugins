import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { assembleArtifact, collectRunDirs, finalOutPath, gradeFile, preliminaryGradeFile, resolveSuiteRunDirs, writeArtifact } from './artifact.ts';
import { type CorpusCase, type GradeRecord, gradeOne } from './grade.ts';

const root = mkdtempSync(join(tmpdir(), 'artifact-'));

after(() => rmSync(root, { recursive: true, force: true }));

const red: CorpusCase = { id: 'c2', expectedOwner: 'tddux-red', expectedSecondHop: null };

function record(answer: string, runIdx: number): GradeRecord {
  return gradeOne(answer, { prompt_id: 'c2', arm: 'variant_a', run_idx: runIdx, routing_table_read: false }, red, []);
}

const correct = record('This is tddux-red.', 1);
const wrong = record('This is tddux-tpp.', 2);
const unresolved = record('Write a test.', 3);

function put(file: string, text = ''): string {
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, text);

  return file;
}

test('the grade file names', () => {
  assert.deepEqual([gradeFile, preliminaryGradeFile], ['routing-grade.json', 'routing-grade.preliminary.json']);
});

test('judge items remaining send the output to the preliminary sibling, none keep the requested path', () => {
  assert.equal(finalOutPath(join('x', 'y', gradeFile), 1), join('x', 'y', preliminaryGradeFile));
  assert.equal(finalOutPath(join('x', 'y', 'custom.json'), 0), join('x', 'y', 'custom.json'));
});

test('a fully resolved batch is final with a boolean pass and its summary', () => {
  assert.deepEqual(assembleArtifact([correct, wrong]), {
    expectations: [correct.expectation, wrong.expectation],
    summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 },
    preliminary: false,
    judge_required: [],
    pass: false,
    routing: [correct.routing, wrong.routing],
    judge_inputs: [],
  });
  assert.equal(assembleArtifact([correct]).pass, true);
});

test('a mixed batch is preliminary, lists the unresolved run once and has no pass yet', () => {
  const mixed = assembleArtifact([correct, unresolved]);

  assert.deepEqual(mixed.summary, { passed: 1, failed: 0, total: 1, pass_rate: 1 });
  assert.equal(mixed.preliminary, true);
  assert.deepEqual(mixed.judge_required, [unresolved.expectation.text]);
  assert.equal(mixed.pass, null);
  assert.deepEqual(mixed.judge_inputs, [unresolved.judgeInput]);
  assert.equal(new Set(mixed.expectations.map((e) => e.text)).size, 2);
});

test('a batch with nothing resolved has a zero pass rate', () => {
  assert.deepEqual(assembleArtifact([unresolved]).summary, { passed: 0, failed: 0, total: 0, pass_rate: 0 });
});

test('writeArtifact writes the final file, or the preliminary one and removes a stale final file', () => {
  const dir = mkdtempSync(join(root, 'write-'));
  const final = join(dir, gradeFile);
  const resolved = assembleArtifact([correct]);
  const pending = assembleArtifact([unresolved]);

  assert.equal(writeArtifact(final, resolved), final);
  assert.equal(readFileSync(final, 'utf8'), `${JSON.stringify(resolved, null, 2)}\n`);
  assert.equal(writeArtifact(final, pending), join(dir, preliminaryGradeFile));
  assert.equal(existsSync(final), false);
  assert.equal(readFileSync(join(dir, preliminaryGradeFile), 'utf8'), `${JSON.stringify(pending, null, 2)}\n`);

  const other = mkdtempSync(join(root, 'write-'));

  assert.equal(writeArtifact(join(other, gradeFile), pending), join(other, preliminaryGradeFile));
});

test('writeArtifact keeps a requested preliminary path it writes to', () => {
  const dir = mkdtempSync(join(root, 'write-'));
  const requested = put(join(dir, preliminaryGradeFile), 'old');

  assert.equal(writeArtifact(requested, assembleArtifact([unresolved])), requested);
  assert.ok(readFileSync(requested, 'utf8').startsWith('{'));
});

test('collectRunDirs finds run folders with a meta.json three levels under results/recommend, sorted', () => {
  const suite = mkdtempSync(join(root, 'suite-'));
  const recommend = join(suite, 'results', 'recommend');

  put(join(recommend, 'variant_b', 'c1', 'run-1', 'meta.json'));
  put(join(recommend, 'variant_a', 'c2', 'run-2', 'meta.json'));
  put(join(recommend, 'variant_a', 'c2', 'run-1', 'meta.json'));
  put(join(recommend, 'variant_a', 'c2', 'run-3', 'answer.md'));
  put(join(recommend, 'variant_a', 'c2', 'notes.md'));
  put(join(recommend, 'variant_a', 'readme.md'));
  put(join(recommend, 'index.md'));

  assert.deepEqual(collectRunDirs(suite), [
    join(recommend, 'variant_a', 'c2', 'run-1'),
    join(recommend, 'variant_a', 'c2', 'run-2'),
    join(recommend, 'variant_b', 'c1', 'run-1'),
  ]);
  assert.deepEqual(collectRunDirs(mkdtempSync(join(root, 'suite-'))), []);
});

test('collectRunDirs sorts the run folders whatever order the folders are listed in', () => {
  const suite = mkdtempSync(join(root, 'suite-'));
  const recommend = join(suite, 'results', 'recommend');
  const descending = (dir: string): string[] =>
    readdirSync(dir)
      .map((name) => join(dir, name))
      .filter((full) => statSync(full).isDirectory())
      .sort()
      .reverse();

  put(join(recommend, 'variant_a', 'c1', 'run-1', 'meta.json'));
  put(join(recommend, 'variant_a', 'c1', 'run-2', 'meta.json'));
  put(join(recommend, 'variant_b', 'c1', 'run-1', 'meta.json'));

  assert.deepEqual(collectRunDirs(suite, descending), [
    join(recommend, 'variant_a', 'c1', 'run-1'),
    join(recommend, 'variant_a', 'c1', 'run-2'),
    join(recommend, 'variant_b', 'c1', 'run-1'),
  ]);
});

test('resolveSuiteRunDirs fails closed on a path without suite.json and on a suite with no runs unless empty is allowed', () => {
  const missing = join(root, 'no-such-suite');
  const noSuiteJson = mkdtempSync(join(root, 'bare-'));

  assert.throws(() => resolveSuiteRunDirs(missing, false), {
    message: `grade-routing: --suite ${missing} has no suite.json (fail closed rather than grade nothing)`,
  });
  assert.throws(() => resolveSuiteRunDirs(noSuiteJson, true), {
    message: `grade-routing: --suite ${noSuiteJson} has no suite.json (fail closed rather than grade nothing)`,
  });

  const empty = mkdtempSync(join(root, 'empty-'));

  put(join(empty, 'suite.json'), '{}\n');

  assert.throws(() => resolveSuiteRunDirs(empty, false), {
    message: `grade-routing: no captured runs under ${join(empty, 'results', 'recommend')} (fail closed; pass --allow-empty if an empty suite is expected)`,
  });
  assert.deepEqual(resolveSuiteRunDirs(empty, true), []);

  put(join(empty, 'results', 'recommend', 'a', 'c1', 'run-1', 'meta.json'));

  assert.deepEqual(resolveSuiteRunDirs(empty, false), [join(empty, 'results', 'recommend', 'a', 'c1', 'run-1')]);
});
