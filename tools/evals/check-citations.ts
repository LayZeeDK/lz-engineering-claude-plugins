// Citation check: the shipped plugin text names practices and cites no source. It reports chapter citations, the
// titles and author names that plugins/tddux/ATTRIBUTION.md lists, author surnames and group labels in any case inside
// paths, code spans, quoted strings and URLs, and stand-ins such as "the book"; ATTRIBUTION.md is the one place credit
// lives. Repository-only; nothing here ships with the plugin.
//
//   node tools/evals/check-citations.ts [path...]   scans plugins/tddux, or the named files and folders inside the
//                                                    repository; prints one file:line:column line per citation and
//                                                    exits 1, or the OK line and exits 0
import { readFileSync } from 'node:fs';
import { posix, win32 } from 'node:path';
import { evalRepo } from './cases.ts';
import { located, matches, pluginRoot, scannedFiles } from './shipped-text.ts';

export interface CitationReport {
  readonly problems: readonly string[];
  readonly citations: readonly string[];
  readonly files: number;
}

export interface Concept {
  readonly name: string;
  readonly reason: string;
}

const attributionPath = `${pluginRoot}/ATTRIBUTION.md`;

// A credited title or name that is also the usual name of a concept the plugin keeps, as a reader would search for
// it, is not a needle. Each entry is a visible decision with its reason.
export const conceptNames: readonly Concept[] = [
  { name: 'Transformation Priority Premise', reason: 'the name of the ordering tddux-tpp applies; the skill is named for it' },
  { name: 'Test Desiderata', reason: 'the usual name of the list of properties a good test has' },
  { name: 'Test-Driven Development', reason: 'the name of the practice the whole plugin serves' },
];

const chapterCitation = /\bch(?:\.\s?|\s)\d+(?:-\d+)?|\bchapter \d+/gi;

interface Credit {
  readonly authors: readonly string[];
  readonly titles: readonly string[];
}

function names(list: string): string[] {
  return list
    .replace(/ et al\.$/, '')
    .split(/, | and /)
    .filter((name) => name !== '');
}

// A book: "Ash and Rowe, _Title: A Subtitle_, 2nd edition (2001)." Without ", _" there is no title: the search for one
// starts at the last character.
function bookCredit(item: string): Credit {
  const end = item.indexOf(', _');

  return { authors: names(item.slice(0, end)), titles: [...item.slice(end).matchAll(/_([^_]+)_/g)].map(([, title]) => String(title)) };
}

const authorSeparator = ': ';

// A talk or article: "Ash: First Title (2010); Second Title; a description of untitled work." A work that starts with a
// lower-case word describes rather than names, and so does ", a video series" after a title.
function workCredit(item: string): Credit | undefined {
  const end = item.indexOf(authorSeparator);

  if (end === -1) {
    return undefined;
  }

  const titles = item
    .slice(end + authorSeparator.length)
    .split('; ')
    .map((work) => work.trim())
    .filter((work) => !/^[a-z]/.test(work))
    .map((work) => work.replace(/, [a-z].*/, '').replace(/(.+?)(?: \(\d{4}\))?\.?$/, '$1'));

  return { authors: names(item.slice(0, end)), titles };
}

const creditSections: ReadonlyMap<string, (item: string) => Credit | undefined> = new Map([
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
  // The credit sections found, and those with an entry under them.
  const found = new Set<string>();
  const filled = new Set<string>();
  let section: { readonly name: string; readonly read: (item: string) => Credit | undefined } | undefined;

  for (const { line, text: entry } of entries(text)) {
    const heading = /^## (.*)/.exec(entry)?.[1];

    if (heading !== undefined) {
      const read = creditSections.get(heading);
      section = read === undefined ? undefined : { name: heading, read };

      if (read !== undefined) {
        found.add(heading);
      } else if (!otherSections.has(heading)) {
        problems.push(`${attributionPath}:${String(line)}: unknown heading "${heading}"`);
      }

      continue;
    }

    if (section === undefined) {
      continue;
    }

    filled.add(section.name);
    const credit = entry.startsWith('- ') ? section.read(entry.slice(2)) : undefined;

    if (credit === undefined || credit.authors.length === 0 || credit.titles.length === 0) {
      problems.push(`${attributionPath}:${String(line)}: unreadable credit ${JSON.stringify(entry)}`);
    } else {
      credits.push(credit);
    }
  }

  for (const name of creditSections.keys()) {
    if (!found.has(name)) {
      problems.push(`${attributionPath}: no "## ${name}" heading`);
    } else if (!filled.has(name)) {
      problems.push(`${attributionPath}: no credit under "## ${name}"`);
    }
  }

  return { credits, problems };
}

const subtitleSeparator = /: |, /;

// A title as written and, for "Title: A Subtitle" or "Title, A Subtitle", the short title; for a short title "Words of
// Something", the words before " of ", as in "99 Bottles", when two or more stay after a leading "The"; and a "The" title
// also without "The". A one-word form such as "Boundaries" is a plain word in the plugin's prose, so only forms of two
// words or more count.
function titleForms(title: string): string[] {
  const short = title.split(subtitleSeparator)[0] ?? title;
  const beforeOf = short.split(' of ')[0] ?? short;
  const forms = [...new Set([title, short, ...(/^The \S+$/.test(beforeOf) ? [] : [beforeOf])])];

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
// phrases in any case, group labels and the readers' abbreviations of credited books in prose only as written (a
// lower-case "gof" belongs to the token rules), and the hyphenated labels and the blog host in any case. ATTRIBUTION.md
// lists each book by its full title, and an abbreviation such as TDDbE or xUTP is a convention, not the title's
// initials, so the abbreviations are listed here.
// A phrase joined by a hyphen, as in "the post-refactor run", and the author of a test or of code are ordinary prose.
const pronounAndPhraseStandIns =
  /\b(?:she|hers?|he|his|him|himself|the (?:book|talk|article|essay|post|chapter|blog)(?!-)|the authors?(?! of (?:the|an?|this|that|each|every) (?:tests?|code|changes?|commits?|functions?|class(?:es)?|methods?|modules?)\b))\b/gi;
const labelStandIns = /\b(?:GoF|Gang of Four|GOOS|POODR|Uncle Bob|TDD[bB]E|TDD [bB]y Example|WELC|[xX]UTP)\b/g;
const joinedLabelStandIns = /(?<![a-z0-9])(?:gang-of-four|uncle-bob|cleancoder)(?![a-z0-9])/gi;
// Group labels and abbreviations that name a source as a folder or file name, as in "gof-catalog".
const pathLabels: readonly string[] = ['gof', 'goos', 'poodr', 'tddbe', 'welc', 'xutp'];

export interface OrdinaryWord {
  readonly token: string;
  readonly reason: string;
}

// A credited surname that is also an ordinary word counts as a token only inside a path, so "wake-up", `wake()` and
// "northwind" stay; the full name, the surname as written and in all caps in prose, and a path holding it still count.
// Each entry is a visible decision with its reason.
export const ordinaryWords: readonly OrdinaryWord[] = [
  { token: 'wake', reason: 'an ordinary word, as in "wake-up" and a `wake()` call' },
  { token: 'north', reason: 'an ordinary word, as in a "north-south" split' },
  { token: 'helm', reason: 'an ordinary word, and the name of a deployment tool a code span may hold' },
];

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
// or a quote, as in "ash-notes.md", "../ash/", "gof / ash" and a JSON "ash"; inside a code span, a backtick run of any
// length opening it; or anywhere in a URL, as in "example.org/joash".
// shortcut: a span is found by the parity of backtick runs, so a span holding a shorter run (``a ` b``) misreads the
// rest of its line; parse spans as CommonMark does when shipped text uses that form.
function tokenPatterns(needles: readonly string[]): RegExp[] {
  const any = `(?:${needles.map(phrase).join('|')})`;
  const run = '`+(?!`)';

  return [
    new RegExp(`(?:(?<=\\]\\(|[-/_."]|/ )${any}(?![a-z0-9])|(?<![a-z0-9])${any}(?=[-/_"]|\\s/|\\.[a-z]))`, 'gi'),
    new RegExp(
      `(?<![a-z0-9])${any}(?![a-z0-9])(?<=^(?:[^\`\\n]*${run}[^\`\\n]*${run})*[^\`\\n]*${run}[^\`\\n]*)(?=[^\`\\n]*\`)`,
      'gim',
    ),
    new RegExp(`${any}(?<=[a-z]://[^\\s)>\\]"]*)`, 'gi'),
  ];
}

// An ordinary-word surname is a token only as a whole path segment: after a link target's "](" or a slash, or before a
// slash or a file name ending in .md or .json, as in "refs/wake-notes.md" and "north.md".
function pathTokenPatterns(needles: readonly string[]): RegExp[] {
  if (needles.length === 0) {
    return [];
  }

  const any = `(?:${needles.map(phrase).join('|')})`;

  return [new RegExp(`(?:(?<=\\]\\(|/)${any}(?![a-z0-9])|(?<![a-z0-9])${any}(?=(?:[-_.][a-z0-9]+)*(?:\\.(?:md|json)\\b|/)))`, 'gi')];
}

function needlePatterns(titles: readonly string[], authors: readonly string[]): RegExp[] {
  const surnames = [...new Set(authors.map(surname))];
  const prose = [...new Set([...authors, ...surnames].flatMap((name) => [name, name.toUpperCase()]))].map((name) => wholeWords(phrase(name)));
  const ordinary = new Set(ordinaryWords.map(({ token }) => token));
  const tokens = [...surnames, ...pathLabels];

  return [
    chapterCitation,
    pronounAndPhraseStandIns,
    labelStandIns,
    joinedLabelStandIns,
    ...titles.map(titlePattern),
    ...prose,
    ...tokenPatterns(tokens.filter((token) => !ordinary.has(token.toLowerCase()))),
    ...pathTokenPatterns(tokens.filter((token) => ordinary.has(token.toLowerCase()))),
  ];
}

// Scans plugins/tddux, or the named repository-relative files and folders, against the credits in ATTRIBUTION.md.
export function lintCitations(repo: string, trees: readonly string[] = [pluginRoot], concepts: readonly Concept[] = conceptNames): CitationReport {
  const { problems, files } = scannedFiles(repo, trees);

  if (problems.length > 0) {
    return { problems, citations: [], files: 0 };
  }

  const needles = creditNeedles(readFileSync(`${repo}/${attributionPath}`, 'utf8'), concepts);

  if (needles.problems.length > 0) {
    return { problems: needles.problems, citations: [], files: 0 };
  }

  const patterns = needlePatterns(needles.titles, needles.authors);
  const citations = files.flatMap((file) =>
    located(file, matches(readFileSync(`${repo}/${file}`, 'utf8'), file === attributionPath ? [chapterCitation] : patterns)),
  );

  return { problems: [], citations, files: files.length };
}

export interface ArgumentTrees {
  readonly trees: readonly string[];
  readonly outside: readonly string[];
}

// The command-line paths as repository-relative trees, and those that name the repository itself or lie outside it. The
// platform is a parameter so a test on Linux also checks a Windows path on another drive, which relative() keeps absolute.
export function argumentTrees(repo: string, paths: readonly string[], platform: NodeJS.Platform): ArgumentTrees {
  const path = platform === 'win32' ? win32 : posix;
  const trees = paths.map((arg) => path.relative(repo, path.resolve(arg)).split(path.sep).join('/'));

  return { trees, outside: trees.filter((tree) => tree === '' || tree.startsWith('..') || path.isAbsolute(tree)) };
}

// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
// Stryker disable next-line ConditionalExpression: the guard is true only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
// Stryker disable next-line BlockStatement: the block runs only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
if (typeof import.meta.main !== 'boolean') {
  // Stryker disable next-line StringLiteral: the message is thrown only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
  // Stryker disable next-line CallExpression: the throw runs only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
  throw new Error('check-citations.ts needs Node.js >= 22.18.0 (import.meta.main)');
}

if (import.meta.main) {
  const repo = evalRepo(process.env);
  const { trees, outside } = argumentTrees(repo, process.argv.slice(2), process.platform);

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
