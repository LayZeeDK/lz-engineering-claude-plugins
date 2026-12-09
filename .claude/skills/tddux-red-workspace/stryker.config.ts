// Mutation testing of the workspace scripts that node:test covers. Repository-only; nothing here ships with the plugin.
// From .claude/skills/tddux-red-workspace: npx stryker run stryker.config.ts
import { muirProteusJsMutators } from '@muirjs/proteus-js';
import { muirProteusNodeMutators } from '@muirjs/proteus-node';
import { base } from './stryker.base.ts';

await muirProteusNodeMutators({ extended: true, experimental: true });
await muirProteusJsMutators({ extended: true, experimental: true });

export default {
  ...base,
  mutate: ['*.ts', 'tools/*.ts', 'tools/lib/*.ts', 'tools/lib/routing/*.ts', 'tools/routing-gate/*.ts', 'tools/evasions/*.ts', 'tools/red-references/*.ts', 'tools/grading/*.ts', 'variants/*.ts', 'treatment/*.ts', '!**/*.test.ts', '!stryker*.ts'],
  htmlReporter: { fileName: 'reports/mutation/src.html' },
  jsonReporter: { fileName: 'reports/mutation/src.json' },
};
