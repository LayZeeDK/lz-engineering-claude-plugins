// Cross-reference consistency checker for the tddux-refactor references. Walks every leaf of the five catalogs
// (README excluded) and the smell leaves, the smell index, SKILL.md, principles.md and the three backing references,
// and asserts:
//   - every intra-repo Markdown cross-link `](target.md[#anchor])` resolves: the target file exists and, when an
//     #anchor is given, it matches a GitHub-style heading slug in that file;
//   - links whose target is principles.md are file-level: the file must exist, and no #anchor into it is resolved
//     (it is a hub doc named by link text);
//   - no file links to itself through a `.md` link (a bare `](#fragment)` is not scanned);
//   - inverse-of pairs between refactorings-catalog leaves are mutual: a line that mentions "inverse" and links leaf
//     B from leaf A needs such a line in B linking back to A.
// A listed source file that is missing fails, and so does a core catalog that contributes no file (the scan floor),
// so a moved folder cannot make the link set empty and green. The link scan does not strip code fences: leaf
// examples are TypeScript and carry no Markdown links.
//   node .claude/skills/tddux-refactor-workspace/tools/check-crossrefs.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { githubSlug } from "./lib/catalog-walk.ts";
import { failureCount, formatLine, type ReportLine, type ReportRow, row, text } from "./lib/report.ts";

export interface CrossrefCounts {
  readonly links: number;
  readonly unresolved: number;
  readonly selfRefs: number;
  readonly inverseLinks: number;
  readonly oneSided: number;
}

export interface CrossrefResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  readonly counts: CrossrefCounts;
}

interface Edge {
  readonly from: string;
  readonly to: string;
}

const isDir = (p: string): boolean => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

// GitHub-flavored heading -> anchor slug (github-slugger rules; duplicate slugs get -1, -2 ...).
const slugsFor = (content: string): ReadonlySet<string> => {
  const seen = new Map<string, number>();

  return new Set(
    content.split(/\r?\n/).flatMap((line) => {
      const heading = /^#{1,6}\s+(.+?)\s*#*\s*$/.exec(line)?.[1];

      if (heading === undefined) {
        return [];
      }

      const base = githubSlug(heading);
      const count = seen.get(base);

      seen.set(base, count === undefined ? 0 : count + 1);

      return [count === undefined ? base : `${base}-${String(count + 1)}`];
    }),
  );
};

const collectLeafFiles = (dir: string): string[] => {
  if (!isDir(dir)) {
    return [];
  }

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && entry.name.toLowerCase() !== "readme.md")
    .map((entry) => path.join(dir, entry.name));
};

// Markdown link scan: the URL part of every ](...) that points at a .md file.
const linkRe = /\]\(([^)\s]+\.md(?:#[^)\s]+)?)\)/g;

// Reads the references under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkCrossrefs(repoRoot: string): CrossrefResult {
  const references = path.resolve(repoRoot, "plugins", "tddux", "skills", "tddux-refactor", "references");
  const pluginReferences = path.resolve(repoRoot, "plugins", "tddux", "references");
  const catalog = path.join(references, "refactorings-catalog");
  const smellsIndex = path.join(references, "smells.md");
  // Every outbound link of these leaves is resolution-checked, but only refactorings-catalog leaves take part in the
  // inverse-of mutuality check, so one-way links between the other catalogs are not asked to be mutual.
  const coreGroups = [
    ["refactorings-catalog", collectLeafFiles(catalog)],
    ["pattern-refactorings-catalog", collectLeafFiles(path.join(references, "pattern-refactorings-catalog"))],
    ["patterns-catalog", collectLeafFiles(path.join(references, "patterns-catalog"))],
    ["extra-patterns-catalog", collectLeafFiles(path.join(references, "extra-patterns-catalog"))],
    ["functional-catalog", collectLeafFiles(path.join(references, "functional-catalog"))],
    ["smells", collectLeafFiles(path.join(references, "smells"))],
  ] as const;
  // The coach router sits one folder up from references/; principles.md is also a file-level link target below.
  const listed = [
    path.join(references, "..", "SKILL.md"),
    path.join(references, "principles.md"),
    path.join(pluginReferences, "red-green-refactor.md"),
    path.join(references, "tidying.md"),
    path.join(references, "refactoring-without-tests.md"),
  ];
  const sourceFiles = [...coreGroups.flatMap(([, files]) => files), ...(fs.existsSync(smellsIndex) ? [smellsIndex] : []), ...listed.filter((file) => fs.existsSync(file))];
  const missingRows = listed.filter((file) => !fs.existsSync(file)).map((file) => row(false, "listed source file exists", path.relative(repoRoot, file)));
  const emptyGroups = coreGroups.filter(([, files]) => files.length === 0).map(([name]) => name);
  const floorRow = row(emptyGroups.length === 0, "scan floor -- every core catalog contributes source files", emptyGroups.length === 0 ? "" : `empty: ${emptyGroups.join(", ")}`);
  const anchorCache = new Map<string, ReadonlySet<string>>();
  const anchorsOf = (file: string): ReadonlySet<string> => {
    const cached = anchorCache.get(file);

    if (cached !== undefined) {
      return cached;
    }

    const anchors = slugsFor(fs.readFileSync(file, "utf8"));

    anchorCache.set(file, anchors);

    return anchors;
  };
  const inverseEdges: Edge[] = [];
  let links = 0;
  let unresolved = 0;
  let selfRefs = 0;

  const linkRows = (file: string, line: string): ReportRow[] => {
    const srcBase = path.basename(file, ".md");
    const srcResolved = path.resolve(file);
    const isInverseLine = /\binverse\b/i.test(line);

    return [...line.matchAll(linkRe)].flatMap((match): ReportRow[] => {
      const target = match[1] ?? "";
      const [rel = "", anchor] = target.split("#");
      const targetPath = path.resolve(path.dirname(file), rel);

      links++;

      if (targetPath === srcResolved) {
        selfRefs++;

        return [row(false, `self-referential link in ${srcBase}.md`, `-> ${target}`)];
      }

      if (path.basename(targetPath).toLowerCase() === "principles.md") {
        if (fs.existsSync(targetPath)) {
          return [];
        }

        unresolved++;

        return [row(false, `${srcBase}.md -> ${rel}`, "principles hub not found")];
      }

      if (!fs.existsSync(targetPath)) {
        unresolved++;

        return [row(false, `${srcBase}.md -> ${target}`, "target file not found")];
      }

      if (anchor !== undefined && anchor !== "" && !anchorsOf(targetPath).has(anchor)) {
        unresolved++;

        return [row(false, `${srcBase}.md -> ${target}`, "anchor does not resolve")];
      }

      if (isInverseLine && path.dirname(targetPath) === catalog && path.dirname(srcResolved) === catalog) {
        inverseEdges.push({ from: srcBase, to: path.basename(targetPath, ".md") });
      }

      return [];
    });
  };

  const sourceRows = sourceFiles.flatMap((file) => fs.readFileSync(file, "utf8").split(/\r?\n/).flatMap((line) => linkRows(file, line)));
  const edgeSet = new Set(inverseEdges.map((edge) => `${edge.from}=>${edge.to}`));
  const inverseRows = inverseEdges
    .filter((edge) => !edgeSet.has(`${edge.to}=>${edge.from}`))
    .map((edge) => row(false, `inverse-of not mutual: ${edge.from} -> ${edge.to}`, `${edge.to} does not declare the inverse back`));

  return {
    lines: [
      ...missingRows,
      floorRow,
      text("Cross-reference consistency check (phase-gate; full at 07-10)"),
      text(`  references dir: ${path.relative(repoRoot, references)}`),
      text(`  source files: ${String(sourceFiles.length)}`),
      text(""),
      ...sourceRows,
      text(`  [INFO] cross-links checked -- ${String(links)} link(s), ${String(unresolved)} unresolved`),
      text(`  [INFO] self-referential links -- ${String(selfRefs)} found`),
      ...inverseRows,
      text(`  [INFO] inverse-of pairs -- ${String(inverseEdges.length)} inverse link(s), ${String(inverseRows.length)} one-sided`),
      text(""),
    ],
    counts: { links, unresolved, selfRefs, inverseLinks: inverseEdges.length, oneSided: inverseRows.length },
  };
}

export function summaryLine(counts: CrossrefCounts, failures: number): string {
  if (failures === 0) {
    return `SUMMARY: cross-refs GREEN -- ${String(counts.links)} link(s) resolve, ${String(counts.inverseLinks)} inverse pair-link(s) mutual, no self-refs`;
  }

  return `SUMMARY: cross-refs RED -- ${String(failures)} check(s) FAILED (${String(counts.unresolved)} unresolved, ${String(counts.selfRefs)} self-ref, ${String(counts.oneSided)} one-sided inverse)`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, counts } = checkCrossrefs(path.resolve(import.meta.dirname, "..", "..", "..", ".."));
  const failures = failureCount(lines);

  lines.forEach((line) => console.log(formatLine(line)));
  console.log(summaryLine(counts, failures));

  if (failures !== 0) {
    process.exitCode = 1;
  }
}
