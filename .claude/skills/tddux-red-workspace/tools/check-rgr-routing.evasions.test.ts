import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import {
  type Evasion,
  type GateRun,
  type Mutation,
  evasions,
  listLines,
  parseEvasions,
  runEvasions,
  shapeProblems,
} from './check-rgr-routing.evasions.ts';

const base = { id: 'X1', open: 'closed', what: 'probe what', claim: 'probe claim', file: 'a.md', find: 'old', repl: 'new' };

test('a well-formed table has no shape problem', () => {
  assert.deepEqual(
    shapeProblems([
      { ...base, verdict: 'caught', expect: 'label' },
      { ...base, id: 'X2', verdict: 'open', ceiling: 'reason' },
      { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
    ]),
    [],
  );
});

test('the shipped table has no shape problem', () => {
  assert.deepEqual(shapeProblems(evasions), []);
});

for (const [name, entry, problem] of [
  ['an unknown verdict', { ...base, verdict: 'closed' }, 'X1 -- verdict "closed" is not one of caught, open, ceiling'],
  ['a missing verdict', { ...base, expect: 'label' }, 'X1 -- verdict undefined is not one of caught, open, ceiling'],
  ['a caught entry without `expect`', { ...base, verdict: 'caught', ceiling: 'reason' }, 'X1 -- a caught entry needs an `expect` label'],
  ['an open entry without `ceiling`', { ...base, verdict: 'open', expect: 'label' }, 'X1 -- an open entry needs a `ceiling` reason'],
  ['a ceiling entry without `ceiling`', { ...base, verdict: 'ceiling' }, 'X1 -- an ceiling entry needs a `ceiling` reason'],
  ['a caught entry whose `expect` is not a string', { ...base, verdict: 'caught', expect: 3 }, 'X1 -- a caught entry needs an `expect` label'],
  ['a caught entry whose `expect` is empty', { ...base, verdict: 'caught', expect: '' }, 'X1 -- a caught entry needs a non-empty `expect` label'],
  ['a caught entry whose `expect` is only whitespace', { ...base, verdict: 'caught', expect: ' \t\n' }, 'X1 -- a caught entry needs a non-empty `expect` label'],
  ['an open entry whose `ceiling` is empty', { ...base, verdict: 'open', ceiling: '' }, 'X1 -- an open entry needs a non-empty `ceiling` reason'],
  ['a ceiling entry whose `ceiling` is only whitespace', { ...base, verdict: 'ceiling', ceiling: '  ' }, 'X1 -- an ceiling entry needs a non-empty `ceiling` reason'],
  ['a caught entry with an empty `ceiling` beside its label', { ...base, verdict: 'caught', expect: 'label', ceiling: '' }, null],
  ['an open entry with an empty `expect` beside its reason', { ...base, verdict: 'open', ceiling: 'reason', expect: '' }, null],
  ['an entry that is not an object', 'X1', 'undefined -- verdict undefined is not one of caught, open, ceiling'],
] as const) {
  test(`${name} gives ${problem === null ? 'no' : 'one'} shape problem`, () => {
    assert.deepEqual(shapeProblems([{ ...base, id: 'ok', verdict: 'caught', expect: 'label' }, entry]), problem === null ? [] : [problem]);
  });
}

test('parseEvasions keeps each entry and its verdict field', () => {
  const entries: Evasion[] = [
    { ...base, verdict: 'caught', expect: 'label', ceiling: 'ignored' },
    { ...base, id: 'X2', verdict: 'open', ceiling: 'reason' },
    { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
  ];

  assert.deepEqual(parseEvasions(entries), [
    { ...base, verdict: 'caught', expect: 'label' },
    { ...base, id: 'X2', verdict: 'open', ceiling: 'reason' },
    { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
  ]);
});

for (const entry of [
  { ...base, verdict: 'caught' },
  { ...base, verdict: 'open' },
  { ...base, verdict: 'ceiling' },
  { ...base, verdict: 'closed', expect: 'label', ceiling: 'reason' },
]) {
  test(`parseEvasions throws on a ${entry.verdict} entry that shapeProblems rejects`, () => {
    assert.throws(() => parseEvasions([entry]), { message: 'X1 -- malformed entry; check it with shapeProblems first' });
  });
}

test('listLines prints the header, one padded row per entry and the counts', () => {
  assert.deepEqual(
    listLines([
      { ...base, verdict: 'caught', expect: 'label' },
      { ...base, id: 'X22', open: 'OPEN-1', verdict: 'open', ceiling: 'reason' },
      { ...base, id: 'X3', verdict: 'ceiling', ceiling: 'reason' },
    ]),
    [
      'rgr-routing evasion suite -- recorded reproductions\n',
      '  X1    closed    caught      probe what',
      '  X22   OPEN-1    open        probe what',
      '  X3    closed    ceiling     probe what',
      '\n3 entries -- 1 caught, 1 open, 1 ceiling.',
    ],
  );
});

const green: GateRun = { code: 0, out: '  [PASS] all\n' };
const header = [
  'rgr-routing EVASION suite -- each recorded evasion applied against the real gate',
  '  entries: 3 (1 caught, 1 OPEN work, 1 unclosable ceilings)',
  '',
  '  baseline gate: exit 0 (verified before any mutation)\n',
];
const caughtX1: Evasion = { ...base, file: 'x1.md', verdict: 'caught', expect: 'label-x1' };
const openX2: Evasion = { ...base, id: 'X2', open: 'OPEN-2', file: 'x2.md', verdict: 'open', ceiling: 'reason two' };
const ceilingX3: Evasion = { ...base, id: 'X3', open: 'OPEN-5', file: 'x3.md', verdict: 'ceiling', ceiling: 'reason three' };
const stayS1: Mutation = { id: 'S1', what: 'stay what', file: 's1.md', find: 'old', repl: 'new' };
const table = [caughtX1, openX2, ceilingX3];

function copyRoot(t: { after: (fn: () => void) => void }, files: Readonly<Record<string, string | Buffer>> = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'rgr-evasions-test-'));

  t.after(() => rmSync(root, { recursive: true, force: true }));
  ['x1.md', 'x2.md', 'x3.md', 's1.md'].forEach((name) => writeFileSync(join(root, name), files[name] ?? `${name} old text\n`));

  return root;
}

// A fake gate that answers each call in turn and counts the calls.
function fakeGate(answer: (call: number) => GateRun): { readonly runGate: () => GateRun; readonly calls: () => number } {
  let count = 0;

  return {
    runGate: () => {
      const call = count;

      count++;

      return answer(call);
    },
    calls: () => count,
  };
}

// The gate result keyed by the one file that carries the planted text, or green when none does.
function byMutatedFile(root: string, results: Readonly<Record<string, GateRun>>): () => GateRun {
  return () => {
    const mutated = Object.keys(results).find((name) => readFileSync(join(root, name), 'utf8').includes('new'));

    return mutated === undefined ? green : (results[mutated] ?? green);
  };
}

interface Drive {
  readonly entries?: readonly Evasion[];
  readonly stayGreen?: readonly Mutation[];
  readonly only?: string | null | undefined;
  readonly root: string;
  readonly runGate: () => GateRun;
}

function drive(options: Drive) {
  const lines: string[] = [];
  const errors: string[] = [];
  const outcome = runEvasions({
    entries: options.entries ?? table,
    stayGreen: options.stayGreen ?? [stayS1],
    only: 'only' in options ? options.only : null,
    runGate: options.runGate,
    copyRoot: options.root,
    print: (line) => lines.push(line),
    printError: (line) => errors.push(line),
  });

  return { outcome, lines, errors };
}

test('a run where every entry meets its verdict prints the GREEN summary and leaves the files as they were', (t) => {
  const root = copyRoot(t);
  const gate = fakeGate(byMutatedFile(root, { 'x1.md': { code: 1, out: '  [FAIL] label-x1 -- detail\n  [PASS] other\n' } }));
  const { outcome, lines, errors } = drive({ root, runGate: gate.runGate });

  assert.deepEqual(
    [outcome, lines, errors, gate.calls(), readFileSync(join(root, 'x1.md'), 'utf8')],
    [
      { exitCode: 0, failures: 0, tally: '1 CAUGHT, 1 OPEN, 1 unclosable CEILING' },
      [
        ...header,
        '  [CAUGHT  ] X1 (closed) -- label-x1',
        '  [OPEN    ] X2 (OPEN-2) -- gate exit 0 (EVADES -- OPEN WORK, not by design)',
        '             reason two',
        '  [CEILING ] X3 (OPEN-5) -- gate exit 0 (EVADES, unclosable by construction)',
        '             reason three',
        '  [GREEN   ] S1 -- gate stays at exit 0',
        '',
        '  final gate after all restores: exit 0',
        '',
        'SUMMARY: EVASIONS GREEN -- 1 CAUGHT, 1 OPEN, 1 unclosable CEILING, 0 unexplained',
      ],
      [],
      6,
      'x1.md old text\n',
    ],
  );
});

test('rule 1: an anchor that does not match is a BAD TEST and a failure, never a gate run', (t) => {
  const root = copyRoot(t, { 'x1.md': 'no anchor\n', 's1.md': 'no anchor\n' });
  const gate = fakeGate(() => green);
  const { outcome, lines } = drive({ entries: [caughtX1], root, runGate: gate.runGate });

  assert.deepEqual(
    [outcome, lines.slice(4), gate.calls()],
    [
      { exitCode: 1, failures: 2, tally: '0 CAUGHT, 0 OPEN, 0 unclosable CEILING' },
      [
        '  [BAD TEST] X1 (closed) -- anchor did not match x1.md; this entry proves NOTHING until its anchor is repaired',
        '  [BAD TEST] S1 -- anchor did not match s1.md; this entry proves NOTHING until its anchor is repaired',
        '',
        '  final gate after all restores: exit 0',
        '',
        'SUMMARY: EVASIONS RED -- 2 problem(s); 0 CAUGHT, 0 OPEN, 0 unclosable CEILING',
      ],
      2,
    ],
  );
});

test('rule 2: the gate sees the mutated file, and the file is restored byte for byte after the run', (t) => {
  const root = copyRoot(t);
  const seen: string[] = [];
  const gate = fakeGate(() => {
    seen.push(readFileSync(join(root, 'x1.md'), 'utf8'));

    return green;
  });

  drive({ entries: [caughtX1], stayGreen: [], root, runGate: gate.runGate });

  assert.deepEqual([seen, readFileSync(join(root, 'x1.md'), 'utf8')], [['x1.md old text\n', 'x1.md new text\n', 'x1.md old text\n'], 'x1.md old text\n']);
});

test('rule 2: the file is restored when the gate runner throws', (t) => {
  const root = copyRoot(t);
  const gate = fakeGate((call) => {
    if (call === 1) {
      throw new Error('gate crashed');
    }

    return green;
  });

  assert.throws(() => drive({ entries: [caughtX1], root, runGate: gate.runGate }), { message: 'gate crashed' });
  assert.equal(readFileSync(join(root, 'x1.md'), 'utf8'), 'x1.md old text\n');
});

// Bytes that are not UTF-8 read back as U+FFFD, so the restored file differs from the original.
test('rule 2: a file that does not read back to the same bytes is a RESTORE failure', (t) => {
  const odd = Buffer.from([0x6f, 0x6c, 0x64, 0xff, 0x0a]);
  const root = copyRoot(t, { 'x2.md': odd, 's1.md': odd });
  const { outcome, lines } = drive({ entries: [openX2], root, runGate: fakeGate(() => green).runGate });

  assert.deepEqual(
    [outcome.failures, lines.filter((line) => line.includes('[RESTORE ]'))],
    [
      2,
      [
        '  [RESTORE ] X2 -- FILE NOT RESTORED, investigate immediately',
        '  [RESTORE ] S1 -- FILE NOT RESTORED, investigate immediately',
      ],
    ],
  );
});

for (const [name, result, suffix] of [
  ['red on other checks', { code: 1, out: '  [FAIL] other -- detail\n' }, ' (gate WAS red, but on other checks: 1 failure(s))'],
  ['green', green, ''],
] as const) {
  test(`rule 3: a caught entry whose gate is ${name} is EVADED`, (t) => {
    const root = copyRoot(t);
    const { outcome, lines } = drive({ entries: [caughtX1], stayGreen: [], root, runGate: byMutatedFile(root, { 'x1.md': result }) });

    assert.deepEqual(
      [outcome, lines.slice(4, 7)],
      [
        { exitCode: 1, failures: 1, tally: '0 CAUGHT, 0 OPEN, 0 unclosable CEILING' },
        [
          `  [EVADED  ] X1 (closed) -- gate exit ${String(result.code)}, expected a FAIL line containing "label-x1"${suffix}`,
          '             claim defeated: probe claim',
          '             probe what',
        ],
      ],
    );
  });
}

test('rule 3: a gate that exits 0 with the label in a FAIL line is still EVADED', (t) => {
  const root = copyRoot(t);
  const { lines } = drive({
    entries: [caughtX1],
    stayGreen: [],
    root,
    runGate: byMutatedFile(root, { 'x1.md': { code: 0, out: '  [FAIL] label-x1\n' } }),
  });

  assert.match(lines[4] ?? '', /^ {2}\[EVADED {2}\] X1 /);
});

test('rule 3: a red gate whose label sits outside a FAIL line is EVADED', (t) => {
  const root = copyRoot(t);
  const { lines } = drive({
    entries: [caughtX1],
    stayGreen: [],
    root,
    runGate: byMutatedFile(root, { 'x1.md': { code: 1, out: '  [PASS] label-x1\n' } }),
  });

  assert.equal(lines[4], '  [EVADED  ] X1 (closed) -- gate exit 1, expected a FAIL line containing "label-x1" (gate WAS red, but on other checks: 0 failure(s))');
});

test('rule 5: a red baseline stops the run with exit code 2 before any entry', (t) => {
  const root = copyRoot(t);
  const gate = fakeGate(() => ({ code: 1, out: '' }));
  const { outcome, lines, errors } = drive({ root, runGate: gate.runGate });

  assert.deepEqual(
    [outcome, lines, errors, gate.calls(), readFileSync(join(root, 'x1.md'), 'utf8')],
    [
      { exitCode: 2, failures: 0, tally: '0 CAUGHT, 0 OPEN, 0 unclosable CEILING' },
      header.slice(0, 3),
      ['FATAL: baseline gate exits 1, not 0. Every verdict below would be meaningless. Fix the gate first.'],
      1,
      'x1.md old text\n',
    ],
  );
});

test('rule 7: a malformed entry stops the run before the gate is called', (t) => {
  const root = copyRoot(t);
  const gate = fakeGate(() => green);
  const { outcome, lines } = drive({ entries: [caughtX1, { ...openX2, verdict: 'closed' }], root, runGate: gate.runGate });

  assert.deepEqual(
    [outcome.exitCode, lines, gate.calls()],
    [
      1,
      [
        '  [SHAPE   ] X2 -- verdict "closed" is not one of caught, open, ceiling',
        'SUMMARY: EVASIONS RED -- 1 malformed entry; nothing was run',
      ],
      0,
    ],
  );
});

test('rule 7: the summary counts several malformed entries', (t) => {
  const root = copyRoot(t);
  const { lines } = drive({ entries: [{ ...caughtX1, verdict: 'x' }, { ...openX2, verdict: 'y' }], root, runGate: fakeGate(() => green).runGate });

  assert.equal(lines.at(-1), 'SUMMARY: EVASIONS RED -- 2 malformed entries; nothing was run');
});

for (const entry of [openX2, ceilingX3]) {
  test(`rule 8: a ${entry.verdict} entry that the gate now catches fails as VERDICT with its FAIL lines`, (t) => {
    const root = copyRoot(t);
    const { outcome, lines } = drive({
      entries: [entry],
      stayGreen: [],
      root,
      runGate: byMutatedFile(root, { [entry.file]: { code: 1, out: '  [PASS] fine\n    [FAIL] first\n  [FAIL] second  \n' } }),
    });

    assert.deepEqual(
      [outcome, lines.slice(4, 7)],
      [
        {
          exitCode: 1,
          failures: 1,
          tally: entry.verdict === 'open' ? '0 CAUGHT, 1 OPEN, 0 unclosable CEILING' : '0 CAUGHT, 0 OPEN, 1 unclosable CEILING',
        },
        [
          `  [VERDICT ] ${entry.id} (${entry.open}) -- recorded ${entry.verdict}, measured caught: the gate now catches this entry; record it as caught with its FAIL label`,
          '             [FAIL] first',
          '             [FAIL] second',
        ],
      ],
    );
  });
}

test('rule 9: a stay-green entry that turns the gate red fails as FALSE + with its FAIL lines', (t) => {
  const root = copyRoot(t);
  const { outcome, lines } = drive({
    entries: [],
    root,
    runGate: byMutatedFile(root, { 's1.md': { code: 3, out: '  [PASS] fine\n  [FAIL] flagged\n' } }),
  });

  assert.deepEqual(
    [outcome, lines.slice(4, 6)],
    [
      { exitCode: 1, failures: 1, tally: '0 CAUGHT, 0 OPEN, 0 unclosable CEILING' },
      ['  [FALSE + ] S1 -- gate exit 3; stay what', '             [FAIL] flagged'],
    ],
  );
});

test('a gate that is red after all restores fails as ERROR', (t) => {
  const root = copyRoot(t);
  const gate = fakeGate((call) => (call === 3 ? { code: 1, out: '' } : green));
  const { outcome, lines } = drive({ entries: [openX2], root, runGate: gate.runGate });

  assert.deepEqual(
    [outcome.exitCode, lines.slice(-5)],
    [
      1,
      [
        '',
        '  final gate after all restores: exit 1',
        '  [ERROR   ] the gate is not GREEN after restores -- a mutation leaked',
        '',
        'SUMMARY: EVASIONS RED -- 1 problem(s); 0 CAUGHT, 1 OPEN, 0 unclosable CEILING',
      ],
    ],
  );
});

for (const [only, named] of [
  ['nope', 'nope'],
  [undefined, '(no id)'],
] as const) {
  test(`--only ${named} names no entry, and nothing runs`, (t) => {
    const root = copyRoot(t);
    const gate = fakeGate(() => green);
    const { outcome, lines } = drive({ only, root, runGate: gate.runGate });

    assert.deepEqual(
      [outcome.exitCode, lines, gate.calls()],
      [1, [`SUMMARY: EVASIONS RED -- --only ${named} names no entry; nothing was run`], 0],
    );
  });
}

for (const [only, visited] of [
  ['X2', ['  [OPEN    ] X2 (OPEN-2) -- gate exit 0 (EVADES -- OPEN WORK, not by design)', '             reason two']],
  ['S1', ['  [GREEN   ] S1 -- gate stays at exit 0']],
] as const) {
  test(`--only ${only} visits that entry alone`, (t) => {
    const root = copyRoot(t);
    const gate = fakeGate(() => green);
    const { lines } = drive({ only, root, runGate: gate.runGate });

    assert.deepEqual([lines.slice(4, -4), gate.calls()], [visited, 3]);
  });
}

test('the command line runs one real entry against the real gate', () => {
  const result = spawnSync(process.execPath, [join(import.meta.dirname, 'check-rgr-routing.evasions.ts'), '--only', 'E1'], {
    encoding: 'utf8',
    env: { ...process.env },
  });

  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
  assert.match(result.stdout, /^ {2}\[CAUGHT {2}\] E1 \(closed\) -- exhaustive -- red-step1 routes$/m);
});
