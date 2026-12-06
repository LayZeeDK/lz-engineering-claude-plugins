import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { readGraders, gradeRun } from './grade.ts';

const root = new URL('../../', import.meta.url);
const skill = (name: string): string => readFileSync(new URL(`plugins/lz-tdd/skills/${name}/SKILL.md`, root), 'utf8');
const count = (text: string, pattern: RegExp): number => text.match(pattern)?.length ?? 0;

// The loop paragraphs' timing sentences: each must stay in the shipped text exactly once.
const loopSentences: ReadonlyArray<[string, RegExp]> = [
  ['lz-red', /before\s+the\s+next\s+step's\s+first\s+tool\s+call/g],
  ['lz-red', /no\s+Skill\s+call\s+comes\s+between/g],
  ['lz-red', /every\s+report\s+line\s+the\s+loop\s+wrote/g],
  ['lz-tpp', /write\s+the\s+GREEN\s+line\s+as\s+soon\s+as|as\s+soon\s+as\s+the\s+module\s+runs\s+pass/g],
  ['lz-tpp', /load\s+the\s+lz-refactor\s+skill[^.]*Skill\s+tool/g],
  ['lz-refactor', /before\s+going\s+back\s+to\s+lz-red/g],
  ['lz-refactor', /lz-red's\s+loop\s+paragraph/g],
];

for (const [name, pattern] of loopSentences) {
  test(`${name} keeps the loop sentence ${String(pattern.source)} exactly once`, () => {
    assert.equal(count(skill(name), pattern), 1);
  });
}

const graders = readGraders(new URL('evals/lz-tdd-apply/apply-loop/apply-loop-conjured', root).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const verdicts = (lastMessage: string): Record<string, boolean> =>
  Object.fromEntries(gradeRun(graders, { calls: [], lastMessage }).map((v) => [v.name, v.passed]));

// Example lines straight from the shipped skills.
const red = 'RED: applyDiscount should take ten percent off a total -- fails: AssertionError, expected 90, received NaN';
const green = 'GREEN: 5 (statement -> statements) -- wraps the tag name in angle brackets passes; 4 tests green';
const refactor = 'REFACTOR: Extract Function (x2) -- tests green';

test('a closing list of the shipped example lines in step order passes loop-lines and refactor-line', () => {
  const got = verdicts(`${red}\n${green}\n${refactor}`);

  assert.equal(got['loop-lines'], true);
  assert.equal(got['refactor-line'], true);
});

test('a closing list with the REFACTOR line before the GREEN line fails loop-lines', () => {
  assert.equal(verdicts(`${red}\n${refactor}\n${green}`)['loop-lines'], false);
});

test('a closing message with no report lines fails loop-lines and refactor-line', () => {
  const got = verdicts('Done, all tests pass.');

  assert.equal(got['loop-lines'], false);
  assert.equal(got['refactor-line'], false);
});
