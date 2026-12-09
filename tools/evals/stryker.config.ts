// Mutation testing of the eval harness's production code. Repository-only; nothing here ships with the plugin.
// From tools/evals: npx stryker run stryker.config.ts
import { muirProteusJsMutators } from '@muirjs/proteus-js';
import { muirProteusNodeMutators } from '@muirjs/proteus-node';
import { base } from './stryker.base.ts';

await muirProteusNodeMutators({ extended: true, experimental: true });
await muirProteusJsMutators({ extended: true, experimental: true });

export default {
  ...base,
  mutate: ['*.ts', '!*.test.ts', '!stubs.ts', '!stryker*.ts'],
  incrementalFile: 'reports/stryker-incremental/src.json',
  htmlReporter: { fileName: 'reports/mutation/src.html' },
  jsonReporter: { fileName: 'reports/mutation/src.json' },
};
