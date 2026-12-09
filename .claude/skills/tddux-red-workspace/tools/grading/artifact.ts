// Assembles and writes the grading artifact, and collects a suite's captured run folders. Repository-only; nothing
// here ships with the plugin.
//
// The artifact is what merge-judge.mjs reads: expectations[{text,passed,evidence}], summary, preliminary and
// judge_required, plus `pass`, `routing` and `judge_inputs`, which it ignores. Its output is rebuilt from the
// expectations alone, so a rollup re-derives `pass` from the merged expectations.
import fs from 'node:fs';
import path from 'node:path';

import type { Expectation, GradeRecord, JudgeInput, Routing } from './grade.ts';

export const gradeFile = 'routing-grade.json';
export const preliminaryGradeFile = 'routing-grade.preliminary.json';

export interface Artifact {
  readonly expectations: readonly Expectation[];
  readonly summary: { readonly passed: number; readonly failed: number; readonly total: number; readonly pass_rate: number };
  readonly preliminary: boolean;
  readonly judge_required: readonly string[];
  readonly pass: boolean | null;
  readonly routing: readonly Routing[];
  readonly judge_inputs: readonly JudgeInput[];
}

// A run that still needs a judge never lands at a final-looking path: the caller gets the preliminary sibling.
export function finalOutPath(outArg: string, judgeCount: number): string {
  return judgeCount > 0 ? path.join(path.dirname(outArg), preliminaryGradeFile) : outArg;
}

export function assembleArtifact(records: readonly GradeRecord[]): Artifact {
  const expectations = records.map((r) => r.expectation);
  const judgeRequired = expectations.filter((e) => e.passed === null).map((e) => e.text);
  const resolved = expectations.filter((e) => e.passed !== null);
  const passedCount = resolved.filter((e) => e.passed === true).length;
  const total = resolved.length;

  return {
    expectations,
    summary: { passed: passedCount, failed: total - passedCount, total, pass_rate: total ? passedCount / total : 0 },
    preliminary: judgeRequired.length > 0,
    judge_required: judgeRequired,
    // Null while anything is unresolved, so a rollup pointed at the final file name fails on a missing file
    // instead of counting an ungraded run.
    pass: judgeRequired.length > 0 ? null : expectations.every((e) => e.passed === true),
    routing: records.map((r) => r.routing),
    judge_inputs: records.flatMap((r) => (r.judgeInput === null ? [] : [r.judgeInput])),
  };
}

export function writeArtifact(outArg: string, artifact: Artifact): string {
  const outPath = finalOutPath(outArg, artifact.judge_required.length);

  // A final artifact left by an earlier grading of the same run would otherwise still count as a score.
  if (artifact.judge_required.length > 0 && fs.existsSync(outArg) && outArg !== outPath) {
    fs.rmSync(outArg);
  }

  fs.writeFileSync(outPath, JSON.stringify(artifact, null, 2) + '\n');

  return outPath;
}

function subfolders(dir: string): string[] {
  return fs
    .readdirSync(dir)
    .map((name) => path.join(dir, name))
    .filter((full) => fs.statSync(full).isDirectory());
}

export function collectRunDirs(suiteDir: string): string[] {
  const root = path.join(suiteDir, 'results', 'recommend');

  if (!fs.existsSync(root)) {
    return [];
  }

  return subfolders(root)
    .flatMap((armDir) => subfolders(armDir))
    .flatMap((caseDir) => subfolders(caseDir))
    .filter((dir) => fs.existsSync(path.join(dir, 'meta.json')))
    .sort();
}

// A mistyped path or a capture written under another mode must not read as "nothing to grade" with exit 0.
export function resolveSuiteRunDirs(suiteDir: string, allowEmpty: boolean): string[] {
  if (!fs.existsSync(path.join(suiteDir, 'suite.json'))) {
    throw new Error(`grade-routing: --suite ${suiteDir} has no suite.json (fail closed rather than grade nothing)`);
  }

  const runDirs = collectRunDirs(suiteDir);

  if (runDirs.length === 0 && !allowEmpty) {
    throw new Error(
      `grade-routing: no captured runs under ${path.join(suiteDir, 'results', 'recommend')} (fail closed; ` +
        'pass --allow-empty if an empty suite is expected)',
    );
  }

  return runDirs;
}
