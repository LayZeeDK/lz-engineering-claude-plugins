import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { graderKey, lintCases } from './check-cases.ts';
import type { GraderDef } from './grade.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-check-cases-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

const skillFired = ['type: tool_used', 'tool: Skill', `input_match: '"skill"\\s*:\\s*"(?:[\\w-]+:)?tddux-red"'`];
const wrote = ['type: tool_used', 'tool: Write', "input_match: 'a\\.test\\.ts'"];

function graderFile(path: string, lines: readonly string[]): void {
  put(path, ['---', ...lines, '---', '', 'What this grader checks.', ''].join('\n'));
}

function promptFile(path: string, body: string, frontmatter: readonly string[] = ['tags: [doing]', 'max_turns: 3']): void {
  put(path, ['---', ...frontmatter, '---', '', body].join('\n'));
}

function fixture(path: string, grader: Record<string, unknown>, pass: unknown, fail: unknown): void {
  put(path, `${JSON.stringify({ grader, pass, fail }, null, 2)}\n`);
}

const skillCall = (skill: string): unknown => ({ toolCalls: [{ name: 'Skill', input: { skill } }], lastMessage: '' });
const writeCall = (path: string): unknown => ({ toolCalls: [{ name: 'Write', input: { file_path: path } }], lastMessage: '' });

let count = 0;

// A clean evals/ tree in a fresh git repository: a doing suite with its invoke twin, a slim suite on a template with a
// scaffold script, and one fixture per grader definition.
function cleanRepo(): string {
  count += 1;
  const repo = `${root}/repo-${String(count)}`;
  const tddux = `${repo}/evals/tddux`;
  put(`${tddux}/doing-x/suite.json`, '{"backend":"plugin-eval","skill":"tddux-red","invokeTwin":"doing-x-invoke"}\n');
  promptFile(`${tddux}/doing-x/doing-x-01/prompt.md`, 'write a test.\n');
  graderFile(`${tddux}/doing-x/doing-x-01/graders/skill-fired.md`, skillFired);
  graderFile(`${tddux}/doing-x/doing-x-01/graders/wrote.md`, wrote);
  put(`${tddux}/doing-x-invoke/suite.json`, '{"backend":"plugin-eval","skill":"tddux-red"}\n');
  promptFile(`${tddux}/doing-x-invoke/doing-x-invoke-01/prompt.md`, '/tddux:tddux-red write a test.\n');
  graderFile(`${tddux}/doing-x-invoke/doing-x-invoke-01/graders/wrote.md`, wrote);
  const apply = `${repo}/evals/tddux-apply`;
  put(`${apply}/templates.json`, '{"kata": {}}\n');
  put(`${apply}/apply-x/suite.json`, '{"backend":"slim","target":"kata"}\n');
  promptFile(`${apply}/apply-x/apply-x-01/prompt.md`, 'Work in D:/tmp/kata please.\n');
  put(`${apply}/apply-x/apply-x-01/case.yaml`, 'schema_version: "1.1"\ncontext:\n  scaffold_script: scaffold.sh\n');
  put(`${apply}/apply-x/apply-x-01/scaffold.sh`, 'echo ok\n');
  graderFile(`${apply}/apply-x/apply-x-01/graders/wrote.md`, wrote);
  const fixtures = `${repo}/evals/fixtures/graders`;
  fixture(
    `${fixtures}/skill-fired-tddux-red.json`,
    { type: 'tool_used', tool: 'Skill', inputMatch: '"skill"\\s*:\\s*"(?:[\\w-]+:)?tddux-red"' },
    skillCall('tddux:tddux-red'),
    skillCall('tddux:tddux-tpp'),
  );
  fixture(
    `${fixtures}/wrote-a-test.json`,
    { type: 'tool_used', tool: 'Write', inputMatch: 'a\\.test\\.ts' },
    writeCall('D:\\tmp\\w\\a.test.ts'),
    writeCall('D:\\tmp\\w\\b.test.ts'),
  );
  spawnSync('git', ['init', '-q', repo], { windowsHide: true });

  return repo;
}

function problems(repo: string): readonly string[] {
  return lintCases(repo).problems;
}

function expectProblem(repo: string, pattern: RegExp): void {
  const found = problems(repo);
  assert.ok(
    found.some((problem) => pattern.test(problem)),
    `expected a problem matching ${String(pattern)}, got:\n${found.join('\n')}`,
  );
}

test('lintCases on a clean tree finds no problems and counts suites, cases, graders and fixtures', () => {
  const report = lintCases(cleanRepo());

  assert.deepEqual(report, { problems: [], suites: 3, cases: 3, graders: 2, fixtures: 2 });
});

test('graderKey ignores the grader name and orders the fields', () => {
  const def: GraderDef = {
    name: 'a',
    type: 'regex',
    pattern: 'x',
    flags: '',
    tool: null,
    inputMatch: null,
    min: 1,
    max: null,
    arm: null,
    target: 'last_message',
  };

  assert.equal(graderKey(def), graderKey({ ...def, name: 'b' }));
  assert.equal(
    graderKey(def),
    '{"arm":null,"flags":"","inputMatch":null,"max":null,"min":1,"pattern":"x","target":"last_message","tool":null,"type":"regex"}',
  );
});

// A key the loader refuses, or model or runs: each is a problem naming the file and the key.
const refusedKeys: ReadonlyArray<[string, string]> = [
  ['context: x', 'context'],
  ['model: claude-opus-5-5', 'model'],
  ['runs: 3', 'runs'],
];

muirTestEach(refusedKeys)('a prompt.md frontmatter line %s is a problem naming the file and the key %s', (line, key) => {
  const repo = cleanRepo();
  promptFile(`${repo}/evals/tddux/doing-x/doing-x-01/prompt.md`, 'write a test.\n', ['tags: [doing]', line]);

  expectProblem(repo, new RegExp(`doing-x-01/prompt\\.md: frontmatter key ${key}\\b`));
});

test('a case not named after its suite, and one name in two suites, are problems', () => {
  const repo = cleanRepo();
  promptFile(`${repo}/evals/tddux/doing-x/other-01/prompt.md`, 'x\n');
  expectProblem(repo, /other-01.*must start with doing-x-/);

  const twice = cleanRepo();
  put(`${twice}/evals/tddux/doing/suite.json`, '{"backend":"plugin-eval"}\n');
  promptFile(`${twice}/evals/tddux/doing/doing-x-01/prompt.md`, 'x\n');
  expectProblem(twice, /doing-x-01 is in two suites/);
});

test('a non-ASCII byte or a foreign email-shaped token is a problem naming file and line', () => {
  const ascii = cleanRepo();
  put(`${ascii}/evals/notes.md`, `ok\nsmart ${String.fromCharCode(0x2019)} quote\n`);
  expectProblem(ascii, /evals\/notes\.md:2: non-ASCII byte/);

  const email = cleanRepo();
  // Built at run time so this file holds no email-shaped token but the public contact.
  put(`${email}/evals/notes.md`, `contact larsbrinknielsen@gmail.com\nor someone${'@'}example.org\n`);
  assert.deepEqual(
    problems(email).filter((problem) => problem.includes('notes.md')),
    ['evals/notes.md:2: an email-shaped token other than the public contact'],
  );
});

muirTestEach(['C:/Users/x/file.ts', 'D:\\\\projects\\\\x', '/home/x/y', 'D:/tmpx/y', '/c/x/y', 'C:/a/d:/tmp/b'])(
  'the absolute path %s outside D:/tmp/ is a problem naming file and line',
  (path) => {
    const abs = cleanRepo();
    put(`${abs}/evals/notes.md`, `fine D:/tmp/a and D:\\\\tmp\\\\b\nbad ${path}\n`);
    assert.deepEqual(
      problems(abs).filter((problem) => problem.includes('notes.md')),
      ['evals/notes.md:2: absolute path outside D:/tmp/'],
      path,
    );
  },
);

test('an ignored file under evals/ is not read', () => {
  const repo = cleanRepo();
  put(`${repo}/.gitignore`, 'evals/results/*/runs/\n');
  put(`${repo}/evals/results/set/runs/x.json`, `${String.fromCharCode(0x2019)}\n`);

  assert.deepEqual(problems(repo), []);
});

test('a grader with no fixture, or a fixture whose pass fails or whose fail passes, is a problem naming the grader', () => {
  const missing = cleanRepo();
  rmSync(`${missing}/evals/fixtures/graders/wrote-a-test.json`);
  expectProblem(missing, /wrote .*has no fixture.*a\\\\\.test/);

  const passFails = cleanRepo();
  fixture(
    `${passFails}/evals/fixtures/graders/wrote-a-test.json`,
    { type: 'tool_used', tool: 'Write', inputMatch: 'a\\.test\\.ts' },
    writeCall('D:\\tmp\\w\\c.test.ts'),
    writeCall('D:\\tmp\\w\\b.test.ts'),
  );
  expectProblem(passFails, /wrote-a-test\.json: .*pass evidence fails/);

  const failPasses = cleanRepo();
  fixture(
    `${failPasses}/evals/fixtures/graders/wrote-a-test.json`,
    { type: 'tool_used', tool: 'Write', inputMatch: 'a\\.test\\.ts' },
    writeCall('D:\\tmp\\w\\a.test.ts'),
    writeCall('D:\\tmp\\w\\a.test.ts'),
  );
  expectProblem(failPasses, /wrote-a-test\.json: .*fail evidence passes/);
});

test('a fixture for a target: trace regex grader is graded on the trace text of its evidence', () => {
  const repo = cleanRepo();
  const traced = (path: string): unknown => ({
    toolCalls: [],
    lastMessage: '',
    trace: `${JSON.stringify({ type: 'tool_use', name: 'Write', input: { file_path: path, content: 'x' } })}\n`,
  });
  const grader = { type: 'regex', pattern: '"name":"(?:Edit|Write)","input":\\{[^{}]*?a\\.ts"', target: 'trace' };
  fixture(`${repo}/evals/fixtures/graders/wrote-a-trace.json`, grader, traced('D:\\tmp\\w\\a.ts'), traced('D:\\tmp\\w\\b.ts'));
  assert.deepEqual(problems(repo), []);

  fixture(`${repo}/evals/fixtures/graders/wrote-a-trace.json`, grader, traced('D:\\tmp\\w\\b.ts'), traced('D:\\tmp\\w\\b.ts'));
  expectProblem(repo, /wrote-a-trace\.json: the pass evidence fails/);
});

test('a natural case without its twin, a twin prompt that is not the invoke plus the body, or wrong twin graders, are problems', () => {
  const noTwin = cleanRepo();
  rmSync(`${noTwin}/evals/tddux/doing-x-invoke/doing-x-invoke-01`, { recursive: true });
  expectProblem(noTwin, /doing-x-01 has no twin doing-x-invoke-01/);

  const badPrompt = cleanRepo();
  promptFile(`${badPrompt}/evals/tddux/doing-x-invoke/doing-x-invoke-01/prompt.md`, '/tddux:tddux-red write two tests.\n');
  expectProblem(badPrompt, /doing-x-invoke-01: prompt must be "\/tddux:tddux-red " followed by the doing-x-01 prompt/);

  const keptSkill = cleanRepo();
  graderFile(`${keptSkill}/evals/tddux/doing-x-invoke/doing-x-invoke-01/graders/skill-fired.md`, skillFired);
  expectProblem(keptSkill, /doing-x-invoke-01: graders must be the doing-x-01 graders minus its tddux-red Skill graders/);

  const dropped = cleanRepo();
  rmSync(`${dropped}/evals/tddux/doing-x-invoke/doing-x-invoke-01/graders/wrote.md`);
  expectProblem(dropped, /doing-x-invoke-01: graders must be/);
});

test('a missing scaffold script and a slim suite whose target is not a template are problems', () => {
  const noScript = cleanRepo();
  rmSync(`${noScript}/evals/tddux-apply/apply-x/apply-x-01/scaffold.sh`);
  expectProblem(noScript, /apply-x-01: scaffold_script scaffold\.sh is missing/);

  const noTarget = cleanRepo();
  put(`${noTarget}/evals/tddux-apply/apply-x/suite.json`, '{"backend":"slim","target":"other"}\n');
  expectProblem(noTarget, /apply-x: target other is not in templates\.json/);
});

test('a grader naming two tools is a problem in a plugin-eval suite, where the CLI takes one tool name', () => {
  const repo = cleanRepo();
  const either = ['type: tool_used', "tool: 'Edit|Write'", "input_match: 'a\\.test\\.ts'"];
  graderFile(`${repo}/evals/tddux/doing-x/doing-x-01/graders/wrote.md`, either);
  expectProblem(repo, /doing-x-01: grader wrote names tools Edit\|Write, which only a slim suite can grade/);
});

test('a target: trace grader is a problem in a slim suite, which has no plugin-eval trace', () => {
  const repo = cleanRepo();
  graderFile(`${repo}/evals/tddux-apply/apply-x/apply-x-01/graders/wrote.md`, ['type: regex', "pattern: 'a\\.test\\.ts'", 'target: trace']);
  expectProblem(repo, /apply-x-01: grader wrote targets the trace, which only a plugin-eval suite can grade/);
});

test('an unreadable suite.json or grader is a problem, not a crash', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/tddux/doing-x/suite.json`, '{"backend":"plugin-eval","skil":"tddux-red"}\n');
  graderFile(`${repo}/evals/tddux-apply/apply-x/apply-x-01/graders/judge.md`, ['type: llm']);

  expectProblem(repo, /unknown keys skil/);
  expectProblem(repo, /judge\.md: grader type llm/);
});

test('a relative path with one-letter folders and an email domain of two letters are read as what they are', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/notes.md`, `see src/a/b and a.b/c/d\nor someone${'@'}ab.cd\n`);

  assert.deepEqual(
    problems(repo).filter((problem) => problem.includes('notes.md')),
    ['evals/notes.md:2: an email-shaped token other than the public contact'],
  );
});

const loaderKeys = [
  'schema_version',
  'name',
  'description',
  'tags',
  'plugins',
  'expected_outcome',
  'max_turns',
  'timeout_seconds',
  'allowed_tools',
  'disallowed_tools',
  'artifact_publish',
  'growthbook_overrides',
  'append_system_prompt',
  'env',
];

muirTestEach(loaderKeys)('a prompt.md may set the loader key %s', (key) => {
  const repo = cleanRepo();
  promptFile(`${repo}/evals/tddux/doing-x/doing-x-01/prompt.md`, 'write a test.\n', [key === 'tags' ? 'tags: [doing]' : `${key}: x`]);

  assert.deepEqual(problems(repo), []);
});

test('a prompt.md may leave out tags, and tags that are not a list are a problem', () => {
  const repo = cleanRepo();
  promptFile(`${repo}/evals/tddux/doing-x/doing-x-01/prompt.md`, 'write a test.\n', ['max_turns: 3']);
  assert.deepEqual(problems(repo), []);

  promptFile(`${repo}/evals/tddux/doing-x/doing-x-01/prompt.md`, 'write a test.\n', ['tags: doing']);
  assert.deepEqual(problems(repo), ['evals/tddux/doing-x/doing-x-01/prompt.md: tags must be a list']);
});

test('a prompt.md that cannot be read is a problem, and the case body reads as empty', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/tddux/doing-x/doing-x-01/prompt.md`, '---\nmax_turns: 3\n');
  put(`${repo}/evals/tddux/doing-x-invoke/doing-x-invoke-01/prompt.md`, '/tddux:tddux-red ');

  assert.deepEqual(problems(repo), ['evals/tddux/doing-x/doing-x-01/prompt.md: frontmatter has no closing --- line']);
});

// Names whose UTF-16 order (the order sort() gives) differs from their UTF-8 byte order (the order git, and libuv on
// Linux, list them in): U+1F600 sorts before U+FF61 in UTF-16 and after it in UTF-8.
const astral = String.fromCodePoint(0x1f600);
const late = String.fromCodePoint(0xff61);

test('case folders, fixtures and files are checked in sorted order, a case folder without prompt.md being a problem', () => {
  const repo = cleanRepo();

  for (const name of [late, astral]) {
    mkdirSync(`${repo}/evals/tddux/doing-x/${name}`);
    put(`${repo}/evals/fixtures/graders/${name}.json`, '[]\n');
    put(`${repo}/evals/${name}.md`, `x${String.fromCharCode(0xe9)}\n`);
  }

  const caseProblems = (name: string): string[] => [
    `evals/tddux/doing-x/${name}: case ${name} must start with doing-x- and use only a-z, 0-9 and -`,
    `evals/tddux/doing-x/${name}: case folder has no prompt.md`,
  ];

  assert.deepEqual(lintCases(repo), {
    problems: [
      ...caseProblems(astral),
      ...caseProblems(late),
      `evals/fixtures/graders/${astral}.json: must be a JSON object`,
      `evals/fixtures/graders/${late}.json: must be a JSON object`,
      `evals/${astral}.md:1: non-ASCII byte`,
      `evals/${late}.md:1: non-ASCII byte`,
    ],
    suites: 3,
    cases: 3,
    graders: 2,
    fixtures: 4,
  });
});

test('a case name with a character outside a-z, 0-9 and - at its start or end is a problem', () => {
  const repo = cleanRepo();

  for (const name of ['doing-x-A1', 'doing-x-1A']) {
    promptFile(`${repo}/evals/tddux/doing-x/${name}/prompt.md`, 'x\n');
  }

  assert.deepEqual(
    problems(repo).filter((problem) => problem.includes('must start')),
    ['doing-x-1A', 'doing-x-A1'].map((name) => `evals/tddux/doing-x/${name}: case ${name} must start with doing-x- and use only a-z, 0-9 and -`),
  );
});

test('a tree with no evals/tddux-apply folder, or a folder without suite.json among the suites, is no problem', () => {
  const repo = cleanRepo();
  rmSync(`${repo}/evals/tddux-apply`, { recursive: true });
  put(`${repo}/evals/tddux/notes/readme.md`, 'not a suite\n');

  assert.deepEqual(lintCases(repo), { problems: [], suites: 2, cases: 2, graders: 2, fixtures: 2 });
});

test('a scaffold script name outside the plain characters, and an unreadable case.yaml, are problems', () => {
  const caseDir = (repo: string): string => `${repo}/evals/tddux-apply/apply-x/apply-x-01`;

  for (const script of ['a b.sh', 'a.sh b']) {
    const repo = cleanRepo();
    put(`${caseDir(repo)}/case.yaml`, `schema_version: "1.1"\ncontext:\n  scaffold_script: ${script}\n`);
    put(`${caseDir(repo)}/${script}`, 'echo ok\n');
    assert.deepEqual(problems(repo), [`evals/tddux-apply/apply-x/apply-x-01: scaffold_script ${script} is missing from the case folder`]);
  }

  const repo = cleanRepo();
  put(`${caseDir(repo)}/case.yaml`, 'bogus: 1\n');
  assert.deepEqual(problems(repo), ['evals/tddux-apply/apply-x/apply-x-01/case.yaml: case.yaml line 1 "bogus: 1" is not a field the harness reads']);
});

test('a templates.json that is not an object names no template', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/tddux-apply/templates.json`, 'null\n');

  assert.deepEqual(problems(repo), ['evals/tddux-apply/apply-x: target kata is not in templates.json']);
});

test('a grader file that cannot be read is a problem in its own words', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/tddux-apply/apply-x/apply-x-01/graders/broken.md`, '---\ntype: regex\n');

  assert.deepEqual(problems(repo), ['frontmatter has no closing --- line']);
});

// A Skill grader a natural case gets (its input_match, or none), the pass and fail evidence of its fixture, and whether
// the invoke twin keeps it.
const twinGraders: ReadonlyArray<[string, string | null, unknown, unknown, boolean]> = [
  ['the plain skill name only', '"skill":"tddux-red"', skillCall('tddux-red'), skillCall('tddux:tddux-red'), false],
  ['the plugin-qualified name only', '"tddux:tddux-red"', skillCall('tddux:tddux-red'), skillCall('tddux-red'), false],
  ['another skill', '"tddux-tpp"', skillCall('tddux-tpp'), skillCall('tddux-red'), true],
  ['any skill', null, skillCall('tddux-red'), { toolCalls: [], lastMessage: '' }, true],
];

muirTestEach(twinGraders)('the invoke twin keeps or drops a Skill grader matching %s by whether it names the skill', (_label, inputMatch, pass, fail, kept) => {
  const repo = cleanRepo();
  const tddux = `${repo}/evals/tddux`;
  const lines = ['type: tool_used', 'tool: Skill', ...(inputMatch === null ? [] : [`input_match: '${inputMatch}'`])];
  graderFile(`${tddux}/doing-x/doing-x-01/graders/extra.md`, lines);

  if (kept) {
    graderFile(`${tddux}/doing-x-invoke/doing-x-invoke-01/graders/extra.md`, lines);
  }

  fixture(`${repo}/evals/fixtures/graders/extra.json`, { type: 'tool_used', tool: 'Skill', ...(inputMatch === null ? {} : { inputMatch }) }, pass, fail);

  assert.deepEqual(problems(repo), []);
});

test('a non-Skill grader matching the skill text stays in the invoke twin', () => {
  const repo = cleanRepo();
  const lines = ['type: tool_used', 'tool: Read', "input_match: 'tddux-red'"];
  graderFile(`${repo}/evals/tddux/doing-x/doing-x-01/graders/read.md`, lines);
  graderFile(`${repo}/evals/tddux/doing-x-invoke/doing-x-invoke-01/graders/read.md`, lines);
  fixture(
    `${repo}/evals/fixtures/graders/read.json`,
    { type: 'tool_used', tool: 'Read', inputMatch: 'tddux-red' },
    { toolCalls: [{ name: 'Read', input: { file_path: 'tddux-red/SKILL.md' } }], lastMessage: '' },
    { toolCalls: [], lastMessage: '' },
  );

  assert.deepEqual(problems(repo), []);
});

test('an invoke twin of another skill, a twin per natural case, and a twin with no natural case', () => {
  const otherSkill = cleanRepo();
  put(`${otherSkill}/evals/tddux/doing-x-invoke/suite.json`, '{"backend":"plugin-eval","skill":"tddux-tpp"}\n');
  assert.deepEqual(problems(otherSkill), [
    'evals/tddux/doing-x: invokeTwin doing-x-invoke must be a suite with the same skill, and skill must be set',
  ]);

  const two = cleanRepo();
  const tddux = `${two}/evals/tddux`;
  promptFile(`${tddux}/doing-x/doing-x-02/prompt.md`, 'write two tests.\n');
  graderFile(`${tddux}/doing-x/doing-x-02/graders/wrote.md`, wrote);
  promptFile(`${tddux}/doing-x-invoke/doing-x-invoke-02/prompt.md`, '/tddux:tddux-red write two tests.\n');
  graderFile(`${tddux}/doing-x-invoke/doing-x-invoke-02/graders/wrote.md`, wrote);
  assert.deepEqual(problems(two), []);

  rmSync(`${tddux}/doing-x/doing-x-02`, { recursive: true });
  assert.deepEqual(problems(two), ['evals/tddux/doing-x-invoke/doing-x-invoke-02: twin case has no natural case in doing-x']);
});

test('a twin grader with the natural grader name but another definition is a problem', () => {
  const repo = cleanRepo();
  graderFile(`${repo}/evals/tddux/doing-x-invoke/doing-x-invoke-01/graders/wrote.md`, ['type: tool_used', 'tool: Write', "input_match: 'b\\.test\\.ts'"]);

  assert.deepEqual(
    problems(repo).filter((problem) => problem.includes('graders must be')),
    ['evals/tddux/doing-x-invoke/doing-x-invoke-01: graders must be the doing-x-01 graders minus its tddux-red Skill graders'],
  );
});

test('a slim suite may grade a call of either of two tools, and a plugin-eval suite may grade its trace', () => {
  const repo = cleanRepo();
  const either = ['type: tool_used', "tool: 'Edit|Write'", "input_match: 'a\\.test\\.ts'"];
  graderFile(`${repo}/evals/tddux-apply/apply-x/apply-x-01/graders/wrote.md`, either);
  const traced = ['type: regex', "pattern: 'a\\.test\\.ts'", 'target: trace'];
  graderFile(`${repo}/evals/tddux/doing-x/doing-x-01/graders/traced.md`, traced);
  graderFile(`${repo}/evals/tddux/doing-x-invoke/doing-x-invoke-01/graders/traced.md`, traced);

  assert.deepEqual(
    problems(repo).filter((problem) => !problem.includes('has no fixture')),
    [],
  );
});

test('a grader definition with no fixture is reported once, at the first case that uses it', () => {
  const repo = cleanRepo();
  rmSync(`${repo}/evals/fixtures/graders/wrote-a-test.json`);
  const key = graderKey({
    name: 'wrote',
    type: 'tool_used',
    pattern: null,
    flags: '',
    tool: 'Write',
    inputMatch: 'a\\.test\\.ts',
    min: 1,
    max: null,
    arm: null,
    target: 'last_message',
  });

  assert.deepEqual(problems(repo), [`evals/tddux/doing-x/doing-x-01/graders/wrote.md: grader wrote has no fixture in evals/fixtures/graders: ${key}`]);
});

test('a tree with no fixtures folder counts no fixtures', () => {
  const repo = cleanRepo();
  rmSync(`${repo}/evals/fixtures`, { recursive: true });
  const report = lintCases(repo);

  assert.deepEqual([report.fixtures, report.problems.length, report.problems.every((problem) => problem.includes('has no fixture'))], [0, 2, true]);
});

test('each fixture is read with every grader field, and each way one can be wrong is a problem naming it', () => {
  const repo = cleanRepo();
  const dir = `${repo}/evals/fixtures/graders`;
  const none = { toolCalls: [], lastMessage: '' };
  const said = (lastMessage: string): unknown => ({ toolCalls: [], lastMessage });
  fixture(`${dir}/a-all-tool.json`, { type: 'tool_used', tool: 'Write', inputMatch: 'a\\.test\\.ts', flags: '', min: 0, max: 0, arm: 'both' }, none, writeCall('a.test.ts'));
  fixture(`${dir}/b-all-regex.json`, { type: 'regex', pattern: 'red', flags: 'i', arm: 'with-only', target: 'last_message' }, said('RED'), said('blue'));
  fixture(`${dir}/c-negative.json`, { type: 'tool_used', tool: 'Write', min: -1 }, none, none);
  put(`${dir}/d-array.json`, '[]');
  put(`${dir}/d-not-object.json`, JSON.stringify({ grader: [], pass: none, fail: none }));
  fixture(`${dir}/e-unknown.json`, { type: 'regex', pattern: 'x', weight: 1, x: 2 }, none, none);
  fixture(`${dir}/e-unknown-one.json`, { type: 'regex', pattern: 'x', weight: 1 }, none, none);
  fixture(`${dir}/f-pattern-number.json`, { type: 'regex', pattern: 3 }, none, none);
  fixture(`${dir}/g-null-pattern.json`, { type: 'regex' }, said('x'), said('y'));
  fixture(`${dir}/g-null-tool.json`, { type: 'tool_used' }, none, none);
  fixture(`${dir}/g-min-above-max.json`, { type: 'tool_used', tool: 'Write', min: 2, max: 1 }, none, none);
  fixture(`${dir}/h-trace-default.json`, { type: 'regex', pattern: '^$', target: 'trace' }, none, { ...none, trace: 'x' });
  fixture(`${dir}/i-shape.json`, { type: 'regex', pattern: 'x' }, { toolCalls: [] }, none);
  fixture(`${dir}/j-no-name.json`, { type: 'tool_used', tool: 'Write' }, writeCall('a.ts'), { toolCalls: [{ input: {} }], lastMessage: '' });
  fixture(`${dir}/k-bad-pattern.json`, { type: 'regex', pattern: '(' }, none, none);
  fixture(`${dir}/z-dup.json`, { type: 'tool_used', tool: 'Write', inputMatch: 'a\\.test\\.ts' }, writeCall('a.test.ts'), writeCall('b.test.ts'));
  put(`${dir}/README.md`, 'not a fixture\n');
  const at = (name: string, problem: string): string => `evals/fixtures/graders/${name}.json: ${problem}`;

  assert.deepEqual(lintCases(repo), {
    problems: [
      at('c-negative', 'grader.min must be a whole number of at least 0'),
      at('d-array', 'must be a JSON object'),
      at('d-not-object', 'grader must be a JSON object'),
      at('e-unknown-one', 'grader unknown keys weight'),
      at('e-unknown', 'grader unknown keys weight, x'),
      at('f-pattern-number', 'grader.pattern must be a string'),
      at('g-min-above-max', 'grader.min 2 is above max 1, so no run can pass'),
      at('g-null-pattern', 'grader.pattern is required for a regex grader'),
      at('g-null-tool', 'grader.tool is required for a tool_used grader'),
      at('i-shape', 'pass.lastMessage Invalid input: expected string, received undefined'),
      at('j-no-name', 'fail.toolCalls.0.name Invalid input: expected string, received undefined'),
      at('k-bad-pattern', 'Invalid regular expression: /(/: Unterminated group'),
      at('z-dup', 'a second fixture for one grader definition'),
    ],
    suites: 3,
    cases: 3,
    graders: 2,
    fixtures: 18,
  });
});

const checker = new URL('check-cases.ts', import.meta.url);

// The lint run as a script, with the test's environment naming the fixture repository.
function script(repo: string): { status: number | null; stdout: string } {
  const { status, stdout } = spawnSync(process.execPath, [fileURLToPath(checker)], {
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: repo },
  });

  return { status, stdout };
}

test('run as a script on a clean tree, the lint prints the OK line with its counts and exits 0', () => {
  assert.deepEqual(script(cleanRepo()), {
    status: 0,
    stdout: 'check-cases: OK - 3 suites, 3 cases, 2 grader definitions, 2 fixtures\n',
  });
});

test('run as a script on a tree with problems, the lint prints one line per problem and exits 1', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/notes.md`, `ok\nsmart ${String.fromCharCode(0x2019)} quote\n`);
  assert.deepEqual(script(repo), { status: 1, stdout: 'evals/notes.md:2: non-ASCII byte\n' });

  put(`${repo}/evals/notes.md`, `ok\nsmart ${String.fromCharCode(0x2019)} quote\nbad C:/Users/x\n`);
  assert.deepEqual(script(repo), {
    status: 1,
    stdout: 'evals/notes.md:2: non-ASCII byte\nevals/notes.md:3: absolute path outside D:/tmp/\n',
  });
});

test('imported, not run, the lint prints nothing and leaves the exit status alone', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/notes.md`, `smart ${String.fromCharCode(0x2019)} quote\n`);
  const result = spawnSync(process.execPath, ['--import', checker.href, '-e', ''], {
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: repo },
  });

  assert.deepEqual([result.status, result.stdout], [0, '']);
});
