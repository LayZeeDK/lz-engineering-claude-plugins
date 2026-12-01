// Provenance check: the shipped plugin text carries no planning notes. It reports a `## Sources` heading, a `Source:`
// line, a link into `.planning/`, a planning id such as LAW-02 or D-10, and a phase number. Repository-only; nothing
// here ships with the plugin.
//
//   node tools/evals/check-provenance.ts   scans plugins/lz-tdd; prints one file:line:column line per planning note
//                                          and exits 1, or the OK line and exits 0
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { evalRepo } from './cases.ts';
import { type Citation, located, matches, pluginRoot, scannedFiles } from './check-citations.ts';

export interface ProvenanceReport {
  readonly problems: readonly string[];
  readonly notes: readonly string[];
  readonly files: number;
}

const requirementsPath = '.planning/REQUIREMENTS.md';
const milestonesPath = '.planning/milestones';

function readIfPresent(path: string): string {
  return existsSync(path) ? readFileSync(path, 'utf8') : '';
}

// The prefixes of the requirement ids that the current and the archived requirements files define, as in
// "**LAW-01**:". Read at check time, so a new milestone's prefixes need no edit here and an archived milestone's ids
// stay covered.
function planningIdPrefixes(repo: string): string[] {
  const archived = existsSync(`${repo}/${milestonesPath}`)
    ? readdirSync(`${repo}/${milestonesPath}`).filter((name) => name.endsWith('-REQUIREMENTS.md'))
    : [];
  const texts = [requirementsPath, ...archived.map((name) => `${milestonesPath}/${name}`)].map((path) => readIfPresent(`${repo}/${path}`));
  const prefixes = texts.flatMap((text) => [...text.matchAll(/\*\*([A-Z]+)-\d{2}\*\*/g)].map(([, prefix = '']) => prefix));

  return [...new Set(prefixes)];
}

// The text with every fenced code block, its fence lines included, blanked to spaces, so line and column numbers stay.
// A block opens with three or more backticks or tildes and closes with a run of the same character at least as long;
// an unclosed block runs to the end of the file, as in CommonMark.
function outsideFences(text: string): string {
  let fence = '';

  return text.replace(/^.*$/gm, (line) => {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];

    if (fence === '') {
      fence = marker ?? '';

      return fence === '' ? line : ' '.repeat(line.length);
    }

    if (marker?.startsWith(fence) === true && line.trim() === marker) {
      fence = '';
    }

    return ' '.repeat(line.length);
  });
}

// A link into the planning folder counts anywhere, sample code included; the other notes count outside fenced code
// only, where a heading is a heading and an id is not sample data. A planning id is a requirement prefix or D (a
// decision), a hyphen and exactly two digits, so UTF-16 and ES-2015 stay. A phase number counts only capitalized, so
// "each phase 2 build" stays, and not at the start of a heading, where "### Phase 1: write the test" names a step of
// the page.
function planningNotes(prefixes: readonly string[]): { anywhere: RegExp[]; outsideCode: RegExp[] } {
  const id = new RegExp(`\\b(?:${[...prefixes, 'D'].join('|')})-\\d{2}\\b`, 'g');
  const phase = /(?<!^ {0,3}#{1,6}[ \t]+)\bPhases? \d+(?:-\d+)?/gm;

  return { anywhere: [/\.planning\//g], outsideCode: [/(?<=^ {0,3})##[ \t]+Sources\b/gm, /^Source:/gm, id, phase] };
}

function notesIn(text: string, { anywhere, outsideCode }: ReturnType<typeof planningNotes>): Citation[] {
  return [...matches(text, anywhere), ...matches(outsideFences(text), outsideCode)].sort(
    (left, right) => left.line - right.line || left.column - right.column,
  );
}

// Scans plugins/lz-tdd, or the named repository-relative files and folders, for planning notes.
export function lintProvenance(repo: string, trees: readonly string[] = [pluginRoot]): ProvenanceReport {
  const { problems, files } = scannedFiles(repo, trees);

  if (problems.length > 0) {
    return { problems, notes: [], files: 0 };
  }

  const prefixes = planningIdPrefixes(repo);

  if (prefixes.length === 0) {
    return {
      problems: [`${requirementsPath}: no requirement id such as **LAW-01** in it or in ${milestonesPath}/*-REQUIREMENTS.md`],
      notes: [],
      files: files.length,
    };
  }

  const patterns = planningNotes(prefixes);
  const notes = files.flatMap((file) => located(file, notesIn(readFileSync(`${repo}/${file}`, 'utf8'), patterns)));

  return { problems: [], notes, files: files.length };
}

// Stryker disable all: command-line entry; check-provenance.test.ts calls lintProvenance in-process. The Node.js version
// guard for import.meta.main runs in check-citations.ts when it is imported above.
if (import.meta.main) {
  const report = lintProvenance(evalRepo(process.env));

  for (const line of [...report.problems, ...report.notes]) {
    console.log(line);
  }

  if (report.problems.length > 0) {
    console.log(`[ERROR] ${String(report.problems.length)} problem(s) above; no planning note was checked`);
    process.exitCode = 1;
  } else if (report.notes.length > 0) {
    console.log(
      `[ERROR] ${String(report.notes.length)} planning note(s); shipped text carries no Sources section, Source: line, .planning/ link, planning id or phase number`,
    );
    process.exitCode = 1;
  } else {
    console.log(`[OK] no planning notes in ${String(report.files)} files`);
  }
}
// Stryker restore all
