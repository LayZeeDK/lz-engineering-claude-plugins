import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';

interface Run {
  readonly code: number | null;
  readonly out: string;
  readonly samples: string;
}

// The script climbs three folders to the repository root, so the copy sits at the workspace depth of a temp tree,
// beside the real tsconfig.json and a junction to the workspace's node_modules (the compiler the script starts), with
// a tddux-red skill folder holding the given Markdown files. setup runs on the workspace copy before the script. The
// junction is unlinked before the temp tree is removed, so the removal never reaches the real node_modules.
function runCopy(t: TestContext, docs: Readonly<Record<string, string>>, setup: (workspace: string) => void = () => {}): Run {
  const root = mkdtempSync(join(tmpdir(), 'extract-samples-'));
  const workspace = join(root, '.claude', 'skills', 'tddux-red-workspace');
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
  Object.entries({ 'SKILL.md': '# Skill\n', ...docs }).forEach(([rel, text]) => {
    const file = join(root, 'plugins', 'tddux', 'skills', 'tddux-red', rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  });
  setup(workspace);
  const result = spawnSync(process.execPath, [join(workspace, 'extract-samples.ts')], { encoding: 'utf8', env: { ...process.env } });

  return { code: result.status, out: `${result.stdout}${result.stderr}`, samples: join(workspace, 'samples') };
}

// The folder the walk reads, the summary label, the sample name prefix and the empty-tree baseline name.
const docDir = 'references';
const label = 'RED-SAMPLES';
const samplePrefix = '';
const baseline = 'empty-refs';

// shared tests: begin
// This block is kept identical with the other workspace's extract-samples.test.ts, and tools/evals/copies.test.ts
// fails when the two copies differ. Change both copies the same way.
const clean = '```ts\nexport const one: number = 1;\n```\n';
const broken = '```ts\nexport const one: number = "one";\n```\n';
const greenLine = (modules: number, skipped: number) =>
  `SUMMARY: ${label} GREEN -- ${String(modules)} module(s) tsc --strict --noEmit clean, ${String(skipped)} skipped\n`;
const baselineLine = `SUMMARY: ${label} GREEN -- 0 modules to compile (${baseline} baseline)\n`;
const unterminatedLine = new RegExp(`SUMMARY: ${label} RED -- unterminated code fence in \\S+a\\.md\\n`);

test('one clean fence compiles green as one module', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: clean });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(greenLine(1, 0)), result.out);
});

test('a fence that does not compile turns the harness red', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: broken });

  assert.equal(result.code, 1, result.out);
  assert.ok(result.out.endsWith(`SUMMARY: ${label} RED -- tsc --strict --noEmit failed over 1 module(s)\n`), result.out);
});

test('an unterminated fence fails and names its file', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: '```ts\nexport const one = 1;\n' });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, unterminatedLine);
});

test('a tree without fences reports the empty-tree green line and leaves an empty samples folder', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: '# No code here\n', [`${docDir}/README.md`]: clean });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(baselineLine), result.out);
  assert.deepEqual(readdirSync(result.samples), []);
});

test('Markdown outside the walked folders is not read, and a missing walked folder is empty', (t) => {
  const result = runCopy(t, { 'notes/b.md': broken });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(baselineLine), result.out);
});

test('the walk reaches a subfolder and reads only Markdown files', (t) => {
  const result = runCopy(t, { [`${docDir}/sub/b.md`]: clean, [`${docDir}/c.txt`]: broken });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(greenLine(1, 0)), result.out);
  assert.ok(existsSync(join(result.samples, `${samplePrefix}b-1.ts`)));
});

test('a stale samples folder from an earlier run is replaced', (t) => {
  const stale = (workspace: string) => join(workspace, 'samples', 'old', 'x.ts');
  const result = runCopy(t, { [`${docDir}/a.md`]: clean }, (workspace) => {
    mkdirSync(dirname(stale(workspace)), { recursive: true });
    writeFileSync(stale(workspace), 'export const x: number = "x";\n');
  });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(greenLine(1, 0)), result.out);
  assert.equal(existsSync(join(result.samples, 'old')), false);
});

test('a tilde fence is extracted and compiled', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: '~~~ts\nexport const one: number = 1;\n~~~\n' });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(greenLine(1, 0)), result.out);
  assert.ok(existsSync(join(result.samples, `${samplePrefix}a-1.ts`)));
});

test('each TypeScript fence language becomes a sample with its own extension', (t) => {
  const fences = ['tsx', 'mts', 'cts', 'typescript'].map((lang) => `\`\`\`${lang}\nexport const one: number = 1;\n\`\`\`\n`).join('\n');
  const result = runCopy(t, { [`${docDir}/a.md`]: fences });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(greenLine(4, 0)), result.out);
  assert.deepEqual(
    ['a-1.tsx', 'a-2.mts', 'a-3.cts', 'a-4.ts'].map((name) => existsSync(join(result.samples, `${samplePrefix}${name}`))),
    [true, true, true, true],
  );
});

test('each sample holds its fence lines, with an empty export only where no line starts with import or export', (t) => {
  const doc = [
    '    ```ts',
    "    export const indented: number = 'x';",
    '    ```',
    '',
    '```ts',
    'export const one: number = 1;',
    'export const two: number = 2;',
    '```   ',
    '',
    '```ts',
    'declare const reexport: number;',
    'reexport;',
    '```',
    '',
  ].join('\n');
  const result = runCopy(t, { [`${docDir}/a.md`]: doc });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(greenLine(2, 0)), result.out);
  assert.deepEqual(
    ['a-1.ts', 'a-2.ts'].map((name) => readFileSync(join(result.samples, `${samplePrefix}${name}`), 'utf8')),
    ['export const one: number = 1;\nexport const two: number = 2;', 'declare const reexport: number;\nreexport;\n\nexport {};\n'],
  );
});

test('a marker line followed by a line separator is not a fence', (t) => {
  const doc = `\`\`\`ts${String.fromCharCode(0x2028)}\nexport const one: number = "one";\n\`\`\`\n`;
  const result = runCopy(t, { [`${docDir}/a.md`]: doc });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, unterminatedLine);
});

test('a ts fence inside a longer fence is body text, not a sample', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: '````md\n```ts\nexport const one: number = "one";\n```\n````\n' });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(baselineLine), result.out);
});

test('a marker line with an info string does not close a fence', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: '```ts\nexport const two: number = 2;\n```ts\nexport const three: number = 3;\n```\n' });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /^extract-samples: 1 module\(s\) extracted, 0 fence\(s\) skipped \(ts ignore\)$/m);
});

test('a tilde fence does not close on a backtick marker', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: '~~~ts\nexport const one: number = 1;\n```\n' });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, unterminatedLine);
});

test('an ignore fence is counted as skipped, not compiled', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: `${clean}\n\`\`\`ts ignore\nconst x: number = "x";\n\`\`\`\n` });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /^extract-samples: 1 module\(s\) extracted, 1 fence\(s\) skipped \(ts ignore\)$/m);
  assert.ok(result.out.endsWith(greenLine(1, 1)), result.out);
});
// shared tests: end

test('two fences declaring the same file name fail and name it', (t) => {
  const named = '```ts\n// sum-of.ts -- the module\nexport const one = 1;\n```\n';
  const result = runCopy(t, { 'references/a.md': `${named}\n${named}` });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /SUMMARY: RED-SAMPLES RED -- two fences in \S+ declare a\/sum-of\.ts/);
});

test('a fence that names its file on its first line keeps its own extension, and a later name comment names nothing', (t) => {
  const named = '```tsx\n// view.ts -- the view\nexport const one: number = 1;\n```\n';
  const later = '```ts\nexport const two: number = 2; // sum-of.ts\n```\n';
  const result = runCopy(t, { 'references/a.md': `${named}\n${later}` });

  assert.equal(result.code, 0, result.out);
  assert.deepEqual(
    ['a/view.tsx', 'a-2.ts', 'a/sum-of.ts'].map((name) => existsSync(join(result.samples, name))),
    [true, true, false],
  );
});

test('syntax that is not erasable turns the harness red', (t) => {
  const result = runCopy(t, { 'references/a.md': '```ts\nexport enum Color { Red }\n```\n' });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /TS1294/);
  assert.match(result.out, /SUMMARY: RED-SAMPLES RED -- tsc --strict --noEmit failed over 1 module\(s\)/);
});
