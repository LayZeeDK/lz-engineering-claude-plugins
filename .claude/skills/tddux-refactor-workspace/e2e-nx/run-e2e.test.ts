import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

const runner = join(import.meta.dirname, 'run-e2e.ts');
const temps: string[] = [];

after(() => {
  temps.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

// A temp folder and a CLAUDE_BIN path inside it that is never created: a missing file can start no
// process, so no session can begin, and an attempt surfaces as ENOENT naming this path.
function sentinel(): { readonly dir: string; readonly claudeBin: string } {
  const dir = mkdtempSync(join(tmpdir(), 'tddux-run-e2e-'));

  temps.push(dir);

  return { dir, claudeBin: join(dir, 'claude-must-not-start') };
}

function scratchSuite(dir: string): string {
  const suite = join(dir, 'suite');

  mkdirSync(join(suite, 'prompts'), { recursive: true });
  writeFileSync(
    join(suite, 'suite.json'),
    JSON.stringify({ name: 'run-e2e-test', repo: dir, prompts: [{ id: 'p1', file: 'p1.md', target: 'T1', code: true }] }),
  );
  writeFileSync(join(suite, 'targets.json'), JSON.stringify({ targets: [{ id: 'T1', file: 'target.ts' }] }));
  writeFileSync(join(suite, 'prompts', 'p1.md'), 'Look at target.ts.\n');

  return suite;
}

function childEnv(claudeBin: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, CLAUDE_BIN: claudeBin };

  ['E2E_MODEL', 'E2E_EFFORT', 'E2E_APPLY_BASE', 'E2E_APPLY_TIMEOUT_MS'].forEach((key) => {
    delete env[key];
  });

  return env;
}

test('a dry run of every arm in the all group prints the plan and starts no session', () => {
  const { dir, claudeBin } = sentinel();
  const suite = scratchSuite(dir);
  const { status, stdout, stderr } = spawnSync(process.execPath, [runner, '--dry-run', '--arm', 'all', '--suite', suite], {
    encoding: 'utf8',
    env: childEnv(claudeBin),
  });
  const lines = stdout.split(/\r?\n/);

  assert.equal(status, 0, stderr);
  assert.equal(lines[0], 'DRY RUN -- nothing will be spent.');
  assert.ok(lines.includes(`claude   : ${claudeBin}`), stdout);
  assert.ok(lines.includes(`suite    : run-e2e-test (${suite})`), stdout);
  assert.ok(lines.includes('mode     : recommend   arms: with_skill, no_skill, invoke_skill   prompts: p1   runs: 1'), stdout);
  assert.deepEqual(
    lines.filter((line) => line.startsWith('--- ')),
    ['--- recommend/with_skill/p1 (T1) ---', '--- recommend/no_skill/p1 (T1) ---', '--- recommend/invoke_skill/p1 (T1) ---'],
  );
  assert.ok(lines.includes('3 runs would execute (1 run(s) each; completed runs skip). Re-run without --dry-run to spend.'), stdout);
  assert.ok(!`${stdout}${stderr}`.includes('spawn error'), stdout);
  assert.ok(!`${stdout}${stderr}`.includes('ENOENT'), stderr);
  assert.equal(existsSync(join(suite, 'results')), false);
});

test('importing the runner prints nothing and runs nothing', () => {
  const { claudeBin } = sentinel();
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(runner).href)});`],
    { encoding: 'utf8', env: childEnv(claudeBin) },
  );

  assert.deepEqual([status, stdout, stderr], [0, '', '']);
});
