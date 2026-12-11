// Compiles every ts, typescript, tsx, mts and cts fence in the plugin Markdown (ignore fences included) with
// erasableSyntaxOnly and reports only TS1294, the code for syntax Node.js type stripping cannot erase. The fences are
// snippets that name things they never declare, so every other diagnostic is expected and dropped. Repository-only;
// nothing here ships with the plugin.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

import { markdownFiles } from './catalog-walk.ts';

const erasableCode = 1294;

const fenceExtensions: ReadonlyMap<string, string> = new Map([
  ['ts', 'ts'],
  ['typescript', 'ts'],
  ['tsx', 'tsx'],
  ['mts', 'mts'],
  ['cts', 'cts'],
]);

export interface ErasableFinding {
  // Relative to the repository root, with forward slashes.
  readonly file: string;
  readonly line: number;
  readonly message: string;
}

export interface ErasableReport {
  readonly fences: number;
  readonly findings: readonly ErasableFinding[];
}

interface TsFence {
  readonly extension: string;
  // The 1-based Markdown line of the fence's first body line.
  readonly firstLine: number;
  readonly code: string;
}

function fenceOf(line: string): { readonly marker: string; readonly rest: string } | undefined {
  const match = /^\s*(`{3,}|~{3,})/.exec(line);

  if (match === null) {
    return undefined;
  }

  return { marker: String(match[1]), rest: line.slice(match[0].length) };
}

// A fence opens on a run of three or more backticks or tildes at any indentation and closes on a bare run of the same
// character at least as long; a TypeScript fence left open runs to the end of the file.
export function tsFences(markdown: string): TsFence[] {
  const fences: TsFence[] = [];
  let open: { readonly marker: string; readonly extension: string | undefined; readonly firstLine: number; readonly body: string[] } | undefined;

  for (const [index, line] of markdown.split(/\r?\n/).entries()) {
    const fence = fenceOf(line);

    if (open === undefined) {
      if (fence !== undefined) {
        const info = String(/\s*([\w+-]*)/.exec(fence.rest)?.[1]).toLowerCase();
        open = { marker: fence.marker, extension: fenceExtensions.get(info), firstLine: index + 2, body: [] };
      }

      continue;
    }

    // Stryker disable next-line MethodExpression: both markers are runs of one character, so a run that starts with the other also ends with it
    if (fence !== undefined && fence.marker.startsWith(open.marker) && fence.rest.trim() === '') {
      if (open.extension !== undefined) {
        fences.push({ extension: open.extension, firstLine: open.firstLine, code: open.body.join('\n') });
      }

      open = undefined;
    } else {
      open.body.push(line);
    }
  }

  if (open?.extension !== undefined) {
    fences.push({ extension: open.extension, firstLine: open.firstLine, code: open.body.join('\n') });
  }

  return fences;
}

const compilerOptions: ts.CompilerOptions = {
  erasableSyntaxOnly: true,
  jsx: ts.JsxEmit.Preserve,
  // Stryker disable next-line BooleanLiteral: a fence's import resolves to no file under /erasable-fences, so resolving adds only TS2307, which the TS1294 filter drops
  noResolve: true,
  // Stryker disable next-line ArrayDeclaration: a missing type package adds only TS2688, which the TS1294 filter drops
  types: [],
  // Stryker disable next-line BooleanLiteral: the lib files declare everything ambiently, which TS1294 never flags, so checking them adds only time
  skipLibCheck: true,
  target: ts.ScriptTarget.ES2022,
};

// Outside a class, a constructor parses as a call and its parameter properties raise a syntax error, not TS1294, so
// a fence that shows one without its class compiles inside a class opened on its first line, which keeps line numbers.
// Only such fences are wrapped: in a class body, a type assertion or an export assignment no longer raises TS1294.
function compiledCode(code: string): string {
  const bareConstructor = !code.includes('class ') && code.split('\n').some((line) => line.trimStart().startsWith('constructor('));

  return bareConstructor ? `class Fence { ${code}\n}` : code;
}

export function erasableFences(repoRoot: string): ErasableReport {
  const located = markdownFiles(path.join(repoRoot, 'plugins'))
    .map((file) => path.relative(repoRoot, file).split(path.sep).join('/'))
    .sort()
    .flatMap((file) => tsFences(fs.readFileSync(path.join(repoRoot, file), 'utf8')).map((fence) => ({ file, fence })));
  // Each fence is its own in-memory file at a rooted path no real file shares.
  const sources = new Map(located.map((entry, index) => [`/erasable-fences/${String(index)}.${entry.fence.extension}`, entry]));
  const base = ts.createCompilerHost(compilerOptions);
  const host: ts.CompilerHost = {
    ...base,
    getSourceFile: (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
      const entry = sources.get(fileName);

      return entry === undefined
        ? base.getSourceFile(fileName, languageVersion, onError, shouldCreateNewSourceFile)
        : ts.createSourceFile(fileName, compiledCode(entry.fence.code), languageVersion);
    },
  };
  const program = ts.createProgram([...sources.keys()], compilerOptions, host);
  const findings = ts
    .getPreEmitDiagnostics(program)
    .filter((diagnostic) => diagnostic.code === erasableCode)
    .map((diagnostic): ErasableFinding => {
      // Stryker disable next-line StringLiteral: a TS1294 message is one plain string, not a chain, so no separator is inserted
      const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ');
      const source = diagnostic.file;
      const entry = source === undefined ? undefined : sources.get(source.fileName);

      // A finding outside the fences (none is expected) still fails the check, under the compiler's own name.
      if (source === undefined || entry === undefined) {
        // Stryker disable next-line StringLiteral,MuirProteusJsNumericLiteral: the program checks only the fences (noResolve, no types, skipLibCheck), so every TS1294 has a fence entry and this row is never built
        return { file: source?.fileName ?? '<program>', line: 0, message };
      }

      // Stryker disable next-line MuirProteusJsNumericLiteral: a TS1294 diagnostic points at the syntax it rejects, so start is always set
      const { line } = source.getLineAndCharacterOfPosition(diagnostic.start ?? 0);

      return { file: entry.file, line: entry.fence.firstLine + line, message };
    });

  return { fences: located.length, findings };
}
