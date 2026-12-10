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
import path from 'node:path';
import { spawnSync } from 'node:child_process';

import { isMain } from '../../../../tools/evals/is-main.ts';
import { argVal, expandArms, parseArgs } from './args.ts';
import { buildCmd, cmdLine, composePrompt, effort, model, pluginDir, resolveClaude, skillFlag } from './command.ts';
import type { Meta } from './command.ts';
import type { Arm, Args } from './args.ts';
import { isRecord, loadSuite, readJson } from './suite.ts';
import { buildSyntheticBase, git } from './synthetic-base.ts';
import { countModelFired, extractResult } from './transcript.ts';
import type { Mode, PromptEntry, Suite } from './suite.ts';

const here = import.meta.dirname;

// apply sessions edit + build + run tests; give them a generous ceiling so a hung suite cannot block
// forever. recommend sessions are read-only and fast (no timeout needed).
const applyTimeoutMs = Number(process.env['E2E_APPLY_TIMEOUT_MS'] || 20 * 60 * 1000);

// ---- run loop ------------------------------------------------------------------------------------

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
