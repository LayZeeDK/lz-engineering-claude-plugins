#!/usr/bin/env node
// Cross-reference consistency checker for the tddux-refactor catalog (PHASE-GATE, run fully at 07-10).
// Walks every refactoring leaf (refactorings-catalog/<slug>.md, excluding README) + every smell leaf
// (smells/<slug>.md) + the smell index (smells.md), and asserts:
//   - every intra-repo Markdown cross-link `](target.md[#anchor])` resolves: the target file exists
//     and, when an #anchor is given, it resolves to a GitHub-style heading slug in that file;
//   - links whose target is principles.md are FILE-LEVEL (assert the file exists; do NOT resolve an
//     #anchor into it -- it is a hub doc named by link text, not anchor);
//   - no self-referential link where a leaf links its own FILE (a `.md` link, including its own
//     `.md#anchor`); note linkRe requires a `.md` target, so a bare `](#fragment)` same-file anchor
//     self-link is NOT scanned;
//   - inverse-of pairs are MUTUALLY declared: if leaf A declares an inverse-of link to leaf B, leaf
//     B must declare an inverse-of link back to A (an inverse-of declaration = a line mentioning
//     "inverse" that carries a catalog-leaf link).
// Per-wave this is at most a vacuous-green sanity run (compose/inverse links point at later-chapter
// leaves that do not exist yet -> RED-by-design before 07-10); it becomes a content gate only at
// 07-10 when all 62 catalog + 24 smell leaves exist. Throwaway; node builtins only; mirrors
// verify-scaffold.mjs. ponytail: link scan does not strip code fences -- leaf examples are TS and
// carry no Markdown links.
//   node .claude/skills/tddux-refactor-workspace/tools/check-crossrefs.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { githubSlug } from "./lib/catalog-walk.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
// tools -> tddux-refactor-workspace -> skills -> .claude -> repo root
const repoRoot = path.resolve(here, "..", "..", "..", "..");
const REFERENCES = path.join(repoRoot, "plugins", "tddux", "skills", "tddux-refactor", "references");
// The plugin-wide references dir: red-green-refactor.md lives here since commit 23c8ee2 (see check-backing.mjs).
const PLUGIN_REFERENCES = path.join(repoRoot, "plugins", "tddux", "references");
const CATALOG = path.join(REFERENCES, "refactorings-catalog");
const KERIEVSKY = path.join(REFERENCES, "pattern-refactorings-catalog");
const GOF = path.join(REFERENCES, "patterns-catalog");
const EXTRA = path.join(REFERENCES, "extra-patterns-catalog");
const FUNCTIONAL = path.join(REFERENCES, "functional-catalog");
const SMELLS_DIR = path.join(REFERENCES, "smells");
const SMELLS_INDEX = path.join(REFERENCES, "smells.md");

let failures = 0;

const report = (ok, label, detail) => {
  if (!ok) {
    failures++;
  }

  console.log(`  [${ok ? "PASS" : "FAIL"}] ${label}${detail ? " -- " + detail : ""}`);
};

const isDir = (p) => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

// GitHub-flavored heading -> anchor slug (github-slugger rules; duplicate slugs get -1, -2 ...).
const slugsFor = (text) => {
  const seen = new Map();
  const anchors = new Set();

  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);

    if (!m) {
      continue;
    }

    const base = githubSlug(m[1]);

    let slug = base;

    if (seen.has(base)) {
      const next = seen.get(base) + 1;
      seen.set(base, next);
      slug = `${base}-${next}`;
    } else {
      seen.set(base, 0);
    }

    anchors.add(slug);
  }

  return anchors;
};

const collectLeafFiles = (dir) => {
  const out = [];

  if (!isDir(dir)) {
    return out;
  }

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".md") && entry.name.toLowerCase() !== "readme.md") {
      out.push(path.join(dir, entry.name));
    }
  }

  return out;
};

// Kerievsky + gof + extra + functional leaves are sources too, so every outbound link (composed-Fowler
// links, the linkified Kerievsky ../patterns-catalog/<slug>.md#<slug> and ../extra-patterns-catalog/... links,
// the 3 gof Away back-links, gof<->gof Related-patterns links, and the functional-catalog leaves'
// outbound Correspondence links -- including intra-leaf #anchors and refactorings-catalog targets) gets
// resolution-checked. The inverse-of mutuality guard below stays CATALOG (Fowler)-scoped, so the
// one-directional Kerievsky<->gof and functional Functional-alternative/Correspondence links are
// correctly excluded from mutuality.
const coreGroups = {
  "refactorings-catalog": collectLeafFiles(CATALOG),
  "pattern-refactorings-catalog": collectLeafFiles(KERIEVSKY),
  "patterns-catalog": collectLeafFiles(GOF),
  "extra-patterns-catalog": collectLeafFiles(EXTRA),
  "functional-catalog": collectLeafFiles(FUNCTIONAL),
  smells: collectLeafFiles(SMELLS_DIR),
};
const sourceFiles = Object.values(coreGroups).flat();

if (fs.existsSync(SMELLS_INDEX)) {
  sourceFiles.push(SMELLS_INDEX);
}

// Phase 9 (D-09, RESEARCH Pitfall 3): add SKILL.md + principles.md + the 3 backing refs as SOURCES so
// their outbound coach cross-links and the Beck->Fowler links get resolution-checked -- the same
// extend-the-source-set move 08.1 (gof/extra) and 08.2 (functional) made. A listed file that does
// not exist FAILS, like the scan floor below: a skipped entry would leave its links unchecked while
// the list says they are checked. principles.md stays a file-level hub TARGET below; adding it as a
// SOURCE is orthogonal (its outbound links get checked).
for (const extra of [
  path.join(REFERENCES, "..", "SKILL.md"), // the coach router, one dir UP from references/
  path.join(REFERENCES, "principles.md"),
  path.join(PLUGIN_REFERENCES, "red-green-refactor.md"),
  path.join(REFERENCES, "tidying.md"),
  path.join(REFERENCES, "refactoring-without-tests.md"),
]) {
  if (fs.existsSync(extra)) {
    sourceFiles.push(extra);
  } else {
    report(false, "listed source file exists", path.relative(repoRoot, extra));
  }
}

// Scan floor: every core catalog must contribute source files. If a catalog dir is
// renamed or moved, its leaves silently drop from sourceFiles and a partial/empty link
// set resolves vacuously to GREEN. Fail loud when any core catalog contributed zero.
const emptyGroups = Object.entries(coreGroups)
  .filter(([, files]) => files.length === 0)
  .map(([name]) => name);

report(
  emptyGroups.length === 0,
  "scan floor -- every core catalog contributes source files",
  emptyGroups.length === 0 ? "" : `empty: ${emptyGroups.join(", ")}`
);

console.log("Cross-reference consistency check (phase-gate; full at 07-10)");
console.log(`  references dir: ${path.relative(repoRoot, REFERENCES)}`);
console.log(`  source files: ${sourceFiles.length}`);
console.log("");

const anchorCache = new Map();

const anchorsOf = (file) => {
  if (!anchorCache.has(file)) {
    anchorCache.set(file, slugsFor(fs.readFileSync(file, "utf8")));
  }

  return anchorCache.get(file);
};

// Markdown link scan: capture the URL part of every ](...) that points at a .md file.
const linkRe = /\]\(([^)\s]+\.md(?:#[^)\s]+)?)\)/g;
// An inverse-of declaration: a line that mentions "inverse" and carries a catalog-leaf link.
const inverseEdges = []; // { from: base, to: base }

let totalLinks = 0;
let unresolved = 0;
let selfRefs = 0;

for (const file of sourceFiles) {
  const srcBase = path.basename(file, ".md");
  const srcResolved = path.resolve(file);
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const isInverseLine = /\binverse\b/i.test(line);
    let m;

    linkRe.lastIndex = 0;

    while ((m = linkRe.exec(line)) !== null) {
      totalLinks++;
      const [rel, anchor] = m[1].split("#");
      const targetPath = path.resolve(path.dirname(file), rel);
      const targetBase = path.basename(targetPath, ".md");
      const targetName = path.basename(targetPath).toLowerCase();

      // Self-referential link (a leaf linking its own file / anchor).
      if (targetPath === srcResolved) {
        report(false, `self-referential link in ${srcBase}.md`, `-> ${m[1]}`);
        selfRefs++;
        continue;
      }

      // principles.md is a hub doc: file-level only (named by link text, not anchor).
      if (targetName === "principles.md") {
        if (!fs.existsSync(targetPath)) {
          report(false, `${srcBase}.md -> ${rel}`, "principles hub not found");
          unresolved++;
        }

        continue;
      }

      if (!fs.existsSync(targetPath)) {
        report(false, `${srcBase}.md -> ${m[1]}`, "target file not found");
        unresolved++;
        continue;
      }

      if (anchor && !anchorsOf(targetPath).has(anchor)) {
        report(false, `${srcBase}.md -> ${m[1]}`, "anchor does not resolve");
        unresolved++;
        continue;
      }

      // Record inverse-of edges (catalog leaves only) for the mutuality check.
      if (isInverseLine && path.dirname(targetPath) === CATALOG && path.dirname(srcResolved) === CATALOG) {
        inverseEdges.push({ from: srcBase, to: targetBase });
      }
    }
  }
}

// Informational aggregates (IN-03): the per-link report(false) calls above are the sole
// source of truth for `failures`; these summaries must NOT increment it again (double-count).
console.log(`  [INFO] cross-links checked -- ${totalLinks} link(s), ${unresolved} unresolved`);
console.log(`  [INFO] self-referential links -- ${selfRefs} found`);

// Inverse-of mutuality: every declared A->B must have a declared B->A.
const edgeSet = new Set(inverseEdges.map((e) => `${e.from}=>${e.to}`));
let asymmetric = 0;

for (const e of inverseEdges) {
  if (!edgeSet.has(`${e.to}=>${e.from}`)) {
    report(false, `inverse-of not mutual: ${e.from} -> ${e.to}`, `${e.to} does not declare the inverse back`);
    asymmetric++;
  }
}

console.log(`  [INFO] inverse-of pairs -- ${inverseEdges.length} inverse link(s), ${asymmetric} one-sided`);

console.log("");

if (failures === 0) {
  console.log(`SUMMARY: cross-refs GREEN -- ${totalLinks} link(s) resolve, ${inverseEdges.length} inverse pair-link(s) mutual, no self-refs`);
  process.exit(0);
}

console.log(`SUMMARY: cross-refs RED -- ${failures} check(s) FAILED (${unresolved} unresolved, ${selfRefs} self-ref, ${asymmetric} one-sided inverse)`);
process.exit(1);
