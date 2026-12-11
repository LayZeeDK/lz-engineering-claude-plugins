// Counts the graders' verdicts over a run set's result.json files and renders RESULTS.md, which names suites, cases,
// graders and numbers only, never a path. Repository-only; nothing here ships with the plugin.
import { existsSync } from 'node:fs';
import { basename } from 'node:path';
import { readRecordedGraders } from './grade.ts';
import { isRecord, isStringArray, readJson } from './guards.ts';
import { recheckRuns, resultPath, type GraderVerdict, type PlannedRun, type RecordedCell } from './run-set.ts';

export interface ResultFacts {
  readonly binary: string;
  readonly casesTree: string | null;
  readonly modelsUsed: readonly string[];
  readonly costUsd: number;
  readonly judgeCostUsd: number;
  readonly seconds: number;
  readonly with: readonly GraderVerdict[];
  readonly without: readonly GraderVerdict[] | null;
}

function verdictList(value: unknown): GraderVerdict[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const parsed = value.flatMap((entry) =>
    isRecord(entry) && typeof entry['name'] === 'string' && typeof entry['passed'] === 'boolean'
      ? [{ name: entry['name'], passed: entry['passed'], scored: entry['scored'] !== false }]
      : [],
  );

  return parsed.length === value.length ? parsed : null;
}

export function readResultFacts(file: string): ResultFacts {
  const value = readJson(file);
  const arms = isRecord(value) ? value['arms'] : null;
  const withVerdicts = isRecord(arms) ? verdictList(arms['with']) : null;
  const without = isRecord(arms) ? arms['without'] : undefined;
  const withoutVerdicts = verdictList(without);

  if (
    !isRecord(value) ||
    value['schemaVersion'] !== 1 ||
    typeof value['binary'] !== 'string' ||
    (value['casesTree'] !== null && typeof value['casesTree'] !== 'string') ||
    !isStringArray(value['modelsUsed']) ||
    typeof value['costUsd'] !== 'number' ||
    typeof value['judgeCostUsd'] !== 'number' ||
    typeof value['seconds'] !== 'number' ||
    withVerdicts === null ||
    (without !== null && withoutVerdicts === null)
  ) {
    throw new Error(`${file} is not a result in the harness schema`);
  }

  return {
    binary: value['binary'],
    casesTree: value['casesTree'],
    modelsUsed: value['modelsUsed'],
    costUsd: value['costUsd'],
    judgeCostUsd: value['judgeCostUsd'],
    seconds: value['seconds'],
    with: withVerdicts,
    without: withoutVerdicts,
  };
}

export interface RunRow {
  readonly run: PlannedRun;
  readonly facts: ResultFacts;
}

export interface GraderCount {
  readonly arm: string;
  readonly suite: string;
  readonly side: 'with' | 'without';
  readonly model: string;
  readonly grader: string;
  readonly passed: number;
  readonly total: number;
}

export interface CellModel {
  readonly model: string;
  readonly runs: number;
  readonly used: readonly string[];
}

export interface CellLine {
  readonly arm: string;
  readonly ref: string | null;
  readonly models: readonly CellModel[];
  readonly costUsd: number;
  readonly seconds: number;
}

export interface Comparison {
  readonly record: RecordedCell;
  readonly interval: readonly [number, number];
  readonly reproduced: { readonly passed: number; readonly total: number };
  readonly inside: boolean;
}

export interface SideCount {
  readonly passed: number;
  readonly total: number;
}

export interface WithWithoutRow {
  readonly suite: string;
  readonly arm: string;
  readonly model: string;
  readonly grader: string;
  readonly with: SideCount;
  readonly without: SideCount;
  readonly delta: number;
  readonly withInterval: readonly [number, number];
  readonly withoutInterval: readonly [number, number];
  readonly overlap: boolean;
}

export type Discrimination = 'discriminates' | 'does not discriminate' | 'no without arm';

export interface WithWithout {
  readonly verdicts: readonly { readonly suite: string; readonly arm: string; readonly verdict: Discrimination }[];
  readonly rows: readonly WithWithoutRow[];
}

export interface Summary {
  readonly runSet: string;
  readonly planned: number;
  readonly rows: readonly RunRow[];
  readonly cells: readonly CellLine[];
  readonly counts: readonly GraderCount[];
  readonly comparisons: readonly Comparison[];
  readonly withWithout: WithWithout;
}

export interface AggregateOptions {
  readonly allowStub: boolean;
  readonly record: readonly RecordedCell[];
}

// The 95% Wilson score interval of passed/total; [0, 1] when nothing ran. z is the exact 97.5% normal quantile: the
// rounded 1.96 moves some bounds in the third decimal (3/3 gives 0.438 instead of 0.439). At n/n and 0/n the end the
// rate sits on is exact: the general formula misses it by rounding (10/10 gives 0.9999999999999999), which would put
// an n/n reproduction outside its own n/n record.
export function wilson(passed: number, total: number, z = 1.959964): readonly [number, number] {
  if (total === 0) {
    return [0, 1];
  }

  const p = passed / total;
  const z2 = z * z;
  const centre = (p + z2 / (2 * total)) / (1 + z2 / total);
  const half = (z * Math.sqrt((p * (1 - p)) / total + z2 / (4 * total * total))) / (1 + z2 / total);

  if (passed === total) {
    return [centre - half, 1];
  }

  if (passed === 0) {
    return [0, centre + half];
  }

  // With 0 < passed < total both ends lie strictly inside [0, 1].
  return [centre - half, centre + half];
}

interface CaseRate {
  readonly key: string;
  readonly passed: number;
  readonly runs: number;
}

// Per arm, model and case: the runs whose `passes` verdict held.
function caseRates(rows: readonly RunRow[], passes: (row: RunRow) => boolean | null): CaseRate[] {
  const rates = new Map<string, CaseRate>();

  for (const row of rows) {
    const passed = passes(row);

    if (passed === null) {
      continue;
    }

    const key = `${row.run.arm}/${row.run.model}/${row.run.caseInfo.name}`;
    const before = rates.get(key) ?? { key, passed: 0, runs: 0 };
    rates.set(key, { key, passed: before.passed + (passed ? 1 : 0), runs: before.runs + 1 });
  }

  return [...rates.values()];
}

const sonnet = 'claude-sonnet-5-5';
const opus = 'claude-opus-5-5';

// A run passes when every verdict of its with side passed. A case that passes on Sonnet and fails on Opus with fewer
// than 5 Opus runs gets 5 Opus runs before it counts.
export function recheckCases(summary: Summary): Record<string, number> {
  const rates = caseRates(summary.rows, ({ facts }) => facts.with.every((verdict) => verdict.passed));
  const rateOf = (key: string): CaseRate | undefined => rates.find((rate) => rate.key === key);
  const listed = rates.flatMap(({ key, passed, runs }) => {
    const [arm, model, caseName] = key.split('/');
    const onSonnet = rateOf(`${String(arm)}/${sonnet}/${String(caseName)}`);

    return model === opus && passed / runs < 0.5 && runs < recheckRuns && onSonnet !== undefined && onSonnet.passed / onSonnet.runs >= 0.5
      ? [[key, recheckRuns] as const]
      : [];
  });

  return Object.fromEntries(listed);
}

// recheck.json only grows: a case once listed keeps its extra runs in the plan, so their results stay counted, and a
// count is never lowered. planRuns refuses a count above recheckRuns, so a hand-raised one stops the next run.
export function mergeRecheck(before: Readonly<Record<string, unknown>>, listed: Readonly<Record<string, number>>): Record<string, unknown> {
  const grown = Object.entries(listed).map(([key, runs]) => {
    const earlier = before[key];

    return [key, typeof earlier === 'number' ? Math.max(earlier, runs) : runs] as const;
  });

  return { ...before, ...Object.fromEntries(grown) };
}

function compare(rows: readonly RunRow[], record: RecordedCell): Comparison {
  const matching = rows.filter(
    ({ run }) =>
      run.arm === record.cell &&
      run.model === record.model &&
      run.suite.name === record.suite &&
      (record.tags ?? []).every((tag) => run.caseInfo.tags.includes(tag)),
  );
  const rates = caseRates(matching, ({ facts }) => facts.with.find((verdict) => verdict.name === record.grader)?.passed ?? null);
  const counted = (rate: CaseRate): boolean => {
    if (record.unit === 'case-fired') {
      return rate.passed / rate.runs >= 0.5;
    }

    return rate.passed / rate.runs > 0.5;
  };
  const reproduced =
    record.unit === 'run'
      ? { passed: rates.reduce((total, rate) => total + rate.passed, 0), total: rates.reduce((total, rate) => total + rate.runs, 0) }
      : { passed: rates.filter(counted).length, total: rates.length };
  const interval = wilson(record.passed, record.total);
  // Nothing reproduced gives NaN, which lies inside no interval.
  const share = reproduced.passed / reproduced.total;

  return { record, interval, reproduced, inside: share >= interval[0] && share <= interval[1] };
}

// A result made by a dry-run stub must never be recorded as a real one.
export function isStubBinary(binary: string): boolean {
  return basename(binary.replaceAll('\\', '/')) === 'stubs.ts';
}

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

function cellLines(rows: readonly RunRow[]): CellLine[] {
  return unique(rows.map(({ run }) => run.arm)).map((arm) => {
    const inArm = rows.filter(({ run }) => run.arm === arm);

    return {
      arm,
      ref: inArm[0]?.run.ref ?? null,
      models: unique(inArm.map(({ run }) => run.model)).map((model) => {
        const ran = inArm.filter(({ run }) => run.model === model);

        return { model, runs: ran.length, used: unique(ran.flatMap(({ facts }) => facts.modelsUsed)).sort() };
      }),
      costUsd: inArm.reduce((total, { facts }) => total + facts.costUsd + facts.judgeCostUsd, 0),
      seconds: inArm.reduce((total, { facts }) => total + facts.seconds, 0),
    };
  });
}

function graderCounts(rows: readonly RunRow[]): GraderCount[] {
  const counts = new Map<string, GraderCount>();

  for (const { run, facts } of rows) {
    const sides: { side: 'with' | 'without'; verdicts: readonly GraderVerdict[] }[] = [
      { side: 'with', verdicts: facts.with },
      ...(facts.without === null ? [] : [{ side: 'without' as const, verdicts: facts.without }]),
    ];

    for (const { side, verdicts } of sides) {
      for (const verdict of verdicts) {
        const key = JSON.stringify([run.arm, run.suite.name, side, run.model, verdict.name]);
        const before = counts.get(key) ?? {
          arm: run.arm,
          suite: run.suite.name,
          side,
          model: run.model,
          grader: verdict.name,
          passed: 0,
          total: 0,
        };
        counts.set(key, { ...before, passed: before.passed + (verdict.passed ? 1 : 0), total: before.total + 1 });
      }
    }
  }

  return [...counts.values()];
}

interface SideEntry {
  readonly model: string;
  readonly verdicts: readonly GraderVerdict[];
  // The run's case's Skill graders, whose verdicts stay out of the table.
  readonly excluded: ReadonlySet<string>;
}

// Per model and grader, the scored verdicts that passed.
function tally(entries: readonly SideEntry[]): Map<string, Map<string, SideCount>> {
  const byModel = new Map<string, Map<string, SideCount>>();

  for (const { model, verdicts, excluded } of entries) {
    const graders = byModel.get(model) ?? new Map<string, SideCount>();
    byModel.set(model, graders);

    for (const verdict of verdicts.filter(({ name, scored }) => scored && !excluded.has(name))) {
      const before = graders.get(verdict.name) ?? { passed: 0, total: 0 };
      graders.set(verdict.name, { passed: before.passed + (verdict.passed ? 1 : 0), total: before.total + 1 });
    }
  }

  return byModel;
}

// A Skill grader says whether the plugin loaded, which the without side never can, so it says nothing about whether
// the skill changes the outcome. Read once per case from the cases tree its results record, and excluded only in that
// case.
function skillGraders(): (run: PlannedRun, casesTree: string | null) => ReadonlySet<string> {
  const byCase = new Map<string, ReadonlySet<string>>();

  return (run, casesTree) => {
    // The recorded spelling: the planned names are the ones the run set wrote.
    const recorded = `${run.suite.name}/${run.caseInfo.name}`;
    const key = `${recorded}\n${String(casesTree)}`;
    // A regex grader has no tool, which String() reads as "null".
    const names =
      byCase.get(key) ??
      new Set(
        readRecordedGraders(run.caseInfo.dir, recorded, casesTree)
          .filter((def) => String(def.tool).split('|').includes('Skill'))
          .map((def) => def.name),
      );
    // Stryker disable next-line CallExpression: the cache only spares a second read of the same case's graders, which gives the same set
    byCase.set(key, names);

    return names;
  };
}

// Per suite and plugin arm: the with side is that arm's runs, never pooled with another arm's. The without side is the
// CLI's without arm for a with-without suite, the runs of a cell without a ref for any other suite, and an invoke
// twin's natural suite's without side.
function withWithout(rows: readonly RunRow[]): WithWithout {
  const suites = unique(rows.map(({ run }) => run.suite.name));
  const skillOf = skillGraders();
  const entry = ({ run, facts }: RunRow, verdicts: readonly GraderVerdict[]): SideEntry => ({
    model: run.model,
    verdicts,
    excluded: skillOf(run, facts.casesTree),
  });
  const inSuite = (name: string): RunRow[] => rows.filter(({ run }) => run.suite.name === name);
  const withoutOf = (name: string, arm: string): SideEntry[] =>
    inSuite(name).flatMap((row): SideEntry[] => {
      const { run, facts } = row;

      if (run.suite.ablation === 'with-without') {
        return facts.without === null || run.arm !== arm ? [] : [entry(row, facts.without)];
      }

      return run.ref === null ? [entry(row, facts.with)] : [];
    });
  const verdicts: { suite: string; arm: string; verdict: Discrimination }[] = [];
  const table: WithWithoutRow[] = [];

  for (const suite of suites) {
    const natural = rows.find(({ run }) => run.suite.invokeTwin === suite)?.run.suite.name;
    const pluginArms = unique(inSuite(suite).flatMap(({ run }) => (run.ref === null ? [] : [run.arm])));

    for (const arm of pluginArms) {
      const without = tally(withoutOf(natural ?? suite, arm));
      const withSide = tally(inSuite(suite).flatMap((row) => (row.run.arm === arm ? [entry(row, row.facts.with)] : [])));

      if (without.size === 0) {
        verdicts.push({ suite, arm, verdict: 'no without arm' });
        continue;
      }

      const armRows = sideRows(suite, arm, withSide, without);
      table.push(...armRows);
      verdicts.push({ suite, arm, verdict: armRows.some(({ overlap }) => !overlap) ? 'discriminates' : 'does not discriminate' });
    }
  }

  return { verdicts, rows: table };
}

export function overlaps(a: readonly [number, number], b: readonly [number, number]): boolean {
  return a[0] <= b[1] && b[0] <= a[1];
}

function sideRows(
  suite: string,
  arm: string,
  withSide: ReadonlyMap<string, ReadonlyMap<string, SideCount>>,
  without: ReadonlyMap<string, ReadonlyMap<string, SideCount>>,
): WithWithoutRow[] {
  return [...withSide].flatMap(([model, graders]) =>
    [...graders].flatMap(([grader, withCount]): WithWithoutRow[] => {
      const withoutCount = without.get(model)?.get(grader);

      if (withoutCount === undefined) {
        return [];
      }

      const withInterval = wilson(withCount.passed, withCount.total);
      const withoutInterval = wilson(withoutCount.passed, withoutCount.total);

      return [
        {
          suite,
          arm,
          model,
          grader,
          with: withCount,
          without: withoutCount,
          delta: withCount.passed / withCount.total - withoutCount.passed / withoutCount.total,
          withInterval,
          withoutInterval,
          overlap: overlaps(withInterval, withoutInterval),
        },
      ];
    }),
  );
}

export function aggregate(runSetDir: string, plan: readonly PlannedRun[], options: AggregateOptions): Summary {
  const rows = plan
    .filter((run) => existsSync(resultPath(run.runDir)))
    .map((run) => ({ run, facts: readResultFacts(resultPath(run.runDir)) }));
  const stubbed = rows.filter(({ facts }) => isStubBinary(facts.binary));

  if (stubbed.length > 0 && !options.allowStub) {
    throw new Error(
      `${String(stubbed.length)} results were made by a dry-run stub; pass --allow-stub only for a dry run`,
    );
  }

  // One cell's numbers must all come from one set of cases, or they compare different tests.
  for (const arm of unique(rows.map(({ run }) => run.arm))) {
    const trees = unique(rows.filter(({ run }) => run.arm === arm).map(({ facts }) => facts.casesTree));

    if (trees.length > 1) {
      throw new Error(`arm ${arm} has results from ${String(trees.length)} case trees; rerun the stale runs`);
    }
  }

  return {
    runSet: basename(runSetDir),
    planned: plan.length,
    rows,
    cells: cellLines(rows),
    counts: graderCounts(rows),
    comparisons: options.record.map((record) => compare(rows, record)),
    withWithout: withWithout(rows),
  };
}

const fixed = (value: number): string => value.toFixed(3);

export function renderResults(summary: Summary): string {
  const lines = [`# Run set ${summary.runSet}`, ''];

  if (summary.rows.length < summary.planned) {
    lines.push(`partial: ${String(summary.rows.length)} of ${String(summary.planned)} planned runs have results`, '');
  }

  if (summary.comparisons.length > 0) {
    lines.push(
      '## Recorded cells',
      '',
      '| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |',
      '|---|---|---|---|',
      ...summary.comparisons.map(
        ({ record, interval, reproduced, inside }) =>
          `| ${record.label} | ${String(record.passed)}/${String(record.total)} [${fixed(interval[0])}, ${fixed(interval[1])}] | ${String(reproduced.passed)}/${String(reproduced.total)} | ${inside ? 'inside' : 'outside'} |`,
      ),
      '',
    );
  }

  for (const line of summary.cells) {
    lines.push(
      `## Arm ${line.arm}`,
      '',
      `- Ref: ${line.ref ?? 'none (no plugin)'}`,
      ...line.models.map(
        (model) =>
          `- ${model.model}: ${String(model.runs)} runs; models that ran (CLI output): ${model.used.join(', ') || 'none'}`,
      ),
      `- Cost (agent plus judge): $${line.costUsd.toFixed(2)}`,
      `- Wall clock (summed): ${String(Math.round(line.seconds))} s`,
      '',
      '| Suite | Side | Model | Grader | Passed |',
      '|---|---|---|---|---|',
      ...summary.counts
        .filter((count) => count.arm === line.arm)
        .map(
          (count) =>
            `| ${count.suite} | ${count.side} | ${count.model} | ${count.grader} | ${String(count.passed)}/${String(count.total)} |`,
        ),
      '',
    );
  }

  const interval = ([low, high]: readonly [number, number]): string => `[${fixed(low)}, ${fixed(high)}]`;
  const count = ({ passed, total }: SideCount): string => `${String(passed)}/${String(total)}`;

  if (summary.withWithout.verdicts.length > 0) {
    lines.push(
      '## With and without',
      '',
      '| Suite | Arm | Verdict |',
      '|---|---|---|',
      ...summary.withWithout.verdicts.map(({ suite, arm, verdict }) => `| ${suite} | ${arm} | ${verdict} |`),
      '',
    );
  }

  if (summary.withWithout.rows.length > 0) {
    lines.push(
      '| Suite | Arm | Model | Grader | With | Without | Delta | With 95% | Without 95% | Overlap |',
      '|---|---|---|---|---|---|---|---|---|---|',
      ...summary.withWithout.rows.map(
        (row) =>
          `| ${row.suite} | ${row.arm} | ${row.model} | ${row.grader} | ${count(row.with)} | ${count(row.without)} | ${row.delta.toFixed(2)} | ${interval(row.withInterval)} | ${interval(row.withoutInterval)} | ${row.overlap ? 'yes' : 'no'} |`,
      ),
      '',
    );
  }

  return `${lines.join('\n').trimEnd()}\n`;
}
