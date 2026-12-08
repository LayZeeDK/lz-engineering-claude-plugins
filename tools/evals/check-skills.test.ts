import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { doingSection, exampleLines, explainBullet, lintSkills, skillDescription } from './check-skills.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-check-skills-')).replaceAll('\\', '/');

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
    name: 'tddux-red',
    next: 'tddux-tpp',
    lines: ['RED: adds two numbers -- fails: expected 3, received NaN', 'RED: adds two numbers -- fails: not run (no shell)'],
  },
  {
    name: 'tddux-tpp',
    next: 'tddux-refactor',
    lines: ['GREEN: (constant -> scalar) -- add passes; 4 tests green', 'GREEN: (constant -> scalar) -- add passes (not run: no shell)'],
  },
  {
    name: 'tddux-refactor',
    next: 'tddux-red',
    lines: ['REFACTOR: Extract Function -- tests green', 'REFACTOR: Extract Function -- tests not run (no shell)'],
  },
];

// The Explain-mode bullet carries the hand-off phrase wrapped across two lines; the Doing section points to it.
const explainBulletText = [
  '- Explain mode: an ask to explain the step, as a definition rather than as',
  '  which one fits the code, goes to the explaining skill.',
].join('\n');
const pointerText = 'An ask to explain goes where the Explain-mode bullet above sends it.';

function doingText(skill: DoingSkill, lines: readonly string[] = skill.lines): string {
  return [
    '## Two modes',
    '',
    '- Doing mode: do the step.',
    explainBulletText,
    '',
    '## Doing the step',
    '',
    `Do the step and report it. ${pointerText} For advice only, see tddux-coach. Then ${skill.next} takes the next step.`,
    '',
    '```text',
    ...lines,
    '```',
    '',
  ].join('\n');
}

const procedureText = ['## Decision procedure', '', '1. Classify the request.', ''].join('\n');

// The tddux-refactor and tddux-coach descriptions carry the hand-off phrase, on a line before the rest of the text.
const handOffLine = '  An ask as a definition rather than as which one fits the code goes to tddux-coach.';
const handOffSkills = ['tddux-refactor', 'tddux-coach'];

function skillText(name: string, sections: readonly string[]): string {
  const handOff = handOffSkills.includes(name) ? [handOffLine] : [];

  return ['---', `name: ${name}`, 'description: >-', ...handOff, '  Does one step of TDD.', '---', '', `# ${name}: one step`, '', ...sections].join('\n');
}

function skillPath(repo: string, name: string): string {
  return `${repo}/plugins/tddux/skills/${name}/SKILL.md`;
}

const coachLinks = [
  '- [Choosing the next test](../tddux-red/references/test-selection.md)',
  '- [The transformations](${CLAUDE_PLUGIN_ROOT}/skills/tddux-tpp/references/transformations.md)',
  '- [Smells](../tddux-refactor/references/smells.md#long-function)',
];

function coachText(links: readonly string[] = coachLinks): string {
  return skillText('tddux-coach', ['Explains a step of TDD on request.', '', ...links, '']);
}

let count = 0;

// A clean tree: the three doing skills, each with its doing section before its decision procedure, tddux-coach linking
// one reference of each, and one line grader of each kind for each backend.
function cleanRepo(): string {
  count += 1;
  const repo = `${root}/repo-${String(count)}`;

  for (const skill of doingSkills) {
    put(skillPath(repo, skill.name), skillText(skill.name, [doingText(skill), procedureText]));
  }

  put(skillPath(repo, 'tddux-coach'), coachText());
  put(`${repo}/plugins/tddux/skills/tddux-red/references/test-selection.md`, '# Test selection\n');
  put(`${repo}/plugins/tddux/skills/tddux-tpp/references/transformations.md`, '# Transformations\n');
  put(`${repo}/plugins/tddux/skills/tddux-refactor/references/smells.md`, '# Smells\n');

  put(`${repo}/evals/tddux/doing-x/suite.json`, '{"backend":"plugin-eval"}\n');
  grader(`${repo}/evals/tddux/doing-x/doing-x-01/graders/red-line.md`, redPattern);
  grader(`${repo}/evals/tddux/doing-x/doing-x-01/graders/green-line.md`, greenNoShellPattern);
  grader(`${repo}/evals/tddux/doing-x/doing-x-01/graders/refactor-line.md`, refactorPattern);
  put(`${repo}/evals/tddux-apply/apply-x/suite.json`, '{"backend":"slim","target":"kata"}\n');
  grader(`${repo}/evals/tddux-apply/apply-x/apply-x-01/graders/red-line.md`, redPattern);
  grader(`${repo}/evals/tddux-apply/apply-x/apply-x-01/graders/green-line.md`, greenShellPattern);
  grader(`${repo}/evals/tddux-apply/apply-x/apply-x-01/graders/refactor-line.md`, refactorPattern);

  return repo;
}

test('a doing section whose report lines pass their graders gives no problems', () => {
  assert.deepEqual(lintSkills(cleanRepo(), ['tddux-red']).problems, []);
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

  assert.deepEqual({ problems, skills, exampleLines, graders }, { problems: [], skills: 4, exampleLines: 6, graders: 6 });
});

const red = doingSkills[0] ?? assert.fail('no tddux-red fixture');

function problemsWith(sections: readonly string[]): readonly string[] {
  const repo = cleanRepo();
  put(skillPath(repo, 'tddux-red'), skillText('tddux-red', sections));

  return lintSkills(repo, ['tddux-red']).problems;
}

test('a doing skill without a doing section gives one problem', () => {
  const problems = problemsWith([procedureText]);

  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? '', /^plugins\/tddux\/skills\/tddux-red\/SKILL\.md: no ## Doing the step section$/);
});

test('a doing section after the decision procedure gives one problem', () => {
  const problems = problemsWith([procedureText, doingText(red)]);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md: ## Doing the step must come before ## Decision procedure']);
});

test('a doing skill with two doing sections gives one problem', () => {
  const problems = problemsWith([doingText(red), doingText(red), procedureText]);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md: 2 ## Doing the step sections, expected one']);
});

test('a doing skill without a decision procedure heading gives one problem', () => {
  const problems = problemsWith([doingText(red), '## Old decision procedure', '']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md: no ## Decision procedure heading']);
});

test('a doing section that does not name tddux-coach gives one problem', () => {
  const problems = problemsWith([doingText(red).replace('tddux-coach', 'the explaining skill'), procedureText]);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md: ## Doing the step does not name tddux-coach']);
});

test('a doing section that does not name the next skill gives one problem', () => {
  const problems = problemsWith([doingText(red).replace('tddux-tpp', 'the green skill'), procedureText]);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md: ## Doing the step does not name the next skill tddux-tpp']);
});

const redPath = 'plugins/tddux/skills/tddux-red/SKILL.md';

test('the Explain-mode bullet runs to the next bullet or heading, whitespace folded', () => {
  const text = ['## Two modes', '', '- Doing mode: do it.', '- Explain mode: one', '  two', '- Other: three', '## Next'].join('\n');

  assert.equal(explainBullet(text), '- Explain mode: one two');
  assert.equal(explainBullet(['## Other', '- Explain mode: x', '## Two modes', '- Doing mode: y'].join('\n')), null);
});

test('the Explain-mode bullet ends at a blank line or a lower heading, so a later paragraph is not part of it', () => {
  assert.equal(explainBullet(['## Two modes', '- Explain mode: one', '  two', '', 'A paragraph after the list.'].join('\n')), '- Explain mode: one two');
  assert.equal(explainBullet(['## Two modes', '- Explain mode: one', '### Notes', 'three'].join('\n')), '- Explain mode: one');
});

test('a Two modes section without an Explain-mode bullet gives one problem', () => {
  const problems = problemsWith([doingText(red).replace(`${explainBulletText}\n`, ''), procedureText]);

  assert.deepEqual(problems, [`${redPath}: ## Two modes has no Explain-mode bullet`]);
});

test('an Explain-mode bullet without the hand-off phrase gives one problem', () => {
  const bullet = '- Explain mode: an ask to explain the step goes to the explaining skill.';
  const problems = problemsWith([doingText(red).replace(explainBulletText, bullet), procedureText]);

  assert.deepEqual(problems, [`${redPath}: Explain-mode bullet lacks the hand-off phrase`]);
});

test('a doing section that restates the hand-off rule gives one problem, by the phrase or by "is or means"', () => {
  const restated = 'An ask about what a test is or\n  means goes to tddux-coach.';
  const byWords = problemsWith([doingText(red).replace(pointerText, `${pointerText} ${restated}`), procedureText]);
  const byPhrase = problemsWith([
    doingText(red).replace(pointerText, `${pointerText} Explaining as a definition rather than as which one fits the code goes there.`),
    procedureText,
  ]);
  const problem = `${redPath}: ## Doing the step restates the hand-off rule; point to the Explain-mode bullet`;

  assert.deepEqual(byWords, [problem]);
  assert.deepEqual(byPhrase, [problem]);
});

muirTestEach(['An ask about what one Is or\n  Means goes to tddux-coach.', 'Explaining As A Definition Rather Than As Which One Fits The Code goes there.'])(
  'a doing section that restates the hand-off rule in other capitals as %j gives the same problem',
  (restated) => {
    const problem = `${redPath}: ## Doing the step restates the hand-off rule; point to the Explain-mode bullet`;

    assert.deepEqual(problemsWith([doingText(red).replace(pointerText, `${pointerText} ${restated}`), procedureText]), [problem]);
  },
);

test('a doing section that does not point to the Explain-mode bullet gives one problem', () => {
  const problems = problemsWith([doingText(red).replace(pointerText, 'An ask to explain goes elsewhere.'), procedureText]);

  assert.deepEqual(problems, [`${redPath}: ## Doing the step does not point to the Explain-mode bullet`]);
});

test('the shipped skills state the hand-off once, point to it, and carry it in the tddux-refactor and coach descriptions', () => {
  const repo = join(import.meta.dirname, '..', '..').replaceAll('\\', '/');
  const handOff = lintSkills(repo).problems.filter((problem) => /Explain-mode|hand-off/.test(problem));

  assert.deepEqual(handOff, []);
});

function withoutHandOff(name: string): (repo: string) => void {
  return (repo) => {
    const path = skillPath(repo, name);
    put(path, readFileSync(path, 'utf8').replace(`${handOffLine}\n`, ''));
  };
}

test('a tddux-refactor description without the hand-off phrase gives one problem', () => {
  const problems = problemsAfter(withoutHandOff('tddux-refactor'), ['tddux-refactor']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-refactor/SKILL.md: description lacks the hand-off phrase']);
});

test('a coach description without the hand-off phrase gives one problem', () => {
  const problems = problemsAfter(withoutHandOff('tddux-coach'), ['tddux-coach']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-coach/SKILL.md: description lacks the hand-off phrase']);
});

test('the tddux-red and tddux-tpp descriptions need not carry the hand-off phrase', async (t) => {
  const repo = cleanRepo();

  await muirTestEach(['tddux-red', 'tddux-tpp'])('the %s description is the clean repo one', { parent: t }, (name) => {
    assert.equal(skillDescription(readFileSync(skillPath(repo, name), 'utf8')), 'Does one step of TDD.');
  });

  assert.deepEqual(lintSkills(repo, ['tddux-red', 'tddux-tpp']).problems, []);
});

const tpp = doingSkills[1] ?? assert.fail('no tddux-tpp fixture');
const refactor = doingSkills[2] ?? assert.fail('no tddux-refactor fixture');

function problemsOf(skill: DoingSkill, lines: readonly string[]): readonly string[] {
  const repo = cleanRepo();
  put(skillPath(repo, skill.name), skillText(skill.name, [doingText(skill, lines), procedureText]));

  return lintSkills(repo, [skill.name]).problems;
}

test('a shell-form line that fails a grader gives one problem naming the line, the grader and its case', () => {
  const line = 'GREEN: (constant -> scalar) -- add passes';
  const problems = problemsOf(tpp, [line, tpp.lines[1] ?? '']);

  assert.deepEqual(problems, [`plugins/tddux/skills/tddux-tpp/SKILL.md: "${line}" fails green-line.md from apply-x/apply-x-01`]);
});

test('a no-shell line is graded by the plugin-eval graders only', () => {
  const line = 'RED: adds two numbers -- not run (no shell)';
  const problems = problemsOf(red, [red.lines[0] ?? '', line]);

  assert.deepEqual(problems, [`plugins/tddux/skills/tddux-red/SKILL.md: "${line}" fails red-line.md from doing-x/doing-x-01`]);
});

test('a no-shell REFACTOR line that passes a plugin-eval grader gives one problem', () => {
  const line = 'REFACTOR: Extract Function (not run) -- tests green';
  const problems = problemsOf(refactor, [refactor.lines[0] ?? '', line]);

  assert.deepEqual(problems, [
    `plugins/tddux/skills/tddux-refactor/SKILL.md: "${line}" passes refactor-line.md from doing-x/doing-x-01, but a no-shell REFACTOR line must not claim green`,
  ]);
});

test('a doing section without a shell-form line of its own kind gives one floor problem', () => {
  const problems = problemsOf(red, [red.lines[1] ?? '', tpp.lines[0] ?? '']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md: ## Doing the step shows no shell-form RED: line']);
});

test('a doing section without a no-shell line of its own kind gives one floor problem', () => {
  const problems = problemsOf(refactor, [refactor.lines[0] ?? '', red.lines[1] ?? '']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-refactor/SKILL.md: ## Doing the step shows no no-shell REFACTOR: line (one that says not run)']);
});

test('a shell-form line that says not running does not count as the no-shell line', () => {
  const problems = problemsOf(red, [red.lines[0] ?? '', 'RED: rejects a stopped job -- fails: job is not running']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md: ## Doing the step shows no no-shell RED: line (one that says not run)']);
});

test('a kind with no grader for a backend gives one floor problem', () => {
  const repo = cleanRepo();
  rmSync(`${repo}/evals/tddux-apply/apply-x/apply-x-01/graders/green-line.md`);

  assert.deepEqual(lintSkills(repo, ['tddux-tpp']).problems, ['no green-line grader for backend slim']);
});

test('a missing doing SKILL.md gives one problem instead of a crash', () => {
  const repo = cleanRepo();
  rmSync(skillPath(repo, 'tddux-tpp'));

  assert.deepEqual(lintSkills(repo, ['tddux-tpp']).problems, ['plugins/tddux/skills/tddux-tpp/SKILL.md: missing']);
});

function problemsAfter(change: (repo: string) => void, only?: readonly string[]): readonly string[] {
  const repo = cleanRepo();
  change(repo);

  return lintSkills(repo, only).problems;
}

test('a doing SKILL.md line that says coach outside tddux-coach gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'tddux-red'), skillText('tddux-red', [doingText(red), procedureText, 'Coaching stays with tddux-coach.', '']));
  }, ['tddux-red']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md:28: coach outside tddux-coach: Coaching stays with tddux-coach.']);
});

test('a doing SKILL.md that says undo without forbidding git gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'tddux-tpp'), skillText('tddux-tpp', [doingText(tpp), procedureText, 'When a test turns red, undo the change.', '']));
  }, ['tddux-tpp']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-tpp/SKILL.md: says undo but not "never undo through git"']);
});

test('a doing SKILL.md that says revert with git checkout and no ban gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'tddux-tpp'), skillText('tddux-tpp', [doingText(tpp), procedureText, 'Revert the change with git checkout.', '']));
  }, ['tddux-tpp']);

  assert.deepEqual(problems, [
    'plugins/tddux/skills/tddux-tpp/SKILL.md: says undo but not "never undo through git"',
    'plugins/tddux/skills/tddux-tpp/SKILL.md: names "git checkout" outside the ban on undoing through git',
  ]);
});

test('a doing SKILL.md that forbids git yet tells the agent to run git restore gives one problem', () => {
  const problems = problemsAfter((repo) => {
    const rule = 'Undo the change. Never undo through git. Then run git restore on the file.';
    put(skillPath(repo, 'tddux-tpp'), skillText('tddux-tpp', [doingText(tpp), procedureText, rule, '']));
  }, ['tddux-tpp']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-tpp/SKILL.md: names "git restore" outside the ban on undoing through git']);
});

test('a doing SKILL.md that says undo and forbids git, wrapped across lines, gives no problem', () => {
  const problems = problemsAfter((repo) => {
    const rule = 'When a test turns red, undo the change. Never undo\n  through git.';
    put(skillPath(repo, 'tddux-tpp'), skillText('tddux-tpp', [doingText(tpp), procedureText, rule, '']));
  }, ['tddux-tpp']);

  assert.deepEqual(problems, []);
});

test('a stance phrase wrapped across lines in a doing skill reference gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(`${repo}/plugins/tddux/skills/tddux-tpp/references/notes.md`, '# Notes\n\nShow, don\'t\n  drive.\n');
  }, ['tddux-tpp']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-tpp/references/notes.md: stance phrase "show, don\'t drive"']);
});

test('a stance phrase in a plugin-wide reference gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(`${repo}/plugins/tddux/references/loop.md`, '# Loop\n\nIn Reference mode, answer.\n');
  }, ['tddux-red']);

  assert.deepEqual(problems, ['plugins/tddux/references/loop.md: stance phrase "reference mode"']);
});

test('a description over 1536 folded characters gives one problem naming its length', () => {
  const problems = problemsAfter((repo) => {
    const long = `  ${'a'.repeat(800)}\n\n  ${'b'.repeat(736)}`;
    put(skillPath(repo, 'tddux-red'), skillText('tddux-red', [doingText(red), procedureText]).replace('  Does one step of TDD.', long));
  }, ['tddux-red']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md: description is 1537 chars (cap 1536)']);
});

test('a SKILL.md without a description gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'tddux-red'), skillText('tddux-red', [doingText(red), procedureText]).replace('description: >-\n  Does one step of TDD.\n', ''));
  }, ['tddux-red']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-red/SKILL.md: no description']);
});

test('a one-line description is read as it stands and a folded one is joined with single spaces', () => {
  assert.equal(skillDescription('---\nname: x\ndescription: Does one thing.\n---\n'), 'Does one thing.');
  assert.equal(skillDescription('---\ndescription: >-\n  one\n\n  two\nname: x\n---\n'), 'one two');
  assert.equal(skillDescription('no frontmatter'), null);
});

test('a description of exactly 1536 characters gives no problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'tddux-red'), skillText('tddux-red', [doingText(red), procedureText]).replace('  Does one step of TDD.', `  ${'d'.repeat(1536)}`));
  }, ['tddux-red']);

  assert.deepEqual(problems, []);
});

const refusal = 'when_to_use is not supported; put trigger text in the description';

muirTestEach([' Use it now.', ' >-\n  Use it now.', '', ' ""'])('a when_to_use key with the value %j gives one problem that refuses it', (value) => {
  const problems = problemsAfter((repo) => {
    const text = skillText('tddux-red', [doingText(red), procedureText]);
    put(skillPath(repo, 'tddux-red'), text.replace('  Does one step of TDD.', `  Does one step of TDD.\nwhen_to_use:${value}`));
  }, ['tddux-red']);

  assert.deepEqual(problems, [`plugins/tddux/skills/tddux-red/SKILL.md: ${refusal}`]);
});

muirTestEach(['when_to_use :', '"when_to_use":', "'when_to_use':"])('a when_to_use key spelled %j gives one problem that refuses it', (key) => {
  const problems = problemsAfter((repo) => {
    const text = skillText('tddux-red', [doingText(red), procedureText]);
    put(skillPath(repo, 'tddux-red'), text.replace('  Does one step of TDD.', `  Does one step of TDD.\n${key} Use it now.`));
  }, ['tddux-red']);

  assert.deepEqual(problems, [`plugins/tddux/skills/tddux-red/SKILL.md: ${refusal}`]);
});

test('a missing tddux-coach gives exactly one problem', () => {
  const problems = problemsAfter((repo) => {
    rmSync(skillPath(repo, 'tddux-coach'));
  }, ['tddux-coach']);

  assert.deepEqual(problems, ['plugins/tddux/skills/tddux-coach/SKILL.md: missing']);
});

function coachProblems(text: string): readonly string[] {
  return problemsAfter((repo) => {
    put(skillPath(repo, 'tddux-coach'), text);
  }, ['tddux-coach']);
}

const coachPath = 'plugins/tddux/skills/tddux-coach/SKILL.md';

test('a coach with a when_to_use key gives one problem that refuses it', () => {
  const problems = coachProblems(coachText().replace(/^name: tddux-coach$/m, 'name: tddux-coach\nwhen_to_use: Use it now.'));

  assert.deepEqual(problems, [`${coachPath}: ${refusal}`]);
});

test('a coach description one character over 1536 gives one problem naming its length', () => {
  // The hand-off line and its joining space count toward the description.
  const problems = coachProblems(coachText().replace('  Does one step of TDD.', `  ${'e'.repeat(1537 - handOffLine.trim().length - 1)}`));

  assert.deepEqual(problems, [`${coachPath}: description is 1537 chars (cap 1536)`]);
});

test('a coach whose frontmatter name is not tddux-coach gives one problem', () => {
  const problems = coachProblems(coachText().replace('name: tddux-coach', 'name: tddux-explain'));

  assert.deepEqual(problems, [`${coachPath}: frontmatter name must be tddux-coach`]);
});

function coachSaying(sentence: string): readonly string[] {
  return coachProblems(coachText().replace('Explains a step of TDD on request.', sentence));
}

test('a non-ASCII byte in a coach file gives one problem', () => {
  assert.deepEqual(coachSaying(`A caf${String.fromCharCode(0xe9)} example.`), [`${coachPath}:10: non-ASCII byte`]);
});

test('an email-shaped token other than the public contact in a coach file gives one problem', () => {
  // Built at run time so this file holds no email-shaped token but the public contact.
  const problems = coachSaying(`Write to larsbrinknielsen@gmail.com or someone${'@'}example.org.`);

  assert.deepEqual(problems, [`${coachPath}:10: an email-shaped token other than the public contact`]);
});

test('a double-quoted run of 120 characters in a coach file gives one problem, and one of 119 none', () => {
  assert.deepEqual(coachSaying(`He said "${'q'.repeat(119)}".`), []);
  assert.deepEqual(coachSaying(`He said "${'q'.repeat(120)}".`), [`${coachPath}:10: a double-quoted run of 120 characters or more`]);
});

test('a coach link that does not resolve to a file gives one problem', () => {
  const relative = coachProblems(coachText([...coachLinks, '- [Gone](../tddux-red/references/gone.md)']));
  const rooted = coachProblems(coachText([...coachLinks, 'Read `${CLAUDE_PLUGIN_ROOT}/references/gone.md` first.']));

  assert.deepEqual(relative, [`${coachPath}:15: link ../tddux-red/references/gone.md does not resolve to a file in plugins/tddux/`]);
  assert.deepEqual(rooted, [`${coachPath}:15: link \${CLAUDE_PLUGIN_ROOT}/references/gone.md does not resolve to a file in plugins/tddux/`]);
});

test('a coach that links no file in a doing skill references tree gives one floor problem per tree', () => {
  const problems = coachProblems(coachText(coachLinks.slice(0, 1)));

  assert.deepEqual(problems, [
    `${coachPath}: links no file in plugins/tddux/skills/tddux-tpp/references/`,
    `${coachPath}: links no file in plugins/tddux/skills/tddux-refactor/references/`,
  ]);
});

test('a skill filter checks only the named skills and the graders of their kinds', () => {
  const repo = cleanRepo();
  put(skillPath(repo, 'tddux-red'), skillText('tddux-red', [procedureText, 'The coach says.']));
  rmSync(`${repo}/evals/tddux-apply/apply-x/apply-x-01/graders/red-line.md`);
  rmSync(skillPath(repo, 'tddux-coach'));
  const { problems, skills, exampleLines: lines, graders } = lintSkills(repo, ['tddux-tpp']);

  assert.deepEqual({ problems, skills, lines, graders }, { problems: [], skills: 1, lines: 2, graders: 2 });
});

muirTestEach([1, 2])('a doing section that does not name the next skill of doing skill %i gives one problem', (index) => {
  const skill = doingSkills[index] ?? assert.fail(`no doing skill ${String(index)}`);
  const repo = cleanRepo();
  put(skillPath(repo, skill.name), skillText(skill.name, [doingText(skill).replace(`Then ${skill.next}`, 'Then the next skill'), procedureText]));

  assert.deepEqual(lintSkills(repo, [skill.name]).problems, [`plugins/tddux/skills/${skill.name}/SKILL.md: ## Doing the step does not name the next skill ${skill.next}`]);
});

test('a report line of another step in a doing section is not graded as its own', () => {
  assert.deepEqual(problemsOf(tpp, [...tpp.lines, red.lines[0] ?? '']), []);
});

test('a SKILL.md with CRLF line endings reads as one with LF endings', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'tddux-red'), skillText('tddux-red', [doingText(red), procedureText]).replaceAll('\n', '\r\n'));
  }, ['tddux-red']);

  assert.deepEqual(problems, []);
});

test('a doing heading with trailing spaces starts the section, and the last section runs to the end of the text', () => {
  assert.equal(doingSection(['# t', '## Doing the step  ', 'body', 'last'].join('\n')), ['body', 'last'].join('\n'));
});

muirTestEach([
  ['# x\n- Explain mode: y', null],
  [['## Two modes', '- Explain mode: one', 'two  '].join('\n'), '- Explain mode: one two'],
  [['## Two modes', '- Explain mode: one', '   ', 'three'].join('\n'), '- Explain mode: one'],
])('the Explain-mode bullet of %j is %j', (text, expected) => {
  assert.equal(explainBullet(text), expected);
});

muirTestEach([
  ['---\n---\ndescription: x\n---\n', null],
  ['intro\ndescription: y\n---\n', null],
  ['---\ndescription: y\n', null],
  ['---\nname: x\n---\ndescription: body\n', null],
  ['---\ndescription: first\nname: x\n---\n', 'first'],
  ['---\ndescription: ""\n---\n', null],
  ["---\ndescription: ''\n---\n", null],
  ['---\ndescription: x >\n---\n', 'x >'],
  ['---\ndescription: > one\n---\n', '> one'],
  ['---\ndescription: >\n  one\n  two\n---\n', 'one two'],
  ['---\ndescription: |\n  a\n---\n', 'a'],
  ['---\ndescription: >-\n  one\n   \n  two\n---\n', 'one two'],
  ['---\ndescription: >-\nname: x\n---\n', null],
])('the description of %j is %j', (text, expected) => {
  assert.equal(skillDescription(text), expected);
});

test('when_to_use inside a description line is no when_to_use key', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'tddux-red'), skillText('tddux-red', [doingText(red), procedureText]).replace('  Does one step of TDD.', '  Does one step; when_to_use: is no key here.'));
  }, ['tddux-red']);

  assert.deepEqual(problems, []);
});

muirTestEach([
  ['x ```text\nRED: a -- fails: b\n```', []],
  ['```text\n~~~\nRED: a -- fails: b\n```', ['RED: a -- fails: b']],
  ['```text\n```\nRED: out -- fails: b', []],
  ['```text\nsay RED: x\n```', []],
])('the example lines of %j are %j', (section, expected) => {
  assert.deepEqual(exampleLines(section), expected);
});

test('line graders are read suite by suite and case by case in name order', () => {
  const repo = cleanRepo();
  const extra = [2, 3, 4, 5, 6].map((index) => `doing-y${String(index)}`);

  // Made last name first, so a listing in the order the folders were made is not name order.
  for (const [index, suite] of [...extra.entries()].reverse()) {
    put(`${repo}/evals/tddux/${suite}/suite.json`, '{"backend":"plugin-eval"}\n');
    grader(`${repo}/evals/tddux/${suite}/${suite}-01/graders/red-line.md`, `RED: never ${String(index)}`);
  }

  const failing = (line: string): string[] => extra.map((suite) => `${redPath}: "${line}" fails red-line.md from ${suite}/${suite}-01`);

  assert.deepEqual(lintSkills(repo, ['tddux-red']).problems, [...failing(red.lines[0] ?? ''), ...failing(red.lines[1] ?? '')]);
});

test('a missing evals root, a folder without a suite.json and a non-Markdown stance phrase are not problems', () => {
  const repo = cleanRepo();
  rmSync(`${repo}/evals/tddux-apply`, { recursive: true });
  put(`${repo}/evals/tddux/notes/readme.md`, '# Notes\n');
  put(`${repo}/plugins/tddux/skills/tddux-red/references/notes.txt`, 'coach mode\n');

  assert.deepEqual(lintSkills(repo, ['tddux-red']).problems, ['no red-line grader for backend slim']);
});

test('a grader repeated in a later case is counted once and named by its first case', () => {
  const repo = cleanRepo();
  grader(`${repo}/evals/tddux/doing-x/doing-x-02/graders/red-line.md`, redPattern);
  const line = 'RED: adds two numbers';
  put(skillPath(repo, 'tddux-red'), skillText('tddux-red', [doingText(red, [line, red.lines[1] ?? '']), procedureText]));
  const { problems, graders } = lintSkills(repo, ['tddux-red']);

  assert.deepEqual({ problems, graders }, {
    problems: [`${redPath}: "${line}" fails red-line.md from doing-x/doing-x-01`, `${redPath}: "${line}" fails red-line.md from apply-x/apply-x-01`],
    graders: 2,
  });
});

test('a coach-only check does not scan the plugin-wide references for stance phrases', () => {
  const problems = problemsAfter((repo) => {
    put(`${repo}/plugins/tddux/references/loop.md`, '# Loop\n\nIn Reference mode, answer.\n');
  }, ['tddux-coach']);

  assert.deepEqual(problems, []);
});

test('a doing skill that is missing or has no doing section grades no example line', () => {
  const missing = cleanRepo();
  rmSync(skillPath(missing, 'tddux-tpp'));
  const sectionless = cleanRepo();
  put(skillPath(sectionless, 'tddux-red'), skillText('tddux-red', [procedureText]));

  assert.deepEqual([lintSkills(missing, ['tddux-tpp']).exampleLines, lintSkills(sectionless, ['tddux-red']).exampleLines], [0, 0]);
});

test('a coach line outside tddux-coach is quoted trimmed', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'tddux-red'), skillText('tddux-red', [doingText(red), procedureText, '  Coaching stays with tddux-coach.', '']));
  }, ['tddux-red']);

  assert.deepEqual(problems, [`${redPath}:28: coach outside tddux-coach: Coaching stays with tddux-coach.`]);
});

test('a decision procedure heading on the first line, before the doing section, is out of order', () => {
  const repo = cleanRepo();
  put(skillPath(repo, 'tddux-red'), [procedureText, doingText(red)].join('\n'));

  assert.deepEqual(lintSkills(repo, ['tddux-red']).problems, [
    `${redPath}: no description`,
    `${redPath}: ## Doing the step must come before ## Decision procedure`,
  ]);
});

muirTestEach([
  'Write to larsbrinknielsen@gmail.com.',
  '- [Top](#top)',
  '- [Site](https://example.org)',
])('a coach line %j gives no problem', (line) => {
  assert.deepEqual(coachProblems(coachText([...coachLinks, line])), []);
});

test('a coach link into a doing skill references tree that names no file does not count as linking that tree', () => {
  const problems = coachProblems(coachText(['- [Gone](../tddux-red/references/gone.md)', ...coachLinks.slice(1)]));

  assert.deepEqual(problems, [
    `${coachPath}:12: link ../tddux-red/references/gone.md does not resolve to a file in plugins/tddux/`,
    `${coachPath}: links no file in plugins/tddux/skills/tddux-red/references/`,
  ]);
});

test('a link in a coach file that is not Markdown is not resolved', () => {
  const problems = problemsAfter((repo) => {
    put(`${repo}/plugins/tddux/skills/tddux-coach/notes.txt`, '[Gone](gone.md)\n');
  }, ['tddux-coach']);

  assert.deepEqual(problems, []);
});

muirTestEach(['../gone:x.md', '../../../../outside.md'])('a coach link %s that names no file in the plugin gives one problem', (link) => {
  const problems = problemsAfter((repo) => {
    put(`${repo}/outside.md`, '# Outside\n');
    put(skillPath(repo, 'tddux-coach'), coachText([...coachLinks, `- [Away](${link})`]));
  }, ['tddux-coach']);

  assert.deepEqual(problems, [`${coachPath}:15: link ${link} does not resolve to a file in plugins/tddux/`]);
});

test('a grader folder that is a file gives the read error as the file system words it', () => {
  const repo = cleanRepo();
  const graders = `${repo}/evals/tddux/doing-x/doing-x-01/graders`;
  rmSync(graders, { recursive: true });
  put(graders, 'x');
  const error = ((): unknown => {
    try {
      readdirSync(graders);
    } catch (thrown) {
      return thrown;
    }

    return null;
  })();

  assert.ok(error instanceof Error);
  assert.deepEqual(lintSkills(repo, ['tddux-red']).problems, [error.message, 'no red-line grader for backend plugin-eval']);
});

test('a suite.json that does not parse is named with the parse error in its own words, backslash included', () => {
  const repo = cleanRepo();
  const text = String.fromCharCode(92);
  put(`${repo}/evals/tddux/broken/suite.json`, text);
  const error = ((): unknown => {
    try {
      JSON.parse(text);
    } catch (thrown) {
      return thrown;
    }

    return null;
  })();

  assert.ok(error instanceof Error);
  assert.deepEqual(lintSkills(repo, ['tddux-red']).problems, [`evals/tddux/broken/suite.json is not valid JSON: ${error.message}`]);
});

// The check run as a script on the named repository, with the test's environment.
function script(repo: string, args: readonly string[] = []): { status: number | null; stdout: string; stderr: string } {
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(import.meta.dirname, 'check-skills.ts'), ...args], {
    cwd: repo,
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: repo },
  });

  return { status, stdout, stderr };
}

const usage = 'usage: node tools/evals/check-skills.ts [skill...]\n  skills: tddux-red, tddux-tpp, tddux-refactor, tddux-coach; none checks all\n';

muirTestEach(['nope', 'tddux-red nope'])('the command line with the skill names %j prints the usage line and exits 2', (args) => {
  assert.deepEqual(script(cleanRepo(), args.split(' ')), { status: 2, stdout: '', stderr: usage });
});

test('the command line on a clean repository prints the OK line with the counts and exits 0', () => {
  assert.deepEqual(script(cleanRepo()), { status: 0, stdout: 'check-skills: OK - 4 skills, 6 example lines, 6 grader definitions\n', stderr: '' });
});

test('the command line with skill names checks only those skills', () => {
  assert.deepEqual(script(cleanRepo(), ['tddux-tpp', 'tddux-coach']), {
    status: 0,
    stdout: 'check-skills: OK - 2 skills, 2 example lines, 2 grader definitions\n',
    stderr: '',
  });
});

test('the command line with one skill name checks only that skill', () => {
  assert.deepEqual(script(cleanRepo(), ['tddux-coach']), { status: 0, stdout: 'check-skills: OK - 1 skills, 0 example lines, 0 grader definitions\n', stderr: '' });
});

test('the command line with one problem prints it and exits 1', () => {
  const repo = cleanRepo();
  rmSync(skillPath(repo, 'tddux-coach'));

  assert.deepEqual(script(repo), { status: 1, stdout: 'plugins/tddux/skills/tddux-coach/SKILL.md: missing\n', stderr: '' });
});

test('the command line prints each problem on its own line and exits 1', () => {
  const repo = cleanRepo();
  rmSync(skillPath(repo, 'tddux-tpp'));
  rmSync(skillPath(repo, 'tddux-coach'));

  assert.deepEqual(script(repo), {
    status: 1,
    stdout: 'plugins/tddux/skills/tddux-tpp/SKILL.md: missing\nplugins/tddux/skills/tddux-coach/SKILL.md: missing\n',
    stderr: '',
  });
});

test('imported, not run, the check prints nothing and leaves the exit status alone', () => {
  const repo = cleanRepo();
  rmSync(skillPath(repo, 'tddux-coach'));
  const result = spawnSync(process.execPath, ['--import', new URL('check-skills.ts', import.meta.url).href, '-e', ''], {
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: repo },
  });

  assert.deepEqual([result.status, result.stdout], [0, '']);
});

test('a coach-only check reads no grader, so an unreadable one changes nothing', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/tddux/doing-x/doing-x-01/graders/red-line.md`, ['---', 'type: llm', '---', ''].join('\n'));

  assert.deepEqual(lintSkills(repo, ['tddux-coach']).problems, []);
});

test('a grader the harness cannot read gives a problem naming it, never a skipped file', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/tddux/doing-x/doing-x-01/graders/red-line.md`, ['---', 'type: llm', '---', ''].join('\n'));

  assert.deepEqual(lintSkills(repo, ['tddux-red']).problems, [
    'evals/tddux/doing-x/doing-x-01/graders/red-line.md: grader type llm is not one the harness models (regex, tool_used)',
    'no red-line grader for backend plugin-eval',
  ]);
});
