import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';

interface Run {
  readonly code: number | null;
  readonly out: string;
}

const clean = '```ts\nexport const one: number = 1;\n```\n';
const broken = '```ts\nexport const one: number = "one";\n```\n';

// The script climbs three folders to the repository root, so the copy sits at the workspace depth of a temp tree,
// beside the real tsconfig.json, with a tddux-red skill folder holding the given Markdown files. tsc comes from the
// PATH, which `npm run check` gives the workspace's own compiler.
function runCopy(t: TestContext, docs: Readonly<Record<string, string>>): Run {
  const root = mkdtempSync(join(tmpdir(), 'extract-samples-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const workspace = join(root, '.claude', 'skills', 'tddux-red-workspace');
  mkdirSync(workspace, { recursive: true });
  cpSync(join(import.meta.dirname, 'extract-samples.ts'), join(workspace, 'extract-samples.ts'));
  cpSync(join(import.meta.dirname, 'tsconfig.json'), join(workspace, 'tsconfig.json'));
  Object.entries({ 'SKILL.md': '# Skill\n', ...docs }).forEach(([rel, text]) => {
    const file = join(root, 'plugins', 'tddux', 'skills', 'tddux-red', rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  });
  const result = spawnSync(process.execPath, [join(workspace, 'extract-samples.ts')], { encoding: 'utf8', env: { ...process.env } });

  return { code: result.status, out: `${result.stdout}${result.stderr}` };
}

test('one clean fence compiles green as one module', (t) => {
  const result = runCopy(t, { 'references/a.md': clean });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /SUMMARY: RED-SAMPLES GREEN -- 1 module\(s\) tsc --strict --noEmit clean, 0 skipped/);
});

test('a fence that does not compile turns the harness red', (t) => {
  const result = runCopy(t, { 'references/a.md': broken });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /SUMMARY: RED-SAMPLES RED -- tsc --strict --noEmit failed over 1 module\(s\)/);
});

test('two fences declaring the same file name fail and name it', (t) => {
  const named = '```ts\n// sum-of.ts -- the module\nexport const one = 1;\n```\n';
  const result = runCopy(t, { 'references/a.md': `${named}\n${named}` });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /SUMMARY: RED-SAMPLES RED -- two fences in \S+ declare a\/sum-of\.ts/);
});

test('an unterminated fence fails and names its file', (t) => {
  const result = runCopy(t, { 'references/a.md': '```ts\nexport const one = 1;\n' });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /SUMMARY: RED-SAMPLES RED -- unterminated code fence in \S+a\.md/);
});

test('a tree without fences reports the empty-tree green line', (t) => {
  const result = runCopy(t, { 'references/a.md': '# No code here\n', 'references/README.md': clean });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /SUMMARY: RED-SAMPLES GREEN -- 0 modules to compile \(empty-refs baseline\)/);
});

test('an ignore fence is counted as skipped, not compiled', (t) => {
  const result = runCopy(t, { 'references/a.md': `${clean}\n\`\`\`ts ignore\nconst x: number = "x";\n\`\`\`\n` });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /extract-samples: 1 module\(s\) extracted, 1 fence\(s\) skipped \(ts ignore\)/);
  assert.match(result.out, /SUMMARY: RED-SAMPLES GREEN -- 1 module\(s\) tsc --strict --noEmit clean, 1 skipped/);
});
