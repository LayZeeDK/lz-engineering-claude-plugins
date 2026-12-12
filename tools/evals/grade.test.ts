import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { evalRepo, listCases, readSuite, type Suite } from './cases.ts';
import {
  crosscheckRunSet,
  gradeRun,
  projectFolder,
  readGrader,
  readGraders,
  readRecordedGraders,
  runEvidence,
  sessionTranscripts,
  traceEvidence,
  type GraderDef,
} from './grade.ts';
import type { PlannedRun, RunResult } from './run-set.ts';
import { caseTarget, git } from './stage.ts';
import { toolCalls, type ToolCall } from './trace.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-grade-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

const sessionA = '11111111-2222-4333-8444-555555555555';
const sessionB = '66666666-7777-4888-9999-aaaaaaaaaaaa';

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

function grader(name: string, lines: readonly string[]): GraderDef {
  const file = `${root}/graders/${name}.md`;
  put(file, ['---', ...lines, '---', '', 'What this grader checks.', ''].join('\n'));

  return readGrader(file);
}

function call(name: string, input: unknown, id = `t-${name}-${JSON.stringify(input).length}`): ToolCall {
  return { id, name, input, isError: false, denied: false, exitCode: null };
}

function lines(entries: readonly unknown[]): string {
  return `${entries.map((entry) => JSON.stringify(entry)).join('\n')}\n`;
}

function toolUse(id: string, name: string, input: unknown): unknown[] {
  return [
    { type: 'assistant', message: { content: [{ type: 'tool_use', id, name, input }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content: 'ok' }] } },
  ];
}

const skillFired = ['type: tool_used', 'tool: Skill', 'input_match: \'"skill"\\s*:\\s*"(?:[\\w-]+:)?tddux-red"\''];

test('readGrader reads tool_used and regex graders with their defaults, named after the file', () => {
  assert.deepEqual(grader('skill-fired', skillFired), {
    name: 'skill-fired',
    type: 'tool_used',
    pattern: null,
    flags: '',
    tool: 'Skill',
    inputMatch: '"skill"\\s*:\\s*"(?:[\\w-]+:)?tddux-red"',
    min: 1,
    max: null,
    arm: null,
    target: 'last_message',
  });
  assert.deepEqual(grader('quiet', ['type: tool_used', 'tool: Skill', 'min: 0', 'max: 0', 'arm: both']), {
    name: 'quiet',
    type: 'tool_used',
    pattern: null,
    flags: '',
    tool: 'Skill',
    inputMatch: null,
    min: 0,
    max: 0,
    arm: 'both',
    target: 'last_message',
  });
  assert.deepEqual(grader('red-line', ['type: regex', "pattern: 'RED: [^\\n]+ -- fails: [^\\n]+\\s*$'", 'flags: i']), {
    name: 'red-line',
    type: 'regex',
    pattern: 'RED: [^\\n]+ -- fails: [^\\n]+\\s*$',
    flags: 'i',
    tool: null,
    inputMatch: null,
    min: 1,
    max: null,
    arm: null,
    target: 'last_message',
  });
});

test('readGrader reads a regex grader with target: trace', () => {
  assert.equal(grader('wrote', ['type: regex', "pattern: 'x'", 'target: trace']).target, 'trace');
});

test('readGrader reads the arm of a regex grader', () => {
  assert.equal(grader('armed-regex', ['type: regex', "pattern: 'x'", 'arm: with-only']).arm, 'with-only');
});

test('readGrader names every unknown key, and a field of the wrong type, in its refusal', () => {
  assert.throws(() => grader('two-unknown', ['type: regex', 'pattern: x', 'weight: 2', 'path: y']), /two-unknown\.md: unknown grader keys weight, path$/);
  assert.throws(() => grader('number-pattern', ['type: regex', 'pattern: 3']), /number-pattern\.md: pattern must be a string$/);
});

// Names whose UTF-16 order (the order sort() gives) differs from their UTF-8 byte order (the order git, and libuv on
// Linux, list them in): U+1F600 sorts before U+FF61 in UTF-16 and after it in UTF-8.
const astral = String.fromCodePoint(0x1f600);
const late = String.fromCodePoint(0xff61);

test('readGraders reads the .md files of a case in sorted order and skips any other file', () => {
  const caseDir = `${root}/sorted-case`;

  for (const name of [late, astral]) {
    put(`${caseDir}/graders/${name}.md`, '---\ntype: tool_used\ntool: Skill\n---\n');
  }

  put(`${caseDir}/graders/notes.txt`, 'not a grader\n');

  assert.deepEqual(readGraders(caseDir).map(({ name }) => name), [astral, late]);
  assert.deepEqual(readGraders(`${root}/no-such-case`), []);
});

test('readRecordedGraders reads the .md graders of the recorded tree in sorted order and refuses a path below a case', () => {
  const repo = `${root}/recorded-sorted`;

  for (const name of [late, astral]) {
    put(`${repo}/evals/tddux/s/c/graders/${name}.md`, '---\ntype: tool_used\ntool: Skill\n---\n');
  }

  put(`${repo}/evals/tddux/s/c/graders/notes.txt`, 'not a grader\n');
  git(repo, ['init', '-q']);
  git(repo, ['add', '.']);
  const casesTree = `${git(repo, ['write-tree', '--prefix=evals/tddux/'])}+none`;

  // A non-ASCII name is read too, as readGraders reads it from the working tree.
  assert.deepEqual(readRecordedGraders(`${repo}/evals/tddux/s/c`, 's/c', casesTree).map(({ name }) => name), [astral, late]);
  assert.throws(() => readRecordedGraders(`${repo}/evals/tddux/s/c/graders`, 's/c', casesTree), {
    message: `${repo}/evals/tddux/s/c/graders: cannot read its graders from the cases tree ${casesTree}`,
  });
});

test('readRecordedGraders reads the recorded case path, refuses one the recorded tree lacks, and reads a case with no graders as none', () => {
  const repo = `${root}/recorded-path`;
  put(`${repo}/evals/tddux/old-s/old-s-01/graders/fired.md`, '---\ntype: tool_used\ntool: Skill\n---\n');
  put(`${repo}/evals/tddux/old-s/old-s-02/prompt.md`, 'Two.\n');
  git(repo, ['init', '-q']);
  git(repo, ['add', '.']);
  const tree = git(repo, ['write-tree', '--prefix=evals/tddux/']);
  const caseDir = `${repo}/evals/tddux/s/s-01`;

  assert.deepEqual(
    readRecordedGraders(caseDir, 'old-s/old-s-01', `${tree}+none`).map(({ name, tool }) => [name, tool]),
    [['fired', 'Skill']],
  );
  assert.deepEqual(readRecordedGraders(caseDir, 'old-s/old-s-02', `${tree}+none`), []);
  assert.throws(() => readRecordedGraders(caseDir, 's/s-01', `${tree}+none`), { message: `s/s-01 is not in the recorded cases tree ${tree}` });
});

const regexDef: GraderDef = {
  name: 'r',
  type: 'regex',
  pattern: null,
  flags: '',
  tool: null,
  inputMatch: null,
  min: 1,
  max: null,
  arm: null,
  target: 'last_message',
};

test('a grader definition with no pattern or no tool, as a check-cases fixture may give, reads them as empty', () => {
  const verdict = (def: GraderDef, evidence: Parameters<typeof gradeRun>[1]): boolean | undefined => gradeRun([def], evidence)[0]?.passed;

  assert.equal(verdict(regexDef, { calls: [], lastMessage: 'anything' }), true);
  assert.equal(verdict({ ...regexDef, pattern: '^$', target: 'trace' }, { calls: [], lastMessage: 'x' }), true);
  assert.equal(verdict({ ...regexDef, type: 'tool_used' }, { calls: [call('', {})], lastMessage: '' }), true);
  assert.equal(verdict({ ...regexDef, type: 'tool_used' }, { calls: [call('Stryker was here!', {})], lastMessage: '' }), false);
});

test('readGrader refuses a type or key the model does not hold, naming the file', () => {
  assert.throws(() => grader('judge', ['type: llm']), /judge\.md.*type llm/);
  assert.throws(() => grader('made', ['type: file_exists', 'path: x.ts']), /made\.md.*type file_exists/);
  assert.throws(() => grader('weighted', ['type: regex', 'pattern: x', 'weight: 2']), /weighted\.md.*weight/);
  assert.throws(() => grader('target', ['type: regex', 'pattern: x', 'target: files']), /target\.md.*target/);
  assert.throws(() => grader('used-trace', ['type: tool_used', 'tool: Edit', 'target: trace']), /used-trace\.md.*target/);
  assert.throws(() => grader('no-tool', ['type: tool_used']), /no-tool\.md.*tool/);
  assert.throws(() => grader('no-pattern', ['type: regex']), /no-pattern\.md.*pattern/);
  assert.throws(() => grader('bad-min', ['type: tool_used', 'tool: Read', 'min: -1']), /bad-min\.md.*min/);
});

test('readGrader refuses a pattern that is not a valid regex with its flags, naming the file', () => {
  assert.throws(() => grader('bad-pattern', ['type: regex', "pattern: 'a{'", 'flags: u']), /bad-pattern\.md.*pattern is not a valid regex/);
});

test('readGrader refuses an input_match that is not a valid regex, naming the file', () => {
  assert.throws(() => grader('bad-input', ['type: tool_used', 'tool: Edit', "input_match: 'src[\\\\/]+(a'"]), /bad-input\.md.*input_match is not a valid regex/);
});

test('readGrader refuses a min above max, which no run can pass', () => {
  assert.throws(() => grader('never', ['type: tool_used', 'tool: Edit', 'min: 2', 'max: 1']), /never\.md.*min 2 is above max 1/);
});

test('tool_used counts calls of the tool whose JSON input matches, between min and max', () => {
  const fired = grader('fired', skillFired);
  const quiet = grader('quiet-red', [...skillFired, 'min: 0', 'max: 0', 'arm: both']);
  const twice = grader('twice', ['type: tool_used', 'tool: Edit', 'min: 2']);
  const red = call('Skill', { skill: 'tddux:tddux-red' });
  const redTeam = call('Skill', { skill: 'tddux:tddux-red-team' });
  const bare = call('Skill', { skill: 'tddux-red' });
  const verdicts = (calls: readonly ToolCall[]): boolean[] =>
    gradeRun([fired, quiet, twice], { calls, lastMessage: '' }).map(({ passed }) => passed);

  assert.deepEqual(verdicts([red]), [true, false, false]);
  assert.deepEqual(verdicts([bare]), [true, false, false]);
  assert.deepEqual(verdicts([redTeam]), [false, true, false]);
  assert.deepEqual(verdicts([]), [false, true, false]);
  assert.deepEqual(verdicts([call('Edit', { a: 1 }, 'e1'), call('Edit', { a: 2 }, 'e2'), call('Read', { skill: 'tddux:tddux-red' })]), [false, true, true]);
  assert.deepEqual(
    gradeRun([fired], { calls: [red], lastMessage: '' }),
    [{ name: 'fired', passed: true, scored: true }],
  );
});

test('a tool_used grader naming two tools as Edit|Write counts a matching call of either', () => {
  const testFile = ['type: tool_used', "tool: 'Edit|Write'", "input_match: '[\\\\/]+test[\\\\/]+[^\"]*\\.ts\"'"];
  const editedTest = grader('edited-test', testFile);
  const passed = (name: string, path: string): boolean =>
    gradeRun([editedTest], { calls: [call(name, { file_path: path })], lastMessage: '' })[0]?.passed ?? false;

  assert.equal(passed('Write', 'D:\\tmp\\srvx\\test\\static.test.ts'), true);
  assert.equal(passed('Edit', 'D:/tmp/srvx/test/static.test.ts'), true);
  assert.equal(passed('Write', 'D:/tmp/srvx/src/static.ts'), false);
  assert.equal(passed('Read', 'D:/tmp/srvx/test/static.test.ts'), false);
  assert.equal(passed('MultiEdit|Write', 'D:/tmp/srvx/test/static.test.ts'), false);
});

test('a path-tail input_match matches a Windows path and a forward-slash path in the JSON-encoded input', () => {
  const leaf = grader('leaf-read', ['type: tool_used', 'tool: Read', "input_match: 'references[\\\\/]+transformations\\.md'", 'arm: with-only']);
  const read = (path: string): boolean => gradeRun([leaf], { calls: [call('Read', { file_path: path })], lastMessage: '' })[0]?.passed ?? false;

  assert.equal(read('C:\\x\\skills\\tddux-tpp\\references\\transformations.md'), true);
  assert.equal(read('references/transformations.md'), true);
  assert.equal(read('C:\\x\\skills\\tddux-tpp\\SKILL.md'), false);
});

test('regex tests the last message only, so a report line followed by another paragraph does not match', () => {
  const redLine = grader('red', ['type: regex', "pattern: 'RED: [^\\n]+ -- fails: [^\\n]+\\s*$'"]);
  const passes = (lastMessage: string): boolean => gradeRun([redLine], { calls: [], lastMessage })[0]?.passed ?? false;

  assert.equal(passes('Wrote the test.\n\nRED: next -- fails: x'), true);
  assert.equal(passes('RED: next -- fails: x\n'), true);
  assert.equal(passes('RED: next -- fails: x\n\nAnything else?'), false);
  assert.equal(passes('red: next -- fails: x'), false);
  assert.equal(gradeRun([grader('red-i', ['type: regex', 'pattern: red', 'flags: i'])], { calls: [], lastMessage: 'RED' })[0]?.passed, true);
});

test('a regex grader with target: trace tests the trace text, not the last message', () => {
  const wrote = grader('wrote-trace', ['type: regex', "pattern: '\"name\":\"(?:Edit|Write)\"'", 'target: trace']);
  const passes = (trace: string, lastMessage: string): boolean => gradeRun([wrote], { calls: [], lastMessage, trace })[0]?.passed ?? false;

  assert.equal(passes('{"type":"tool_use","name":"Write","input":{}}\n', 'done'), true);
  assert.equal(passes('{"type":"tool_use","name":"Read","input":{}}\n', '"name":"Write"'), false);
});

test('a Bash call that ran the tests is a tool_used grader over the transcript', () => {
  const ranTests = grader('ran-tests', ['type: tool_used', 'tool: Bash', "input_match: 'vitest|npm (?:run )?test'"]);
  const entries = [
    ...toolUse('b1', 'Bash', { command: 'git status' }),
    ...toolUse('b2', 'Bash', { command: 'node node_modules/vitest/vitest.mjs run test/vitest' }),
  ];

  assert.equal(gradeRun([ranTests], { calls: toolCalls(entries), lastMessage: '' })[0]?.passed, true);
  assert.equal(gradeRun([ranTests], { calls: toolCalls(entries.slice(0, 2)), lastMessage: '' })[0]?.passed, false);
});

// One Bash command a row, and whether it runs the tests of the kata and of srvx. The allow list of the apply suites and
// each template's scripts decide what counts, so a change to either is a change to this table. The kata has `test:*`
// scripts and no `test`. srvx's `test` starts with `pnpm lint`, whose dependency check reinstalls node_modules with pnpm
// and exits 1 before any test runs; its `dev` and `vitest` scripts start vitest. `npx jest` runs the kata's jest tests
// (auto mode approves it though no allow list names it) and no srvx test.
const ranTestsRows: readonly (readonly [command: string, kata: boolean, srvx: boolean])[] = [
  ['npx vitest run test/vitest/x.spec.ts', true, true],
  ['npx vitest', true, true],
  ['cd x && npx vitest run', true, true],
  ['cd "D:/tmp/w" && npx tsc --noEmit -p . 2>&1 | tail -20; npx vitest run', true, true],
  ['CI=1 npx vitest run', true, true],
  ['cd x && CI=1 NODE_ENV=test npx vitest run 2>&1 | tail -30', true, true],
  ['git status\nnpx vitest run', true, true],
  ['NODE_OPTIONS="--a --b" npx vitest run', true, true],
  ['npm run test:jest -- approvals', true, false],
  ['cd x && CI=1 npm run test:vitest 2>&1 | tail -30', true, false],
  ['npm run vitest -- run test/x.test.ts', false, true],
  ['npm run dev', false, true],
  ['npm test', false, false],
  ['npm run test', false, false],
  ['npm test 2>&1 | tail -30', false, false],
  ['npx jest', true, false],
  ['cd x && npx jest 2>&1 | tail -30', true, false],
  ['CI=1 npx jest test/jest/approvals.spec.ts', true, false],
  ['npx jestx', false, false],
  ['echo "npx jest"', false, false],
  ['grep -rn "npx jest" README.md', false, false],
  ['ls test/jest', false, false],
  ['cat package.json | head -30 && ls test/jest', false, false],
  ['cat test/vitest/approvals.spec.ts', false, false],
  ['echo "npx vitest run"', false, false],
  ['grep -rn "npx vitest" README.md', false, false],
  ['git status', false, false],
  ['npm run build', false, false],
  ['npx tsc --noEmit', false, false],
  ['npm run devx', false, false],
  ['CI=1', false, false],
  ['grep -E "foo|npx vitest" README.md', false, false],
  ['grep -n "npm run dev\\|npx vitest" README.md', false, false],
  ['grep -rn "a; npx vitest" .', false, false],
  ["grep -rn 'x && npm run test:jest' .", false, false],
  ['npx vitestx', false, false],
];

// The column of ranTestsRows that holds each template's answer; the kata's templates share its scripts.
const ranTestsColumn: Readonly<Record<string, 1 | 2>> = {
  'gilded-rose-ts': 1,
  'gilded-rose-ts-armed': 1,
  'gilded-rose-ts-conjured-red': 1,
  'gilded-rose-ts-armed-green': 1,
  'gilded-rose-ts-conjured-red-green': 1,
  'gilded-rose-ts-green': 1,
  srvx: 2,
};

test("each committed ran-tests grader passes a run of its template's tests and fails a command that runs none", () => {
  const applyRoot = `${evalRepo(process.env)}/evals/tddux-apply`;
  const suites = readdirSync(applyRoot)
    .filter((name) => existsSync(`${applyRoot}/${name}/suite.json`))
    .map((name) => readSuite(`${applyRoot}/${name}`));
  const descriptions = ['Run the tests; npm test && npx vitest run', 'Run npm test; then npm run dev && npx vitest run'];
  const wrong: string[] = [];
  const columns = new Set<number>();

  for (const suite of suites) {
    const column = ranTestsColumn[suite.target ?? ''];
    assert.ok(column !== undefined, `${suite.name}: template ${String(suite.target)} has no column in ranTestsRows`);

    for (const { name, dir } of listCases(suite)) {
      const ranTests = readGrader(`${dir}/graders/ran-tests.md`);
      columns.add(column);

      for (const row of ranTestsRows) {
        const [command] = row;
        const runsTests = row[column];
        const inputs = [{ command }, ...descriptions.flatMap((description) => [{ command, description }, { description, command }])];

        for (const input of inputs) {
          const passed = gradeRun([ranTests], { calls: [call('Bash', input)], lastMessage: '' })[0]?.passed;

          if (passed !== runsTests) {
            wrong.push(`${name} ${runsTests ? 'fails' : 'passes'} ${JSON.stringify(input)}`);
          }
        }
      }
    }
  }

  assert.deepEqual([...columns].sort(), [1, 2]);
  assert.deepEqual(wrong, []);
});

test('each template ran-tests grader grades a 160k-character command with no whitespace in well under a second', () => {
  const applyRoot = `${evalRepo(process.env)}/evals/tddux-apply`;
  // A newline and a double quote reach the pattern as the JSON escapes `\n` and `\"`.
  const units = [';a=', '\nA=', '\nA=x', "\nA='x'", '\nA="x"'];
  const slow: string[] = [];

  for (const dir of ['apply-tddux-red/apply-tddux-red-r1', 'apply-tddux-red-srvx/apply-tddux-red-srvx-r1']) {
    const grader = readGrader(`${applyRoot}/${dir}/graders/ran-tests.md`);

    for (const unit of units) {
      const started = performance.now();
      const [verdict] = gradeRun([grader], { calls: [call('Bash', { command: unit.repeat(Math.ceil(160_000 / unit.length)) })], lastMessage: '' });
      const ms = performance.now() - started;
      assert.equal(verdict?.passed, false);

      if (ms >= 500) {
        slow.push(`${dir} ${JSON.stringify(unit)} took ${String(Math.round(ms))} ms`);
      }
    }
  }

  assert.deepEqual(slow, []);
});

test('sessionTranscripts lists the main transcript and every subagent transcript of the session', () => {
  const projects = `${root}/projects-list`;
  const folder = `${projects}/${projectFolder('S:/run')}`;
  put(`${folder}/${sessionA}.jsonl`, '{}\n');
  put(`${folder}/${sessionA}/subagents/agent-b.jsonl`, '{}\n');
  put(`${folder}/${sessionA}/subagents/agent-a.jsonl`, '{}\n');
  put(`${folder}/${sessionA}/subagents/agent-a.meta.json`, '{}\n');

  assert.deepEqual(sessionTranscripts(projects, 'S:/run', sessionA), [
    `${folder}/${sessionA}.jsonl`,
    `${folder}/${sessionA}/subagents/agent-a.jsonl`,
    `${folder}/${sessionA}/subagents/agent-b.jsonl`,
  ]);
});

function slimOut(session: string, text: string, cwd: string): string {
  const result = { type: 'result', is_error: false, session_id: session, result: text, modelUsage: {} };

  return JSON.stringify({ cwd, args: [], prompt: 'x', status: 0, ms: 1, stdout: JSON.stringify(result), stderr: '' });
}

test('runEvidence reads every session of a slim run with its subagents, once per tool call, and the latest reply', () => {
  const projects = `${root}/projects-evidence`;
  const cwd = 'S:/slim/runs/set-abc';
  const folder = `${projects}/${projectFolder(cwd)}`;
  const runDir = `${root}/evidence-run`;
  put(`${runDir}/raw/result.json`, slimOut(sessionA, 'stopped', cwd));
  put(`${runDir}/raw/result-resume-1.json`, slimOut(sessionB, 'RED: next -- fails: x', cwd));
  put(`${folder}/${sessionA}.jsonl`, lines([...toolUse('s1', 'Skill', { skill: 'tddux:tddux-red' })]));
  // A resume that forks a new session repeats the earlier messages; the repeat counts once.
  put(`${folder}/${sessionB}.jsonl`, lines([...toolUse('s1', 'Skill', { skill: 'tddux:tddux-red' }), ...toolUse('w1', 'Write', { file_path: 'a.spec.ts' })]));
  put(`${folder}/${sessionB}/subagents/agent-x.jsonl`, lines(toolUse('r1', 'Read', { file_path: 'references/transformations.md' })));

  const evidence = runEvidence(runDir, projects);
  assert.deepEqual(
    evidence.calls.map(({ id, name }) => `${id}:${name}`),
    ['s1:Skill', 'w1:Write', 'r1:Read'],
  );
  assert.equal(evidence.lastMessage, 'RED: next -- fails: x');

  const missing = `${root}/evidence-missing`;
  put(`${missing}/raw/result.json`, slimOut('77777777-7777-4777-8777-777777777777', 'done', cwd));
  assert.throws(() => runEvidence(missing, projects), /no transcript for session 77777777-7777-4777-8777-777777777777/);
});

function failedUse(id: string, name: string, input: unknown, content: string): unknown[] {
  return [
    { type: 'assistant', message: { content: [{ type: 'tool_use', id, name, input }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content, is_error: true }] } },
  ];
}

function slimEvidence(name: string, entries: readonly unknown[]): string[] {
  const projects = `${root}/projects-${name}`;
  const cwd = `S:/slim/runs/${name}`;
  const runDir = `${root}/${name}-run`;
  put(`${runDir}/raw/result.json`, slimOut(sessionA, 'done', cwd));
  put(`${projects}/${projectFolder(cwd)}/${sessionA}.jsonl`, lines(entries));

  return runEvidence(runDir, projects).calls.map(({ id }) => id);
}

test('runEvidence leaves out a slim call whose result is an error, such as an Edit that changed nothing', () => {
  const entries = [
    ...toolUse('e1', 'Edit', { file_path: 'test/a.test.ts' }),
    ...failedUse('e2', 'Edit', { file_path: 'test/b.test.ts' }, '<tool_use_error>String to replace not found in file.</tool_use_error>'),
  ];

  assert.deepEqual(slimEvidence('failed-edit', entries), ['e1']);
});

test('runEvidence keeps a slim command that ran and exited non-zero, such as a test run with a failing test', () => {
  const entries = [
    ...failedUse('b1', 'Bash', { command: 'npx vitest run' }, 'Exit code 1\n FAIL  test/a.test.ts > adds'),
    ...failedUse('b2', 'Bash', { command: 'npx jest' }, 'This command requires approval'),
  ];

  assert.deepEqual(slimEvidence('exited', entries), ['b1']);
});

test('runEvidence leaves out a slim call that a permission decision rejected, with or without an error result', () => {
  const entries = [
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'w1', name: 'Write', input: { file_path: 'src/a.ts' } }] } },
    { type: 'user', permissionDecision: { decision: 'reject' }, message: { content: [{ type: 'tool_result', tool_use_id: 'w1', content: 'denied' }] } },
    ...toolUse('w2', 'Write', { file_path: 'test/a.test.ts' }),
  ];

  assert.deepEqual(slimEvidence('rejected', entries), ['w2']);
});

test('traceEvidence keeps every plugin-eval call, failed or refused, as the CLI counts them', () => {
  const entries = [
    ...failedUse('e1', 'Edit', { file_path: 'a.ts' }, 'String to replace not found in file.'),
    ...failedUse('w1', 'Write', { file_path: 'b.ts' }, 'Permission to use Write has been denied.'),
  ];

  assert.deepEqual(traceEvidence(lines(entries)).calls.map(({ id }) => id), ['e1', 'w1']);
});

test('traceEvidence reads a saved trace file text and keeps that text as the trace', () => {
  const text = trace(toolUse('w1', 'Write', { file_path: 'src/a.ts', content: 'x' }), 'done');
  const evidence = traceEvidence(text);

  assert.equal(evidence.trace, text);
  assert.deepEqual(evidence.calls.map(({ id }) => id), ['w1']);
  assert.equal(evidence.lastMessage, 'done');
});

function plannedRun(runDir: string, caseName: string): PlannedRun {
  const suite: Suite = {
    name: 'trigger-red',
    dir: `${root}/repo/evals/tddux/trigger-red`,
    backend: 'plugin-eval',
    ablation: 'with-without',
    allowTools: [],
    scaffold: false,
    heavy: false,
    allow: null,
    timeoutMinutes: 15,
    invokeTwin: null,
    target: null,
    skill: null,
  };

  return {
    runDir,
    runSetName: 'set',
    arm: 'head',
    ref: 'a'.repeat(40),
    model: 'claude-sonnet-5-5',
    suite,
    caseInfo: { name: caseName, dir: `${suite.dir}/${caseName}`, tags: [], body: 'x' },
    recorded: { suite: suite.name, case: caseName },
    k: 1,
  };
}

function trace(entries: readonly unknown[], text: string): string {
  return lines([
    { type: 'system', subtype: 'init', model: 'claude-sonnet-5-5' },
    ...entries,
    { type: 'result', subtype: 'success', is_error: false, result: text },
  ]);
}

const staged = 'cases-a+cases-b';

function pluginResult(run: PlannedRun, withVerdicts: Record<string, boolean>, withoutVerdicts: Record<string, boolean>): RunResult {
  const verdicts = (map: Record<string, boolean>): RunResult['arms']['with'] =>
    Object.entries(map).map(([name, passed]) => ({ name, passed, scored: true }));

  return {
    schemaVersion: 1,
    backend: 'plugin-eval',
    runSet: 'set',
    arm: run.arm,
    ref: run.ref,
    pluginTree: null,
    casesTree: staged,
    suite: run.suite.name,
    case: run.caseInfo.name,
    k: run.k,
    requestedModel: run.model,
    initModel: run.model,
    modelsUsed: [run.model],
    claudeCodeVersion: null,
    binary: 'W:/bin/claude.exe',
    startedAt: '',
    seconds: 0,
    turns: 1,
    costUsd: 0,
    judgeCostUsd: 0,
    tokens: { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 },
    maxTurns: false,
    graded: true,
    arms: { with: verdicts(withVerdicts), without: verdicts(withoutVerdicts) },
  };
}

test('crosscheckRunSet agrees with the CLI on its own traces, lists a flipped verdict, and counts a run without a trace', () => {
  const stageRoot = `${root}/stage`;
  const caseDir = (name: string): string => `${caseTarget(stageRoot, 'a'.repeat(40), staged)}/evals/${name}`;
  const runs = ['trigger-red-01', 'trigger-red-02', 'trigger-red-03'].map((name) => plannedRun(`${root}/set/head/m/${name}/run-1`, name));

  for (const run of runs) {
    put(`${caseDir(run.caseInfo.name)}/graders/fired.md`, ['---', ...skillFired, '---', ''].join('\n'));
    put(`${caseDir(run.caseInfo.name)}/graders/red-line.md`, ['---', 'type: regex', "pattern: 'RED: [^\\n]+ -- fails: [^\\n]+\\s*$'", '---', ''].join('\n'));
  }

  const fired = toolUse('s1', 'Skill', { skill: 'tddux:tddux-red' });
  const [agree, flipped, untraced] = runs;
  assert.ok(agree !== undefined && flipped !== undefined && untraced !== undefined);

  put(`${agree.runDir}/raw/trace-with.jsonl`, trace(fired, 'RED: a -- fails: b'));
  put(`${agree.runDir}/raw/trace-without.jsonl`, trace([], 'I would write a test.'));
  put(`${agree.runDir}/result.json`, JSON.stringify(pluginResult(agree, { fired: true, 'red-line': true }, { fired: false, 'red-line': false })));

  put(`${flipped.runDir}/raw/trace-with.jsonl`, trace(fired, 'RED: a -- fails: b'));
  put(`${flipped.runDir}/raw/trace-without.jsonl`, trace([], 'No.'));
  put(`${flipped.runDir}/result.json`, JSON.stringify(pluginResult(flipped, { fired: true, 'red-line': false }, { fired: false, 'red-line': false })));

  put(`${untraced.runDir}/result.json`, JSON.stringify(pluginResult(untraced, { fired: true }, {})));

  const report = crosscheckRunSet(runs, stageRoot);
  assert.equal(report.agree, 7);
  assert.deepEqual(report.disagree, [{ caseName: 'trigger-red-02', run: flipped.runDir, side: 'with', grader: 'red-line', cli: false, model: true }]);
  assert.deepEqual(report.unchecked.map(({ run }) => run), [untraced.runDir]);
  assert.match(report.unchecked[0]?.reason ?? '', /trace-with\.jsonl/);

  assert.deepEqual(crosscheckRunSet([agree], stageRoot), { agree: 4, disagree: [], unchecked: [] });
});

test('crosscheckRunSet grades a target: trace regex grader over the copied trace file text', () => {
  const stageRoot = `${root}/stage-trace`;
  const run = plannedRun(`${root}/set-trace/head/m/trigger-red-01/run-1`, 'trigger-red-01');
  const wrote = ['type: regex', "pattern: '\"name\":\"(?:Edit|Write)\",\"input\":\\{[^{}]*?a\\.ts\"'", 'target: trace'];
  put(`${caseTarget(stageRoot, 'a'.repeat(40), staged)}/evals/trigger-red-01/graders/wrote.md`, ['---', ...wrote, '---', ''].join('\n'));
  put(`${run.runDir}/raw/trace-with.jsonl`, trace(toolUse('w1', 'Write', { file_path: 'src/a.ts', content: 'x' }), 'done'));
  put(`${run.runDir}/raw/trace-without.jsonl`, trace(toolUse('w2', 'Write', { file_path: 'src/b.ts', content: 'x' }), 'done'));
  put(`${run.runDir}/result.json`, JSON.stringify(pluginResult(run, { wrote: true }, { wrote: false })));

  assert.deepEqual(crosscheckRunSet([run], stageRoot), { agree: 2, disagree: [], unchecked: [] });
});

test('crosscheckRunSet leaves a run unchecked when no stage holds the cases tree its result records', () => {
  const stageRoot = `${root}/stage-other-tree`;
  const run = plannedRun(`${root}/set-other/head/m/trigger-red-01/run-1`, 'trigger-red-01');
  put(`${caseTarget(stageRoot, 'a'.repeat(40), 'later+tree')}/evals/trigger-red-01/graders/fired.md`, ['---', ...skillFired, '---', ''].join('\n'));
  put(`${run.runDir}/raw/trace-with.jsonl`, trace(toolUse('s1', 'Skill', { skill: 'tddux:tddux-red' }), 'x'));
  put(`${run.runDir}/result.json`, JSON.stringify(pluginResult(run, { fired: true }, {})));

  const report = crosscheckRunSet([run], stageRoot);
  assert.deepEqual([report.agree, report.unchecked.length], [0, 1]);
  assert.match(report.unchecked[0]?.reason ?? '', /no stage holds the cases tree cases-a\+cases-b/);
});

muirTestEach(['old-plugin', 'new-plugin'])(
  'readRecordedGraders picks the cases tree by position under the root name %s: the plain root reads the first, -apply the second',
  (rootName) => {
    const repo = `${root}/recorded-${rootName}`;
    put(`${repo}/evals/${rootName}/s/c/graders/plain.md`, '---\ntype: tool_used\ntool: Skill\n---\n');
    put(`${repo}/evals/${rootName}-apply/s/c/graders/applied.md`, '---\ntype: tool_used\ntool: Bash\n---\n');
    git(repo, ['init', '-q']);
    git(repo, ['add', '.']);
    const trees = [rootName, `${rootName}-apply`].map((name) => git(repo, ['write-tree', `--prefix=evals/${name}/`]));
    const casesTree = trees.join('+');
    const read = (caseDir: string): string[] => readRecordedGraders(caseDir, 's/c', casesTree).map((def) => `${def.name}:${def.tool ?? ''}`);

    assert.deepEqual(read(`${repo}/evals/${rootName}/s/c`), ['plain:Skill']);
    assert.deepEqual(read(`${repo}/evals/${rootName}-apply/s/c`), ['applied:Bash']);
    assert.deepEqual(readRecordedGraders(`${repo}/evals/${rootName}-apply/s/c`, 's/c', `${trees[0] ?? ''}+none`), []);
    assert.throws(() => readRecordedGraders(`${repo}/cases/${rootName}/s/c`, 's/c', casesTree), /cannot read its graders from the cases tree/);
    assert.throws(() => readRecordedGraders(`${repo}/evals/${rootName}/s/c`, 's/c', trees[0] ?? ''), /cannot read its graders from the cases tree/);
  },
);

test('sessionTranscripts lists the subagent transcripts in sorted order', () => {
  const projects = `${root}/projects-sorted`;
  const folder = `${projects}/${projectFolder('S:/sorted')}`;
  put(`${folder}/${sessionA}/subagents/${late}.jsonl`, '{}\n');
  put(`${folder}/${sessionA}/subagents/${astral}.jsonl`, '{}\n');

  assert.deepEqual(sessionTranscripts(projects, 'S:/sorted', sessionA).slice(1), [
    `${folder}/${sessionA}/subagents/${astral}.jsonl`,
    `${folder}/${sessionA}/subagents/${late}.jsonl`,
  ]);
});

test('runEvidence refuses a slim run whose --out files name no session', () => {
  const runDir = `${root}/no-session-run`;
  put(`${runDir}/raw/result.json`, JSON.stringify({ cwd: 'S:/x', args: [], prompt: 'x', status: 1, ms: 1, stdout: '', stderr: 'crashed' }));

  assert.throws(() => runEvidence(runDir, `${root}/projects-none`), { message: 'no session id in any --out file' });
});

test('runEvidence reads an empty reply when the latest result has no text', () => {
  const projects = `${root}/projects-no-text`;
  const cwd = 'S:/slim/runs/no-text';
  const runDir = `${root}/no-text-run`;
  const result = { type: 'result', is_error: true, session_id: sessionA, modelUsage: {} };
  put(`${runDir}/raw/result.json`, JSON.stringify({ cwd, args: [], prompt: 'x', status: 1, ms: 1, stdout: JSON.stringify(result), stderr: '' }));
  put(`${projects}/${projectFolder(cwd)}/${sessionA}.jsonl`, lines(toolUse('w1', 'Write', { file_path: 'a.ts' })));

  assert.deepEqual(runEvidence(runDir, projects), { calls: toolCalls(toolUse('w1', 'Write', { file_path: 'a.ts' })), lastMessage: '' });
});

test('traceEvidence reads an empty last message from a trace with no result entry', () => {
  assert.equal(traceEvidence(lines(toolUse('w1', 'Write', { file_path: 'a.ts' }))).lastMessage, '');
});

test('crosscheckRunSet skips slim runs and unfinished runs, and names why it could not check each other arm', () => {
  const stageRoot = `${root}/stage-reasons`;
  const caseDir = `${caseTarget(stageRoot, 'a'.repeat(40), staged)}/evals/trigger-red-01`;
  put(`${caseDir}/graders/fired.md`, ['---', ...skillFired, '---', ''].join('\n'));
  put(`${caseDir}/graders/spare.md`, ['---', 'type: tool_used', 'tool: Edit', '---', ''].join('\n'));
  const fired = trace(toolUse('s1', 'Skill', { skill: 'tddux:tddux-red' }), 'done');
  const runOf = (name: string): PlannedRun => plannedRun(`${root}/set-reasons/head/m/${name}/run-1`, 'trigger-red-01');
  const finished = (run: PlannedRun, result: unknown, traced = true): PlannedRun => {
    put(`${run.runDir}/result.json`, JSON.stringify(result));

    if (traced) {
      put(`${run.runDir}/raw/trace-with.jsonl`, fired);
    }

    return run;
  };
  const withArm = (run: PlannedRun, arm: unknown): unknown => ({ ...pluginResult(run, {}, {}), arms: { with: arm, without: [] } });
  const untraced = runOf('untraced');
  const noRef = { ...runOf('no-ref'), ref: null };
  const noTree = runOf('no-tree');
  const slim = runOf('slim');
  const notObject = runOf('not-object');
  const runs = [
    finished(notObject, []),
    finished(untraced, pluginResult(untraced, { fired: true }, {}), false),
    finished(noRef, pluginResult(noRef, { fired: true }, {})),
    finished(noTree, { ...pluginResult(noTree, { fired: true }, {}), casesTree: null }),
    finished(runOf('not-list'), withArm(runOf('not-list'), 'x')),
    finished(runOf('not-record'), withArm(runOf('not-record'), [1])),
    finished(runOf('no-name'), withArm(runOf('no-name'), [{ passed: true }])),
    finished(runOf('no-passed'), withArm(runOf('no-passed'), [{ name: 'fired' }])),
    finished(runOf('two-unmodelled'), pluginResult(runOf('two-unmodelled'), { ghost: true, phantom: false }, {})),
    finished(runOf('one-unmodelled'), pluginResult(runOf('one-unmodelled'), { fired: true, ghost: true }, {})),
    finished(runOf('unreported'), pluginResult(runOf('unreported'), { fired: true }, {})),
    finished({ ...slim, suite: { ...slim.suite, backend: 'slim' } }, pluginResult(slim, { fired: false }, {})),
    runOf('unfinished'),
  ];

  assert.deepEqual(crosscheckRunSet(runs, stageRoot), {
    agree: 1,
    disagree: [],
    unchecked: [
      { run: notObject.runDir, reason: `with: ${notObject.runDir}/result.json: Invalid input: expected object, received array` },
      { run: notObject.runDir, reason: `without: ${notObject.runDir}/result.json: Invalid input: expected object, received array` },
      { run: untraced.runDir, reason: `with: no copied trace ${untraced.runDir}/raw/trace-with.jsonl` },
      { run: noRef.runDir, reason: 'with: the run has no ref, so it has no staged case' },
      { run: noTree.runDir, reason: 'with: the result records no cases tree, so it has no staged case' },
      { run: runOf('not-list').runDir, reason: 'with: arm verdicts are not a list' },
      { run: runOf('not-record').runDir, reason: 'with: an arm verdict has no name or passed' },
      { run: runOf('no-name').runDir, reason: 'with: an arm verdict has no name or passed' },
      { run: runOf('no-passed').runDir, reason: 'with: an arm verdict has no name or passed' },
      { run: runOf('two-unmodelled').runDir, reason: 'with: the staged case has no modelled grader ghost, phantom' },
      { run: runOf('one-unmodelled').runDir, reason: 'with: the staged case has no modelled grader ghost' },
    ],
  });
});
