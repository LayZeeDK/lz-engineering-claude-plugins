// The frame the catalog checkers share, and their entry runner. Each checker keeps its own canonical names and its own
// per-leaf rules. Repository-only; nothing here ships with the plugin.
import type { Leaf } from './catalog-walk.ts';
import { failureCount, formatLine, type ReportLine, type ReportRow, row } from './report.ts';

export interface LeafCatalogRows {
  // A FAIL row for each leaf without exactly one level-1 heading.
  readonly headingRows: readonly ReportRow[];
  // One row per canonical entry, in entry order.
  readonly entryRows: readonly ReportRow[];
  // A FAIL row for each leaf whose heading names no entry.
  readonly unknownRows: readonly ReportRow[];
  // How many entries have exactly one leaf.
  readonly present: number;
}

// Matches each canonical entry to the leaf whose heading is its name: none or more than one is a FAIL row, and one is
// checked with missingParts, which lists what the leaf lacks.
export function checkLeafCatalog<TEntry extends { readonly name: string }>(
  leaves: readonly Leaf[],
  entries: readonly TEntry[],
  missingParts: (entry: TEntry, leaf: Leaf) => readonly string[],
  label: (entry: TEntry) => string = ({ name }) => name,
): LeafCatalogRows {
  const byName = (name: string): Leaf[] => leaves.filter((leaf) => leaf.name === name);
  const canonical: ReadonlySet<string> = new Set(entries.map(({ name }) => name));

  return {
    headingRows: leaves.flatMap((leaf) =>
      leaf.name === null ? [row(false, `leaf ${leaf.base}.md has exactly one level-1 heading`, `found ${String(leaf.h1Count)}`)] : [],
    ),
    entryRows: entries.map((entry): ReportRow => {
      const matches = byName(entry.name);
      const [leaf] = matches;

      if (leaf === undefined) {
        return row(false, label(entry), '0 leaves found');
      }

      if (matches.length > 1) {
        return row(false, label(entry), `${String(matches.length)} leaves (expected exactly 1)`);
      }

      const missing = missingParts(entry, leaf);

      return row(missing.length === 0, label(entry), missing.length === 0 ? '' : `missing: ${missing.join('; ')}`);
    }),
    unknownRows: leaves.flatMap((leaf) =>
      leaf.name !== null && !canonical.has(leaf.name) ? [row(false, `unknown leaf heading: ${leaf.name}`, leaf.file)] : [],
    ),
    present: entries.filter(({ name }) => byName(name).length === 1).length,
  };
}

// Prints a checker's lines and then its SUMMARY line, and returns the exit code: 1 when a row failed.
export function printReport(lines: readonly ReportLine[], summary: (failures: number) => string, print: (line: string) => void): number {
  const failures = failureCount(lines);

  lines.forEach((line) => print(formatLine(line)));
  print(summary(failures));

  return failures === 0 ? 0 : 1;
}
