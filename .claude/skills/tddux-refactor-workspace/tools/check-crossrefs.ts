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
import { anchorsOf, catalogFolders, leafFiles, referencesDir } from "./lib/catalog-walk.ts";
import { printReport } from "./lib/leaf-catalog.ts";
import { type ReportLine, type ReportRow, row, text } from "./lib/report.ts";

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

type LinkCheck =
  | { readonly kind: "self" | "unresolved"; readonly row: ReportRow }
  | { readonly kind: "resolved"; readonly edge: Edge | null };

// Markdown link scan: the URL part of every ](...) that points at a .md file.
const linkRe = /\]\(([^)\s]+\.md(?:#[^)\s]+)?)\)/g;

// Reads the references under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkCrossrefs(repoRoot: string): CrossrefResult {
  const references = path.resolve(referencesDir(repoRoot));
  const pluginReferences = path.resolve(repoRoot, "plugins", "tddux", "references");
  const catalog = path.join(references, catalogFolders.refactorings);
  const smellsIndex = path.join(references, "smells.md");
  // Every outbound link of these leaves is resolution-checked, but only refactorings-catalog leaves take part in the
  // inverse-of mutuality check, so one-way links between the other catalogs are not asked to be mutual.
  const coreGroups = [
    catalogFolders.refactorings,
    catalogFolders.patternRefactorings,
    catalogFolders.patterns,
    catalogFolders.extraPatterns,
    catalogFolders.functional,
    catalogFolders.smells,
  ].map((name) => [name, leafFiles(path.join(references, name))] as const);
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
  // One checked link: a failing row for a self-reference or an unresolved target, or a resolved link that may be an
  // inverse-of edge.
  const checkLink = (file: string, isInverseLine: boolean, target: string): LinkCheck => {
    const srcBase = path.basename(file, ".md");
    const srcResolved = path.resolve(file);
    const [rel = "", anchor] = target.split("#");
    const targetPath = path.resolve(path.dirname(file), rel);

    if (targetPath === srcResolved) {
      return { kind: "self", row: row(false, `self-referential link in ${srcBase}.md`, `-> ${target}`) };
    }

    if (path.basename(targetPath).toLowerCase() === "principles.md") {
      return fs.existsSync(targetPath)
        ? { kind: "resolved", edge: null }
        : { kind: "unresolved", row: row(false, `${srcBase}.md -> ${rel}`, "principles hub not found") };
    }

    if (!fs.existsSync(targetPath)) {
      return { kind: "unresolved", row: row(false, `${srcBase}.md -> ${target}`, "target file not found") };
    }

    if (anchor !== undefined && anchor !== "" && !anchorsOf(targetPath).has(anchor)) {
      return { kind: "unresolved", row: row(false, `${srcBase}.md -> ${target}`, "anchor does not resolve") };
    }

    const isInverseEdge = isInverseLine && path.dirname(targetPath) === catalog && path.dirname(srcResolved) === catalog;

    return { kind: "resolved", edge: isInverseEdge ? { from: srcBase, to: path.basename(targetPath, ".md") } : null };
  };

  const checks = sourceFiles.flatMap((file) =>
    fs
      .readFileSync(file, "utf8")
      .split(/\r?\n/)
      .flatMap((line) => {
        const isInverseLine = /\binverse\b/i.test(line);

        return [...line.matchAll(linkRe)].flatMap(([, target]) => (target === undefined ? [] : [checkLink(file, isInverseLine, target)]));
      }),
  );
  const sourceRows = checks.flatMap((check) => (check.kind === "resolved" ? [] : [check.row]));
  const inverseEdges = checks.flatMap((check) => (check.kind === "resolved" && check.edge !== null ? [check.edge] : []));
  const links = checks.length;
  const unresolved = checks.filter(({ kind }) => kind === "unresolved").length;
  const selfRefs = checks.filter(({ kind }) => kind === "self").length;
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

  process.exitCode = printReport(lines, (failures) => summaryLine(counts, failures), console.log);
}
