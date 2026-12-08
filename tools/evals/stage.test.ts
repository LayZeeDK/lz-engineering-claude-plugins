import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { caseTarget, casesTree, extractTar, git, pluginDir, pluginTree, resolveCommit, stageRef, tarCommand } from './stage.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-stage-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

function escapeRegExp(text: string): string {
  return text.replaceAll(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}

function commitAll(repo: string, message: string): string {
  git(repo, ['add', '-A']);
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '-m', message]);

  return git(repo, ['rev-parse', 'HEAD']);
}

function demoRepo(name: string): string {
  const repo = `${root}/${name}`;
  mkdirSync(repo, { recursive: true });
  git(repo, ['init', '-q']);
  put(`${repo}/plugins/tddux/.claude-plugin/plugin.json`, '{"name":"tddux"}\n');
  put(`${repo}/plugins/tddux/skills/demo/SKILL.md`, '---\nname: demo\ndescription: demo\n---\n');
  put(`${repo}/evals/tddux/demo/suite.json`, '{"backend":"plugin-eval"}\n');
  put(`${repo}/evals/tddux/demo/demo-01/prompt.md`, 'Say hello.\n');
  put(`${repo}/evals/tddux/demo/demo-01/graders/hello.md`, '---\ntype: regex\npattern: hello\n---\n');
  put(`${repo}/evals/tddux-apply/apply/suite.json`, '{"backend":"slim"}\n');
  put(`${repo}/evals/tddux-apply/apply/apply-01/prompt.md`, 'Make it pass.\n');

  return repo;
}

test('stageRef packages the commit and the committed plugin-eval cases, and reuses the plugin on a second call', () => {
  const repo = demoRepo('stage');
  const sha = commitAll(repo, 'demo');
  // The working tree is not what gets staged.
  put(`${repo}/plugins/tddux/skills/demo/SKILL.md`, 'edited, not committed\n');
  const stageRoot = `${root}/stage-out`;

  const staged = stageRef(repo, stageRoot, sha);
  const dir = `${stageRoot}/${sha.slice(0, 12)}`;
  assert.equal(staged.target, caseTarget(stageRoot, sha, casesTree(repo)));
  assert.match(staged.target, new RegExp(`^${dir}/tddux-[0-9a-f]{12}$`));
  assert.equal(readFileSync(`${dir}/plugin/skills/demo/SKILL.md`, 'utf8'), '---\nname: demo\ndescription: demo\n---\n');
  assert.equal(readFileSync(`${staged.target}/.claude-plugin/plugin.json`, 'utf8'), '{"name":"tddux"}\n');
  assert.deepEqual(readdirSync(`${staged.target}/evals`), ['demo-01']);
  assert.ok(existsSync(`${staged.target}/evals/demo-01/graders/hello.md`));
  assert.equal(existsSync(`${dir}/plugin/evals`), false);
  assert.deepEqual(staged, { sha, pluginTree: pluginTree(repo, sha), casesTree: casesTree(repo), cases: ['demo-01'], target: staged.target });
  assert.deepEqual(readdirSync(stageRoot), [sha.slice(0, 12)]);

  const pluginMtime = statSync(`${dir}/plugin`).mtimeMs;
  const caseMtime = statSync(staged.target).mtimeMs;
  assert.deepEqual(stageRef(repo, stageRoot, sha), staged);
  assert.deepEqual([statSync(`${dir}/plugin`).mtimeMs, statSync(staged.target).mtimeMs], [pluginMtime, caseMtime]);
});

test('stageRef stages each committed cases tree in its own case target and never rebuilds one in use', () => {
  const repo = demoRepo('per-tree');
  const sha = commitAll(repo, 'demo');
  const stageRoot = `${root}/per-tree-out`;
  const first = stageRef(repo, stageRoot, sha);
  const firstMtime = statSync(first.target).mtimeMs;

  put(`${repo}/evals/tddux/demo/demo-02/prompt.md`, 'Say bye.\n');
  commitAll(repo, 'second case');
  const second = stageRef(repo, stageRoot, sha);

  assert.notEqual(second.target, first.target);
  assert.deepEqual([first.cases, second.cases, second.casesTree], [['demo-01'], ['demo-01', 'demo-02'], casesTree(repo)]);
  assert.deepEqual([readdirSync(`${first.target}/evals`), statSync(first.target).mtimeMs], [['demo-01'], firstMtime]);
  assert.deepEqual(readdirSync(`${second.target}/evals`), ['demo-01', 'demo-02']);
});

test('an uncommitted case is not staged', () => {
  const repo = demoRepo('uncommitted');
  const sha = commitAll(repo, 'demo');
  put(`${repo}/evals/tddux/demo/demo-09/prompt.md`, 'Not committed.\n');

  const staged = stageRef(repo, `${root}/uncommitted-out`, sha);
  assert.deepEqual(readdirSync(`${staged.target}/evals`), ['demo-01']);
});

test('two plugin-eval cases with one name in different suites are refused', () => {
  const repo = demoRepo('twins');
  put(`${repo}/evals/tddux/other/suite.json`, '{"backend":"plugin-eval"}\n');
  put(`${repo}/evals/tddux/other/demo-01/prompt.md`, 'Twin.\n');
  const sha = commitAll(repo, 'twins');

  assert.throws(() => stageRef(repo, `${root}/twins-out`, sha), /two committed cases are named demo-01/);
});

test('resolveCommit gives the full sha of a ref and names a ref that is no commit', () => {
  const repo = demoRepo('refs');
  const sha = commitAll(repo, 'demo');

  assert.equal(resolveCommit(repo, 'HEAD'), sha);
  assert.equal(resolveCommit(repo, sha.slice(0, 7)), sha);
  assert.throws(() => resolveCommit(repo, 'no-such-ref'), /no-such-ref names no commit/);
});

function bareRepo(name: string): string {
  const repo = `${root}/${name}`;
  mkdirSync(repo, { recursive: true });
  git(repo, ['init', '-q']);

  return repo;
}

test('stageRef stages the plugin folder each commit holds, on both sides of a plugin-folder rename', () => {
  const repo = bareRepo('rename');
  put(`${repo}/plugins/old-plugin/.claude-plugin/plugin.json`, '{"name":"demo"}\n');
  put(`${repo}/plugins/old-plugin/skills/demo/SKILL.md`, '---\nname: demo\ndescription: demo\n---\n');
  const before = commitAll(repo, 'old folder');
  git(repo, ['mv', 'plugins/old-plugin', 'plugins/new-plugin']);
  const after = commitAll(repo, 'renamed folder');
  const stageRoot = `${root}/rename-out`;

  assert.deepEqual([pluginDir(repo, before), pluginDir(repo, after)], ['plugins/old-plugin', 'plugins/new-plugin']);
  assert.equal(pluginTree(repo, before), pluginTree(repo, after));

  for (const sha of [before, after]) {
    const staged = stageRef(repo, stageRoot, sha);
    const dir = `${stageRoot}/${sha.slice(0, 12)}`;
    assert.equal(staged.pluginTree, pluginTree(repo, sha));
    assert.deepEqual(readdirSync(`${dir}/plugin`).sort(), ['.claude-plugin', 'skills']);
    assert.equal(readFileSync(`${dir}/plugin/.claude-plugin/plugin.json`, 'utf8'), '{"name":"demo"}\n');
    assert.equal(readFileSync(`${dir}/plugin/skills/demo/SKILL.md`, 'utf8'), '---\nname: demo\ndescription: demo\n---\n');
  }
});

test('pluginDir refuses a commit with two plugin folders and names the sha and the count', () => {
  const repo = bareRepo('two-plugins');
  put(`${repo}/plugins/first-plugin/.claude-plugin/plugin.json`, '{"name":"first"}\n');
  put(`${repo}/plugins/second-plugin/.claude-plugin/plugin.json`, '{"name":"second"}\n');
  const sha = commitAll(repo, 'two plugins');

  assert.throws(() => pluginDir(repo, sha), new RegExp(`^Error: ${sha} has 2 plugin folders under plugins/; staging needs exactly one$`));
  assert.throws(() => stageRef(repo, `${root}/two-plugins-out`, sha), /has 2 plugin folders/);
});

test('pluginDir refuses a commit with no plugins folder and names the count 0', () => {
  const repo = bareRepo('no-plugins');
  put(`${repo}/README.md`, 'No plugin here.\n');
  const sha = commitAll(repo, 'no plugins');

  assert.throws(() => pluginDir(repo, sha), new RegExp(`^Error: ${sha} has 0 plugin folders under plugins/; staging needs exactly one$`));
});

test('pluginDir counts only folders under plugins/, so a lone file there leaves the count at 0', () => {
  const repo = bareRepo('file-only');
  put(`${repo}/plugins/README.md`, 'Only a file.\n');
  const sha = commitAll(repo, 'file only');

  assert.throws(() => pluginDir(repo, sha), /has 0 plugin folders/);
});

test('casesTree is none when HEAD has no evals folder', () => {
  const repo = `${root}/no-evals`;
  mkdirSync(repo, { recursive: true });
  git(repo, ['init', '-q']);
  put(`${repo}/plugins/tddux/.claude-plugin/plugin.json`, '{"name":"tddux"}\n');
  const sha = commitAll(repo, 'plugin only');

  assert.equal(casesTree(repo), 'none');
  const staged = stageRef(repo, `${root}/no-evals-out`, sha);
  assert.deepEqual([existsSync(`${staged.target}/evals`), staged.cases], [false, []]);
});

test('tarCommand picks the tar under SystemRoot on Windows and tar from PATH elsewhere', () => {
  assert.deepEqual(
    [tarCommand('win32', {}), tarCommand('win32', { SystemRoot: 'D:\\Win' }), tarCommand('linux', { SystemRoot: 'D:\\Win' })],
    ['C:\\Windows\\System32\\tar.exe', 'D:\\Win\\System32\\tar.exe', 'tar'],
  );
});

test('extractTar unpacks a tar file, and names the tar command and the file when it cannot', () => {
  const repo = demoRepo('tar');
  const sha = commitAll(repo, 'demo');
  const tarFile = `${root}/tar-in.tar`;
  git(repo, ['archive', '--format=tar', '-o', tarFile, `${sha}:plugins/tddux`]);

  extractTar(tarFile, `${root}/tar-out`);
  assert.equal(readFileSync(`${root}/tar-out/.claude-plugin/plugin.json`, 'utf8'), '{"name":"tddux"}\n');

  const missing = `${root}/no-such.tar`;
  const start = `${tarCommand(process.platform, process.env)} -xf ${missing} exited `;
  assert.throws(() => extractTar(missing, `${root}/tar-missing`), new RegExp(`^Error: ${escapeRegExp(start)}\\d+: \\S[\\s\\S]*\\S$`));
});
