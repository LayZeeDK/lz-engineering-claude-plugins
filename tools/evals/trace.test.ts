import assert from 'node:assert/strict';
import { test } from 'node:test';

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { limitStopped, modelRefusal, namesModel, outFiles, slimOutputSchema, toolCalls, traceModels, traceResult } from './trace.ts';

const usage = {
  'claude-sonnet-5-5': { inputTokens: 10, outputTokens: 20, cacheReadInputTokens: 30, cacheCreationInputTokens: 40 },
  'claude-haiku-4-5-20251001': { inputTokens: 1, outputTokens: 2, cacheReadInputTokens: 3, cacheCreationInputTokens: 4 },
};
const trace = [
  { type: 'system', subtype: 'init', session_id: 's-1', model: 'claude-sonnet-5-5', claude_code_version: '2.1.327' },
  { type: 'assistant', message: { content: [{ type: 'text', text: 'hi' }] } },
  { type: 'result', subtype: 'success', session_id: 's-1', total_cost_usd: 0.5, num_turns: 1, is_error: false, result: 'first' },
  {
    type: 'result',
    subtype: 'success',
    session_id: 's-1',
    total_cost_usd: 0.12,
    num_turns: 7,
    is_error: false,
    result: 'Done.',
    modelUsage: usage,
  },
];

test('traceModels reads the init model, the CLI version and the last result line modelUsage keys', () => {
  assert.deepEqual(traceModels(trace), {
    init: 'claude-sonnet-5-5',
    used: ['claude-sonnet-5-5', 'claude-haiku-4-5-20251001'],
    claudeCodeVersion: '2.1.327',
  });
  assert.deepEqual(traceModels([]), { init: null, used: [], claudeCodeVersion: null });
});

test('traceResult reads session, cost, turns, error flag, text and summed tokens from the last result line', () => {
  assert.deepEqual(traceResult(trace), {
    sessionId: 's-1',
    costUsd: 0.12,
    turns: 7,
    isError: false,
    resultText: 'Done.',
    tokens: { input: 11, output: 22, cacheRead: 33, cacheCreation: 44 },
  });
  assert.equal(traceResult(trace.slice(0, 2)), null);
});

test('modelRefusal accepts the requested model or its dated id, and side calls of other models', () => {
  const sonnet = 'claude-sonnet-5-5';
  const cases: [string | null, string[]][] = [
    [sonnet, [sonnet]],
    [sonnet, [sonnet, 'claude-haiku-4-5-20251001']],
    [`${sonnet}-20261101`, [`${sonnet}-20261101`]],
    ['claude-opus-5-5', ['claude-opus-5-5']],
    [sonnet, ['claude-opus-5-5']],
    [null, [sonnet]],
    [`${sonnet}-2026`, [`${sonnet}-2026`]],
  ];

  const kind = (refusal: string | null): string => {
    if (refusal === null) {
      return 'ok';
    }

    return refusal.startsWith('model mismatch') ? 'mismatch' : 'unnamed';
  };

  assert.deepEqual(
    cases.map(([init, used]) => kind(modelRefusal(sonnet, init, used))),
    ['ok', 'ok', 'ok', 'mismatch', 'mismatch', 'unnamed', 'mismatch'],
  );
  assert.match(modelRefusal(sonnet, 'claude-opus-5-5', ['claude-opus-5-5']) ?? '', /claude-opus-5-5 ran where claude-sonnet-5-5/);
});

test('modelRefusal refuses another main model beside the requested one, naming it', () => {
  const refusal = modelRefusal('claude-opus-5-5', 'claude-opus-5-5', ['claude-opus-5-5', 'claude-opus-4-8']);

  assert.match(refusal ?? '', /claude-opus-4-8/);
  assert.equal(modelRefusal('claude-opus-5-5', 'claude-opus-5-5', ['claude-opus-5-5', 'claude-haiku-4-5-20251001']), null);
});

test('limitStopped accepts the straight and the curly apostrophe, any case, and a rate-limit error type', () => {
  assert.deepEqual(
    [`You${String.fromCharCode(0x2019)}ve hit your 5-hour limit`, "you've HIT your weekly limit"].map((text) => limitStopped(text)),
    [true, true],
  );
  assert.equal(limitStopped(null, { subtype: 'error_rate_limit' }), true);
  assert.equal(limitStopped(null, { error: { type: 'rate_limit_error' } }), true);
  assert.equal(limitStopped(null, { subtype: 'success' }), false);
});

test('toolCalls pairs each tool_use with its tool_result by id and marks errors and rejected permissions', () => {
  const entries = [
    {
      type: 'assistant',
      message: {
        content: [
          { type: 'tool_use', id: 't1', name: 'Read', input: { file_path: 'S:/cwd/a.ts' } },
          { type: 'tool_use', id: 't2', name: 'Bash', input: { command: 'npm test' } },
          { type: 'tool_use', id: 't3', name: 'Edit', input: {} },
          { type: 'tool_use', id: 't4', name: 'Write', input: { file_path: 'D:/tmp/out.txt' } },
          { type: 'tool_use', id: 't5', name: 'Bash', input: { command: 'grep -v x' } },
          { type: 'tool_use', id: 't6', name: 'Bash', input: { command: 'echo' } },
        ],
      },
    },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'x', is_error: true }] } },
    {
      type: 'user',
      permissionDecision: { decision: 'reject' },
      message: { content: [{ type: 'tool_result', tool_use_id: 't2', content: 'denied' }] },
    },
    // Claude Code 2.1.327: a plugin-eval trace in dontAsk mode, then a slim transcript.
    {
      type: 'user',
      message: {
        content: [
          {
            type: 'tool_result',
            tool_use_id: 't4',
            content: "Permission to use Write has been denied because Claude Code is running in don't ask mode.",
            is_error: true,
          },
        ],
      },
    },
    {
      type: 'user',
      message: {
        content: [
          {
            type: 'tool_result',
            tool_use_id: 't5',
            content: [{ type: 'text', text: 'Permission to use Bash with command grep -v x has been denied.' }],
            is_error: true,
          },
        ],
      },
    },
    {
      type: 'user',
      message: { content: [{ type: 'tool_result', tool_use_id: 't6', content: 'Permission to use Bash has been denied.', is_error: false }] },
    },
    { type: 'api-request-blob', message: { content: [{ type: 'tool_use', id: 't9', name: 'Write', input: {} }] } },
  ];

  assert.deepEqual(toolCalls(entries), [
    { id: 't1', name: 'Read', input: { file_path: 'S:/cwd/a.ts' }, isError: true, denied: false, exitCode: null },
    { id: 't2', name: 'Bash', input: { command: 'npm test' }, isError: false, denied: true, exitCode: null },
    { id: 't3', name: 'Edit', input: {}, isError: false, denied: false, exitCode: null },
    { id: 't4', name: 'Write', input: { file_path: 'D:/tmp/out.txt' }, isError: true, denied: true, exitCode: null },
    { id: 't5', name: 'Bash', input: { command: 'grep -v x' }, isError: true, denied: true, exitCode: null },
    { id: 't6', name: 'Bash', input: { command: 'echo' }, isError: false, denied: false, exitCode: null },
  ]);
});

test('limitStopped tells a session the usage limit ended from one that reported its work', () => {
  assert.deepEqual(
    [
      "You've hit your 5-hour limit resets 6:30am (Europe/Copenhagen)",
      "You've hit your weekly limit",
      'All 12 tests pass.',
      "I think You've hit your limit",
      null,
    ].map((text) => limitStopped(text)),
    [true, true, false, false, false],
  );
});

test('slimOutputSchema reads the run-slim --out file, whose stdout is one result object', () => {
  const out = {
    cwd: 'S:/cwd',
    args: [],
    prompt: 'x',
    status: 0,
    ms: 1500,
    stdout: JSON.stringify({ type: 'result', session_id: 'abc', result: 'ok', modelUsage: usage }),
    stderr: '',
  };

  assert.deepEqual(slimOutputSchema.parse(out), {
    cwd: 'S:/cwd',
    status: 0,
    ms: 1500,
    result: { type: 'result', session_id: 'abc', result: 'ok', modelUsage: usage },
    session: 'abc',
  });
  assert.deepEqual(slimOutputSchema.parse({ status: null, stdout: '' }), { cwd: null, status: null, ms: 0, result: {}, session: null });
  assert.deepEqual(slimOutputSchema.parse('not an object'), { cwd: null, status: null, ms: 0, result: {}, session: null });
});

test('slimOutputSchema names the last session id any stdout line carries', () => {
  const stdout = ['{"type":"result","session_id":"a"}', '{"type":"system","session_id":"b"}', '{"type":"other"}'].join('\n');

  assert.deepEqual(slimOutputSchema.parse({ stdout }), { cwd: null, status: null, ms: 0, result: { type: 'result', session_id: 'a' }, session: 'b' });
});

test('traceModels reads the init line by its type and its subtype', () => {
  const entries = [
    null,
    { type: 'result', subtype: 'init', model: 'claude-wrong-1' },
    { type: 'system', subtype: 'status', model: 'claude-wrong-2' },
    { type: 'system', subtype: 'init', model: 'claude-sonnet-5-5', claude_code_version: '2.1.327' },
  ];

  assert.deepEqual(traceModels(entries), { init: 'claude-sonnet-5-5', used: [], claudeCodeVersion: '2.1.327' });
});

test('traceResult reads missing fields as no session, 0 cost and turns, no error and no text, adding tokens of object modelUsage values only', () => {
  const modelUsage = { 'claude-sonnet-5-5': usage['claude-sonnet-5-5'], 'claude-odd': 5, 'claude-empty': {} };

  assert.deepEqual(traceResult([{ type: 'result', modelUsage }]), {
    sessionId: null,
    costUsd: 0,
    turns: 0,
    isError: false,
    resultText: null,
    tokens: { input: 10, output: 20, cacheRead: 30, cacheCreation: 40 },
  });
  assert.deepEqual(traceModels([{ type: 'result', modelUsage }]).used, ['claude-sonnet-5-5', 'claude-odd', 'claude-empty']);
});

test('traceResult reads an error result as an error', () => {
  assert.equal(traceResult([{ type: 'result', is_error: true }])?.isError, true);
});

test('limitStopped counts a rate limit named in the result type, with or without a separator', () => {
  assert.deepEqual(
    [limitStopped(null, { type: 'rate_limit_event' }), limitStopped(null, { error: 'RateLimit' }), limitStopped(null, { error: 'rate-limited' })],
    [true, true, true],
  );
});

test('limitStopped counts a rate limit named in error_type, and reads anything but an object as naming none', () => {
  assert.deepEqual(
    [limitStopped(null, { error_type: 'rate_limit' }), limitStopped(null, ['rate_limit']), limitStopped(null, { error: { type: 7 } })],
    [true, false, false],
  );
});

test('outFiles lists result.json and the resumes in number order, by their exact names only', () => {
  const rawDir = mkdtempSync(join(tmpdir(), 'tddux-evals-trace-')).replaceAll('\\', '/');

  try {
    mkdirSync(rawDir, { recursive: true });
    const names = ['result.json', 'result-resume-1.json', 'result-resume-2.json', 'result-resume-10.json', 'xresult-resume-2.json'];
    const decoys = ['result-resume-2.json.bak', 'result-resume-NaN.json', 'notes.txt'];

    for (const name of [...names, ...decoys]) {
      writeFileSync(`${rawDir}/${name}`, '{}');
    }

    assert.deepEqual(outFiles(rawDir), ['result.json', 'result-resume-1.json', 'result-resume-2.json', 'result-resume-10.json'].map((name) => `${rawDir}/${name}`));
    assert.deepEqual(outFiles(`${rawDir}/missing`), []);
  } finally {
    rmSync(rawDir, { recursive: true, force: true });
  }
});

test('toolCalls skips blocks that are not objects and pairs a call only with a tool_result', () => {
  const entries = [
    { type: 'assistant', message: { content: [null, { type: 'tool_use', id: 't1', name: 'Read', input: {} }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'x', is_error: true }] } },
    { type: 'assistant', message: { content: [{ type: 'text', tool_use_id: 't1', text: 'about t1' }] } },
  ];

  assert.deepEqual(toolCalls(entries), [{ id: 't1', name: 'Read', input: {}, isError: true, denied: false, exitCode: null }]);
});

test('toolCalls refuses a tool_use without a string name instead of counting a call named "undefined"', () => {
  const entries = [{ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', input: {} }] } }];

  assert.throws(() => toolCalls(entries), { message: 'a tool_use part: name must be a string' });
});

// A tool_result's content and error flag, then the denied flag and exit code the call gets.
const results: ReadonlyArray<[string, unknown, boolean, boolean, number | null]> = [
  ['an allowed permission decision', 'x', false, false, null],
  ['an error result without content', undefined, true, false, null],
  ['a non-zero exit of two digits', 'Exit code 12\nfailed', true, false, 12],
  ['an exit code mid-text', 'Error: Exit code 2', true, false, null],
  ['an exit code in a text part', [{ type: 'text', text: 'Exit code 3' }, { type: 'image' }], true, false, 3],
  ['a text part that is not a string', [{ type: 'text', text: ['Exit code 7'] }], true, false, null],
  ['a part that is not an object', [null, { type: 'text', text: 'Exit code 4' }], true, false, null],
  ['a refusal mid-text', 'Note: Permission to use Bash has been denied.', true, false, null],
  ['a refusal split over two parts', [{ type: 'text', text: 'Permission to use Bash x' }, { type: 'text', text: 'has been denied.' }], true, false, null],
];

for (const [name, content, isError, denied, code] of results) {
  test(`toolCalls reads ${name}`, () => {
    const entries = [
      { type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', name: 'Bash', input: {} }] } },
      {
        type: 'user',
        permissionDecision: { decision: 'allow' },
        message: { content: [{ type: 'tool_result', tool_use_id: 't1', content, is_error: isError }] },
      },
    ];

    assert.deepEqual(toolCalls(entries), [{ id: 't1', name: 'Bash', input: {}, isError, denied, exitCode: code }]);
  });
}

test('namesModel takes a dot in the requested model literally', () => {
  assert.deepEqual(
    [namesModel('claude-x-4.5', 'claude-x-4.5-20250101'), namesModel('claude-x-4.5', 'claude-x-4x5-20250101')],
    [true, false],
  );
});

// The model the init line names, the modelUsage keys, and the refusal.
const refusals: ReadonlyArray<[string | null, string[], string | null]> = [
  [null, ['claude-sonnet-5-5'], 'the CLI output names no model; claude-sonnet-5-5 was requested'],
  ['claude-sonnet-5-5', [], 'model mismatch: modelUsage (empty) does not name claude-sonnet-5-5'],
  [
    'claude-sonnet-5-5',
    ['claude-haiku-a', 'claude-haiku-b'],
    'model mismatch: modelUsage (claude-haiku-a, claude-haiku-b) does not name claude-sonnet-5-5',
  ],
  ['claude-sonnet-5-5', ['claude-sonnet-5-5', 'x-claude-haiku-1'], 'model mismatch: x-claude-haiku-1 also ran beside claude-sonnet-5-5'],
];

for (const [init, used, refusal] of refusals) {
  test(`modelRefusal of init ${String(init)} and modelUsage ${JSON.stringify(used)}`, () => {
    assert.equal(modelRefusal('claude-sonnet-5-5', init, used), refusal);
  });
}
