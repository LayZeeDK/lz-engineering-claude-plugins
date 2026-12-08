import assert from 'node:assert/strict';
import { test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { readGraders, gradeRun } from './grade.ts';
import { countMatches, skillText } from './shipped-text.ts';

const root = new URL('../../', import.meta.url);

// Loop and hand-off sentences: each must stay in the shipped text exactly once.
const loopSentences: ReadonlyArray<[string, RegExp]> = [
  ['tddux-red', /before\s+the\s+next\s+step's\s+first\s+tool\s+call/g],
  ['tddux-red', /no\s+Skill\s+call\s+comes\s+between/g],
  ['tddux-red', /every\s+report\s+line\s+the\s+loop\s+wrote/g],
  ['tddux-red', /a\s+GREEN\s+line\s+that\s+a\s+later\s+step\s+undid\s+is\s+left\s+out\s+of\s+the\s+list,\s+and\s+the\s+stop\s+sentence\s+names\s+it/g],
  ['tddux-tpp', /write\s+the\s+GREEN\s+line\s+as\s+soon\s+as|as\s+soon\s+as\s+the\s+module\s+runs\s+pass/g],
  ['tddux-tpp', /load\s+the\s+tddux-refactor\s+skill[^.]*Skill\s+tool/g],
  ['tddux-refactor', /before\s+going\s+back\s+to\s+tddux-red/g],
  ['tddux-refactor', /tddux-red's\s+loop\s+paragraph/g],
  ['tddux-refactor', /tddux-tpp's\s+GREEN\s+line\s+no\s+longer\s+holds/g],
  ['tddux-coach', /when\s+that\s+ask\s+is\s+a\s+step,\s+load\s+the\s+skill\s+that\s+does\s+it/g],
  ['tddux-coach', /When\s+the\s+primary\s+ask\s+is\s+an\s+explanation[^.]*explain\s+first,\s+then\s+name\s+that\s+step/g],
];

muirTestEach(loopSentences)('%s keeps the loop sentence %s exactly once', (name, pattern) => {
  assert.equal(countMatches(skillText(name), pattern), 1);
});

const graders = readGraders(new URL('evals/tddux-apply/apply-loop/apply-loop-conjured', root).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const verdicts = (lastMessage: string): Record<string, boolean> =>
  Object.fromEntries(gradeRun(graders, { calls: [], lastMessage }).map((v) => [v.name, v.passed]));

// Example lines from the shipped skills; the tests below check each line against the skill that ships it.
const red = 'RED: applyDiscount should take ten percent off a total -- fails: AssertionError, expected 90, received NaN';
const green = 'GREEN: 5 (statement -> statements) -- records the order in the audit log before returning it passes; 4 tests green';
const refactor = 'REFACTOR: Extract Function (x2) -- tests green';

test('tddux-red ships the RED example line', () => {
  assert.equal(skillText('tddux-red').includes(red), true);
});

test('tddux-tpp ships the GREEN example line', () => {
  assert.equal(skillText('tddux-tpp').includes(green), true);
});

test('tddux-refactor ships the REFACTOR example line', () => {
  assert.equal(skillText('tddux-refactor').includes(refactor), true);
});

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
