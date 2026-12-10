// What a run sends: the plugin tree per arm, the claude binary, the composed prompt and its argv, and the one-line
// trigger signal printed per run.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import type { Arm } from './args.ts';
import { isRecord } from './suite.ts';
import type { Mode, PromptEntry, Suite } from './suite.ts';

const repoRoot = path.resolve(import.meta.dirname, '../../../..');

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

// Resolve the claude CLI to a concrete path. On Windows the entry on PATH is a .CMD/.sh shim that
// Node's spawnSync (no shell) cannot execute -- it only launches real binaries. The shim wraps a
// native claude.exe under <shim-dir>/node_modules/@anthropic-ai/claude-code/bin/claude.exe, so
// prefer that. Launching the .exe with an args array is also the safe way to pass a prompt that
// contains backticks/quotes: spawnSync(shell:false) forwards argv verbatim, with no re-parsing.
export function resolveClaude(env: NodeJS.ProcessEnv = process.env, platform: NodeJS.Platform = process.platform): string {
  const claudeBin = env['CLAUDE_BIN'];

  if (claudeBin) {
    return claudeBin;
  }

  const isWin = platform === 'win32';
  const names = isWin ? ['claude.exe', 'claude.CMD', 'claude.cmd', 'claude'] : ['claude'];
  const dirs = (env['PATH'] || '').split(path.delimiter);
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
