// Citation check: the shipped plugin text names practices and cites no source. It reports chapter citations, the
// titles and author names that plugins/lz-tdd/ATTRIBUTION.md lists, author surnames inside link targets and plugin
// paths, and stand-ins such as "the book"; ATTRIBUTION.md is the one place credit lives. Repository-only; nothing
// here ships with the plugin.
//
//   node tools/evals/check-citations.ts [path...]   scans plugins/lz-tdd, or the named files and folders inside the
//                                                    repository; prints one file:line:column line per citation and
//                                                    exits 1, or the OK line and exits 0
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { evalRepo, treeFiles } from './cases.ts';

export interface CitationReport {
  readonly problems: readonly string[];
  readonly citations: readonly string[];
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

const chapterCitation = /\bCh\.\s?\d+(?:-\d+)?|\b[Cc]hapter \d+/g;

interface Citation {
  readonly line: number;
  readonly column: number;
  readonly citation: string;
}

// Each line's matches, left to right; a match inside an earlier, longer one (the surname inside a full name) is the
// same mention and is dropped.
function matches(text: string, patterns: readonly RegExp[]): Citation[] {
  return text.split('\n').flatMap((lineText, index) => {
    const found = patterns
      .flatMap((pattern) => [...lineText.matchAll(pattern)])
      .sort((left, right) => left.index - right.index || right[0].length - left[0].length);
    let end = 0;

    return found.flatMap((match) => {
      if (match.index < end) {
        return [];
      }

      end = match.index + match[0].length;

      return [{ line: index + 1, column: match.index + 1, citation: match[0] }];
    });
  });
}

interface Credit {
  readonly authors: readonly string[];
  readonly titles: readonly string[];
}

const unreadable: Credit = { authors: [], titles: [] };

function names(list: string): string[] {
  return list.split(/, | and /).filter((name) => name !== '');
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

// The non-blank lines with their line numbers, each wrapped list item joined onto one line.
function entries(text: string): Entry[] {
  const found: Entry[] = [];

  for (const [index, line] of text.replace(/\r\n?/g, '\n').split('\n').entries()) {
    const last = found.at(-1);

    if (last?.text.startsWith('- ') === true && /^ {2,}\S/.test(line)) {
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

// A title as written and, for "Title: A Subtitle", the short title; a "The" title also without "The". A one-word form
// such as "Boundaries" is a plain word in the plugin's prose, so only forms of two words or more count.
function titleForms(title: string): string[] {
  const short = title.split(': ')[0] ?? title;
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
// phrases in any case, and group labels and acronyms only as written (a lower-case "gof" belongs to the path rule).
const pronounAndPhraseStandIns = /\b(?:she|hers?|he|his|him|himself|the (?:book|talk|article|essay|post|chapter|blog|authors?))\b/gi;
const labelStandIns = /\b(?:GoF|Gang of Four|GOOS|POODR|Uncle Bob)\b/g;
// Group labels that name a source as a folder or file name, as in "gof-catalog".
const pathLabels: readonly string[] = ['gof', 'goos', 'poodr'];

function surname(name: string): string {
  return name.split(' ').at(-1) ?? name;
}

// A title or name becomes a regex only as its literal text.
function literal(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function wholeWords(source: string, flags = 'g'): RegExp {
  return new RegExp(`(?<![\\w])${source}(?![\\w])`, flags);
}

// "Title: A Subtitle" is also written "Title a subtitle" or "Title by Subtitle", so its full form matches in any case
// with the colon optional.
function titlePattern(title: string): RegExp {
  const [short = title, ...subtitle] = title.split(': ');

  if (subtitle.length === 0) {
    return wholeWords(literal(title));
  }

  return wholeWords(`${literal(short)}:?${literal(` ${subtitle.join(': ')}`)}`, 'gi');
}

function needlePatterns(titles: readonly string[], authors: readonly string[]): RegExp[] {
  const surnames = [...new Set(authors.map(surname))];
  const prose = [...new Set([...authors, ...surnames])].map((name) => wholeWords(literal(name)));
  // Inside a Markdown link target or a ${CLAUDE_PLUGIN_ROOT} path a surname or a group label is a path token in any
  // case, as in "ash-notes.md".
  const inPaths = [...surnames, ...pathLabels].map(literal).map(
    (needle) => new RegExp(`(?<=(?:\\]\\(|\\$\\{CLAUDE_PLUGIN_ROOT\\})[^\\s)]*)(?<![a-z])${needle}(?![a-z])`, 'gi'),
  );

  return [chapterCitation, pronounAndPhraseStandIns, labelStandIns, ...titles.map(titlePattern), ...prose, ...inPaths];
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
    return { problems: missing.map((tree) => `${tree}: no such file or folder`), citations: [], files: 0 };
  }

  const files = scannedFiles(repo, trees);

  if (files.length === 0) {
    return { problems: [`no file to scan under ${trees.join(', ')}`], citations: [], files: 0 };
  }

  const needles = creditNeedles(readFileSync(`${repo}/${attributionPath}`, 'utf8'), concepts);

  if (needles.problems.length > 0) {
    return { problems: needles.problems, citations: [], files: files.length };
  }

  const patterns = needlePatterns(needles.titles, needles.authors);
  const citations = files.flatMap((file) =>
    matches(readFileSync(`${repo}/${file}`, 'utf8'), file === attributionPath ? [chapterCitation] : patterns).map(
      ({ line, column, citation }) => `${file}:${String(line)}:${String(column)}: ${citation}`,
    ),
  );

  return { problems: [], citations, files: files.length };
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

    for (const line of [...report.problems, ...report.citations]) {
      console.log(line);
    }

    if (report.problems.length > 0) {
      console.log(`[ERROR] ${String(report.problems.length)} problem(s) above; no citation was checked`);
      process.exitCode = 1;
    } else if (report.citations.length > 0) {
      console.log(`[ERROR] ${String(report.citations.length)} citation(s); name the practice instead and credit the work in ATTRIBUTION.md`);
      process.exitCode = 1;
    } else {
      console.log(`[OK] no citations in ${String(report.files)} files`);
    }
  }
}
// Stryker restore all
