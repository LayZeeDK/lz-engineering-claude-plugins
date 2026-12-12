import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { detachedFor, killTree, spawnLogged } from './spawn.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-spawn-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

test('spawnLogged stops a child that outlives its timeout and reports that it timed out', async () => {
  const started = Date.now();
  const spawned = await spawnLogged({ file: process.execPath, prefix: ['-e', 'setTimeout(() => {}, 20000)'] }, [], `${root}/spawn-timeout`, 'hang', 500);

  assert.deepEqual([spawned.timedOut, Date.now() - started < 15_000], [true, true]);
});

test('spawnLogged stops a timed-out child that ignores a polite stop request', async () => {
  const started = Date.now();
  const spawned = await spawnLogged(
    { file: process.execPath, prefix: ['-e', "process.on('SIGTERM', () => undefined); setTimeout(() => {}, 20000)"] },
    [],
    `${root}/spawn-sigterm`,
    'stubborn',
    500,
  );

  assert.deepEqual([spawned.timedOut, Date.now() - started < 15_000], [true, true]);
});

// The grandchild marks its start at once and its survival 5 s later. Stopped at 2.5 s and checked 5.5 s after that, a
// grandchild that started before the stop would have marked its survival by the check.
test('spawnLogged stops the timed-out child together with the processes it started', async () => {
  const started = `${root}/spawn-tree/grandchild-started`;
  const marker = `${root}/spawn-tree/grandchild-ran`;
  const grandchild = "const fs = require('node:fs'); const [started, marker] = process.argv.slice(1); fs.writeFileSync(started, 'x'); setTimeout(() => fs.writeFileSync(marker, 'x'), 5000);";
  // The child passes the grandchild its script and paths. Detached on Windows, where Node.js would otherwise end it
  // with its parent; claude.exe's own children need not be.
  const child = "const [grandchild, detached, ...paths] = process.argv.slice(1); require('node:child_process').spawn(process.execPath, ['-e', grandchild, ...paths], { stdio: 'ignore', detached: detached === 'true' }); setTimeout(() => {}, 20000);";
  const detached = process.platform === 'win32';

  await spawnLogged({ file: process.execPath, prefix: ['-e', child] }, [grandchild, String(detached), started, marker], `${root}/spawn-tree`, 'tree', 2500);
  await new Promise((wait) => setTimeout(wait, 5500));

  assert.deepEqual([existsSync(started), existsSync(marker)], [true, false]);
});

function recordedKillTree(pid: number | undefined, platform: NodeJS.Platform): { runs: unknown[]; kills: unknown[] } {
  const runs: unknown[] = [];
  const kills: unknown[] = [];
  killTree(
    pid,
    platform,
    (command, args, options) => runs.push([command, args, options]),
    (target, signal) => {
      kills.push([target, signal]);

      return true;
    },
  );

  return { runs, kills };
}

test('killTree stops the process tree with taskkill on Windows', () => {
  assert.deepEqual(recordedKillTree(4242, 'win32'), { runs: [['taskkill', ['/PID', '4242', '/T', '/F'], { windowsHide: true }]], kills: [] });
});

test('killTree stops the process group with SIGKILL off Windows', () => {
  assert.deepEqual(recordedKillTree(4242, 'linux'), { runs: [], kills: [[-4242, 'SIGKILL']] });
});

test('killTree does nothing for a child that never started', () => {
  assert.deepEqual([recordedKillTree(undefined, 'win32'), recordedKillTree(undefined, 'linux')], [{ runs: [], kills: [] }, { runs: [], kills: [] }]);
});

test('detachedFor gives a child its own process group only with a timeout and off Windows', async (t) => {
  const table: [number | undefined, NodeJS.Platform, boolean][] = [
    [500, 'linux', true],
    [undefined, 'linux', false],
    [500, 'win32', false],
    [undefined, 'win32', false],
  ];

  await muirTestEach(table)('timeout %j on %s is %j', { parent: t }, (timeoutMs, platform, detached) => {
    assert.equal(detachedFor(timeoutMs, platform), detached);
  });
});

// Prints whether the child leads its own process group (Linux reads it from /proc), then its stderr line.
const groupProbe = [
  "const fs = require('node:fs');",
  "const stat = '/proc/self/stat';",
  "console.log(fs.existsSync(stat) ? String(fs.readFileSync(stat, 'utf8').split(') ')[1].split(' ')[2] === String(process.pid)) : 'no /proc');",
  "console.error('to stderr');",
].join(' ');

test('spawnLogged logs the child output to files in a new raw folder and gives its own group only to a child with a timeout', async () => {
  const rawDir = `${root}/spawn-logs/deep/raw`;
  const command = { file: process.execPath, prefix: ['-e', groupProbe] };
  const plain = await spawnLogged(command, [], rawDir, 'plain');
  const timed = await spawnLogged(command, [], rawDir, 'timed', 20_000);
  const own = process.platform === 'win32' ? ['no /proc\n', 'no /proc\n'] : ['false\n', 'true\n'];

  assert.deepEqual(
    [plain, timed, readFileSync(`${rawDir}/plain.stdout.txt`, 'utf8'), readFileSync(`${rawDir}/timed.stdout.txt`, 'utf8'), readFileSync(`${rawDir}/plain.stderr.txt`, 'utf8')],
    [{ status: 0, timedOut: false }, { status: 0, timedOut: false }, own[0], own[1], 'to stderr\n'],
  );
});

test('spawnLogged settles once with no status when the program cannot start, and writes the spawn error to a file', async () => {
  const rawDir = `${root}/spawn-error/raw`;
  const missing = `${root}/spawn-error/no-such-program`;
  const spawned = await spawnLogged({ file: missing, prefix: [] }, [], rawDir, 'missing', 20_000);
  await new Promise((wait) => setImmediate(wait));

  assert.deepEqual([spawned, readFileSync(`${rawDir}/missing.spawn-error.txt`, 'utf8')], [{ status: null, timedOut: false }, `spawn ${missing} ENOENT\n`]);
});

test('spawnLogged closes the log files it opened', async () => {
  const fds = '/proc/self/fd';
  const open = (): number => (existsSync(fds) ? readdirSync(fds).length : 0);
  const command = { file: process.execPath, prefix: ['-e', ''] };
  await spawnLogged(command, [], `${root}/spawn-fds/raw`, 'warm');
  const before = open();
  await spawnLogged(command, [], `${root}/spawn-fds/raw`, 'counted');

  assert.equal(open(), before);
});
