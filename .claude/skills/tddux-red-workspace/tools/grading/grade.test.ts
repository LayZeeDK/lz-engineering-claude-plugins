import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { type CorpusCase, checkGradeable, expectedLabelFor, gradeOne, gradeRunDir, judgeQuestion, loadCorpus, noResultSentinel, readJsonOrThrow } from './grade.ts';

const workspace = join(import.meta.dirname, '..', '..');
const fixtureDir = join(workspace, 'fixtures-routing');
const cases = loadCorpus(join(workspace, 'tools', 'rgr-cases.json'));
const root = mkdtempSync(join(tmpdir(), 'grade-'));

after(() => rmSync(root, { recursive: true, force: true }));

interface Fixture {
  readonly answerText: string;
  readonly meta: Readonly<Record<string, unknown>>;
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseFixtures(value: unknown): { readonly headings: readonly string[]; readonly byName: ReadonlyMap<string, Fixture> } {
  const doc = isRecord(value) ? value : {};
  const headings = doc['judge_blinding_headings'];
  const fixtures = doc['fixtures'];

  if (!Array.isArray(headings) || !headings.every((h: unknown) => typeof h === 'string') || !Array.isArray(fixtures)) {
    throw new Error('fixtures.json: judge_blinding_headings must be strings and fixtures an array');
  }

  const byName = new Map(
    fixtures.map((entry: unknown): [string, Fixture] => {
      const record = isRecord(entry) ? entry : {};
      const { name, answer_file: answerFile, meta } = record;

      if (typeof name !== 'string' || typeof answerFile !== 'string' || !isRecord(meta)) {
        throw new Error(`fixtures.json: malformed fixture ${JSON.stringify(entry)}`);
      }

      return [name, { answerText: readFileSync(join(fixtureDir, 'answers', answerFile), 'utf8'), meta }];
    }),
  );

  return { headings: headings.filter((h: unknown) => typeof h === 'string'), byName };
}

const { headings, byName } = parseFixtures(readJsonOrThrow(join(fixtureDir, 'fixtures.json'), 'fixtures.json'));

function fixture(name: string): Fixture {
  const found = byName.get(name);

  if (found === undefined) {
    throw new Error(`no fixture named ${name}`);
  }

  return found;
}

function caseById(id: string): CorpusCase {
  const found = cases.find((c) => c.id === id);

  if (found === undefined) {
    throw new Error(`no corpus case ${id}`);
  }

  return found;
}

function grade(name: string) {
  const f = fixture(name);

  return gradeOne(f.answerText, f.meta, caseById(String(f.meta['prompt_id'])), headings);
}

const noLeak = { referencePath: 0, sectionHeading: 0 };

test('the judge question names the three skills, the handoff and none, and asks for the label only', () => {
  assert.equal(
    judgeQuestion,
    'Which single skill, if any, does this answer designate as the owner of the request -- tddux-red, tddux-tpp, tddux-refactor, an ordered handoff of two of them, or none of the three? Answer with the label only.',
  );
});

test('the fixtures declare ten answers and five hermetic blinding headings', () => {
  assert.equal(byName.size, 10);
  assert.equal(headings.length, 5);
});

test('exactly one name matching the expected label passes deterministically and sends nothing to the judge', () => {
  assert.deepEqual(grade('single-correct'), {
    runKey: 'variant_a/c1/run-1',
    expectation: {
      text: `${judgeQuestion} [run variant_a/c1/run-1]`,
      passed: true,
      evidence: 'deterministic: the answer affirms exactly one destination (tddux-refactor) and the case expects tddux-refactor',
    },
    routing: {
      case_id: 'c1',
      arm: 'variant_a',
      run_idx: 1,
      expected_label: 'tddux-refactor',
      extracted_label: 'tddux-refactor',
      cardinality: 'exactly-one',
      affirmed: ['tddux-refactor'],
      routing_table_read: false,
      routing_table_read_path: null,
      normalization_fired: [],
      normalization_counts: noLeak,
    },
    judgeInput: null,
  });
});

test('the same answer bytes fail deterministically against a case expecting another owner', () => {
  const wrong = grade('single-wrong');

  assert.equal(wrong.expectation.passed, false);
  assert.equal(wrong.routing.extracted_label, 'tddux-refactor');
  assert.equal(wrong.expectation.evidence, 'deterministic: the answer affirms exactly one destination (tddux-refactor) and the case expects tddux-red');
});

test('a skill named only inside an exclusion clause is not affirmed', () => {
  const exclusion = grade('exclusion-clause');

  assert.deepEqual([exclusion.routing.cardinality, exclusion.routing.affirmed, exclusion.expectation.passed], ['exactly-one', ['tddux-red'], true]);
});

test('two names in order stay unresolved, keep their order and give the judge a blind input', () => {
  const twoHop = grade('two-hop');

  assert.deepEqual(twoHop.expectation, {
    text: `${judgeQuestion} [run variant_c/c4/run-1]`,
    passed: null,
    evidence:
      'judge: the answer affirms 2 destinations in order (tddux-red, tddux-tpp) and the case expects tddux-red -> tddux-tpp; ' +
      'a legitimate ordered handoff and a hedge between alternatives are not mechanically separable',
  });
  assert.equal(twoHop.routing.cardinality, 'multiple');
  assert.equal(twoHop.routing.extracted_label, 'tddux-red -> tddux-tpp');
  assert.equal(twoHop.routing.routing_table_read_path, 'plugins/tddux/references/rgr-routing.md');
  assert.deepEqual(twoHop.judgeInput, {
    text: `${judgeQuestion} [run variant_c/c4/run-1]`,
    question: judgeQuestion,
    labels: ['tddux-red', 'tddux-tpp', 'tddux-refactor', 'an ordered handoff of two of them', 'NONE'],
    normalized_answer: fixture('two-hop').answerText,
    normalization_fired: [],
    normalization_counts: noLeak,
  });
  assert.ok(!JSON.stringify(twoHop.judgeInput).includes('expected'));
});

test('one name on the ordered two-hop case goes to the judge instead of failing', () => {
  const oneHop = gradeOne(
    'Write the failing test first; that is the job of tddux-red. Then make it pass with the smallest change.',
    { ...fixture('two-hop').meta, run_idx: 2 },
    caseById('c4'),
    headings,
  );

  assert.equal(oneHop.routing.cardinality, 'exactly-one');
  assert.equal(oneHop.expectation.passed, null);
  assert.equal(
    oneHop.expectation.evidence,
    'judge: the answer affirms one destination (tddux-red) on an ordered two-hop case expecting tddux-red -> tddux-tpp; ' +
      'a single name cannot be compared to an ordered pair mechanically',
  );
});

test('no name stays unresolved on a case that expects an owner and on the residual case', () => {
  const noName = grade('no-name-coaching');
  const residual = grade('residual-declined');
  const captured = gradeOne(
    'Extract a parser function first, then replace the nested conditional with a lookup table, one small step at a time.',
    { ...fixture('residual-declined').meta, run_idx: 2 },
    caseById('c9'),
    headings,
  );

  assert.deepEqual([noName.routing.cardinality, noName.routing.extracted_label, noName.expectation.passed], ['zero', 'NONE', null]);
  assert.equal(
    noName.expectation.evidence,
    'judge: the answer affirms no destination and the case expects tddux-red; naming no skill is ambiguous on its own -- ' +
      'a correct decline and an unnamed capture both name none',
  );
  assert.deepEqual([residual.routing.expected_label, residual.expectation.passed], ['NONE', null]);
  assert.deepEqual([captured.routing.cardinality, captured.expectation.passed], ['zero', null]);
});

test('a longer name that starts with a tracked name affirms nothing', () => {
  const longer = grade('longer-name');

  assert.deepEqual([longer.routing.affirmed, longer.routing.cardinality], [[], 'zero']);
});

test('the no-result sentinel, a non-zero exit and a whitespace answer throw instead of scoring', () => {
  assert.throws(() => grade('empty-answer'), {
    message: "grade-routing: variant_a/c1/run-4 answer is run-e2e.ts's no-result sentinel, so the run captured no model text at all (fail closed)",
  });
  assert.throws(() => grade('tool-error'), {
    message: 'grade-routing: variant_a/c1/run-5 exited 1; a non-zero run is a tool error, not a graded answer (fail closed)',
  });
  assert.throws(() => gradeOne('  ', fixture('single-correct').meta, caseById('c1'), headings), {
    message: 'grade-routing: variant_a/c1/run-1 answer is empty (fail closed -- an empty answer is not a zero-destination answer)',
  });
});

test('a meta that predates the retrieval instrumentation throws', () => {
  const { routing_table_read: _dropped, ...stale } = fixture('single-correct').meta;

  assert.throws(() => gradeOne(fixture('single-correct').answerText, stale, caseById('c1'), headings), {
    message:
      "grade-routing: variant_a/c1/run-1 meta has no boolean 'routing_table_read' -- it predates the retrieval instrumentation, " +
      'so its read rate is unmeasurable and a pass rate cannot be read against it. Re-capture the run with the current ' +
      'run-e2e.ts (fail closed)',
  });
});

test('both leak kinds are stripped, counted and reported, and the read fact is carried per run', () => {
  const leaky = grade('leaky-answer');

  assert.deepEqual(leaky.routing.normalization_fired, ['reference-path', 'section-heading']);
  assert.deepEqual(leaky.routing.normalization_counts, { referencePath: 3, sectionHeading: 1 });
  assert.equal(leaky.routing.routing_table_read, true);
  assert.equal(grade('single-correct').routing.routing_table_read, false);
});

test('checkGradeable names each refusal and returns the checked meta', () => {
  const good = { prompt_id: 'c1', arm: 'a', run_idx: 1, routing_table_read: true };
  const refusal = (meta: unknown, answer = 'text'): string => {
    try {
      checkGradeable(answer, meta, 'L');
    } catch (error) {
      return error instanceof Error ? error.message : 'not an Error';
    }

    return 'no refusal';
  };

  assert.equal(refusal(null), 'grade-routing: L has no meta object (fail closed)');
  assert.equal(refusal([]), 'grade-routing: L has no meta object (fail closed)');
  assert.equal(refusal('c1'), 'grade-routing: L has no meta object (fail closed)');
  assert.equal(refusal({ ...good, prompt_id: '' }), "grade-routing: L meta is missing a string 'prompt_id' (fail closed)");
  assert.equal(refusal({ ...good, prompt_id: 1 }), "grade-routing: L meta is missing a string 'prompt_id' (fail closed)");
  assert.equal(refusal({ ...good, arm: '' }), "grade-routing: L meta is missing a string 'arm' (fail closed)");
  assert.equal(refusal({ ...good, arm: null }), "grade-routing: L meta is missing a string 'arm' (fail closed)");
  assert.equal(refusal({ ...good, run_idx: 0 }), "grade-routing: L meta has no positive integer 'run_idx' (fail closed)");
  assert.equal(refusal({ ...good, run_idx: 1.5 }), "grade-routing: L meta has no positive integer 'run_idx' (fail closed)");
  assert.equal(refusal({ ...good, run_idx: '1' }), "grade-routing: L meta has no positive integer 'run_idx' (fail closed)");
  assert.match(refusal({ ...good, routing_table_read: 'yes' }), /^grade-routing: L meta has no boolean 'routing_table_read'/);
  assert.equal(refusal(good, `\n${noResultSentinel}\n`), "grade-routing: L answer is run-e2e.ts's no-result sentinel, so the run captured no model text at all (fail closed)");
  assert.equal(refusal({ ...good, exit_code: 2 }), 'grade-routing: L exited 2; a non-zero run is a tool error, not a graded answer (fail closed)');
  assert.equal(refusal({ ...good, exit_code: 0 }), 'no refusal');
  assert.equal(refusal({ ...good, exit_code: null }), 'no refusal');
  assert.deepEqual(checkGradeable('text', { ...good, routing_table_read_path: 'p' }, 'L'), { ...good, routing_table_read_path: 'p' });
  assert.deepEqual(checkGradeable('text', good, 'L'), { ...good, routing_table_read_path: null });
});

function put(file: string, text: string): string {
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, text);

  return file;
}

test('loadCorpus reads the cases and fails closed on a bad corpus, naming the file', () => {
  const dir = mkdtempSync(join(root, 'corpus-'));
  const corpus = (name: string, text: string): string => put(join(dir, name), text);

  assert.deepEqual(cases.map((c) => c.id), ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12', 'c13']);
  const c4 = caseById('c4');

  assert.deepEqual([c4.id, c4.expectedOwner, c4.expectedSecondHop], ['c4', 'tddux-red', 'tddux-tpp']);
  assert.deepEqual(
    loadCorpus(corpus('hop.json', '{"cases":[{"id":"a","expectedOwner":"NONE","expectedSecondHop":""},{"id":"b","expectedOwner":"x"}]}')),
    [
      { id: 'a', expectedOwner: 'NONE', expectedSecondHop: null, matchTokens: [] },
      { id: 'b', expectedOwner: 'x', expectedSecondHop: null, matchTokens: [] },
    ],
  );

  const missing = join(dir, 'missing.json');

  assert.throws(() => loadCorpus(missing), { message: new RegExp(`^grade-routing: cannot read rgr-cases\\.json ${missing.replaceAll('\\', '\\\\')} \\(fail closed\\): `) });
  assert.throws(() => loadCorpus(corpus('garbled.json', '{')), { message: /^grade-routing: garbled rgr-cases\.json .*garbled\.json \(fail closed\): / });

  const empty = corpus('empty.json', '{"cases":[]}');

  assert.throws(() => loadCorpus(empty), { message: `grade-routing: ${empty} carries no cases[] (fail closed)` });
  assert.throws(() => loadCorpus(corpus('list.json', '[]')), { message: /carries no cases\[\] \(fail closed\)$/ });

  const noId = corpus('no-id.json', '{"cases":[{"id":"a","expectedOwner":"x"},{"expectedOwner":"x"}]}');

  assert.throws(() => loadCorpus(noId), { message: `grade-routing: ${noId} case 1 has no string id (fail closed)` });
  const noOwner = corpus('no-owner.json', '{"cases":[{"id":"cX"}]}');

  assert.throws(() => loadCorpus(noOwner), { message: `grade-routing: ${noOwner} case "cX" has no string expectedOwner (fail closed)` });
  assert.throws(() => loadCorpus(corpus('not-object.json', '{"cases":[7]}')), { message: /case 0 has no string id; case 0 has no string expectedOwner \(fail closed\)$/ });
  assert.throws(() => loadCorpus(corpus('hop-number.json', '{"cases":[{"id":"cY","expectedOwner":"NONE","expectedSecondHop":5}]}')), {
    message: /case "cY" has an expectedSecondHop that is not a string \(fail closed\)$/,
  });
});

test('expectedLabelFor gives the owner, or the ordered pair when a second hop is declared', () => {
  assert.equal(expectedLabelFor({ id: 'a', expectedOwner: 'tddux-red', expectedSecondHop: null }), 'tddux-red');
  assert.equal(expectedLabelFor({ id: 'a', expectedOwner: 'tddux-red', expectedSecondHop: 'tddux-tpp' }), 'tddux-red -> tddux-tpp');
});

test('gradeRunDir grades a captured run folder and fails closed on an unreadable or foreign one', () => {
  const run = (name: string, meta: string | null, answer: string | null): string => {
    const dir = join(root, 'runs', name);

    mkdirSync(dir, { recursive: true });

    if (meta !== null) {
      writeFileSync(join(dir, 'meta.json'), meta);
    }

    if (answer !== null) {
      writeFileSync(join(dir, 'answer.md'), answer);
    }

    return dir;
  };
  const meta = (fields: Readonly<Record<string, unknown>>): string =>
    JSON.stringify({ prompt_id: 'c1', arm: 'variant_a', run_idx: 1, exit_code: 0, routing_table_read: true, ...fields });

  assert.equal(gradeRunDir(run('ok', meta({}), 'Hand it to tddux-refactor.'), cases, headings).expectation.passed, true);

  const noAnswer = run('no-answer', meta({}), null);

  assert.throws(() => gradeRunDir(noAnswer, cases, headings), {
    message: new RegExp(`^grade-routing: cannot read answer\\.md .*no-answer.answer\\.md \\(fail closed\\): `),
  });
  assert.throws(() => gradeRunDir(run('garbled', '{', 'x'), cases, headings), { message: /^grade-routing: garbled meta\.json / });

  const foreign = run('foreign', meta({ prompt_id: 'c99' }), 'x');

  assert.throws(() => gradeRunDir(foreign, cases, headings), {
    message:
      `grade-routing: run ${foreign} names case 'c99', which is absent from the corpus (have c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, c13) ` +
      '-- the prompts and the corpus have DIVERGED, which is a measurement error rather than a missing file (fail closed)',
  });
  assert.throws(() => gradeRunDir(run('list', '[]', 'x'), cases, headings), { message: 'grade-routing: undefined/undefined/run-undefined has no meta object (fail closed)' });
  assert.throws(() => gradeRunDir(run('keyless', '{"arm":"variant_a"}', 'x'), cases, headings), {
    message: "grade-routing: variant_a/undefined/run-undefined meta is missing a string 'prompt_id' (fail closed)",
  });
  assert.throws(() => gradeRunDir(run('stale', meta({ routing_table_read: undefined }), 'Hand it to tddux-refactor.'), cases, headings), {
    message: /^grade-routing: variant_a\/c1\/run-1 meta has no boolean 'routing_table_read'/,
  });
});
