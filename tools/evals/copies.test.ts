import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { muirTestEach } from '@muirjs/madrox-node-test';

const repo = join(import.meta.dirname, '..', '..');
const red = '.claude/skills/tddux-red-workspace';
const refactor = '.claude/skills/tddux-refactor-workspace';

function read(path: string): string {
  return readFileSync(join(repo, path), 'utf8').replaceAll('\r\n', '\n');
}

function whole(text: string): string {
  return text;
}

interface CopyGroup {
  readonly name: string;
  readonly paths: readonly [string, ...string[]];
  readonly shared: (text: string) => string;
  // Text inside the shared part, so a fixture can edit the shared part of a real copy.
  readonly probe: string;
}

const groups: readonly CopyGroup[] = [
  {
    name: 'scaffold-phrases.mjs',
    paths: [`${red}/tools/lib/scaffold-phrases.mjs`, `${refactor}/tools/lib/scaffold-phrases.mjs`],
    shared: whole,
    probe: 'Single source of truth',
  },
  {
    name: 'tsconfig.json',
    paths: [`${red}/tsconfig.json`, `${refactor}/tsconfig.json`],
    shared: whole,
    probe: '"strict": true',
  },
  {
    name: 'tsconfig.tools.json',
    paths: [`${red}/tsconfig.tools.json`, `${refactor}/tsconfig.tools.json`],
    shared: whole,
    probe: '"strict": true',
  },
];

muirTestEach(groups)('the copies of $name agree on their shared part', ({ paths: [first, ...others], shared }) => {
  const expected = shared(read(first));

  others.forEach((path) => {
    assert.equal(shared(read(path)), expected, `${path} drifted from ${first}`);
  });
});

muirTestEach(groups)('a one-copy edit to $name is flagged', ({ paths: [first], shared, probe }) => {
  const original = read(first);
  const edited = original.replace(probe, `${probe}#`);

  assert.notEqual(edited, original);
  assert.notEqual(shared(edited), shared(original));
});
