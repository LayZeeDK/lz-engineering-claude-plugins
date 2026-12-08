// Skill-contract check: each doing skill (tddux-red, tddux-tpp, tddux-refactor) has a `## Doing the step` section before its
// `## Decision procedure`, every report line its examples show passes the committed line graders under
// evals/**/graders/, its `## Two modes` Explain-mode bullet carries the hand-off phrase, its Doing section points to that
// bullet and repeats neither the phrase nor "is or means" (in any case), and neither its SKILL.md nor its references
// keep the advise-only stance; tddux-coach exists, links the doing skills' references in place, and holds only ASCII,
// the public contact and short quotes; every
// skill's description fits the skill listing, no skill has a when_to_use key (trigger text belongs in the
// description), and the tddux-refactor and tddux-coach descriptions carry the hand-off phrase.
// Names of people are check-citations.ts's job, from ATTRIBUTION.md.
// Repository-only; nothing here ships with the plugin.
//
//   node tools/evals/check-skills.ts [skill...]   prints one line per problem and exits 1, or the OK line and exits 0;
//                                                  an unknown skill name prints the usage line and exits 2
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { posix } from 'node:path';
import { evalRepo, evalsRoots, readSuite, treeFiles, type Backend } from './cases.ts';
import { emailShaped, graderKey, publicContact } from './check-cases.ts';
import { gradeRun, readGraders, type GraderDef } from './grade.ts';

export interface SkillReport {
  readonly problems: readonly string[];
  readonly skills: number;
  readonly exampleLines: number;
  readonly graders: number;
}

const doingHeading = '## Doing the step';
const procedureHeading = '## Decision procedure';
const modesHeading = '## Two modes';
// The one wording of the hand-off to tddux-coach: its Explain-mode bullet carries it, and its Doing section only points there.
const handOffPhrase = 'as a definition rather than as which one fits the code';
const coachSkill = 'tddux-coach';
const pluginRoot = 'plugins/tddux';
// The skill listing truncates a description past this many characters.
const descriptionCap = 1536;
// A double-quoted run this long reads as a verbatim quote, which the public repo keeps out (check-hygiene.mjs's limit).
const quoteLimit = 120;
// Phrases with which the doing skills told the agent to advise and leave the edit and the test run to the developer.
// Matched lower-case after folding every whitespace run to one space.
const stancePhrases = [
  "show, don't drive",
  "coach, don't drive",
  'run the suite unprompted',
  'run the suite unasked',
  'run tests unasked',
  'the coach questions rather than drives',
  'question vs command intent routing',
  'coach mode',
  'coach-mode',
  'reference mode',
  "never edit the developer's code",
];

// A doing SKILL.md that tells the agent to undo must also forbid undoing through git, which discards the developer's
// uncommitted work. Matched like the stance phrases.
const undoRule = 'never undo through git';

type Kind = 'red' | 'green' | 'refactor';

const backends: readonly Backend[] = ['plugin-eval', 'slim'];

interface DoingSkill {
  readonly skill: string;
  readonly kind: Kind;
  readonly prefix: string;
  readonly next: string;
}

// Each doing skill's step, the prefix of its report line, and the skill that takes the next step.
const doingSkills: readonly DoingSkill[] = [
  { skill: 'tddux-red', kind: 'red', prefix: 'RED: ', next: 'tddux-tpp' },
  { skill: 'tddux-tpp', kind: 'green', prefix: 'GREEN: ', next: 'tddux-refactor' },
  { skill: 'tddux-refactor', kind: 'refactor', prefix: 'REFACTOR: ', next: 'tddux-red' },
];

function textLines(text: string): string[] {
  return text.replaceAll('\r\n', '\n').split('\n');
}

function sectionStarts(lines: readonly string[], heading: string): number[] {
  return lines.flatMap((line, index) => (line.trimEnd() === heading ? [index] : []));
}

// The lines of the first section under the heading, up to the next `## ` heading, or null.
function sectionLines(text: string, heading: string): string[] | null {
  const lines = textLines(text);
  const [start] = sectionStarts(lines, heading);

  if (start === undefined) {
    return null;
  }

  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith('## '));

  return end === -1 ? rest : rest.slice(0, end);
}

// The body of the single `## Doing the step` section, up to the next `## ` heading, or null.
export function doingSection(text: string): string | null {
  return sectionLines(text, doingHeading)?.join('\n') ?? null;
}

function foldSpace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

// The `- Explain mode:` bullet of the `## Two modes` section, up to a blank line, the next bullet or a heading,
// whitespace folded.
export function explainBullet(text: string): string | null {
  const lines = sectionLines(text, modesHeading);

  if (lines === null) {
    return null;
  }

  const start = lines.findIndex((line) => line.startsWith('- Explain mode:'));

  if (start === -1) {
    return null;
  }

  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.trim() === '' || line.startsWith('- ') || line.startsWith('#'));

  return foldSpace([String(lines[start]), ...(end === -1 ? rest : rest.slice(0, end))].join(' '));
}

// The lines between the opening and the closing `---`, or none when the text does not open with a closed frontmatter.
function frontmatterLines(text: string): string[] {
  const [first, ...rest] = textLines(text);
  const end = rest.indexOf('---');

  return rest.slice(0, first === '---' && end !== -1 ? end : 0);
}

// A frontmatter value as the skill listing measures it: a folded block's lines trimmed and joined with single spaces
// (blank lines add nothing), or a one-line value as it stands; null when the key is absent or has no text (a quoted
// empty value included).
export function frontmatterScalar(text: string, key: string): string | null {
  const lines = frontmatterLines(text);
  const start = lines.findIndex((line) => line.startsWith(`${key}:`));
  // An absent key reads as an empty value.
  const value = (lines[start] ?? '').slice(`${key}:`.length).trim();

  if (value === '' || value === '""' || value === "''") {
    return null;
  }

  if (!/^[>|][-+]?$/.test(value)) {
    return value;
  }

  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^\S/.test(line));
  const folded = (end === -1 ? rest : rest.slice(0, end))
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .join(' ');

  return folded === '' ? null : folded;
}

export function skillDescription(text: string): string | null {
  return frontmatterScalar(text, 'description');
}

// The tddux-refactor and tddux-coach descriptions split an explain ask from a pick ask with the same words as the bodies.
function checkDescriptionHandOff(path: string, text: string, problems: string[]): void {
  const description = skillDescription(text);

  if (description !== null && !description.includes(handOffPhrase)) {
    problems.push(`${path}: description lacks the hand-off phrase`);
  }
}

function checkDescription(path: string, text: string, problems: string[]): void {
  const description = skillDescription(text);

  if (frontmatterLines(text).some((line) => /^["']?when_to_use["']?\s*:/.test(line))) {
    problems.push(`${path}: when_to_use is not supported; put trigger text in the description`);
  }

  if (description === null) {
    problems.push(`${path}: no description`);
  } else if (description.length > descriptionCap) {
    problems.push(`${path}: description is ${String(description.length)} chars (cap ${String(descriptionCap)})`);
  }
}

// Every report line (RED:, GREEN: or REFACTOR:) inside the section's fenced `text` blocks.
export function exampleLines(section: string): string[] {
  const found: string[] = [];
  let fence: string | null = null;
  let info: string | undefined;

  for (const line of textLines(section).map((raw) => raw.trim())) {
    const marker = /^(`{3,}|~{3,})\s*(\S*)/.exec(line);

    if (fence === null && marker !== null) {
      fence = String(marker[1]);
      info = marker[2];
    } else if (line === fence) {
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

// A message that starts with a path in the repository, with that path relative to it, for problem lines. The rest of
// the message stays as written: a backslash in it may be text, not a separator.
function shown(repo: string, text: string): string {
  return text.startsWith(`${repo}/`) ? text.slice(repo.length + 1) : text;
}

// The folder's entry names, sorted. A file among them leads nowhere: no file holds a suite.json or a graders folder.
function children(dir: string): string[] {
  // Stryker disable next-line MethodExpression: on Linux Node.js lists a folder through libuv's scandir, which sorts the names (folders made out of name order still came back sorted in CI), and NTFS lists them in name order, so the sort changes nothing a test can see
  return readdirSync(dir).sort();
}

// The committed `<kind>-line` graders of the wanted kinds, by `<kind> <backend>`, one per distinct definition.
function readLineGraders(repo: string, kinds: readonly Kind[], problems: string[]): Map<string, LineGrader[]> {
  const groups = new Map<string, Map<string, LineGrader>>();
  const names = new Set(kinds.map((kind) => `${kind}-line`));
  const roots = kinds.length === 0 ? [] : evalsRoots(repo).filter((dir) => existsSync(dir));

  for (const root of roots) {
    for (const name of children(root).filter((folder) => existsSync(`${root}/${folder}/suite.json`))) {
      try {
        const suite = readSuite(`${root}/${name}`);

        for (const caseName of children(suite.dir)) {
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

function checkStance(repo: string, tree: string, problems: string[]): void {
  for (const path of treeFiles(repo, tree).filter((file) => file.endsWith('.md'))) {
    const folded = readFileSync(`${repo}/${path}`, 'utf8').replace(/\s+/g, ' ').toLowerCase();

    for (const phrase of stancePhrases.filter((candidate) => folded.includes(candidate))) {
      problems.push(`${path}: stance phrase "${phrase}"`);
    }
  }
}

// The form a report line takes when the session has no shell, so the tests did not run.
function isNoShell(line: string): boolean {
  return /\bnot run\b/.test(line);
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

  const stanceTrees = selected.map(({ skill }) => `${pluginRoot}/skills/${skill}`);

  if (selected.length > 0) {
    stanceTrees.push(`${pluginRoot}/references`);
  }

  for (const tree of stanceTrees) {
    checkStance(repo, tree, problems);
  }

  for (const spec of selected) {
    graded += checkDoingSkill(repo, spec, graders, problems);
  }

  const withCoach = only?.includes(coachSkill) ?? true;

  if (withCoach) {
    checkCoach(repo, problems);
  }

  return {
    problems,
    skills: selected.length + (withCoach ? 1 : 0),
    exampleLines: graded,
    graders: [...graders.values()].reduce((sum, group) => sum + group.length, 0),
  };
}

// Checks one doing skill's SKILL.md and gives back how many of its report lines it graded.
function checkDoingSkill(repo: string, spec: DoingSkill, graders: ReadonlyMap<string, readonly LineGrader[]>, problems: string[]): number {
  const { skill, kind, prefix, next } = spec;
  const path = `${pluginRoot}/skills/${skill}/SKILL.md`;

  if (!existsSync(`${repo}/${path}`)) {
    problems.push(`${path}: missing`);

    return 0;
  }

  const text = readFileSync(`${repo}/${path}`, 'utf8');
  const lines = textLines(text);
  const section = doingSection(text);
  checkDescription(path, text, problems);

  if (skill === 'tddux-refactor') {
    checkDescriptionHandOff(path, text, problems);
  }

  const folded = text.replace(/\s+/g, ' ').toLowerCase();

  if (/\b(undo|undoing|undone|revert|roll back)\b/.test(folded) && !folded.includes(undoRule)) {
    problems.push(`${path}: says undo but not "${undoRule}"`);
  }

  const gitUndo = /\bgit (checkout|restore|stash|reset|revert)\b/.exec(folded);

  if (gitUndo !== null) {
    problems.push(`${path}: names "${gitUndo[0]}" outside the ban on undoing through git`);
  }

  lines.forEach((line, index) => {
    if (line.split(coachSkill).some((part) => /coach/i.test(part))) {
      problems.push(`${path}:${String(index + 1)}: coach outside ${coachSkill}: ${line.trim()}`);
    }
  });
  const doingStarts = sectionStarts(lines, doingHeading);
  const [doingStart] = doingStarts;
  const [procedureStart] = sectionStarts(lines, procedureHeading);

  if (doingStarts.length > 1) {
    problems.push(`${path}: ${String(doingStarts.length)} ${doingHeading} sections, expected one`);
  }

  if (procedureStart === undefined) {
    problems.push(`${path}: no ${procedureHeading} heading`);
  }

  if (section === null) {
    problems.push(`${path}: no ${doingHeading} section`);

    return 0;
  }

  // The doing section exists, so doingStart is set.
  if (sectionStarts(lines.slice(0, doingStart), procedureHeading).length > 0) {
    problems.push(`${path}: ${doingHeading} must come before ${procedureHeading}`);
  }

  if (!section.includes(coachSkill)) {
    problems.push(`${path}: ${doingHeading} does not name ${coachSkill}`);
  }

  if (!section.includes(next)) {
    problems.push(`${path}: ${doingHeading} does not name the next skill ${next}`);
  }

  checkHandOff(path, text, section, problems);

  const own = exampleLines(section).filter((candidate) => candidate.startsWith(prefix));

  if (own.every(isNoShell)) {
    problems.push(`${path}: ${doingHeading} shows no shell-form ${prefix.trim()} line`);
  }

  if (!own.some(isNoShell)) {
    problems.push(`${path}: ${doingHeading} shows no no-shell ${prefix.trim()} line (one that says not run)`);
  }

  for (const line of own) {
    gradeLine(path, kind, line, graders, problems);
  }

  return own.length;
}

// The Explain-mode bullet carries the hand-off phrase; the Doing section points to it and, in any case, repeats neither
// the phrase nor "is or means".
function checkHandOff(path: string, text: string, section: string, problems: string[]): void {
  const bullet = explainBullet(text);
  const doing = foldSpace(section);
  const doingLower = doing.toLowerCase();

  if (bullet === null) {
    problems.push(`${path}: ${modesHeading} has no Explain-mode bullet`);
  } else if (!bullet.includes(handOffPhrase)) {
    problems.push(`${path}: Explain-mode bullet lacks the hand-off phrase`);
  }

  if (doingLower.includes(handOffPhrase) || doingLower.includes('is or means')) {
    problems.push(`${path}: ${doingHeading} restates the hand-off rule; point to the Explain-mode bullet`);
  }

  if (!doing.includes('Explain-mode bullet')) {
    problems.push(`${path}: ${doingHeading} does not point to the Explain-mode bullet`);
  }
}

function checkCoach(repo: string, problems: string[]): void {
  const path = `${pluginRoot}/skills/${coachSkill}/SKILL.md`;

  if (!existsSync(`${repo}/${path}`)) {
    problems.push(`${path}: missing`);

    return;
  }

  const text = readFileSync(`${repo}/${path}`, 'utf8');

  if (!frontmatterLines(text).includes(`name: ${coachSkill}`)) {
    problems.push(`${path}: frontmatter name must be ${coachSkill}`);
  }

  checkDescription(path, text, problems);
  checkDescriptionHandOff(path, text, problems);
  const linked = new Set<string>();

  for (const file of treeFiles(repo, `${pluginRoot}/skills/${coachSkill}`)) {
    // latin1 maps each byte to one character, so a byte above 0x7f shows as one.
    textLines(readFileSync(`${repo}/${file}`).toString('latin1')).forEach((line, index) => {
      const where = `${file}:${String(index + 1)}`;

      if (/[^\x00-\x7f]/.test(line)) {
        problems.push(`${where}: non-ASCII byte`);
      }

      if ([...line.matchAll(emailShaped)].some(([token]) => token !== publicContact)) {
        problems.push(`${where}: an email-shaped token other than the public contact`);
      }

      if ([...line.matchAll(/"([^"]*)"/g)].some(([, quoted]) => String(quoted).length >= quoteLimit)) {
        problems.push(`${where}: a double-quoted run of ${String(quoteLimit)} characters or more`);
      }

      if (file.endsWith('.md')) {
        for (const target of resolveLinks(repo, file, line, where, problems)) {
          linked.add(target);
        }
      }
    });
  }

  // The coach links the doing skills' references in place rather than copying them.
  for (const { skill } of doingSkills) {
    const tree = `${pluginRoot}/skills/${skill}/references/`;

    if (![...linked].some((target) => target.startsWith(tree))) {
      problems.push(`${path}: links no file in ${tree}`);
    }
  }
}

// The repository-relative files a line's links name: each `${CLAUDE_PLUGIN_ROOT}/<path>` from the plugin root, and each
// relative Markdown link from the file's folder. A link that leaves the plugin or names no file is a problem.
function resolveLinks(repo: string, file: string, line: string, where: string, problems: string[]): string[] {
  // Each pattern's one group always takes part in a match, so String() only narrows its type.
  const rooted = [...line.matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/([^\s`)'"<>#]+)/g)].map(([link, path]) => ({
    link,
    target: posix.join(pluginRoot, String(path)),
  }));
  const relative = [...line.matchAll(/\]\(([^)\s]+)\)/g)]
    .map(([, link]) => String(link))
    .filter((link) => !link.startsWith('${') && !link.startsWith('#') && !/^[A-Za-z][A-Za-z0-9+.-]*:/.test(link))
    .map((link) => ({ link, target: posix.join(posix.dirname(file), link.replace(/#.*/, '')) }));
  const links = [...rooted, ...relative].map(({ link, target }) => ({
    link,
    target,
    inside: target.startsWith(`${pluginRoot}/`) && existsSync(`${repo}/${target}`) && statSync(`${repo}/${target}`).isFile(),
  }));

  for (const { link } of links.filter(({ inside }) => !inside)) {
    problems.push(`${where}: link ${link} does not resolve to a file in ${pluginRoot}/`);
  }

  return links.filter(({ inside }) => inside).map(({ target }) => target);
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

// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
// Stryker disable next-line ConditionalExpression: the guard is true only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
// Stryker disable next-line BlockStatement: the block runs only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
if (typeof import.meta.main !== 'boolean') {
  // Stryker disable next-line StringLiteral: the message is thrown only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
  // Stryker disable next-line CallExpression: the throw runs only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
  throw new Error('check-skills.ts needs Node.js >= 22.18.0 (import.meta.main)');
}

if (import.meta.main) {
  const names = process.argv.slice(2);
  const known = [...doingSkills.map(({ skill }) => skill), coachSkill];
  const report = names.every((name) => known.includes(name)) ? lintSkills(evalRepo(process.env), names.length > 0 ? names : undefined) : null;

  if (report === null) {
    console.error(`usage: node tools/evals/check-skills.ts [skill...]\n  skills: ${known.join(', ')}; none checks all`);
    process.exitCode = 2;
  } else if (report.problems.length > 0) {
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
