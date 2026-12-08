#!/usr/bin/env node
// Erasable-syntax guard over the shipped TypeScript examples, for one construct only: fails on any
// constructor parameter property (a constructor parameter that starts with public, private,
// protected, readonly or override) inside a ts, typescript, tsx, mts or cts fence in
// plugins/**/*.md. Parameter properties fail erasableSyntaxOnly and Node.js type stripping. Other
// non-erasable syntax (enum, namespace with values, import = require) is not checked.
// Commented-out code is ignored.
//   node .claude/skills/tddux-refactor-workspace/tools/check-erasable-ts.ts
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface Hit {
  line: number;
  text: string;
}

interface Block {
  firstLine: number;
  text: string;
}

const tsInfo = new Set(['ts', 'typescript', 'tsx', 'mts', 'cts']);
const modifier = /^(?:@[\w.$]+(?:\([^)]*\))?\s+)*(?:public|private|protected|readonly|override)\s+[\w$]/;

function fenceOf(line: string): { marker: string; rest: string } | undefined {
  const match = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);

  if (match === null) {
    return undefined;
  }

  // Stryker disable next-line StringLiteral: both groups take part in every match, so neither default ever applies
  const [, marker = '', rest = ''] = match;

  return { marker, rest };
}

export function tsBlocks(lines: string[]): Block[] {
  const blocks: Block[] = [];
  let open: { marker: string; isTs: boolean; firstLine: number; body: string[] } | undefined;

  for (const [index, line] of lines.entries()) {
    const fence = fenceOf(line);

    if (open === undefined) {
      if (fence !== undefined) {
        // Stryker disable next-line StringLiteral: the pattern matches the empty string and its group always takes part, so the default never applies
        const info = (/\s*([\w+-]*)/.exec(fence.rest)?.[1] ?? '').toLowerCase();
        open = { marker: fence.marker, isTs: tsInfo.has(info), firstLine: index + 2, body: [] };
      }

      continue;
    }

    // A fence marker is a run of one character, so a run of the same character at least as long contains it.
    const closes = fence !== undefined && fence.marker.includes(open.marker) && fence.rest.trim() === '';

    if (closes) {
      if (open.isTs) {
        blocks.push({ firstLine: open.firstLine, text: open.body.join('\n') });
      }

      open = undefined;
    } else {
      open.body.push(line);
    }
  }

  if (open?.isTs === true) {
    blocks.push({ firstLine: open.firstLine, text: open.body.join('\n') });
  }

  return blocks;
}

// Blanks comments and string contents with spaces, keeping every newline and offset.
// shortcut: regex literals and template ${} expressions are read as plain code, fine for prose examples.
export function blankCommentsAndStrings(code: string): string {
  let out = '';
  let index = 0;

  while (index < code.length) {
    const char = code[index];
    const next = code[index + 1];

    if (char === '/' && next === '/') {
      while (index < code.length && code[index] !== '\n') {
        out += ' ';
        index++;
      }
    } else if (char === '/' && next === '*') {
      const end = code.indexOf('*/', index + 2);
      const stop = end === -1 ? code.length : end + 2;
      out += code.slice(index, stop).replace(/[^\n]/g, ' ');
      index = stop;
    } else if (char === "'" || char === '"' || char === '`') {
      out += char;
      index++;

      while (index < code.length && code[index] !== char) {
        const current = code[index];

        if (current === '\\') {
          out += '  ';
          index += 2;
          continue;
        }

        out += current === '\n' ? '\n' : ' ';
        index++;
      }

      if (index < code.length) {
        out += char;
        index++;
      }
    } else {
      out += char;
      index++;
    }
  }

  return out;
}

// Start offsets of the depth-0 parameters of the list that opens just before `start`.
// shortcut: every < opens a generic, so a comparison in a default value (`ok = a < b`) hides the
// parameters after it; upgrade if an example ever needs one.
export function parameterStarts(code: string, start: number): number[] {
  const starts = [start];
  let depth = 0;

  for (const [offset, char] of code.slice(start).split('').entries()) {
    const index = start + offset;

    if (char === '(' || char === '[' || char === '{' || char === '<') {
      depth++;
    } else if (char === ')' && depth === 0) {
      break;
    } else if (char === ')' || char === ']' || char === '}') {
      depth = Math.max(0, depth - 1);
    } else if (char === '>' && code[index - 1] !== '=') {
      depth = Math.max(0, depth - 1);
    } else if (char === ',' && depth === 0) {
      starts.push(index + 1);
    }
  }

  return starts;
}

export function findParameterProperties(markdown: string): Hit[] {
  const lines = markdown.split(/\r?\n/);
  const hits: Hit[] = [];

  for (const block of tsBlocks(lines)) {
    const code = blankCommentsAndStrings(block.text);

    for (const match of code.matchAll(/\bconstructor\s*\(/g)) {
      for (const paramStart of parameterStarts(code, match.index + match[0].length)) {
        const parameter = code.slice(paramStart).trimStart();

        if (!modifier.test(parameter)) {
          continue;
        }

        const tokenStart = code.length - parameter.length;
        const line = block.firstLine + (code.slice(0, tokenStart).match(/\n/g)?.length ?? 0);
        // Stryker disable next-line StringLiteral: line counts lines inside the document, so lines[line - 1] always exists
        hits.push({ line, text: lines[line - 1] ?? '' });
      }
    }
  }

  return hits;
}

// Below Node.js 22.18.0 import.meta.main is undefined, which would skip the check and exit 0.
// Stryker disable next-line ConditionalExpression: the guard throws only below Node.js 22.18.0, which cannot load this file's tests
// Stryker disable next-line BlockStatement: the guard throws only below Node.js 22.18.0, which cannot load this file's tests
if (typeof import.meta.main !== 'boolean') {
  // Stryker disable next-line CallExpression: the guard throws only below Node.js 22.18.0, which cannot load this file's tests
  // Stryker disable next-line StringLiteral: the guard throws only below Node.js 22.18.0, which cannot load this file's tests
  throw new Error('check-erasable-ts needs Node.js >= 22.18.0 (import.meta.main)');
}

if (import.meta.main) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  // tools -> tddux-refactor-workspace -> skills -> .claude -> repo root
  const repoRoot = path.resolve(here, '..', '..', '..', '..');
  const files = fs
    .readdirSync(path.join(repoRoot, 'plugins'), { recursive: true, encoding: 'utf8' })
    .map((file) => `plugins/${file.split(path.sep).join('/')}`)
    .filter((file) => file.endsWith('.md'))
    .sort();
  let count = 0;

  for (const file of files) {
    for (const hit of findParameterProperties(fs.readFileSync(path.join(repoRoot, file), 'utf8'))) {
      console.log(`${file}:${hit.line}: ${hit.text.trim()}`);
      count++;
    }
  }

  console.log(`check-erasable-ts: ${count} hit(s)`);
  process.exitCode = count > 0 ? 1 : 0;
}
