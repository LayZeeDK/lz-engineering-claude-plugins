// Honesty-gate parser: the source-to-recommendation map in provenance/principle-backing-sources.md is a pipe table
// with exactly three columns -- [Recommendation](doc.md) | Source | Access tier. A row may be tagged
// "Owned; oracle-verified ..." ONLY when it is gated against a real full-text FREE essay; "Kent Beck, Test-Driven
// Development by Example" is Access: book (summary-only, never gateable), so no row may cite that book while tagged
// Owned. The check is generic over the whole table, so a future edit that flips a tier cell without checking the
// Source cell trips it too. Node builtins only; no deps. check-red-references hands it the provenance file.
const rowRe = /^\|\s*\[([^\]]+)\]\([^)]*\)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$/;
const bookRe = /test-driven development by example/i;
const ownedRe = /^owned\b/i;

// Returns the recommendation label of every table row where the Source cell cites the book AND the Access-tier cell
// is tagged Owned. Empty array = honesty gate holds.
export function findBookCitedAsOwned(text: string): string[] {
  const violations: string[] = [];

  for (const line of text.split(/\r?\n/)) {
    const match = rowRe.exec(line);

    if (!match) {
      continue;
    }

    // Stryker disable next-line StringLiteral: the three groups are not optional, so a match always sets them and no default is read
    const [, recommendation = "", source = "", tier = ""] = match;

    if (bookRe.test(source) && ownedRe.test(tier)) {
      violations.push(recommendation);
    }
  }

  return violations;
}
