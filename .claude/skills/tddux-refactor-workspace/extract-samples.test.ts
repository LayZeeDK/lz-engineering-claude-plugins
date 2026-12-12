import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { pathToFileURL } from 'node:url';

import { extractSamples } from './extract-samples.ts';

const repo = join(import.meta.dirname, '..', '..', '..');

interface Run {
  readonly code: number | null;
  readonly out: string;
  readonly samples: string;
}

const catalogs = ['refactorings-catalog', 'pattern-refactorings-catalog', 'patterns-catalog', 'extra-patterns-catalog', 'functional-catalog'];

// A repository root holding the five catalog folders and the given Markdown files, each path relative to references.
function catalogRoot(parent: string, docs: Readonly<Record<string, string>>): string {
  const references = join(parent, 'plugins', 'tddux', 'skills', 'tddux-refactor', 'references');

  catalogs.forEach((catalog) => mkdirSync(join(references, catalog), { recursive: true }));
  Object.entries(docs).forEach(([rel, text]) => {
    const file = join(references, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  });

  return parent;
}

// The script climbs three folders to the repository root, so the copy sits at the workspace depth of a temp tree,
// beside the real tsconfig.json, is-main.ts and a junction to the workspace's node_modules (the compiler the script
// starts), with the five catalog folders and the given Markdown files. setup runs on the workspace copy before the
// script. The junction is unlinked before the temp tree is removed, so the removal never reaches the real node_modules.
function runCopy(t: TestContext, docs: Readonly<Record<string, string>>, setup: (workspace: string) => void = () => {}): Run {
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
  cpSync(join(repo, 'tools', 'evals', 'is-main.ts'), join(root, 'tools', 'evals', 'is-main.ts'));
  ['erasable-fences.ts', 'catalog-walk.ts'].forEach((name) => {
    cpSync(join(import.meta.dirname, 'tools', 'lib', name), join(workspace, 'tools', 'lib', name));
  });
  catalogRoot(root, docs);
  setup(workspace);
  const result = spawnSync(process.execPath, [join(workspace, 'extract-samples.ts')], { encoding: 'utf8', env: { ...process.env } });

  return { code: result.status, out: `${result.stdout}${result.stderr}`, samples: join(workspace, 'samples') };
}

// The folder the walk reads, the summary label, the sample name prefix and the empty-tree baseline name.
const docDir = 'refactorings-catalog';
const label = 'FWL-04';
const samplePrefix = 'fowler-';
const baseline = 'empty-catalog';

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

test('Markdown outside the catalogs is not read', (t) => {
  const result = runCopy(t, { 'notes/b.md': broken });

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(baselineLine), result.out);
});

test('a missing catalog folder fails and names it', (t) => {
  const result = runCopy(t, { [`${docDir}/a.md`]: clean }, (workspace) => {
    rmSync(join(workspace, '..', '..', '..', 'plugins', 'tddux', 'skills', 'tddux-refactor', 'references', 'functional-catalog'), { recursive: true });
  });

  assert.equal(result.code, 1, result.out);
  assert.ok(result.out.endsWith(`SUMMARY: ${label} RED -- missing catalog folder ${join('plugins', 'tddux', 'skills', 'tddux-refactor', 'references', 'functional-catalog')}\n`), result.out);
});

test('extractSamples numbers the samples of each leaf, counts ignore fences and reports every problem', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'extract-samples-core-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  catalogRoot(root, {
    'refactorings-catalog/a.md': `\`\`\`js\nx\n\`\`\`\n\`\`\`ts IGNORE\nx\n\`\`\`\n${clean}\`\`\`tsx\nexport const two = 2;\n\`\`\`\n`,
    'refactorings-catalog/README.md': clean,
    'patterns-catalog/b-walkthrough.md': '```ts\nconst three = 3;\n```\n',
    'extra-patterns-catalog/c.md': '```ts\nopen\n',
  });
  rmSync(join(root, 'plugins', 'tddux', 'skills', 'tddux-refactor', 'references', 'pattern-refactorings-catalog'), { recursive: true });

  const references = join('plugins', 'tddux', 'skills', 'tddux-refactor', 'references');

  assert.deepEqual(extractSamples(root), {
    samples: [
      { name: 'fowler-a-1.ts', code: 'export const one: number = 1;' },
      { name: 'fowler-a-2.tsx', code: 'export const two = 2;' },
      { name: 'gof-b-walkthrough-1.ts', code: 'const three = 3;\n\nexport {};\n' },
      { name: 'extra-c-1.ts', code: 'open\n\n\nexport {};\n' },
    ],
    skipped: 1,
    problems: [
      `missing catalog folder ${join(references, 'pattern-refactorings-catalog')}`,
      `unterminated code fence in ${join(references, 'extra-patterns-catalog', 'c.md')}`,
    ],
  });
});

test('the same leaf name in each catalog gives one module per catalog, named for its catalog', (t) => {
  const result = runCopy(t, Object.fromEntries(catalogs.map((catalog) => [`${catalog}/factory.md`, clean])));

  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.endsWith(greenLine(5, 0)), result.out);
  assert.deepEqual(readdirSync(result.samples).sort(), [
    'extra-factory-1.ts',
    'fowler-factory-1.ts',
    'functional-factory-1.ts',
    'gof-factory-1.ts',
    'kerievsky-factory-1.ts',
  ]);
});

test('syntax that is not erasable in a catalog leaf fails before any sample is extracted', (t) => {
  const result = runCopy(t, { 'refactorings-catalog/a.md': '```ts\nexport enum Color { Red }\n```\n' });

  assert.equal(result.code, 1, result.out);
  assert.equal(
    result.out,
    [
      'erasable-fences: 1 fence(s) compiled, 1 TS1294 finding(s)',
      "plugins/tddux/skills/tddux-refactor/references/refactorings-catalog/a.md:2: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.",
      'SUMMARY: FWL-04 RED -- 1 shipped fence(s) use syntax Node.js type stripping cannot erase',
      '',
    ].join('\n'),
  );
});

test('the erasable pass also reads ignore fences outside the catalogs', (t) => {
  const result = runCopy(t, {
    'refactorings-catalog/a.md': clean,
    '../../tddux-tpp/references/b.md': '```ts ignore\nclass A {\n  constructor(private n: number) {}\n}\n```\n',
  });

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /^erasable-fences: 2 fence\(s\) compiled, 1 TS1294 finding\(s\)\n/);
  assert.match(result.out, /plugins\/tddux\/skills\/tddux-tpp\/references\/b\.md:3: /);
  assert.doesNotMatch(result.out, /extract-samples:/);
});

test('the erasable line comes before the extract line on a clean tree', (t) => {
  const result = runCopy(t, { 'refactorings-catalog/a.md': clean });

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /^erasable-fences: 1 fence\(s\) compiled, 0 TS1294 finding\(s\)\nextract-samples: 1 module\(s\) extracted/);
});

test('every problem is named in the red summary, separated by semicolons', (t) => {
  const result = runCopy(t, { 'extra-patterns-catalog/c.md': '```ts\nopen\n' }, (workspace) => {
    rmSync(join(workspace, '..', '..', '..', 'plugins', 'tddux', 'skills', 'tddux-refactor', 'references', 'functional-catalog'), { recursive: true });
  });
  const references = join('plugins', 'tddux', 'skills', 'tddux-refactor', 'references');

  assert.equal(result.code, 1, result.out);
  assert.ok(
    result.out.endsWith(
      `SUMMARY: FWL-04 RED -- missing catalog folder ${join(references, 'functional-catalog')}; unterminated code fence in ${join(references, 'extra-patterns-catalog', 'c.md')}\n`,
    ),
    result.out,
  );
});

test('importing extract-samples.ts runs no check', () => {
  const href = JSON.stringify(pathToFileURL(join(import.meta.dirname, 'extract-samples.ts')).href);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${href}); console.log(String(process.exitCode));`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, 'undefined\n']);
});
