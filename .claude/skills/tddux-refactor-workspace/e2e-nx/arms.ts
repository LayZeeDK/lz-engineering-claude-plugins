// The eval arms: each arm is one row of the table below, and the argument parser and the command builder both read
// it, so an arm the builder does not know cannot be asked for.
import os from 'node:os';
import path from 'node:path';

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

// natural: the suite preamble and the prompt body, so the skill must trigger on its description.
// invoke: the same text behind the suite's skill command, which forces the skill to load.
// codeReview: the code-review command with the synthetic root sha as its fixed point; no body.
export type PromptKind = 'natural' | 'invoke' | 'codeReview';

export interface ArmSpec {
  // The tree passed as --plugin-dir, or null for the baseline that loads no plugin.
  readonly pluginDir: string | null;
  readonly prompt: PromptKind;
  // Whether the session may run Bash; the edit tools are always blocked when this is true.
  readonly bashAllowed: boolean;
}

// invoke_treatment and invoke_forcing compose IDENTICALLY to invoke_skill on purpose: that makes invoke_skill the
// common baseline for both and isolates one variable per arm, the plugin tree. The three placement arms use the
// natural prompt: their trees carry byte-identical `description` frontmatter, so the tree is the only variable.
// code_review runs git (needs Bash) and spawns sub-agents; only the edit tools are blocked to keep it report-only.
// This Bash asymmetry against the tddux arms is a tool-usage FINDING -- do NOT equalize it.
export const arms = {
  with_skill: { pluginDir, prompt: 'natural', bashAllowed: false },
  no_skill: { pluginDir: null, prompt: 'natural', bashAllowed: false },
  invoke_skill: { pluginDir, prompt: 'invoke', bashAllowed: false },
  invoke_treatment: { pluginDir: treatmentDir, prompt: 'invoke', bashAllowed: false },
  invoke_forcing: { pluginDir: forcingDir, prompt: 'invoke', bashAllowed: false },
  code_review: { pluginDir: mattpocockDir, prompt: 'codeReview', bashAllowed: true },
  variant_a: { pluginDir, prompt: 'natural', bashAllowed: false },
  variant_b: { pluginDir: variantBDir, prompt: 'natural', bashAllowed: false },
  variant_c: { pluginDir: variantCDir, prompt: 'natural', bashAllowed: false },
} as const satisfies Record<string, ArmSpec>;

export type Arm = keyof typeof arms;

// The run loop is `for k { for prompt { for arm } }`, so a group interleaves its arms BY RUN INDEX in one
// invocation. `all` is the LEGACY trio; `d12` and `placement` were added as new groups rather than edits to an
// existing one, because the nx `--arm all` dry run is pinned byte for byte.
export const groups = {
  both: ['with_skill', 'no_skill'],
  all: ['with_skill', 'no_skill', 'invoke_skill'],
  d12: ['invoke_skill', 'invoke_treatment', 'invoke_forcing'],
  placement: ['variant_a', 'variant_b', 'variant_c'],
} as const satisfies Record<string, readonly Arm[]>;

export type Group = keyof typeof groups;
export type ArmToken = Arm | Group;

export function isArm(value: string): value is Arm {
  return Object.hasOwn(arms, value);
}

export function isGroup(value: string): value is Group {
  return Object.hasOwn(groups, value);
}

export function expandArms(token: ArmToken): readonly Arm[] {
  return isGroup(token) ? groups[token] : [token];
}
