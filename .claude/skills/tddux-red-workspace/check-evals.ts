#!/usr/bin/env node
// check-evals.ts -- build-time lint over evals/trigger-eval.json (tddux-red trigger eval, EVL-01).
// Asserts (fail-closed; exits non-zero with a clear message on any violation):
//   (1) array of {query:string, should_trigger:boolean};
//   (2) >= 8 should_trigger:true AND >= 8 should_trigger:false;
//   (3) BOTH-seam near-misses (D-02/D-03.1): >= 2 tddux-tpp green-step negatives AND
//       >= 2 tddux-refactor refactor-step negatives (each seam matched independently);
//   (4) every query is ASCII-only (no byte > 0x7F);
//   (5) dual-write: negatives are byte-consistent (same strings, same order) with
//       evals/d07-chunks/negatives.json (the file the spec runner reads);
//   (6) D-03.2 reciprocal dual-write: evals/reciprocal-red.json is an array, every entry
//       should_trigger:false, byte-consistent with the trigger-eval should_trigger:true
//       positives (the RED positives re-tagged should_trigger:false for the sibling probes);
//   (7) repo hygiene (AGENTS.md): the ONLY email-shaped token in any present eval file is the
//       approved public contact -- allowlist-inversion; the forbidden value is NEVER encoded here.
//   (8) the same hygiene over the AUTHORED files of every `e2e-*` suite dir (suite.json, targets.json,
//       prompts/*.md): ASCII-only AND the email allowlist, by the shared e2e sweep that the refactor
//       workspace's check-evals.ts carries byte for byte. Those are hand-written prose files in a
//       public repo.
// ponytail: single self-contained script, no framework, no config file.
// This is a local lint, NOT a claude -p run (D-11 respected).

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const evalPath = join(here, 'evals', 'trigger-eval.json');
const specNegPath = join(here, 'evals', 'd07-chunks', 'negatives.json');
const recipPath = join(here, 'evals', 'reciprocal-red.json');
const behaviorPath = join(here, 'evals', 'evals.json'); // authored by 20-02; scanned only if present

// shared eval checks: begin
// This block is kept byte-identical with the other workspace's check-evals.ts, and
// tools/evals/copies.test.ts fails when the two copies differ. Change both copies the same way.
interface EvalEntry {
  readonly query: string;
  readonly shouldTrigger: boolean;
}

function fail(msg: string): never {
  console.error(`check-evals: FAIL - ${msg}`);
  process.exit(1);
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function readJson(p: string, label: string): unknown {
  let raw: string;

  try {
    raw = readFileSync(p, 'utf8');
  } catch (err) {
    fail(`cannot read ${label} (${p}): ${errorMessage(err)}`);
  }

  let data: unknown;

  try {
    data = JSON.parse(raw);
  } catch (err) {
    fail(`invalid JSON in ${label} (${p}): ${errorMessage(err)}`);
  }

  return data;
}

// (1) schema: top-level array of {query:string, should_trigger:boolean}
function parseEvalEntries(value: unknown, label: string): readonly EvalEntry[] {
  if (!Array.isArray(value)) {
    fail(`${label} top-level value must be an array`);
  }

  const list: readonly unknown[] = value;

  return list.map((el, i) => {
    if (el === null || typeof el !== 'object' || Array.isArray(el)) {
      fail(`${label} entry ${i} is not an object`);
    }

    const query: unknown = Reflect.get(el, 'query');
    const shouldTrigger: unknown = Reflect.get(el, 'should_trigger');

    if (typeof query !== 'string') {
      fail(`${label} entry ${i} has a non-string \`query\``);
    }

    if (typeof shouldTrigger !== 'boolean') {
      fail(`${label} entry ${i} has a non-boolean \`should_trigger\``);
    }

    return { query, shouldTrigger };
  });
}

const data = parseEvalEntries(readJson(evalPath, 'trigger-eval.json'), 'trigger-eval.json');

// (2) split: >= 8 should_trigger:true AND >= 8 should_trigger:false
const positives = data.filter((e) => e.shouldTrigger);
const negatives = data.filter((e) => !e.shouldTrigger);

if (positives.length < 8) {
  fail(`need >= 8 should_trigger:true entries, found ${positives.length}`);
}

if (negatives.length < 8) {
  fail(`need >= 8 should_trigger:false entries, found ${negatives.length}`);
}

// (4) ASCII-only: no query byte may exceed 0x7F
data.forEach((el, i) => {
  const nonAscii = Buffer.from(el.query, 'utf8').some((b) => b > 0x7f);

  if (nonAscii) {
    fail(`entry ${i} query contains a non-ASCII byte (> 0x7F)`);
  }
});
// shared eval checks: end

// (3) BOTH-seam near-misses (D-02/D-03.1): the near-misses must draw from BOTH sibling
//     territories so the three-way boundary is proven, not just the tddux-tpp seam.
//     tddux-tpp green-step seam: making an existing failing test pass / the minimal green move.
const tppSeamRe =
  /failing test|make .* pass|minimal transformation|go green|green it|smallest (edit|step)/i;
//     tddux-refactor refactor-step seam: cleaning up / de-duplicating / restructuring code whose
//     tests ALREADY pass -- require a refactor-vocab cue AND a tests-green cue together, so a bare
//     "refactor for speed" (a perf ask, not the refactor step) does NOT count toward this seam.
const refactorVocabRe =
  /clean(ing)? ?up|de-?duplicat|refactor|restructure|tidy|messy|code smell/i;
const testsGreenRe =
  /tests?\s+(pass|are green|green)|green bar|all green|bar is green|already pass/i;
const tppSeamNegatives = negatives.filter((e) => tppSeamRe.test(e.query));
const refactorSeamNegatives = negatives.filter(
  (e) => refactorVocabRe.test(e.query) && testsGreenRe.test(e.query),
);

if (tppSeamNegatives.length < 2) {
  fail(
    `need >= 2 tddux-tpp green-step should_trigger:false negatives, found ` +
      `${tppSeamNegatives.length} (the green-step seam is short)`,
  );
}

if (refactorSeamNegatives.length < 2) {
  fail(
    `need >= 2 tddux-refactor refactor-step should_trigger:false negatives, found ` +
      `${refactorSeamNegatives.length} (the refactor-step seam is short)`,
  );
}

// (5) dual-write invariant: every should_trigger:false negative must be byte-consistent
//     (same query strings, same order) with evals/d07-chunks/negatives.json, the file the
//     SPEC runner actually reads. Drift here silently measures a stale negative set.
const specNeg = parseEvalEntries(readJson(specNegPath, 'd07-chunks/negatives.json'), 'd07-chunks/negatives.json');

const trigNegQueries = negatives.map((e) => e.query);
const specNegQueries = specNeg.map((e) => e.query);

if (trigNegQueries.length !== specNegQueries.length) {
  fail(
    `dual-write mismatch: trigger-eval.json has ${trigNegQueries.length} negatives ` +
      `but d07-chunks/negatives.json has ${specNegQueries.length}`,
  );
}

trigNegQueries.forEach((q, i) => {
  if (q !== specNegQueries[i]) {
    fail(
      `dual-write mismatch at negative ${i}: trigger-eval.json and d07-chunks/negatives.json ` +
        `differ (spec runner would measure a stale negative set)`,
    );
  }
});

// (6) D-03.2 reciprocal dual-write: reciprocal-red.json is the RED positives re-tagged
//     should_trigger:false (run against the tddux-tpp AND tddux-refactor skill-paths to prove both
//     siblings stay quiet on RED intent). Assert it is an array, every entry is
//     should_trigger:false, and its query strings byte-match the trigger-eval positives in order.
const recip = parseEvalEntries(readJson(recipPath, 'reciprocal-red.json'), 'reciprocal-red.json');

recip.forEach((el, i) => {
  if (el.shouldTrigger) {
    fail(
      `reciprocal-red.json entry ${i} must be should_trigger:false ` +
        `(the reciprocal set is the RED positives re-tagged to prove the siblings stay quiet)`,
    );
  }
});

const posQueries = positives.map((e) => e.query);
const recipQueries = recip.map((e) => e.query);

if (posQueries.length !== recipQueries.length) {
  fail(
    `reciprocal mismatch: trigger-eval.json has ${posQueries.length} positives ` +
      `but reciprocal-red.json has ${recipQueries.length}`,
  );
}

posQueries.forEach((q, i) => {
  if (q !== recipQueries[i]) {
    fail(
      `reciprocal mismatch at positive ${i}: reciprocal-red.json is not the exact RED positive ` +
        `set re-tagged should_trigger:false (byte-consistency broken)`,
    );
  }
});

// (7) and (8): the email scan and the e2e suite sweep live in the shared region below; the eval
//     files of clause (7) are scanned right after it.
//
// Derived rollups that sit at a suite-dir ROOT, where suiteSkipDir cannot reach them. Both are
// gitignored byproducts of a tabulate pass over captured model text. `mechanical-routing.json` is
// the routing suite's rollup; the name is FIXED HERE and 22-05's tabulate step follows it, matching
// the explicit .gitignore lines added in the same commit as this edit.
const suiteSkipFiles = new Set(['mechanical-red.json', 'mechanical-routing.json']);

// shared e2e sweep: begin
// This block is kept byte-identical with the other workspace's check-evals.ts, and
// tools/evals/copies.test.ts fails when the two copies differ. Change both copies the same way.
//
// Repo hygiene (AGENTS.md allowlist-inversion): the ONLY email-shaped token permitted in committed
// eval content is the approved public contact. Assert-only-approved; the forbidden work-email /
// bare domain is NEVER written here, not even as a search needle.
const approvedEmail = 'larsbrinknielsen@gmail.com';
const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

function scanEmails(label: string, raw: string) {
  const matches = raw.match(emailRe) || [];

  for (const token of matches) {
    if (token.toLowerCase() !== approvedEmail) {
      fail(
        `${label} contains a disallowed email-shaped token; the only address permitted in ` +
          `committed eval content is the approved public contact (allowlist-inversion, AGENTS.md)`,
      );
    }
  }
}

// The same two hygiene properties, ASCII-only and the email allowlist, over every AUTHORED file in
// the e2e suite dirs. Each suite dir holds hand-written, prose-heavy files -- suite.json,
// targets.json and one prompt per target. ASCII-only matters because Windows cp1252 mangles a stray
// en dash or curly quote into mojibake the moment the file is piped anywhere.
//
// Scope: `.json` and `.md` under every `e2e-*` dir, skipping the gitignored runtime output that
// lives in the same dirs (`results*/`, `run-*/`, `outputs/`, and the per-workspace rollups in
// suiteSkipFiles). That output is captured MODEL text, not authored content, and it is not
// committed -- scanning it would fail this lint on whatever a model happened to emit. For an ASCII
// and email sweep a wider scope is the safe direction: a new e2e-* dir is swept from its first file.
const suiteScanExts = new Set(['.json', '.md']);
const suiteSkipDir = /^(?:results|outputs|node_modules)|^run-/;
const isSweptSuiteDir = (name: string) => name.startsWith('e2e-');

function authoredSuiteFiles(dir: string, out: string[] = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!suiteSkipDir.test(entry.name)) {
        authoredSuiteFiles(join(dir, entry.name), out);
      }

      continue;
    }

    if (!suiteSkipFiles.has(entry.name) && suiteScanExts.has(extname(entry.name))) {
      out.push(join(dir, entry.name));
    }
  }

  return out;
}

function scanNonAscii(label: string, raw: string) {
  const offending = Buffer.from(raw, 'utf8').findIndex((b) => b > 0x7f);

  if (offending !== -1) {
    fail(`${label} contains a non-ASCII byte (> 0x7F) at offset ${offending}; committed content here is ASCII-only`);
  }
}

const suiteDirs = readdirSync(here, { withFileTypes: true })
  .filter((e) => e.isDirectory() && isSweptSuiteDir(e.name))
  .map((e) => join(here, e.name));
let suiteFileCount = 0;

if (suiteDirs.length === 0) {
  fail('found no e2e-* suite dir; the hygiene sweep has nothing to cover (a SKIP is not a pass)');
}

for (const suiteDir of suiteDirs) {
  const files = authoredSuiteFiles(suiteDir);
  const suiteLabel = suiteDir.slice(here.length + 1);

  if (files.length === 0) {
    fail(
      `${suiteLabel} holds no authored .json or .md file; the hygiene sweep is not reaching the ` +
        'suite content it exists to cover (a SKIP is not a pass)',
    );
  }

  for (const file of files) {
    const label = file.slice(here.length + 1).split('\\').join('/');
    const raw = readFileSync(file, 'utf8');
    scanNonAscii(label, raw);
    scanEmails(label, raw);
    suiteFileCount += 1;
  }
}
// shared e2e sweep: end

// The eval files of clause (7). The first three are required inputs, all read above; evals.json is
// scanned only if present.
scanEmails('trigger-eval.json', readFileSync(evalPath, 'utf8'));
scanEmails('d07-chunks/negatives.json', readFileSync(specNegPath, 'utf8'));
scanEmails('reciprocal-red.json', readFileSync(recipPath, 'utf8'));

if (existsSync(behaviorPath)) {
  scanEmails('evals.json', readFileSync(behaviorPath, 'utf8'));
}

console.log(
  `check-evals: OK - ${data.length} queries ` +
    `(${positives.length} trigger / ${negatives.length} near-miss; ` +
    `${tppSeamNegatives.length} tddux-tpp-seam + ${refactorSeamNegatives.length} tddux-refactor-seam), ` +
    `reciprocal ${recip.length} all-false byte-consistent, ASCII-clean, email-allowlist-clean; ` +
    `${suiteFileCount} authored file(s) across ${suiteDirs.length} suite dir(s) ` +
    `(e2e-*) swept for non-ASCII bytes and disallowed email-shaped tokens`,
);
process.exit(0);
