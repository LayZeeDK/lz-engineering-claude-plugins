// Completeness and per-leaf contract checker for the Fowler refactorings catalog. The catalog is one leaf file per
// refactoring under refactorings-catalog/<slug>.md (README.md is the index, not a leaf). Repository-only; nothing here
// ships with the plugin. Asserts:
//   - each of the 62 canonical 2nd-ed names is the level-1 heading of exactly one leaf, with no duplicate and no
//     unknown or misspelled heading;
//   - each leaf file name is the kebab-case slug of its heading name (the cross-link target);
//   - each leaf carries a one-line `Use when:` selector and `## Motivation`, `## Mechanics` and `## Example` sections,
//     with a ts/js fence inside `## Example`;
//   - the one web-only entry (Return Modified Value) carries [web-only], no other leaf does, and no leaf carries
//     [web-example];
//   - no draft-scaffolding phrase is left in a leaf;
//   - each leaf's `Use when:` line appears verbatim in its README index row.
// The 62 are the 66 web-catalog entries minus the 4 cut 1st-ed relics.
//   node .claude/skills/tddux-refactor-workspace/tools/check-catalog.ts
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { catalogFolders, plainLink, readLeaves, readmeRowsBySlug, referencesDir } from "./lib/catalog-walk.ts";
import { fowlerContractMissing } from "./lib/fowler-contract.ts";
import { checkLeafCatalog, printReport } from "./lib/leaf-catalog.ts";
import { type ReportLine, text } from "./lib/report.ts";

// The 62 canonical 2nd-ed refactoring names (public facts, refactoring-com-overview.md).
// This is the 66-entry web catalog minus the 4 cut 1st-ed relics.
const names = [
  "Change Function Declaration",
  "Change Reference to Value",
  "Change Value to Reference",
  "Collapse Hierarchy",
  "Combine Functions into Class",
  "Combine Functions into Transform",
  "Consolidate Conditional Expression",
  "Decompose Conditional",
  "Encapsulate Collection",
  "Encapsulate Record",
  "Encapsulate Variable",
  "Extract Class",
  "Extract Function",
  "Extract Superclass",
  "Extract Variable",
  "Hide Delegate",
  "Inline Class",
  "Inline Function",
  "Inline Variable",
  "Introduce Assertion",
  "Introduce Parameter Object",
  "Introduce Special Case",
  "Move Field",
  "Move Function",
  "Move Statements into Function",
  "Move Statements to Callers",
  "Parameterize Function",
  "Preserve Whole Object",
  "Pull Up Constructor Body",
  "Pull Up Field",
  "Pull Up Method",
  "Push Down Field",
  "Push Down Method",
  "Remove Dead Code",
  "Remove Flag Argument",
  "Remove Middle Man",
  "Remove Setting Method",
  "Remove Subclass",
  "Rename Field",
  "Rename Variable",
  "Replace Command with Function",
  "Replace Conditional with Polymorphism",
  "Replace Constructor with Factory Function",
  "Replace Derived Variable with Query",
  "Replace Function with Command",
  "Replace Inline Code with Function Call",
  "Replace Loop with Pipeline",
  "Replace Nested Conditional with Guard Clauses",
  "Replace Parameter with Query",
  "Replace Primitive with Object",
  "Replace Query with Parameter",
  "Replace Subclass with Delegate",
  "Replace Superclass with Delegate",
  "Replace Temp with Query",
  "Replace Type Code with Subclasses",
  "Return Modified Value",
  "Separate Query from Modifier",
  "Slide Statements",
  "Split Loop",
  "Split Phase",
  "Split Variable",
  "Substitute Algorithm",
] as const;

// Provenance: exactly one web-only leaf; no web-example leaf (Split Phase is a normal in-book Ch.6 refactoring).
const webOnly: ReadonlySet<string> = new Set(["Return Modified Value"]);

export interface CatalogResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many canonical names have exactly one leaf.
  readonly present: number;
}

// The provenance markers a leaf must or must not carry.
const markerProblems = (name: string, leafText: string): string[] => {
  const hasWebOnly = /\[web-only\]/.test(leafText);

  return [
    ...(webOnly.has(name) && !hasWebOnly ? ["[web-only] marker"] : []),
    ...(!webOnly.has(name) && hasWebOnly ? ["unexpected [web-only] marker"] : []),
    ...(/\[web-example\]/.test(leafText) ? ["unexpected [web-example] marker"] : []),
  ];
};

// Reads the catalog under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkCatalog(repoRoot: string): CatalogResult {
  const catalog = path.join(referencesDir(repoRoot), catalogFolders.refactorings);
  const leaves = readLeaves(catalog, repoRoot);
  const readmeRows = readmeRowsBySlug(path.join(catalog, "README.md"), plainLink);
  const { headingRows, entryRows, unknownRows, present } = checkLeafCatalog(
    leaves,
    names.map((name) => ({ name })),
    ({ name }, leaf) => fowlerContractMissing(name, leaf, readmeRows, markerProblems(name, leaf.text)),
  );

  return {
    lines: [
      ...headingRows,
      text("FWL-01 refactorings catalog completeness + per-leaf contract check (62-scope)"),
      text(`  catalog dir: ${path.relative(repoRoot, catalog)}`),
      text(`  leaf files found: ${String(leaves.length)}`),
      text(""),
      ...entryRows,
      ...unknownRows,
      text(""),
    ],
    present,
  };
}

export function summaryLine(present: number, failures: number): string {
  if (failures === 0) {
    return `SUMMARY: FWL-01 GREEN -- ${String(present)}/${String(names.length)} refactorings present with contract fields + provenance`;
  }

  return `SUMMARY: FWL-01 RED -- ${String(present)}/${String(names.length)} present, ${String(failures)} check(s) FAILED`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkCatalog(path.resolve(import.meta.dirname, "..", "..", "..", ".."));

  process.exitCode = printReport(lines, (failures) => summaryLine(present, failures), console.log);
}
