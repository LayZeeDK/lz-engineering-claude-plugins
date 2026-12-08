import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { readGraders, gradeRun } from './grade.ts';
import { countMatches, skillText } from './shipped-text.ts';
import type { ToolCall } from './trace.ts';

const root = new URL('../../', import.meta.url);
const tppOpenStep = /Open\s+(references[/][a-z-]+\.md)\s+with\s+the\s+Read\s+tool/;

// The read steps, one where each kind of request lands (the step lists, "Doing the step", the sweep, the loop audit,
// the report line); each must stay in the shipped text exactly once.
const readSentences: ReadonlyArray<[string, RegExp]> = [
  ['tddux-tpp', /pick\s+the\s+transformation\s+from\s+the\s+list\s+in\s+references[/]transformations\.md/g],
  ['tddux-tpp', new RegExp(tppOpenStep.source, 'g')],
  ['tddux-tpp', /not\s+from\s+memory\s+or\s+from\s+this\s+skill's\s+examples/g],
  ['tddux-tpp', /references[/]transformations\.md\s+\(the\s+list\s+step\s+4\s+reads\)/g],
  ['tddux-refactor', /pick\s+the\s+refactoring\s+and\s+open\s+its\s+catalog\s+leaf\s+with\s+the\s+Read\s+tool/g],
  ['tddux-refactor', /OPEN\s+the\s+candidate\s+refactoring's\s+leaf\s+with\s+the\s+Read\s+tool/g],
  ['tddux-refactor', /open\s+its\s+catalog\s+leaf\s+with\s+the\s+Read\s+tool\s+before\s+its\s+step-4\s+verdict/g],
  ['tddux-refactor', /open\s+the\s+Replace\s+Loop\s+with\s+Pipeline\s+leaf\s+with\s+the\s+Read\s+tool/g],
  ['tddux-refactor', /catalog\s+leaf\s+you\s+opened\s+with\s+the\s+Read\s+tool\s+in\s+this\s+reply/g],
  ['tddux-refactor', /only\s+after\s+you\s+looked\s+for\s+its\s+leaf/g],
];

muirTestEach(readSentences)('%s keeps the read sentence %s exactly once', (name, pattern) => {
  assert.equal(countMatches(skillText(name), pattern), 1);
});

// A revert guard: the retired example text that handed measured eval cases their answers. It does not catch a new
// example that does the same.
const absentText: ReadonlyArray<[string, RegExp]> = [
  ['tddux-tpp', /conjured/gi],
  ['tddux-tpp', /literal\s+1\s+with\s+the\s+parameter\s+n/g],
  ['tddux-tpp', /GREEN:\s+6\s+\(unconditional\s+->\s+if\)/g],
  ['tddux-tpp', /GREEN:\s+4\s+\(constant\s+->\s+scalar\)/g],
  ['tddux-tpp', /trims?\s+the/g],
];

muirTestEach(absentText)('%s carries no %s', (name, pattern) => {
  assert.equal(countMatches(skillText(name), pattern), 0);
});

// The leaf tddux-tpp's step 4 tells the model to open, as the skill text names it.
const tppLeaf = (): string => {
  const found = tppOpenStep.exec(skillText('tddux-tpp'))?.[1];

  if (found === undefined) {
    throw new Error('tddux-tpp names no leaf to open with the Read tool');
  }

  return found;
};

const extractFunctionLeaf = (): string => 'references/refactorings-catalog/extract-function.md';

const leafCases: ReadonlyArray<[string, string, () => string]> = [
  ['evals/tddux-apply/apply-tddux-tpp/apply-tddux-tpp-conjured', 'tddux-tpp', tppLeaf],
  ['evals/tddux-apply/apply-tddux-tpp-invoke/apply-tddux-tpp-invoke-conjured', 'tddux-tpp', tppLeaf],
  ['evals/tddux/doing-tddux-tpp/doing-tddux-tpp-01', 'tddux-tpp', tppLeaf],
  ['evals/tddux/doing-tddux-tpp-invoke/doing-tddux-tpp-invoke-01', 'tddux-tpp', tppLeaf],
  ['evals/tddux-apply/apply-tddux-refactor/apply-tddux-refactor-gr4', 'tddux-refactor', extractFunctionLeaf],
  ['evals/tddux-apply/apply-tddux-refactor-invoke/apply-tddux-refactor-invoke-gr4', 'tddux-refactor', extractFunctionLeaf],
  ['evals/tddux/doing-tddux-refactor/doing-tddux-refactor-00', 'tddux-refactor', extractFunctionLeaf],
  ['evals/tddux/doing-tddux-refactor-invoke/doing-tddux-refactor-invoke-00', 'tddux-refactor', extractFunctionLeaf],
];

const call = (name: string, input: unknown): ToolCall => ({ id: 'call-1', name, input, isError: false, denied: false, exitCode: null });

muirTestEach(leafCases)('%s leaf-read passes a Read of the %s leaf and fails a wrong file, a Grep or no calls', (caseDir, name, leaf) => {
  const grader = readGraders(fileURLToPath(new URL(caseDir, root))).filter((def) => def.name === 'leaf-read');
  const slashPath = `/stage/tddux/skills/${name}/${leaf()}`;
  const path = `C:${slashPath.replaceAll('/', '\\')}`;
  const passed = (calls: readonly ToolCall[]): boolean | undefined => gradeRun(grader, { calls, lastMessage: '' })[0]?.passed;

  assert.equal(grader.length, 1);
  assert.equal(passed([call('Read', { file_path: path })]), true);
  assert.equal(passed([call('Read', { file_path: slashPath })]), true);
  assert.equal(passed([call('Read', { file_path: `C:\\stage\\tddux\\skills\\${name}\\SKILL.md` })]), false);
  assert.equal(passed([call('Read', { file_path: `C:\\stage\\tddux\\skills\\${name}\\references\\not-the-leaf.md` })]), false);
  assert.equal(passed([call('Grep', { pattern: 'x', path })]), false);
  assert.equal(passed([]), false);
});
