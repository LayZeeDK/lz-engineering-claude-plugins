// The routing-correctness grader for the placement A/B: one closed destination label per captured answer, compared
// with the case's expected label from tools/rgr-cases.json. Repository-only; nothing here ships with the plugin.
//
// Labels: tddux-red, tddux-tpp, tddux-refactor, an ordered pair `<a> -> <b>`, or NONE. Pass is label equality, with
// no partial credit: a phrase-set grader once rewarded the skill's own wording and false-failed a baseline that was
// right in other words. One affirmed name resolves deterministically (except on the two-hop case); two or more, or
// none, go to a blind judge. It runs after a capture, offline, and calls no model. Its checks run as node:test in
// the workspace check (tools/grading/*.test.ts and grade-routing.test.ts).
//
//   node .claude/skills/tddux-red-workspace/grade-routing.ts --run <runDir> [--out <path>]   grade one captured run
//   node .claude/skills/tddux-red-workspace/grade-routing.ts --suite <suiteDir> [--allow-empty]   grade every run;
//     exits 2 when <suiteDir> has no suite.json or no captured runs (--allow-empty accepts zero)
import path from 'node:path';

import { isMain } from '../../../tools/evals/is-main.ts';
import { assembleArtifact, gradeFile, preliminaryGradeFile, resolveSuiteRunDirs, writeArtifact } from './tools/grading/artifact.ts';
import { type CorpusCase, gradeRunDir, loadCorpus } from './tools/grading/grade.ts';
import { shippedSectionHeadings } from './tools/grading/judge-blinding.ts';
import { errorMessage } from './tools/lib/guards.ts';

const here = import.meta.dirname;
// .claude/skills/tddux-red-workspace -> up three to the repo root.
const repoRoot = path.resolve(here, '../../..');
const corpusPath = path.join(here, 'tools', 'rgr-cases.json');
const shippedSkillsDir = path.join(repoRoot, 'plugins', 'tddux', 'skills');
// The shared routing table variants B and C add to their trees.
const variantTablePath = path.join(here, 'variants', 'rgr-routing.md');

export const usage = 'usage: node grade-routing.ts --run <runDir> [--out <path>] | --suite <suiteDir>';

export function argVal(argv: readonly string[], flag: string): string | null {
  const value = argv[argv.indexOf(flag) + 1];

  return argv.includes(flag) && value !== undefined && value !== '' && !value.startsWith('--') ? value : null;
}

interface GradeInputs {
  readonly cases: readonly CorpusCase[];
  readonly headings: readonly string[];
}

function gradeAndWrite(runDir: string, out: string, { cases, headings }: GradeInputs) {
  const record = gradeRunDir(runDir, cases, headings);
  const artifact = assembleArtifact([record]);

  return { record, artifact, outPath: writeArtifact(out, artifact) };
}

export function main(argv: readonly string[]): number {
  const runArg = argVal(argv, '--run');
  const suiteDir = argVal(argv, '--suite');
  const inputs = (): GradeInputs => ({ cases: loadCorpus(corpusPath), headings: shippedSectionHeadings(shippedSkillsDir, variantTablePath) });

  if (runArg !== null) {
    const { record, artifact, outPath } = gradeAndWrite(runArg, argVal(argv, '--out') ?? path.join(runArg, gradeFile), inputs());
    const state = artifact.preliminary ? 'PRELIMINARY -- needs a blind judge' : `pass=${String(artifact.pass)}`;

    console.log(
      `graded ${record.runKey}: ${String(record.routing.extracted_label)} vs expected ${record.routing.expected_label} [${state}] -> ${outPath}`,
    );

    return 0;
  }

  if (suiteDir === null) {
    console.error(usage);

    return 2;
  }

  const graderInputs = inputs();
  let runDirs: string[];

  try {
    runDirs = resolveSuiteRunDirs(suiteDir, argv.includes('--allow-empty'));
  } catch (error) {
    console.error(errorMessage(error));

    return 2;
  }

  if (runDirs.length === 0) {
    console.log(`no captured runs under ${path.join(suiteDir, 'results', 'recommend')} -- nothing to grade (--allow-empty).`);

    return 0;
  }

  const judgeCount = runDirs.filter((dir) => {
    const { record, artifact, outPath } = gradeAndWrite(dir, path.join(dir, gradeFile), graderInputs);

    console.log(`  ${record.runKey}: ${String(record.routing.extracted_label)} vs ${record.routing.expected_label} -> ${path.basename(outPath)}`);

    return artifact.preliminary;
  }).length;

  console.log(
    `\ngraded ${runDirs.length} run(s); ${judgeCount} need a blind judge and were written to ` +
      `${preliminaryGradeFile} rather than ${gradeFile}. A rollup over ${gradeFile} therefore fails ` +
      'closed on those runs instead of tabulating them.',
  );

  return 0;
}

if (isMain(import.meta.main, import.meta.filename)) {
  // argVal finds a flag anywhere in the list, and the node and script paths ahead of the arguments equal no flag.
  process.exitCode = main(process.argv);
}
