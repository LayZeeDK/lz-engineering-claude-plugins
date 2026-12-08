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
  readonly column: number;
  readonly token: string;
  // The line from the hit to its end, as the file holds it.
  readonly rest: string;
  readonly lines: readonly string[];
}

interface Exception {
  readonly name: string;
  readonly reason: string;
  readonly allows: (hit: Hit) => boolean;
}

const exceptions: readonly Exception[] = [];

// The word lz in any case, the start of a camel-case word (lzTdd, LzTdd) and a camel hump inside one (runLzRed), each
// with the rest of its token for the report, ending on a word character so a sentence's full stop stays out.
const needle = /(?:(?<![A-Za-z0-9])[lL][zZ](?![A-Za-z0-9])|(?<![A-Za-z0-9])[lL]z(?=[A-Z])|(?<=[a-z0-9])Lz(?=[A-Z]))(?:[\w@%.-]*\w)?/g;

// A lockfile's integrity value is base64, which can spell the needle by chance.
const integrity = /\bsha(?:1|256|384|512)-[A-Za-z0-9+/]+=*/g;

function listed(repo: string): string[] {
  const result = spawnSync('git', ['-C', repo, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    windowsHide: true,
  });

  if (result.status !== 0) {
    throw new Error(`git ls-files failed in ${repo}: ${result.stderr}`);
  }

  // A symlink (the tracked planning link) and a file deleted from the working tree are not scanned.
  return result.stdout
    .split('\0')
    .filter((file) => file !== '' && lstatSync(`${repo}/${file}`, { throwIfNoEntry: false })?.isFile() === true);
}

function hitsIn(file: string, text: string): Hit[] {
  const lines = text.split('\n');
  const pathHits = [...file.matchAll(needle)].slice(0, 1).map(([token]) => ({ file, line: 0, column: 0, token, rest: file, lines }));
  const lineHits = lines.flatMap((line, index) =>
    // Blanked to spaces, not removed, so a later hit on the line keeps its column.
    [...line.replace(integrity, (token) => ' '.repeat(token.length)).matchAll(needle)].map(({ 0: token, index: at }) => ({
      file,
      line: index + 1,
      column: at + 1,
      token,
      rest: line.slice(at),
      lines,
    })),
  );

  return [...pathHits, ...lineHits];
}

function shown({ file, line, column, token }: Hit): string {
  return line === 0 ? `${file}: path` : `${file}:${String(line)}:${String(column)}: ${token}`;
}

// Scans the repository for old names outside the exceptions.
export function lintNames(repo: string): NamesReport {
  const files = listed(repo);
  const hits = files
    // latin1 maps each byte to one character, so columns count bytes and no file fails to decode.
    .flatMap((file) => hitsIn(file, readFileSync(`${repo}/${file}`).toString('latin1')))
    .filter((hit) => !exceptions.some(({ allows }) => allows(hit)))
    .map(shown);

  return { ok: hits.length === 0, hits, files: files.length };
}

// Stryker disable all: command-line entry; check-names.test.ts calls lintNames in-process
// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
if (typeof import.meta.main !== 'boolean') {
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
// Stryker restore all
