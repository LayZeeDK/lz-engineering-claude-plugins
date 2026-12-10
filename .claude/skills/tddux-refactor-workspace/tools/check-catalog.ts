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
import { catalogFolders, type Leaf, plainLink, readLeaves, readmeRowsBySlug, referencesDir, slugFor } from "./lib/catalog-walk.ts";
import { failureCount, formatLine, type ReportLine, type ReportRow, row, text } from "./lib/report.ts";
import { scaffoldPatterns } from "./lib/scaffold-phrases.ts";
import { sectionBody } from "./lib/section-body.ts";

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

const expected = 62;

// Provenance: exactly one web-only leaf; no web-example leaf (Split Phase is a normal in-book Ch.6 refactoring).
const webOnly: ReadonlySet<string> = new Set(["Return Modified Value"]);

export interface CatalogResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many canonical names have exactly one leaf.
  readonly present: number;
}

// What a single leaf is missing from its contract, provenance, scaffold and README-mirror checks.
const missingParts = (name: string, leaf: Leaf, readmeRows: ReadonlyMap<string, readonly string[]>): string[] => {
  const expectedSlug = slugFor(name);
  const missing: string[] = [];

  if (leaf.base !== expectedSlug) {
    missing.push(`filename ${leaf.base}.md != ${expectedSlug}.md`);
  }

  if (!/^Use when:\s*\S/m.test(leaf.text)) {
    missing.push("Use when: line");
  }

  if (!/^##\s+Motivation\s*$/m.test(leaf.text)) {
    missing.push("## Motivation");
  }

  if (!/^##\s+Mechanics\s*$/m.test(leaf.text)) {
    missing.push("## Mechanics");
  }

  // Exact heading (not `\b`) so the presence check agrees with the sectionBody match below: a decorated
  // `## Example (Before -> After)` must not pass presence while sectionBody fails to find it.
  if (!/^##\s+Example\s*$/m.test(leaf.text)) {
    missing.push("## Example");
  }

  // The ts/js fence must live INSIDE the ## Example section, so an empty Example with a stray fence in ## Motivation
  // cannot pass. Fowler leaves allow JS, unlike the ts-only GoF leaves.
  const exampleBody = sectionBody(leaf.text, "Example");

  if (exampleBody === null || !/```(ts|typescript|js|javascript)\b/.test(exampleBody)) {
    missing.push("ts/js fence in ## Example");
  }

  const hasWebOnly = /\[web-only\]/.test(leaf.text);
  const hasWebExample = /\[web-example\]/.test(leaf.text);

  if (webOnly.has(name) && !hasWebOnly) {
    missing.push("[web-only] marker");
  }

  if (!webOnly.has(name) && hasWebOnly) {
    missing.push("unexpected [web-only] marker");
  }

  if (hasWebExample) {
    missing.push("unexpected [web-example] marker");
  }

  scaffoldPatterns.filter((re) => re.test(leaf.text)).forEach((re) => missing.push(`scaffolding phrase ${String(re)}`));

  const useWhen = /^Use when:\s*(.+?)\s*$/m.exec(leaf.text)?.[1];

  if (useWhen !== undefined) {
    const rowLines = readmeRows.get(expectedSlug) ?? [];

    if (rowLines.length === 0) {
      missing.push("no README index row");
    } else if (!rowLines.some((line) => line.includes(useWhen))) {
      missing.push("Use-when not mirrored in README row");
    }
  }

  return missing;
};

// Reads the catalog under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkCatalog(repoRoot: string): CatalogResult {
  const catalog = path.join(referencesDir(repoRoot), catalogFolders.refactorings);
  const leaves = readLeaves(catalog, repoRoot);
  const headingRows = leaves.flatMap((leaf) =>
    leaf.name === null ? [row(false, `leaf ${leaf.base}.md has exactly one level-1 heading`, `found ${String(leaf.h1Count)}`)] : [],
  );
  const readmeRows = readmeRowsBySlug(path.join(catalog, "README.md"), plainLink);
  const byName = (name: string): Leaf[] => leaves.filter((leaf) => leaf.name === name);
  const nameRows = names.map((name): ReportRow => {
    const matches = byName(name);
    const [leaf] = matches;

    if (leaf === undefined) {
      return row(false, name, "0 leaves found");
    }

    if (matches.length > 1) {
      return row(false, name, `${String(matches.length)} leaves (expected exactly 1)`);
    }

    const missing = missingParts(name, leaf, readmeRows);

    return row(missing.length === 0, name, missing.length === 0 ? "" : `missing: ${missing.join("; ")}`);
  });
  const canonical: ReadonlySet<string> = new Set(names);
  const unknownRows = leaves.flatMap((leaf) =>
    leaf.name !== null && !canonical.has(leaf.name) ? [row(false, `unknown leaf heading: ${leaf.name}`, leaf.file)] : [],
  );

  return {
    lines: [
      ...headingRows,
      text("FWL-01 refactorings catalog completeness + per-leaf contract check (62-scope)"),
      text(`  catalog dir: ${path.relative(repoRoot, catalog)}`),
      text(`  leaf files found: ${String(leaves.length)}`),
      text(""),
      ...nameRows,
      ...unknownRows,
      text(""),
    ],
    present: names.filter((name) => byName(name).length === 1).length,
  };
}

export function summaryLine(present: number, failures: number): string {
  if (failures === 0) {
    return `SUMMARY: FWL-01 GREEN -- ${String(present)}/${String(expected)} refactorings present with contract fields + provenance`;
  }

  return `SUMMARY: FWL-01 RED -- ${String(present)}/${String(expected)} present, ${String(failures)} check(s) FAILED`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkCatalog(path.resolve(import.meta.dirname, "..", "..", "..", ".."));
  const failures = failureCount(lines);

  lines.forEach((line) => console.log(formatLine(line)));
  console.log(summaryLine(present, failures));

  if (failures !== 0) {
    process.exitCode = 1;
  }
}
