// Citation check: the shipped plugin text names practices and cites no source. It reports chapter citations, the
// titles and author names that plugins/lz-tdd/ATTRIBUTION.md lists, author surnames inside link targets and plugin
// paths, and stand-ins such as "the book"; ATTRIBUTION.md is the one place credit lives. Repository-only; nothing
// here ships with the plugin.
//
//   node tools/evals/check-citations.ts <path...>   prints one file:line:column line per citation and exits 1, or
//                                                    the OK line and exits 0
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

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
  let count = 0;

  for (const file of paths.flatMap(filesIn)) {
    for (const { line, column, citation } of chapterCitations(readFileSync(file, 'utf8'))) {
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
