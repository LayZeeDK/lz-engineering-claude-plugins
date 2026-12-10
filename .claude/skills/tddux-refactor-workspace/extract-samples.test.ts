import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';

interface Run {
  readonly code: number | null;
  readonly out: string;
  readonly samples: string;
}

const clean = '```ts\nexport const one: number = 1;\n```\n';
const broken = '```ts\nexport const one: number = "one";\n```\n';

// The script climbs three folders to the repository root, so the copy sits at the workspace depth of a temp tree,
// beside the real tsconfig.json and a junction to the workspace's node_modules (the compiler the script starts), with
// a tddux-refactor references folder holding the given Markdown files. The junction is unlinked before the temp tree
// is removed, so the removal never reaches the real node_modules.
function runCopy(t: TestContext, docs: Readonly<Record<string, string>>): Run {
  const root = mkdtempSync(join(tmpdir(), 'extract-samples-'));
  const workspace = join(root, '.claude', 'skills', 'tddux-refactor-workspace');
  const modules = join(workspace, 'node_modules');
  t.after(() => {
    if (existsSync(modules)) {
      unlinkSync(modules);
    }

    rmSync(root, { recursive: true, force: true });
  });
  mkdirSync(workspace, { recursive: true });
  symlinkSync(join(import.meta.dirname, 'node_modules'), modules, 'junction');
  cpSync(join(import.meta.dirname, 'extract-samples.ts'), join(workspace, 'extract-samples.ts'));
  cpSync(join(import.meta.dirname, 'tsconfig.json'), join(workspace, 'tsconfig.json'));
  Object.entries(docs).forEach(([rel, text]) => {
    const file = join(root, 'plugins', 'tddux', 'skills', 'tddux-refactor', 'references', rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  });
  const result = spawnSync(process.execPath, [join(workspace, 'extract-samples.ts')], { encoding: 'utf8', env: { ...process.env } });

  return { code: result.status, out: `${result.stdout}${result.stderr}`, samples: join(workspace, 'samples') };
}

test('one clean fence compiles green as one module', (t) => {
  const result = runCopy(t, { 'refactorings-catalog/a.md': clean });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /SUMMARY: FWL-04 GREEN -- 1 module\(s\) tsc --strict --noEmit clean, 0 skipped/);
});

test('a fence that does not compile turns the harness red', (t) => {
  const result = runCopy(t, { 'patterns-catalog/a.md': broken });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /SUMMARY: FWL-04 RED -- tsc --strict --noEmit failed over 1 module\(s\)/);
});

test('the same leaf name in two catalogs gives two modules', (t) => {
  const result = runCopy(t, { 'patterns-catalog/factory.md': clean, 'extra-patterns-catalog/factory.md': clean });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /SUMMARY: FWL-04 GREEN -- 2 module\(s\) tsc --strict --noEmit clean, 0 skipped/);
});

test('an unterminated fence fails and names its file', (t) => {
  const result = runCopy(t, { 'functional-catalog/a.md': '```ts\nexport const one = 1;\n' });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /SUMMARY: FWL-04 RED -- unterminated code fence in \S+a\.md/);
});

test('a tree without fences reports the empty-tree green line', (t) => {
  const result = runCopy(t, { 'refactorings-catalog/a.md': '# No code here\n', 'refactorings-catalog/README.md': clean, 'other/b.md': clean });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /SUMMARY: FWL-04 GREEN -- 0 modules to compile \(empty-catalog baseline\)/);
});

test('a tilde fence is extracted and compiled', (t) => {
  const result = runCopy(t, { 'refactorings-catalog/a.md': '~~~ts\nexport const one: number = 1;\n~~~\n' });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /SUMMARY: FWL-04 GREEN -- 1 module\(s\) tsc --strict --noEmit clean, 0 skipped/);
  assert.ok(existsSync(join(result.samples, 'fowler-a-1.ts')));
});

test('each TypeScript fence language becomes a sample with its own extension', (t) => {
  const fences = ['tsx', 'mts', 'cts', 'typescript'].map((lang) => `\`\`\`${lang}\nexport const one: number = 1;\n\`\`\`\n`).join('\n');
  const result = runCopy(t, { 'refactorings-catalog/a.md': fences });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /SUMMARY: FWL-04 GREEN -- 4 module\(s\) tsc --strict --noEmit clean, 0 skipped/);
  assert.deepEqual(
    ['fowler-a-1.tsx', 'fowler-a-2.mts', 'fowler-a-3.cts', 'fowler-a-4.ts'].map((name) => existsSync(join(result.samples, name))),
    [true, true, true, true],
  );
});

test('syntax that is not erasable turns the harness red', (t) => {
  const result = runCopy(t, { 'refactorings-catalog/a.md': '```ts\nexport enum Color { Red }\n```\n' });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /TS1294/);
  assert.match(result.out, /SUMMARY: FWL-04 RED -- tsc --strict --noEmit failed over 1 module\(s\)/);
});

test('a ts fence inside a longer fence is body text, not a sample', (t) => {
  const result = runCopy(t, { 'refactorings-catalog/a.md': '````md\n```ts\nexport const one: number = "one";\n```\n````\n' });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /SUMMARY: FWL-04 GREEN -- 0 modules to compile \(empty-catalog baseline\)/);
});

test('a marker line with an info string does not close a fence', (t) => {
  const result = runCopy(t, { 'refactorings-catalog/a.md': '```ts\nexport const two: number = 2;\n```ts\nexport const three: number = 3;\n```\n' });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /extract-samples: 1 module\(s\) extracted, 0 fence\(s\) skipped \(ts ignore\)/);
});

test('a tilde fence does not close on a backtick marker', (t) => {
  const result = runCopy(t, { 'refactorings-catalog/a.md': '~~~ts\nexport const one: number = 1;\n```\n' });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /SUMMARY: FWL-04 RED -- unterminated code fence in \S+a\.md/);
});

test('an ignore fence is counted as skipped, not compiled', (t) => {
  const result = runCopy(t, { 'pattern-refactorings-catalog/a.md': `${clean}\n\`\`\`ts ignore\nconst x: number = "x";\n\`\`\`\n` });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /extract-samples: 1 module\(s\) extracted, 1 fence\(s\) skipped \(ts ignore\)/);
  assert.match(result.out, /SUMMARY: FWL-04 GREEN -- 1 module\(s\) tsc --strict --noEmit clean, 1 skipped/);
});
