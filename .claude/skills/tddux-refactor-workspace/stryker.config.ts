// Mutation testing of the workspace scripts that node:test covers. Repository-only; nothing here ships with the plugin.
// From .claude/skills/tddux-refactor-workspace: npx stryker run stryker.config.ts
import { muirProteusJsMutators } from '@muirjs/proteus-js';
import { muirProteusNodeMutators } from '@muirjs/proteus-node';
import { base } from './stryker.base.ts';

await muirProteusNodeMutators();
await muirProteusJsMutators({ MuirProteusJsNumericLiteral: true });

export default {
  ...base,
  thresholds: { ...base.thresholds, break: 100 },
  mutate: ['tools/check-erasable-ts.ts', 'tools/check-no-new-js.ts', 'tools/verify-scaffold.mjs'],
  htmlReporter: { fileName: 'reports/mutation/src.html' },
  jsonReporter: { fileName: 'reports/mutation/src.json' },
};
