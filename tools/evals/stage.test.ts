import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import {
  buildCaseTarget,
  buildPlugin,
  caseTarget,
  casesTree,
  extractTar,
  git,
  pluginDir,
  pluginTree,
  resolveCommit,
  stageRef,
  tarCommand,
} from './stage.ts';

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

test('git gives back trimmed output, and its error names the command, the folder, the status and git\'s trimmed error text', () => {
  const repo = bareRepo('git-errors');
  const start = `git rev-parse --verify no-such in ${repo} exited 128: fatal: `;

  assert.equal(git(repo, ['rev-parse', '--is-inside-work-tree']), 'true');
  assert.throws(() => git(repo, ['rev-parse', '--verify', 'no-such']), new RegExp(`^Error: ${escapeRegExp(start)}[^\\n]*\\S$`));
});

test('gitIn and extractTar report a git or tar that cannot start as a null status with empty output', () => {
  const env: NodeJS.ProcessEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.toLowerCase() !== 'path'));
  env['PATH'] = `${root}/no-bin`;
  const noWindows = `${root}/no-windows`;
  // The child moves SystemRoot only once it runs: Node.js on Windows x64 aborts at startup (status 134) without a real one.
  const script = [
    `import { extractTar, gitIn } from ${JSON.stringify(new URL('./stage.ts', import.meta.url).href)};`,
    `process.env['SystemRoot'] = ${JSON.stringify(noWindows)};`,
    "console.log(JSON.stringify(gitIn('.', ['status'])));",
    "try { extractTar('missing.tar', 'out'); } catch (error) { console.log(String(error)); }",
  ].join('\n');
  const result = spawnSync(process.execPath, ['--input-type=module', '--eval', script], { cwd: root, env, encoding: 'utf8' });

  assert.deepEqual(
    [result.status, result.stdout.split(/\r?\n/)],
    [0, ['{"status":null,"stdout":"","stderr":""}', `Error: ${tarCommand(process.platform, { SystemRoot: noWindows })} -xf missing.tar exited null: `, '']],
  );
});

test('stageRef stages only cases with a prompt.md in committed suites whose suite.json names plugin-eval', () => {
  const repo = demoRepo('suites');
  put(`${repo}/evals/tddux/demo/shared/data.txt`, 'Not a case.\n');
  put(`${repo}/evals/tddux/slim/suite.json`, '{"backend":"slim"}\n');
  put(`${repo}/evals/tddux/slim/slim-01/prompt.md`, 'Slim.\n');
  put(`${repo}/evals/tddux/notes/README.md`, 'No suite here.\n');
  const sha = commitAll(repo, 'suites');

  const staged = stageRef(repo, `${root}/suites-out`, sha);
  assert.deepEqual([staged.cases, readdirSync(`${staged.target}/evals`)], [['demo-01'], ['demo-01']]);
});

test('stageRef names a committed suite.json its schema refuses by its HEAD path, rather than leaving the suite out', () => {
  const repo = demoRepo('odd-suite');
  put(`${repo}/evals/tddux/odd/suite.json`, '{"backend":"plugin-eval","target":"kata"}\n');
  put(`${repo}/evals/tddux/odd/odd-01/prompt.md`, 'Odd.\n');
  const sha = commitAll(repo, 'odd');

  assert.throws(() => stageRef(repo, `${root}/odd-suite-out`, sha), { message: 'HEAD:evals/tddux/odd/suite.json: target has the wrong type or value' });
});

test('stageRef names a committed suite.json that is not JSON by its HEAD path', () => {
  const repo = demoRepo('broken-suite');
  put(`${repo}/evals/tddux/broken/suite.json`, '{"backend":\n');
  const sha = commitAll(repo, 'broken');

  assert.throws(() => stageRef(repo, `${root}/broken-suite-out`, sha), { message: /^HEAD:evals\/tddux\/broken\/suite\.json is not valid JSON: \S/ });
});

test('stageRef clears copies a stopped run left behind and leaves only plugin/ and the case target', () => {
  const repo = demoRepo('leftovers');
  const sha = commitAll(repo, 'demo');
  const stageRoot = `${root}/leftovers-out`;
  const dir = `${stageRoot}/${sha.slice(0, 12)}`;
  const target = caseTarget(stageRoot, sha, casesTree(repo));
  put(`${dir}/plugin.tmp-${String(process.pid)}/stale.txt`, 'stale\n');
  put(`${target}.tmp-${String(process.pid)}/stale.txt`, 'stale\n');

  const staged = stageRef(repo, stageRoot, sha);
  assert.deepEqual(
    [readdirSync(stageRoot), readdirSync(dir).sort(), staged.cases, readdirSync(`${dir}/plugin`).sort()],
    [[sha.slice(0, 12)], ['plugin', target.slice(dir.length + 1)].sort(), ['demo-01'], ['.claude-plugin', 'skills']],
  );
});

test('stageRef keeps a case target that is already there and lists its case folders in code-unit order', () => {
  const repo = demoRepo('kept');
  const sha = commitAll(repo, 'demo');
  const listed = `${root}/kept-out`;
  const listedTarget = caseTarget(listed, sha, casesTree(repo));
  // U+E000 sorts before U+10000 by UTF-8 bytes (a Linux listing) and after it by UTF-16 code units (.sort()).
  mkdirSync(`${listedTarget}/evals/demo-\u{E000}`, { recursive: true });
  mkdirSync(`${listedTarget}/evals/demo-\u{10000}`, { recursive: true });
  put(`${listedTarget}/evals/notes.md`, 'Not a case.\n');
  const empty = `${root}/kept-empty-out`;
  const emptyTarget = caseTarget(empty, sha, casesTree(repo));
  mkdirSync(emptyTarget, { recursive: true });

  assert.deepEqual(stageRef(repo, listed, sha).cases, ['demo-\u{10000}', 'demo-\u{E000}']);
  assert.deepEqual([stageRef(repo, empty, sha).cases, readdirSync(emptyTarget)], [[], []]);
});

test('buildCaseTarget keeps a target another process put in place first, and rethrows a failed rename when none is there', () => {
  const repo = demoRepo('build');
  const sha = commitAll(repo, 'demo');
  const stageRoot = `${root}/build-out`;
  const dir = `${stageRoot}/${sha.slice(0, 12)}`;
  const staged = stageRef(repo, stageRoot, sha);
  const before = readdirSync(dir).sort();

  buildCaseTarget(repo, dir, staged.target);
  assert.deepEqual([readdirSync(dir).sort(), readdirSync(`${staged.target}/evals`)], [before, ['demo-01']]);

  const dangling = `${dir}/dangling`;
  symlinkSync(`${root}/nowhere`, dangling, 'junction');
  assert.throws(() => buildCaseTarget(repo, dir, dangling), { syscall: 'rename' });
  assert.deepEqual(readdirSync(dir).sort(), [...before, 'dangling'].sort());
});

test('buildPlugin keeps the plugin copy another stage put in place first and removes its own', () => {
  const repo = demoRepo('race');
  const sha = commitAll(repo, 'demo');
  const stageRoot = `${root}/race-out`;
  const dir = `${stageRoot}/${sha.slice(0, 12)}`;
  stageRef(repo, stageRoot, sha);
  put(`${dir}/plugin/first.txt`, 'the first copy');

  buildPlugin(repo, dir, sha, pluginDir(repo, sha));
  assert.deepEqual(
    [readFileSync(`${dir}/plugin/first.txt`, 'utf8'), existsSync(`${dir}/plugin.tmp-${String(process.pid)}`)],
    ['the first copy', false],
  );
});

test('stageRef does not build the plugin again for a commit whose plugin is already staged', () => {
  const repo = demoRepo('staged-once');
  const sha = commitAll(repo, 'demo');
  const stageRoot = `${root}/staged-once-out`;
  const dir = `${stageRoot}/${sha.slice(0, 12)}`;
  stageRef(repo, stageRoot, sha);
  // A build would empty this folder, the one buildPlugin archives into.
  put(`${dir}/plugin.tmp-${String(process.pid)}/untouched.txt`, 'left alone');

  stageRef(repo, stageRoot, sha);
  assert.equal(existsSync(`${dir}/plugin.tmp-${String(process.pid)}/untouched.txt`), true);
});

test('buildPlugin rethrows a failed rename when no plugin copy is in place, and removes its own', () => {
  const repo = demoRepo('race-dangling');
  const sha = commitAll(repo, 'demo');
  const dir = `${root}/race-dangling-out/${sha.slice(0, 12)}`;
  mkdirSync(dir, { recursive: true });
  symlinkSync(`${root}/nowhere`, `${dir}/plugin`, 'junction');

  assert.throws(() => buildPlugin(repo, dir, sha, pluginDir(repo, sha)), { syscall: 'rename' });
  assert.equal(existsSync(`${dir}/plugin.tmp-${String(process.pid)}`), false);
});
