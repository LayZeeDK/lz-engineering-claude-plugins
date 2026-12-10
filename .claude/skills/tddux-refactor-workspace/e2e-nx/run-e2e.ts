// End-to-end functional test of the tddux-refactor skill against a real repo (nrwl/nx @ 23.0.x).
//
// Unlike the trigger/recall evals (which force-inject an ephemeral skill), this drives a real
// `claude -p` session against real nx code and observes whether tddux-refactor -- loaded naturally
// via `--plugin-dir` -- steers the model to the right NAMED refactoring for a curated smell.
//
// Two arms:
//   with_skill : `claude -p ... --plugin-dir <tddux>`  (tddux-refactor available, auto-triggers by description)
//   no_skill   : same command WITHOUT --plugin-dir      (baseline)
// The ONLY difference between arms is the presence of the plugin. `--setting-sources project`
// drops the user's global plugins ("minimize user plugin interference"); the nx repo's own
// project settings load identically in both arms, so they do not bias the A/B.
//
// Two modes:
//   recommend : read-only. Edit/Write/Bash are hard-blocked. The skill coaches; nothing is applied.
//   apply     : the driving agent may Edit + run Bash (tsc/tests). MUST run in a throwaway branch
//               checkout of nx (pass --cwd), never the pristine 23.0.x working tree.
//
// Usage:
//   node run-e2e.ts --dry-run                         # print composed prompts + commands, spend nothing
//   node run-e2e.ts --mode recommend --arm with_skill # run the recommend-only with-skill suite
//   node run-e2e.ts --mode recommend --arm both       # run with_skill and no_skill for comparison
//   node run-e2e.ts --prompt p1 --prompt p3           # subset of prompts
//   node run-e2e.ts --mode apply --arm with_skill --cwd <nx-branch-checkout>
//   node run-e2e.ts --report                          # summarize captured runs, run nothing
//
// Env: CLAUDE_BIN (override CLI path), E2E_MODEL (override model, default claude-opus-5 -- see the
// pin note at `model`; it must track the current default Claude Code model, so re-check it per
// model generation and pass E2E_MODEL to reproduce an older round).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import type { SpawnSyncReturns } from 'node:child_process';

import { isMain } from '../../../../tools/evals/is-main.ts';

const here = import.meta.dirname;
const repoRoot = path.resolve(here, '../../../..');

// The plugin under test -- constant across suites.
export const pluginDir = path.join(repoRoot, 'plugins', 'tddux');

// The competitor plugin on the code_review arm. Default to the installed mattpocock cache
// (username-agnostic via os.homedir()); MATTPOCOCK_DIR overrides if it is relocated/updated. The
// resolved dir is recorded in each code_review meta.json for drift detection.
export const mattpocockDir =
  process.env['MATTPOCOCK_DIR'] ||
  path.join(os.homedir(), '.claude', 'plugins', 'cache', 'mattpocock', 'mattpocock-skills', '1.2.0');
export const codeReviewCommand = '/mattpocock-skills:code-review';

// The TREATMENT plugin tree on the invoke_treatment arm: a generated copy of plugins/tddux
// carrying the test-double artifact plus the one citation line that reaches it. Built on demand by
// .claude/skills/tddux-red-workspace/treatment/build-treatment.ts, which hardcodes this same path.
// KEEP THE TWO IN SYNC -- if they drift, the arm loads a stale or absent tree and the run silently
// degrades into a second invoke_skill baseline.
//
// The build script's destination is hardcoded because the script starts with a recursive delete.
export const treatmentDir = path.join(repoRoot, 'out', 'tddux-treatment');

// The FORCING plugin tree on the invoke_forcing arm: the same generated copy of plugins/tddux,
// but carrying an always-active enumerate-then-decide step in tddux-red's SKILL.md and NO reference
// artifact. Built by the SAME script, which hardcodes this path too.
//
// invoke_treatment and invoke_forcing are TWO LEVERS against ONE baseline (invoke_skill), not two
// spellings of one experiment: passive reference content is 0-for-5 on this repo's output axis,
// while the single probe that ever moved it was an active forcing step. Keeping them as separate
// arms is what makes a null on either one interpretable. The build script refuses to put taxonomy
// content in the forcing tree, so the arms cannot silently collapse into each other.
export const forcingDir = path.join(repoRoot, 'out', 'tddux-forcing');

// The PLACEMENT variant trees on the `placement` arm group: generated copies of plugins/tddux
// carrying the routing content in variant B (shared table PLUS inline rationale) and variant C
// (shared table REPLACING the per-skill narrative sections). Built on demand by
// .claude/skills/tddux-red-workspace/variants/build-variants.ts, which hardcodes these same paths.
// KEEP THE TWO IN SYNC -- if they drift, the arm loads a stale or absent tree and the run silently
// degrades into a second variant_a baseline, which is the failure mode that looks healthiest.
//
// There is deliberately NO const for variant A: the TRACKED tree IS variant A, so `variant_a`
// reuses pluginDir, and red selfcheck-routing's arm-composition check asserts that.
export const variantBDir = path.join(repoRoot, 'out', 'tddux-variant-b');
export const variantCDir = path.join(repoRoot, 'out', 'tddux-variant-c');

// The canonical shared routing table's FILENAME, used only to instrument RETRIEVAL. This repo has
// MEASURED zero-of-six retrieval on a cited reference, so under variants B and C a high pass rate at
// a ZERO read rate means the A/B captured the inline residue rather than the placement. Recorded per
// run next to the three trigger facts so the read rate can be reported alongside the pass rate.
const routingTableFile = 'rgr-routing.md';

// REVIEW THIS PIN EVERY MODEL GENERATION -- it is the baseline every eval conclusion rests on.
// The default must track the CURRENT default Claude Code model, because the point of the no_skill
// arm is "what a user gets WITHOUT the skill" and a user gets today's default, not a frozen one.
// Owner directive 2026-07-28: use Opus 5.
//
// This went stale once and it cost a dimension. An earlier RED round (36 runs, 4 cells) ran on
// `claude-opus-4-8` because that was the current Opus when this line was written and nothing
// re-checked it when Opus 5 shipped. The output-quality NULL survives a stronger baseline (it was
// a ceiling effect), but the round's one POSITIVE finding -- auto-trigger at 9/12 vs 0/12 -- does
// NOT transfer, because trigger propensity depends on how a model weighs skill descriptions and
// that can shift across a generation. A stale pin therefore silently scopes the headline result to
// a model nobody is running any more.
export const model = process.env['E2E_MODEL'] || 'claude-opus-5';
// Effort is pinned explicitly (not left to the CLI default) so runs are reproducible and the value
// is recorded in meta.json. `high` is Anthropic's built-in default; --setting-sources project drops
// the user's global effortLevel, so without this pin the runs would silently ride the default.
export const effort = process.env['E2E_EFFORT'] || 'high';
const settingSources = 'project';
// apply sessions edit + build + run tests; give them a generous ceiling so a hung suite cannot block
// forever. recommend sessions are read-only and fast (no timeout needed).
const applyTimeoutMs = Number(process.env['E2E_APPLY_TIMEOUT_MS'] || 20 * 60 * 1000);

export type Mode = 'recommend' | 'apply';

// Mode preambles. Kept deliberately neutral and NON-LEADING: they establish only the harness
// constraint (advise vs apply), not the answer. Each prompt body carries its own context (e.g.
// "tests are green"), so the skill must classify intent and diagnose the smell itself. The
// recommend preamble forbids edits (belt: the runner also disallows the edit tools).
//
// These are the TDDUX-REFACTOR defaults and must stay byte-identical: "run the affected tests to
// confirm nothing broke" is exactly right for a refactoring, whose whole contract is behavior
// preservation.
export const defaultPreambles: Readonly<Record<Mode, string>> = {
  recommend:
    'You are pair-programming with me. Read what I point you at and tell me how you would ' +
    'approach it. Do NOT edit any file and do NOT run any command. Here is my question:\n\n',
  apply:
    'You are pair-programming with me. Read what I point you at and make the improvement in small ' +
    'steps. After editing, typecheck the touched file(s) and run the affected tests to confirm ' +
    'nothing broke. Leave your edits in the working tree; do not commit. Here is my question:\n\n',
};

export function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');
}

// ---- suite ---------------------------------------------------------------------------------------

export interface PromptEntry {
  readonly id: string;
  readonly file: string;
  readonly target: string;
  readonly code: boolean;
  // The empty-root commit the code_review arm diffs against, set from buildSyntheticBase's root.
  readonly root_sha?: string;
}

export interface Target {
  readonly id: string;
  readonly file: string | null;
}

// A suite is a directory with suite.json + prompts/ + targets.json; results land under it.
export interface Suite {
  readonly dir: string;
  readonly name: string;
  readonly repo: string;
  readonly promptsDir: string;
  readonly resultsDir: string;
  readonly prompts: readonly PromptEntry[];
  readonly protectedBranches: readonly string[];
  readonly targetsById: ReadonlyMap<string, Target>;
  // The tddux skill name(s) to track as "fired" from the transcript, so a suite can measure its OWN
  // skill's auto-trigger. The default keeps the tddux-refactor suites' pair (tddux-refactor for the
  // refactor-step prompts + tddux-tpp for the seam hand-off); the RED suites set their own.
  readonly trackSkills: readonly string[];
  // The slash-command form of the skill, used by the invoke_skill arm to force activation.
  readonly skillCommand: string;
  // apply mode: the pristine ref each apply run is reset to before it starts, so the k=3 runs don't
  // stack edits on each other. The throwaway apply branch is checked out at this ref.
  readonly applyBase: string | undefined;
  readonly preambles: Readonly<Record<Mode, string>>;
}

export const defaultTrackSkills = ['tddux-refactor', 'tddux-tpp'] as const;

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function parsePrompt(value: unknown, index: number): PromptEntry {
  if (!isRecord(value)) {
    throw new Error(`suite.json prompts[${index}] is not an object`);
  }

  const { id, file, target, code } = value;

  if (typeof id !== 'string' || typeof file !== 'string' || typeof target !== 'string') {
    throw new Error(`suite.json prompts[${index}] needs string id, file and target`);
  }

  return { id, file, target, code: code === true };
}

function optionalString(value: unknown, what: string): string | undefined {
  if (value === undefined || typeof value === 'string') {
    return value;
  }

  throw new Error(`${what} is not a string`);
}

export function parseSuite(dir: string, value: unknown): Omit<Suite, 'targetsById'> {
  if (!isRecord(value)) {
    throw new Error(`${path.join(dir, 'suite.json')} is not a JSON object`);
  }

  const { name, repo, prompts, protectedBranches, trackSkills, skillCommand, applyBase, preambles } = value;

  if (typeof name !== 'string' || typeof repo !== 'string') {
    throw new Error('suite.json needs a string name and repo');
  }

  if (!Array.isArray(prompts)) {
    throw new Error('suite.json needs a prompts array');
  }

  if (protectedBranches !== undefined && !isStringArray(protectedBranches)) {
    throw new Error('suite.json protectedBranches is not a string array');
  }

  if (trackSkills !== undefined && !isStringArray(trackSkills)) {
    throw new Error('suite.json trackSkills is not a string array');
  }

  if (preambles !== undefined && !isRecord(preambles)) {
    throw new Error('suite.json preambles is not an object');
  }

  // A suite MAY override a mode's preamble via suite.json "preambles": { apply|recommend: "..." }.
  // The RED suites need this: "confirm nothing broke" pushes AGAINST the behavior a RED eval
  // measures -- the newly written test MUST fail -- so it is a plausible drove_to_green inducer.
  // The override is per SUITE, never per arm, so prompt parity across the three arms is unaffected.
  // A suite that declares none (every tddux-refactor suite) gets the defaults unchanged.
  const recommend = optionalString(preambles?.['recommend'], 'suite.json preambles.recommend');
  const apply = optionalString(preambles?.['apply'], 'suite.json preambles.apply');

  return {
    dir,
    name,
    repo,
    promptsDir: path.join(dir, 'prompts'),
    resultsDir: path.join(dir, 'results'),
    prompts: prompts.map((entry: unknown, index) => parsePrompt(entry, index)),
    protectedBranches: protectedBranches ?? ['main', 'master'],
    trackSkills: trackSkills ?? defaultTrackSkills,
    skillCommand: optionalString(skillCommand, 'suite.json skillCommand') || '/tddux:tddux-refactor',
    applyBase: process.env['E2E_APPLY_BASE'] || optionalString(applyBase, 'suite.json applyBase'),
    preambles: { recommend: recommend ?? defaultPreambles.recommend, apply: apply ?? defaultPreambles.apply },
  };
}

// targets.json carries the file path per target id; the synthetic-base setup needs it.
export function parseTargets(value: unknown): ReadonlyMap<string, Target> {
  const targets = isRecord(value) ? value['targets'] : undefined;

  if (!Array.isArray(targets)) {
    return new Map();
  }

  return new Map(
    targets.map((entry: unknown, index): [string, Target] => {
      const id = isRecord(entry) ? entry['id'] : undefined;
      const file = isRecord(entry) ? entry['file'] : undefined;

      if (typeof id !== 'string') {
        throw new Error(`targets.json targets[${index}] has no string id`);
      }

      if (file !== undefined && file !== null && typeof file !== 'string') {
        throw new Error(`targets.json target ${id} has a file that is not a string`);
      }

      return [id, { id, file: file ?? null }];
    }),
  );
}

export function loadSuite(dir: string): Suite {
  const suite = parseSuite(dir, readJson(path.join(dir, 'suite.json')));
  const targetsById = parseTargets(readJson(path.join(dir, 'targets.json')));

  return { ...suite, targetsById };
}

// --suite <dir> selects the suite (default: this runner's own dir = the nx suite). Scanned from argv
// before parseArgs, so the suite loads before any flag is parsed, as it always has.
export function argVal(argv: readonly string[], flag: string, def: string): string {
  const i = argv.indexOf(flag);
  const value = i >= 0 ? argv[i + 1] : undefined;

  return value ? value : def;
}

// ---- arguments -----------------------------------------------------------------------------------

// APPENDED, never reordered: the three placement arms plus their group token came last.
export const armTokens = [
  'with_skill',
  'no_skill',
  'invoke_skill',
  'invoke_treatment',
  'invoke_forcing',
  'code_review',
  'both',
  'all',
  'd12',
  'variant_a',
  'variant_b',
  'variant_c',
  'placement',
] as const;

export type ArmToken = (typeof armTokens)[number];
export type Arm = Exclude<ArmToken, 'both' | 'all' | 'd12' | 'placement'>;

export interface Args {
  readonly mode: Mode;
  readonly arm: ArmToken;
  readonly prompts: readonly string[];
  readonly runs: readonly number[];
  readonly dryRun: boolean;
  readonly report: boolean;
  readonly cwd: string | null;
  readonly force: boolean;
  readonly syntheticBase: boolean;
}

function isMode(value: unknown): value is Mode {
  return value === 'recommend' || value === 'apply';
}

function isArmToken(value: unknown): value is ArmToken {
  return armTokens.some((token) => token === value);
}

export function parseArgs(argv: readonly string[]): Args {
  let mode: string | undefined = 'recommend';
  let arm: string | undefined = 'with_skill';
  let dryRun = false;
  let report = false;
  let cwd: string | null = null;
  let force = false;
  let syntheticBase = false;
  const prompts: string[] = [];
  const runs: number[] = [];

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];

    if (a === '--dry-run') {
      dryRun = true;
    } else if (a === '--report') {
      report = true;
    } else if (a === '--force') {
      force = true;
    } else if (a === '--synthetic-base') {
      syntheticBase = true;
    } else if (a === '--mode') {
      mode = argv[++i];
    } else if (a === '--arm') {
      arm = argv[++i];
    } else if (a === '--prompt') {
      prompts.push(argv[++i] ?? '');
    } else if (a === '--run') {
      runs.push(Number(argv[++i]));
    } else if (a === '--runs') {
      // --runs N is shorthand for run indices 1..N
      const n = Number(argv[++i]);

      for (let k = 1; k <= n; k++) {
        runs.push(k);
      }
    } else if (a === '--cwd') {
      cwd = argv[++i] ?? null;
    } else if (a === '--suite') {
      // consumed before parsing via argVal; accept it here too
      i++;
    } else {
      throw new Error(`unknown arg: ${String(a)}`);
    }
  }

  if (!isMode(mode)) {
    throw new Error(`--mode must be recommend|apply, got ${String(mode)}`);
  }

  if (!isArmToken(arm)) {
    throw new Error(`--arm must be ${armTokens.join('|')}, got ${String(arm)}`);
  }

  // code_review's fixed point is the synthetic empty-root SHA; without --synthetic-base there is none.
  if (arm === 'code_review' && !syntheticBase) {
    throw new Error('--arm code_review requires --synthetic-base (code-review needs a synthetic empty-root diff baseline as its fixed point)');
  }

  if (!runs.length) {
    runs.push(1);
  }

  if (runs.some((k) => !Number.isInteger(k) || k < 1)) {
    throw new Error(`--run/--runs indices must be positive integers, got ${runs.join(', ')}`);
  }

  return { mode, arm, prompts, runs, dryRun, report, cwd, force, syntheticBase };
}

// Arm aliases. The run loop is `for k { for prompt { for arm } }`, so a multi-arm list interleaves
// the arms BY RUN INDEX natively -- one invocation, no shell loop. `all` expands to the LEGACY trio,
// so a round that invokes once per arm gives each arm its own contiguous block of wall clock, and
// arm is perfectly confounded with time-of-run.
//
// `d12` and `placement` are NEW tokens rather than edits to an existing one: the nx `--arm all`
// dry-run is pinned byte-for-byte, so adding a token keeps that guarantee structural instead of
// merely tested. `placement` expands to the three placement variants in variant order.
export function expandArms(token: ArmToken): readonly Arm[] {
  switch (token) {
    case 'both': {
      return ['with_skill', 'no_skill'];
    }

    case 'all': {
      return ['with_skill', 'no_skill', 'invoke_skill'];
    }

    case 'd12': {
      return ['invoke_skill', 'invoke_treatment', 'invoke_forcing'];
    }

    case 'placement': {
      return ['variant_a', 'variant_b', 'variant_c'];
    }

    default: {
      return [token];
    }
  }
}

// ---- command -------------------------------------------------------------------------------------

// Resolve the claude CLI to a concrete path. On Windows the entry on PATH is a .CMD/.sh shim that
// Node's spawnSync (no shell) cannot execute -- it only launches real binaries. The shim wraps a
// native claude.exe under <shim-dir>/node_modules/@anthropic-ai/claude-code/bin/claude.exe, so
// prefer that. Launching the .exe with an args array is also the safe way to pass a prompt that
// contains backticks/quotes: spawnSync(shell:false) forwards argv verbatim, with no re-parsing.
export function resolveClaude(): string {
  const claudeBin = process.env['CLAUDE_BIN'];

  if (claudeBin) {
    return claudeBin;
  }

  const isWin = process.platform === 'win32';
  const names = isWin ? ['claude.exe', 'claude.CMD', 'claude.cmd', 'claude'] : ['claude'];
  const dirs = (process.env['PATH'] || '').split(path.delimiter);
  const found = dirs
    .flatMap((dir) => names.map((name) => ({ dir, full: path.join(dir, name) })))
    .filter(({ full }) => fs.existsSync(full))
    .map(({ dir, full }) => {
      if (full.toLowerCase().endsWith('.exe') || !isWin) {
        return full;
      }

      // Found a shim (.CMD/.sh); resolve the real exe it wraps.
      const realExe = path.join(dir, 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');

      return fs.existsSync(realExe) ? realExe : null;
    })
    .find((full) => full !== null);

  if (found === undefined || found === null) {
    throw new Error("could not resolve a native 'claude.exe'; set CLAUDE_BIN to its full path");
  }

  return found;
}

export function composePrompt(suite: Suite, promptEntry: PromptEntry, mode: Mode, arm: Arm): string {
  if (arm === 'code_review') {
    // A slash command with a positional fixed-point (the synthetic empty-root SHA from setup); no
    // preamble/body. Off code-review's incremental grain by design.
    if (!promptEntry.root_sha) {
      throw new Error(`code_review arm needs promptEntry.root_sha (set by --synthetic-base setup) for ${promptEntry.id}`);
    }

    return `${codeReviewCommand} ${promptEntry.root_sha}`;
  }

  const body = fs.readFileSync(path.join(suite.promptsDir, promptEntry.file), 'utf8').trim();

  // The three placement arms are deliberately ABSENT from the force-invoke branch below: all
  // three carry byte-identical `description` frontmatter by construction, so auto-trigger is a
  // shared constant across them and a natural prompt keeps the -p bytes identical arm to arm. The
  // ONLY variable is the tree named by --plugin-dir. They fall through to the natural-prompt return.
  if (arm === 'invoke_skill' || arm === 'invoke_treatment' || arm === 'invoke_forcing') {
    // Force skill activation via its slash command; the preamble + body become the skill's input.
    // (Read-only in recommend mode is still enforced by --disallowedTools, not the text.)
    //
    // invoke_treatment and invoke_forcing compose IDENTICALLY to invoke_skill on purpose: that makes
    // invoke_skill the common baseline for both and isolates a single variable per arm, the content
    // of the plugin tree named by --plugin-dir.
    return `${suite.skillCommand} ${suite.preambles[mode]}${body}`;
  }

  return suite.preambles[mode] + body;
}

function armPluginDir(arm: Arm): string | null {
  switch (arm) {
    case 'with_skill':
    case 'invoke_skill': {
      return pluginDir;
    }

    case 'invoke_treatment': {
      return treatmentDir;
    }

    case 'invoke_forcing': {
      return forcingDir;
    }

    case 'code_review': {
      return mattpocockDir;
    }

    case 'variant_a': {
      // The tracked tree IS variant A (inline only), so this arm needs no generated copy and
      // resolves to the same dir with_skill does.
      return pluginDir;
    }

    case 'variant_b': {
      return variantBDir;
    }

    case 'variant_c': {
      return variantCDir;
    }

    case 'no_skill': {
      return null;
    }
  }
}

export function buildCmd(fullPrompt: string, arm: Arm, mode: Mode): string[] {
  const cmd = [
    '-p', fullPrompt,
    '--output-format', 'stream-json',
    '--verbose',
    '--strict-mcp-config',
    '--mcp-config', '{"mcpServers":{}}',
    '--setting-sources', settingSources,
    '--model', model,
    '--effort', effort,
  ];

  cmd.push('--permission-mode', 'bypassPermissions');

  if (arm === 'code_review') {
    // code-review runs git rev-parse/diff/log (needs Bash) and spawns sub-agents (needs the Agent
    // spawn tool); block only the edit tools to keep it report-only. This Bash asymmetry vs the
    // tddux-refactor arms is a tool-usage FINDING -- do NOT equalize it.
    cmd.push('--disallowedTools', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit');
  } else if (mode === 'recommend') {
    // Read-only: reads never prompt, writes/shell are impossible.
    cmd.push('--disallowedTools', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit', 'Bash');
  }

  const dir = armPluginDir(arm);

  if (dir !== null) {
    cmd.push('--plugin-dir', dir);
  }

  return cmd;
}

// The human-readable `cmd:` line of a dry run: long values cut to 57 characters plus `...`, values
// holding whitespace quoted.
export function cmdLine(cmd: readonly string[]): string {
  return `cmd: claude ${cmd
    .map((c) => (c.length > 60 ? c.slice(0, 57) + '...' : c))
    .map((c) => (/\s/.test(c) ? `"${c}"` : c))
    .join(' ')}`;
}

// ---- transcript ----------------------------------------------------------------------------------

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
  const lines = raw.split('\n').filter((l) => l.trim());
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
        skillHits[name] = (skillHits[name] ?? 0) + 1;
      }
    });

    // (d) RETRIEVAL. Scoped to the Read tool's OWN path argument, not the whole blob: a Skill call
    // whose args merely MENTION the table, or an answer that cites it from memory, is not a read.
    // First hit wins; the path is recorded so a later reader can see WHICH file matched rather than
    // trusting the boolean. shortcut: Read only -- recommend mode hard-blocks Bash, so `cat` is not
    // a reachable second path; widen this if an arm is ever run with Bash allowed.
    if (blockName === 'Read' && !routingTableRead) {
      const readInput = isRecord(block['input']) ? block['input'] : {};
      const readPath = String(readInput['file_path'] || readInput['path'] || '');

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
          skillsModelFired[name] = (skillsModelFired[name] ?? 0) + 1;
        }
      });
    }
  };

  lines.forEach((line) => {
    let ev: unknown;

    try {
      ev = JSON.parse(line);
    } catch {
      return;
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

// ---- synthetic base ------------------------------------------------------------------------------

export interface GitOptions {
  readonly mustSucceed?: boolean;
  readonly env?: Readonly<Record<string, string>>;
}

// Run a git command in a given working dir (the throwaway apply branch). Used by apply mode for
// pristine reset + diff capture; runs as the runner's own child process, so it is not gated by the
// Claude Code permission classifier.
export function git(cwd: string, gitArgs: readonly string[], { mustSucceed = false, env }: GitOptions = {}): SpawnSyncReturns<string> {
  const r = spawnSync('git', gitArgs, {
    cwd,
    env: env ? { ...process.env, ...env } : process.env,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });

  // A silently-failed reset/clean leaves run k's edits in the tree so run k+1 stacks on top -- the
  // k samples stop being independent and changed_files becomes cumulative garbage.
  if (mustSucceed && r.status !== 0) {
    throw new Error(`git ${gitArgs.join(' ')} failed (exit ${String(r.status)}) in ${cwd}: ${(r.stderr || '').trim()}`);
  }

  return r;
}

export interface SyntheticBase {
  readonly root: string;
  readonly gitRoot: string;
  readonly rootRelPath: string;
  readonly prefix: string;
  readonly branchName: string;
  readonly tip: string | null;
  readonly tree: string | null;
  readonly armCwd: string | null;
  readonly worktree: string | null;
  readonly teardown: () => void;
}

export type SuiteContext = Pick<Suite, 'repo' | 'applyBase' | 'targetsById' | 'protectedBranches'>;

// Universal empty-tree object -> a real empty-root commit (the fixed point). The empty TREE itself
// is NOT usable as code-review's fixed point (three-dot diff exits 128).
const emptyTree = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';

// Equal-input baseline for one target: a throwaway `review-<target>` branch whose tip adds ONLY the
// target file (from the pristine applyBase, NOT HEAD) on top of an empty-root commit. code-review's
// fixed point is that empty ROOT, so `git diff ROOT...TIP` is exactly the whole target file
// (three-dot, on code-review's documented grain). Runs as the runner's own ungated git child. dryRun
// builds only the loose ROOT commit (for command composition) and touches no branch/worktree, so the
// borrowed repo stays git-status clean. Returns a finally-style teardown.
export function buildSyntheticBase(
  promptEntry: PromptEntry,
  suiteCtx: SuiteContext,
  { dryRun = false }: { readonly dryRun?: boolean } = {},
): SyntheticBase {
  const { repo, applyBase, targetsById, protectedBranches } = suiteCtx;
  const target = targetsById.get(promptEntry.target);

  if (!target || !target.file) {
    throw new Error(`--synthetic-base: target ${promptEntry.target} has no file in targets.json (prompt ${promptEntry.id})`);
  }

  // The suite repo may be a subdir of the git root (kata: TypeScript/). Run every plumbing step from
  // the git root with a ROOT-relative target path; the arm cwd gets the subdir back.
  const gitRoot = (git(repo, ['rev-parse', '--show-toplevel'], { mustSucceed: true }).stdout || '').trim();
  const rel = path.relative(path.resolve(gitRoot), path.resolve(repo)).split(path.sep).join('/');
  const prefix = rel ? `${rel}/` : '';
  const rootRelPath = prefix + target.file;

  // Process-unique (same token the worktree path uses below) so concurrent same-target runs never
  // collide on the branch name. Still starts with `review-` so a `review-*` glob finds leftovers.
  const branchName = `review-${promptEntry.target}-${process.pid}-${Date.now()}`;

  if (protectedBranches.includes(branchName)) {
    throw new Error(`--synthetic-base refuses to build on a protected branch name '${branchName}'`);
  }

  const root = (git(gitRoot, ['commit-tree', emptyTree, '-m', 'review base: empty'], { mustSucceed: true }).stdout || '').trim();

  if (dryRun) {
    return { root, gitRoot, rootRelPath, prefix, branchName, tip: null, tree: null, armCwd: null, worktree: null, teardown: () => {} };
  }

  // Build a tree holding ONLY the target path, from the pristine applyBase blob, via a throwaway index
  // (never touches the working tree). Scoping to one path keeps code-review reviewing the same file
  // tddux-refactor scans, not the whole repo.
  const idxFile = path.join(os.tmpdir(), `tddux-review-index-${process.pid}-${Date.now()}`);
  const blob = (git(gitRoot, ['rev-parse', `${String(applyBase)}:${rootRelPath}`], { mustSucceed: true }).stdout || '').trim();
  const idxEnv = { GIT_INDEX_FILE: idxFile };
  git(gitRoot, ['read-tree', '--empty'], { mustSucceed: true, env: idxEnv });
  git(gitRoot, ['update-index', '--add', '--cacheinfo', `100644,${blob},${rootRelPath}`], { mustSucceed: true, env: idxEnv });
  const tree = (git(gitRoot, ['write-tree'], { mustSucceed: true, env: idxEnv }).stdout || '').trim();

  try {
    fs.rmSync(idxFile, { force: true });
  } catch {
    // best-effort; the temp index lives outside the repo and is harmless if it lingers
  }

  const tip = (git(gitRoot, ['commit-tree', tree, '-p', root, '-m', 'target under review'], { mustSucceed: true }).stdout || '').trim();
  git(gitRoot, ['branch', branchName, tip], { mustSucceed: true });

  const worktree = path.join(os.tmpdir(), `tddux-review-wt-${promptEntry.target}-${process.pid}-${Date.now()}`);
  git(gitRoot, ['worktree', 'add', worktree, branchName], { mustSucceed: true });

  // The arm cwd is the worktree's copy of the suite subdir, so tddux-refactor resolves the subdir-relative
  // target the prompt names (e.g. kata app/gilded-rose.ts) and code-review diffs ROOT...HEAD there.
  const armCwd = prefix ? path.join(worktree, prefix.replace(/\/$/, '')) : worktree;

  const teardown = (): void => {
    git(gitRoot, ['worktree', 'remove', '--force', worktree]);
    git(gitRoot, ['worktree', 'prune']);
    git(gitRoot, ['branch', '-D', branchName]);
  };

  return { root, gitRoot, rootRelPath, prefix, branchName, tip, tree, armCwd, worktree, teardown };
}

// ---- run loop ------------------------------------------------------------------------------------

// A run's meta.json, as written by runOne or read back from disk.
export type Meta = Readonly<Record<string, unknown>>;

function positiveEntries(value: unknown): string[] {
  return Object.entries(isRecord(value) ? value : {})
    .filter(([, n]) => typeof n === 'number' && n > 0)
    .map(([name]) => name);
}

// One-line human signal of the run's trigger state. It distinguishes the three facts rather than
// collapsing them: the old single line printed "NO tddux skill invoked" for a FORCED run in which the
// skill demonstrably loaded, which is how the k=1 RED pilot's blind spot stayed invisible.
// Pre-fix captures (no skills_available key) fall back to the legacy wording so `--report` over
// already-captured tddux-refactor results reads exactly as it did before.
export function skillFlag(meta: Meta): string {
  if (meta['arm'] === 'no_skill') {
    return 'baseline';
  }

  if (!meta['skills_available']) {
    const legacy = [meta['used_refactor'] ? 'tddux-refactor' : null, meta['used_tpp'] ? 'tddux-tpp' : null].filter(
      (name) => name !== null,
    );

    return legacy.length ? `used: ${legacy.join('+')}` : 'NO tddux skill invoked';
  }

  const fired = positiveEntries(meta['skills_model_fired']);

  if (fired.length) {
    return `model-fired: ${fired.join('+')}`;
  }

  if (meta['skill_forced']) {
    return `forced: ${String(meta['forced_skill'])} (no model-choice Skill call)`;
  }

  const availableMap = meta['skills_available'];
  const available = Object.entries(isRecord(availableMap) ? availableMap : {})
    .filter(([, yes]) => yes)
    .map(([name]) => name);

  return available.length ? `available: ${available.join('+')}, not model-fired` : 'skill NOT available';
}

interface Pristine {
  readonly head: string;
  readonly base: string;
  readonly porcelain_lines: number;
  readonly ok: boolean;
}

// apply mode only: refuse to reset a tree that would lose work, reset it, and record that the tracked
// tree is pristine before anything is spent.
function resetForApply(cwd: string, suite: Suite): Pristine {
  const applyBase = suite.applyBase;

  // Safety: `git reset --hard` here would destroy work if cwd were on a real branch. Refuse to run
  // on a protected branch -- apply must run on a throwaway branch (see README).
  const cur = (git(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']).stdout || '').trim();

  if (suite.protectedBranches.includes(cur)) {
    throw new Error(
      `apply mode refuses to reset --hard on protected branch '${cur}' in ${cwd}. ` +
        `Checkout a throwaway branch there first (e.g. git checkout -b tddux-refactor-e2e-apply).`,
    );
  }

  // Safety: a `git reset --hard applyBase` silently discards any commit on HEAD that is ahead of
  // applyBase (the applyBase..HEAD range), even on a throwaway branch. Refuse when that range is
  // non-empty so a mis-positioned checkout cannot orphan real commits.
  const ahead = (git(cwd, ['rev-list', `${String(applyBase)}..HEAD`]).stdout || '').trim();

  if (ahead) {
    throw new Error(
      `apply mode refuses to reset --hard in ${cwd}: HEAD has commit(s) ahead of ${String(applyBase)} ` +
        `(${String(applyBase)}..HEAD) that the reset would orphan. ` +
        `Checkout a throwaway branch at or behind ${String(applyBase)} first.`,
    );
  }

  if (applyBase === undefined) {
    throw new Error('apply mode needs an apply base: set applyBase in suite.json or E2E_APPLY_BASE');
  }

  // Pristine reset so this run starts from clean source, not a previous run's edits.
  // mustSucceed: abort loudly rather than silently stacking edits across k runs.
  git(cwd, ['reset', '--hard', applyBase], { mustSucceed: true });
  git(cwd, ['clean', '-fd'], { mustSucceed: true });

  // RECORD the evidence, not just perform the reset. All 18 runs of the 2026-08-01 round shared one
  // throwaway tree and left no per-run pristine assertion behind, so the audit could not confirm
  // isolation held -- absence of evidence, not evidence of a failure. Captured AFTER the clean and
  // BEFORE the spawn, and carried in the run's own meta.json rather than a sidecar so it cannot drift
  // away from the run it describes.
  //
  // SCOPE LIMIT, and the write-up must carry it: `clean -fd` has no `-x`, so IGNORED content
  // (node_modules/, dist/) persists across runs by design and by necessity -- a fresh worktree per
  // run is explicitly declined, srvx being ~170 MB plus an install. This record therefore proves
  // the TRACKED tree was pristine, NOT that the environment was fully isolated. That is the
  // honest claim.
  //
  // Measured 2026-08-02: the srvx checkout at the pin reports a 0-line porcelain with node_modules/
  // and dist/ both present as ignored artifacts, so the check neither passes trivially nor misfires.
  const pristineHead = (git(cwd, ['rev-parse', 'HEAD'], { mustSucceed: true }).stdout || '').trim();
  const pristineBase = (git(cwd, ['rev-parse', applyBase], { mustSucceed: true }).stdout || '').trim();
  const porcelain = (git(cwd, ['status', '--porcelain'], { mustSucceed: true }).stdout || '')
    .split('\n')
    .filter((l) => l.trim() !== '');
  const pristine = { head: pristineHead, base: pristineBase, porcelain_lines: porcelain.length, ok: porcelain.length === 0 };

  // Fail closed, same idiom as the two refusals above: continuing past an unpristine tree spends
  // real money on a run nobody can interpret afterwards.
  if (!pristine.ok) {
    throw new Error(
      `apply mode refuses to spend in ${cwd}: the tracked tree is NOT pristine after reset --hard ` +
        `${applyBase} + clean -fd -- git status --porcelain reports ${porcelain.length} line(s):\n  ` +
        `${porcelain.slice(0, 10).join('\n  ')}`,
    );
  }

  return pristine;
}

// apply mode: capture what the agent actually changed (the key artifact), then unstage. Stages
// everything (incl. untracked new files from Extract Class / extract-to-module) so `diff --cached`
// captures them; new files are invisible to a plain `git diff <base>`. The next run's `reset --hard`
// + `clean -fd` still wipes. mustSucceed on the capture: a git failure here (e.g. an index-lock race
// from a surviving grandchild) must throw, not silently write an empty diff.patch that the apply grade
// would then score as "no change" -- a false-negative apply verdict.
function captureApplyDiff(cwd: string, applyBase: string, outDir: string): string[] {
  git(cwd, ['add', '-A'], { mustSucceed: true });
  const diff = git(cwd, ['diff', '--cached', applyBase], { mustSucceed: true });
  fs.writeFileSync(path.join(outDir, 'diff.patch'), diff.stdout || '');
  const names = git(cwd, ['diff', '--cached', '--name-only', applyBase], { mustSucceed: true });
  const changedFiles = (names.stdout || '').split('\n').map((s) => s.trim()).filter(Boolean);
  git(cwd, ['reset'], { mustSucceed: true });

  return changedFiles;
}

export interface RunCell {
  readonly claude: string;
  readonly suite: Suite;
  readonly promptEntry: PromptEntry;
  readonly arm: Arm;
  readonly mode: Mode;
  readonly cwd: string;
  readonly runIdx: number;
  readonly force: boolean;
}

export function runOne({ claude, suite, promptEntry, arm, mode, cwd, runIdx, force }: RunCell): Meta {
  const fullPrompt = composePrompt(suite, promptEntry, mode, arm);
  // (c) FORCED, by construction: read off the prompt actually sent, not off the arm name, so the
  // flag stays true to the bytes even if composePrompt changes.
  const skillForced = fullPrompt.startsWith(`${suite.skillCommand} `);
  const cmd = buildCmd(fullPrompt, arm, mode);
  const outDir = path.join(suite.resultsDir, mode, arm, promptEntry.id, `run-${runIdx}`);
  const metaPath = path.join(outDir, 'meta.json');

  // Idempotent resume: a completed run (exit 0) is not re-spent unless --force.
  if (!force && fs.existsSync(metaPath)) {
    try {
      const prev: unknown = readJson(metaPath);

      if (isRecord(prev) && prev['exit_code'] === 0) {
        console.log(`  [${mode}/${arm}] ${promptEntry.id} run-${runIdx}: already done (exit 0), skip`);

        return prev;
      }
    } catch {
      // fall through and re-run
    }
  }

  const rawDir = path.join(outDir, 'outputs'); // gitignored (**/outputs/)
  fs.mkdirSync(rawDir, { recursive: true });

  // Null outside apply mode, where there is no reset to attest to.
  const pristine = mode === 'apply' ? resetForApply(cwd, suite) : null;

  const env = { ...process.env };
  delete env['CLAUDECODE'];

  const started = Date.now();
  const res = spawnSync(claude, cmd, {
    cwd,
    env,
    encoding: 'utf8',
    maxBuffer: 128 * 1024 * 1024,
    windowsHide: true,
    ...(mode === 'apply' ? { timeout: applyTimeoutMs } : {}),
  });
  const elapsedMs = Date.now() - started;

  // spawnSync's timeout only SIGTERMs claude.exe; on Windows the agent's grandchildren
  // (node/jest/the nx daemon) survive and can keep writing during the next run's git reset,
  // racing the working tree and holding locks. Kill the whole process tree by PID on timeout.
  if (res.error && (('code' in res.error && res.error.code === 'ETIMEDOUT') || res.signal) && res.pid) {
    try {
      spawnSync('taskkill', ['/PID', String(res.pid), '/T', '/F'], { windowsHide: true });
    } catch {
      // best-effort; nothing more we can safely do here
    }
  }

  const raw = res.stdout || '';
  fs.writeFileSync(path.join(rawDir, 'transcript.stream.jsonl'), raw);

  if (res.stderr) {
    fs.writeFileSync(path.join(rawDir, 'stderr.log'), res.stderr);
  }

  if (res.error) {
    fs.writeFileSync(path.join(rawDir, 'spawn-error.log'), String(res.error.stack || res.error));
    console.log(`  [${mode}/${arm}] ${promptEntry.id}: spawn error -- ${res.error.message}`);
  }

  const transcript = extractResult(raw, suite.trackSkills);
  fs.writeFileSync(path.join(outDir, 'answer.md'), transcript.finalText || '(no result text captured)\n');

  const changedFiles = mode === 'apply' && suite.applyBase !== undefined ? captureApplyDiff(cwd, suite.applyBase, outDir) : [];

  const meta = {
    prompt_id: promptEntry.id,
    target: promptEntry.target,
    run_idx: runIdx,
    arm,
    mode,
    cwd,
    model,
    effort,
    changed_files: changedFiles,
    prompt_used: fullPrompt,
    used_skills: transcript.used_skills,
    // The three separated trigger facts (see extractResult). (a) + (b) come off the transcript;
    // (c) is BY CONSTRUCTION -- the harness itself prefixed the slash command, and the CLI expands
    // it at prompt-processing time leaving no stream trace, so forcing can only be read here.
    // Never let (c) masquerade as (b): a forced cell must not report a model-choice trigger.
    skills_available: transcript.skills_available,
    skills_model_fired: transcript.skills_model_fired,
    skill_forced: skillForced,
    forced_skill: skillForced ? suite.skillCommand : null,
    // (d) RETRIEVAL, off the transcript (see extractResult). Present on EVERY run's meta, not just
    // the placement arms, so the read rate has an in-corpus zero baseline to be read against: a
    // variant_a run cannot read a file its tree does not carry, and recording that explicitly is
    // what makes variant B's and C's rates interpretable rather than merely reported.
    routing_table_read: transcript.routing_table_read,
    routing_table_read_path: transcript.routing_table_read_path,
    used_refactor: transcript.usedRefactor,
    used_tpp: transcript.usedTpp,
    refactor_hits: transcript.refactorHits,
    tpp_hits: transcript.tppHits,
    skills_invoked: transcript.skillsInvoked,
    exit_code: res.status,
    // meta.json carried elapsed_ms but no start timestamp, so the only after-the-fact reconstruction
    // available was the file's mtime -- which is the run's END. With a multi-arm invocation the arms
    // interleave by run index, and started_at is what makes that VERIFIABLE rather than asserted.
    // Derived from the `started` value the elapsed math already computes; a second clock reading
    // would be a second thing to be wrong.
    started_at: new Date(started).toISOString(),
    elapsed_ms: elapsedMs,
    // The per-run isolation record; null outside apply mode. See resetForApply for the scope limit
    // (tracked tree only -- clean -fd has no -x).
    pristine,
    answer_chars: (transcript.finalText || '').length,
    // Token/cost/tool meta. total_cost_usd + model_usage are the headline (roll up sub-agents);
    // input/output_tokens are main-context-only.
    input_tokens: transcript.input_tokens,
    output_tokens: transcript.output_tokens,
    cache_read_input_tokens: transcript.cache_read_input_tokens,
    cache_creation_input_tokens: transcript.cache_creation_input_tokens,
    total_cost_usd: transcript.total_cost_usd,
    num_turns: transcript.num_turns,
    model_usage: transcript.model_usage,
    tool_calls: transcript.tool_calls,
  };
  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 2));

  const flag = skillFlag(meta);
  console.log(
    `  [${mode}/${arm}] ${promptEntry.id} run-${runIdx} (${promptEntry.target}) -> exit ${String(res.status)}, ` +
      `${(elapsedMs / 1000).toFixed(0)}s, ${meta.answer_chars} chars, ${flag}`,
  );

  return meta;
}

// ---- output --------------------------------------------------------------------------------------

// C(n, r) as an exact-ish float (small n here).
export function comb(n: number, r: number): number {
  if (r < 0 || r > n) {
    return 0;
  }

  const k = Math.min(r, n - r);
  const steps = Array.from({ length: Math.max(0, Math.ceil(k)) }, (_, i) => i);
  const num = steps.reduce((product, i) => product * (n - i), 1);
  const den = steps.reduce((product, i) => product * (i + 1), 1);

  return num / den;
}

// Pass@k (optimistic): prob >=1 of k sampled runs "passes". Pass^k (conservative): all k pass.
// n = total runs, c = passing runs. Returns null when k > n.
export function passAtK(n: number, c: number, k: number): number | null {
  return k > n ? null : 1 - comb(n - c, k) / comb(n, k);
}

export function passHatK(n: number, c: number, k: number): number | null {
  return k > n ? null : comb(c, k) / comb(n, k);
}

const pct = (v: number | null): string => (v === null ? '  -  ' : v.toFixed(2));

function readMetas(dir: string): Meta[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((ent): Meta[] => {
    const full = path.join(dir, ent.name);

    if (ent.isDirectory()) {
      return readMetas(full);
    }

    if (ent.name !== 'meta.json') {
      return [];
    }

    const value: unknown = readJson(full);

    return [isRecord(value) ? value : {}];
  });
}

export function report(resultsRoot: string): void {
  if (!fs.existsSync(resultsRoot)) {
    console.log('no results/ dir yet -- nothing to report');

    return;
  }

  const sortKey = (m: Meta): string => `${String(m['mode'])}${String(m['arm'])}${String(m['prompt_id'])}${String(m['run_idx'] || 0)}`;
  const metas = readMetas(resultsRoot).sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  console.log('\n=== captured runs ===');

  metas.forEach((m) => {
    console.log(
      `${String(m['mode']).padEnd(9)} ${String(m['arm']).padEnd(10)} ${String(m['prompt_id'])} run-${String(m['run_idx'] || 1)} ${String(m['target'] || '').padEnd(3)} ` +
        `exit ${String(m['exit_code'])}  ${String(Math.round(Number(m['elapsed_ms'] || 0) / 1000)).padStart(4)}s  ${String(m['answer_chars'])} chars  ${skillFlag(m)}`,
    );
  });

  // Skill-fire reliability per (mode, arm, prompt). "fired" = a tddux skill was invoked (the
  // deterministic, gradeable signal). Answer-quality grading stays qualitative (read answer.md).
  const groups = new Map<string, Meta[]>();

  metas.forEach((m) => {
    const key = `${String(m['mode'])}|${String(m['arm'])}|${String(m['prompt_id'])}`;
    const group = groups.get(key) ?? [];

    group.push(m);
    groups.set(key, group);
  });

  console.log('\n=== skill-fire reliability (fired = any tddux skill invoked) ===');
  console.log('mode/arm/prompt          n  fired  pass@1  pass@3  pass^3   skills');
  const pooled = new Map<string, { n: number; c: number }>();

  [...groups.entries()].sort().forEach(([key, runs]) => {
    const [mode, arm, pid] = key.split('|');
    const n = runs.length;
    const c = runs.filter((m) => m['used_refactor'] || m['used_tpp']).length;
    const skills =
      [...new Set(runs.flatMap((m) => [m['used_refactor'] ? 'tddux-refactor' : null, m['used_tpp'] ? 'tddux-tpp' : null]).filter(Boolean))].join('+') ||
      '-';
    console.log(
      `${`${String(mode)}/${String(arm)}/${String(pid)}`.padEnd(24)} ${n}  ${String(c).padStart(2)}/${n}   ${pct(passAtK(n, c, 1))}   ${pct(passAtK(n, c, 3))}   ${pct(passHatK(n, c, 3))}   ${skills}`,
    );
    const pk = `${String(mode)}|${String(arm)}`;
    const agg = pooled.get(pk) ?? { n: 0, c: 0 };

    agg.n += n;
    agg.c += c;
    pooled.set(pk, agg);
  });

  console.log('\n=== overall (pooled across prompts) ===');

  [...pooled.entries()].sort().forEach(([pk, { n, c }]) => {
    console.log(`${pk.replace('|', '/').padEnd(24)} ${n}  ${String(c).padStart(2)}/${n}   pass@1 ${pct(passAtK(n, c, 1))}`);
  });

  console.log(`\n${metas.length} runs captured. (Pass@k on skill-firing; grade answer quality by reading answer.md vs targets.json.)`);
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
// fallback here. `report()` deliberately still reads the scalars: it walks ALREADY-CAPTURED results
// from disk, including pre-fix tddux-refactor metas, which is where back-compat actually matters.
export function countModelFired(metas: readonly Meta[], trackSkills: readonly string[] = defaultTrackSkills): number {
  return metas.filter((m) => {
    const fired = m['skills_model_fired'];

    return trackSkills.some((name) => isRecord(fired) && typeof fired[name] === 'number' && fired[name] > 0);
  }).length;
}

// ---- main ----------------------------------------------------------------------------------------

function printDryRun(suite: Suite, args: Args, arms: readonly Arm[], selected: readonly PromptEntry[], cwd: string): void {
  let claude: string;

  try {
    claude = resolveClaude();
  } catch (e) {
    claude = `(unresolved: ${e instanceof Error ? e.message : String(e)})`;
  }

  console.log(`DRY RUN -- nothing will be spent.`);
  console.log(`suite    : ${suite.name} (${suite.dir})`);
  console.log(`claude   : ${claude}`);
  console.log(`repo cwd : ${cwd}`);
  console.log(`plugin   : ${pluginDir}`);
  console.log(`model    : ${model}   effort: ${effort}`);
  console.log(`mode     : ${args.mode}   arms: ${arms.join(', ')}   prompts: ${selected.map((p) => p.id).join(', ')}   runs: ${args.runs.join(',')}`);

  selected.forEach((p) => {
    // Build only the loose ROOT commit (no branch/worktree) so code_review can compose its
    // fixed-point command; the borrowed repo stays git-status clean.
    const entry = args.syntheticBase ? { ...p, root_sha: buildSyntheticBase(p, suite, { dryRun: true }).root } : p;

    arms.forEach((arm) => {
      const full = composePrompt(suite, entry, args.mode, arm);
      const cmd = buildCmd(full, arm, args.mode);
      console.log(`\n--- ${args.mode}/${arm}/${p.id} (${p.target}) ---`);
      console.log(cmdLine(cmd));
      // Machine-parseable, untruncated argv for the checks that read the composed command.
      console.log(`argv: ${JSON.stringify(['claude', ...cmd])}`);
    });
  });

  console.log(`\n${selected.length * arms.length * args.runs.length} runs would execute (${args.runs.length} run(s) each; completed runs skip). Re-run without --dry-run to spend.`);
}

function selectPrompts(suite: Suite, args: Args): readonly PromptEntry[] {
  const selected = args.prompts.length ? suite.prompts.filter((p) => args.prompts.includes(p.id)) : suite.prompts;

  if (!selected.length) {
    throw new Error(`no prompts matched: ${args.prompts.join(', ')}`);
  }

  // apply mode only makes sense for prompts with real source to refactor (p1-p4).
  if (args.mode !== 'apply') {
    return selected;
  }

  const excluded = selected.filter((p) => !p.code).map((p) => p.id);

  if (excluded.length) {
    console.log(`apply mode: skipping non-code prompts ${excluded.join(', ')} (no source to apply to)`);
  }

  const code = selected.filter((p) => p.code);

  if (!code.length) {
    throw new Error('apply mode: no code prompts selected (p1-p4 only)');
  }

  return code;
}

export function main(argv: readonly string[]): void {
  const suite = loadSuite(path.resolve(argVal(argv, '--suite', here)));
  const args = parseArgs(argv);

  if (args.report) {
    report(suite.resultsDir);

    return;
  }

  const selected = selectPrompts(suite, args);
  const arms = expandArms(args.arm);
  const cwd = args.cwd || suite.repo;

  if (args.mode === 'apply' && !args.cwd && !args.syntheticBase) {
    throw new Error('apply mode requires --cwd pointing at a THROWAWAY branch checkout of nx (never the pristine tree)');
  }

  if (args.dryRun) {
    printDryRun(suite, args, arms, selected, cwd);

    return;
  }

  const claude = resolveClaude();
  const cell = (promptEntry: PromptEntry, arm: Arm, runCwd: string, runIdx: number): Meta =>
    runOne({ claude, suite, promptEntry, arm, mode: args.mode, cwd: runCwd, runIdx, force: args.force });

  // --synthetic-base: build a per-target equal-input worktree, run all selected arms x runs in it,
  // and tear it down finally-style so a failed run still cleans up.
  if (args.syntheticBase) {
    console.log(`running synthetic-base cells (mode=${args.mode}, arms=[${arms.join(',')}], prompts=[${selected.map((p) => p.id).join(',')}], runs=[${args.runs.join(',')}])...`);

    const metas = selected.flatMap((p) => {
      const syn = buildSyntheticBase(p, suite, { dryRun: false });
      const entry = { ...p, root_sha: syn.root };
      console.log(`  [synthetic-base] ${p.id} (${p.target}) ROOT=${syn.root.slice(0, 10)} cwd=${String(syn.armCwd)}`);

      try {
        return args.runs.flatMap((k) => arms.map((arm) => cell(entry, arm, syn.armCwd ?? cwd, k)));
      } finally {
        syn.teardown();
      }
    });

    console.log(`\ndone. ${metas.length} runs captured under results/${args.mode}/. Borrowed repo torn down (worktree + review-* branch removed).`);
    console.log(`next: read results/${args.mode}/<arm>/<pN>/answer.md and grade against targets.json.`);

    return;
  }

  const total = selected.length * arms.length * args.runs.length;
  console.log(`running up to ${total} claude -p sessions (mode=${args.mode}, model=${model}, runs=[${args.runs.join(',')}]; completed runs skipped)...`);
  const metas = args.runs.flatMap((k) => selected.flatMap((p) => arms.map((arm) => cell(p, arm, cwd, k))));

  const withSkill = metas.filter((m) => m['arm'] === 'with_skill');
  console.log(`\ndone. ${metas.length} runs captured under results/${args.mode}/`);

  if (withSkill.length) {
    const fired = countModelFired(withSkill, suite.trackSkills);
    console.log(`with_skill: ${fired}/${withSkill.length} runs model-fired a tracked skill (${suite.trackSkills.join(' or ')}).`);
  }

  console.log(`next: read results/${args.mode}/<arm>/<pN>/answer.md and grade against targets.json.`);
}

if (isMain(import.meta.main, import.meta.filename)) {
  main(process.argv.slice(2));
}
