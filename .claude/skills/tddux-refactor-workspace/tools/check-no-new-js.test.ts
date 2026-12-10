import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { findScriptViolations, listWorkspaceFiles, parseGrandfatherList } from './check-no-new-js.ts';

// git ranks these above cwd, so an inherited value (a git hook sets them) would aim the scratch-repo calls,
// listWorkspaceFiles included, at the real repository or its index.
for (const key of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_COMMON_DIR']) {
  delete process.env[key];
}

const workspace = '.claude/skills/tddux-red-workspace';

test('reports a .mjs under a workspace that is not grandfathered', () => {
  assert.deepEqual(findScriptViolations([`${workspace}/new.mjs`], []), {
    added: [`${workspace}/new.mjs`],
    stale: [],
  });
});

test('reports a .js or .cjs the same way and matches the extension case-insensitively', () => {
  const listed = [`${workspace}/b.js`, `${workspace}/c.MJS`, `${workspace}/a.Js`, `${workspace}/x.cjs`, `${workspace}/y.CJS`];

  assert.deepEqual(findScriptViolations(listed, []), {
    added: [`${workspace}/a.Js`, `${workspace}/b.js`, `${workspace}/c.MJS`, `${workspace}/x.cjs`, `${workspace}/y.CJS`],
    stale: [],
  });
});

test('passes a grandfathered path', () => {
  const path = `${workspace}/grade.mjs`;

  assert.deepEqual(findScriptViolations([path], [path]), { added: [], stale: [] });
});

test('ignores other extensions under a workspace', () => {
  const listed = ['x.ts', 'x.mts', 'x.cts', 'x.json', 'x.md', 'x.sh', 'x.py', 'x.mjs.map'].map((name) => `${workspace}/${name}`);

  assert.deepEqual(findScriptViolations(listed, []), { added: [], stale: [] });
});

test('ignores any path with a node_modules segment', () => {
  const listed = [`${workspace}/node_modules/dep/index.js`, `${workspace}/e2e/node_modules/x.mjs`];

  assert.deepEqual(findScriptViolations(listed, []), { added: [], stale: [] });
});

test('ignores .mjs and .js outside .claude/skills/*-workspace/', () => {
  const listed = ['plugins/tddux/x.mjs', '.claude/skills/tddux-red/scripts/x.mjs', '.claude/skills/x-workspace-old/y.mjs'];

  assert.deepEqual(findScriptViolations(listed, []), { added: [], stale: [] });
});

test('reports a grandfathered path that is no longer listed as stale', () => {
  const kept = `${workspace}/kept.mjs`;
  const gone = `${workspace}/gone.mjs`;

  assert.deepEqual(findScriptViolations([kept], [kept, gone]), { added: [], stale: [gone] });
});

test('parseGrandfatherList drops blank and # lines, trims entries, and accepts CRLF', () => {
  const text = '# header\r\n\r\n  a/b.mjs  \r\n# note\r\nc/d.js\r\n   \r\n';

  assert.deepEqual(parseGrandfatherList(text), ['a/b.mjs', 'c/d.js']);
});

test('parseGrandfatherList splits on a bare line feed too', () => {
  assert.deepEqual(parseGrandfatherList('a/b.mjs\n# note\nc/d.js\n'), ['a/b.mjs', 'c/d.js']);
});

test('reports an unlisted grandfathered path as stale in sorted order', () => {
  const listed = [`${workspace}/kept.mjs`];
  const grandfathered = [`${workspace}/kept.mjs`, `${workspace}/c.mjs`, `${workspace}/a.mjs`, `${workspace}/b.mjs`];

  assert.deepEqual(findScriptViolations(listed, grandfathered), {
    added: [],
    stale: [`${workspace}/a.mjs`, `${workspace}/b.mjs`, `${workspace}/c.mjs`],
  });
});

test('ignores a .claude/skills path that is nested below another folder', () => {
  const listed = [`plugins/x/${workspace}/nested.mjs`, `docs/.claude/skills/x-workspace/nested.js`];

  assert.deepEqual(findScriptViolations(listed, []), { added: [], stale: [] });
});

const scratchRoot = mkdtempSync(join(tmpdir(), 'check-no-new-js-'));

after(() => rmSync(scratchRoot, { recursive: true, force: true }));

// Every test that needs a repository gets its own, so none depends on what another test left behind.
function scratchRepo() {
  const repo = mkdtempSync(join(scratchRoot, 'repo-'));
  const git = (...args: string[]): string =>
    execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

  git('init', '--quiet');

  return {
    repo,
    git,
    write(path: string, content = ''): void {
      const full = join(repo, path);

      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, content);
    },
  };
}

test('git calls go to the scratch repository even under an inherited GIT_DIR or GIT_INDEX_FILE', () => {
  const { git } = scratchRepo();

  assert.equal(git('rev-parse', '--git-dir').trim(), '.git');
  assert.equal(git('rev-parse', '--git-path', 'index').trim(), '.git/index');
});

test('listWorkspaceFiles lists staged and untracked files but not ignored ones, with no empty entry', () => {
  const ws = '.claude/skills/x-workspace';
  const staged = `${ws}/staged.mjs`;
  const untracked = `${ws}/untracked.mjs`;
  const { repo, git, write } = scratchRepo();

  write('.gitignore', 'node_modules/\nresults/\n');
  write(staged);
  write(untracked);
  write(`${ws}/node_modules/dep/index.js`);
  write(`${ws}/results/out.mjs`);
  write('README.md');
  git('add', '--', staged);

  const listed = listWorkspaceFiles(repo);

  assert.deepEqual([...listed].sort(), [staged, untracked]);
  assert.deepEqual(findScriptViolations(listed, [staged]), { added: [untracked], stale: [] });
});

test('listWorkspaceFiles returns an empty list for a repository with nothing under .claude/skills', () => {
  const { repo, write } = scratchRepo();

  write('README.md');

  assert.deepEqual(listWorkspaceFiles(repo), []);
});

const tools = '.claude/skills/tddux-refactor-workspace/tools';

// The command line climbs four folders from tools/, so a copy at the same depth checks the scratch repository.
function copyCommandLine(grandfathered: string, files: readonly string[]): string {
  const { repo, write } = scratchRepo();
  const copy = join(repo, tools, 'check-no-new-js.ts');

  write(`${tools}/grandfathered-js.txt`, grandfathered);

  for (const file of files) {
    write(file);
  }

  cpSync(join(import.meta.dirname, 'check-no-new-js.ts'), copy);
  cpSync(join(import.meta.dirname, '..', '..', '..', '..', 'tools', 'evals', 'is-main.ts'), join(repo, 'tools', 'evals', 'is-main.ts'));
  writeFileSync(join(repo, 'tools', 'evals', 'package.json'), '{"type":"module"}\n');

  return copy;
}

function runCommandLine(grandfathered: string, files: readonly string[]): { status: number | null; stdout: string } {
  const { status, stdout } = spawnSync(process.execPath, [copyCommandLine(grandfathered, files)], {
    encoding: 'utf8',
    env: { ...process.env },
  });

  return { status, stdout };
}

test('the command line passes a repository whose scripts are all grandfathered and present', () => {
  const kept = `${workspace}/kept.mjs`;

  assert.deepEqual(runCommandLine(`${kept}\n`, [kept]), { status: 0, stdout: 'check-no-new-js: 0 new, 0 stale\n' });
});

test('the command line fails on a new .mjs under a workspace and names it', () => {
  const added = `${workspace}/new.mjs`;

  assert.deepEqual(runCommandLine('', [added]), {
    status: 1,
    stdout: `new script, port it to erasable .ts: ${added}\ncheck-no-new-js: 1 new, 0 stale\n`,
  });
});

test('the command line fails on a grandfathered file that is gone and names it', () => {
  const gone = `${workspace}/gone.mjs`;

  assert.deepEqual(runCommandLine(`${gone}\n`, []), {
    status: 1,
    stdout: `grandfathered file is gone, remove its line: ${gone}\ncheck-no-new-js: 0 new, 1 stale\n`,
  });
});

// The checked-out list, read through the repository path so a Stryker sandbox copy is never the one measured.
function checkedInList(): string {
  return readFileSync(join(import.meta.dirname, '..', '..', '..', '..', tools, 'grandfathered-js.txt'), 'utf8');
}

test('the checked-in grandfather list holds its comment line and no entry', () => {
  const text = checkedInList();

  assert.equal(text.split(/\r?\n/)[0]?.startsWith('# '), true, text);
  assert.deepEqual(parseGrandfatherList(text), []);
});

test('with the checked-in list, a new .mjs fails the command line and a repository without one passes', () => {
  const added = `${workspace}/new.mjs`;

  assert.deepEqual(runCommandLine(checkedInList(), [added]), {
    status: 1,
    stdout: `new script, port it to erasable .ts: ${added}\ncheck-no-new-js: 1 new, 0 stale\n`,
  });
  assert.deepEqual(runCommandLine(checkedInList(), [`${workspace}/kept.ts`]), { status: 0, stdout: 'check-no-new-js: 0 new, 0 stale\n' });
});

test('importing the command line without running it as the entry prints nothing and exits 0', () => {
  const copy = copyCommandLine(`${workspace}/gone.mjs\n`, [`${workspace}/new.mjs`]);
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(copy).href)});`],
    { encoding: 'utf8', env: { ...process.env } },
  );

  assert.deepEqual({ status, stdout }, { status: 0, stdout: '' });
});
