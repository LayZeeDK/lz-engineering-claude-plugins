import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { readGraders, gradeRun } from './grade.ts';
import type { ToolCall } from './trace.ts';

const root = new URL('../../', import.meta.url);
const skill = (name: string): string => readFileSync(new URL(`plugins/lz-tdd/skills/${name}/SKILL.md`, root), 'utf8');
const count = (text: string, pattern: RegExp): number => text.match(pattern)?.length ?? 0;
const tppOpenStep = /Open\s+(references[/][a-z-]+\.md)\s+with\s+the\s+Read\s+tool/;

// The read steps, one where each kind of request lands (the step lists, "Doing the step", the sweep, the loop audit,
// the report line); each must stay in the shipped text exactly once.
const readSentences: ReadonlyArray<[string, RegExp]> = [
  ['lz-tpp', /pick\s+the\s+transformation\s+from\s+the\s+list\s+in\s+references[/]transformations\.md/g],
  ['lz-tpp', new RegExp(tppOpenStep.source, 'g')],
  ['lz-tpp', /not\s+from\s+memory\s+or\s+from\s+this\s+skill's\s+examples/g],
  ['lz-tpp', /references[/]transformations\.md\s+\(the\s+list\s+step\s+4\s+reads\)/g],
  ['lz-refactor', /pick\s+the\s+refactoring\s+and\s+open\s+its\s+catalog\s+leaf\s+with\s+the\s+Read\s+tool/g],
  ['lz-refactor', /OPEN\s+the\s+candidate\s+refactoring's\s+leaf\s+with\s+the\s+Read\s+tool/g],
  ['lz-refactor', /open\s+its\s+catalog\s+leaf\s+with\s+the\s+Read\s+tool\s+before\s+its\s+step-4\s+verdict/g],
  ['lz-refactor', /open\s+the\s+Replace\s+Loop\s+with\s+Pipeline\s+leaf\s+with\s+the\s+Read\s+tool/g],
  ['lz-refactor', /catalog\s+leaf\s+you\s+opened\s+with\s+the\s+Read\s+tool\s+in\s+this\s+reply/g],
  ['lz-refactor', /only\s+after\s+you\s+looked\s+for\s+its\s+leaf/g],
];

for (const [name, pattern] of readSentences) {
  test(`${name} keeps the read sentence ${String(pattern.source)} exactly once`, () => {
    assert.equal(count(skill(name), pattern), 1);
  });
}

// A revert guard: the retired example text that handed measured eval cases their answers. It does not catch a new
// example that does the same.
const absentText: ReadonlyArray<[string, RegExp]> = [
  ['lz-tpp', /conjured/gi],
  ['lz-tpp', /literal\s+1\s+with\s+the\s+parameter\s+n/g],
  ['lz-tpp', /GREEN:\s+6\s+\(unconditional\s+->\s+if\)/g],
  ['lz-tpp', /GREEN:\s+4\s+\(constant\s+->\s+scalar\)/g],
  ['lz-tpp', /trims?\s+the/g],
];

for (const [name, pattern] of absentText) {
  test(`${name} carries no ${String(pattern.source)}`, () => {
    assert.equal(count(skill(name), pattern), 0);
  });
}

// The leaf lz-tpp's step 4 tells the model to open, as the skill text names it.
const tppLeaf = (): string => {
  const found = tppOpenStep.exec(skill('lz-tpp'))?.[1];

  if (found === undefined) {
    throw new Error('lz-tpp names no leaf to open with the Read tool');
  }

  return found;
};

const extractFunctionLeaf = (): string => 'references/refactorings-catalog/extract-function.md';

const leafCases: ReadonlyArray<[string, string, () => string]> = [
  ['evals/lz-tdd-apply/apply-lz-tpp/apply-lz-tpp-conjured', 'lz-tpp', tppLeaf],
  ['evals/lz-tdd-apply/apply-lz-tpp-invoke/apply-lz-tpp-invoke-conjured', 'lz-tpp', tppLeaf],
  ['evals/lz-tdd/doing-lz-tpp/doing-lz-tpp-01', 'lz-tpp', tppLeaf],
  ['evals/lz-tdd/doing-lz-tpp-invoke/doing-lz-tpp-invoke-01', 'lz-tpp', tppLeaf],
  ['evals/lz-tdd-apply/apply-lz-refactor/apply-lz-refactor-gr4', 'lz-refactor', extractFunctionLeaf],
  ['evals/lz-tdd-apply/apply-lz-refactor-invoke/apply-lz-refactor-invoke-gr4', 'lz-refactor', extractFunctionLeaf],
  ['evals/lz-tdd/doing-lz-refactor/doing-lz-refactor-00', 'lz-refactor', extractFunctionLeaf],
  ['evals/lz-tdd/doing-lz-refactor-invoke/doing-lz-refactor-invoke-00', 'lz-refactor', extractFunctionLeaf],
];

const call = (name: string, input: unknown): ToolCall => ({ id: 'call-1', name, input, isError: false, denied: false, exitCode: null });

for (const [caseDir, name, leaf] of leafCases) {
  test(`${caseDir} leaf-read passes a Read of the ${name} leaf and fails a wrong file, a Grep or no calls`, () => {
    const grader = readGraders(fileURLToPath(new URL(caseDir, root))).filter((def) => def.name === 'leaf-read');
    const slashPath = `/stage/lz-tdd/skills/${name}/${leaf()}`;
    const path = `C:${slashPath.replaceAll('/', '\\')}`;
    const passed = (calls: readonly ToolCall[]): boolean | undefined => gradeRun(grader, { calls, lastMessage: '' })[0]?.passed;

    assert.equal(grader.length, 1);
    assert.equal(passed([call('Read', { file_path: path })]), true);
    assert.equal(passed([call('Read', { file_path: slashPath })]), true);
    assert.equal(passed([call('Read', { file_path: `C:\\stage\\lz-tdd\\skills\\${name}\\SKILL.md` })]), false);
    assert.equal(passed([call('Read', { file_path: `C:\\stage\\lz-tdd\\skills\\${name}\\references\\not-the-leaf.md` })]), false);
    assert.equal(passed([call('Grep', { pattern: 'x', path })]), false);
    assert.equal(passed([]), false);
  });
}
