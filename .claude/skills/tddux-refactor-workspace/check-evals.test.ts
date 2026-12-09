import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';

interface Run {
  readonly code: number | null;
  readonly out: string;
}

function swap(file: string, find: string, repl: string): void {
  const text = readFileSync(file, 'utf8');

  assert.ok(text.includes(find), `anchor missing in ${file}: ${find}`);
  writeFileSync(file, text.replace(find, repl));
}

// A copy of the script beside a copy of this workspace's evals/ folder and one e2e-* suite folder, so an edit reaches
// only the copy.
function runCopy(t: TestContext, edit: (root: string) => void): Run {
  const root = mkdtempSync(join(tmpdir(), 'check-evals-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  cpSync(join(import.meta.dirname, 'check-evals.ts'), join(root, 'check-evals.ts'));
  cpSync(join(import.meta.dirname, 'evals'), join(root, 'evals'), { recursive: true });
  mkdirSync(join(root, 'e2e-probe'));
  writeFileSync(join(root, 'e2e-probe', 'prompt.md'), 'Extract a function from this method.\n');
  edit(root);
  const result = spawnSync(process.execPath, [join(root, 'check-evals.ts')], { encoding: 'utf8', env: { ...process.env } });

  return { code: result.status, out: `${result.stdout}${result.stderr}` };
}

test('the real eval files pass', (t) => {
  const result = runCopy(t, () => {});

  assert.equal(result.code, 0, result.out);
  assert.match(result.out, /^check-evals: OK - \d+ queries .*1 authored file\(s\) across 1 suite dir\(s\)/m);
});

test('a trigger-eval entry without should_trigger fails and names the file', (t) => {
  const result = runCopy(t, (root) => writeFileSync(join(root, 'evals', 'trigger-eval.json'), JSON.stringify([{ query: 'q' }])));

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /check-evals: FAIL - trigger-eval\.json entry 0 has a non-boolean `should_trigger`/);
});

test('a spec-runner negative that differs from its trigger-eval negative fails', (t) => {
  const result = runCopy(t, (root) => swap(join(root, 'evals', 'd07-chunks', 'negatives.json'), '"query": "', '"query": "changed '));

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /check-evals: FAIL - dual-write mismatch at negative 0/);
});

test('a non-approved email in an e2e prompt fails and names the file', (t) => {
  const foreign = ['probe', 'example.invalid'].join('@');
  const result = runCopy(t, (root) => writeFileSync(join(root, 'e2e-probe', 'prompt.md'), `Ask ${foreign}.\n`));

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /check-evals: FAIL - e2e-probe\/prompt\.md contains a disallowed email-shaped token/);
});
