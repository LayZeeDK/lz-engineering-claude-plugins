// The shipped plugin text and where a pattern hits in it, for the checks that scan that text. Repository-only;
// nothing here ships with the plugin.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { treeFiles } from './cases.ts';

export const pluginRoot = 'plugins/tddux';

const repoRoot = new URL('../../', import.meta.url);

// The named skill's SKILL.md as this checkout ships it.
export function skillText(name: string): string {
  return readFileSync(new URL(`${pluginRoot}/skills/${name}/SKILL.md`, repoRoot), 'utf8');
}

export function countMatches(text: string, pattern: RegExp): number {
  return [...text.matchAll(pattern)].length;
}

export interface Hit {
  readonly line: number;
  readonly column: number;
  readonly text: string;
}

// The file's matches, left to right, each at the line and column where it starts; a match may run across a line break
// and is reported with single spaces. A match inside an earlier, longer one (the surname inside a full name) is the same
// mention and is dropped.
export function matches(text: string, patterns: readonly RegExp[]): Hit[] {
  const lineStarts = [0, ...[...text.matchAll(/\n/g)].map(({ index }) => index + 1)];
  const found = patterns
    .flatMap((pattern) => [...text.matchAll(pattern)])
    .sort((left, right) => left.index - right.index || right[0].length - left[0].length);
  let end = -Infinity;

  return found.flatMap((match) => {
    if (match.index < end) {
      return [];
    }

    end = match.index + match[0].length;
    const line = lineStarts.findLastIndex((start) => start <= match.index);

    // lineStarts holds 0, so the line is never -1.
    return [{ line: line + 1, column: match.index - Number(lineStarts[line]) + 1, text: match[0].replace(/\s+/g, ' ') }];
  });
}

// The text a user reads, found by walking a folder: the Markdown and the plugin manifest. A walked path always holds
// the folder and a slash.
const shippedText = /\/(?:[^/]+\.md|plugin\.json)$/;
const insideDependencies = /(?:^|\/)node_modules\//;

export interface ScannedFiles {
  readonly problems: readonly string[];
  readonly files: readonly string[];
}

// The shipped text under the named repository-relative files and folders, each file once; a missing path or a folder
// with nothing to scan is a problem.
export function scannedFiles(repo: string, trees: readonly string[]): ScannedFiles {
  const missing = trees.filter((tree) => !existsSync(`${repo}/${tree}`));

  if (missing.length > 0) {
    return { problems: missing.map((tree) => `${tree}: no such file or folder`), files: [] };
  }

  const files = trees.flatMap((tree) =>
    statSync(`${repo}/${tree}`).isFile()
      ? [tree]
      : treeFiles(repo, tree).filter((file) => shippedText.test(file) && !insideDependencies.test(file)),
  );

  if (files.length === 0) {
    return { problems: [`no file to scan under ${trees.join(', ')}`], files: [] };
  }

  return { problems: [], files: [...new Set(files)].sort() };
}

export function located(file: string, found: readonly Hit[]): string[] {
  return found.map(({ line, column, text }) => `${file}:${String(line)}:${String(column)}: ${text}`);
}
