// Mutation testing of the workspace scripts that node:test covers. Repository-only; nothing here ships with the plugin.
// From .claude/skills/tddux-refactor-workspace: npx stryker run stryker.config.ts
import { muirProteusJsMutators } from '@muirjs/proteus-js';
import { muirProteusNodeMutators } from '@muirjs/proteus-node';
import { base } from './stryker.base.ts';

await muirProteusNodeMutators({ extended: true, experimental: true });
await muirProteusJsMutators({ extended: true, experimental: true });

export default {
  ...base,
  mutate: ['*.ts', 'tools/*.ts', 'tools/lib/*.ts', 'e2e-nx/*.ts', '!**/*.test.ts', '!stryker*.ts'],
  htmlReporter: { fileName: 'reports/mutation/src.html' },
  jsonReporter: { fileName: 'reports/mutation/src.json' },
};
