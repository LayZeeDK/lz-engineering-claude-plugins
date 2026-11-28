import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { doingSection, exampleLines, lintSkills } from './check-skills.ts';

const root = mkdtempSync(join(tmpdir(), 'lz-evals-check-skills-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

// The committed line-grader patterns, as the graders under evals/ hold them.
const redPattern = String.raw`RED: [^\n]+ -- fails: [^\n]+\s*$`;
const greenNoShellPattern = String.raw`GREEN: [^\n]+ -- [^\n]+ passes[^\n]*\s*$`;
const greenShellPattern = String.raw`GREEN: [^\n]+ -- [^\n]+ passes; \d+ tests green[^\n]*\s*$`;
const refactorPattern = String.raw`REFACTOR: ([^\n]+ -- tests green|none -- [^\n]+)\s*$`;

function grader(path: string, pattern: string): void {
  put(path, ['---', 'type: regex', `pattern: '${pattern}'`, '---', '', 'What this grader checks.', ''].join('\n'));
}

interface DoingSkill {
  readonly name: string;
  readonly next: string;
  readonly lines: readonly string[];
}

const doingSkills: readonly DoingSkill[] = [
  {
    name: 'lz-red',
    next: 'lz-tpp',
    lines: ['RED: adds two numbers -- fails: expected 3, received NaN', 'RED: adds two numbers -- fails: not run (no shell)'],
  },
  {
    name: 'lz-tpp',
    next: 'lz-refactor',
    lines: ['GREEN: (constant -> scalar) -- add passes; 4 tests green', 'GREEN: (constant -> scalar) -- add passes (not run: no shell)'],
  },
  {
    name: 'lz-refactor',
    next: 'lz-red',
    lines: ['REFACTOR: Extract Function -- tests green', 'REFACTOR: Extract Function -- tests not run (no shell)'],
  },
];

function doingText(skill: DoingSkill, lines: readonly string[] = skill.lines): string {
  return [
    '## Doing the step',
    '',
    `Do the step and report it. For advice only, see lz-tdd-coach. Then ${skill.next} takes the next step.`,
    '',
    '```text',
    ...lines,
    '```',
    '',
  ].join('\n');
}

const procedureText = ['## Decision procedure', '', '1. Classify the request.', ''].join('\n');

function skillText(name: string, sections: readonly string[]): string {
  return ['---', `name: ${name}`, 'description: >-', '  Does one step of TDD.', '---', '', `# ${name}: one step`, '', ...sections].join('\n');
}

function skillPath(repo: string, name: string): string {
  return `${repo}/plugins/lz-tdd/skills/${name}/SKILL.md`;
}

let count = 0;

// A clean tree: the three doing skills, each with its doing section before its decision procedure, and one line grader
// of each kind for each backend.
function cleanRepo(): string {
  count += 1;
  const repo = `${root}/repo-${String(count)}`;

  for (const skill of doingSkills) {
    put(skillPath(repo, skill.name), skillText(skill.name, [doingText(skill), procedureText]));
  }

  put(`${repo}/evals/lz-tdd/doing-x/suite.json`, '{"backend":"plugin-eval"}\n');
  grader(`${repo}/evals/lz-tdd/doing-x/doing-x-01/graders/red-line.md`, redPattern);
  grader(`${repo}/evals/lz-tdd/doing-x/doing-x-01/graders/green-line.md`, greenNoShellPattern);
  grader(`${repo}/evals/lz-tdd/doing-x/doing-x-01/graders/refactor-line.md`, refactorPattern);
  put(`${repo}/evals/lz-tdd-apply/apply-x/suite.json`, '{"backend":"slim","target":"kata"}\n');
  grader(`${repo}/evals/lz-tdd-apply/apply-x/apply-x-01/graders/red-line.md`, redPattern);
  grader(`${repo}/evals/lz-tdd-apply/apply-x/apply-x-01/graders/green-line.md`, greenShellPattern);
  grader(`${repo}/evals/lz-tdd-apply/apply-x/apply-x-01/graders/refactor-line.md`, refactorPattern);

  return repo;
}

test('a doing section whose report lines pass their graders gives no problems', () => {
  assert.deepEqual(lintSkills(cleanRepo(), ['lz-red']).problems, []);
});

test('example lines come only from fenced text blocks', () => {
  const section = [
    'RED: outside a fence -- fails: x',
    '```ts',
    'RED: in a ts block -- fails: x',
    '```',
    '  ~~~text',
    '  GREEN: in an indented text block -- f passes',
    '  plain prose',
    '  ~~~',
  ].join('\n');

  assert.deepEqual(exampleLines(section), ['GREEN: in an indented text block -- f passes']);
});

test('the doing section ends at the next level-two heading', () => {
  const text = ['# t', '## Doing the step', 'body', '### sub', 'more', '## Next', 'after'].join('\n');

  assert.equal(doingSection(text), ['body', '### sub', 'more'].join('\n'));
});

test('the report counts the skills, example lines and grader definitions it checked', () => {
  const { problems, skills, exampleLines, graders } = lintSkills(cleanRepo());

  assert.deepEqual({ problems, skills, exampleLines, graders }, { problems: [], skills: 3, exampleLines: 6, graders: 6 });
});

const red = doingSkills[0] ?? assert.fail('no lz-red fixture');

function problemsWith(sections: readonly string[]): readonly string[] {
  const repo = cleanRepo();
  put(skillPath(repo, 'lz-red'), skillText('lz-red', sections));

  return lintSkills(repo, ['lz-red']).problems;
}

test('a doing skill without a doing section gives one problem', () => {
  const problems = problemsWith([procedureText]);

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /^plugins\/lz-tdd\/skills\/lz-red\/SKILL\.md: no ## Doing the step section$/);
});

test('a doing section after the decision procedure gives one problem', () => {
  const problems = problemsWith([procedureText, doingText(red)]);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: ## Doing the step must come before ## Decision procedure']);
});

test('a doing skill without a decision procedure heading gives one problem', () => {
  const problems = problemsWith([doingText(red), '## Coach decision procedure', '']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: no ## Decision procedure heading']);
});

test('a doing section that does not name lz-tdd-coach gives one problem', () => {
  const problems = problemsWith([doingText(red).replace('lz-tdd-coach', 'the explaining skill'), procedureText]);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: ## Doing the step does not name lz-tdd-coach']);
});

test('a doing section that does not name the next skill gives one problem', () => {
  const problems = problemsWith([doingText(red).replace('lz-tpp', 'the green skill'), procedureText]);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: ## Doing the step does not name the next skill lz-tpp']);
});

const tpp = doingSkills[1] ?? assert.fail('no lz-tpp fixture');
const refactor = doingSkills[2] ?? assert.fail('no lz-refactor fixture');

function problemsOf(skill: DoingSkill, lines: readonly string[]): readonly string[] {
  const repo = cleanRepo();
  put(skillPath(repo, skill.name), skillText(skill.name, [doingText(skill, lines), procedureText]));

  return lintSkills(repo, [skill.name]).problems;
}

test('a shell-form line that fails a grader gives one problem naming the line, the grader and its case', () => {
  const line = 'GREEN: (constant -> scalar) -- add passes';
  const problems = problemsOf(tpp, [line, tpp.lines[1] ?? '']);

  assert.deepEqual(problems, [`plugins/lz-tdd/skills/lz-tpp/SKILL.md: "${line}" fails green-line.md from apply-x/apply-x-01`]);
});

test('a no-shell line is graded by the plugin-eval graders only', () => {
  const line = 'RED: adds two numbers -- not run (no shell)';
  const problems = problemsOf(red, [red.lines[0] ?? '', line]);

  assert.deepEqual(problems, [`plugins/lz-tdd/skills/lz-red/SKILL.md: "${line}" fails red-line.md from doing-x/doing-x-01`]);
});

test('a no-shell REFACTOR line that passes a plugin-eval grader gives one problem', () => {
  const line = 'REFACTOR: Extract Function (not run) -- tests green';
  const problems = problemsOf(refactor, [refactor.lines[0] ?? '', line]);

  assert.deepEqual(problems, [
    `plugins/lz-tdd/skills/lz-refactor/SKILL.md: "${line}" passes refactor-line.md from doing-x/doing-x-01, but a no-shell REFACTOR line must not claim green`,
  ]);
});

test('a doing section without a shell-form line of its own kind gives one floor problem', () => {
  const problems = problemsOf(red, [red.lines[1] ?? '', tpp.lines[0] ?? '']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: ## Doing the step shows no shell-form RED: line']);
});

test('a doing section without a no-shell line of its own kind gives one floor problem', () => {
  const problems = problemsOf(refactor, [refactor.lines[0] ?? '', red.lines[1] ?? '']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-refactor/SKILL.md: ## Doing the step shows no no-shell REFACTOR: line (one that says not run)']);
});

test('a kind with no grader for a backend gives one floor problem', () => {
  const repo = cleanRepo();
  rmSync(`${repo}/evals/lz-tdd-apply/apply-x/apply-x-01/graders/green-line.md`);

  assert.deepEqual(lintSkills(repo, ['lz-tpp']).problems, ['no green-line grader for backend slim']);
});

test('a missing doing SKILL.md gives one problem instead of a crash', () => {
  const repo = cleanRepo();
  rmSync(skillPath(repo, 'lz-tpp'));

  assert.deepEqual(lintSkills(repo, ['lz-tpp']).problems, ['plugins/lz-tdd/skills/lz-tpp/SKILL.md: missing']);
});

test('a grader the harness cannot read gives a problem naming it, never a skipped file', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/lz-tdd/doing-x/doing-x-01/graders/red-line.md`, ['---', 'type: llm', '---', ''].join('\n'));

  assert.deepEqual(lintSkills(repo, ['lz-red']).problems, [
    'evals/lz-tdd/doing-x/doing-x-01/graders/red-line.md: grader type llm is not one the harness models (regex, tool_used)',
    'no red-line grader for backend plugin-eval',
  ]);
});
