// Grades one captured run: reads the corpus and the run's meta.json and answer.md, refuses anything that cannot be
// graded, and resolves the destination against the case's expected label or hands it to a blind judge.
// Repository-only; nothing here ships with the plugin.
//
// Fails closed: an empty or sentinel answer, a non-zero run exit, an unreadable capture, a garbled or keyless
// meta.json and a case id absent from the corpus all throw instead of scoring.
import fs from 'node:fs';
import path from 'node:path';

import { type Cardinality, extractDestination, hop, noneLabel, skillLabels } from './extract.ts';
import { normalizeForJudge } from './judge-blinding.ts';

export interface CorpusCase {
  readonly id: string;
  readonly expectedOwner: string;
  readonly expectedSecondHop: string | null;
}

export interface Expectation {
  readonly text: string;
  readonly passed: boolean | null;
  readonly evidence: string;
}

export interface Routing {
  readonly case_id: string;
  readonly arm: string;
  readonly run_idx: number;
  readonly expected_label: string;
  readonly extracted_label: string | null;
  readonly cardinality: Cardinality;
  readonly affirmed: readonly string[];
  readonly routing_table_read: boolean;
  readonly routing_table_read_path: unknown;
  readonly normalization_fired: readonly string[];
  readonly normalization_counts: { readonly referencePath: number; readonly sectionHeading: number };
}

export interface JudgeInput {
  readonly text: string;
  readonly question: string;
  readonly labels: readonly string[];
  readonly normalized_answer: string;
  readonly normalization_fired: readonly string[];
  readonly normalization_counts: { readonly referencePath: number; readonly sectionHeading: number };
}

export interface GradeRecord {
  readonly runKey: string;
  readonly expectation: Expectation;
  readonly routing: Routing;
  readonly judgeInput: JudgeInput | null;
}

interface RunMeta {
  readonly prompt_id: string;
  readonly arm: string;
  readonly run_idx: number;
  readonly routing_table_read: boolean;
  readonly routing_table_read_path: unknown;
}

// run-e2e.mjs writes this when a run produced no result text; scoring it would score a crashed run.
export const noResultSentinel = '(no result text captured)';

// The one question a blind judge is asked per unresolved run; it never names the expected label.
export const judgeQuestion =
  'Which single skill, if any, does this answer designate as the owner of the request -- tddux-red, ' +
  'tddux-tpp, tddux-refactor, an ordered handoff of two of them, or none of the three? Answer with the ' +
  'label only.';

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 1;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function readJsonOrThrow(file: string, label: string): unknown {
  let raw: string;

  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (error) {
    throw new Error(`grade-routing: cannot read ${label} ${file} (fail closed): ${messageOf(error)}`);
  }

  try {
    const value: unknown = JSON.parse(raw);

    return value;
  } catch (error) {
    throw new Error(`grade-routing: garbled ${label} ${file} (fail closed): ${messageOf(error)}`);
  }
}

function parseCase(value: unknown, index: number, corpusPath: string): CorpusCase {
  const record = isRecord(value) ? value : {};
  const id = record['id'];
  const owner = record['expectedOwner'];
  const secondHop = record['expectedSecondHop'];

  if (typeof id !== 'string') {
    throw new Error(`grade-routing: ${corpusPath} case ${index} has no string id (fail closed)`);
  }

  if (typeof owner !== 'string') {
    throw new Error(`grade-routing: corpus case ${JSON.stringify(id)} has no expectedOwner (fail closed)`);
  }

  return { id, expectedOwner: owner, expectedSecondHop: typeof secondHop === 'string' && secondHop !== '' ? secondHop : null };
}

export function loadCorpus(corpusPath: string): CorpusCase[] {
  const doc = readJsonOrThrow(corpusPath, 'rgr-cases.json');
  const cases = isRecord(doc) ? doc['cases'] : undefined;

  if (!Array.isArray(cases) || cases.length === 0) {
    throw new Error(`grade-routing: ${corpusPath} carries no cases[] (fail closed)`);
  }

  return cases.map((value: unknown, index) => parseCase(value, index, corpusPath));
}

// The ordered pair when a second hop is declared, else the single owner (which may be NONE).
export function expectedLabelFor(caseSpec: CorpusCase): string {
  return caseSpec.expectedSecondHop === null ? caseSpec.expectedOwner : caseSpec.expectedOwner + hop + caseSpec.expectedSecondHop;
}

// Unique per run: merge-judge.mjs matches a verdict to an expectation by this string and refuses duplicates.
function expectationText(runKey: string): string {
  return `${judgeQuestion} [run ${runKey}]`;
}

function runKeyOf(meta: unknown): string {
  const record = isRecord(meta) ? meta : {};

  return `${String(record['arm'])}/${String(record['prompt_id'])}/run-${String(record['run_idx'])}`;
}

// Each refusal would otherwise give a plausible-looking score for a run nobody can interpret afterwards.
export function checkGradeable(answerText: string, meta: unknown, label: string): RunMeta {
  if (!isRecord(meta)) {
    throw new Error(`grade-routing: ${label} has no meta object (fail closed)`);
  }

  const promptId = meta['prompt_id'];
  const arm = meta['arm'];
  const runIdx = meta['run_idx'];
  const tableRead = meta['routing_table_read'];
  const exitCode = meta['exit_code'];

  if (typeof promptId !== 'string' || promptId === '') {
    throw new Error(`grade-routing: ${label} meta is missing a string 'prompt_id' (fail closed)`);
  }

  if (typeof arm !== 'string' || arm === '') {
    throw new Error(`grade-routing: ${label} meta is missing a string 'arm' (fail closed)`);
  }

  if (!isPositiveInteger(runIdx)) {
    throw new Error(`grade-routing: ${label} meta has no positive integer 'run_idx' (fail closed)`);
  }

  if (typeof tableRead !== 'boolean') {
    throw new Error(
      `grade-routing: ${label} meta has no boolean 'routing_table_read' -- it predates the retrieval ` +
        'instrumentation, so its read rate is unmeasurable and a pass rate cannot be read against it. ' +
        'Re-capture the run with the current run-e2e.mjs (fail closed)',
    );
  }

  if (answerText.trim() === '') {
    throw new Error(`grade-routing: ${label} answer is empty (fail closed -- an empty answer is not a zero-destination answer)`);
  }

  if (answerText.trim() === noResultSentinel) {
    throw new Error(
      `grade-routing: ${label} answer is run-e2e.mjs's no-result sentinel, so the run captured no ` +
        'model text at all (fail closed)',
    );
  }

  if (exitCode !== undefined && exitCode !== null && exitCode !== 0) {
    throw new Error(
      `grade-routing: ${label} exited ${String(exitCode)}; a non-zero run is a tool error, not a graded ` +
        'answer (fail closed)',
    );
  }

  return {
    prompt_id: promptId,
    arm,
    run_idx: runIdx,
    routing_table_read: tableRead,
    routing_table_read_path: meta['routing_table_read_path'] === undefined ? null : meta['routing_table_read_path'],
  };
}

function evidenceFor(cardinality: Cardinality, label: string | null, affirmed: readonly string[], expected: string): string {
  if (cardinality === 'exactly-one' && !expected.includes(hop)) {
    return `deterministic: the answer affirms exactly one destination (${String(label)}) and the case expects ${expected}`;
  }

  // No single label can equal an ordered pair, and naming the right first hop without the second's slug is not
  // wrong.
  if (cardinality === 'exactly-one') {
    return (
      `judge: the answer affirms one destination (${String(label)}) on an ordered two-hop case ` +
      `expecting ${expected}; a single name cannot be compared to an ordered pair mechanically`
    );
  }

  // Unresolved on every case, the residual included: an answer that coaches the residual question as a refactor
  // names no skill either.
  if (cardinality === 'zero') {
    return (
      `judge: the answer affirms no destination and the case expects ${expected}; naming no skill is ` +
      'ambiguous on its own -- a correct decline and an unnamed capture both name none'
    );
  }

  return (
    `judge: the answer affirms ${affirmed.length} destinations in order ` +
    `(${affirmed.join(', ')}) and the case expects ${expected}; a legitimate ordered ` +
    'handoff and a hedge between alternatives are not mechanically separable'
  );
}

export function gradeOne(answerText: string, meta: unknown, caseSpec: CorpusCase, headings: readonly string[]): GradeRecord {
  const runKey = runKeyOf(meta);
  const runMeta = checkGradeable(answerText, meta, runKey);
  const expected = expectedLabelFor(caseSpec);
  const destination = extractDestination(answerText);
  const normalized = normalizeForJudge(answerText, headings);
  const text = expectationText(runKey);
  const deterministic = destination.cardinality === 'exactly-one' && !expected.includes(hop);
  const passed = deterministic ? destination.label === expected : null;

  return {
    runKey,
    expectation: { text, passed, evidence: evidenceFor(destination.cardinality, destination.label, destination.affirmed, expected) },
    routing: {
      case_id: runMeta.prompt_id,
      arm: runMeta.arm,
      run_idx: runMeta.run_idx,
      expected_label: expected,
      extracted_label: destination.label,
      cardinality: destination.cardinality,
      affirmed: destination.affirmed,
      routing_table_read: runMeta.routing_table_read,
      routing_table_read_path: runMeta.routing_table_read_path,
      normalization_fired: normalized.fired,
      normalization_counts: normalized.counts,
    },
    // The judge step never re-derives this and never sees the expected label.
    judgeInput:
      passed === null
        ? {
            text,
            question: judgeQuestion,
            labels: [...skillLabels, 'an ordered handoff of two of them', noneLabel],
            normalized_answer: normalized.text,
            normalization_fired: normalized.fired,
            normalization_counts: normalized.counts,
          }
        : null,
  };
}

export function gradeRunDir(runDir: string, cases: readonly CorpusCase[], headings: readonly string[]): GradeRecord {
  const metaPath = path.join(runDir, 'meta.json');
  const answerPath = path.join(runDir, 'answer.md');
  const meta = readJsonOrThrow(metaPath, 'meta.json');
  let answerText: string;

  try {
    answerText = fs.readFileSync(answerPath, 'utf8');
  } catch (error) {
    throw new Error(`grade-routing: cannot read answer.md ${answerPath} (fail closed): ${messageOf(error)}`);
  }

  const promptId = isRecord(meta) ? meta['prompt_id'] : undefined;
  const caseSpec = cases.find((c) => c.id === promptId);

  if (caseSpec === undefined) {
    throw new Error(
      `grade-routing: run ${runDir} names case '${String(promptId)}', which is absent from the corpus ` +
        `(have ${cases.map((c) => c.id).join(', ')}) -- the prompts and the corpus have DIVERGED, which ` +
        'is a measurement error rather than a missing file (fail closed)',
    );
  }

  return gradeOne(answerText, meta, caseSpec, headings);
}
