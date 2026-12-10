#!/usr/bin/env node
// Catalog compile harness. First compiles every TypeScript fence in plugins/**/*.md, ignore fences
// included, with erasableSyntaxOnly and fails on any TS1294 (tools/lib/erasable-fences.ts).
// Then walks the refactor catalog leaves (incl. any
// *-walkthrough.md overflow companions), extracts every fenced ts, typescript, tsx, mts or cts block
// (backtick or tilde fence) into its OWN module under samples/ (one module per fence so before/after
// snippets that reuse the same symbol names never collide), then runs tsc --strict --noEmit with
// erasableSyntaxOnly from tsconfig.json.
// Fences whose info string carries "ignore" (e.g. ```ts ignore) are skipped and counted.
// Node builtins only; the sole dependency is the workspace's pinned `typescript`, started through
// process.execPath so no tsc on PATH can stand in for it. Run from anywhere:
//   node .claude/skills/tddux-refactor-workspace/extract-samples.ts
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { erasableFences } from "./tools/lib/erasable-fences.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
// tddux-refactor-workspace -> skills -> .claude -> repo root
const repoRoot = path.resolve(here, "..", "..", "..");
const references = path.join(repoRoot, "plugins", "tddux", "skills", "tddux-refactor", "references");
// Walk ALL catalogs (fowler, kerievsky, gof, extra-patterns); namespace sample filenames by catalog
// so a slug that coincides across catalogs cannot silently overwrite another's sample module (false
// green -- e.g. gof factory-method vs extra factory). walkMd's .md filter also picks up *-walkthrough.md.
const catalogs = [
  { dir: path.join(references, "refactorings-catalog"), prefix: "fowler" },
  { dir: path.join(references, "pattern-refactorings-catalog"), prefix: "kerievsky" },
  { dir: path.join(references, "patterns-catalog"), prefix: "gof" },
  { dir: path.join(references, "extra-patterns-catalog"), prefix: "extra" },
  { dir: path.join(references, "functional-catalog"), prefix: "functional" },
];
const samples = path.join(here, "samples");

interface Fence {
  readonly lang: string;
  readonly rest: readonly string[];
  readonly code: string;
}

const isDir = (p: string): boolean => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

const walkMd = (dir: string): string[] => {
  const out: string[] = [];

  if (!isDir(dir)) {
    return out;
  }

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      out.push(...walkMd(full));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      out.push(full);
    }
  }

  return out;
};

// CommonMark allows a fence marker to be indented up to 3 spaces (open and close alike).
const fenceLine = (line: string): { readonly marker: string; readonly info: string } | null => {
  const m = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);

  return m ? { marker: String(m[1]), info: String(m[2]).trim() } : null;
};

// Split a Markdown source into its fenced code blocks. Each fence is {lang, rest, code}
// where `lang` is the first info-string token (lowercased) and `rest` the remaining tokens.
// A fence closes on a bare run of its own character at least as long as the one that opened it.
const extractFences = (text: string): { readonly fences: readonly Fence[]; readonly unterminated: boolean } => {
  const lines = text.split(/\r?\n/);
  const fences: Fence[] = [];
  let open: (Omit<Fence, "code"> & { readonly marker: string; readonly body: string[] }) | null = null;

  for (const line of lines) {
    const fence = fenceLine(line);

    if (open === null) {
      if (fence !== null) {
        // The info string is trimmed, so only its first token (the language) and an "ignore" token matter; an
        // empty info string gives the empty language, which is no sample.
        const [lang, ...rest] = fence.info.split(/\s/);
        open = { lang: String(lang).toLowerCase(), rest: rest.map((t) => t.toLowerCase()), marker: fence.marker, body: [] };
      }

      continue;
    }

    // A marker is a run of one character, so it contains the opening run exactly when it is that character and at
    // least as long.
    if (fence !== null && fence.info === "" && fence.marker.includes(open.marker)) {
      fences.push({ lang: open.lang, rest: open.rest, code: open.body.join("\n") });
      open = null;
      continue;
    }

    open.body.push(line);
  }

  // A fence opened but never closed (EOF with open !== null) would otherwise be
  // silently dropped -- shrinking compile coverage instead of failing. Surface it so the
  // caller can fail loudly rather than let a malformed example pass as green.
  return { fences, unterminated: open !== null };
};

// The sample file extension for each TypeScript fence language; any other language is not a sample.
const sampleExtensions: ReadonlyMap<string, string> = new Map([
  ["ts", "ts"],
  ["typescript", "ts"],
  ["tsx", "tsx"],
  ["mts", "mts"],
  ["cts", "cts"],
]);

// Fresh samples dir each run so a deleted fence never leaves a stale module behind.
fs.rmSync(samples, { recursive: true, force: true });
fs.mkdirSync(samples);

let extracted = 0;
let skipped = 0;
const erasable = erasableFences(repoRoot);

console.log(`erasable-fences: ${erasable.fences} fence(s) compiled, ${erasable.findings.length} TS1294 finding(s)`);

for (const finding of erasable.findings) {
  console.log(`${finding.file}:${finding.line}: ${finding.message}`);
}

if (erasable.findings.length > 0) {
  console.log(`SUMMARY: FWL-04 RED -- ${erasable.findings.length} shipped fence(s) use syntax Node.js type stripping cannot erase`);
  process.exit(1);
}

for (const { dir, prefix } of catalogs) {
  for (const file of walkMd(dir)) {
    const leaf = path.basename(file, ".md");

    if (leaf.toLowerCase() === "readme") {
      continue;
    }

    const { fences, unterminated } = extractFences(fs.readFileSync(file, "utf8"));

    if (unterminated) {
      console.log(`SUMMARY: FWL-04 RED -- unterminated code fence in ${path.relative(repoRoot, file)}`);
      process.exit(1);
    }

    let n = 0;

    for (const f of fences) {
      const extension = sampleExtensions.get(f.lang);

      if (extension === undefined) {
        continue;
      }

      if (f.rest.includes("ignore")) {
        skipped++;
        continue;
      }

      n++;
      let code = f.code;

      // Force module scope so top-level declarations do not leak into the global namespace
      // and collide with a sibling fence's identically named symbols.
      if (!/^\s*(import|export)\b/m.test(code)) {
        code = `${code}\n\nexport {};\n`;
      }

      // Namespace by catalog so a Kerievsky slug never overwrites a Fowler sample module.
      const outName = `${prefix}-${leaf}-${n}.${extension}`;
      fs.writeFileSync(path.join(samples, outName), code, "utf8");
      extracted++;
    }
  }
}

console.log(`extract-samples: ${extracted} module(s) extracted, ${skipped} fence(s) skipped (ts ignore)`);

if (extracted === 0) {
  // ponytail: `tsc -p` errors ("No inputs were found") on an empty include set, so an empty
  // catalog would false-RED. With nothing to compile there is nothing to fail; report GREEN.
  console.log("SUMMARY: FWL-04 GREEN -- 0 modules to compile (empty-catalog baseline)");
  process.exit(0);
}

const result = spawnSync(process.execPath, [path.join(here, "node_modules", "typescript", "bin", "tsc"), "--strict", "--noEmit", "-p", "tsconfig.json"], {
  cwd: here,
  stdio: "inherit",
});

if (result.status === 0) {
  console.log(`SUMMARY: FWL-04 GREEN -- ${extracted} module(s) tsc --strict --noEmit clean, ${skipped} skipped`);
  process.exit(0);
}

console.log(`SUMMARY: FWL-04 RED -- tsc --strict --noEmit failed over ${extracted} module(s)`);
process.exit(1);
