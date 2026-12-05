import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { doingSection, exampleLines, explainBullet, lintSkills, skillDescription, skillWhenToUse } from './check-skills.ts';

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
    `Do the step and report it. ${pointerText} For advice only, see lz-tdd-coach. Then ${skill.next} takes the next step.`,
    '',
    '```text',
    ...lines,
    '```',
    '',
  ].join('\n');
}

const procedureText = ['## Decision procedure', '', '1. Classify the request.', ''].join('\n');

// The lz-refactor and lz-tdd-coach descriptions carry the hand-off phrase, on a line before the rest of the text.
const handOffLine = '  An ask as a definition rather than as which one fits the code goes to lz-tdd-coach.';
const handOffSkills = ['lz-refactor', 'lz-tdd-coach'];

function skillText(name: string, sections: readonly string[]): string {
  const handOff = handOffSkills.includes(name) ? [handOffLine] : [];

  return ['---', `name: ${name}`, 'description: >-', ...handOff, '  Does one step of TDD.', '---', '', `# ${name}: one step`, '', ...sections].join('\n');
}

function skillPath(repo: string, name: string): string {
  return `${repo}/plugins/lz-tdd/skills/${name}/SKILL.md`;
}

const coachLinks = [
  '- [Choosing the next test](../lz-red/references/test-selection.md)',
  '- [The transformations](${CLAUDE_PLUGIN_ROOT}/skills/lz-tpp/references/transformations.md)',
  '- [Smells](../lz-refactor/references/smells.md#long-function)',
];

function coachText(links: readonly string[] = coachLinks): string {
  return skillText('lz-tdd-coach', ['Explains a step of TDD on request.', '', ...links, '']);
}

let count = 0;

// A clean tree: the three doing skills, each with its doing section before its decision procedure, lz-tdd-coach linking
// one reference of each, and one line grader of each kind for each backend.
function cleanRepo(): string {
  count += 1;
  const repo = `${root}/repo-${String(count)}`;

  for (const skill of doingSkills) {
    put(skillPath(repo, skill.name), skillText(skill.name, [doingText(skill), procedureText]));
  }

  put(skillPath(repo, 'lz-tdd-coach'), coachText());
  put(`${repo}/plugins/lz-tdd/skills/lz-red/references/test-selection.md`, '# Test selection\n');
  put(`${repo}/plugins/lz-tdd/skills/lz-tpp/references/transformations.md`, '# Transformations\n');
  put(`${repo}/plugins/lz-tdd/skills/lz-refactor/references/smells.md`, '# Smells\n');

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

  assert.deepEqual({ problems, skills, exampleLines, graders }, { problems: [], skills: 4, exampleLines: 6, graders: 6 });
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

test('a doing skill with two doing sections gives one problem', () => {
  const problems = problemsWith([doingText(red), doingText(red), procedureText]);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: 2 ## Doing the step sections, expected one']);
});

test('a doing skill without a decision procedure heading gives one problem', () => {
  const problems = problemsWith([doingText(red), '## Old decision procedure', '']);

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

const redPath = 'plugins/lz-tdd/skills/lz-red/SKILL.md';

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
  const restated = 'An ask about what a test is or\n  means goes to lz-tdd-coach.';
  const byWords = problemsWith([doingText(red).replace(pointerText, `${pointerText} ${restated}`), procedureText]);
  const byPhrase = problemsWith([
    doingText(red).replace(pointerText, `${pointerText} Explaining as a definition rather than as which one fits the code goes there.`),
    procedureText,
  ]);
  const problem = `${redPath}: ## Doing the step restates the hand-off rule; point to the Explain-mode bullet`;

  assert.deepEqual(byWords, [problem]);
  assert.deepEqual(byPhrase, [problem]);
});

test('a doing section that restates the hand-off rule in other capitals gives the same problem', () => {
  const problem = `${redPath}: ## Doing the step restates the hand-off rule; point to the Explain-mode bullet`;

  for (const restated of ['An ask about what one Is or\n  Means goes to lz-tdd-coach.', 'Explaining As A Definition Rather Than As Which One Fits The Code goes there.']) {
    assert.deepEqual(problemsWith([doingText(red).replace(pointerText, `${pointerText} ${restated}`), procedureText]), [problem]);
  }
});

test('a doing section that does not point to the Explain-mode bullet gives one problem', () => {
  const problems = problemsWith([doingText(red).replace(pointerText, 'An ask to explain goes elsewhere.'), procedureText]);

  assert.deepEqual(problems, [`${redPath}: ## Doing the step does not point to the Explain-mode bullet`]);
});

test('the shipped skills state the hand-off once, point to it, and carry it in the lz-refactor and coach descriptions', () => {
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

test('an lz-refactor description without the hand-off phrase gives one problem', () => {
  const problems = problemsAfter(withoutHandOff('lz-refactor'), ['lz-refactor']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-refactor/SKILL.md: description lacks the hand-off phrase']);
});

test('a coach description without the hand-off phrase gives one problem', () => {
  const problems = problemsAfter(withoutHandOff('lz-tdd-coach'), ['lz-tdd-coach']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md: description lacks the hand-off phrase']);
});

test('the lz-red and lz-tpp descriptions need not carry the hand-off phrase', () => {
  const repo = cleanRepo();

  for (const name of ['lz-red', 'lz-tpp']) {
    assert.equal(skillDescription(readFileSync(skillPath(repo, name), 'utf8')), 'Does one step of TDD.');
  }

  assert.deepEqual(lintSkills(repo, ['lz-red', 'lz-tpp']).problems, []);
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

test('a shell-form line that says not running does not count as the no-shell line', () => {
  const problems = problemsOf(red, [red.lines[0] ?? '', 'RED: rejects a stopped job -- fails: job is not running']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: ## Doing the step shows no no-shell RED: line (one that says not run)']);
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

function problemsAfter(change: (repo: string) => void, only?: readonly string[]): readonly string[] {
  const repo = cleanRepo();
  change(repo);

  return lintSkills(repo, only).problems;
}

test('a doing SKILL.md line that says coach outside lz-tdd-coach gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'lz-red'), skillText('lz-red', [doingText(red), procedureText, 'Coaching stays with lz-tdd-coach.', '']));
  }, ['lz-red']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md:28: coach outside lz-tdd-coach: Coaching stays with lz-tdd-coach.']);
});

test('a doing SKILL.md that says undo without forbidding git gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'lz-tpp'), skillText('lz-tpp', [doingText(tpp), procedureText, 'When a test turns red, undo the change.', '']));
  }, ['lz-tpp']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-tpp/SKILL.md: says undo but not "never undo through git"']);
});

test('a doing SKILL.md that says revert with git checkout and no ban gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'lz-tpp'), skillText('lz-tpp', [doingText(tpp), procedureText, 'Revert the change with git checkout.', '']));
  }, ['lz-tpp']);

  assert.deepEqual(problems, [
    'plugins/lz-tdd/skills/lz-tpp/SKILL.md: says undo but not "never undo through git"',
    'plugins/lz-tdd/skills/lz-tpp/SKILL.md: names "git checkout" outside the ban on undoing through git',
  ]);
});

test('a doing SKILL.md that forbids git yet tells the agent to run git restore gives one problem', () => {
  const problems = problemsAfter((repo) => {
    const rule = 'Undo the change. Never undo through git. Then run git restore on the file.';
    put(skillPath(repo, 'lz-tpp'), skillText('lz-tpp', [doingText(tpp), procedureText, rule, '']));
  }, ['lz-tpp']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-tpp/SKILL.md: names "git restore" outside the ban on undoing through git']);
});

test('a doing SKILL.md that says undo and forbids git, wrapped across lines, gives no problem', () => {
  const problems = problemsAfter((repo) => {
    const rule = 'When a test turns red, undo the change. Never undo\n  through git.';
    put(skillPath(repo, 'lz-tpp'), skillText('lz-tpp', [doingText(tpp), procedureText, rule, '']));
  }, ['lz-tpp']);

  assert.deepEqual(problems, []);
});

test('a stance phrase wrapped across lines in a doing skill reference gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(`${repo}/plugins/lz-tdd/skills/lz-tpp/references/notes.md`, '# Notes\n\nShow, don\'t\n  drive.\n');
  }, ['lz-tpp']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-tpp/references/notes.md: stance phrase "show, don\'t drive"']);
});

test('a stance phrase in a plugin-wide reference gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(`${repo}/plugins/lz-tdd/references/loop.md`, '# Loop\n\nIn Reference mode, answer.\n');
  }, ['lz-red']);

  assert.deepEqual(problems, ['plugins/lz-tdd/references/loop.md: stance phrase "reference mode"']);
});

test('a description over 1536 folded characters gives one problem naming its length', () => {
  const problems = problemsAfter((repo) => {
    const long = `  ${'a'.repeat(800)}\n\n  ${'b'.repeat(736)}`;
    put(skillPath(repo, 'lz-red'), skillText('lz-red', [doingText(red), procedureText]).replace('  Does one step of TDD.', long));
  }, ['lz-red']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: description is 1537 chars (cap 1536)']);
});

test('a SKILL.md without a description gives one problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'lz-red'), skillText('lz-red', [doingText(red), procedureText]).replace('description: >-\n  Does one step of TDD.\n', ''));
  }, ['lz-red']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: no description']);
});

test('a one-line description is read as it stands and a folded one is joined with single spaces', () => {
  assert.equal(skillDescription('---\nname: x\ndescription: Does one thing.\n---\n'), 'Does one thing.');
  assert.equal(skillDescription('---\ndescription: >-\n  one\n\n  two\nname: x\n---\n'), 'one two');
  assert.equal(skillDescription('no frontmatter'), null);
});

test('when_to_use is read like the description: one line as it stands, a block folded, null when absent', () => {
  assert.equal(skillWhenToUse('---\nname: x\nwhen_to_use: Use it now.\n---\n'), 'Use it now.');
  assert.equal(skillWhenToUse('---\ndescription: d\nwhen_to_use: >-\n  one\n\n  two\nname: x\n---\n'), 'one two');
  assert.equal(skillWhenToUse('---\nname: x\ndescription: d\n---\n'), null);
});

// A SKILL.md whose folded description has the given length, followed by a `when_to_use: >-` block of the given text.
function withListing(text: string, descriptionLength: number, whenToUse: string): string {
  return text.replace('  Does one step of TDD.', `  ${'d'.repeat(descriptionLength)}\nwhen_to_use: >-\n${whenToUse}`);
}

test('a description plus when_to_use over 1536 characters gives one problem naming both parts', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'lz-red'), withListing(skillText('lz-red', [doingText(red), procedureText]), 1500, `  ${'w'.repeat(40)}`));
  }, ['lz-red']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: description plus when_to_use is 1541 chars (cap 1536)']);
});

test('a description plus when_to_use under 1536 characters gives no problem', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'lz-red'), withListing(skillText('lz-red', [doingText(red), procedureText]), 1400, `  ${'w'.repeat(100)}`));
  }, ['lz-red']);

  assert.deepEqual(problems, []);
});

test('a 1512-character description plus a 30-character when_to_use gives one problem naming 1543', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'lz-red'), withListing(skillText('lz-red', [doingText(red), procedureText]), 1512, `  ${'w'.repeat(30)}`));
  }, ['lz-red']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: description plus when_to_use is 1543 chars (cap 1536)']);
});

test('a when_to_use key with no text gives one problem, never a skip', () => {
  const problems = problemsAfter((repo) => {
    put(skillPath(repo, 'lz-red'), withListing(skillText('lz-red', [doingText(red), procedureText]), 100, ''));
  }, ['lz-red']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: when_to_use is empty']);
});

test('a quoted empty when_to_use ("" or \'\') reads as empty and gives the empty problem', () => {
  for (const quoted of ['""', "''"]) {
    assert.equal(skillWhenToUse(`---\nname: x\nwhen_to_use: ${quoted}\n---\n`), null);
    const problems = problemsAfter((repo) => {
      const text = skillText('lz-red', [doingText(red), procedureText]);
      put(skillPath(repo, 'lz-red'), text.replace('  Does one step of TDD.', `  Does one step of TDD.\nwhen_to_use: ${quoted}`));
    }, ['lz-red']);

    assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-red/SKILL.md: when_to_use is empty']);
  }
});

test('a missing lz-tdd-coach gives exactly one problem', () => {
  const problems = problemsAfter((repo) => {
    rmSync(skillPath(repo, 'lz-tdd-coach'));
  }, ['lz-tdd-coach']);

  assert.deepEqual(problems, ['plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md: missing']);
});

function coachProblems(text: string): readonly string[] {
  return problemsAfter((repo) => {
    put(skillPath(repo, 'lz-tdd-coach'), text);
  }, ['lz-tdd-coach']);
}

const coachPath = 'plugins/lz-tdd/skills/lz-tdd-coach/SKILL.md';

test('a coach whose description plus when_to_use is over 1536 characters gives one problem', () => {
  // The hand-off line and its joining space count toward the description.
  const problems = coachProblems(withListing(coachText(), 1500 - handOffLine.trim().length - 1, `  ${'w'.repeat(40)}`));

  assert.deepEqual(problems, [`${coachPath}: description plus when_to_use is 1541 chars (cap 1536)`]);
});

test('a coach whose frontmatter name is not lz-tdd-coach gives one problem', () => {
  const problems = coachProblems(coachText().replace('name: lz-tdd-coach', 'name: lz-tdd-explain'));

  assert.deepEqual(problems, [`${coachPath}: frontmatter name must be lz-tdd-coach`]);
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
  const relative = coachProblems(coachText([...coachLinks, '- [Gone](../lz-red/references/gone.md)']));
  const rooted = coachProblems(coachText([...coachLinks, 'Read `${CLAUDE_PLUGIN_ROOT}/references/gone.md` first.']));

  assert.deepEqual(relative, [`${coachPath}:15: link ../lz-red/references/gone.md does not resolve to a file in plugins/lz-tdd/`]);
  assert.deepEqual(rooted, [`${coachPath}:15: link \${CLAUDE_PLUGIN_ROOT}/references/gone.md does not resolve to a file in plugins/lz-tdd/`]);
});

test('a coach that links no file in a doing skill references tree gives one floor problem per tree', () => {
  const problems = coachProblems(coachText(coachLinks.slice(0, 1)));

  assert.deepEqual(problems, [
    `${coachPath}: links no file in plugins/lz-tdd/skills/lz-tpp/references/`,
    `${coachPath}: links no file in plugins/lz-tdd/skills/lz-refactor/references/`,
  ]);
});

test('a skill filter checks only the named skills and the graders of their kinds', () => {
  const repo = cleanRepo();
  put(skillPath(repo, 'lz-red'), skillText('lz-red', [procedureText, 'The coach says.']));
  rmSync(`${repo}/evals/lz-tdd-apply/apply-x/apply-x-01/graders/red-line.md`);
  rmSync(skillPath(repo, 'lz-tdd-coach'));
  const { problems, skills, exampleLines: lines, graders } = lintSkills(repo, ['lz-tpp']);

  assert.deepEqual({ problems, skills, lines, graders }, { problems: [], skills: 1, lines: 2, graders: 2 });
});

test('the command line with an unknown skill name prints the usage line and exits 2', () => {
  const run = spawnSync(process.execPath, [join(import.meta.dirname, 'check-skills.ts'), 'nope'], {
    encoding: 'utf8',
    env: { ...process.env, LZ_EVAL_REPO: cleanRepo() },
    windowsHide: true,
  });

  assert.equal(run.status, 2);
  assert.match(run.stderr, /^usage: node tools\/evals\/check-skills\.ts \[skill\.\.\.\]/m);
});

test('a coach-only check reads no grader, so an unreadable one changes nothing', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/lz-tdd/doing-x/doing-x-01/graders/red-line.md`, ['---', 'type: llm', '---', ''].join('\n'));

  assert.deepEqual(lintSkills(repo, ['lz-tdd-coach']).problems, []);
});

test('a grader the harness cannot read gives a problem naming it, never a skipped file', () => {
  const repo = cleanRepo();
  put(`${repo}/evals/lz-tdd/doing-x/doing-x-01/graders/red-line.md`, ['---', 'type: llm', '---', ''].join('\n'));

  assert.deepEqual(lintSkills(repo, ['lz-red']).problems, [
    'evals/lz-tdd/doing-x/doing-x-01/graders/red-line.md: grader type llm is not one the harness models (regex, tool_used)',
    'no red-line grader for backend plugin-eval',
  ]);
});
