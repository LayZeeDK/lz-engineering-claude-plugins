// Mutation testing of the eval harness's test files: can each assertion fail? Repository-only.
// From tools/evals: npx stryker run stryker.test-code.config.ts
import { muirProteusNodeTestMutators } from '@muirjs/proteus-node-test';
import { base } from './stryker.base.ts';

await muirProteusNodeTestMutators();

export default {
  ...base,
  mutate: ['*.test.ts'],
  incrementalFile: 'reports/stryker-incremental/test-code.json',
  htmlReporter: { fileName: 'reports/mutation/test-code.html' },
  jsonReporter: { fileName: 'reports/mutation/test-code.json' },
};
