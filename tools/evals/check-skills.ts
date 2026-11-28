// Skill-contract check: each doing skill (lz-red, lz-tpp, lz-refactor) has a `## Doing the step` section before its
// `## Decision procedure`, and every report line its examples show passes the committed line graders under
// evals/**/graders/. Repository-only; nothing here ships with the plugin.
//
//   node tools/evals/check-skills.ts [skill...]   prints one line per problem and exits 1, or the OK line and exits 0
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { evalRepo, evalsRoots, readSuite, type Backend } from './cases.ts';
import { graderKey } from './check-cases.ts';
import { gradeRun, readGraders, type GraderDef } from './grade.ts';

export interface SkillReport {
  readonly problems: readonly string[];
  readonly skills: number;
  readonly exampleLines: number;
  readonly graders: number;
}

const doingHeading = '## Doing the step';
const procedureHeading = '## Decision procedure';
const coachSkill = 'lz-tdd-coach';

type Kind = 'red' | 'green' | 'refactor';

const backends: readonly Backend[] = ['plugin-eval', 'slim'];

// Each doing skill's step, the prefix of its report line, and the skill that takes the next step.
const doingSkills: readonly { readonly skill: string; readonly kind: Kind; readonly prefix: string; readonly next: string }[] = [
  { skill: 'lz-red', kind: 'red', prefix: 'RED: ', next: 'lz-tpp' },
  { skill: 'lz-tpp', kind: 'green', prefix: 'GREEN: ', next: 'lz-refactor' },
  { skill: 'lz-refactor', kind: 'refactor', prefix: 'REFACTOR: ', next: 'lz-red' },
];

function textLines(text: string): string[] {
  return text.replaceAll('\r\n', '\n').split('\n');
}

function sectionStarts(lines: readonly string[], heading: string): number[] {
  return lines.flatMap((line, index) => (line.trimEnd() === heading ? [index] : []));
}

// The body of the single `## Doing the step` section, up to the next `## ` heading, or null.
export function doingSection(text: string): string | null {
  const lines = textLines(text);
  const [start] = sectionStarts(lines, doingHeading);

  if (start === undefined) {
    return null;
  }

  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith('## '));

  return (end === -1 ? rest : rest.slice(0, end)).join('\n');
}

// Every report line (RED:, GREEN: or REFACTOR:) inside the section's fenced `text` blocks.
export function exampleLines(section: string): string[] {
  const found: string[] = [];
  let fence: string | null = null;
  let info = '';

  for (const line of textLines(section).map((raw) => raw.trim())) {
    const marker = /^(`{3,}|~{3,})\s*(\S*)/.exec(line);

    if (fence === null && marker !== null) {
      fence = marker[1] ?? '';
      info = marker[2] ?? '';
    } else if (fence !== null && line === fence) {
      fence = null;
    } else if (fence !== null && info === 'text' && /^(RED|GREEN|REFACTOR): /.test(line)) {
      found.push(line);
    }
  }

  return found;
}

interface LineGrader {
  readonly def: GraderDef;
  readonly source: string;
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// A path relative to the repository, with forward slashes, for problem lines.
function shown(repo: string, path: string): string {
  const normal = path.replaceAll('\\', '/');

  return normal.startsWith(`${repo}/`) ? normal.slice(repo.length + 1) : normal;
}

function subfolders(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

// The committed `<kind>-line` graders of the wanted kinds, by `<kind> <backend>`, one per distinct definition.
function readLineGraders(repo: string, kinds: readonly Kind[], problems: string[]): Map<string, LineGrader[]> {
  const groups = new Map<string, Map<string, LineGrader>>();
  const names = new Set(kinds.map((kind) => `${kind}-line`));

  for (const root of evalsRoots(repo).filter((dir) => existsSync(dir))) {
    for (const name of subfolders(root).filter((folder) => existsSync(`${root}/${folder}/suite.json`))) {
      try {
        const suite = readSuite(`${root}/${name}`);

        for (const caseName of subfolders(suite.dir)) {
          for (const def of readGraders(`${suite.dir}/${caseName}`).filter((candidate) => names.has(candidate.name))) {
            const group = `${def.name.slice(0, -'-line'.length)} ${suite.backend}`;
            const unique = groups.get(group) ?? new Map<string, LineGrader>();
            const key = graderKey(def);

            if (!unique.has(key)) {
              unique.set(key, { def, source: `${suite.name}/${caseName}` });
            }

            groups.set(group, unique);
          }
        }
      } catch (error) {
        problems.push(shown(repo, message(error)));
      }
    }
  }

  return new Map([...groups].map(([group, unique]) => [group, [...unique.values()]]));
}

// The form a report line takes when the session has no shell, so the tests did not run.
function isNoShell(line: string): boolean {
  return line.includes('not run');
}

function passes(def: GraderDef, line: string): boolean {
  return gradeRun([def], { calls: [], lastMessage: line })[0]?.passed === true;
}

export function lintSkills(repo: string, only?: readonly string[]): SkillReport {
  const problems: string[] = [];
  const selected = doingSkills.filter(({ skill }) => only?.includes(skill) ?? true);
  const graders = readLineGraders(
    repo,
    selected.map(({ kind }) => kind),
    problems,
  );
  let graded = 0;

  for (const { kind } of selected) {
    for (const backend of backends.filter((candidate) => !graders.has(`${kind} ${candidate}`))) {
      problems.push(`no ${kind}-line grader for backend ${backend}`);
    }
  }

  for (const { skill, kind, prefix, next } of selected) {
    const path = `plugins/lz-tdd/skills/${skill}/SKILL.md`;

    if (!existsSync(`${repo}/${path}`)) {
      problems.push(`${path}: missing`);
      continue;
    }

    const text = readFileSync(`${repo}/${path}`, 'utf8');
    const lines = textLines(text);
    const section = doingSection(text);
    const [doingStart] = sectionStarts(lines, doingHeading);
    const [procedureStart] = sectionStarts(lines, procedureHeading);

    if (procedureStart === undefined) {
      problems.push(`${path}: no ${procedureHeading} heading`);
    }

    if (section === null) {
      problems.push(`${path}: no ${doingHeading} section`);
      continue;
    }

    if (doingStart !== undefined && procedureStart !== undefined && doingStart > procedureStart) {
      problems.push(`${path}: ${doingHeading} must come before ${procedureHeading}`);
    }

    if (!section.includes(coachSkill)) {
      problems.push(`${path}: ${doingHeading} does not name ${coachSkill}`);
    }

    if (!section.includes(next)) {
      problems.push(`${path}: ${doingHeading} does not name the next skill ${next}`);
    }

    const own = exampleLines(section).filter((candidate) => candidate.startsWith(prefix));
    graded += own.length;

    if (own.every(isNoShell)) {
      problems.push(`${path}: ${doingHeading} shows no shell-form ${prefix.trim()} line`);
    }

    if (!own.some(isNoShell)) {
      problems.push(`${path}: ${doingHeading} shows no no-shell ${prefix.trim()} line (one that says not run)`);
    }

    for (const line of own) {
      gradeLine(path, kind, line, graders, problems);
    }
  }

  return {
    problems,
    skills: selected.length,
    exampleLines: graded,
    graders: [...graders.values()].reduce((sum, group) => sum + group.length, 0),
  };
}

// A no-shell line is graded by the plugin-eval graders only. RED and GREEN no-shell lines must pass them; a no-shell
// REFACTOR line must fail them, because the refactor-line grader scores only runs with a shell.
function gradeLine(path: string, kind: Kind, line: string, graders: ReadonlyMap<string, readonly LineGrader[]>, problems: string[]): void {
  const noShell = isNoShell(line);
  const mustFail = noShell && kind === 'refactor';

  for (const backend of noShell ? (['plugin-eval'] as const) : backends) {
    for (const { def, source } of graders.get(`${kind} ${backend}`) ?? []) {
      const passed = passes(def, line);

      if (mustFail && passed) {
        problems.push(`${path}: "${line}" passes ${def.name}.md from ${source}, but a no-shell REFACTOR line must not claim green`);
      } else if (!mustFail && !passed) {
        problems.push(`${path}: "${line}" fails ${def.name}.md from ${source}`);
      }
    }
  }
}

// Stryker disable all: command-line entry; check-skills.test.ts calls lintSkills in-process
// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
if (typeof import.meta.main !== 'boolean') {
  throw new Error('check-skills.ts needs Node.js >= 22.18.0 (import.meta.main)');
}

if (import.meta.main) {
  const report = lintSkills(evalRepo(process.env));

  if (report.problems.length > 0) {
    for (const problem of report.problems) {
      console.log(problem);
    }

    process.exitCode = 1;
  } else {
    console.log(
      `check-skills: OK - ${String(report.skills)} skills, ${String(report.exampleLines)} example lines, ${String(report.graders)} grader definitions`,
    );
  }
}
// Stryker restore all
