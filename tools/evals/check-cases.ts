// Case lint, the last step of `npm run check`: every suite and case under evals/tddux and
// evals/tddux-apply reads the way the harness and the `claude plugin eval` loader read it, every grader definition
// has a fixture showing it can pass and can fail, every invoke twin matches its natural case, and every file under
// evals/ that git would commit is ASCII, names no email address but the public contact, and no absolute path outside
// D:/tmp/. Repository-only; nothing here ships with the plugin.
//
//   node tools/evals/check-cases.ts      prints one line per problem and exits 1, or the OK line and exits 0
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { evalRepo, evalsRoots, readCaseYaml, readFrontmatter, readSuite, type Suite } from './cases.ts';
import { gradeRun, readGraders, type Evidence, type GraderDef } from './grade.ts';
import { isRecord, readJson } from './guards.ts';
import { git } from './stage.ts';

// The prompt.md frontmatter keys the `claude plugin eval` loader accepts (measured 2026-11-25; an unknown key fails at
// load time), but for model and runs: the harness passes those per run, so a case may not set them.
const caseKeys = new Set([
  'schema_version',
  'name',
  'description',
  'tags',
  'plugins',
  'expected_outcome',
  'max_turns',
  'timeout_seconds',
  'allowed_tools',
  'disallowed_tools',
  'artifact_publish',
  'growthbook_overrides',
  'append_system_prompt',
  'env',
]);

export const publicContact = 'larsbrinknielsen@gmail.com';
export const emailShaped = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+[.][A-Za-z]{2,}/g;
const drivePath = /(?<![A-Za-z0-9])[A-Za-z]:[\\/][^\s"'`)]*/g;
const rootedPath = /(?<![\w.~:\\-])\/(?:home|Users|root|mnt|tmp|[A-Za-z])\//;

// The stable form of a grader definition: every field but the name, keys sorted. An entry sorts by its "key,value"
// text, which orders the entries by key, since no field name is the start of another.
export function graderKey(def: GraderDef): string {
  const fields = Object.entries(def)
    .filter(([key]) => key !== 'name')
    .sort();

  return JSON.stringify(Object.fromEntries(fields));
}

export interface LintReport {
  readonly problems: readonly string[];
  readonly suites: number;
  readonly cases: number;
  readonly graders: number;
  readonly fixtures: number;
}

interface LintCase {
  readonly suite: Suite;
  readonly name: string;
  readonly path: string;
  readonly body: string;
  readonly graders: readonly GraderDef[];
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// A path relative to the repository, for problem lines; text that does not start with the repository stays as it is.
// Every path here is built from the repository path, which evalRepo gives with forward slashes.
function shown(repo: string, path: string): string {
  return path.startsWith(`${repo}/`) ? path.slice(repo.length + 1) : path;
}

function subfolders(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function checkFiles(repo: string, problems: string[]): void {
  const listed = git(repo, ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', 'evals'])
    .split('\0')
    .filter((file) => file !== '' && existsSync(`${repo}/${file}`));

  for (const file of listed.sort()) {
    // latin1 maps each byte to one character, so a byte above 0x7f shows as one.
    readFileSync(`${repo}/${file}`)
      .toString('latin1')
      .split('\n')
      .forEach((line, index) => {
        const where = `${file}:${String(index + 1)}`;

        if (/[^\x00-\x7f]/.test(line)) {
          problems.push(`${where}: non-ASCII byte`);
        }

        if ([...line.matchAll(emailShaped)].some(([token]) => token !== publicContact)) {
          problems.push(`${where}: an email-shaped token other than the public contact`);
        }

        const outside = [...line.matchAll(drivePath)].some(
          ([path]) => !/^d:\/tmp\//i.test(path.replace(/[\\/]+/g, '/')),
        );

        if (outside || rootedPath.test(line)) {
          problems.push(`${where}: absolute path outside D:/tmp/`);
        }
      });
  }
}

function readCase(repo: string, suite: Suite, name: string, problems: string[]): LintCase | null {
  const path = `${suite.dir}/${name}`;
  const where = shown(repo, path);

  if (!name.startsWith(`${suite.name}-`) || !/^[a-z0-9][a-z0-9-]*$/.test(name)) {
    problems.push(`${where}: case ${name} must start with ${suite.name}- and use only a-z, 0-9 and -`);
  }

  if (!existsSync(`${path}/prompt.md`)) {
    problems.push(`${where}: case folder has no prompt.md`);

    return null;
  }

  let body = '';

  try {
    const { data, body: text } = readFrontmatter(readFileSync(`${path}/prompt.md`, 'utf8'));
    body = text;

    for (const key of Object.keys(data).filter((key) => !caseKeys.has(key))) {
      problems.push(`${where}/prompt.md: frontmatter key ${key} is not one the harness lets a case set`);
    }

    const { tags } = data;

    if (tags !== undefined && !Array.isArray(tags)) {
      problems.push(`${where}/prompt.md: tags must be a list`);
    }
  } catch (error) {
    problems.push(`${where}/prompt.md: ${message(error)}`);
  }

  if (existsSync(`${path}/case.yaml`)) {
    try {
      const script = readCaseYaml(readFileSync(`${path}/case.yaml`, 'utf8')).scaffoldScript;

      if (script !== null && (!/^[A-Za-z0-9._-]+$/.test(script) || !existsSync(`${path}/${script}`))) {
        problems.push(`${where}: scaffold_script ${script} is missing from the case folder`);
      }
    } catch (error) {
      problems.push(`${where}/case.yaml: ${message(error)}`);
    }
  }

  let graders: GraderDef[] = [];

  try {
    graders = readGraders(path);
  } catch (error) {
    problems.push(shown(repo, message(error)));
  }

  return { suite, name, path, body, graders };
}

function templateNames(repo: string): Set<string> {
  const file = `${repo}/evals/tddux-apply/templates.json`;
  const value = existsSync(file) ? readJson(file) : {};

  return new Set(Object.keys(isRecord(value) ? value : {}));
}

function readSuites(repo: string, problems: string[]): Suite[] {
  const templates = templateNames(repo);
  const suites: Suite[] = [];

  for (const root of evalsRoots(repo).filter((dir) => existsSync(dir))) {
    for (const name of subfolders(root).filter((folder) => existsSync(`${root}/${folder}/suite.json`))) {
      try {
        const suite = readSuite(`${root}/${name}`);

        if (suite.backend === 'slim' && (suite.target === null || !templates.has(suite.target))) {
          problems.push(`${shown(repo, suite.dir)}: target ${String(suite.target)} is not in templates.json`);
        }

        suites.push(suite);
      } catch (error) {
        problems.push(shown(repo, message(error)));
      }
    }
  }

  return suites;
}

// Whether a tool_used Skill grader's input_match accepts a call of the skill, plain or plugin-qualified; fired and
// quiet graders both count, since an explicit invoke decides them. A Skill grader with no input_match counts every
// skill, so it names none: (?!) matches nothing. Only a tool_used grader has a tool.
function namesSkill(def: GraderDef, skill: string): boolean {
  if (def.tool !== 'Skill') {
    return false;
  }

  const match = new RegExp(def.inputMatch ?? '(?!)');

  return match.test(JSON.stringify({ skill })) || match.test(JSON.stringify({ skill: `tddux:${skill}` }));
}

// Both sides come from readGraders in name order, and filtering keeps that order.
function graderSet(defs: readonly GraderDef[]): string {
  return JSON.stringify(defs.map((def) => [def.name, graderKey(def)]));
}

function checkTwins(repo: string, suites: readonly Suite[], cases: readonly LintCase[], problems: string[]): void {
  for (const suite of suites.filter((candidate) => candidate.invokeTwin !== null)) {
    const twin = suites.find((candidate) => candidate.name === suite.invokeTwin);
    const where = shown(repo, suite.dir);

    if (twin === undefined || suite.skill === null || twin.skill !== suite.skill) {
      problems.push(`${where}: invokeTwin ${String(suite.invokeTwin)} must be a suite with the same skill, and skill must be set`);
      continue;
    }

    const skill = suite.skill;
    const naturals = cases.filter((lintCase) => lintCase.suite === suite);
    const twins = cases.filter((lintCase) => lintCase.suite === twin);
    const twinNameOf = (natural: LintCase): string => `${twin.name}-${natural.name.slice(suite.name.length + 1)}`;

    for (const natural of naturals) {
      const twinName = twinNameOf(natural);
      const match = twins.find((lintCase) => lintCase.name === twinName);

      if (match === undefined) {
        problems.push(`${shown(repo, natural.path)}: ${natural.name} has no twin ${twinName} in ${twin.name}`);
        continue;
      }

      if (match.body !== `/tddux:${skill} ${natural.body}`) {
        problems.push(`${shown(repo, match.path)}: prompt must be "/tddux:${skill} " followed by the ${natural.name} prompt`);
      }

      if (graderSet(match.graders) !== graderSet(natural.graders.filter((def) => !namesSkill(def, skill)))) {
        problems.push(
          `${shown(repo, match.path)}: graders must be the ${natural.name} graders minus its ${skill} Skill graders`,
        );
      }
    }

    const twinNames = new Set(naturals.map(twinNameOf));

    for (const extra of twins.filter((lintCase) => !twinNames.has(lintCase.name))) {
      problems.push(`${shown(repo, extra.path)}: twin case has no natural case in ${suite.name}`);
    }
  }
}

const fixtureFields = new Set(['type', 'pattern', 'flags', 'tool', 'inputMatch', 'min', 'max', 'arm', 'target']);

// A fixture's grader is a GraderDef without its name; fields left out take readGrader's defaults.
function fixtureGrader(value: unknown): GraderDef {
  if (!isRecord(value)) {
    throw new Error('grader is not a JSON object');
  }

  const unknown = Object.keys(value).filter((key) => !fixtureFields.has(key));

  if (unknown.length > 0) {
    throw new Error(`unknown grader fields ${unknown.join(', ')}`);
  }

  const {
    type,
    pattern = null,
    flags = '',
    tool = null,
    inputMatch = null,
    min = 1,
    max = null,
    arm = null,
    target = 'last_message',
  } = value;
  const text = (field: unknown): field is string | null => field === null || typeof field === 'string';
  const whole = (field: unknown): field is number => Number.isInteger(field) && Number(field) >= 0;

  if (
    (type !== 'regex' && type !== 'tool_used') ||
    !text(pattern) ||
    typeof flags !== 'string' ||
    !text(tool) ||
    !text(inputMatch) ||
    !whole(min) ||
    !(max === null || whole(max)) ||
    !text(arm) ||
    (target !== 'last_message' && target !== 'trace')
  ) {
    throw new Error('grader fields have the wrong type');
  }

  // Stryker disable next-line StringLiteral: graderKey leaves the name out, and checkFixtures reads only passed from the verdict that carries it
  return { name: 'fixture', type, pattern, flags, tool, inputMatch, min, max, arm, target };
}

function fixtureEvidence(value: unknown, what: string): Evidence {
  const { trace = '' } = isRecord(value) ? value : {};

  if (!isRecord(value) || !Array.isArray(value['toolCalls']) || typeof value['lastMessage'] !== 'string' || typeof trace !== 'string') {
    throw new Error(`${what} evidence must be {"toolCalls": [...], "lastMessage": "...", "trace": "..." (optional)}`);
  }

  const calls = value['toolCalls'].map((call: unknown, index) => {
    if (!isRecord(call) || typeof call['name'] !== 'string') {
      throw new Error(`${what} evidence tool call ${String(index)} has no name`);
    }

    // Stryker disable next-line BooleanLiteral: gradeRun counts a call by its name and input only, so isError and denied change no verdict
    return { id: String(index), name: call['name'], input: call['input'] ?? null, isError: false, denied: false, exitCode: null };
  });

  return { calls, lastMessage: value['lastMessage'], trace };
}

// Grades each fixture's pass and fail evidence and gives back the grader keys the fixtures cover and the fixture count.
function checkFixtures(repo: string, problems: string[]): { readonly covered: Set<string>; readonly count: number } {
  const dir = `${repo}/evals/fixtures/graders`;
  const covered = new Set<string>();
  const files = existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith('.json')).sort() : [];

  for (const name of files) {
    const where = `evals/fixtures/graders/${name}`;

    try {
      const value = readJson(`${dir}/${name}`);

      if (!isRecord(value)) {
        throw new Error('not a JSON object');
      }

      const def = fixtureGrader(value['grader']);
      const key = graderKey(def);

      if (covered.has(key)) {
        problems.push(`${where}: a second fixture for one grader definition`);
      }

      covered.add(key);
      const [pass] = gradeRun([def], fixtureEvidence(value['pass'], 'pass'));
      const [fail] = gradeRun([def], fixtureEvidence(value['fail'], 'fail'));

      if (pass?.passed !== true) {
        problems.push(`${where}: the pass evidence fails the grader`);
      }

      if (fail?.passed !== false) {
        problems.push(`${where}: the fail evidence passes the grader`);
      }
    } catch (error) {
      problems.push(`${where}: ${message(error)}`);
    }
  }

  return { covered, count: files.length };
}

export function lintCases(repo: string): LintReport {
  const problems: string[] = [];
  const suites = readSuites(repo, problems);
  const cases: LintCase[] = [];
  const owners = new Map<string, string>();

  for (const suite of suites) {
    for (const name of subfolders(suite.dir)) {
      const lintCase = readCase(repo, suite, name, problems);

      if (lintCase === null) {
        continue;
      }

      const owner = owners.get(name);

      if (owner !== undefined) {
        problems.push(`${shown(repo, lintCase.path)}: case ${name} is in two suites (${owner}, ${suite.name})`);
      }

      owners.set(name, suite.name);
      cases.push(lintCase);
    }
  }

  checkTwins(repo, suites, cases, problems);
  const { covered, count: fixtures } = checkFixtures(repo, problems);
  const used = new Map<string, string>();

  for (const lintCase of cases) {
    for (const def of lintCase.graders) {
      const key = graderKey(def);

      if (lintCase.suite.backend !== 'slim' && def.tool?.includes('|') === true) {
        problems.push(
          `${shown(repo, lintCase.path)}: grader ${def.name} names tools ${def.tool}, which only a slim suite can grade`,
        );
      }

      if (lintCase.suite.backend !== 'plugin-eval' && def.target === 'trace') {
        problems.push(
          `${shown(repo, lintCase.path)}: grader ${def.name} targets the trace, which only a plugin-eval suite can grade`,
        );
      }

      if (!used.has(key)) {
        used.set(key, `${shown(repo, lintCase.path)}/graders/${def.name}.md`);
      }
    }
  }

  for (const [key, where] of used) {
    if (!covered.has(key)) {
      problems.push(`${where}: grader ${where.slice(where.lastIndexOf('/') + 1, -3)} has no fixture in evals/fixtures/graders: ${key}`);
    }
  }

  checkFiles(repo, problems);

  return { problems, suites: suites.length, cases: cases.length, graders: used.size, fixtures };
}

// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the lint and exit 0.
// Stryker disable next-line ConditionalExpression: the guard is true only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
// Stryker disable next-line BlockStatement: the block runs only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
if (typeof import.meta.main !== 'boolean') {
  // Stryker disable next-line StringLiteral: the message is thrown only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
  // Stryker disable next-line CallExpression: the throw runs only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
  throw new Error('check-cases.ts needs Node.js >= 22.18.0 (import.meta.main)');
}

if (import.meta.main) {
  const report = lintCases(evalRepo(process.env));

  if (report.problems.length > 0) {
    for (const problem of report.problems) {
      console.log(problem);
    }

    process.exitCode = 1;
  } else {
    console.log(
      `check-cases: OK - ${String(report.suites)} suites, ${String(report.cases)} cases, ${String(report.graders)} grader definitions, ${String(report.fixtures)} fixtures`,
    );
  }
}
