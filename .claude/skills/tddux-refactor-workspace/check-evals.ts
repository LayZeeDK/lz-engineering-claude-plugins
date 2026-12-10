#!/usr/bin/env node
// check-evals.ts -- build-time lint over evals/trigger-eval.json.
// Asserts: (1) array of {query:string, should_trigger:boolean};
//          (2) >= 8 should_trigger:true AND >= 8 should_trigger:false;
//          (3) >= 2 should_trigger:false entries are tddux-tpp-seam green-step negatives;
//          (4) every query is ASCII-only (no byte > 0x7F);
//          (5) dual-write: negatives are byte-consistent (same strings, same order)
//              with evals/d07-chunks/negatives.json (the file the spec runner reads);
//          (6) repo hygiene over the AUTHORED files of every `e2e-*` suite dir: ASCII-only AND
//              the email allowlist (allowlist-inversion: the only address permitted is the
//              approved public contact), by the shared e2e sweep that the red workspace's
//              check-evals.ts carries byte for byte.
// Exits non-zero with a clear message on any violation (fail-closed).
// ponytail: single self-contained script, no framework, no config file.
// This is a local lint, NOT a claude -p run.

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, sep } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const evalPath = join(here, 'evals', 'trigger-eval.json');
const specNegPath = join(here, 'evals', 'd07-chunks', 'negatives.json');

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
  if (/[^\x00-\x7f]/.test(el.query)) {
    fail(`entry ${i} query contains a non-ASCII byte (> 0x7F)`);
  }
});
// shared eval checks: end

// (3) >= 2 tddux-tpp-seam green-step negatives (the highest-value specificity probes)
const seamRe =
  /failing test|make .* pass|minimal transformation|go green|green it|smallest (edit|step)/i;
const seamNegatives = negatives.filter((e) => seamRe.test(e.query));

if (seamNegatives.length < 2) {
  fail(
    `need >= 2 tddux-tpp-seam should_trigger:false negatives, found ${seamNegatives.length}`,
  );
}

// (5) dual-write invariant: every should_trigger:false negative must be
//     byte-consistent (same query strings, same order) with evals/d07-chunks/negatives.json,
//     the file the SPEC runner actually reads. Drift here silently makes the spec runner
//     measure a stale negative set, so its specificity result no longer holds.
let specRaw: string;

try {
  specRaw = readFileSync(specNegPath, 'utf8');
} catch (err) {
  fail(`cannot read ${specNegPath}: ${errorMessage(err)}`);
}

let specNeg: unknown;

try {
  specNeg = JSON.parse(specRaw);
} catch (err) {
  fail(`invalid JSON in ${specNegPath}: ${errorMessage(err)}`);
}

const trigNegQueries = negatives.map((e) => e.query);
const specNegQueries = parseEvalEntries(specNeg, specNegPath).map((e) => e.query);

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

// (6) the e2e suite sweep, in the shared region below.
//
// The git-ignored rollup a tabulate pass writes at the e2e-reference root, where suiteSkipDir
// cannot reach it.
const suiteSkipFiles = new Set(['aggregate.json']);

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
  // Every character before the first non-ASCII one is a single UTF-8 byte, so its index is its byte offset.
  const offending = raw.search(/[^\x00-\x7f]/);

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
    const label = file.slice(here.length + 1).replaceAll(sep, '/');
    const raw = readFileSync(file, 'utf8');
    scanNonAscii(label, raw);
    scanEmails(label, raw);
    suiteFileCount += 1;
  }
}
// shared e2e sweep: end

console.log(
  `check-evals: OK - ${data.length} queries ` +
    `(${positives.length} trigger / ${negatives.length} near-miss; ` +
    `${seamNegatives.length} tddux-tpp-seam negatives), ASCII-clean; ` +
    `${suiteFileCount} authored file(s) across ${suiteDirs.length} suite dir(s) ` +
    `(e2e-*) swept for non-ASCII bytes and disallowed email-shaped tokens`,
);
process.exit(0);
