// Options both Stryker configs of this workspace share. It installs no mutators, so each config installs only its
// own: an install changes Stryker's instrumenter for the whole process.
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import type { PartialStrykerOptions } from '@stryker-mutator/api/core';

import { isRecord, readJson } from './tools/lib/guards.ts';

// The test files are the ones `npm run check` runs, read from its script so the two lists cannot drift.
const manifest = readJson(join(import.meta.dirname, 'package.json'));

if (!manifest.ok) {
  throw new Error(`package.json cannot be ${manifest.step === 'read' ? 'read' : 'parsed'}: ${manifest.reason}`);
}

const scripts = isRecord(manifest.value) ? manifest.value['scripts'] : undefined;
const check = isRecord(scripts) ? scripts['check'] : undefined;
export const testFiles = typeof check === 'string' ? (check.match(/\S+\.test\.ts/g) ?? []) : [];

if (testFiles.length === 0) {
  throw new Error('package.json scripts.check names no *.test.ts file');
}

// A runner process with its test-file children takes about 1.1 GB (muir's stryker.base.mjs), and 4 GB stays free for
// the machine's other sessions. CI passes --concurrency on the command line.
const gbPerUnit = 1.1;
const reservedGb = 4;

export const base = {
  testRunner: 'muir-siryn-node-test',
  appendPlugins: ['@muirjs/siryn-node-test'],
  muirSirynNodeTest: { testFiles },
  coverageAnalysis: 'perTest',
  checkers: ['typescript'],
  tsconfigFile: 'tsconfig.tools.json',
  // With break at 100, a mutant the grouped check misses as a compile error would fail the run.
  typescriptChecker: { prioritizePerformanceOverAccuracy: false },
  // The sandbox sits three folders below the repository root, as this workspace does, so a path that climbs to the
  // repository root from here names the real repository.
  tempDirName: '../../../.stryker-tmp/tddux-red-workspace',
  ignorePatterns: ['/reports'],
  reporters: ['clear-text', 'progress', 'html', 'json'],
  thresholds: { high: 100, low: 100, break: 100 },
  concurrency: Math.max(2, Math.min(availableParallelism() - 1, Math.floor((process.availableMemory() / 2 ** 30 - reservedGb) / gbPerUnit))),
} satisfies PartialStrykerOptions;
