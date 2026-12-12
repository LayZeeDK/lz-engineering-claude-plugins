// Completeness and per-leaf contract checker for the GoF patterns catalog. The catalog is one leaf file per pattern
// under patterns-catalog/<slug>.md (README.md is the index, not a leaf). Repository-only; nothing here ships with the
// plugin. Asserts:
//   - each of the 23 canonical GoF names (Creational 5 / Structural 7 / Behavioral 11) is the level-1 heading of
//     exactly one leaf, with no duplicate and no unknown or misspelled heading;
//   - each leaf file name is the kebab-case slug of its heading name (the cross-link target);
//   - each leaf carries the five-section contract: `## Intent`, `## Applicability`, `## Consequences`, `## Example`
//     (with a ts fence inside it) and `## Related patterns`; the optional leading `Also known as:` line is not
//     asserted;
//   - `## Consequences` has at least one content line; a liability is not required, since some patterns have only
//     benefits;
//   - the Singleton leaf's `## Consequences` body mentions Dependency Injection;
//   - the Singleton, Composite and Iterator leaves each carry their exact Kerievsky Away back-link (presence only;
//     check-crossrefs resolves links);
//   - each leaf's first `## Applicability` line appears verbatim in its README row;
//   - the README carries the three family headings;
//   - no draft-scaffolding phrase is left in a leaf.
// check-hygiene guards against verbatim GoF text and non-ASCII bytes.
//   node .claude/skills/tddux-refactor-workspace/tools/check-gof.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { catalogFolders, type Leaf, plainLink, readLeaves, readmeRowsBySlug, referencesDir } from "./lib/catalog-walk.ts";
import { checkLeafCatalog, printReport } from "./lib/leaf-catalog.ts";
import { patternContractMissing } from "./lib/pattern-contract.ts";
import { type ReportLine, row, text } from "./lib/report.ts";

// The 23 canonical GoF pattern names (public facts, Design Patterns catalog), grouped by the three
// families. Family counts: 5 + 7 + 11 = 23.
const creational = [
  "Abstract Factory",
  "Builder",
  "Factory Method",
  "Prototype",
  "Singleton",
] as const;

const structural = [
  "Adapter",
  "Bridge",
  "Composite",
  "Decorator",
  "Facade",
  "Flyweight",
  "Proxy",
] as const;

const behavioral = [
  "Chain of Responsibility",
  "Command",
  "Interpreter",
  "Iterator",
  "Mediator",
  "Memento",
  "Observer",
  "State",
  "Strategy",
  "Template Method",
  "Visitor",
] as const;

// family -> its names, in the order the checker reports them.
const families = [
  ["Creational", creational],
  ["Structural", structural],
  ["Behavioral", behavioral],
] as const;

export const names: readonly string[] = [...creational, ...structural, ...behavioral];

// For exactly these 3 leaves, the exact Kerievsky Away back-link string must appear in the leaf body (presence
// only; check-crossrefs resolves it).
const requiredAway: ReadonlyMap<string, string> = new Map([
  ["Singleton", "../pattern-refactorings-catalog/inline-singleton.md#inline-singleton"],
  ["Composite", "../pattern-refactorings-catalog/encapsulate-composite-with-builder.md#encapsulate-composite-with-builder"],
  ["Iterator", "../pattern-refactorings-catalog/move-accumulation-to-visitor.md#move-accumulation-to-visitor"],
]);

export interface GofResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many canonical names have exactly one leaf.
  readonly present: number;
}

// The GoF-only rules: the Singleton Dependency Injection assist and the required Away back-links.
const gofRules = (name: string, leaf: Leaf, consequences: string | null): string[] => {
  const link = requiredAway.get(name);

  return [
    ...(name === "Singleton" && consequences !== null && !/dependency injection/i.test(consequences) ? ["Singleton Consequences must cite Dependency Injection"] : []),
    ...(link !== undefined && !leaf.text.includes(link) ? [`required Away link ${link}`] : []),
  ];
};

// Reads the catalog under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkGof(repoRoot: string): GofResult {
  const catalog = path.join(referencesDir(repoRoot), catalogFolders.patterns);
  const readme = path.join(catalog, "README.md");
  const readmeText = fs.existsSync(readme) ? fs.readFileSync(readme, "utf8") : null;
  const leaves = readLeaves(catalog, repoRoot);
  const readmeRows = readmeRowsBySlug(readme, plainLink);
  const { headingRows, entryRows, unknownRows, present } = checkLeafCatalog(
    leaves,
    families.flatMap(([family, members]) => members.map((name) => ({ name, family }))),
    ({ name }, leaf) => patternContractMissing(name, leaf, readmeRows, (consequences) => gofRules(name, leaf, consequences)),
    ({ name, family }) => `[${family}] ${name}`,
  );
  const familyRows = families.map(([family]) =>
    row(readmeText !== null && new RegExp(`^##\\s+.*\\b${family}\\b`, "m").test(readmeText), `README family heading: ${family}`, ""),
  );

  return {
    lines: [
      ...headingRows,
      text("GOF-01 GoF catalog completeness + per-leaf contract check (23-scope)"),
      text(`  catalog dir: ${path.relative(repoRoot, catalog)}`),
      text(`  leaf files found: ${String(leaves.length)}`),
      text(""),
      ...entryRows,
      ...unknownRows,
      ...familyRows,
      text(""),
    ],
    present,
  };
}

export function summaryLine(present: number, failures: number): string {
  if (failures === 0) {
    return `SUMMARY: GOF-01 GREEN -- ${String(present)}/${String(names.length)} patterns present with 5-section contract + family index`;
  }

  return `SUMMARY: GOF-01 RED -- ${String(present)}/${String(names.length)} present, ${String(failures)} check(s) FAILED`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkGof(path.resolve(import.meta.dirname, "..", "..", "..", ".."));

  process.exitCode = printReport(lines, (failures) => summaryLine(present, failures), console.log);
}
