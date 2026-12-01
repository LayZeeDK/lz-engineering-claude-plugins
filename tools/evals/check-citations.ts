// Citation check: the shipped plugin text names practices and cites no source. It reports chapter citations, the
// titles and author names that plugins/lz-tdd/ATTRIBUTION.md lists, author surnames and group labels in any case inside
// paths, code spans, quoted strings and URLs, and stand-ins such as "the book"; ATTRIBUTION.md is the one place credit
// lives. It also reports planning notes, which do not ship either: a `## Sources` heading, a `Source:` line, a link into
// `.planning/`, a planning id such as LAW-02 or D-10, and a phase number. Repository-only; nothing here ships with the
// plugin.
//
//   node tools/evals/check-citations.ts [path...]   scans plugins/lz-tdd, or the named files and folders inside the
//                                                    repository; prints one file:line:column line per citation or
//                                                    planning note and exits 1, or the OK line and exits 0
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { evalRepo, treeFiles } from './cases.ts';

export interface CitationReport {
  readonly problems: readonly string[];
  readonly citations: readonly string[];
  readonly provenance: readonly string[];
  readonly files: number;
}

export interface Concept {
  readonly name: string;
  readonly reason: string;
}

const pluginRoot = 'plugins/lz-tdd';
const attributionPath = `${pluginRoot}/ATTRIBUTION.md`;

// A credited title or name that is also the usual name of a concept the plugin keeps, as a reader would search for
// it, is not a needle. Each entry is a visible decision with its reason.
const conceptNames: readonly Concept[] = [
  { name: 'Transformation Priority Premise', reason: 'the name of the ordering lz-tpp applies; the skill is named for it' },
  { name: 'Test Desiderata', reason: 'the usual name of the list of properties a good test has' },
  { name: 'Test-Driven Development', reason: 'the name of the practice the whole plugin serves' },
];

const chapterCitation = /\bch(?:\.\s?|\s)\d+(?:-\d+)?|\bchapter \d+/gi;

// Planning notes, checked in every file. A planning id is upper-case letters, a hyphen and exactly two digits, so T-1,
// Tier-1, UTF-8 and ES-2015 stay; a phase number counts only capitalized, so "each phase 2 build" stays.
// shortcut: a two-digit name such as UTF-16 would also match; none is in the tree, so list one here if it arrives.
const planningNotes: readonly RegExp[] = [/^## Sources\b/gm, /^Source:/gm, /\.planning\//g, /\b[A-Z]{1,5}-\d{2}\b/g, /\bPhases? \d+(?:-\d+)?/g];

interface Citation {
  readonly line: number;
  readonly column: number;
  readonly citation: string;
}

// The file's matches, left to right, each at the line and column where it starts; a title or name may run across a line
// break and is reported with single spaces. A match inside an earlier, longer one (the surname inside a full name) is
// the same mention and is dropped.
function matches(text: string, patterns: readonly RegExp[]): Citation[] {
  const lineStarts = [0, ...[...text.matchAll(/\n/g)].map(({ index }) => index + 1)];
  const found = patterns
    .flatMap((pattern) => [...text.matchAll(pattern)])
    .sort((left, right) => left.index - right.index || right[0].length - left[0].length);
  let end = 0;

  return found.flatMap((match) => {
    if (match.index < end) {
      return [];
    }

    end = match.index + match[0].length;
    const line = lineStarts.findLastIndex((start) => start <= match.index);

    return [{ line: line + 1, column: match.index - (lineStarts[line] ?? 0) + 1, citation: match[0].replace(/\s+/g, ' ') }];
  });
}

interface Credit {
  readonly authors: readonly string[];
  readonly titles: readonly string[];
}

const unreadable: Credit = { authors: [], titles: [] };

function names(list: string): string[] {
  return list
    .replace(/ et al\.$/, '')
    .split(/, | and /)
    .filter((name) => name !== '');
}

// A book: "Ash and Rowe, _Title: A Subtitle_, 2nd edition (2001)."
function bookCredit(item: string): Credit {
  const end = item.indexOf(', _');

  if (end < 0) {
    return unreadable;
  }

  return { authors: names(item.slice(0, end)), titles: [...item.slice(end).matchAll(/_([^_]+)_/g)].map(([, title = '']) => title) };
}

// A talk or article: "Ash: First Title (2010); Second Title; a description of untitled work." A work that starts with a
// lower-case word describes rather than names, and so does ", a video series" after a title.
function workCredit(item: string): Credit {
  const end = item.indexOf(': ');

  if (end < 0) {
    return unreadable;
  }

  const titles = item
    .slice(end + 2)
    .split('; ')
    .map((work) => work.trim())
    .filter((work) => !/^[a-z]/.test(work))
    .map((work) => work.replace(/, [a-z].*$/, '').replace(/^(.+?)(?: \(\d{4}\))?\.?$/, '$1'));

  return { authors: names(item.slice(0, end)), titles };
}

const creditSections: ReadonlyMap<string, (item: string) => Credit> = new Map([
  ['Books', bookCredit],
  ['Talks, interviews and podcasts', workCredit],
  ['Articles', workCredit],
]);
// Lists tools and links, not works, so it holds no title or author.
const otherSections: ReadonlySet<string> = new Set(['Technical references']);

interface Entry {
  readonly line: number;
  text: string;
}

// The non-blank lines with their line numbers, each wrapped list item joined onto one line. A nested list item stays its
// own entry, so the strict parse reports it.
function entries(text: string): Entry[] {
  const found: Entry[] = [];

  for (const [index, line] of text.replace(/\r\n?/g, '\n').split('\n').entries()) {
    const last = found.at(-1);

    if (last?.text.startsWith('- ') === true && /^ {2,}(?!- )\S/.test(line)) {
      last.text += ` ${line.trim()}`;
    } else if (line.trim() !== '') {
      found.push({ line: index + 1, text: line });
    }
  }

  return found;
}

// Every credit in the credit sections. The grammar is strict, because a line it cannot read would silently leave its
// titles and names out of the scan: each list item must yield an author and a title, and an unknown heading, a missing
// credit section or an empty one is a problem.
function readCredits(text: string): { credits: Credit[]; problems: string[] } {
  const credits: Credit[] = [];
  const problems: string[] = [];
  const counts = new Map<string, number>();
  let section = '';
  let read: ((item: string) => Credit) | undefined;

  for (const { line, text: entry } of entries(text)) {
    const heading = /^## (.*)$/.exec(entry)?.[1];

    if (heading !== undefined) {
      section = heading;
      read = creditSections.get(heading);

      if (read !== undefined) {
        counts.set(heading, 0);
      } else if (!otherSections.has(heading)) {
        problems.push(`${attributionPath}:${String(line)}: unknown heading "${heading}"`);
      }

      continue;
    }

    if (read === undefined) {
      continue;
    }

    counts.set(section, (counts.get(section) ?? 0) + 1);
    const credit = entry.startsWith('- ') ? read(entry.slice(2)) : unreadable;

    if (credit.authors.length === 0 || credit.titles.length === 0) {
      problems.push(`${attributionPath}:${String(line)}: unreadable credit ${JSON.stringify(entry)}`);
    } else {
      credits.push(credit);
    }
  }

  for (const name of creditSections.keys()) {
    const count = counts.get(name);

    if (count === undefined) {
      problems.push(`${attributionPath}: no "## ${name}" heading`);
    } else if (count === 0) {
      problems.push(`${attributionPath}: no credit under "## ${name}"`);
    }
  }

  return { credits, problems };
}

const subtitleSeparator = /: |, /;

// A title as written and, for "Title: A Subtitle" or "Title, A Subtitle", the short title; a "The" title also without
// "The". A one-word form such as "Boundaries" is a plain word in the plugin's prose, so only forms of two words or more
// count.
function titleForms(title: string): string[] {
  const short = title.split(subtitleSeparator)[0] ?? title;
  const forms = short === title ? [title] : [title, short];

  return forms.flatMap((form) => (form.startsWith('The ') ? [form, form.slice(4)] : [form])).filter((form) => /\s/.test(form));
}

export interface Needles {
  readonly titles: readonly string[];
  readonly authors: readonly string[];
  readonly problems: readonly string[];
}

// The titles and names ATTRIBUTION.md credits, less the allowlisted concepts, and every line it could not read.
export function creditNeedles(text: string, concepts: readonly Concept[] = conceptNames): Needles {
  const { credits, problems } = readCredits(text);
  const kept = new Set(concepts.map(({ name }) => name));
  const notConcept = (needle: string): boolean => !kept.has(needle.replace(/^The /, ''));

  return {
    titles: [...new Set(credits.flatMap(({ titles }) => titles.flatMap(titleForms)).filter(notConcept))],
    authors: [...new Set(credits.flatMap(({ authors }) => authors).filter(notConcept))],
    problems,
  };
}

// Forms that stand in for a source without naming it, so ATTRIBUTION.md cannot list them: pronouns and "the book"
// phrases in any case, group labels and acronyms in prose only as written (a lower-case "gof" belongs to the token
// rules), and the hyphenated labels and the blog host in any case.
const pronounAndPhraseStandIns = /\b(?:she|hers?|he|his|him|himself|the (?:book|talk|article|essay|post|chapter|blog|authors?))\b/gi;
const labelStandIns = /\b(?:GoF|Gang of Four|GOOS|POODR|Uncle Bob)\b/g;
const joinedLabelStandIns = /(?<![a-z0-9])(?:gang-of-four|uncle-bob|cleancoder)(?![a-z0-9])/gi;
// Group labels that name a source as a folder or file name, as in "gof-catalog".
const pathLabels: readonly string[] = ['gof', 'goos', 'poodr'];

function surname(name: string): string {
  return name.split(' ').at(-1) ?? name;
}

// A title or name becomes a regex only as its literal text, its words apart by any whitespace, a line break included.
function phrase(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll(' ', '\\s+');
}

// Letters and digits, not \w, so "_Title_" in underscore italics still matches.
function wholeWords(source: string, flags = 'g'): RegExp {
  return new RegExp(`(?<![A-Za-z0-9])${source}(?![A-Za-z0-9])`, flags);
}

// A title matches with its closing ?, . or ! optional, and "Title: A Subtitle" also as "Title a subtitle". A form of
// three words or more matches in any case; a two-word form such as "Clean Code" or "Design Patterns" is also an
// ordinary phrase in lower case, so it matches only as written.
function titlePattern(title: string): RegExp {
  const bare = title.replace(/[?.!]$/, '');
  const separator = subtitleSeparator.exec(bare);
  const source =
    separator === null ? phrase(bare) : `${phrase(bare.slice(0, separator.index))}[:,]?${phrase(bare.slice(separator.index + 1))}`;
  const closing = bare === title ? '' : `${phrase(title.slice(-1))}?`;

  return wholeWords(`${source}${closing}`, bare.split(' ').length >= 3 ? 'gi' : 'g');
}

// A surname or group label is a token in any case where it is joined to the text around it: after a link target's
// "](", a slash, a hyphen, an underscore, a dot or a quote, or before a hyphen, a slash, an underscore, a file extension
// or a quote, as in "ash-notes.md", "../ash/", "gof / ash" and a JSON "ash"; inside a code span; or anywhere in a URL,
// as in "example.org/joash".
function tokenPatterns(needles: readonly string[]): RegExp[] {
  const any = `(?:${needles.map(phrase).join('|')})`;

  return [
    new RegExp(`(?:(?<=\\]\\(|[-/_."]|/ )${any}(?![a-z0-9])|(?<![a-z0-9])${any}(?=[-/_"]|\\s/|\\.[a-z]))`, 'gi'),
    new RegExp(`(?<![a-z0-9])${any}(?![a-z0-9])(?<=^(?:[^\`\\n]*\`[^\`\\n]*\`)*[^\`\\n]*\`[^\`\\n]*)(?=[^\`\\n]*\`)`, 'gim'),
    new RegExp(`${any}(?<=[a-z]://[^\\s)>\\]"]*)`, 'gi'),
  ];
}

function needlePatterns(titles: readonly string[], authors: readonly string[]): RegExp[] {
  const surnames = [...new Set(authors.map(surname))];
  const prose = [...new Set([...authors, ...surnames])].map((name) => wholeWords(phrase(name)));

  return [
    chapterCitation,
    pronounAndPhraseStandIns,
    labelStandIns,
    joinedLabelStandIns,
    ...titles.map(titlePattern),
    ...prose,
    ...tokenPatterns([...surnames, ...pathLabels]),
  ];
}

// The text a user reads, found by walking a folder: the Markdown and the plugin manifest.
const shippedText = /(?:^|\/)(?:[^/]+\.md|plugin\.json)$/;
const insideDependencies = /(?:^|\/)node_modules\//;

function scannedFiles(repo: string, trees: readonly string[]): string[] {
  const files = trees.flatMap((tree) =>
    statSync(`${repo}/${tree}`).isFile()
      ? [tree]
      : treeFiles(repo, tree).filter((file) => shippedText.test(file) && !insideDependencies.test(file)),
  );

  return [...new Set(files)].sort();
}

// Scans plugins/lz-tdd, or the named repository-relative files and folders, against the credits in ATTRIBUTION.md.
export function lintCitations(repo: string, trees: readonly string[] = [pluginRoot], concepts: readonly Concept[] = conceptNames): CitationReport {
  const missing = trees.filter((tree) => !existsSync(`${repo}/${tree}`));

  if (missing.length > 0) {
    return { problems: missing.map((tree) => `${tree}: no such file or folder`), citations: [], provenance: [], files: 0 };
  }

  const files = scannedFiles(repo, trees);

  if (files.length === 0) {
    return { problems: [`no file to scan under ${trees.join(', ')}`], citations: [], provenance: [], files: 0 };
  }

  const needles = creditNeedles(readFileSync(`${repo}/${attributionPath}`, 'utf8'), concepts);

  if (needles.problems.length > 0) {
    return { problems: needles.problems, citations: [], provenance: [], files: files.length };
  }

  const patterns = needlePatterns(needles.titles, needles.authors);
  const texts = files.map((file) => ({ file, text: readFileSync(`${repo}/${file}`, 'utf8') }));
  const located = (file: string, found: readonly Citation[]): string[] =>
    found.map(({ line, column, citation }) => `${file}:${String(line)}:${String(column)}: ${citation}`);

  return {
    problems: [],
    citations: texts.flatMap(({ file, text }) => located(file, matches(text, file === attributionPath ? [chapterCitation] : patterns))),
    provenance: texts.flatMap(({ file, text }) => located(file, matches(text, planningNotes))),
    files: files.length,
  };
}

// Stryker disable all: command-line entry; check-citations.test.ts calls lintCitations in-process
// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
if (typeof import.meta.main !== 'boolean') {
  throw new Error('check-citations.ts needs Node.js >= 22.18.0 (import.meta.main)');
}

if (import.meta.main) {
  const repo = evalRepo(process.env);
  const trees = process.argv.slice(2).map((path) => relative(repo, resolve(path)).replaceAll('\\', '/'));
  const outside = trees.filter((tree) => tree === '' || tree.startsWith('..') || isAbsolute(tree));

  if (outside.length > 0) {
    console.error(`usage: node tools/evals/check-citations.ts [path...]\n  paths inside ${repo}; outside: ${outside.join(', ')}`);
    process.exitCode = 2;
  } else {
    const report = lintCitations(repo, trees.length > 0 ? trees : undefined);

    for (const line of [...report.problems, ...report.citations, ...report.provenance]) {
      console.log(line);
    }

    if (report.problems.length > 0) {
      console.log(`[ERROR] ${String(report.problems.length)} problem(s) above; no citation was checked`);
      process.exitCode = 1;
    } else if (report.citations.length > 0 || report.provenance.length > 0) {
      if (report.citations.length > 0) {
        console.log(`[ERROR] ${String(report.citations.length)} citation(s); name the practice instead and credit the work in ATTRIBUTION.md`);
      }

      if (report.provenance.length > 0) {
        console.log(`[ERROR] ${String(report.provenance.length)} planning note(s); shipped text carries no Sources section, Source: line, .planning/ link, planning id or phase number`);
      }

      process.exitCode = 1;
    } else {
      console.log(`[OK] no citations in ${String(report.files)} files`);
    }
  }
}
// Stryker restore all
