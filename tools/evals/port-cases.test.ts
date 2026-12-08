import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { evalRepo } from './cases.ts';
import { readGraders } from './grade.ts';
import { routingCases, routingSettings, skills, triggerCases, triggerSettings, triggerSpec, writeSuite, type PortedCase } from './port-cases.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-port-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

function git(repo: string, args: readonly string[]): string {
  const result = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', windowsHide: true });

  if (result.status !== 0) {
    throw new Error(result.stderr);
  }

  return result.stdout.trim();
}

function commitAll(repo: string): string {
  git(repo, ['add', '-A']);
  git(repo, ['-c', 'user.name=tddux-eval', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '--allow-empty', '-m', 'x']);

  return git(repo, ['rev-parse', '--short=7', 'HEAD']);
}

interface Entry {
  readonly query: string;
  readonly should_trigger: boolean;
  readonly note?: string;
}

function entries(fire: number, quiet: number, prefix: string): Entry[] {
  return [
    ...Array.from({ length: fire }, (_, i) => ({ query: `${prefix} fire ${String(i)}`, should_trigger: true })),
    ...Array.from({ length: quiet }, (_, i) => ({ query: `${prefix} quiet ${String(i)}`, should_trigger: false })),
  ];
}

const ws = '.claude/skills/tddux-red-workspace/evals';
let count = 0;

// A repository whose recorded set is committed first and the current sets after, like the real history.
function sourceRepo(held: readonly Entry[], forward: readonly Entry[], chunk: readonly Entry[]): { repo: string; sha: string } {
  count += 1;
  const repo = `${root}/src-${String(count)}`;
  mkdirSync(repo, { recursive: true });
  git(repo, ['init', '-q']);
  put(`${repo}/${ws}/heldout-d09.json`, JSON.stringify(held.slice(0, 2)));
  const sha = commitAll(repo);
  put(`${repo}/${ws}/heldout-d09.json`, JSON.stringify(held));
  put(`${repo}/${ws}/trigger-eval.json`, JSON.stringify(forward));
  put(`${repo}/${ws}/d07-chunks/negatives.json`, JSON.stringify(chunk));
  commitAll(repo);

  return { repo, sha };
}

// The recorded set is the heldout file as the record commit holds it, named by its blob id.
function spec(repo: string, sha: string): { files: string[]; record: { sha: string; blob: string } } {
  return {
    files: [`${ws}/heldout-d09.json`, `${ws}/trigger-eval.json`, `${ws}/d07-chunks/negatives.json`],
    record: { sha, blob: git(repo, ['rev-parse', `${sha}:${ws}/heldout-d09.json`]) },
  };
}

const canary: Entry = { query: 'canary query', should_trigger: true, note: 'CANARY: known-good, excluded' };

test('triggerCases unions the sets by query in first-appearance order, names and tags every case', () => {
  const held = [canary, ...entries(6, 5, 'held')];
  const { repo, sha } = sourceRepo([canary, { query: 'held fire 0', should_trigger: true }], [...entries(2, 1, 'fwd'), { query: 'held fire 1', should_trigger: true }], entries(0, 2, 'chunk'));
  put(`${repo}/${ws}/heldout-d09.json`, JSON.stringify(held));
  commitAll(repo);
  const cases = triggerCases(repo, 'tddux-red', spec(repo, sha));

  assert.equal(cases.length, 11 + 1 + 3 + 2);
  assert.deepEqual(cases.slice(0, 3).map((c) => [c.name, c.body]), [
    ['trigger-tddux-red-01', 'canary query\n'],
    ['trigger-tddux-red-02', 'held fire 0\n'],
    ['trigger-tddux-red-03', 'held fire 1\n'],
  ]);
  assert.deepEqual(cases[0]?.tags, ['trigger', 'tddux-red', 'fire', 'heldout', 'canary']);
  assert.deepEqual(cases[1]?.tags, ['trigger', 'tddux-red', 'fire', 'heldout', `rec-${sha}`, 'baseline']);
  assert.deepEqual(cases[2]?.tags, ['trigger', 'tddux-red', 'fire', 'forward', 'heldout', 'baseline']);
  assert.deepEqual(cases.at(-1)?.tags, ['trigger', 'tddux-red', 'quiet', 'chunk']);
});

test('a record is read by its blob id after the file folder was renamed, and tags its queries with the recorded sha', () => {
  const { repo, sha } = sourceRepo(entries(5, 5, 'held'), [], []);
  const recorded = spec(repo, sha);
  git(repo, ['mv', '.claude', 'renamed-workspace']);
  commitAll(repo);
  put(`${repo}/${ws}/heldout-d09.json`, JSON.stringify(entries(5, 5, 'held')));
  put(`${repo}/${ws}/trigger-eval.json`, '[]');
  put(`${repo}/${ws}/d07-chunks/negatives.json`, '[]');
  const cases = triggerCases(repo, 'tddux-red', { ...recorded, record: { sha: '0abc123', blob: recorded.record.blob } });

  assert.deepEqual(
    cases.filter((c) => c.tags.includes('rec-0abc123')).map((c) => c.body),
    ['held fire 0\n', 'held fire 1\n'],
  );
});

test('a record whose blob the repository lacks throws an error naming the blob', () => {
  const { repo, sha } = sourceRepo(entries(5, 5, 'held'), [], []);
  const missing = 'f'.repeat(40);

  assert.throws(() => triggerCases(repo, 'tddux-red', { ...spec(repo, sha), record: { sha, blob: missing } }), new RegExp(`cat-file blob ${missing}`));
});

test('every real trigger record names its commit and a 40-hex blob id', () => {
  const repo = evalRepo(process.env);

  for (const skill of skills) {
    const { record } = triggerSpec(repo, skill);

    assert.deepEqual(Object.keys(record).sort(), ['blob', 'sha'], skill);
    assert.match(record.blob, /^[0-9a-f]{40}$/, skill);
  }
});

test('baseline goes on the first five fire and first five quiet cases that are not canaries', () => {
  const { repo, sha } = sourceRepo([], entries(0, 0, 'f'), []);
  put(`${repo}/${ws}/heldout-d09.json`, JSON.stringify([canary, ...entries(7, 6, 'held')]));
  put(`${repo}/${ws}/trigger-eval.json`, '[]');
  put(`${repo}/${ws}/d07-chunks/negatives.json`, '[]');
  commitAll(repo);
  const cases = triggerCases(repo, 'tddux-red', spec(repo, sha));
  const baseline = cases.filter((c) => c.tags.includes('baseline'));

  assert.deepEqual(
    baseline.map((c) => c.body.trim()),
    ['held fire 0', 'held fire 1', 'held fire 2', 'held fire 3', 'held fire 4', 'held quiet 0', 'held quiet 1', 'held quiet 2', 'held quiet 3', 'held quiet 4'],
  );
});

test('fewer than five non-canary cases of a label, or one query with two labels, throws', () => {
  const few = sourceRepo([], [], []);
  put(`${few.repo}/${ws}/heldout-d09.json`, JSON.stringify(entries(5, 4, 'h')));
  commitAll(few.repo);
  assert.throws(() => triggerCases(few.repo, 'tddux-red', spec(few.repo, few.sha)), /fewer than 5 quiet/);

  const clash = sourceRepo([], entries(5, 5, 'h'), [{ query: 'h fire 0', should_trigger: false }]);
  put(`${clash.repo}/${ws}/heldout-d09.json`, '[]');
  commitAll(clash.repo);
  assert.throws(() => triggerCases(clash.repo, 'tddux-red', spec(clash.repo, clash.sha)), /h fire 0.*two labels/);
});

test('a fire case grades its skill fired and both siblings quiet; a quiet case grades its skill quiet', () => {
  const { repo, sha } = sourceRepo([], entries(5, 5, 'h'), []);
  put(`${repo}/${ws}/heldout-d09.json`, '[]');
  commitAll(repo);
  const [fire] = triggerCases(repo, 'tddux-red', spec(repo, sha));
  const quiet = triggerCases(repo, 'tddux-red', spec(repo, sha)).at(-1);

  assert.deepEqual(fire?.graders, [
    { name: 'skill-fired', skill: 'tddux-red', quiet: false },
    { name: 'sibling-quiet-tddux-tpp', skill: 'tddux-tpp', quiet: true },
    { name: 'sibling-quiet-tddux-refactor', skill: 'tddux-refactor', quiet: true },
  ]);
  assert.deepEqual(quiet?.graders, [{ name: 'quiet', skill: 'tddux-red', quiet: true }]);
});

test('writeSuite writes prompts and graders the harness reads, drops stale cases, and a second run changes nothing', () => {
  const repo = `${root}/write`;
  mkdirSync(repo, { recursive: true });
  git(repo, ['init', '-q']);
  const dir = `${repo}/evals/tddux/trigger-x`;
  const cases: PortedCase[] = [
    { name: 'trigger-x-01', tags: ['trigger', 'fire'], body: 'a query\n', graders: [{ name: 'skill-fired', skill: 'tddux-red', quiet: false }] },
    { name: 'trigger-x-02', tags: ['trigger', 'quiet'], body: 'b query\n', graders: [{ name: 'quiet', skill: 'tddux-red', quiet: true }] },
  ];
  put(`${dir}/trigger-x-03/prompt.md`, 'stale\n');
  writeSuite(dir, { backend: 'plugin-eval', ablation: 'none', skill: 'tddux-red' }, cases, triggerSettings);

  assert.equal(existsSync(`${dir}/trigger-x-03`), false);
  assert.equal(
    readFileSync(`${dir}/trigger-x-01/prompt.md`, 'utf8'),
    '---\ntags: [trigger, fire]\nmax_turns: 10\nallowed_tools: [Read, Glob, Grep, Skill]\ndisallowed_tools: [Agent]\n---\n\na query\n',
  );
  writeSuite(`${repo}/evals/tddux/routing-x`, { backend: 'plugin-eval', ablation: 'none', skill: null }, [{ name: 'routing-x-01', tags: ['trigger', 'fire'], body: 'a query\n', graders: [] }], routingSettings);
  assert.equal(
    readFileSync(`${repo}/evals/tddux/routing-x/routing-x-01/prompt.md`, 'utf8'),
    '---\ntags: [trigger, fire]\nmax_turns: 3\nallowed_tools: [Read, Glob, Grep, Skill]\n---\n\na query\n',
  );
  assert.deepEqual(
    readGraders(`${dir}/trigger-x-02`).map(({ name, tool, inputMatch, min, max, arm }) => ({ name, tool, inputMatch, min, max, arm })),
    [{ name: 'quiet', tool: 'Skill', inputMatch: '"skill"\\s*:\\s*"(?:[\\w-]+:)?tddux-red"', min: 0, max: 0, arm: 'both' }],
  );
  assert.equal(readGraders(`${dir}/trigger-x-01`)[0]?.max, null);

  commitAll(repo);
  writeSuite(dir, { backend: 'plugin-eval', ablation: 'none', skill: 'tddux-red' }, cases, triggerSettings);
  assert.equal(git(repo, ['status', '--porcelain']), '');
});

const realSets: ReadonlyArray<[string, number, number, number, string]> = [
  ['tddux-red', 36, 18, 12, 'rec-8cd13a8'],
  ['tddux-tpp', 28, 14, 27, 'rec-5f586da'],
  ['tddux-refactor', 30, 16, 20, 'rec-f23c7f8'],
];

muirTestEach(realSets)(
  'the real %s set gives %i cases, %i fire, %i recorded as %s, and its baseline picks',
  (skill, total, fire, recorded, tag) => {
    const cases = triggerCases(evalRepo(process.env), skill);
    const baseline = cases.filter((c) => c.tags.includes('baseline'));

    assert.equal(cases.length, total, skill);
    assert.equal(cases.filter((c) => c.tags.includes('fire')).length, fire, skill);
    assert.equal(cases.filter((c) => c.tags.includes(tag)).length, recorded, skill);
    assert.equal(baseline.length, 10, skill);
    assert.equal(baseline.filter((c) => c.tags.includes('canary')).length, 0, skill);

    if (skill === 'tddux-red') {
      assert.ok(baseline.every((c) => c.tags.includes('heldout')));
    }
  },
);

test('routingCases gives the nine corpus prompts verbatim with owner and quiet graders', () => {
  const cases = routingCases(evalRepo(process.env));
  const byName = new Map(cases.map((c) => [c.name, c]));

  assert.deepEqual([...byName.keys()], Array.from({ length: 9 }, (_, i) => `routing-c${String(i + 1)}`));
  assert.equal(byName.get('routing-c1')?.body, 'I just finished making a test pass. What now?\n');
  assert.deepEqual(byName.get('routing-c4')?.graders, [
    { name: 'owner-fired', skill: 'tddux-red', quiet: false },
    { name: 'quiet-tddux-refactor', skill: 'tddux-refactor', quiet: true },
  ]);
  assert.deepEqual(byName.get('routing-c9')?.graders.map((g) => [g.name, g.quiet]), [
    ['quiet-tddux-red', true],
    ['quiet-tddux-tpp', true],
    ['quiet-tddux-refactor', true],
  ]);
});

// A git repository holding a copy of only the records the generator reads, with the three recorded blobs written in.
function recordsCopy(): string {
  count += 1;
  const fixture = `${root}/records-${String(count)}`;
  const real = evalRepo(process.env);
  const red = '.claude/skills/tddux-red-workspace';
  const records = [...skills.flatMap((skill) => triggerSpec(real, skill).files), `${red}/tools/rgr-cases.json`, `${red}/e2e-rgr-routing/prompts`];
  mkdirSync(fixture, { recursive: true });
  git(fixture, ['init', '-q']);

  for (const record of records) {
    cpSync(`${real}/${record}`, `${fixture}/${record}`, { recursive: true });
  }

  git(fixture, ['add', '-A']);

  for (const skill of skills) {
    const { blob } = triggerSpec(real, skill).record;
    const text = spawnSync('git', ['-C', real, 'cat-file', 'blob', blob], { windowsHide: true }).stdout;
    const written = spawnSync('git', ['-C', fixture, 'hash-object', '-w', '--stdin'], { input: text, encoding: 'utf8', windowsHide: true });

    assert.equal(written.stdout.trim(), blob);
  }

  return fixture;
}

// Every file under the folder, by path relative to it, with its text.
function files(dir: string): Record<string, string> {
  const paths = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((path) => statSync(`${dir}/${path}`).isFile());

  return Object.fromEntries(paths.sort().map((path) => [path.replaceAll('\\', '/'), readFileSync(`${dir}/${path}`, 'utf8')]));
}

// The generator run as a script in the repository, with the test's environment naming it.
function generator(repo: string, imported = false): { status: number | null; stdout: string; stderr: string } {
  const url = new URL('port-cases.ts', import.meta.url);
  const args = imported ? ['--import', url.href, '-e', ''] : [fileURLToPath(url)];
  const { status, stdout, stderr } = spawnSync(process.execPath, args, {
    cwd: repo,
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: repo },
  });

  return { status, stdout, stderr };
}

test('the command line writes the four suites under the repository its environment names and prints their case counts', () => {
  const fixture = recordsCopy();
  const run = generator(fixture);
  const expected = `${root}/expected-${String(count)}`;
  const counts: string[] = [];

  for (const skill of skills) {
    const cases = triggerCases(fixture, skill);
    writeSuite(`${expected}/trigger-${skill}`, { backend: 'plugin-eval', ablation: 'none', skill }, cases, triggerSettings);
    counts.push(`trigger-${skill}: ${String(cases.length)} cases\n`);
  }

  const routing = routingCases(fixture);
  writeSuite(`${expected}/routing`, { backend: 'plugin-eval', ablation: 'none', skill: null }, routing, routingSettings);
  counts.push(`routing: ${String(routing.length)} cases\n`);

  assert.deepEqual(run, { status: 0, stdout: counts.join(''), stderr: '' });
  assert.deepEqual(files(`${fixture}/evals/tddux`), files(expected));
});

test('the command line on a repository without .claude/skills exits 1 naming the repository, and writes nothing', () => {
  const empty = `${root}/empty`;
  mkdirSync(empty, { recursive: true });
  const run = generator(empty);

  assert.equal(run.status, 1);
  assert.ok(run.stderr.includes(`${evalRepo({ _TDDUX_INTERNAL_EVAL_REPO: empty })} has no .claude/skills records to port`), run.stderr);
  assert.deepEqual([run.stdout, existsSync(`${empty}/evals`)], ['', false]);
});

test('imported, not run, the generator prints nothing and writes nothing', () => {
  const fixture = recordsCopy();

  assert.deepEqual([generator(fixture, true), existsSync(`${fixture}/evals`)], [{ status: 0, stdout: '', stderr: '' }, false]);
});
