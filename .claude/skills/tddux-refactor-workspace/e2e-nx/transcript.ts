// Reads what a claude -p session did out of its stream-json transcript.
import type { Meta } from './command.ts';
import { defaultTrackSkills, isRecord } from './suite.ts';

// The canonical shared routing table's FILENAME, used only to instrument RETRIEVAL. This repo has
// MEASURED zero-of-six retrieval on a cited reference, so under variants B and C a high pass rate at
// a ZERO read rate means the A/B captured the inline residue rather than the placement. Recorded per
// run next to the three trigger facts so the read rate can be reported alongside the pass rate.
const routingTableFile = 'rgr-routing.md';

// Match a tracked BARE skill name ('tddux-red') against a token the CLI reports, which is normally
// namespaced ('tddux:tddux-red'). Boundary-anchored on both sides so 'tddux-red' does not match
// 'tddux-redux' or 'tddux-red-extra'; the boundary class excludes '-' because the names contain one.
export function matchesSkillName(token: unknown, name: string): boolean {
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  return new RegExp(`(^|[^a-z0-9-])${esc}($|[^a-z0-9-])`, 'i').test(String(token));
}

export interface ModelUsage {
  readonly input: number;
  readonly output: number;
  readonly costUSD: number;
}

export interface TranscriptResult {
  readonly finalText: string;
  readonly used_skills: Readonly<Record<string, number>>;
  readonly skills_available: Readonly<Record<string, boolean>>;
  readonly skills_model_fired: Readonly<Record<string, number>>;
  readonly routing_table_read: boolean;
  readonly routing_table_read_path: string | null;
  readonly usedRefactor: boolean;
  readonly usedTpp: boolean;
  readonly refactorHits: number;
  readonly tppHits: number;
  readonly skillsInvoked: readonly string[];
  readonly input_tokens: number;
  readonly output_tokens: number;
  readonly cache_read_input_tokens: number;
  readonly cache_creation_input_tokens: number;
  readonly total_cost_usd: number;
  readonly num_turns: number;
  readonly model_usage: Readonly<Record<string, ModelUsage>>;
  readonly tool_calls: Readonly<Record<string, number>>;
}

// A tool_use block as the metrics read it: its name ('' when it has none), its whole JSON in lower case for the legacy
// probe, the Read path, and the Skill descriptor.
interface ToolUse {
  readonly name: string;
  readonly blob: string;
  readonly readPath: string | null;
  readonly skillDescriptor: string | null;
}

interface ResultFacts {
  readonly finalText: string;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly cacheReadInputTokens: number;
  readonly cacheCreationInputTokens: number;
  readonly totalCostUsd: number;
  readonly numTurns: number;
  readonly modelUsage: Readonly<Record<string, ModelUsage>>;
}

// One stream-json line: the names an init event advertises, the facts a result event reports, and its tool_use blocks.
interface TranscriptEvent {
  readonly advertised: readonly unknown[] | null;
  readonly result: ResultFacts | null;
  readonly toolUses: readonly ToolUse[];
}

function shapeError(lineNumber: number, problem: string): Error {
  return new Error(`transcript line ${String(lineNumber)}: ${problem}`);
}

function parseJson(line: string): unknown {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
}

// The first value that is a non-empty string, or null.
function firstText(values: readonly unknown[]): string | null {
  return values.find((value): value is string => typeof value === 'string' && value !== '') ?? null;
}

function parseToolUse(block: Readonly<Record<string, unknown>>, lineNumber: number): ToolUse {
  const name = typeof block['name'] === 'string' ? block['name'] : '';
  const input = isRecord(block['input']) ? block['input'] : {};
  const readPath = name === 'Read' ? firstText([input['file_path'], input['path']]) : null;
  const skillDescriptor = name === 'Skill' ? firstText([input['command'], input['skill'], input['name']]) : null;

  if (name === 'Read' && readPath === null) {
    throw shapeError(lineNumber, 'Read tool_use has no file_path or path');
  }

  if (name === 'Skill' && skillDescriptor === null) {
    throw shapeError(lineNumber, 'Skill tool_use has no command, skill or name');
  }

  return { name, blob: JSON.stringify(block).toLowerCase(), readPath, skillDescriptor };
}

// A count the CLI reported, or 0 when the field is absent.
function count(value: unknown, field: string, lineNumber: number): number {
  if (value === undefined) {
    return 0;
  }

  if (typeof value !== 'number') {
    throw shapeError(lineNumber, `${field} is not a number`);
  }

  return value;
}

// An object field the CLI reported, or an empty one when the field is absent.
function record(value: unknown, field: string, lineNumber: number): Readonly<Record<string, unknown>> {
  if (value === undefined) {
    return {};
  }

  if (!isRecord(value)) {
    throw shapeError(lineNumber, `${field} is not an object`);
  }

  return value;
}

function parseResult(ev: Readonly<Record<string, unknown>>, lineNumber: number): ResultFacts {
  const result = ev['result'];

  if (result !== undefined && typeof result !== 'string') {
    throw shapeError(lineNumber, 'result is not a string');
  }

  const usage = record(ev['usage'], 'usage', lineNumber);
  const usageCount = (key: string): number => count(usage[key], `usage.${key}`, lineNumber);

  return {
    finalText: result ?? '',
    inputTokens: usageCount('input_tokens'),
    outputTokens: usageCount('output_tokens'),
    cacheReadInputTokens: usageCount('cache_read_input_tokens'),
    cacheCreationInputTokens: usageCount('cache_creation_input_tokens'),
    totalCostUsd: count(ev['total_cost_usd'], 'total_cost_usd', lineNumber),
    numTurns: count(ev['num_turns'], 'num_turns', lineNumber),
    modelUsage: Object.fromEntries(
      Object.entries(record(ev['modelUsage'], 'modelUsage', lineNumber)).map(([model, value]): [string, ModelUsage] => {
        const mu = record(value, `modelUsage.${model}`, lineNumber);
        const muCount = (key: string): number => count(mu[key], `modelUsage.${model}.${key}`, lineNumber);

        return [model, { input: muCount('inputTokens'), output: muCount('outputTokens'), costUSD: muCount('costUSD') }];
      }),
    ),
  };
}

// Parses one line, or gives null for a line that is not a JSON object (a blank line, a log line).
function parseEvent(line: string, lineNumber: number): TranscriptEvent | null {
  const ev = parseJson(line);

  if (!isRecord(ev)) {
    return null;
  }

  const message = ev['message'];
  const content = isRecord(message) ? message['content'] : undefined;
  const blocks: readonly unknown[] = Array.isArray(content) ? content : [];
  const skills = ev['skills'];
  const slashCommands = ev['slash_commands'];

  return {
    // Both arrays count: a plugin skill is advertised under `skills` AND as a `slash_commands` entry, and either alone
    // proves --plugin-dir took effect.
    advertised:
      ev['type'] === 'system' && ev['subtype'] === 'init'
        ? [...(Array.isArray(skills) ? skills : []), ...(Array.isArray(slashCommands) ? slashCommands : [])]
        : null,
    result: ev['type'] === 'result' ? parseResult(ev, lineNumber) : null,
    toolUses: blocks.flatMap((block) => (isRecord(block) && block['type'] === 'tool_use' ? [parseToolUse(block, lineNumber)] : [])),
  };
}

const noResult: ResultFacts = {
  finalText: '',
  inputTokens: 0,
  outputTokens: 0,
  cacheReadInputTokens: 0,
  cacheCreationInputTokens: 0,
  totalCostUsd: 0,
  numTurns: 0,
  modelUsage: {},
};

// How many items each distinct value occurs, in order of first occurrence.
function tally(values: readonly string[]): Record<string, number> {
  return Object.fromEntries([...new Set(values)].map((value) => [value, values.filter((v) => v === value).length]));
}

// Pull the final assistant text and skill-usage signals out of the stream-json transcript.
//
// THREE DISTINCT FACTS, kept separate on purpose (the k=1 RED pilot, 2026-07-25, conflated them and
// reported a 0.00 auto-trigger rate for a forced run in which the skill demonstrably loaded):
//
//   (a) AVAILABLE     -- skills_available[name]: the CLI's own `system/init` event advertises the
//       session's `skills` + `slash_commands`. This is the only transcript proof that --plugin-dir
//       actually loaded the plugin. It says NOTHING about whether the skill ran.
//   (b) MODEL-FIRED   -- skills_model_fired[name]: a `Skill` tool_use block, i.e. the model CHOSE to
//       invoke the skill. THIS is the genuine auto-trigger signal, and the only one that means
//       anything for the with_skill arm.
//   (c) FORCED        -- NOT derivable here. A slash command in the -p prompt is expanded by the CLI
//       at prompt-processing time and produces no `Skill` tool_use and no other stream trace, so a
//       forced invoke_skill run is transcript-indistinguishable from a run that never fired. runOne
//       records it BY CONSTRUCTION instead (meta.skill_forced), off the composed prompt.
//
// used_skills is the LEGACY signal: a tracked name appearing anywhere in a tool_use blob. It is
// retained verbatim for the tddux-refactor suites and their captured evidence, but it is a loose
// substring probe (a Read of a path containing the name counts), so it is NOT the auto-trigger
// measurement -- skills_model_fired is.
export function extractResult(raw: string, trackSkills: readonly string[] = defaultTrackSkills): TranscriptResult {
  const events = raw.split('\n').flatMap((line, i) => {
    const event = parseEvent(line, i + 1);

    return event === null ? [] : [event];
  });
  const toolUses = events.flatMap(({ toolUses: blocks }) => blocks);
  const skillDescriptors = toolUses.flatMap(({ skillDescriptor }) => (skillDescriptor === null ? [] : [skillDescriptor]));
  const advertised = events.flatMap((event) => event.advertised ?? []);
  const perSkill = <TValue>(value: (name: string) => TValue): Record<string, TValue> => Object.fromEntries(trackSkills.map((name) => [name, value(name)]));
  // Per-name legacy hit map; the refactor/tpp back-compat scalars derive from it.
  const skillHits = perSkill((name) => toolUses.filter(({ blob }) => blob.includes(name.toLowerCase())).length);
  // (d) RETRIEVED -- was the canonical shared routing table actually READ this run? A FOURTH fact,
  // kept separate from the three above for the same reason they are kept apart from each other: it
  // answers a different question. Availability says the tree loaded, model-fired says the skill ran,
  // and this says the model chose to open the lazily-read file the placement question is about. It is
  // the honesty check on variants B and C -- a high pass rate at a zero read rate means the graded
  // answer came from the inline branch list, so the number says nothing about placement.
  // Scoped to the Read tool's OWN path argument, not the whole blob: a Skill call whose args merely
  // MENTION the table, or an answer that cites it from memory, is not a read. First hit wins; the path
  // is recorded so a later reader can see WHICH file matched rather than trusting the boolean.
  // shortcut: Read only -- recommend mode hard-blocks Bash, so `cat` is not a reachable second path;
  // widen this if an arm is ever run with Bash allowed.
  const routingTableReadPath =
    toolUses.find(({ readPath }) => readPath !== null && readPath.toLowerCase().includes(routingTableFile))?.readPath ?? null;
  // Read the CLI's OWN reported usage from the final `result` event -- do NOT recompute tokens from
  // transcript text. `total_cost_usd`/`modelUsage` roll up sub-agents (the fair cross-arm cost); the
  // top-level `usage` block is main-context-only and under-counts code_review.
  const result = events.findLast((event) => event.result !== null)?.result ?? noResult;
  // used_skills = the generic per-name hit map (any tracked skill's auto-trigger signal). The
  // refactor/tpp scalars are retained for back-compat (skillFlag/report + the tddux-refactor suites);
  // each is 0 when its name is not in trackSkills.
  const refactorHits = skillHits['tddux-refactor'] ?? 0;
  const tppHits = skillHits['tddux-tpp'] ?? 0;

  return {
    finalText: result.finalText,
    used_skills: skillHits,
    // (a) advertised by the CLI's system/init event -- proves --plugin-dir loaded the plugin.
    skills_available: perSkill((name) => advertised.some((entry) => matchesSkillName(entry, name))),
    // (b) invoked by MODEL CHOICE -- a `Skill` tool_use block, counted by the call's own DESCRIPTOR, never the whole
    // input blob: args mentioning a sibling skill ("then hand off to tddux-tpp") must not read as that sibling having
    // fired.
    skills_model_fired: perSkill((name) => skillDescriptors.filter((descriptor) => matchesSkillName(descriptor, name)).length),
    routing_table_read: routingTableReadPath !== null,
    routing_table_read_path: routingTableReadPath,
    usedRefactor: refactorHits > 0,
    usedTpp: tppHits > 0,
    refactorHits,
    tppHits,
    skillsInvoked: [...new Set(skillDescriptors)],
    input_tokens: result.inputTokens,
    output_tokens: result.outputTokens,
    cache_read_input_tokens: result.cacheReadInputTokens,
    cache_creation_input_tokens: result.cacheCreationInputTokens,
    total_cost_usd: result.totalCostUsd,
    num_turns: result.numTurns,
    model_usage: result.modelUsage,
    tool_calls: tally(toolUses.flatMap(({ name }) => (name === '' ? [] : [name]))),
  };
}

// How many of these runs MODEL-FIRED one of the suite's OWN tracked skills.
//
// The end-of-run summary used to count `used_refactor || used_tpp` -- two hardcoded scalars derived
// from the LEGACY substring probe (a tracked name appearing anywhere in a tool_use blob). On any
// suite whose trackSkills are not the tddux-refactor pair those scalars name the wrong skills
// entirely: the RED suite printed "with_skill: 0/1 runs invoked a tddux skill (tddux-refactor or
// tddux-tpp)" immediately under the correct per-run `model-fired: tddux-red` line, two contradicting
// statements about the same run in one output.
//
// skills_model_fired is written by runOne for every meta this is called with, so there is no legacy
// fallback here. The report deliberately still reads the scalars: it walks ALREADY-CAPTURED results
// from disk, including pre-fix tddux-refactor metas, which is where back-compat actually matters.
export function countModelFired(metas: readonly Meta[], trackSkills: readonly string[] = defaultTrackSkills): number {
  return metas.filter((m) => {
    const fired = m['skills_model_fired'];

    return trackSkills.some((name) => isRecord(fired) && typeof fired[name] === 'number' && fired[name] > 0);
  }).length;
}
