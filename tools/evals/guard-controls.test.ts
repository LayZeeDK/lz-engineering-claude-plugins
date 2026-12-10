import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = join(import.meta.dirname, '..', '..');
const tools = '.claude/skills/tddux-red-workspace/tools';
const evasions = `${tools}/check-rgr-routing.evasions.ts`;
const surfaceTable = `${tools}/evasions/surface-entries.ts`;
const attackTable = `${tools}/evasions/attack-entries.ts`;
const m14Caught = 'verdict: "caught",\n    expect: "non-step-1 router -- beck-seam routes c6",';
const m16Ceiling = 'verdict: "ceiling",\n    ceiling:\n      "CATCHALL_CONDITION_RE is a literal';

interface Run {
  code: number | null;
  out: string;
}

function scratch(t: { after: (fn: () => void) => void }): string {
  const dir = mkdtempSync(join(tmpdir(), 'guard-controls-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));

  return dir;
}

function run(script: string, args: string[]): Run {
  const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

  return { code: result.status, out: `${result.stdout}${result.stderr}` };
}

function swap(text: string, find: string, repl: string): string {
  assert.ok(text.includes(find), `anchor missing: ${find}`);

  return text.replace(find, repl);
}

// The suite locates the repo four folders above itself, so a copy staged in a scratch tree runs
// against scratch files and the tracked tree is never touched. Each edit rewrites one entry table.
function evasionRun(t: { after: (fn: () => void) => void }, edits: Readonly<Record<string, (text: string) => string>>, args: string[]): Run {
  const root = scratch(t);
  cpSync(join(repo, 'plugins', 'tddux'), join(root, 'plugins', 'tddux'), { recursive: true });
  cpSync(join(repo, tools), join(root, tools), { recursive: true });
  cpSync(join(repo, 'tools', 'evals', 'is-main.ts'), join(root, 'tools', 'evals', 'is-main.ts'));
  writeFileSync(join(root, 'tools', 'evals', 'package.json'), '{"type":"module"}\n');
  Object.entries(edits).forEach(([table, edit]) => {
    writeFileSync(join(root, table), edit(readFileSync(join(repo, table), 'utf8').replaceAll('\r\n', '\n')));
  });

  return run(join(root, evasions), args);
}

const m14Open = (text: string): string => swap(text, m14Caught, 'verdict: "open",\n    ceiling: "probe",');
const m16Caught = (text: string): string =>
  swap(text, m16Ceiling, m16Ceiling.replace('verdict: "ceiling",', 'verdict: "caught",\n    expect: "beck-seam",'));

test('the staged evasion copy reads green on an unchanged entry', (t) => {
  const result = evasionRun(t, {}, ['--only', 'M14']);

  assert.equal(result.code, 0, result.out);
});

test('C1: a caught entry recorded as open fails and names the entry', (t) => {
  const result = evasionRun(t, { [surfaceTable]: m14Open }, ['--only', 'M14']);

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /\[VERDICT \] M14 /);
});

test('C2: a ceiling entry recorded as caught fails and names the entry', (t) => {
  const result = evasionRun(t, { [attackTable]: m16Caught }, ['--only', 'M16']);

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /\[EVADED {2}\] M16 /);
});

test('C3: a net-zero swap of two verdicts (M14 and M16) fails on both entries', (t) => {
  const result = evasionRun(t, { [surfaceTable]: m14Open, [attackTable]: m16Caught }, []);

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /\[VERDICT \] M14 /);
  assert.match(result.out, /\[EVADED {2}\] M16 /);
});

test('C4: an entry without a verdict fails before anything runs', (t) => {
  const result = evasionRun(t, { [surfaceTable]: (text) => swap(text, m14Caught, 'expect: "beck-seam",') }, ['--only', 'M14']);

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /\[SHAPE {3}\] M14 /);
});

test('C5: a caught entry with an empty `expect` label fails before anything runs', (t) => {
  const result = evasionRun(t, { [surfaceTable]: (text) => swap(text, m14Caught, 'verdict: "caught",\n    expect: "",') }, ['--only', 'M14']);

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /\[SHAPE {3}\] M14 -- a caught entry needs a non-empty `expect` label/);
});

test('WR-02: an --only id that names no entry fails', () => {
  const result = run(join(repo, evasions), ['--only', 'no-such-entry']);

  assert.equal(result.code, 1, result.out);
  assert.match(result.out, /names no entry/);
});

// Each workspace check-evals.ts reads its own folder, so a copy beside a scratch evals/ folder
// sweeps only the e2e-* folders the case writes.
const workspaces = ['tddux-red-workspace', 'tddux-refactor-workspace'];
const approved = ['larsbrinknielsen', 'gmail.com'].join('@');
const foreign = ['probe', 'example.invalid'].join('@');

function sweepRun(
  t: { after: (fn: () => void) => void },
  ws: string,
  suites: Record<string, string | null>,
): Run {
  const root = scratch(t);
  const src = join(repo, '.claude', 'skills', ws);
  cpSync(join(src, 'check-evals.ts'), join(root, 'check-evals.ts'));
  cpSync(join(src, 'evals'), join(root, 'evals'), { recursive: true });

  for (const [dir, prompt] of Object.entries(suites)) {
    mkdirSync(join(root, dir));

    if (prompt !== null) {
      writeFileSync(join(root, dir, 'prompt.md'), prompt);
    }
  }

  return run(join(root, 'check-evals.ts'), []);
}

for (const ws of workspaces) {
  test(`${ws}: a clean prompt naming the approved contact passes`, (t) => {
    const result = sweepRun(t, ws, { 'e2e-probe': `Ask ${approved}.\n` });

    assert.equal(result.code, 0, result.out);
  });

  test(`${ws}: D-07 a non-ASCII byte in an e2e prompt fails`, (t) => {
    const result = sweepRun(t, ws, { 'e2e-probe': `caf${String.fromCharCode(0xe9)}\n` });

    assert.equal(result.code, 1, result.out);
    assert.match(result.out, /e2e-probe\/prompt\.md contains a non-ASCII byte/);
  });

  test(`${ws}: D-07 a non-approved email in an e2e prompt fails`, (t) => {
    const result = sweepRun(t, ws, { 'e2e-probe': `Ask ${foreign}.\n` });

    assert.equal(result.code, 1, result.out);
    assert.match(result.out, /e2e-probe\/prompt\.md/);
  });

  test(`${ws}: WR-01 no e2e-* folder fails`, (t) => {
    const result = sweepRun(t, ws, {});

    assert.equal(result.code, 1, result.out);
    assert.match(result.out, /found no e2e-\* suite dir/);
  });

  test(`${ws}: WR-01 an empty e2e-* folder fails beside a full one`, (t) => {
    const result = sweepRun(t, ws, { 'e2e-full': 'ok\n', 'e2e-empty': null });

    assert.equal(result.code, 1, result.out);
    assert.match(result.out, /e2e-empty holds no authored/);
  });
}
