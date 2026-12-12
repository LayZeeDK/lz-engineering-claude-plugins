import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';

// shared tests: begin
// This block is kept identical with the other workspace's check-evals.test.ts, and tools/evals/copies.test.ts fails
// when the two copies differ. Change both copies the same way.
interface Run {
  readonly code: number | null;
  readonly out: string;
}

// A copy of the script in a temp folder that build fills, so an edit reaches only the copy.
function runScript(t: TestContext, build: (root: string) => void): Run {
  const root = mkdtempSync(join(tmpdir(), 'check-evals-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  cpSync(join(import.meta.dirname, 'check-evals.ts'), join(root, 'check-evals.ts'));
  build(root);
  const result = spawnSync(process.execPath, [join(root, 'check-evals.ts')], { encoding: 'utf8', env: { ...process.env } });

  return { code: result.status, out: `${result.stdout}${result.stderr}` };
}

function writeText(file: string, text: string): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

function writeJson(file: string, value: unknown): void {
  writeText(file, JSON.stringify(value));
}

function entries(queries: readonly string[], shouldTrigger: boolean): readonly { readonly query: string; readonly should_trigger: boolean }[] {
  return queries.map((query) => ({ query, should_trigger: shouldTrigger }));
}

const approved = 'larsbrinknielsen@gmail.com';
const foreign = ['probe', 'example.invalid'].join(String.fromCharCode(64));
const nonAscii = String.fromCharCode(0xe9);

const fixturePositives: readonly string[] = Array.from({ length: 8 }, (_, i) => `Write the next failing test for case ${String(i)}.`);
// Exactly two green-step negatives and exactly two refactor-step negatives, each matched by one alternative only, a
// refactor-vocabulary-only and a tests-green-only distractor, and a query holding the two edge bytes of ASCII.
const fixtureNegatives: readonly string[] = [
  'Make this test pass with the least code.',
  'Go green on the parser.',
  'Do a cleanup now that the test passes.',
  'Deduplicate the two parsers; the tests  pass.',
  'Refactor the parser for speed.',
  'All green on CI, so what is next?',
  'Summarize this module.\x7f\x00',
  'Rename the config file.',
];

interface FixtureOptions {
  readonly positives?: readonly string[];
  readonly negatives?: readonly string[];
  readonly edit?: (root: string) => void;
}

// Eval files that pass both workspaces' checks, and one suite folder with two authored files (one in a subfolder)
// beside skipped output, a skipped extension, and the approved address in upper case.
function runFixture(t: TestContext, { positives = fixturePositives, negatives = fixtureNegatives, edit = () => {} }: FixtureOptions = {}): Run {
  return runScript(t, (root) => {
    writeJson(join(root, 'evals', 'trigger-eval.json'), [...entries(positives, true), ...entries(negatives, false)]);
    writeJson(join(root, 'evals', 'd07-chunks', 'negatives.json'), entries(negatives, false));
    writeJson(join(root, 'evals', 'reciprocal-red.json'), entries(positives, false));
    writeText(join(root, 'e2e-probe', 'suite.json'), '{"name": "probe"}\n');
    writeText(join(root, 'e2e-probe', 'prompts', 'a.md'), `Ask ${approved.toUpperCase()} about the \x7f and \x00 bytes.\n`);
    writeText(join(root, 'e2e-probe', 'results', 'out.md'), `caf${nonAscii}\n`);
    writeText(join(root, 'e2e-probe', 'notes.txt'), `caf${nonAscii}\n`);
    edit(root);
  });
}

function assertFails(result: Run, message: string): void {
  assert.equal(result.code, 1, result.out);
  assert.equal(result.out, `check-evals: FAIL - ${message}\n`);
}

const triggerEval = (root: string) => join(root, 'evals', 'trigger-eval.json');
const specNegatives = (root: string) => join(root, 'evals', 'd07-chunks', 'negatives.json');

[
  { change: 'not an array', json: {}, message: 'trigger-eval.json top-level value must be an array' },
  { change: 'an entry that is not an object', json: ['text'], message: 'trigger-eval.json entry 0 is not an object' },
  { change: 'an entry without a string query', json: [{ query: 1, should_trigger: true }], message: 'trigger-eval.json entry 0 has a non-string `query`' },
  { change: 'an entry without should_trigger', json: [{ query: 'q' }], message: 'trigger-eval.json entry 0 has a non-boolean `should_trigger`' },
].forEach(({ change, json, message }) => {
  test(`a trigger-eval.json with ${change} fails`, (t) => {
    assertFails(runFixture(t, { edit: (root) => writeJson(triggerEval(root), json) }), message);
  });
});

test('a missing trigger-eval.json fails and names its path', (t) => {
  const result = runFixture(t, { edit: (root) => rmSync(triggerEval(root)) });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /^check-evals: FAIL - cannot read trigger-eval\.json \(.+trigger-eval\.json\): ENOENT/);
});

test('a trigger-eval.json that is not JSON fails and names its path', (t) => {
  const result = runFixture(t, { edit: (root) => writeText(triggerEval(root), '[') });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /^check-evals: FAIL - invalid JSON in trigger-eval\.json \(.+trigger-eval\.json\): \S/);
});

test('seven positives fail', (t) => {
  assertFails(runFixture(t, { positives: fixturePositives.slice(1) }), 'need >= 8 should_trigger:true entries, found 7');
});

test('seven negatives fail', (t) => {
  assertFails(runFixture(t, { negatives: fixtureNegatives.slice(1) }), 'need >= 8 should_trigger:false entries, found 7');
});

test('a query with the first character past ASCII fails and names its entry', (t) => {
  const positives = fixturePositives.map((query, i) => (i === 3 ? `${query}${String.fromCharCode(0x80)}` : query));

  assertFails(runFixture(t, { positives }), 'entry 3 query contains a non-ASCII byte (> 0x7F)');
});

test('a spec-runner negative list one shorter fails with both counts', (t) => {
  const result = runFixture(t, { edit: (root) => writeJson(specNegatives(root), entries(fixtureNegatives.slice(0, 7), false)) });

  assertFails(result, 'dual-write mismatch: trigger-eval.json has 8 negatives but d07-chunks/negatives.json has 7');
});

test('a spec-runner negative that differs fails and names its index', (t) => {
  const changed = fixtureNegatives.map((query, i) => (i === 2 ? `${query} Now.` : query));
  const result = runFixture(t, { edit: (root) => writeJson(specNegatives(root), entries(changed, false)) });

  assertFails(
    result,
    'dual-write mismatch at negative 2: trigger-eval.json and d07-chunks/negatives.json differ (spec runner would measure a stale negative set)',
  );
});

test('no e2e-* suite folder fails', (t) => {
  const result = runFixture(t, { edit: (root) => rmSync(join(root, 'e2e-probe'), { recursive: true }) });

  assertFails(result, 'found no e2e-* suite dir; the hygiene sweep has nothing to cover (a SKIP is not a pass)');
});

test('a suite folder without an authored file fails and names the folder', (t) => {
  const result = runFixture(t, { edit: (root) => writeText(join(root, 'e2e-empty', 'notes.txt'), 'notes\n') });

  assertFails(
    result,
    'e2e-empty holds no authored .json or .md file; the hygiene sweep is not reaching the suite content it exists to cover (a SKIP is not a pass)',
  );
});

test('a non-ASCII character in a nested authored file fails with its offset', (t) => {
  const result = runFixture(t, { edit: (root) => writeText(join(root, 'e2e-probe', 'prompts', 'a.md'), `abc${String.fromCharCode(0x80)}\n`) });

  assertFails(result, 'e2e-probe/prompts/a.md contains a non-ASCII byte (> 0x7F) at offset 3; committed content here is ASCII-only');
});

test('a non-approved email in a suite JSON file fails and names the file', (t) => {
  const result = runFixture(t, { edit: (root) => writeText(join(root, 'e2e-probe', 'suite.json'), `{"owner": "${foreign}"}\n`) });

  assertFails(
    result,
    'e2e-probe/suite.json contains a disallowed email-shaped token; the only address permitted in committed eval content is the approved public contact (allowlist-inversion, AGENTS.md)',
  );
});

test('a non-approved email beside the approved one still fails', (t) => {
  const result = runFixture(t, { edit: (root) => writeText(join(root, 'e2e-probe', 'suite.json'), `{"owner": "${approved}", "other": "${foreign}"}\n`) });

  assertFails(
    result,
    'e2e-probe/suite.json contains a disallowed email-shaped token; the only address permitted in committed eval content is the approved public contact (allowlist-inversion, AGENTS.md)',
  );
});

['old-results', 'pre-run-1'].forEach((dir) => {
  test(`a folder named ${dir} is swept, not skipped`, (t) => {
    const result = runFixture(t, { edit: (root) => writeText(join(root, 'e2e-probe', dir, 'x.md'), `${nonAscii}\n`) });

    assertFails(result, `e2e-probe/${dir}/x.md contains a non-ASCII byte (> 0x7F) at offset 0; committed content here is ASCII-only`);
  });
});
// shared tests: end

test('the fixture passes with the full OK line', (t) => {
  const result = runFixture(t);

  assert.equal(result.code, 0, result.out);
  assert.equal(
    result.out,
    'check-evals: OK - 16 queries (8 trigger / 8 near-miss; 2 tddux-tpp-seam + 2 tddux-refactor-seam), reciprocal 8 all-false ' +
      'byte-consistent, ASCII-clean, email-allowlist-clean; 2 authored file(s) across 1 suite dir(s) (e2e-*) swept for non-ASCII ' +
      'bytes and disallowed email-shaped tokens\n',
  );
});

test('the real eval files pass', (t) => {
  const result = runScript(t, (root) => {
    cpSync(join(import.meta.dirname, 'evals'), join(root, 'evals'), { recursive: true });
    writeText(join(root, 'e2e-probe', 'prompt.md'), 'Write the next failing test.\n');
  });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /^check-evals: OK - \d+ queries .*; 1 authored file\(s\) across 1 suite dir\(s\)/m);
});

test('one green-step negative short fails', (t) => {
  const negatives = fixtureNegatives.map((query, i) => (i === 0 ? 'Write docs for this module.' : query));

  assertFails(
    runFixture(t, { negatives }),
    'need >= 2 tddux-tpp green-step should_trigger:false negatives, found 1 (the green-step seam is short)',
  );
});

test('a refactor-step negative needs both a refactor cue and a tests-green cue', (t) => {
  const negatives = fixtureNegatives.map((query, i) => (i === 3 ? 'Deduplicate the two parsers.' : query));

  assertFails(
    runFixture(t, { negatives }),
    'need >= 2 tddux-refactor refactor-step should_trigger:false negatives, found 1 (the refactor-step seam is short)',
  );
});

const reciprocal = (root: string) => join(root, 'evals', 'reciprocal-red.json');

[
  { label: 'd07-chunks/negatives.json', file: specNegatives },
  { label: 'reciprocal-red.json', file: reciprocal },
].forEach(({ label, file }) => {
  test(`a missing ${label} fails and names it`, (t) => {
    const result = runFixture(t, { edit: (root) => rmSync(file(root)) });

    assert.equal(result.code, 1, result.out);
    assert.ok(result.out.startsWith(`check-evals: FAIL - cannot read ${label} (`), result.out);
    assert.match(result.out, /\): ENOENT/);
  });

  test(`a ${label} that is not an array fails and names it`, (t) => {
    assertFails(runFixture(t, { edit: (root) => writeJson(file(root), {}) }), `${label} top-level value must be an array`);
  });
});

test('a reciprocal entry that should trigger fails and names its index', (t) => {
  const result = runFixture(t, { edit: (root) => writeJson(reciprocal(root), entries(fixturePositives, false).map((e, i) => ({ ...e, should_trigger: i === 1 }))) });

  assertFails(
    result,
    'reciprocal-red.json entry 1 must be should_trigger:false (the reciprocal set is the RED positives re-tagged to prove the siblings stay quiet)',
  );
});

test('a reciprocal list one shorter fails with both counts', (t) => {
  const result = runFixture(t, { edit: (root) => writeJson(reciprocal(root), entries(fixturePositives.slice(0, 7), false)) });

  assertFails(result, 'reciprocal mismatch: trigger-eval.json has 8 positives but reciprocal-red.json has 7');
});

test('a reciprocal query that differs from its positive fails and names its index', (t) => {
  const changed = fixturePositives.map((query, i) => (i === 4 ? `${query} Now.` : query));
  const result = runFixture(t, { edit: (root) => writeJson(reciprocal(root), entries(changed, false)) });

  assertFails(
    result,
    'reciprocal mismatch at positive 4: reciprocal-red.json is not the exact RED positive set re-tagged should_trigger:false (byte-consistency broken)',
  );
});

test('the two derived rollups at a suite root are not swept', (t) => {
  const result = runFixture(t, {
    edit: (root) => {
      writeText(join(root, 'e2e-probe', 'mechanical-red.json'), `"${nonAscii}"\n`);
      writeText(join(root, 'e2e-probe', 'mechanical-routing.json'), `"${nonAscii}"\n`);
    },
  });

  assert.equal(result.code, 0, result.out);
});

function annotate(file: string): void {
  writeFileSync(file, readFileSync(file, 'utf8').replace('"should_trigger"', `"note":"${foreign}","should_trigger"`));
}

[
  { label: 'trigger-eval.json', edit: (root: string) => annotate(triggerEval(root)) },
  { label: 'd07-chunks/negatives.json', edit: (root: string) => annotate(specNegatives(root)) },
  { label: 'reciprocal-red.json', edit: (root: string) => annotate(reciprocal(root)) },
  { label: 'evals.json', edit: (root: string) => writeText(join(root, 'evals', 'evals.json'), `{"note": "${foreign}"}\n`) },
].forEach(({ label, edit }) => {
  test(`a non-approved email in ${label} fails and names it`, (t) => {
    assertFails(
      runFixture(t, { edit }),
      `${label} contains a disallowed email-shaped token; the only address permitted in committed eval content is the approved public contact (allowlist-inversion, AGENTS.md)`,
    );
  });
});
