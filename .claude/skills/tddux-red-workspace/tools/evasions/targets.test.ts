import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { beck, corpus, red, refactor, tpp } from './targets.ts';

const repoRoot = join(import.meta.dirname, '..', '..', '..', '..', '..');

test('each target names its file, and each file exists in the repository', () => {
  const targets = [corpus, red, tpp, refactor, beck];

  assert.deepEqual(
    [targets, targets.filter((rel) => !existsSync(join(repoRoot, ...rel.split('/'))))],
    [
      [
        '.claude/skills/tddux-red-workspace/tools/rgr-cases.json',
        'plugins/tddux/skills/tddux-red/SKILL.md',
        'plugins/tddux/skills/tddux-tpp/SKILL.md',
        'plugins/tddux/skills/tddux-refactor/SKILL.md',
        'plugins/tddux/references/red-green-refactor.md',
      ],
      [],
    ],
  );
});
