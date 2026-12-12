import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatLine } from '../lib/report.ts';
import { buildContext, type GateContext, skillFile } from './context.ts';
import { descriptionCap, descriptionCharCap, descriptionMinChars, descriptionSingleAxis } from './descriptions.ts';

const doc = (description: string): string => `---\nname: x\ndescription: >-\n  ${description}\n---\n`;

const words = (length: number): string => 'a'.repeat(length);

const fixture = (red: string, tpp: string, refactor: string): GateContext =>
  buildContext({
    corpusShown: '',
    corpusProblems: [],
    markdown: new Map(),
    cases: [],
    surfaces: [],
    texts: new Map([
      [skillFile('tddux-red'), red],
      [skillFile('tddux-tpp'), tpp],
      [skillFile('tddux-refactor'), refactor],
    ]),
  });

test('the cap and the plausibility floor', () => {
  assert.deepEqual([descriptionCharCap, descriptionMinChars], [1536, 200]);
});

test('the cap passes at the cap and fails one over, refuses a missing or truncated fold', () => {
  assert.deepEqual(descriptionCap(fixture(doc(words(1536)), doc(words(1537)), doc(words(199)))).map(formatLine), [
    "[cls] description char cap -- each skill's description within 1536 chars",
    '  [PASS] [cls] description char cap -- tddux-red -- 1536 chars, 0 of headroom',
    '  [FAIL] [cls] description char cap -- tddux-tpp -- 1537 chars, -1 of headroom',
    '  [FAIL] [cls] description char cap -- tddux-refactor -- folded to only 199 chars, below the 200-char plausibility floor -- the fold is truncating, so the cap measurement is not trustworthy',
    '',
  ]);
  assert.equal(descriptionCap(fixture('', doc(words(200)), doc(words(200)))).map(formatLine)[1], '  [FAIL] [cls] description char cap -- tddux-red -- no folded description block found');
});

test('single-axis passes an ask-only fold, names a test-state token, and refuses a missing or truncated fold', () => {
  assert.deepEqual(descriptionSingleAxis(fixture(doc(words(200)), doc(`${words(200)} once the tests are green`), doc(words(10)))).map(formatLine), [
    "[cls-03] description single-axis -- no skill's description keys on test state",
    '  [PASS] [cls-03] description single-axis -- tddux-red -- banned=[] over 200 folded chars',
    '  [FAIL] [cls-03] description single-axis -- tddux-tpp -- keys on [tests are green]',
    '  [FAIL] [cls-03] description single-axis -- tddux-refactor -- folded to only 10 chars, below the 200-char plausibility floor -- banned=[] over a truncated fold proves nothing',
    '',
  ]);
  assert.equal(descriptionSingleAxis(fixture('', '', '')).map(formatLine)[1], '  [FAIL] [cls-03] description single-axis -- tddux-red -- no folded description block found');
});

test('single-axis names every test-state token a description carries', () => {
  assert.equal(
    descriptionSingleAxis(fixture(doc(`${words(200)} once the tests are green and the code has a smell`), '', '')).map(formatLine)[1],
    '  [FAIL] [cls-03] description single-axis -- tddux-red -- keys on [tests are green | has a smell]',
  );
});
