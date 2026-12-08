// Mutation testing of the workspace scripts that node:test covers. Repository-only; nothing here ships with the plugin.
// From .claude/skills/tddux-red-workspace: npx stryker run stryker.config.ts
import { muirProteusJsMutators } from '@muirjs/proteus-js';
import { muirProteusNodeMutators } from '@muirjs/proteus-node';
import { base } from './stryker.base.ts';

await muirProteusNodeMutators();
await muirProteusJsMutators({ MuirProteusJsNumericLiteral: true });

export default {
  ...base,
  thresholds: { ...base.thresholds, break: 100 },
  mutate: ['cycle-logs.ts', 'tools/check-variants.ts'],
  htmlReporter: { fileName: 'reports/mutation/src.html' },
  jsonReporter: { fileName: 'reports/mutation/src.json' },
};
