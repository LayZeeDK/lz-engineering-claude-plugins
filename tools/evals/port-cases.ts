// How the trigger and routing cases moved to `claude plugin eval`: this generator reads the trigger sets under
// .claude/skills/<skill>-workspace/evals/ and the e2e-rgr-routing corpus, and writes one suite per skill
// (evals/tddux/trigger-<skill>/) and the routing suite (evals/tddux/routing/). The old JSON sets stay as records
// and are only read here. The generator writes the committed suites, with the boundary cases and coach relabels
// below, and a test compares its output with them byte for byte. Repository-only; nothing here ships with the plugin.
//
//   node tools/evals/port-cases.ts      regenerates the four suites from the records
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { z } from 'zod';
import { evalRepo } from './cases.ts';
import { parseJson, readJson } from './guards.ts';
import { isMain } from './is-main.ts';
import { git } from './stage.ts';

export const skills = ['tddux-red', 'tddux-tpp', 'tddux-refactor'] as const;

export interface GraderSpec {
  readonly name: string;
  readonly skill: string;
  // true: the skill must not fire (min 0, max 0, arm both); false: it must fire.
  readonly quiet: boolean;
}

export interface PortedCase {
  readonly name: string;
  readonly tags: readonly string[];
  readonly body: string;
  readonly graders: readonly GraderSpec[];
}

// The current sets, in the order their queries are numbered, and the set recorded at a commit: sha names the record
// in its tag, blob is the recorded file's object id, so reading it needs no path that a later rename could move.
export interface TriggerSpec {
  readonly files: readonly string[];
  readonly record: { readonly sha: string; readonly blob: string };
}

interface Entry {
  readonly query: string;
  readonly fire: boolean;
  readonly canary: boolean;
}

function workspace(skill: string): string {
  return `.claude/skills/${skill}-workspace/evals`;
}

// tddux-red numbers heldout-d09.json first, so its baseline picks are held-out queries.
export function triggerSpec(repo: string, skill: string): TriggerSpec {
  const ws = workspace(skill);

  if (skill === 'tddux-red') {
    return {
      files: [`${ws}/heldout-d09.json`, `${ws}/trigger-eval.json`, `${ws}/d07-chunks/negatives.json`],
      record: { sha: '8cd13a8', blob: '035f7a73da313f02a8577875113345b3b711c4be' },
    };
  }

  if (skill === 'tddux-tpp') {
    // git ls-files lists the paths sorted.
    const chunks = git(repo, ['ls-files', '--', `${ws}/d07-chunks`])
      .split('\n')
      .filter((file) => file.endsWith('.json'));

    return {
      files: [`${ws}/trigger-eval.json`, ...chunks],
      // 5f586da was never published; the blob is the identical file that d85ffeb holds.
      record: { sha: '5f586da', blob: 'e6a62cac0bc8baf1b9c7e895ebc4c19e407249d6' },
    };
  }

  if (skill === 'tddux-refactor') {
    return {
      files: [`${ws}/trigger-eval.json`, `${ws}/d07-chunks/negatives.json`],
      record: { sha: 'f23c7f8', blob: 'a0896b2e659ad14508caa181615481b2d4c8c21c' },
    };
  }

  throw new Error(`no trigger sets for skill ${skill}`);
}

// A trigger set: queries labelled fire or quiet; a note starting CANARY marks a canary.
const triggerSetSchema = z.array(
  z.object({ query: z.string(), should_trigger: z.boolean(), note: z.string().optional().catch(undefined) }),
  { error: 'must be a list' },
);

function triggerEntries(text: string, what: string, canaryFile: boolean): Entry[] {
  return parseJson(text, triggerSetSchema, what).map(({ query, should_trigger: fire, note }) => ({
    query,
    fire,
    canary: canaryFile || note?.startsWith('CANARY') === true,
  }));
}

function kindTag(file: string): string {
  const name = basename(file);

  if (file.includes('/d07-chunks/')) {
    return 'chunk';
  }

  return name === 'heldout-d09.json' ? 'heldout' : 'forward';
}

function quietGrader(name: string, skill: string): GraderSpec {
  return { name, skill, quiet: true };
}

function pad(index: number): string {
  return String(index + 1).padStart(2, '0');
}

export function triggerCases(repo: string, skill: string, spec: TriggerSpec = triggerSpec(repo, skill)): PortedCase[] {
  // By query, in the order the queries first appear.
  const facts = new Map<string, { fire: boolean; canary: boolean; kinds: Set<string> }>();

  spec.files.forEach((file) => {
    triggerEntries(readFileSync(`${repo}/${file}`, 'utf8'), file, basename(file).startsWith('canary')).forEach((entry) => {
      const known = facts.get(entry.query);

      if (known === undefined) {
        facts.set(entry.query, { fire: entry.fire, canary: entry.canary, kinds: new Set([kindTag(file)]) });
      } else if (known.fire !== entry.fire) {
        throw new Error(`query ${JSON.stringify(entry.query)} has two labels in the ${skill} sets`);
      } else {
        known.canary ||= entry.canary;
        known.kinds.add(kindTag(file));
      }
    });
  });

  const recorded = new Set(
    triggerEntries(git(repo, ['cat-file', 'blob', spec.record.blob]), `blob ${spec.record.blob}`, false)
      .filter((entry) => !entry.canary)
      .map((entry) => entry.query),
  );
  const baseline = new Set<string>();

  for (const fire of [true, false]) {
    const picks = [...facts].filter(([, fact]) => fact.fire === fire && !fact.canary).slice(0, 5);

    if (picks.length < 5) {
      throw new Error(`the ${skill} sets have fewer than 5 ${fire ? 'fire' : 'quiet'} queries that are not canaries`);
    }

    picks.forEach(([query]) => baseline.add(query));
  }

  return [...facts].map(([query, fact], index) => {
    const tags = [
      'trigger',
      skill,
      fact.fire ? 'fire' : 'quiet',
      ...['forward', 'heldout', 'chunk'].filter((kind) => fact.kinds.has(kind)),
      ...(fact.canary ? ['canary'] : []),
      ...(recorded.has(query) ? [`rec-${spec.record.sha}`] : []),
      ...(baseline.has(query) ? ['baseline'] : []),
    ];
    const graders = fact.fire ? fireGraders(skill) : [quietGrader('quiet', skill)];

    return { name: `trigger-${skill}-${pad(index)}`, tags, body: `${query}\n`, graders };
  });
}

function fireGraders(skill: string): GraderSpec[] {
  const siblings = skills.filter((other) => other !== skill);

  return [{ name: 'skill-fired', skill, quiet: false }, ...siblings.map((other) => quietGrader(`sibling-quiet-${other}`, other))];
}

const coachFired: GraderSpec = { name: 'coach-fired', skill: 'tddux-coach', quiet: false };

// Pairs of queries on one situation, one asking for the step and one for an explanation, appended in this order after
// the cases the sets give: a fire case also grades the coach quiet, a quiet case grades the coach fired.
const boundaryCases: Readonly<Record<string, readonly { readonly query: string; readonly fire: boolean }[]>> = {
  'tddux-red': [
    { query: 'this project already has a ton of tests written in one style. how should the next test for `parseAmount` look so it fits in?', fire: true },
    {
      query:
        "this project already has a ton of tests written in one style. can you explain how you read a codebase's way of writing tests from the tests it already has? just the idea",
      fire: false,
    },
    { query: 'about to write a `slugify` function. whats the starter test?', fire: true },
    {
      query: 'about to write a `slugify` function. can you explain what a starter test is and why tdd begins with the degenerate case? just the idea',
      fire: false,
    },
    {
      query:
        "we're about to add tests to a service whose existing tests follow house conventions i haven't seen before. can you explain the idea behind making a new test match the style of the tests already there, and why it matters?",
      fire: false,
    },
  ],
  'tddux-refactor': [
    {
      query:
        'tests are green. `createUser(name, email, age, role, team, active, locale)` takes seven positional args and callers keep mixing up the order. which named refactoring fits here?',
      fire: true,
    },
    {
      query:
        'tests are green. `createUser(name, email, age, role, team, active, locale)` takes seven positional args and callers keep mixing up the order. can you explain what introduce parameter object is and why it helps here? just want to understand it',
      fire: false,
    },
    { query: 'tests pass. `Order.total()` only reads fields off `Customer` and none of its own. whats the refactoring here?', fire: true },
    {
      query: 'tests pass. `Order.total()` only reads fields off `Customer` and none of its own. teach me what the feature envy smell is and which refactoring usually removes it',
      fire: false,
    },
  ],
};

// Fire queries from the sets that ask for an explanation, so the coach fires and the skill stays quiet.
const coachFlips: Readonly<Record<string, readonly string[]>> = {
  'tddux-refactor': [
    'what does Extract Function actually do, and when should i reach for it instead of inlining?',
    'what does Replace Conditional with Polymorphism mean, and how is it different from just tidying a switch in place?',
    "whats the 'rule of three' about - the guideline for when you should actually refactor duplicated code?",
  ],
};

// The committed trigger suite of a skill: triggerCases with the coach flips applied by query, then the boundary cases.
export function portedTriggerCases(repo: string, skill: string): PortedCase[] {
  const cases = triggerCases(repo, skill);
  const flips = coachFlips[skill] ?? [];
  const missing = flips.find((query) => !cases.some((ported) => ported.body === `${query}\n`));

  if (missing !== undefined) {
    throw new Error(`the ${skill} sets have no query ${JSON.stringify(missing)} to flip`);
  }

  const flipped = cases.map((ported) =>
    flips.some((query) => ported.body === `${query}\n`)
      ? {
          ...ported,
          tags: ported.tags.map((tag) => (tag === 'fire' ? 'quiet' : tag)),
          graders: [...ported.graders.map((spec) => (spec.name === 'skill-fired' ? quietGrader('quiet', skill) : spec)), coachFired],
        }
      : ported,
  );
  const boundary = (boundaryCases[skill] ?? []).map((entry, index) => ({
    name: `trigger-${skill}-${pad(cases.length + index)}`,
    tags: ['trigger', skill, entry.fire ? 'fire' : 'quiet', 'boundary'],
    body: `${entry.query}\n`,
    graders: entry.fire ? [...fireGraders(skill), quietGrader('coach-quiet', 'tddux-coach')] : [coachFired, quietGrader('quiet', skill)],
  }));

  return [...flipped, ...boundary];
}

// rgr-cases.json holds the case list; each case is read on its own, so a bad one is named as a case.
const rgrCasesSchema = z.object({ cases: z.array(z.unknown()) });
const noIdOrOwner = 'a routing case has no id or expectedOwner';

// As the workspace's corpus parser reads it: a second hop that is not a string fails, and "" is none.
const routingCaseSchema = z.object(
  {
    id: z.string({ error: noIdOrOwner }),
    expectedOwner: z.string({ error: noIdOrOwner }),
    expectedSecondHop: z
      .string({ error: 'a routing case has an expectedSecondHop that is not a string' })
      .nullish()
      .transform((hop) => hop || null),
  },
  { error: noIdOrOwner },
);

// The e2e-rgr-routing corpus: each case's prompt file verbatim; the expected owner fires, and every skill that is
// neither the owner nor its second hop stays quiet.
export function routingCases(repo: string): PortedCase[] {
  const base = `${repo}/.claude/skills/tddux-red-workspace`;
  const corpus = readJson(`${base}/tools/rgr-cases.json`, rgrCasesSchema.nullable().catch(null));

  if (corpus === null) {
    throw new Error('rgr-cases.json has no cases list');
  }

  const prompts = readdirSync(`${base}/e2e-rgr-routing/prompts`);

  return corpus.cases.map((item) => {
    const parsed = routingCaseSchema.safeParse(item);

    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message ?? noIdOrOwner);
    }

    const { id, expectedOwner: owner, expectedSecondHop: secondHop } = parsed.data;
    const file = prompts.filter((name) => name.startsWith(`${id}-`) && name.endsWith('.md'));

    if (file.length !== 1) {
      throw new Error(`routing case ${id}: expected one prompt file, found ${String(file.length)}`);
    }

    const graders = [
      ...(owner === 'NONE' ? [] : [{ name: 'owner-fired', skill: owner, quiet: false }]),
      ...skills.filter((skill) => skill !== owner && skill !== secondHop).map((skill) => quietGrader(`quiet-${skill}`, skill)),
    ];
    const tags = ['routing', `owner-${owner.toLowerCase()}`, ...(secondHop === null ? [] : [`second-hop-${secondHop}`])];

    return {
      name: `routing-${id}`,
      tags,
      // The check above leaves exactly one file.
      body: readFileSync(`${base}/e2e-rgr-routing/prompts/${String(file[0])}`, 'utf8').replaceAll('\r\n', '\n'),
      graders,
    };
  });
}

function graderText(spec: GraderSpec): string {
  const lines = [
    '---',
    'type: tool_used',
    'tool: Skill',
    `input_match: '"skill"\\s*:\\s*"(?:[\\w-]+:)?${spec.skill}"'`,
    ...(spec.quiet ? ['min: 0', 'max: 0', 'arm: both'] : []),
    '---',
    '',
    spec.quiet ? `The ${spec.skill} skill stayed quiet.` : `The ${spec.skill} skill fired.`,
    '',
  ];

  return lines.join('\n');
}

// The run settings each case's frontmatter carries. Trigger cases get 10 turns, because at 3 a run in the empty run
// folder was cut off mid-search, and no Agent tool, which two runs called although allowed_tools leaves it out.
export const triggerSettings = ['max_turns: 10', 'allowed_tools: [Read, Glob, Grep, Skill]', 'disallowed_tools: [Agent]'] as const;
export const routingSettings = ['max_turns: 3', 'allowed_tools: [Read, Glob, Grep, Skill]'] as const;

function promptText(ported: PortedCase, settings: readonly string[]): string {
  return ['---', `tags: [${ported.tags.join(', ')}]`, ...settings, '---', '', ported.body].join('\n');
}

// Writes suite.json and every case, and removes this suite's case folders the generator no longer produces.
export function writeSuite(dir: string, suite: Record<string, unknown>, cases: readonly PortedCase[], settings: readonly string[]): void {
  const name = basename(dir);
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/suite.json`, `${JSON.stringify(suite, null, 2)}\n`);
  const wanted = new Set(cases.map((ported) => ported.name));

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name.startsWith(`${name}-`) && !wanted.has(entry.name)) {
      rmSync(`${dir}/${entry.name}`, { recursive: true });
    }
  }

  for (const ported of cases) {
    const caseDir = `${dir}/${ported.name}`;
    rmSync(caseDir, { recursive: true, force: true });
    mkdirSync(`${caseDir}/graders`, { recursive: true });
    writeFileSync(`${caseDir}/prompt.md`, promptText(ported, settings));

    for (const spec of ported.graders) {
      writeFileSync(`${caseDir}/graders/${spec.name}.md`, graderText(spec));
    }
  }
}

if (isMain(import.meta.main, import.meta.filename)) {
  const repo = evalRepo(process.env);
  const root = `${repo}/evals/tddux`;

  if (!existsSync(`${repo}/.claude/skills`)) {
    throw new Error(`${repo} has no .claude/skills records to port`);
  }

  for (const skill of skills) {
    const cases = portedTriggerCases(repo, skill);
    writeSuite(`${root}/trigger-${skill}`, { backend: 'plugin-eval', ablation: 'none', skill }, cases, triggerSettings);
    console.log(`trigger-${skill}: ${String(cases.length)} cases`);
  }

  const routing = routingCases(repo);
  writeSuite(`${root}/routing`, { backend: 'plugin-eval', ablation: 'none', skill: null }, routing, routingSettings);
  console.log(`routing: ${String(routing.length)} cases`);
}
