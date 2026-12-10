import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { after, test } from 'node:test';

import type { Arm } from './args.ts';
import {
  buildCmd,
  cmdLine,
  codeReviewCommand,
  composePrompt,
  effort,
  forcingDir,
  mattpocockDir,
  model,
  pluginDir,
  resolveClaude,
  skillFlag,
  treatmentDir,
  variantBDir,
  variantCDir,
} from './command.ts';
import { defaultPreambles } from './suite.ts';
import type { Suite } from './suite.ts';

const repoRoot = resolve(import.meta.dirname, '..', '..', '..', '..');
const temps: string[] = [];

after(() => {
  temps.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'tddux-command-'));

  temps.push(dir);

  return dir;
}

function suiteWithPrompt(body: string): Suite {
  const dir = tempDir();

  mkdirSync(join(dir, 'prompts'));
  writeFileSync(join(dir, 'prompts', 'p1.md'), body);

  return {
    dir,
    name: 's',
    repo: dir,
    promptsDir: join(dir, 'prompts'),
    resultsDir: join(dir, 'results'),
    prompts: [],
    protectedBranches: ['main'],
    targetsById: new Map(),
    trackSkills: ['tddux-refactor'],
    skillCommand: '/tddux:tddux-refactor',
    applyBase: undefined,
    preambles: defaultPreambles,
  };
}

const entry = { id: 'p1', file: 'p1.md', target: 'T1', code: true };

function head(prompt: string): string[] {
  return [
    '-p',
    prompt,
    '--output-format',
    'stream-json',
    '--verbose',
    '--strict-mcp-config',
    '--mcp-config',
    '{"mcpServers":{}}',
    '--setting-sources',
    'project',
    '--model',
    model,
    '--effort',
    effort,
    '--permission-mode',
    'bypassPermissions',
  ];
}

const readOnly = ['--disallowedTools', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit', 'Bash'];
const editsOnly = ['--disallowedTools', 'Edit', 'Write', 'MultiEdit', 'NotebookEdit'];

test('the plugin trees sit at their fixed places under the repository', () => {
  assert.deepEqual(
    [pluginDir, treatmentDir, forcingDir, variantBDir, variantCDir],
    [
      join(repoRoot, 'plugins', 'tddux'),
      join(repoRoot, 'out', 'tddux-treatment'),
      join(repoRoot, 'out', 'tddux-forcing'),
      join(repoRoot, 'out', 'tddux-variant-b'),
      join(repoRoot, 'out', 'tddux-variant-c'),
    ],
  );
  assert.equal(
    mattpocockDir,
    process.env['MATTPOCOCK_DIR'] || join(homedir(), '.claude', 'plugins', 'cache', 'mattpocock', 'mattpocock-skills', '1.2.0'),
  );
  assert.equal(codeReviewCommand, '/mattpocock-skills:code-review');
});

test('a natural arm sends the preamble and the trimmed body; a forcing arm prefixes the skill command', () => {
  const suite = suiteWithPrompt('\n  Look at a.ts.  \n');

  (['with_skill', 'no_skill', 'variant_a', 'variant_b', 'variant_c'] as const).forEach((arm) => {
    assert.equal(composePrompt(suite, entry, 'recommend', arm), `${defaultPreambles.recommend}Look at a.ts.`);
  });
  (['invoke_skill', 'invoke_treatment', 'invoke_forcing'] as const).forEach((arm) => {
    assert.equal(composePrompt(suite, entry, 'apply', arm), `/tddux:tddux-refactor ${defaultPreambles.apply}Look at a.ts.`);
  });
});

test('the code_review arm sends the code-review command with the root sha, and throws without one', () => {
  const suite = suiteWithPrompt('unused');

  assert.equal(composePrompt(suite, { ...entry, root_sha: 'abc123' }, 'recommend', 'code_review'), '/mattpocock-skills:code-review abc123');
  assert.throws(() => composePrompt(suite, entry, 'recommend', 'code_review'), {
    message: 'code_review arm needs promptEntry.root_sha (set by --synthetic-base setup) for p1',
  });
});

test('each arm gets its plugin tree and recommend mode blocks the edit tools and Bash', () => {
  const expected: readonly (readonly [Arm, string | null])[] = [
    ['with_skill', pluginDir],
    ['no_skill', null],
    ['invoke_skill', pluginDir],
    ['invoke_treatment', treatmentDir],
    ['invoke_forcing', forcingDir],
    ['variant_a', pluginDir],
    ['variant_b', variantBDir],
    ['variant_c', variantCDir],
  ];

  expected.forEach(([arm, dir]) => {
    const tail = dir === null ? [] : ['--plugin-dir', dir];

    assert.deepEqual(buildCmd('P', arm, 'recommend'), [...head('P'), ...readOnly, ...tail], arm);
    assert.deepEqual(buildCmd('P', arm, 'apply'), [...head('P'), ...tail], arm);
  });
});

test('code_review blocks only the edit tools in both modes and loads the mattpocock tree', () => {
  assert.deepEqual(buildCmd('P', 'code_review', 'recommend'), [...head('P'), ...editsOnly, '--plugin-dir', mattpocockDir]);
  assert.deepEqual(buildCmd('P', 'code_review', 'apply'), [...head('P'), ...editsOnly, '--plugin-dir', mattpocockDir]);
});

// The composition the code-review comparison rests on: code_review reviews the synthetic root with the mattpocock
// tree and may run git, while invoke_skill stays read-only on the tddux tree.
test('code_review composes the code-review command with the root sha and keeps Bash; invoke_skill blocks it', () => {
  const suite = suiteWithPrompt('Look at a.ts.');
  const rootSha = '3bd932f73594dd54df76d04a1a9d376ca42eb8a6';
  const flagValue = (argv: readonly string[], flag: string): string | undefined => argv[argv.indexOf(flag) + 1];
  const blocked = (argv: readonly string[]): readonly string[] => {
    const start = argv.indexOf('--disallowedTools') + 1;
    const end = argv.findIndex((value, index) => index >= start && value.startsWith('--'));

    return argv.slice(start, end);
  };
  const review = buildCmd(composePrompt(suite, { ...entry, root_sha: rootSha }, 'recommend', 'code_review'), 'code_review', 'recommend');
  const invoke = buildCmd(composePrompt(suite, entry, 'recommend', 'invoke_skill'), 'invoke_skill', 'recommend');

  assert.equal(flagValue(review, '-p'), `/mattpocock-skills:code-review ${rootSha}`);
  assert.equal(flagValue(review, '--plugin-dir'), mattpocockDir);
  assert.deepEqual(blocked(review), ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
  assert.deepEqual(blocked(invoke), ['Edit', 'Write', 'MultiEdit', 'NotebookEdit', 'Bash']);
  assert.equal(flagValue(invoke, '--plugin-dir'), join(repoRoot, 'plugins', 'tddux'));
});

test('the cmd: line cuts values over 60 characters to 57 plus ... and quotes values with whitespace', () => {
  const sixty = 'x'.repeat(60);
  const longer = `${'y'.repeat(57)}zzzz`;

  assert.equal(cmdLine(['-p', 'a b', sixty, longer, '--verbose']), `cmd: claude -p "a b" ${sixty} ${'y'.repeat(57)}... --verbose`);
  assert.equal(cmdLine([`${'w '.repeat(40)}`]), `cmd: claude "${'w '.repeat(28)}w..."`);
});

test('resolveClaude takes CLAUDE_BIN first, before anything on PATH', () => {
  const dir = tempDir();

  writeFileSync(join(dir, 'claude.exe'), '');
  assert.equal(resolveClaude({ CLAUDE_BIN: 'C:/stub/claude', PATH: dir }, 'win32'), 'C:/stub/claude');
});

test('resolveClaude finds claude.exe on PATH on Windows and claude elsewhere', () => {
  const empty = tempDir();
  const dir = tempDir();

  writeFileSync(join(dir, 'claude.exe'), '');
  writeFileSync(join(dir, 'claude'), '');
  assert.equal(resolveClaude({ PATH: [empty, dir].join(delimiter) }, 'win32'), join(dir, 'claude.exe'));
  assert.equal(resolveClaude({ PATH: [empty, dir].join(delimiter) }, 'linux'), join(dir, 'claude'));
});

test('resolveClaude follows a Windows shim to the claude.exe it wraps, and skips a shim without one', () => {
  const bare = tempDir();
  const shim = tempDir();
  const realExe = join(shim, 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');

  writeFileSync(join(bare, 'claude.cmd'), '');
  writeFileSync(join(shim, 'claude.cmd'), '');
  mkdirSync(join(realExe, '..'), { recursive: true });
  writeFileSync(realExe, '');
  assert.equal(resolveClaude({ PATH: [bare, shim].join(delimiter) }, 'win32'), realExe);
  assert.throws(() => resolveClaude({ PATH: bare }, 'win32'), {
    message: "could not resolve a native 'claude.exe'; set CLAUDE_BIN to its full path",
  });
});

test('resolveClaude throws when nothing is found and PATH is unset', () => {
  assert.throws(() => resolveClaude({}, 'linux'), { message: "could not resolve a native 'claude.exe'; set CLAUDE_BIN to its full path" });
});

test('skillFlag names the baseline, the legacy scalars, a model-fired skill, a forced run and availability', () => {
  assert.equal(skillFlag({ arm: 'no_skill', skills_model_fired: { 'tddux-red': 1 } }), 'baseline');
  assert.equal(skillFlag({ arm: 'with_skill', used_refactor: true, used_tpp: true }), 'used: tddux-refactor+tddux-tpp');
  assert.equal(skillFlag({ arm: 'with_skill', used_tpp: true }), 'used: tddux-tpp');
  assert.equal(skillFlag({ arm: 'with_skill' }), 'NO tddux skill invoked');

  const available = { 'tddux-red': true, 'tddux-tpp': false };

  assert.equal(
    skillFlag({ arm: 'with_skill', skills_available: available, skills_model_fired: { 'tddux-red': 2, 'tddux-tpp': 0 }, skill_forced: true }),
    'model-fired: tddux-red',
  );
  assert.equal(
    skillFlag({ arm: 'invoke_skill', skills_available: available, skills_model_fired: { 'tddux-red': 0 }, skill_forced: true, forced_skill: '/tddux:tddux-red' }),
    'forced: /tddux:tddux-red (no model-choice Skill call)',
  );
  assert.equal(skillFlag({ arm: 'with_skill', skills_available: available, skills_model_fired: {} }), 'available: tddux-red, not model-fired');
  assert.equal(skillFlag({ arm: 'with_skill', skills_available: { 'tddux-red': false } }), 'skill NOT available');
});
