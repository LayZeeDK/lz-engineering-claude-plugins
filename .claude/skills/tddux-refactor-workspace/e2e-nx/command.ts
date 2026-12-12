// What a run sends: the claude binary, the composed prompt and its argv, and the one-line trigger signal printed
// per run. The plugin tree, the prompt kind and the Bash permission of each arm come from the arm table.
import fs from 'node:fs';
import path from 'node:path';

import { arms, codeReviewCommand } from './arms.ts';
import type { Arm } from './arms.ts';
import { isRecord } from './suite.ts';
import type { Mode, PromptEntry, Suite } from './suite.ts';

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

  const searchPath = env['PATH'];

  if (searchPath === undefined) {
    throw new Error("PATH is unset, so no 'claude.exe' can be found on it; set CLAUDE_BIN to its full path");
  }

  const isWin = platform === 'win32';
  const names = isWin ? ['claude.exe', 'claude.CMD', 'claude.cmd', 'claude'] : ['claude'];
  // An empty entry would look in the current folder, which spawnSync then does not start from.
  const dirs = searchPath.split(path.delimiter).filter((dir) => dir !== '');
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
    .find((full): full is string => full !== null);

  if (found === undefined) {
    throw new Error("could not resolve a native 'claude.exe'; set CLAUDE_BIN to its full path");
  }

  return found;
}

function promptBody(suite: Suite, promptEntry: PromptEntry): string {
  return fs.readFileSync(path.join(suite.promptsDir, promptEntry.file), 'utf8').trim();
}

export function composePrompt(suite: Suite, promptEntry: PromptEntry, mode: Mode, arm: Arm): string {
  const kind = arms[arm].prompt;

  switch (kind) {
    case 'codeReview': {
      // A slash command with a positional fixed-point (the synthetic empty-root SHA from setup); no
      // preamble/body. Off code-review's incremental grain by design.
      if (!promptEntry.root_sha) {
        throw new Error(`${arm} arm needs promptEntry.root_sha (set by --synthetic-base setup) for ${promptEntry.id}`);
      }

      return `${codeReviewCommand} ${promptEntry.root_sha}`;
    }

    case 'invoke': {
      // Force skill activation via its slash command; the preamble + body become the skill's input.
      // (Read-only in recommend mode is still enforced by --disallowedTools, not the text.)
      return `${suite.skillCommand} ${suite.preambles[mode]}${promptBody(suite, promptEntry)}`;
    }

    case 'natural': {
      return suite.preambles[mode] + promptBody(suite, promptEntry);
    }

    default: {
      return kind satisfies never;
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

  const spec = arms[arm];

  if (spec.bashAllowed) {
    cmd.push('--disallowedTools', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit');
  } else if (mode === 'recommend') {
    // Read-only: reads never prompt, writes/shell are impossible.
    cmd.push('--disallowedTools', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit', 'Bash');
  }

  if (spec.pluginDir !== null) {
    cmd.push('--plugin-dir', spec.pluginDir);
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
