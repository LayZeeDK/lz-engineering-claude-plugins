import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { aggregate, mergeRecheck, overlaps, readResultFacts, recheckCases, renderResults, wilson, type GraderCount, type Summary } from './aggregate.ts';
import { evalsRoots, type Suite } from './cases.ts';
import { renamedSkills } from './names.ts';
import { planRuns, readRunSet, writeResult, type GraderVerdict, type PlannedRun, type RecordedCell } from './run-set.ts';
import { git } from './stage.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-aggregate-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

const sonnet = 'claude-sonnet-5-5';
const opus = 'claude-opus-5-5';

interface RunSpec {
  readonly model: string;
  readonly caseName: string;
  readonly verdicts: readonly (readonly [string, boolean])[];
  readonly tags?: readonly string[];
  readonly casesTree?: string | null;
  readonly binary?: string;
  readonly written?: boolean;
}

// Writes one result.json per spec (k counts up per model and case) and gives back the plan that names them.
function runSet(name: string, specs: readonly RunSpec[]): { setDir: string; plan: PlannedRun[] } {
  const setDir = `${root}/${name}`;
  const counter = new Map<string, number>();
  const plan = specs.map((spec): PlannedRun => {
    const key = `${spec.model}/${spec.caseName}`;
    const k = (counter.get(key) ?? 0) + 1;
    counter.set(key, k);
    const runDir = `${setDir}/head/${spec.model}/${spec.caseName}/run-${String(k)}`;
    const run: PlannedRun = {
      runDir,
      runSetName: name,
      arm: 'head',
      ref: '0'.repeat(40),
      model: spec.model,
      suite: {
        name: 'trigger-x',
        dir: 'W:/repo/evals/tddux/trigger-x',
        backend: 'plugin-eval',
        ablation: 'none',
        allowTools: [],
        scaffold: false,
        heavy: false,
        allow: null,
        timeoutMinutes: 15,
        invokeTwin: null,
        target: null,
        skill: null,
      },
      caseInfo: { name: spec.caseName, dir: `W:/repo/evals/tddux/trigger-x/${spec.caseName}`, tags: spec.tags ?? [], body: '' },
      recorded: { suite: 'trigger-x', case: spec.caseName },
      k,
    };

    if (spec.written !== false) {
      mkdirSync(runDir, { recursive: true });
      writeResult(runDir, {
        schemaVersion: 1,
        backend: 'plugin-eval',
        runSet: name,
        arm: 'head',
        ref: run.ref,
        pluginTree: null,
        casesTree: spec.casesTree ?? null,
        suite: 'trigger-x',
        case: spec.caseName,
        k,
        requestedModel: spec.model,
        initModel: spec.model,
        modelsUsed: [spec.model],
        claudeCodeVersion: '2.1.327',
        binary: spec.binary ?? 'W:/bin/claude.exe',
        startedAt: '2026-11-25T00:00:00.000Z',
        seconds: 10,
        turns: 2,
        costUsd: 0.1,
        judgeCostUsd: 0.02,
        tokens: { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 },
        maxTurns: false,
        graded: true,
        arms: { with: spec.verdicts.map(([grader, passed]) => ({ name: grader, passed, scored: true })), without: null },
      });
    }

    return run;
  });

  return { setDir, plan };
}

function runs(model: string, caseName: string, outcomes: readonly boolean[], tags: readonly string[] = []): RunSpec[] {
  return outcomes.map((passed) => ({ model, caseName, tags, verdicts: [['skill-fired', passed]] }));
}

const round = (value: number): number => Math.round(value * 1000) / 1000;

test('wilson gives the 95% interval of a pass rate', () => {
  assert.deepEqual(
    [wilson(13, 13), wilson(0, 0), wilson(3, 3), wilson(0, 5)].map(([low, high]) => [round(low), round(high)]),
    [
      [0.772, 1],
      [0, 1],
      [0.439, 1],
      [0, 0.434],
    ],
  );
});

test('overlaps counts intervals that touch at either end as overlapping, and apart ones on either side as not', () => {
  assert.deepEqual(
    [
      overlaps([0, 0.5], [0.5, 1]),
      overlaps([0.5, 1], [0, 0.5]),
      overlaps([0, 0.4], [0.5, 1]),
      overlaps([0.5, 1], [0, 0.4]),
    ],
    [true, true, false, false],
  );
});

// The general formula gives 0.9999999999999999 at 10/10 and 3.5e-18 at 0/69.
muirTestEach([1, 3, 5, 6, 10, 15, 25, 40, 69])('wilson reaches exactly 1 at n/n and exactly 0 at 0/n for n = %i', (n) => {
  assert.equal(wilson(n, n)[1], 1, `wilson(${String(n)}, ${String(n)}) upper`);
  assert.equal(wilson(0, n)[0], 0, `wilson(0, ${String(n)}) lower`);
});

test('a 10/10 or 0/10 reproduction of a 10/10 or 0/10 record reads inside', () => {
  const recorded = (passed: number): RecordedCell => ({
    label: `recorded ${String(passed)}/10`,
    cell: 'head',
    model: sonnet,
    suite: 'trigger-x',
    tags: [passed === 10 ? 'all' : 'none'],
    grader: 'skill-fired',
    unit: 'run',
    passed,
    total: 10,
  });
  const { setDir, plan } = runSet('record-ends', [
    ...runs(sonnet, 'trigger-x-01', Array.from({ length: 10 }, () => true), ['all']),
    ...runs(sonnet, 'trigger-x-02', Array.from({ length: 10 }, () => false), ['none']),
  ]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [recorded(10), recorded(0)] });

  assert.deepEqual(
    summary.comparisons.map(({ interval, reproduced, inside }) => [interval[0] === 0, interval[1] === 1, reproduced.passed, reproduced.total, inside]),
    [
      [false, true, 10, 10, true],
      [true, false, 0, 10, true],
    ],
  );
});

test('recheckCases lists a case that passes on Sonnet and fails on Opus with fewer than 5 Opus runs', () => {
  const { setDir, plan } = runSet('recheck', [
    ...runs(sonnet, 'trigger-x-01', [true, true, true, false, true]),
    ...runs(opus, 'trigger-x-01', [false, true, false]),
    ...runs(sonnet, 'trigger-x-02', [true, true, true]),
    ...runs(opus, 'trigger-x-02', [true, true, false]),
    ...runs(sonnet, 'trigger-x-03', [false, false, true]),
    ...runs(opus, 'trigger-x-03', [false, false, false]),
    ...runs(sonnet, 'trigger-x-04', [true, true]),
    ...runs(opus, 'trigger-x-04', [false, false, false, false, true]),
  ]);

  assert.deepEqual(recheckCases(aggregate(setDir, plan, { allowStub: false, record: [] })), {
    [`head/${opus}/trigger-x-01`]: 5,
  });
});

test('mergeRecheck never lowers a count recheck.json already holds and adds every newly listed case', () => {
  const before = { [`head/${opus}/trigger-x-01`]: 7, [`head/${opus}/trigger-x-02`]: 3, [`head/${opus}/trigger-x-03`]: 5 };
  const listed = { [`head/${opus}/trigger-x-01`]: 5, [`head/${opus}/trigger-x-02`]: 5, [`head/${opus}/trigger-x-04`]: 5 };

  assert.deepEqual(mergeRecheck(before, listed), {
    [`head/${opus}/trigger-x-01`]: 7,
    [`head/${opus}/trigger-x-02`]: 5,
    [`head/${opus}/trigger-x-03`]: 5,
    [`head/${opus}/trigger-x-04`]: 5,
  });
});

test('a recorded cell reports the reproduced k/m and whether it lies inside the recorded Wilson interval', () => {
  const { setDir, plan } = runSet('record', [
    ...runs(sonnet, 'trigger-x-01', [true, true, false], ['b']),
    ...runs(sonnet, 'trigger-x-02', [true, false], ['b']),
    ...runs(sonnet, 'trigger-x-03', [false, false], []),
  ]);
  const recorded = (unit: RecordedCell['unit'], passed: number, total: number, tags?: RecordedCell['tags']): RecordedCell => ({
    label: `recorded ${unit}`,
    cell: 'head',
    model: sonnet,
    suite: 'trigger-x',
    ...(tags === undefined ? {} : { tags }),
    grader: 'skill-fired',
    unit,
    passed,
    total,
  });
  const summary = aggregate(setDir, plan, {
    allowStub: false,
    record: [
      recorded('case-fired', 13, 13, ['b']),
      recorded('case-quiet', 1, 2, ['b']),
      recorded('run', 13, 13),
      recorded('case-fired', 2, 3),
    ],
  });

  assert.deepEqual(
    summary.comparisons.map(({ reproduced, inside }) => [reproduced.passed, reproduced.total, inside]),
    [
      [2, 2, true],
      [1, 2, true],
      [3, 7, false],
      [2, 3, true],
    ],
  );

  const text = renderResults(summary);
  assert.match(text, /\| recorded case-fired \| 13\/13 \[0\.772, 1\.000\] \| 2\/2 \| inside \|/);
  assert.match(text, /\| recorded run \| 13\/13 \[0\.772, 1\.000\] \| 3\/7 \| outside \|/);
});

test('RESULTS.md names the ref, the models that ran, runs, cost and wall clock, and a partial line when runs are missing', () => {
  const { setDir, plan } = runSet('render', [
    ...runs(sonnet, 'trigger-x-01', [true, false]),
    { model: sonnet, caseName: 'trigger-x-01', verdicts: [], written: false },
  ]);
  const text = renderResults(aggregate(setDir, plan, { allowStub: false, record: [] }));

  assert.match(text, /- Ref: 0{40}/);
  assert.match(text, /- claude-sonnet-5-5: 2 runs; models that ran \(CLI output\): claude-sonnet-5-5/);
  assert.match(text, /- Cost \(agent plus judge\): \$0\.24/);
  assert.match(text, /- Wall clock \(summed\): 20 s/);
  assert.match(text, /\| trigger-x \| with \| claude-sonnet-5-5 \| skill-fired \| 1\/2 \|/);
  assert.match(text, /partial: 2 of 3 planned runs have results/);
  assert.doesNotMatch(text, /W:|[/\\]head[/\\]/);
});

interface SideRun {
  readonly arm: string;
  readonly ref: string | null;
  readonly model: string;
  readonly suite: Suite;
  readonly caseName: string;
  readonly with: readonly (readonly [string, boolean])[];
  readonly without?: readonly (readonly [string, boolean])[];
  // Grader file texts for this run's case, by name, in place of graderText's.
  readonly graders?: Readonly<Record<string, string>>;
  readonly casesTree?: string;
  readonly used?: readonly string[];
}

const graderText: Record<string, string> = {
  'skill-fired': '---\ntype: tool_used\ntool: Skill\n---\n',
  'wrote-test': '---\ntype: tool_used\ntool: Write\n---\n',
  'ran-tests': '---\ntype: tool_used\ntool: Bash\n---\n',
  quiet: "---\ntype: regex\npattern: '^'\n---\n",
};

function suiteOf(name: string, backend: Suite['backend'], ablation: Suite['ablation'], invokeTwin: string | null = null): Suite {
  return {
    name,
    dir: `${root}/cases/${name}`,
    backend,
    ablation,
    allowTools: [],
    scaffold: false,
    heavy: false,
    allow: null,
    timeoutMinutes: 15,
    invokeTwin,
    target: null,
    skill: null,
  };
}

// Writes each run's result.json and its case's grader files, and gives back the plan that names them.
function sideRunSet(name: string, specs: readonly SideRun[]): { setDir: string; plan: PlannedRun[] } {
  const setDir = `${root}/${name}`;
  const counter = new Map<string, number>();
  const plan = specs.map((spec): PlannedRun => {
    const key = `${spec.arm}/${spec.model}/${spec.caseName}`;
    const k = (counter.get(key) ?? 0) + 1;
    counter.set(key, k);
    const runDir = `${setDir}/${key}/run-${String(k)}`;
    const caseDir = `${spec.suite.dir}/${spec.caseName}`;
    mkdirSync(`${caseDir}/graders`, { recursive: true });

    for (const [grader] of [...spec.with, ...(spec.without ?? [])]) {
      writeFileSync(`${caseDir}/graders/${grader}.md`, spec.graders?.[grader] ?? graderText[grader] ?? '');
    }

    const verdicts = (list: readonly (readonly [string, boolean])[]): GraderVerdict[] =>
      list.map(([grader, passed]) => ({ name: grader, passed, scored: true }));
    mkdirSync(runDir, { recursive: true });
    writeResult(runDir, {
      schemaVersion: 1,
      backend: spec.suite.backend,
      runSet: name,
      arm: spec.arm,
      ref: spec.ref,
      pluginTree: null,
      casesTree: spec.casesTree ?? null,
      suite: spec.suite.name,
      case: spec.caseName,
      k,
      requestedModel: spec.model,
      initModel: spec.model,
      modelsUsed: spec.used ?? [spec.model],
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
      arms: { with: verdicts(spec.with), without: spec.without === undefined ? null : verdicts(spec.without) },
    });

    return {
      runDir,
      runSetName: name,
      arm: spec.arm,
      ref: spec.ref,
      model: spec.model,
      suite: spec.suite,
      caseInfo: { name: spec.caseName, dir: caseDir, tags: [], body: '' },
      recorded: { suite: spec.suite.name, case: spec.caseName },
      k,
    };
  });

  return { setDir, plan };
}

const sha = '1'.repeat(40);

function times(count: number, make: (index: number) => SideRun): SideRun[] {
  return Array.from({ length: count }, (_, index) => make(index));
}

test('a with-without suite and its invoke twin get with and without rows, Wilson intervals and a verdict; Skill graders are left out', () => {
  const doing = suiteOf('doing-x', 'plugin-eval', 'with-without', 'doing-x-invoke');
  const twin = suiteOf('doing-x-invoke', 'plugin-eval', 'none');
  const trigger = suiteOf('trigger-x', 'plugin-eval', 'none');
  const { setDir, plan } = sideRunSet('with-without', [
    ...times(5, () => ({
      arm: 'head',
      ref: sha,
      model: sonnet,
      suite: doing,
      caseName: 'doing-x-01',
      with: [
        ['skill-fired', true],
        ['wrote-test', true],
      ],
      without: [['wrote-test', false]],
    })),
    ...times(5, (index) => ({ arm: 'head', ref: sha, model: sonnet, suite: twin, caseName: 'doing-x-invoke-01', with: [['wrote-test', index < 3]] })),
    ...times(2, () => ({ arm: 'head', ref: sha, model: sonnet, suite: trigger, caseName: 'trigger-x-01', with: [['skill-fired', true]] })),
  ]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(summary.withWithout.verdicts, [
    { suite: 'doing-x', arm: 'head', verdict: 'discriminates' },
    { suite: 'doing-x-invoke', arm: 'head', verdict: 'does not discriminate' },
    { suite: 'trigger-x', arm: 'head', verdict: 'no without arm' },
  ]);
  assert.deepEqual(
    summary.withWithout.rows.map((row) => [row.suite, row.grader, row.with.passed, row.with.total, row.without.passed, row.without.total, row.overlap]),
    [
      ['doing-x', 'wrote-test', 5, 5, 0, 5, false],
      ['doing-x-invoke', 'wrote-test', 3, 5, 0, 5, true],
    ],
  );

  const text = renderResults(summary);
  const section = text.slice(text.indexOf('## With and without'));
  assert.match(section, /^\| doing-x \| head \| discriminates \|$/m);
  assert.match(section, /^\| doing-x-invoke \| head \| does not discriminate \|$/m);
  assert.match(section, /^\| trigger-x \| head \| no without arm \|$/m);
  assert.match(section, /^\| doing-x \| head \| claude-sonnet-5-5 \| wrote-test \| 5\/5 \| 0\/5 \| 1\.00 \| \[0\.566, 1\.000\] \| \[0\.000, 0\.434\] \| no \|$/m);
  assert.match(section, /^\| doing-x-invoke \| head \| claude-sonnet-5-5 \| wrote-test \| 3\/5 \| 0\/5 \| 0\.60 \| \[0\.231, 0\.882\] \| \[0\.000, 0\.434\] \| yes \|$/m);
  assert.doesNotMatch(section, /skill-fired/);
  assert.equal(text.indexOf('## With and without') > text.lastIndexOf('## Arm head'), true);
});

test('a slim suite takes its without side from the cell without a ref', () => {
  const apply = suiteOf('apply-x', 'slim', 'none');
  const { setDir, plan } = sideRunSet('slim-sides', [
    ...times(5, () => ({
      arm: 'head',
      ref: sha,
      model: opus,
      suite: apply,
      caseName: 'apply-x-01',
      with: [
        ['skill-fired', true],
        ['ran-tests', true],
      ],
    })),
    ...times(5, () => ({
      arm: 'no-plugin',
      ref: null,
      model: opus,
      suite: apply,
      caseName: 'apply-x-01',
      with: [
        ['skill-fired', false],
        ['ran-tests', true],
      ],
    })),
  ]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(summary.withWithout.verdicts, [{ suite: 'apply-x', arm: 'head', verdict: 'does not discriminate' }]);
  assert.deepEqual(
    summary.withWithout.rows.map((row) => [row.suite, row.model, row.grader, row.with.passed, row.without.passed, row.delta]),
    [['apply-x', opus, 'ran-tests', 5, 5, 0]],
  );
});

test('two plugin arms on one suite are compared with the without side apart, never pooled', () => {
  const apply = suiteOf('apply-y', 'slim', 'none');
  const arm = (name: string, ref: string | null, passed: boolean): SideRun[] =>
    times(5, () => ({ arm: name, ref, model: opus, suite: apply, caseName: 'apply-y-01', with: [['ran-tests', passed]] }));
  const { setDir, plan } = sideRunSet('two-arms', [...arm('head', sha, true), ...arm('base', '2'.repeat(40), false), ...arm('no-plugin', null, false)]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(summary.withWithout.verdicts, [
    { suite: 'apply-y', arm: 'head', verdict: 'discriminates' },
    { suite: 'apply-y', arm: 'base', verdict: 'does not discriminate' },
  ]);
  assert.deepEqual(
    summary.withWithout.rows.map((row) => [row.suite, row.arm, row.grader, row.with.passed, row.with.total, row.without.passed, row.without.total]),
    [
      ['apply-y', 'head', 'ran-tests', 5, 5, 0, 5],
      ['apply-y', 'base', 'ran-tests', 0, 5, 0, 5],
    ],
  );
});

test('a Skill grader leaves the with-without table only in its own case, not as a same-named grader of another case', () => {
  const apply = suiteOf('apply-q', 'slim', 'none');
  const trigger = suiteOf('trigger-q', 'plugin-eval', 'none');
  const bash = { checked: '---\ntype: tool_used\ntool: Bash\n---\n' };
  const skill = { checked: '---\ntype: tool_used\ntool: Skill\n---\n' };
  const { setDir, plan } = sideRunSet('skill-per-case', [
    ...times(5, () => ({ arm: 'head', ref: sha, model: opus, suite: apply, caseName: 'apply-q-01', with: [['checked', true]], graders: bash })),
    ...times(5, () => ({ arm: 'no-plugin', ref: null, model: opus, suite: apply, caseName: 'apply-q-01', with: [['checked', false]], graders: bash })),
    ...times(2, () => ({ arm: 'head', ref: sha, model: opus, suite: trigger, caseName: 'trigger-q-01', with: [['checked', true]], graders: skill })),
  ]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(
    summary.withWithout.rows.map((row) => [row.suite, row.arm, row.grader, row.with.passed, row.without.passed]),
    [['apply-q', 'head', 'checked', 5, 0]],
  );
});

test('a grader that names Skill among several tools leaves the with-without table too', () => {
  const apply = suiteOf('apply-r', 'slim', 'none');
  const graders = { 'loaded-or-read': "---\ntype: tool_used\ntool: 'Read|Skill'\n---\n" };
  const arm = (name: string, ref: string | null, passed: boolean): SideRun[] =>
    times(5, () => ({
      arm: name,
      ref,
      model: opus,
      suite: apply,
      caseName: 'apply-r-01',
      with: [
        ['loaded-or-read', passed],
        ['ran-tests', true],
      ],
      graders,
    }));
  const { setDir, plan } = sideRunSet('skill-among-tools', [...arm('head', sha, true), ...arm('no-plugin', null, false)]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(
    summary.withWithout.rows.map((row) => [row.suite, row.grader]),
    [['apply-r', 'ran-tests']],
  );
});

test('the Skill graders come from the cases tree the results record, not from the working tree', () => {
  const repo = `${root}/tree-repo`;
  const graders = `${repo}/evals/tddux-apply/apply-s/apply-s-01/graders`;
  mkdirSync(graders, { recursive: true });
  writeFileSync(`${graders}/checked.md`, '---\ntype: tool_used\ntool: Skill\n---\n');
  git(repo, ['init', '-q']);
  git(repo, ['add', '.']);
  const casesTree = `none+${git(repo, ['write-tree', '--prefix=evals/tddux-apply/'])}`;
  const apply = { ...suiteOf('apply-s', 'slim', 'none'), dir: `${repo}/evals/tddux-apply/apply-s` };
  const arm = (name: string, ref: string | null, passed: boolean): SideRun[] =>
    times(5, () => ({
      arm: name,
      ref,
      model: opus,
      suite: apply,
      caseName: 'apply-s-01',
      with: [
        ['checked', passed],
        ['ran-tests', true],
      ],
      graders: { checked: '---\ntype: tool_used\ntool: Bash\n---\n' },
      casesTree,
    }));
  const { setDir, plan } = sideRunSet('recorded-tree', [...arm('head', sha, true), ...arm('no-plugin', null, false)]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(
    summary.withWithout.rows.map((row) => [row.suite, row.grader]),
    [['apply-s', 'ran-tests']],
  );
});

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
  const graders = { 'skill-fired.md': graderText['skill-fired'] ?? '', 'quiet.md': graderText['quiet'] ?? '' };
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

test('a with-without suite in two plugin arms compares each arm with the without arm of its own runs', () => {
  const doing = suiteOf('doing-z', 'plugin-eval', 'with-without');
  const arm = (name: string, ref: string, without: boolean): SideRun[] =>
    times(5, () => ({ arm: name, ref, model: opus, suite: doing, caseName: 'doing-z-01', with: [['wrote-test', true]], without: [['wrote-test', without]] }));
  const { setDir, plan } = sideRunSet('two-ablated-arms', [...arm('head', sha, false), ...arm('base', '2'.repeat(40), true)]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(
    summary.withWithout.rows.map((row) => [row.arm, row.with.passed, row.without.passed, row.without.total, row.overlap]),
    [
      ['head', 5, 0, 5, false],
      ['base', 5, 5, 5, true],
    ],
  );
});

test('aggregate refuses stub results without allowStub and a cell whose results come from two case trees', () => {
  const stubbed = runSet('stubbed', [{ model: sonnet, caseName: 'trigger-x-01', verdicts: [], binary: 'W:/tools/evals/stubs.ts' }]);
  assert.throws(() => aggregate(stubbed.setDir, stubbed.plan, { allowStub: false, record: [] }), /dry-run stub/);
  assert.equal(aggregate(stubbed.setDir, stubbed.plan, { allowStub: true, record: [] }).rows.length, 1);

  const mixed = runSet('mixed', [
    { model: sonnet, caseName: 'trigger-x-01', verdicts: [], casesTree: 'a'.repeat(40) },
    { model: sonnet, caseName: 'trigger-x-01', verdicts: [], casesTree: 'b'.repeat(40) },
  ]);
  assert.throws(() => aggregate(mixed.setDir, mixed.plan, { allowStub: false, record: [] }), /case trees/);
});

// Ten results, so directory order (hash order on ext4) all but never matches the sorted order by chance, and one run
// number has two digits.
test('aggregate refuses the recorded results its plan leaves out and names them in order, but not a died run, a set-aside run or a file beside a result', () => {
  const outsideRuns = Array.from({ length: 10 }, () => true);
  const { setDir, plan } = runSet('outside-plan', [...runs(sonnet, 'trigger-x-01', [true]), ...runs(sonnet, 'trigger-x-02', outsideRuns)]);
  const died = `${setDir}/head/${sonnet}/trigger-x-03/run-1`;
  mkdirSync(`${died}/raw`, { recursive: true });
  writeFileSync(`${died}/started.json`, '{}');
  writeFileSync(`${died}/raw/result.json`, '{}');
  writeFileSync(`${died}/result.json.tmp`, '{}');
  mkdirSync(`${setDir}/head/${sonnet}/trigger-x-03/raw`, { recursive: true });
  writeFileSync(`${setDir}/head/${sonnet}/trigger-x-03/raw/result.json`, '{}');
  mkdirSync(`${setDir}/set-aside-1/head/${sonnet}/trigger-x-03/run-1`, { recursive: true });
  writeFileSync(`${setDir}/set-aside-1/head/${sonnet}/trigger-x-03/run-1/result.json`, '{}');
  const planned = plan.filter(({ caseInfo }) => caseInfo.name === 'trigger-x-01');
  const resultOf = (k: number): string => `head/${sonnet}/trigger-x-02/run-${String(k)}/result.json`;
  const refusal = (names: readonly string[]): string =>
    `recorded results the plan no longer names, since the cases' tags or names, or the run set's cells, models, run counts or recheck.json changed after they ran: ${names.join(', ')}; aggregating would leave them out of every figure`;

  assert.throws(() => aggregate(setDir, planned, { allowStub: false, record: [] }), {
    message: refusal(outsideRuns.map((_, index) => resultOf(index + 1)).toSorted()),
  });
  assert.throws(() => aggregate(setDir, plan.slice(0, -1), { allowStub: false, record: [] }), { message: refusal([resultOf(10)]) });
  assert.equal(aggregate(setDir, plan, { allowStub: false, record: [] }).rows.length, 11);
});

test('a stub binary named with backslashes is refused too', () => {
  const stubbed = runSet('stubbed-windows', [{ model: sonnet, caseName: 'trigger-x-01', verdicts: [], binary: 'W:\\tools\\evals\\stubs.ts' }]);

  assert.throws(() => aggregate(stubbed.setDir, stubbed.plan, { allowStub: false, record: [] }), /dry-run stub/);
});

const validResult = {
  schemaVersion: 1,
  backend: 'slim',
  runSet: 'set',
  arm: 'head',
  ref: null,
  pluginTree: null,
  casesTree: 'none+none',
  suite: 'trigger-x',
  case: 'trigger-x-01',
  k: 1,
  requestedModel: sonnet,
  initModel: sonnet,
  modelsUsed: [sonnet],
  claudeCodeVersion: null,
  binary: 'W:/bin/claude.exe',
  startedAt: '',
  seconds: 10,
  turns: 1,
  costUsd: 0.1,
  judgeCostUsd: 0.02,
  tokens: { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 },
  maxTurns: false,
  graded: true,
  arms: {
    with: [
      { name: 'a', passed: true, scored: false },
      { name: 'b', passed: false },
    ],
    without: [{ name: 'a', passed: false, scored: true }],
  },
};

let factsFiles = 0;

function factsFile(value: unknown): string {
  factsFiles += 1;
  const file = `${root}/facts/result-${String(factsFiles)}.json`;
  mkdirSync(`${root}/facts`, { recursive: true });
  writeFileSync(file, JSON.stringify(value));

  return file;
}

test('readResultFacts reads every fact, a verdict without scored as scored', () => {
  assert.deepEqual(readResultFacts(factsFile(validResult)), {
    binary: 'W:/bin/claude.exe',
    casesTree: 'none+none',
    modelsUsed: [sonnet],
    costUsd: 0.1,
    judgeCostUsd: 0.02,
    seconds: 10,
    with: [
      { name: 'a', passed: true, scored: false },
      { name: 'b', passed: false, scored: true },
    ],
    without: [{ name: 'a', passed: false, scored: true }],
  });
});

muirTestEach([
  ['null', null, 'Invalid input: expected object, received null'],
  ['schema version 2', { ...validResult, schemaVersion: 2 }, 'schemaVersion Invalid input: expected 1'],
  ['a numeric cases tree', { ...validResult, casesTree: 5 }, 'casesTree Invalid input: expected string, received number'],
  ['a without side that is no list', { ...validResult, arms: { ...validResult.arms, without: 'x' } }, 'arms.without Invalid input: expected array, received string'],
  ['a null verdict', { ...validResult, arms: { ...validResult.arms, with: [null] } }, 'arms.with.0 Invalid input: expected object, received null'],
  ['a verdict whose name is no string', { ...validResult, arms: { ...validResult.arms, with: [{ name: 1, passed: true }] } }, 'arms.with.0.name Invalid input: expected string, received number'],
  ['a verdict whose passed is no boolean', { ...validResult, arms: { ...validResult.arms, with: [{ name: 'a', passed: 'yes' }] } }, 'arms.with.0.passed Invalid input: expected boolean, received string'],
  ['a verdict whose scored is no boolean', { ...validResult, arms: { ...validResult.arms, with: [{ name: 'a', passed: true, scored: 'yes' }] } }, 'arms.with.0.scored Invalid input: expected boolean, received string'],
])('readResultFacts refuses %s, naming the field', (_label, value, message) => {
  const file = factsFile(value);

  assert.throws(() => readResultFacts(file), { message: `${file}: ${message}` });
});

test('recheckCases holds Sonnet at half as passing, Opus at half as not failing, every verdict to a run, and lists only Opus', () => {
  const { setDir, plan } = runSet('recheck-edges', [
    ...runs(sonnet, 'trigger-x-05', [true, false]),
    ...runs(opus, 'trigger-x-05', [false, false]),
    ...runs(sonnet, 'trigger-x-06', [true]),
    ...runs(opus, 'trigger-x-06', [true, false]),
    ...runs(sonnet, 'trigger-x-07', [true]),
    ...runs('claude-haiku-5-5', 'trigger-x-07', [false]),
    ...runs(sonnet, 'trigger-x-08', [true]),
    ...Array.from({ length: 2 }, (): RunSpec => ({
      model: opus,
      caseName: 'trigger-x-08',
      verdicts: [
        ['skill-fired', true],
        ['wrote-test', false],
      ],
    })),
  ]);

  assert.deepEqual(recheckCases(aggregate(setDir, plan, { allowStub: false, record: [] })), {
    [`head/${opus}/trigger-x-05`]: 5,
    [`head/${opus}/trigger-x-08`]: 5,
  });
});

function recordOf(unit: RecordedCell['unit'], passed: number, total: number, fields: Partial<RecordedCell> = {}): RecordedCell {
  return { label: unit, cell: 'head', model: sonnet, suite: 'trigger-x', grader: 'skill-fired', unit, passed, total, ...fields };
}

test('a recorded cell counts only the runs that carry its grader, by that grader verdict', () => {
  const { setDir, plan } = runSet('record-grader', [
    {
      model: sonnet,
      caseName: 'trigger-x-01',
      verdicts: [
        ['wrote-test', false],
        ['skill-fired', true],
      ],
    },
    { model: sonnet, caseName: 'trigger-x-01', verdicts: [['wrote-test', true]] },
  ]);
  const [comparison] = aggregate(setDir, plan, { allowStub: false, record: [recordOf('run', 1, 1)] }).comparisons;

  assert.deepEqual(comparison?.reproduced, { passed: 1, total: 1 });
});

test('a case counts as fired from half its runs and as quiet above half; a share above the interval or nothing reproduced reads outside', () => {
  const { setDir, plan } = runSet('record-units', [
    ...runs(sonnet, 'trigger-x-01', [true, false, false]),
    ...runs(sonnet, 'trigger-x-02', [true, false]),
    ...runs(sonnet, 'trigger-x-03', [true]),
  ]);
  const summary = aggregate(setDir, plan, {
    allowStub: false,
    record: [recordOf('case-fired', 2, 3), recordOf('case-quiet', 1, 3), recordOf('run', 0, 10), recordOf('run', 0, 10, { model: opus })],
  });

  assert.deepEqual(
    summary.comparisons.map(({ reproduced, inside }) => [reproduced.passed, reproduced.total, inside]),
    [
      [2, 3, true],
      [1, 3, true],
      [3, 6, false],
      [0, 0, false],
    ],
  );
});

test('a recorded cell compares only the runs of its arm, model and suite', () => {
  const trigger = suiteOf('trigger-c', 'plugin-eval', 'none');
  const other = suiteOf('trigger-d', 'plugin-eval', 'none');
  const run = (arm: string, model: string, suite: Suite, passed: boolean): SideRun => ({
    arm,
    ref: sha,
    model,
    suite,
    caseName: `${suite.name}-01`,
    with: [['skill-fired', passed]],
  });
  const { setDir, plan } = sideRunSet('record-filter', [
    run('head', sonnet, trigger, true),
    run('head', sonnet, trigger, true),
    run('base', sonnet, trigger, false),
    run('head', opus, trigger, false),
    run('head', sonnet, other, false),
  ]);
  const [comparison] = aggregate(setDir, plan, { allowStub: false, record: [recordOf('run', 2, 2, { suite: 'trigger-c' })] }).comparisons;

  assert.deepEqual(comparison?.reproduced, { passed: 2, total: 2 });
});

test('each arm lists its ref, its models with their runs and sorted models used, its cost and time, and its grader counts by side', () => {
  const doing = { ...suiteOf('doing-c', 'plugin-eval', 'with-without'), dir: `${root}/evals/tddux/doing-c` };
  const base = { arm: 'head', ref: sha, suite: doing, caseName: 'doing-c-01', casesTree: 'none+none' };
  const { setDir, plan } = sideRunSet('cells', [
    {
      ...base,
      model: sonnet,
      used: [sonnet, 'claude-haiku-5-5'],
      with: [
        ['wrote-test', true],
        ['ran-tests', false],
      ],
      without: [['wrote-test', false]],
    },
    { ...base, model: opus, with: [['wrote-test', false]], without: [['wrote-test', true]] },
    { ...base, arm: 'base', ref: '2'.repeat(40), model: sonnet, with: [['wrote-test', true]], casesTree: `none+${'a'.repeat(40)}` },
  ]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });
  const count = (arm: string, side: 'with' | 'without', model: string, grader: string, passed: number): GraderCount => ({
    arm,
    suite: 'doing-c',
    side,
    model,
    grader,
    passed,
    total: 1,
  });

  assert.deepEqual(summary.cells, [
    {
      arm: 'head',
      ref: sha,
      models: [
        { model: sonnet, runs: 1, used: ['claude-haiku-5-5', sonnet] },
        { model: opus, runs: 1, used: [opus] },
      ],
      costUsd: 0.2,
      seconds: 20,
    },
    { arm: 'base', ref: '2'.repeat(40), models: [{ model: sonnet, runs: 1, used: [sonnet] }], costUsd: 0.1, seconds: 10 },
  ]);
  assert.deepEqual(summary.counts, [
    count('head', 'with', sonnet, 'wrote-test', 1),
    count('head', 'with', sonnet, 'ran-tests', 0),
    count('head', 'without', sonnet, 'wrote-test', 0),
    count('head', 'with', opus, 'wrote-test', 0),
    count('head', 'without', opus, 'wrote-test', 1),
    count('base', 'with', sonnet, 'wrote-test', 1),
  ]);
});

test('one grader apart and one overlapping make an arm discriminate; intervals overlap when either side lies inside the other or they cross', () => {
  const apply = suiteOf('apply-o', 'slim', 'none');
  const arm = (name: string, ref: string | null, ranTests: number, wroteTest: boolean): SideRun[] =>
    times(5, (index) => ({
      arm: name,
      ref,
      model: opus,
      suite: apply,
      caseName: 'apply-o-01',
      with: [
        ['ran-tests', index < ranTests],
        ['wrote-test', wroteTest],
      ],
    }));
  const { setDir, plan } = sideRunSet('overlap', [...arm('head', sha, 1, false), ...arm('no-plugin', null, 3, true)]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(summary.withWithout.verdicts, [{ suite: 'apply-o', arm: 'head', verdict: 'discriminates' }]);
  assert.deepEqual(
    summary.withWithout.rows.map((row) => [row.grader, row.overlap]),
    [
      ['ran-tests', true],
      ['wrote-test', false],
    ],
  );
});

test('a Skill grader read for one case is not taken for another case of the same grader name', () => {
  const bash = { checked: '---\ntype: tool_used\ntool: Bash\n---\n' };
  const skill = { checked: '---\ntype: tool_used\ntool: Skill\n---\n' };
  const arms = (suite: Suite, graders: Readonly<Record<string, string>>): SideRun[] => [
    ...times(5, () => ({ arm: 'head', ref: sha, model: opus, suite, caseName: `${suite.name}-01`, with: [['checked', true]], graders })),
    ...times(5, () => ({ arm: 'no-plugin', ref: null, model: opus, suite, caseName: `${suite.name}-01`, with: [['checked', false]], graders })),
  ];
  const { setDir, plan } = sideRunSet('skill-cache', [...arms(suiteOf('apply-b', 'slim', 'none'), bash), ...arms(suiteOf('apply-a', 'slim', 'none'), skill)]);
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.deepEqual(
    summary.withWithout.rows.map((row) => [row.suite, row.grader]),
    [['apply-b', 'checked']],
  );
});

test('RESULTS.md of a complete run set without records or a without side holds only the title and the arm', () => {
  const { setDir, plan } = runSet('render-min', runs(sonnet, 'trigger-x-01', [true]));
  const summary = aggregate(setDir, plan, { allowStub: false, record: [] });

  assert.equal(
    renderResults({ ...summary, withWithout: { verdicts: [], rows: [] } }),
    [
      '# Run set render-min',
      '',
      '## Arm head',
      '',
      `- Ref: ${'0'.repeat(40)}`,
      '- claude-sonnet-5-5: 1 runs; models that ran (CLI output): claude-sonnet-5-5',
      '- Cost (agent plus judge): $0.12',
      '- Wall clock (summed): 10 s',
      '',
      '| Suite | Side | Model | Grader | Passed |',
      '|---|---|---|---|---|',
      '| trigger-x | with | claude-sonnet-5-5 | skill-fired | 1/1 |',
      '',
    ].join('\n'),
  );
});

test('RESULTS.md renders each section in full: partial line, one recorded cell, each arm with its own counts, verdicts and with-without rows', () => {
  const { setDir, plan } = runSet('render-full', runs(sonnet, 'trigger-x-01', [true, false]));
  const summary: Summary = {
    ...aggregate(setDir, plan, { allowStub: false, record: [] }),
    planned: 3,
    comparisons: [{ record: recordOf('run', 3, 3, { label: 'recorded' }), interval: [0.4, 1], reproduced: { passed: 2, total: 2 }, inside: true }],
    cells: [
      { arm: 'head', ref: sha, models: [{ model: sonnet, runs: 2, used: ['claude-haiku-5-5', sonnet] }], costUsd: 0.5, seconds: 10.5 },
      { arm: 'no-plugin', ref: null, models: [{ model: opus, runs: 1, used: [] }], costUsd: 0, seconds: 4.4 },
    ],
    counts: [
      { arm: 'head', suite: 'trigger-x', side: 'with', model: sonnet, grader: 'skill-fired', passed: 1, total: 2 },
      { arm: 'no-plugin', suite: 'trigger-x', side: 'without', model: opus, grader: 'skill-fired', passed: 0, total: 1 },
    ],
    withWithout: {
      verdicts: [{ suite: 'trigger-x', arm: 'head', verdict: 'discriminates' }],
      rows: [
        {
          suite: 'trigger-x',
          arm: 'head',
          model: sonnet,
          grader: 'skill-fired',
          with: { passed: 1, total: 2 },
          without: { passed: 0, total: 1 },
          delta: 0.5,
          withInterval: [0.25, 0.75],
          withoutInterval: [0, 0.5],
          overlap: true,
        },
      ],
    },
  };

  assert.equal(
    renderResults(summary),
    [
      '# Run set render-full',
      '',
      'partial: 2 of 3 planned runs have results',
      '',
      '## Recorded cells',
      '',
      '| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |',
      '|---|---|---|---|',
      '| recorded | 3/3 [0.400, 1.000] | 2/2 | inside |',
      '',
      '## Arm head',
      '',
      `- Ref: ${sha}`,
      '- claude-sonnet-5-5: 2 runs; models that ran (CLI output): claude-haiku-5-5, claude-sonnet-5-5',
      '- Cost (agent plus judge): $0.50',
      '- Wall clock (summed): 11 s',
      '',
      '| Suite | Side | Model | Grader | Passed |',
      '|---|---|---|---|---|',
      '| trigger-x | with | claude-sonnet-5-5 | skill-fired | 1/2 |',
      '',
      '## Arm no-plugin',
      '',
      '- Ref: none (no plugin)',
      '- claude-opus-5-5: 1 runs; models that ran (CLI output): none',
      '- Cost (agent plus judge): $0.00',
      '- Wall clock (summed): 4 s',
      '',
      '| Suite | Side | Model | Grader | Passed |',
      '|---|---|---|---|---|',
      '| trigger-x | without | claude-opus-5-5 | skill-fired | 0/1 |',
      '',
      '## With and without',
      '',
      '| Suite | Arm | Verdict |',
      '|---|---|---|',
      '| trigger-x | head | discriminates |',
      '',
      '| Suite | Arm | Model | Grader | With | Without | Delta | With 95% | Without 95% | Overlap |',
      '|---|---|---|---|---|---|---|---|---|---|',
      '| trigger-x | head | claude-sonnet-5-5 | skill-fired | 1/2 | 0/1 | 0.50 | [0.250, 0.750] | [0.000, 0.500] | yes |',
      '',
    ].join('\n'),
  );
});
