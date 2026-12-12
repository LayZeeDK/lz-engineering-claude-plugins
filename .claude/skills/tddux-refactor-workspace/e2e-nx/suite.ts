// Loads an e2e suite: a directory with suite.json + prompts/ + targets.json; results land under it.
import fs from 'node:fs';
import path from 'node:path';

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

export const defaultTrackSkills = ['tddux-refactor', 'tddux-tpp'] as const;

export function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');
}

export function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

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
