import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { countModelFired, extractResult, matchesSkillName } from './transcript.ts';

function stream(events: readonly unknown[]): string {
  return events.map((event) => JSON.stringify(event)).join('\n');
}

function toolUse(name: string, input: unknown): unknown {
  return { type: 'assistant', message: { content: [{ type: 'text', text: 'thinking' }, { type: 'tool_use', name, input }] } };
}

const fullStream = stream([
  { type: 'system', subtype: 'init', skills: ['tddux:tddux-refactor'], slash_commands: ['tddux:tddux-tpp', 'other:tddux-redux'] },
  toolUse('Skill', { command: 'tddux:tddux-refactor', args: 'then hand off to tddux-tpp' }),
  toolUse('Read', { file_path: 'D:/x/references/RGR-Routing.md' }),
  toolUse('Read', { file_path: 'D:/x/references/rgr-routing.md' }),
  toolUse('Bash', { command: 'npm test' }),
  {
    type: 'result',
    result: 'Extract Function.',
    usage: { input_tokens: 120, output_tokens: 30, cache_read_input_tokens: 5, cache_creation_input_tokens: 7 },
    total_cost_usd: 0.25,
    num_turns: 4,
    modelUsage: { 'claude-opus-5': { inputTokens: 100, outputTokens: 20, costUSD: 0.2 }, 'claude-haiku': { inputTokens: 1 } },
  },
]);

test('a full stream yields the answer, the four trigger facts, usage and the tool histogram', () => {
  assert.deepEqual(extractResult(fullStream), {
    finalText: 'Extract Function.',
    used_skills: { 'tddux-refactor': 1, 'tddux-tpp': 1 },
    skills_available: { 'tddux-refactor': true, 'tddux-tpp': true },
    skills_model_fired: { 'tddux-refactor': 1, 'tddux-tpp': 0 },
    routing_table_read: true,
    routing_table_read_path: 'D:/x/references/RGR-Routing.md',
    usedRefactor: true,
    usedTpp: true,
    refactorHits: 1,
    tppHits: 1,
    skillsInvoked: ['tddux:tddux-refactor'],
    input_tokens: 120,
    output_tokens: 30,
    cache_read_input_tokens: 5,
    cache_creation_input_tokens: 7,
    total_cost_usd: 0.25,
    num_turns: 4,
    model_usage: {
      'claude-opus-5': { input: 100, output: 20, costUSD: 0.2 },
      'claude-haiku': { input: 1, output: 0, costUSD: 0 },
    },
    tool_calls: { Skill: 1, Read: 2, Bash: 1 },
  });
});

test('a transcript file on disk yields token, cost and tool fields from its final result event', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tddux-transcript-'));
  const file = join(dir, 'transcript.stream.jsonl');

  try {
    writeFileSync(
      file,
      `${stream([
        toolUse('Read', { file_path: 'a.ts' }),
        { type: 'result', result: 'first', usage: { input_tokens: 1 }, total_cost_usd: 0.01 },
        toolUse('Edit', { file_path: 'a.ts' }),
        toolUse('Bash', { command: 'npm test' }),
        { type: 'result', result: 'final', usage: { input_tokens: 900, output_tokens: 40 }, total_cost_usd: 1.5, num_turns: 9 },
      ])}\n`,
    );

    const result = extractResult(readFileSync(file, 'utf8'));

    assert.deepEqual(
      [result.finalText, result.input_tokens, result.output_tokens, result.total_cost_usd, result.num_turns, result.tool_calls],
      ['final', 900, 40, 1.5, 9, { Read: 1, Edit: 1, Bash: 1 }],
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a stream with no result event gives empty text and zero counts', () => {
  const result = extractResult(stream([toolUse('Read', { path: 'a.ts' })]), ['tddux-red']);

  assert.deepEqual(
    [result.finalText, result.input_tokens, result.total_cost_usd, result.num_turns, result.model_usage, result.used_skills, result.usedRefactor, result.usedTpp],
    ['', 0, 0, 0, {}, { 'tddux-red': 0 }, false, false],
  );
  assert.deepEqual([result.routing_table_read, result.routing_table_read_path, result.tool_calls], [false, null, { Read: 1 }]);
});

test('a stream with no result event reports every count as zero and the legacy hits as zero for untracked names', () => {
  assert.deepEqual(extractResult(stream([toolUse('Read', { file_path: 'a.ts' })]), ['tddux-red']), {
    finalText: '',
    used_skills: { 'tddux-red': 0 },
    skills_available: { 'tddux-red': false },
    skills_model_fired: { 'tddux-red': 0 },
    routing_table_read: false,
    routing_table_read_path: null,
    usedRefactor: false,
    usedTpp: false,
    refactorHits: 0,
    tppHits: 0,
    skillsInvoked: [],
    input_tokens: 0,
    output_tokens: 0,
    cache_read_input_tokens: 0,
    cache_creation_input_tokens: 0,
    total_cost_usd: 0,
    num_turns: 0,
    model_usage: {},
    tool_calls: { Read: 1 },
  });
});

test('events after the result event leave its text and counts alone, and a reported zero stays zero', () => {
  const result = extractResult(
    stream([
      { type: 'result', result: 'done', usage: { input_tokens: 0, output_tokens: 3 }, num_turns: 2 },
      { type: 'system', subtype: 'other', result: 'late' },
    ]),
  );

  assert.deepEqual([result.finalText, result.input_tokens, result.output_tokens, result.num_turns], ['done', 0, 3, 2]);
});

test('only tool_use blocks count toward the legacy hits, and only Read paths toward the routing table', () => {
  const result = extractResult(
    stream([
      { type: 'assistant', message: { content: [{ type: 'text', text: 'use tddux-refactor', name: 'Read', input: { file_path: 'rgr-routing.md' } }] } },
      toolUse('Edit', { file_path: 'D:/edited/rgr-routing.md' }),
      toolUse('Read', { path: 'D:/x/rgr-routing.md' }),
    ]),
  );

  assert.deepEqual(
    [result.used_skills, result.routing_table_read, result.routing_table_read_path, result.tool_calls],
    [{ 'tddux-refactor': 0, 'tddux-tpp': 0 }, true, 'D:/x/rgr-routing.md', { Edit: 1, Read: 1 }],
  );
});

test('an init event without skill lists advertises nothing', () => {
  assert.deepEqual(extractResult(stream([{ type: 'system', subtype: 'init' }]), ['here']).skills_available, { here: false });
});

test('lines that are not JSON objects are skipped', () => {
  const raw = ['not json', '42', 'null', '[1]', '', JSON.stringify({ type: 'result', result: 'ok', num_turns: 2 })].join('\n');
  const result = extractResult(raw);

  assert.deepEqual([result.finalText, result.num_turns], ['ok', 2]);
});

test('a result without usage or modelUsage reads its counts as zero, and a reported model without a count as zero', () => {
  const result = extractResult(stream([{ type: 'result', modelUsage: { m: {} } }]));

  assert.deepEqual(
    [result.finalText, result.input_tokens, result.total_cost_usd, result.model_usage],
    ['', 0, 0, { m: { input: 0, output: 0, costUSD: 0 } }],
  );
});

// A changed CLI event shape must stop the run, not read as zero tokens, no read or no fire.
test('a result field of another shape fails loud with its line number', () => {
  const fails = (event: unknown, message: RegExp): void => {
    assert.throws(() => extractResult(['not json', stream([event])].join('\n')), message);
  };

  fails({ type: 'result', result: 7 }, /^Error: transcript line 2: result is not a string$/);
  fails({ type: 'result', usage: 'none' }, /^Error: transcript line 2: usage is not an object$/);
  fails({ type: 'result', usage: { input_tokens: '9' } }, /^Error: transcript line 2: usage\.input_tokens is not a number$/);
  fails({ type: 'result', total_cost_usd: 'x' }, /^Error: transcript line 2: total_cost_usd is not a number$/);
  fails({ type: 'result', modelUsage: [] }, /^Error: transcript line 2: modelUsage is not an object$/);
  fails({ type: 'result', modelUsage: { m: null } }, /^Error: transcript line 2: modelUsage\.m is not an object$/);
});

test('a Read without a path and a Skill without a descriptor fail loud', () => {
  assert.throws(() => extractResult(stream([toolUse('Read', {})])), /^Error: transcript line 1: Read tool_use has no file_path or path$/);
  assert.throws(() => extractResult(stream([toolUse('Read', { file_path: 5 })])), /^Error: transcript line 1: Read tool_use has no file_path or path$/);
  ['bare', null, { other: 'tddux-refactor' }].forEach((input) => {
    assert.throws(() => extractResult(stream([toolUse('Skill', input)])), /^Error: transcript line 1: Skill tool_use has no command, skill or name$/);
  });
});

test('the Skill descriptor falls back from command to skill to name', () => {
  const skills = ['tddux-red', 'tddux-tpp', 'tddux-refactor'];
  const result = extractResult(
    stream([
      toolUse('Skill', { skill: 'tddux:tddux-red' }),
      toolUse('Skill', { name: 'tddux-tpp' }),
      toolUse('Skill', { command: '', skill: 'tddux-refactor' }),
      toolUse('Skill', { name: 'tddux-tpp' }),
    ]),
    skills,
  );

  assert.deepEqual(result.skillsInvoked, ['tddux:tddux-red', 'tddux-tpp', 'tddux-refactor']);
  assert.deepEqual(result.skills_model_fired, { 'tddux-red': 1, 'tddux-tpp': 2, 'tddux-refactor': 1 });
  assert.deepEqual(result.used_skills, { 'tddux-red': 1, 'tddux-tpp': 2, 'tddux-refactor': 1 });
  assert.deepEqual(result.tool_calls, { Skill: 4 });
});

test('availability needs the name in skills or slash_commands of the init event', () => {
  const only = (event: unknown): Readonly<Record<string, boolean>> => extractResult(stream([event]), ['tddux-red']).skills_available;

  assert.deepEqual(only({ type: 'system', subtype: 'init', slash_commands: ['tddux:tddux-red'] }), { 'tddux-red': true });
  assert.deepEqual(only({ type: 'system', subtype: 'init', skills: 'tddux-red' }), { 'tddux-red': false });
  assert.deepEqual(only({ type: 'system', subtype: 'other', skills: ['tddux-red'] }), { 'tddux-red': false });
  assert.deepEqual(only({ type: 'user', subtype: 'init', skills: ['tddux-red'] }), { 'tddux-red': false });
});

test('a tool_use block without a name counts toward no tool', () => {
  const raw = stream([{ type: 'assistant', message: { content: [{ type: 'tool_use', name: '', input: {} }, { type: 'tool_use' }, 'x'] } }]);

  assert.deepEqual(extractResult(raw).tool_calls, {});
});

test('matchesSkillName anchors the bare name at both ends, ignoring case', () => {
  assert.equal(matchesSkillName('tddux:tddux-red', 'tddux-red'), true);
  assert.equal(matchesSkillName('tddux-red', 'tddux-red'), true);
  assert.equal(matchesSkillName('/TDDUX:TDDUX-RED now', 'tddux-red'), true);
  assert.equal(matchesSkillName('tddux:tddux-redux', 'tddux-red'), false);
  assert.equal(matchesSkillName('tddux:tddux-red-extra', 'tddux-red'), false);
  assert.equal(matchesSkillName('pre-tddux-red', 'tddux-red'), false);
  assert.equal(matchesSkillName('axb', 'a.b'), false);
  assert.equal(matchesSkillName('x:a.b', 'a.b'), true);
  assert.equal(matchesSkillName(null, 'null'), true);
});

test('countModelFired counts runs where a tracked skill model-fired', () => {
  const metas = [
    { skills_model_fired: { 'tddux-red': 1 } },
    { skills_model_fired: { 'tddux-red': 0, 'tddux-tpp': 2 } },
    { skills_model_fired: { 'tddux-refactor': 3 } },
    { skills_model_fired: null },
    {},
  ];

  assert.equal(countModelFired(metas, ['tddux-red']), 1);
  assert.equal(countModelFired(metas, ['tddux-red', 'tddux-tpp']), 2);
  assert.equal(countModelFired(metas), 2);
});
