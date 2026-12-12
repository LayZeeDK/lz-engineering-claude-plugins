#!/usr/bin/env node
// RED-SAMPLES compile harness. Reads the tddux-red SKILL.md and every Markdown file under its references folder,
// extracts every fenced ts, typescript, tsx, mts or cts block (backtick or tilde fence) into its OWN module under
// samples/ (one module per fence so snippets that reuse the same symbol names never collide), then runs
// tsc --strict --noEmit with erasableSyntaxOnly from tsconfig.json.
// Fences whose info string carries "ignore" (e.g. ```ts ignore) are skipped and counted. A missing references
// folder, an unterminated fence or two fences declaring the same file fail the run.
// The sole compile dependency is the workspace's pinned `typescript`, started through process.execPath so no tsc
// on PATH can stand in for it, plus a local `vitest` devDep so bundler resolution finds the vitest types the
// example fences import. Run from anywhere:
//   node .claude/skills/tddux-red-workspace/extract-samples.ts
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

import { isMain } from "../../../tools/evals/is-main.ts";

interface Fence {
  readonly lang: string;
  readonly rest: readonly string[];
  readonly code: string;
}

interface OpenFence {
  readonly lang: string;
  readonly rest: readonly string[];
  readonly marker: string;
  readonly body: readonly string[];
}

interface FenceScan {
  readonly fences: readonly Fence[];
  readonly open: OpenFence | null;
}

export interface Sample {
  // The file name under samples/.
  readonly name: string;
  readonly code: string;
}

export interface Extraction {
  readonly samples: readonly Sample[];
  // TypeScript fences marked ignore.
  readonly skipped: number;
  // Any problem fails the run.
  readonly problems: readonly string[];
}

// The sample file extension for each TypeScript fence language; any other language is not a sample.
const sampleExtensions: ReadonlyMap<string, string> = new Map([
  ["ts", "ts"],
  ["typescript", "ts"],
  ["tsx", "tsx"],
  ["mts", "mts"],
  ["cts", "cts"],
]);

const isDir = (p: string): boolean => fs.statSync(p, { throwIfNoEntry: false })?.isDirectory() === true;

// A hand walk, because readdirSync with recursive: true descends into a linked folder on Windows.
const walkMarkdown = (dir: string): readonly string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return walkMarkdown(full);
    }

    return entry.isFile() && entry.name.endsWith(".md") ? [full] : [];
  });

// Sorted so the run reads files, and names a duplicate, in the same order on every platform.
const markdownFiles = (dir: string): readonly string[] => (isDir(dir) ? [...walkMarkdown(dir)].sort() : []);

// CommonMark allows a fence marker to be indented up to 3 spaces (open and close alike).
const fenceLine = (line: string): { readonly marker: string; readonly info: string } | null => {
  const m = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);

  return m ? { marker: String(m[1]), info: String(m[2]).trim() } : null;
};

// A fence closes on a bare run of its own character at least as long as the one that opened it. A marker is a run of
// one character, so it contains the opening run exactly when it is that character and at least as long.
function scanLine(scan: FenceScan, line: string): FenceScan {
  const fence = fenceLine(line);
  const { open } = scan;

  if (open === null) {
    if (fence === null) {
      return scan;
    }

    // Only the first info-string token (the language) and an "ignore" token matter; an empty info string gives the
    // empty language, which is no sample.
    const [lang = "", ...rest] = fence.info.split(/\s/);

    return { fences: scan.fences, open: { lang: lang.toLowerCase(), rest: rest.map((token) => token.toLowerCase()), marker: fence.marker, body: [] } };
  }

  if (fence !== null && fence.info === "" && fence.marker.includes(open.marker)) {
    return { fences: [...scan.fences, { lang: open.lang, rest: open.rest, code: open.body.join("\n") }], open: null };
  }

  return { fences: scan.fences, open: { ...open, body: [...open.body, line] } };
}

// The fenced code blocks of a Markdown source, and whether a fence opened but never closed.
function extractFences(text: string): { readonly fences: readonly Fence[]; readonly unterminated: boolean } {
  const scan = text.split(/\r?\n/).reduce<FenceScan>(scanLine, { fences: [], open: null });

  return { fences: scan.fences, unterminated: scan.open !== null };
}

// Force module scope so top-level declarations do not leak into the global namespace and collide with a sibling
// fence's identically named symbols. A fence that already imports or exports is a module and is left untouched.
function moduleCode(code: string): string {
  return /^\s*(import|export)\b/m.test(code) ? code : `${code}\n\nexport {};\n`;
}

// A fence whose first line names its file (`// sum-of.ts -- ...`) is written under that name in a folder of its own
// Markdown file, so a test fence's `./sum-of` import resolves to the module fence.
function sampleName(leaf: string, index: number, extension: string, code: string): string {
  const declared = code.match(/^\/\/ ([a-z0-9][a-z0-9.-]*)\.ts\b/);

  return declared ? `${leaf}/${String(declared[1])}.${extension}` : `${leaf}-${String(index + 1)}.${extension}`;
}

// Every sample of the tddux-red skill under repoRoot, numbered per Markdown file in fence order.
export function extractSamples(repoRoot: string): Extraction {
  const skillRoot = path.join(repoRoot, "plugins", "tddux", "skills", "tddux-red");
  const references = path.join(skillRoot, "references");
  const missing = isDir(references) ? [] : [`missing references folder ${path.relative(repoRoot, references)}`];
  const docs = [path.join(skillRoot, "SKILL.md"), ...markdownFiles(references)]
    .map((file) => ({ file, leaf: path.basename(file, ".md") }))
    .filter(({ leaf }) => leaf.toLowerCase() !== "readme")
    .map((doc) => ({ ...doc, ...extractFences(fs.readFileSync(doc.file, "utf8")) }));
  const unterminated = docs.filter((doc) => doc.unterminated).map((doc) => `unterminated code fence in ${path.relative(repoRoot, doc.file)}`);
  const typed = docs.map((doc) => ({
    ...doc,
    typed: doc.fences.flatMap((fence) => {
      const extension = sampleExtensions.get(fence.lang);

      return extension === undefined ? [] : [{ extension, ignored: fence.rest.includes("ignore"), code: moduleCode(fence.code) }];
    }),
  }));
  const named = typed.flatMap(({ file, leaf, typed: docFences }) =>
    docFences.filter(({ ignored }) => !ignored).map(({ extension, code }, index) => ({ file, name: sampleName(leaf, index, extension, code), code })),
  );
  const duplicates = named
    .filter((sample, index) => named.findIndex((other) => other.name === sample.name) < index)
    .map((sample) => `two fences in ${path.relative(repoRoot, sample.file)} declare ${sample.name}`);

  return {
    samples: named.map(({ name, code }) => ({ name, code })),
    skipped: typed.flatMap(({ typed: docFences }) => docFences.filter(({ ignored }) => ignored)).length,
    problems: [...missing, ...unterminated, ...duplicates],
  };
}

function main(repoRoot: string, workspace: string): number {
  const samplesDir = path.join(workspace, "samples");

  // Fresh samples dir each run so a deleted fence never leaves a stale module behind.
  fs.rmSync(samplesDir, { recursive: true, force: true });
  fs.mkdirSync(samplesDir);

  const { samples, skipped, problems } = extractSamples(repoRoot);

  if (problems.length > 0) {
    console.log(`SUMMARY: RED-SAMPLES RED -- ${problems.join("; ")}`);

    return 1;
  }

  samples.forEach(({ name, code }) => {
    fs.mkdirSync(path.dirname(path.join(samplesDir, name)), { recursive: true });
    fs.writeFileSync(path.join(samplesDir, name), code, "utf8");
  });
  console.log(`extract-samples: ${samples.length} module(s) extracted, ${skipped} fence(s) skipped (ts ignore)`);

  if (samples.length === 0) {
    // `tsc -p` errors ("No inputs were found") on an empty include set, so an empty ref set would false-RED. With
    // nothing to compile there is nothing to fail; report GREEN.
    console.log("SUMMARY: RED-SAMPLES GREEN -- 0 modules to compile (empty-refs baseline)");

    return 0;
  }

  const result = spawnSync(process.execPath, [path.join(workspace, "node_modules", "typescript", "bin", "tsc"), "--strict", "--noEmit", "-p", "tsconfig.json"], {
    cwd: workspace,
    stdio: "inherit",
  });

  if (result.status === 0) {
    console.log(`SUMMARY: RED-SAMPLES GREEN -- ${samples.length} module(s) tsc --strict --noEmit clean, ${skipped} skipped`);

    return 0;
  }

  console.log(`SUMMARY: RED-SAMPLES RED -- tsc --strict --noEmit failed over ${samples.length} module(s)`);

  return 1;
}

if (isMain(import.meta.main, import.meta.filename)) {
  // tddux-red-workspace -> skills -> .claude -> repo root
  process.exitCode = main(path.resolve(import.meta.dirname, "..", "..", ".."), import.meta.dirname);
}
