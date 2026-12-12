#!/usr/bin/env node
// Catalog compile harness. First compiles every TypeScript fence in plugins/**/*.md, ignore fences
// included, with erasableSyntaxOnly and fails on any TS1294 (tools/lib/erasable-fences.ts).
// Then reads the leaves of the five refactor catalogs (incl. any *-walkthrough.md overflow
// companions), extracts every fenced ts, typescript, tsx, mts or cts block into its OWN module under
// samples/ (one module per fence so before/after snippets that reuse the same symbol names never
// collide), then runs tsc --strict --noEmit with erasableSyntaxOnly from tsconfig.json.
// Fences whose info string carries "ignore" (e.g. ```ts ignore) are skipped and counted. A missing
// catalog folder or an unterminated fence fails the run.
// The sole dependency is the workspace's pinned `typescript`, started through process.execPath so no
// tsc on PATH can stand in for it. Run from anywhere:
//   node .claude/skills/tddux-refactor-workspace/extract-samples.ts
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

import { isMain } from "../../../tools/evals/is-main.ts";
import { catalogFolders, fences, isDir, leafFiles, referencesDir } from "./tools/lib/catalog-walk.ts";
import { erasableFences } from "./tools/lib/erasable-fences.ts";

// Sample file names carry their catalog's prefix, so a slug two catalogs share (gof factory-method and extra
// factory, say) never overwrites another catalog's module.
const catalogs = [
  { folder: catalogFolders.refactorings, prefix: "fowler" },
  { folder: catalogFolders.patternRefactorings, prefix: "kerievsky" },
  { folder: catalogFolders.patterns, prefix: "gof" },
  { folder: catalogFolders.extraPatterns, prefix: "extra" },
  { folder: catalogFolders.functional, prefix: "functional" },
] as const;

// The sample file extension for each TypeScript fence language; any other language is not a sample.
const sampleExtensions: ReadonlyMap<string, string> = new Map([
  ["ts", "ts"],
  ["typescript", "ts"],
  ["tsx", "tsx"],
  ["mts", "mts"],
  ["cts", "cts"],
]);

export interface Sample {
  // The file name under samples/.
  readonly name: string;
  readonly code: string;
}

export interface Extraction {
  readonly samples: readonly Sample[];
  // TypeScript fences marked ignore.
  readonly skipped: number;
  // A missing catalog folder or an unterminated fence; any problem fails the run.
  readonly problems: readonly string[];
}

// Force module scope so top-level declarations do not leak into the global namespace and collide with a sibling
// fence's identically named symbols.
function moduleCode(code: string): string {
  return /^\s*(import|export)\b/m.test(code) ? code : `${code}\n\nexport {};\n`;
}

// Every sample of the catalogs under repoRoot, numbered per leaf in fence order.
export function extractSamples(repoRoot: string): Extraction {
  const references = referencesDir(repoRoot);
  const missing = catalogs
    .map(({ folder }) => path.join(references, folder))
    .filter((dir) => !isDir(dir))
    .map((dir) => `missing catalog folder ${path.relative(repoRoot, dir)}`);
  const leaves = catalogs.flatMap(({ folder, prefix }) =>
    leafFiles(path.join(references, folder)).map((file) => ({ file, prefix, fences: fences(fs.readFileSync(file, "utf8")) })),
  );
  const unterminated = leaves
    .filter((leaf) => leaf.fences.some((fence) => !fence.terminated))
    .map((leaf) => `unterminated code fence in ${path.relative(repoRoot, leaf.file)}`);
  const typed = leaves.map((leaf) => ({
    ...leaf,
    typed: leaf.fences.flatMap((fence) => {
      const extension = sampleExtensions.get(fence.language);

      return extension === undefined ? [] : [{ extension, ignored: fence.info.toLowerCase().split(/\s/).includes("ignore"), code: fence.body.join("\n") }];
    }),
  }));

  return {
    samples: typed.flatMap(({ file, prefix, typed: leafFences }) =>
      leafFences
        .filter(({ ignored }) => !ignored)
        .map(({ extension, code }, index) => ({ name: `${prefix}-${path.basename(file, ".md")}-${String(index + 1)}.${extension}`, code: moduleCode(code) })),
    ),
    skipped: typed.flatMap(({ typed: leafFences }) => leafFences.filter(({ ignored }) => ignored)).length,
    problems: [...missing, ...unterminated],
  };
}

function main(repoRoot: string, workspace: string): number {
  const samplesDir = path.join(workspace, "samples");

  // Fresh samples dir each run so a deleted fence never leaves a stale module behind.
  fs.rmSync(samplesDir, { recursive: true, force: true });
  fs.mkdirSync(samplesDir);

  const erasable = erasableFences(repoRoot);

  console.log(`erasable-fences: ${erasable.fences} fence(s) compiled, ${erasable.findings.length} TS1294 finding(s)`);
  erasable.findings.forEach((finding) => console.log(`${finding.file}:${finding.line}: ${finding.message}`));

  if (erasable.findings.length > 0) {
    console.log(`SUMMARY: FWL-04 RED -- ${erasable.findings.length} shipped fence(s) use syntax Node.js type stripping cannot erase`);

    return 1;
  }

  const { samples, skipped, problems } = extractSamples(repoRoot);

  if (problems.length > 0) {
    console.log(`SUMMARY: FWL-04 RED -- ${problems.join("; ")}`);

    return 1;
  }

  samples.forEach(({ name, code }) => fs.writeFileSync(path.join(samplesDir, name), code, "utf8"));
  console.log(`extract-samples: ${samples.length} module(s) extracted, ${skipped} fence(s) skipped (ts ignore)`);

  if (samples.length === 0) {
    // `tsc -p` errors ("No inputs were found") on an empty include set, so an empty catalog would false-RED. With
    // nothing to compile there is nothing to fail; report GREEN.
    console.log("SUMMARY: FWL-04 GREEN -- 0 modules to compile (empty-catalog baseline)");

    return 0;
  }

  const result = spawnSync(process.execPath, [path.join(workspace, "node_modules", "typescript", "bin", "tsc"), "--strict", "--noEmit", "-p", "tsconfig.json"], {
    cwd: workspace,
    stdio: "inherit",
  });

  if (result.status === 0) {
    console.log(`SUMMARY: FWL-04 GREEN -- ${samples.length} module(s) tsc --strict --noEmit clean, ${skipped} skipped`);

    return 0;
  }

  console.log(`SUMMARY: FWL-04 RED -- tsc --strict --noEmit failed over ${samples.length} module(s)`);

  return 1;
}

if (isMain(import.meta.main, import.meta.filename)) {
  // tddux-refactor-workspace -> skills -> .claude -> repo root
  process.exitCode = main(path.resolve(import.meta.dirname, "..", "..", ".."), import.meta.dirname);
}
