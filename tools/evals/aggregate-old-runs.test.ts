import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { aggregate } from './aggregate.ts';
import { evalsRoots } from './cases.ts';
import { renamedSkills } from './names.ts';
import { planRuns, readRunSet, writeResult, type GraderVerdict, type PlannedRun } from './run-set.ts';
import { git } from './stage.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-aggregate-old-runs-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

const opus = 'claude-opus-5-5';
const sha = '1'.repeat(40);

// A tddux skill's name before the rename, read from the alias table so no test spells it.
function oldSkill(current: string): string {
  return String(Object.entries(renamedSkills).find(([, name]) => name === current)?.[0]);
}

function writePlannedResult(run: PlannedRun, casesTree: string, verdicts: readonly GraderVerdict[]): void {
  mkdirSync(run.runDir, { recursive: true });
  writeResult(run.runDir, {
    schemaVersion: 1,
    backend: run.suite.backend,
    runSet: run.runSetName,
    arm: run.arm,
    ref: run.ref,
    pluginTree: null,
    casesTree,
    suite: run.suite.name,
    case: run.caseInfo.name,
    k: run.k,
    requestedModel: run.model,
    initModel: run.model,
    modelsUsed: [run.model],
    claudeCodeVersion: null,
    binary: 'W:/bin/claude.exe',
    startedAt: '2026-11-25T00:00:00.000Z',
    seconds: 10,
    turns: 2,
    costUsd: 0.1,
    judgeCostUsd: 0,
    tokens: { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 },
    maxTurns: false,
    graded: true,
    arms: { with: verdicts, without: run.suite.ablation === 'with-without' ? verdicts.map((verdict) => ({ ...verdict, passed: false })) : null },
  });
}

test('an old run set aggregates with the Skill graders of its recorded cases tree left out and its invoke twin paired', () => {
  const repo = `${root}/renamed-repo`;
  const suite = `doing-${oldSkill('tddux-red')}`;
  const graders = { 'skill-fired.md': '---\ntype: tool_used\ntool: Skill\n---\n', 'quiet.md': "---\ntype: regex\npattern: '^'\n---\n" };
  const writeSuite = (name: string, json: string): void => {
    mkdirSync(`${repo}/evals/tddux/${name}/${name}-01/graders`, { recursive: true });
    writeFileSync(`${repo}/evals/tddux/${name}/suite.json`, json);
    writeFileSync(`${repo}/evals/tddux/${name}/${name}-01/prompt.md`, 'Do it.\n');
    Object.entries(graders).forEach(([file, text]) => writeFileSync(`${repo}/evals/tddux/${name}/${name}-01/graders/${file}`, text));
  };
  writeSuite(suite, `{"backend":"plugin-eval","ablation":"with-without","invokeTwin":"${suite}-invoke"}`);
  writeSuite(`${suite}-invoke`, '{"backend":"plugin-eval"}');
  git(repo, ['init', '-q']);
  git(repo, ['add', '.']);
  const casesTree = `${git(repo, ['write-tree', '--prefix=evals/tddux/'])}+none`;
  rmSync(`${repo}/evals`, { recursive: true });
  writeSuite('doing-tddux-red', '{"backend":"plugin-eval","ablation":"with-without","invokeTwin":"doing-tddux-red-invoke"}');
  writeSuite('doing-tddux-red-invoke', '{"backend":"plugin-eval"}');
  const setDir = `${root}/renamed-set`;
  mkdirSync(setDir, { recursive: true });
  writeFileSync(
    `${setDir}/run-set.json`,
    JSON.stringify({ cells: [{ arm: 'head', ref: sha, models: { [opus]: 5 }, suites: [{ suite }, { suite: `${suite}-invoke` }] }] }),
  );
  const plan = planRuns(readRunSet(setDir), evalsRoots(repo));
  plan.forEach((run) =>
    writePlannedResult(run, casesTree, [
      { name: 'skill-fired', passed: true, scored: true },
      { name: 'quiet', passed: true, scored: true },
    ]),
  );
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(
    [summary.withWithout.rows.map((row) => [row.suite, row.grader, row.without.total]), summary.withWithout.verdicts.map(({ suite: name, verdict }) => [name, verdict])],
    [
      [
        [suite, 'quiet', 5],
        [`${suite}-invoke`, 'quiet', 5],
      ],
      [
        [suite, 'discriminates'],
        [`${suite}-invoke`, 'discriminates'],
      ],
    ],
  );
});
