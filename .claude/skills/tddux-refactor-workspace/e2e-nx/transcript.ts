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

// A count the CLI reported, or 0 when it is missing, zero or not a number.
function count(value: unknown): number {
  return typeof value === 'number' ? value || 0 : 0;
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
  // An empty or blank line fails JSON.parse below and is skipped with the other non-events.
  const lines = raw.split('\n');
  let finalText = '';
  // Per-name hit map, keyed by each tracked skill name; the refactor/tpp back-compat scalars derive
  // from it after the scan.
  const skillHits: Record<string, number> = Object.fromEntries(trackSkills.map((n) => [n, 0]));
  const skillsInvoked = new Set<string>();
  // (a) advertised by the CLI's system/init event -- proves --plugin-dir loaded the plugin.
  const skillsAvailable: Record<string, boolean> = Object.fromEntries(trackSkills.map((n) => [n, false]));
  // (b) invoked by MODEL CHOICE -- a `Skill` tool_use block. The genuine auto-trigger signal.
  const skillsModelFired: Record<string, number> = Object.fromEntries(trackSkills.map((n) => [n, 0]));
  // (d) RETRIEVED -- was the canonical shared routing table actually READ this run? A FOURTH fact,
  // kept separate from the three above for the same reason they are kept apart from each other: it
  // answers a different question. Availability says the tree loaded, model-fired says the skill ran,
  // and this says the model chose to open the lazily-read file the placement question is about. It is
  // the honesty check on variants B and C -- a high pass rate at a zero read rate means the graded
  // answer came from the inline branch list, so the number says nothing about placement.
  let routingTableRead = false;
  let routingTableReadPath: string | null = null;

  // Read the CLI's OWN reported usage from the final `result` event -- do NOT recompute tokens from
  // transcript text. `total_cost_usd`/`modelUsage` roll up sub-agents (the fair cross-arm cost); the
  // top-level `usage` block is main-context-only and under-counts code_review.
  const toolCalls = new Map<string, number>();
  let inputTokens = 0;
  let outputTokens = 0;
  let cacheReadInputTokens = 0;
  let cacheCreationInputTokens = 0;
  let totalCostUsd = 0;
  let numTurns = 0;
  let modelUsage: Record<string, ModelUsage> = {};

  const readBlock = (block: unknown): void => {
    if (!isRecord(block) || block['type'] !== 'tool_use') {
      return;
    }

    const blockName = block['name'];

    if (typeof blockName === 'string' && blockName !== '') {
      toolCalls.set(blockName, (toolCalls.get(blockName) ?? 0) + 1);
    }

    const blob = JSON.stringify(block).toLowerCase();

    trackSkills.forEach((name) => {
      if (blob.includes(name.toLowerCase())) {
        skillHits[name] = Number(skillHits[name]) + 1;
      }
    });

    // (d) RETRIEVAL. Scoped to the Read tool's OWN path argument, not the whole blob: a Skill call
    // whose args merely MENTION the table, or an answer that cites it from memory, is not a read.
    // First hit wins; the path is recorded so a later reader can see WHICH file matched rather than
    // trusting the boolean. shortcut: Read only -- recommend mode hard-blocks Bash, so `cat` is not
    // a reachable second path; widen this if an arm is ever run with Bash allowed.
    if (blockName === 'Read' && !routingTableRead) {
      const readInput = isRecord(block['input']) ? block['input'] : {};
      const readPath = String(readInput['file_path'] || readInput['path']);

      if (readPath.toLowerCase().includes(routingTableFile)) {
        routingTableRead = true;
        routingTableReadPath = readPath;
      }
    }

    // (b) MODEL-FIRED. Count only the Skill call's own DESCRIPTOR, never the whole input blob:
    // args mentioning a sibling skill ("then hand off to tddux-tpp") must not read as that sibling
    // having fired.
    if (blockName === 'Skill') {
      const inp: unknown = block['input'] || {};
      const fields = isRecord(inp) ? inp : {};
      const descriptor = String(fields['command'] || fields['skill'] || fields['name'] || JSON.stringify(inp));

      skillsInvoked.add(descriptor);
      trackSkills.forEach((name) => {
        if (matchesSkillName(descriptor, name)) {
          skillsModelFired[name] = Number(skillsModelFired[name]) + 1;
        }
      });
    }
  };

  lines.forEach((line) => {
    let ev: unknown;

    try {
      ev = JSON.parse(line);
    } catch {
      // not JSON: ev stays undefined and the line is skipped below
    }

    if (!isRecord(ev)) {
      return;
    }

    // (a) AVAILABILITY. The init event is the CLI's own report of what this session could reach;
    // both arrays are scanned because a plugin skill is advertised under `skills` AND as a
    // `slash_commands` entry, and either alone is enough to prove --plugin-dir took effect.
    if (ev['type'] === 'system' && ev['subtype'] === 'init') {
      const skills = ev['skills'];
      const slashCommands = ev['slash_commands'];
      const advertised: readonly unknown[] = [
        ...(Array.isArray(skills) ? skills : []),
        ...(Array.isArray(slashCommands) ? slashCommands : []),
      ];

      trackSkills.forEach((name) => {
        if (advertised.some((entry) => matchesSkillName(entry, name))) {
          skillsAvailable[name] = true;
        }
      });
    }

    if (ev['type'] === 'result') {
      const result = ev['result'];

      if (typeof result === 'string') {
        finalText = result;
      }

      const u = isRecord(ev['usage']) ? ev['usage'] : {};
      inputTokens = count(u['input_tokens']);
      outputTokens = count(u['output_tokens']);
      cacheReadInputTokens = count(u['cache_read_input_tokens']);
      cacheCreationInputTokens = count(u['cache_creation_input_tokens']);
      totalCostUsd = count(ev['total_cost_usd']);
      numTurns = count(ev['num_turns']);

      const reported = ev['modelUsage'];

      if (isRecord(reported)) {
        modelUsage = Object.fromEntries(
          Object.entries(reported).map(([name, value]): [string, ModelUsage] => {
            const mu = isRecord(value) ? value : {};

            return [name, { input: count(mu['inputTokens']), output: count(mu['outputTokens']), costUSD: count(mu['costUSD']) }];
          }),
        );
      }
    }

    const message = ev['message'];
    const content = isRecord(message) ? message['content'] : undefined;

    if (Array.isArray(content)) {
      content.forEach(readBlock);
    }
  });

  // used_skills = the generic per-name hit map (any tracked skill's auto-trigger signal). The
  // refactor/tpp scalars are retained for back-compat (skillFlag/report + the tddux-refactor suites);
  // each is 0 when its name is not in trackSkills.
  const usedSkills = { ...skillHits };
  const refactorHits = usedSkills['tddux-refactor'] || 0;
  const tppHits = usedSkills['tddux-tpp'] || 0;

  return {
    finalText,
    used_skills: usedSkills,
    skills_available: skillsAvailable,
    skills_model_fired: skillsModelFired,
    routing_table_read: routingTableRead,
    routing_table_read_path: routingTableReadPath,
    usedRefactor: refactorHits > 0,
    usedTpp: tppHits > 0,
    refactorHits,
    tppHits,
    skillsInvoked: [...skillsInvoked],
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    cache_read_input_tokens: cacheReadInputTokens,
    cache_creation_input_tokens: cacheCreationInputTokens,
    total_cost_usd: totalCostUsd,
    num_turns: numTurns,
    model_usage: modelUsage,
    tool_calls: Object.fromEntries(toolCalls),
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
