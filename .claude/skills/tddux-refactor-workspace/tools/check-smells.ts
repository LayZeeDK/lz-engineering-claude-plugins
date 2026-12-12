// Smell taxonomy checker. The 24 Fowler Ch.3 bad smells and the four pattern-directed smells are one leaf file per
// smell under references/smells/<slug>.md, with a navigation-only index at references/smells.md. Asserts:
//   - each listed smell name is the level-1 heading of exactly one leaf, whose file name is the kebab-case slug of the
//     name, and no leaf heading is on neither list;
//   - each smell leaf carries a one-line `Recognize by:` selector and a `## Candidate refactorings` section with at
//     least one link into refactorings-catalog or pattern-refactorings-catalog, every one resolving (the file exists
//     and its #anchor matches a heading);
//   - smells.md links each of the 24 leaves, and every row that links a smell leaf carries a recognize-by cue.
// The smell sets come from the two lists below; tools/evals/check-provenance.ts fails a leftover `Source:` line,
// tree-wide.
//   node .claude/skills/tddux-refactor-workspace/tools/check-smells.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { anchorsOf, catalogFolders, type Leaf, readLeaves, referencesDir, slugFor } from "./lib/catalog-walk.ts";
import { checkLeafCatalog, printReport } from "./lib/leaf-catalog.ts";
import { type ReportLine, type ReportRow, row, text } from "./lib/report.ts";

// The 24 canonical 2nd-ed Fowler bad-smell names (public facts, Ch.3).
const smells = [
  "Mysterious Name",
  "Duplicated Code",
  "Long Function",
  "Long Parameter List",
  "Global Data",
  "Mutable Data",
  "Divergent Change",
  "Shotgun Surgery",
  "Feature Envy",
  "Data Clumps",
  "Primitive Obsession",
  "Repeated Switches",
  "Loops",
  "Lazy Element",
  "Speculative Generality",
  "Temporary Field",
  "Message Chains",
  "Middle Man",
  "Insider Trading",
  "Large Class",
  "Alternative Classes with Different Interfaces",
  "Data Class",
  "Refused Bequest",
  "Comments",
] as const;

const expected = smells.length;

// The four pattern-directed smells (Kerievsky Ch.4) with no counterpart among the 24 above. The other Ch.4 smells
// are the same smells as entries in the list above and share their leaves.
const patternDirectedSmells = ["Conditional Complexity", "Indecent Exposure", "Combinatorial Explosion", "Oddball Solution"] as const;

interface SmellEntry {
  readonly name: string;
  readonly patternDirected: boolean;
}

export interface SmellsResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many of the 24 smells have exactly one leaf.
  readonly present: number;
}

// The navigation index rows: a recognize-by cue per linked smell, and a link to each of the 24 leaves.
const indexRows = (smellsIndex: string): ReportRow[] => {
  if (!fs.existsSync(smellsIndex)) {
    return [row(false, "smells.md index exists", "not found")];
  }

  const indexText = fs.readFileSync(smellsIndex, "utf8");
  const indexLines = indexText.split(/\r?\n/);
  // A row is the text after the previous smell-link line up to and including this link line; each row needs its own
  // recognize-by cue, so one stray cue cannot cover rows that dropped theirs.
  const smellLinkRe = /\]\((?:\.\/)?smells\/[a-z0-9-]+\.md(?:#[^)\s]+)?\)/i;
  const recognizeRe = /recognize by:/i;
  const linkLineIdxs = indexLines.flatMap((line, i) => (smellLinkRe.test(line) ? [i] : []));
  const cueLabel = "smells.md carries a recognize-by cue per linked smell (co-occurrence)";
  const rowsMissingCue = linkLineIdxs.flatMap((idx, n) => {
    const scope = indexLines.slice((linkLineIdxs[n - 1] ?? -1) + 1, idx + 1).join("\n");

    return recognizeRe.test(scope) ? [] : [String(indexLines[idx]).trim()];
  });
  const cueRow =
    linkLineIdxs.length === 0
      ? row(false, cueLabel, "no smell-leaf links found")
      : row(rowsMissingCue.length === 0, cueLabel, rowsMissingCue.length === 0 ? "" : `${String(rowsMissingCue.length)} linked row(s) without a recognize-by cue: ${rowsMissingCue.join(" | ")}`);
  const indexMissing = smells
    .map((name) => slugFor(name))
    .filter((slug) => !new RegExp(`\\]\\((?:\\./)?smells/${slug}\\.md(?:#[^)\\s]+)?\\)`).test(indexText));
  const indexed = smells.length - indexMissing.length;

  return [
    cueRow,
    row(
      indexed === expected,
      `smells.md links all ${String(expected)} smell leaves`,
      indexed === expected ? "" : `${String(indexed)}/${String(expected)}; missing: ${indexMissing.join(", ")}`,
    ),
  ];
};

// Reads the smell leaves and index under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkSmells(repoRoot: string): SmellsResult {
  const references = referencesDir(repoRoot);
  const smellsDir = path.join(references, catalogFolders.smells);
  const leaves = readLeaves(smellsDir, repoRoot);

  // Every candidate link resolves against references/smells/, which also reaches ../pattern-refactorings-catalog/.
  const candidateProblems = (leaf: Leaf): { count: number; problems: string[] } => {
    const linkRe = /\]\(([^)\s]*(?:refactorings|pattern-refactorings)-catalog\/[a-z0-9-]+\.md(?:#[^)\s]+)?)\)/g;
    const matches = [...leaf.text.matchAll(linkRe)];
    const problems = matches.flatMap((match) => {
      const [head, anchor] = String(match[1]).split("#");
      const rel = String(head);
      const targetPath = path.resolve(smellsDir, rel);

      if (!fs.existsSync(targetPath)) {
        return [`${rel} (missing)`];
      }

      return anchor !== undefined && anchor !== "" && !anchorsOf(targetPath).has(anchor) ? [`${rel}#${anchor} (anchor)`] : [];
    });

    return { count: matches.length, problems };
  };

  // The smell-leaf contract both lists share: filename == slug, a `Recognize by:` selector, a `## Candidate
  // refactorings` section, and at least one resolving candidate link.
  const contractMissing = ({ name }: SmellEntry, leaf: Leaf): string[] => {
    const expectedSlug = slugFor(name);
    const { count, problems } = candidateProblems(leaf);

    return [
      ...(leaf.base === expectedSlug ? [] : [`filename ${leaf.base}.md != ${expectedSlug}.md`]),
      ...(/^Recognize by:\s*\S/m.test(leaf.text) ? [] : ["Recognize by: line"]),
      ...(/^##\s+Candidate refactorings\s*$/m.test(leaf.text) ? [] : ["## Candidate refactorings"]),
      ...(count === 0 ? ["no candidate-refactoring links"] : []),
      ...(problems.length === 0 ? [] : [`unresolved candidates: ${problems.join(", ")}`]),
    ];
  };

  const entries: readonly SmellEntry[] = [
    ...smells.map((name) => ({ name, patternDirected: false })),
    ...patternDirectedSmells.map((name) => ({ name, patternDirected: true })),
  ];
  const { headingRows, entryRows, unknownRows } = checkLeafCatalog(leaves, entries, contractMissing, ({ name, patternDirected }) =>
    patternDirected ? `pattern-directed smell ${name}` : name,
  );

  return {
    lines: [
      ...headingRows,
      text("FWL-02 smell taxonomy check (smell-leaf model)"),
      text(`  smells dir: ${path.relative(repoRoot, smellsDir)}`),
      text(`  smell leaves found: ${String(leaves.length)}`),
      text(""),
      ...entryRows,
      ...unknownRows,
      ...indexRows(path.join(references, "smells.md")),
      text(""),
    ],
    present: smells.filter((name) => leaves.filter((leaf) => leaf.name === name).length === 1).length,
  };
}

export function summaryLine(present: number, failures: number): string {
  if (failures === 0) {
    return `SUMMARY: FWL-02 GREEN -- ${String(present)}/${String(expected)} smell leaves with contract + navigation index`;
  }

  return `SUMMARY: FWL-02 RED -- ${String(present)}/${String(expected)} smell leaves, ${String(failures)} check(s) FAILED`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkSmells(path.resolve(import.meta.dirname, "..", "..", "..", ".."));

  process.exitCode = printReport(lines, (failures) => summaryLine(present, failures), console.log);
}
