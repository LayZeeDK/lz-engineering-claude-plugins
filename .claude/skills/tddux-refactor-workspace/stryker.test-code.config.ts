// Mutation testing of the workspace's node:test files: can each assertion fail? Repository-only.
// From .claude/skills/tddux-refactor-workspace: npx stryker run stryker.test-code.config.ts
import { muirProteusNodeTestMutators } from '@muirjs/proteus-node-test';
import { base, testFiles } from './stryker.base.ts';

await muirProteusNodeTestMutators();

export default {
  ...base,
  thresholds: { ...base.thresholds, break: 100 },
  mutate: testFiles,
  htmlReporter: { fileName: 'reports/mutation/test-code.html' },
  jsonReporter: { fileName: 'reports/mutation/test-code.json' },
};
