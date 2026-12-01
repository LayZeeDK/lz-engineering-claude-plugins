// Citation check: the shipped plugin text names practices and cites no source. It reports chapter citations, the
// titles and author names that plugins/lz-tdd/ATTRIBUTION.md lists, author surnames inside link targets and plugin
// paths, and stand-ins such as "the book"; ATTRIBUTION.md is the one place credit lives. Repository-only; nothing
// here ships with the plugin.
//
//   node tools/evals/check-citations.ts <path...>   prints one file:line:column line per citation and exits 1, or
//                                                    the OK line and exits 0
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

export interface Citation {
  line: number;
  column: number;
  citation: string;
}

export function chapterCitations(text: string): Citation[] {
  return text.split('\n').flatMap((lineText, index) =>
    [...lineText.matchAll(/\bCh\.\s?\d+(?:-\d+)?|\b[Cc]hapter \d+/g)].map((match) => ({
      line: index + 1,
      column: match.index + 1,
      citation: match[0],
    })),
  );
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

// A one-word title such as "Boundaries" is a plain word in the plugin's prose, so only titles of two words or more
// count.
export function attributedTitles(text: string): string[] {
  return text
    .replace(/\n {2,}/g, ' ')
    .split('\n')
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
  return text.split('\n').flatMap((line) => {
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

export function sourceMentions(text: string, titles: readonly string[], authors: readonly string[]): Citation[] {
  const surnames = authors.map((name) => literal(surname(name)));
  const names = [...titles, ...authors].map(literal);
  const prose = [...names, ...surnames].map((needle) => new RegExp(`(?<![\\w])${needle}(?![\\w])`, 'g'));
  // Inside a Markdown link target or a ${CLAUDE_PLUGIN_ROOT} path a surname is a path token in any case, as in
  // "ash-notes.md".
  const inPaths = surnames.map(
    (needle) => new RegExp(`(?<=(?:\\]\\(|\\$\\{CLAUDE_PLUGIN_ROOT\\})[^\\s)]*)(?<![a-z])${needle}(?![a-z])`, 'gi'),
  );

  return matches(text, [pronounAndPhraseStandIns, labelStandIns, ...prose, ...inPaths]);
}

function byPosition(left: Citation, right: Citation): number {
  return left.line - right.line || left.column - right.column;
}

function filesIn(path: string): string[] {
  if (!statSync(path).isDirectory()) {
    return [path];
  }

  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(path, entry.name).replaceAll('\\', '/');

    if (entry.isDirectory()) {
      return filesIn(entryPath);
    }

    return [entryPath];
  });
}

export function main(paths: readonly string[], print: (line: string) => void): number {
  const files = paths.flatMap(filesIn);
  const attribution = files.find((file) => basename(file) === 'ATTRIBUTION.md');
  const credits = attribution === undefined ? '' : readFileSync(attribution, 'utf8');
  const titles = attributedTitles(credits);
  const authors = attributedAuthors(credits);
  let count = 0;

  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const found = file === attribution ? chapterCitations(text) : [...chapterCitations(text), ...sourceMentions(text, titles, authors)];

    for (const { line, column, citation } of found.sort(byPosition)) {
      print(`${file}:${String(line)}:${String(column)}: ${citation}`);
      count++;
    }
  }

  if (count > 0) {
    print(`[ERROR] ${String(count)} citation(s); name the practice instead and credit the work in ATTRIBUTION.md`);

    return 1;
  }

  print('[OK] no citations');

  return 0;
}

// Stryker disable all: command-line entry; check-citations.test.ts calls main in-process
// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
if (typeof import.meta.main !== 'boolean') {
  throw new Error('check-citations.ts needs Node.js >= 22.18.0 (import.meta.main)');
}

if (import.meta.main) {
  process.exitCode = main(process.argv.slice(2), (line) => {
    console.log(line);
  });
}
