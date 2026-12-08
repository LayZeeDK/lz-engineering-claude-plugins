// Old-name guard: no file in the repository carries the old plugin, skill or marketplace names. It scans every file
// git lists as tracked or as untracked and not ignored, symlinks left out, and checks each path and each line.
//
// Needles: the word lz in any case followed by a hyphen, an underscore or a word boundary (lz-red, LZ_EVAL_REPO, the
// bare word), and a camel-case lz or Lz followed by an uppercase letter (lzTdd, runLzRed). SRI integrity tokens
// (sha512- and its siblings followed by base64) are blanked first, so a lockfile's hashes never hit.
// Known limit: a glued lowercase form, letters right after lz with no boundary, is not policed.
//
// The exceptions list below is the only place an allowed old name is declared; each entry names its rule and why.
//
//   node tools/evals/check-names.ts   prints one path:line:column line per old name, or path: path for a path, and
//                                     exits 1, or the OK line and exits 0
import { spawnSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { evalRepo } from './cases.ts';

export interface NamesReport {
  readonly ok: boolean;
  readonly hits: readonly string[];
  readonly files: number;
}

interface Hit {
  readonly file: string;
  // 1-based; 0 for a hit in the path.
  readonly line: number;
  // The hit as the report prints it.
  readonly shown: string;
  // The line from the hit to its end, as the file holds it.
  readonly rest: string;
  readonly lines: readonly string[];
}

interface Exception {
  readonly name: string;
  readonly reason: string;
  readonly allows: (hit: Hit) => boolean;
}

// The keys of the top-level renames map of a marketplace manifest; none when the file does not parse or renames is no map.
function renamedFrom(lines: readonly string[]): readonly string[] {
  let renames: unknown;

  try {
    const manifest: unknown = JSON.parse(lines.join('\n'));
    renames = typeof manifest === 'object' && manifest !== null && 'renames' in manifest ? manifest.renames : undefined;
  } catch {
    // Not JSON, so no renames map.
  }

  return Object.keys(typeof renames === 'object' && renames !== null ? renames : {});
}

// A hit that sits as a whole JSON key, "name": , and that key is one of the renames.
function isRenamesKey({ file, rest, lines }: Hit): boolean {
  const key = /^([^"]+)"\s*:/.exec(rest)?.[1];

  return file === '.claude-plugin/marketplace.json' && key !== undefined && renamedFrom(lines).includes(key);
}

function isPublishedTag({ rest }: Hit): boolean {
  return /^lz-tdd(?:@|%40)0\.0\.[12](?!\w|\.\d)/.test(rest);
}

function isReleasedChangelog({ file, line, lines }: Hit): boolean {
  const released = lines.findIndex((text) => /^## \[lz-tdd@0\.0\.[12]\]/.test(text));

  return file === 'CHANGELOG.md' && released !== -1 && line > released;
}

function isReadmeMigration({ file, line, lines }: Hit): boolean {
  const start = lines.findIndex((text) => text.trimEnd() === '## Moving an existing install');
  const next = lines.findIndex((text, index) => index > start && text.startsWith('## '));

  // line counts from 1 and start from 0, so the heading line counts too; it holds no old name.
  return file === 'README.md' && start !== -1 && line > start && (next === -1 || line <= next);
}

function isExternalRepo({ rest }: Hit): boolean {
  return /^(?:lz-node-test|lz-oop|lz-advisor-claude-plugins)(?![\w-])/.test(rest);
}

function isHistory({ file }: Hit): boolean {
  return file.startsWith('.planning/') || file.startsWith('evals/results/');
}

function isOwnFile({ file }: Hit): boolean {
  return file === 'tools/evals/check-names.ts' || file === 'tools/evals/check-names.test.ts';
}

export const exceptions: readonly Exception[] = [
  { name: 'renames-key', reason: 'the marketplace renames map must name the old plugin to move existing installs', allows: isRenamesKey },
  { name: 'published-tags', reason: 'the 0.0.1 and 0.0.2 release tags were published under the old name', allows: isPublishedTag },
  { name: 'changelog-released', reason: 'released changelog sections describe what shipped under the old names', allows: isReleasedChangelog },
  { name: 'readme-migration', reason: 'existing users must type the old registration to move their install', allows: isReadmeMigration },
  { name: 'external-repos', reason: 'other repositories Lars owns keep their names (Lars 2026-12-07, Q4)', allows: isExternalRepo },
  { name: 'history', reason: 'planning history and recorded eval results stay frozen (Lars, Q1 option A)', allows: isHistory },
  { name: 'own-files', reason: 'the guard and its test spell the needles', allows: isOwnFile },
];

// The word lz in any case, the start of a camel-case word (lzTdd, LzTdd) and a camel hump inside one (runLzRed), each
// with the rest of its token for the report, ending on a word character so a sentence's full stop stays out. A word
// starts after a non-alphanumeric or after a backslash escape letter (\nlz-red in a string, \blz-red in a regex).
const needle = /(?:(?:(?<![A-Za-z0-9])|(?<=\\[A-Za-z]))(?:[lL][zZ](?![A-Za-z0-9])|[lL]z(?=[A-Z]))|(?<=[a-z0-9])Lz(?=[A-Z]))(?:[\w@%.-]*\w)?/g;

// A lockfile's integrity value is base64, which can spell the needle by chance.
const integrity = /\bsha(?:1|256|384|512)-[A-Za-z0-9+/]+=*/g;

function listed(repo: string): string[] {
  const result = spawnSync('git', ['-C', repo, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    encoding: 'utf8',
    // Stryker disable next-line MuirProteusJsNumericLiteral: a factor one higher or lower moves the 256 MiB output limit by less than 1 MiB, and no file list git prints comes near it
    maxBuffer: 256 * 1024 * 1024,
    // Stryker disable next-line BooleanLiteral: windowsHide only hides a console window on Windows; git's status and output are the same
    windowsHide: true,
  });

  if (result.status !== 0) {
    throw new Error(`git ls-files failed in ${repo}: ${result.stderr}`);
  }

  // A symlink (the tracked planning link), a file deleted from the working tree and the empty name after the last NUL
  // (the repository folder itself) are not scanned.
  return result.stdout.split('\0').filter((file) => lstatSync(`${repo}/${file}`, { throwIfNoEntry: false })?.isFile() === true);
}

function hitsIn(file: string, text: string): Hit[] {
  const lines = text.split('\n');
  // Each name in the path is judged on its own, as on a line; lintNames reports the path once.
  const pathHits = [...file.matchAll(needle)].map(({ index: at }) => ({
    file,
    // Stryker disable next-line MuirProteusJsNumericLiteral: only the CHANGELOG.md and README.md exceptions read a hit's line, and neither path holds an old name
    line: 0,
    shown: `${file}: path`,
    rest: file.slice(at),
    lines,
  }));
  const lineHits = lines.flatMap((line, index) =>
    // Blanked to spaces, not removed, so a later hit on the line keeps its column.
    [...line.replace(integrity, (token) => ' '.repeat(token.length)).matchAll(needle)].map(({ 0: token, index: at }) => ({
      file,
      line: index + 1,
      shown: `${file}:${String(index + 1)}:${String(at + 1)}: ${token}`,
      rest: line.slice(at),
      lines,
    })),
  );

  return [...pathHits, ...lineHits];
}

// Scans the repository for old names outside the exceptions.
export function lintNames(repo: string): NamesReport {
  const files = listed(repo);
  const shownHits = files
    // latin1 maps each byte to one character, so columns count bytes and no file fails to decode.
    .flatMap((file) => hitsIn(file, readFileSync(`${repo}/${file}`).toString('latin1')))
    .filter((hit) => !exceptions.some(({ allows }) => allows(hit)))
    .map(({ shown }) => shown);
  // A path with several old names shows as one path line.
  const hits = [...new Set(shownHits)];

  return { ok: hits.length === 0, hits, files: files.length };
}

// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
// Stryker disable next-line ConditionalExpression: the guard is true only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
// Stryker disable next-line BlockStatement: the block runs only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
if (typeof import.meta.main !== 'boolean') {
  // Stryker disable next-line StringLiteral: the message is thrown only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
  // Stryker disable next-line CallExpression: the throw runs only below Node.js 22.18.0, which cannot load this file's tests (engines ^22.18.0 || ^24.11.0 || ^26.13.0)
  throw new Error('check-names.ts needs Node.js >= 22.18.0 (import.meta.main)');
}

if (import.meta.main) {
  const report = lintNames(evalRepo(process.env));

  for (const line of report.hits) {
    console.log(line);
  }

  if (report.ok) {
    console.log(`check-names: OK (${String(report.files)} files)`);
  } else {
    console.log(`[ERROR] check-names: ${String(report.hits.length)} old name(s) in ${String(report.files)} files scanned`);
    process.exitCode = 1;
  }
}
