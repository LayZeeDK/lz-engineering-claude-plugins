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
import { collectH1Lines, githubSlug } from "./lib/catalog-walk.ts";
import { failureCount, formatLine, type ReportLine, type ReportRow, row, text } from "./lib/report.ts";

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

const expected = 24;

// The four pattern-directed smells (Kerievsky Ch.4) with no counterpart among the 24 above. The other Ch.4 smells
// are the same smells as entries in the list above and share their leaves.
const patternDirectedSmells = ["Conditional Complexity", "Indecent Exposure", "Combinatorial Explosion", "Oddball Solution"] as const;

interface Leaf {
  // Null when the leaf does not have exactly one level-1 heading.
  readonly name: string | null;
  readonly base: string;
  readonly file: string;
  readonly text: string;
}

export interface SmellsResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many of the 24 smells have exactly one leaf.
  readonly present: number;
}

const isDir = (p: string): boolean => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

const slugFor = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// GitHub-flavored heading -> anchor slug (github-slugger rules; duplicates get -1, -2 ...).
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

// Every smell leaf, and a failing row for each leaf without exactly one level-1 heading.
const collectLeaves = (repoRoot: string, smellsDir: string): { leaves: Leaf[]; rows: ReportRow[] } => {
  const files = isDir(smellsDir)
    ? fs
        .readdirSync(smellsDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && entry.name.toLowerCase() !== "readme.md")
        .map((entry) => path.join(smellsDir, entry.name))
    : [];
  const leaves = files.map((file): Leaf => {
    const content = fs.readFileSync(file, "utf8");
    const base = path.basename(file, ".md");
    const rel = path.relative(repoRoot, file);
    const h1s = collectH1Lines(content);
    const h1 = h1s.length === 1 ? h1s[0] : undefined;

    if (h1 === undefined) {
      return { name: null, base, file: rel, text: content };
    }

    return { name: h1.replace(/^#\s+/, "").replace(/\s*\[[^\]]+\]\s*$/, "").trim(), base, file: rel, text: content };
  });
  const rows = leaves.flatMap((leaf) =>
    leaf.name === null ? [row(false, `smell leaf ${leaf.base}.md has exactly one level-1 heading`, `found ${String(collectH1Lines(leaf.text).length)}`)] : [],
  );

  return { leaves, rows };
};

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

    return recognizeRe.test(scope) ? [] : [(indexLines[idx] ?? "").trim()];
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
  const references = path.join(repoRoot, "plugins", "tddux", "skills", "tddux-refactor", "references");
  const smellsDir = path.join(references, "smells");
  const { leaves, rows: headingRows } = collectLeaves(repoRoot, smellsDir);
  const byName = (name: string): Leaf[] => leaves.filter((leaf) => leaf.name === name);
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

  // Every candidate link resolves against references/smells/, which also reaches ../pattern-refactorings-catalog/.
  const candidateProblems = (leaf: Leaf): { count: number; problems: string[] } => {
    const linkRe = /\]\(([^)\s]*(?:refactorings|pattern-refactorings)-catalog\/[a-z0-9-]+\.md(?:#[^)\s]+)?)\)/g;
    const matches = [...leaf.text.matchAll(linkRe)];
    const problems = matches.flatMap((match) => {
      const [rel = "", anchor] = (match[1] ?? "").split("#");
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
  const contractMissing = (name: string, leaf: Leaf): string[] => {
    const missing: string[] = [];
    const expectedSlug = slugFor(name);

    if (leaf.base !== expectedSlug) {
      missing.push(`filename ${leaf.base}.md != ${expectedSlug}.md`);
    }

    if (!/^Recognize by:\s*\S/m.test(leaf.text)) {
      missing.push("Recognize by: line");
    }

    if (!/^##\s+Candidate refactorings\s*$/m.test(leaf.text)) {
      missing.push("## Candidate refactorings");
    }

    const { count, problems } = candidateProblems(leaf);

    if (count === 0) {
      missing.push("no candidate-refactoring links");
    }

    if (problems.length > 0) {
      missing.push(`unresolved candidates: ${problems.join(", ")}`);
    }

    return missing;
  };

  const contractRow = (label: string, name: string, leaf: Leaf): ReportRow => {
    const missing = contractMissing(name, leaf);

    return row(missing.length === 0, label, missing.length === 0 ? "" : `missing: ${missing.join("; ")}`);
  };

  const smellRows = smells.map((name): ReportRow => {
    const matches = byName(name);
    const [leaf] = matches;

    if (leaf === undefined) {
      return row(false, name, "0 leaves found");
    }

    if (matches.length > 1) {
      return row(false, name, `${String(matches.length)} leaves (expected exactly 1)`);
    }

    return contractRow(name, name, leaf);
  });
  const patternRows = patternDirectedSmells.map((name): ReportRow => {
    const matches = byName(name);
    const [leaf] = matches;
    const label = `pattern-directed smell ${name}`;

    if (leaf === undefined || matches.length !== 1) {
      return row(false, label, `${String(matches.length)} leaves (expected exactly 1)`);
    }

    return contractRow(label, name, leaf);
  });
  const listed: ReadonlySet<string> = new Set([...smells, ...patternDirectedSmells]);
  const unknownRows = leaves.flatMap((leaf) =>
    leaf.name !== null && !listed.has(leaf.name) ? [row(false, `unknown smell leaf heading: ${leaf.name}`, `${leaf.file} is on neither smell list`)] : [],
  );

  return {
    lines: [
      ...headingRows,
      text("FWL-02 smell taxonomy check (smell-leaf model)"),
      text(`  smells dir: ${path.relative(repoRoot, smellsDir)}`),
      text(`  smell leaves found: ${String(leaves.length)}`),
      text(""),
      ...smellRows,
      ...patternRows,
      ...unknownRows,
      ...indexRows(path.join(references, "smells.md")),
      text(""),
    ],
    present: smells.filter((name) => byName(name).length === 1).length,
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
  const failures = failureCount(lines);

  lines.forEach((line) => console.log(formatLine(line)));
  console.log(summaryLine(present, failures));

  if (failures !== 0) {
    process.exitCode = 1;
  }
}
