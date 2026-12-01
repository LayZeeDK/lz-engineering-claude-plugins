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

const creditSections: ReadonlySet<string> = new Set(['Books', 'Talks, interviews and podcasts', 'Articles']);

// The lines of the sections that credit works, each wrapped list item joined onto one line; the Technical references
// section lists tools and links, not works, so it holds no title or author.
function creditLines(text: string): string[] {
  let inCredits = false;

  return text
    .replace(/\n {2,}/g, ' ')
    .split('\n')
    .filter((line) => {
      const heading = /^## (.+)$/.exec(line)?.[1];

      if (heading !== undefined) {
        inCredits = creditSections.has(heading);
      }

      return inCredits;
    });
}

// A one-word title such as "Boundaries" is a plain word in the plugin's prose, so only titles of two words or more
// count.
export function attributedTitles(text: string): string[] {
  return creditLines(text)
    .flatMap((line) => {
      const books = italicTitles(line);

      if (books.length > 0) {
        return books;
      }

      return datedTitles(line);
    })
    .map((title) => title.trim())
    .filter((title) => /\s/.test(title));
}

// Titles set in italics, such as _Two Words: A Subtitle_, without their subtitle.
function italicTitles(line: string): string[] {
  return [...line.matchAll(/_([^_]+)_/g)].map(([, title = '']) => title.replace(/:.*/, ''));
}

// Titles followed by a year, listed after the author's colon and separated by semicolons.
function datedTitles(line: string): string[] {
  const works = line.slice(line.indexOf(': ') + 2).split('; ');

  return works.flatMap((work) => /(.+) \(\d{4}\)\.?$/.exec(work.trim())?.[1] ?? []);
}

// The names before a book's italic title, as in "Ash, Rowe and Vale, _Title_", or before the colon of a talk or
// article line, as in "Ash: Title (2010)".
export function attributedAuthors(text: string): string[] {
  return creditLines(text).flatMap((line) => {
    const book = line.indexOf(', _');
    const end = book < 0 ? line.indexOf(': ') : book;

    if (!line.startsWith('- ') || end < 0) {
      return [];
    }

    return line.slice(2, end).split(/, | and /);
  });
}

// Forms that stand in for a source without naming it, so ATTRIBUTION.md cannot list them: pronouns and "the book"
// phrases in any case, and group labels and acronyms only as written (a lower-case "gof" belongs to the path rule).
const pronounAndPhraseStandIns = /\b(?:she|hers?|he|his|him|himself|the (?:book|talk|article|essay|post|authors?))\b/gi;
const labelStandIns = /\b(?:GoF|Gang of Four|GOOS|POODR|Uncle Bob)\b/g;

function surname(name: string): string {
  return name.split(' ').at(-1) ?? name;
}

// A title or name becomes a regex only as its literal text.
function literal(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function needlePatterns(titles: readonly string[], authors: readonly string[]): RegExp[] {
  const surnames = authors.map((name) => literal(surname(name)));
  const names = [...titles, ...authors].map(literal);
  const prose = [...new Set([...names, ...surnames])].map((needle) => new RegExp(`(?<![\\w])${needle}(?![\\w])`, 'g'));
  // Inside a Markdown link target or a ${CLAUDE_PLUGIN_ROOT} path a surname is a path token in any case, as in
  // "ash-notes.md".
  const inPaths = [...new Set(surnames)].map(
    (needle) => new RegExp(`(?<=(?:\\]\\(|\\$\\{CLAUDE_PLUGIN_ROOT\\})[^\\s)]*)(?<![a-z])${needle}(?![a-z])`, 'gi'),
  );

  return [chapterCitation, pronounAndPhraseStandIns, labelStandIns, ...prose, ...inPaths];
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

  const credits = readFileSync(`${repo}/${attributionPath}`, 'utf8');
  const kept = new Set(concepts.map(({ name }) => name));
  const notConcept = (needle: string): boolean => !kept.has(needle.replace(/^The /, ''));
  const patterns = needlePatterns(attributedTitles(credits).filter(notConcept), attributedAuthors(credits).filter(notConcept));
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
