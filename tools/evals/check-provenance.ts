// Provenance check: the shipped plugin text carries no planning notes. It reports a `## Sources` heading, a `Source:`
// line, a link into `.planning/`, a planning id such as LAW-02, D-10, WR-01 or T-23-01, and a phase number.
// Repository-only; nothing here ships with the plugin.
//
//   node tools/evals/check-provenance.ts   scans plugins/lz-tdd; prints one file:line:column line per planning note
//                                          and exits 1, or the OK line and exits 0
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { evalRepo } from './cases.ts';
import { type Hit, located, matches, pluginRoot, scannedFiles } from './shipped-text.ts';

export interface ProvenanceReport {
  readonly problems: readonly string[];
  readonly notes: readonly string[];
  readonly files: number;
}

const requirementsPath = '.planning/REQUIREMENTS.md';
const milestonesPath = '.planning/milestones';

// Ids the planning workflow writes without defining them in a requirements file: decisions and review findings.
const workflowPrefixes: readonly string[] = ['D', 'WR', 'CR', 'IN', 'IM'];

function idPrefixes(text: string): string[] {
  return [...text.matchAll(/\*\*([A-Z]+)-\d{2}\b/g)].map(([, prefix = '']) => prefix);
}

interface Prefixes {
  readonly problems: readonly string[];
  readonly prefixes: readonly string[];
}

// The prefixes of the requirement ids that the current and the archived requirements files define in bold, as in
// "**LAW-01**:" or "**LAW-01:**". Read at check time, so a new milestone's prefixes need no edit here and an archived
// milestone's ids stay covered.
function planningIdPrefixes(repo: string): Prefixes {
  const archived = existsSync(`${repo}/${milestonesPath}`)
    ? readdirSync(`${repo}/${milestonesPath}`).filter((name) => name.endsWith('-REQUIREMENTS.md'))
    : [];
  const archivedPrefixes = archived.flatMap((name) => idPrefixes(readFileSync(`${repo}/${milestonesPath}/${name}`, 'utf8')));
  // The planning workflow removes the current file between milestones, so only one that exists must define ids.
  const hasCurrent = existsSync(`${repo}/${requirementsPath}`);
  const current = hasCurrent ? idPrefixes(readFileSync(`${repo}/${requirementsPath}`, 'utf8')) : [];

  if (hasCurrent && current.length === 0) {
    return { problems: [`${requirementsPath}: no requirement id such as **LAW-01** in it`], prefixes: [] };
  }

  const prefixes = [...new Set([...current, ...archivedPrefixes])];

  if (prefixes.length === 0) {
    return { problems: [`no requirement id such as **LAW-01** in ${requirementsPath} or ${milestonesPath}/*-REQUIREMENTS.md`], prefixes };
  }

  return { problems: [], prefixes };
}

interface Unfenced {
  readonly text: string;
  readonly unclosedLine: number | undefined;
}

// The text with every fenced code block, its fence lines included, blanked to spaces, so line and column numbers stay,
// and the line of a fence still open at the end of the file. A block opens with three or more backticks or tildes,
// indented up to three spaces; a backtick run followed by another backtick on its line is an inline code span. It closes
// with a run of the same character at least as long, at any indent, since a fence inside a list item is indented with
// the item and the item is not tracked.
function outsideFences(text: string): Unfenced {
  let fence = '';
  let openedAt = 0;

  const blanked = text.replace(/^.*$/gm, (line, offset: number) => {
    if (fence === '') {
      fence = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/.exec(line)?.[1] ?? '';
      openedAt = offset;

      return fence === '' ? line : ' '.repeat(line.length);
    }

    if (/^\s*(`{3,}|~{3,})\s*$/.exec(line)?.[1]?.startsWith(fence) === true) {
      fence = '';
    }

    return ' '.repeat(line.length);
  });

  return { text: blanked, unclosedLine: fence === '' ? undefined : text.slice(0, openedAt).split('\n').length };
}

interface NotePatterns {
  readonly anywhere: readonly RegExp[];
  readonly outsideCode: readonly RegExp[];
}

// A link into the planning folder counts anywhere, sample code included; the other notes count outside fenced code
// only, where a heading is a heading and an id is not sample data. A planning id is a requirement or workflow prefix, a
// hyphen and exactly two digits, so UTF-16 and ES-2015 stay, or a threat id such as T-23-01. A phase number counts only
// capitalized, so "each phase 2 build" stays, and not at the start of a heading, where "### Phase 1: write the test"
// names a step of the page. A Sources or Source heading counts at any level when nothing but a parenthetical or a colon
// follows the word, so "### Sources and sinks" stays. A Source: or Sources: label counts at the start of a line, in bold,
// after list markers or a quote marker, and as "Source tags:", whatever follows it, since a tier-only note such as
// "Source: owned" names nothing else to catch.
function planningNotes(prefixes: readonly string[]): NotePatterns {
  const id = new RegExp(`\\b(?:(?:${[...prefixes, ...workflowPrefixes].join('|')})-\\d{2}|T-\\d{2}-\\d{2})\\b`, 'g');
  const phase = /(?<!^ {0,3}#{1,6}[ \t]+)\bPhases? \d+(?:-\d+)?/gm;
  const sourcesHeading = /(?<=^ {0,3})#{1,6}[ \t]+Sources?(?=[ \t]*(?:[(:]|$))/gim;
  const sourceLabel = /(?<=^[ \t]*(?:(?:[-*+>]|\d+[.)])[ \t]+)*)(?:\*\*|__)?Sources?(?:[ \t]+tags?)?(?:\*\*|__)?:/gim;

  return { anywhere: [/\.planning\//g], outsideCode: [sourcesHeading, sourceLabel, id, phase] };
}

interface FileNotes {
  readonly hits: readonly Hit[];
  readonly unclosedLine: number | undefined;
}

function notesIn(text: string, { anywhere, outsideCode }: NotePatterns): FileNotes {
  const unfenced = outsideFences(text);
  const hits = [...matches(text, anywhere), ...matches(unfenced.text, outsideCode)].sort(
    (left, right) => left.line - right.line || left.column - right.column,
  );

  return { hits, unclosedLine: unfenced.unclosedLine };
}

// Scans plugins/lz-tdd for planning notes. Every problem report counts no file, since no planning note was checked.
export function lintProvenance(repo: string): ProvenanceReport {
  const scanned = scannedFiles(repo, [pluginRoot]);

  if (scanned.problems.length > 0) {
    return { problems: scanned.problems, notes: [], files: 0 };
  }

  const { problems, prefixes } = planningIdPrefixes(repo);

  if (problems.length > 0) {
    return { problems, notes: [], files: 0 };
  }

  const patterns = planningNotes(prefixes);
  const found = scanned.files.map((file) => ({ file, ...notesIn(readFileSync(`${repo}/${file}`, 'utf8'), patterns) }));
  const unclosed = found.flatMap(({ file, unclosedLine }) =>
    unclosedLine === undefined ? [] : [`${file}:${String(unclosedLine)}: code fence not closed; the rest of the file was not scanned`],
  );

  if (unclosed.length > 0) {
    return { problems: unclosed, notes: [], files: 0 };
  }

  return { problems: [], notes: found.flatMap(({ file, hits }) => located(file, hits)), files: scanned.files.length };
}

// Stryker disable all: command-line entry; check-provenance.test.ts calls lintProvenance in-process
// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
if (typeof import.meta.main !== 'boolean') {
  throw new Error('check-provenance.ts needs Node.js >= 22.18.0 (import.meta.main)');
}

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
