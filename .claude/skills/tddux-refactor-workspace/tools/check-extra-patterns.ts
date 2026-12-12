// Completeness and per-leaf contract checker for the extra-patterns catalog. The catalog is one leaf file per pattern
// under extra-patterns-catalog/<slug>.md (README.md is the index, not a leaf). Repository-only; nothing here ships
// with the plugin. Asserts:
//   - each of the 5 canonical extra names (Null Object, Factory, Creation Method, Composed Method, Collecting
//     Parameter) is the level-1 heading of exactly one leaf, with no duplicate and no unknown or misspelled heading;
//   - each leaf file name is the kebab-case slug of its heading name (the cross-link target);
//   - each leaf carries the same five-section contract as the GoF leaves: `## Intent`, `## Applicability`,
//     `## Consequences`, `## Example` (with a ts fence inside it) and `## Related patterns`; the optional leading
//     `Also known as:` line is not asserted;
//   - `## Consequences` has at least one content line; a liability is not required;
//   - each leaf's first `## Applicability` line appears verbatim in its README row;
//   - no draft-scaffolding phrase is left in a leaf.
// The index is flat: no family grouping, no required Away links and no Singleton assist, which are GoF-only.
// check-hygiene guards against verbatim text and non-ASCII bytes.
//   node .claude/skills/tddux-refactor-workspace/tools/check-extra-patterns.ts
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { catalogFolders, plainLink, readLeaves, readmeRowsBySlug, referencesDir } from "./lib/catalog-walk.ts";
import { checkLeafCatalog, printReport } from "./lib/leaf-catalog.ts";
import { patternContractMissing } from "./lib/pattern-contract.ts";
import { type ReportLine, text } from "./lib/report.ts";

// The 5 extra patterns: non-GoF-23 patterns Kerievsky documents with pattern-grade material. Flat set (no family
// grouping).
export const names = [
  "Null Object",
  "Factory",
  "Creation Method",
  "Composed Method",
  "Collecting Parameter",
] as const;

export interface ExtraPatternsResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many canonical names have exactly one leaf.
  readonly present: number;
}

// Reads the catalog under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkExtraPatterns(repoRoot: string): ExtraPatternsResult {
  const catalog = path.join(referencesDir(repoRoot), catalogFolders.extraPatterns);
  const leaves = readLeaves(catalog, repoRoot);
  const readmeRows = readmeRowsBySlug(path.join(catalog, "README.md"), plainLink);
  const { headingRows, entryRows, unknownRows, present } = checkLeafCatalog(
    leaves,
    names.map((name) => ({ name })),
    ({ name }, leaf) => patternContractMissing(name, leaf, readmeRows, () => []),
  );

  return {
    lines: [
      ...headingRows,
      text("XTR-01 extra-patterns catalog completeness + per-leaf contract check (5-scope)"),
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
    return `SUMMARY: XTR-01 GREEN -- ${String(present)}/${String(names.length)} extra patterns present with 5-section contract`;
  }

  return `SUMMARY: XTR-01 RED -- ${String(present)}/${String(names.length)} present, ${String(failures)} check(s) FAILED`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkExtraPatterns(path.resolve(import.meta.dirname, "..", "..", "..", ".."));

  process.exitCode = printReport(lines, (failures) => summaryLine(present, failures), console.log);
}
