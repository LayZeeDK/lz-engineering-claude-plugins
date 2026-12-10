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
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { collectH1Lines } from "./lib/catalog-walk.ts";
import { failureCount, formatLine, type ReportLine, type ReportRow, row, text } from "./lib/report.ts";
import { scaffoldPatterns } from "./lib/scaffold-phrases.ts";
import { sectionBody } from "./lib/section-body.ts";

// The 5 extra patterns: non-GoF-23 patterns Kerievsky documents with pattern-grade material. Flat set (no family
// grouping).
const names = [
  "Null Object",
  "Factory",
  "Creation Method",
  "Composed Method",
  "Collecting Parameter",
] as const;

const expected = 5;

interface Leaf {
  // Null when the leaf does not have exactly one level-1 heading.
  readonly name: string | null;
  readonly file: string;
  readonly base: string;
  readonly text: string;
}

export interface ExtraPatternsResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many canonical names have exactly one leaf.
  readonly present: number;
}

const isDir = (p: string): boolean => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

// kebab-case slug of a canonical name (deterministic cross-link target).
const slugFor = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const walkMd = (dir: string): string[] => {
  if (!isDir(dir)) {
    return [];
  }

  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return walkMd(full);
    }

    return entry.isFile() && entry.name.endsWith(".md") ? [full] : [];
  });
};

// Every leaf, and a failing row for each leaf without exactly one level-1 heading. A leaf's identity is its single
// level-1 `# <Name>` heading, with a trailing `[tag]` (if any) stripped off the name.
const collectLeaves = (repoRoot: string, catalog: string): { leaves: Leaf[]; rows: ReportRow[] } => {
  const files = walkMd(catalog).filter((file) => path.basename(file).toLowerCase() !== "readme.md");
  const leaves = files.map((file): Leaf => {
    const text = fs.readFileSync(file, "utf8");
    const h1s = collectH1Lines(text);
    const h1 = h1s.length === 1 ? h1s[0] : undefined;
    const base = path.basename(file, ".md");
    const rel = path.relative(repoRoot, file);

    if (h1 === undefined) {
      return { name: null, file: rel, base, text };
    }

    const raw = h1.replace(/^#\s+/, "").trim();

    return { name: raw.replace(/\s*\[[^\]]+\]\s*$/, "").trim(), file: rel, base, text };
  });
  const rows = leaves.flatMap((leaf) =>
    leaf.name === null ? [row(false, `leaf ${leaf.base}.md has exactly one level-1 heading`, `found ${String(collectH1Lines(leaf.text).length)}`)] : [],
  );

  return { leaves, rows };
};

// slug -> the README lines that link to that slug's leaf.
const readmeRowsBySlug = (readme: string): Map<string, string[]> => {
  const map = new Map<string, string[]>();

  if (!fs.existsSync(readme)) {
    return map;
  }

  fs.readFileSync(readme, "utf8")
    .split(/\r?\n/)
    .forEach((line) => {
      [...line.matchAll(/\]\(([a-z0-9][a-z0-9-]*)\.md\)/g)].forEach((match) => {
        const slug = match[1] ?? "";
        map.set(slug, [...(map.get(slug) ?? []), line]);
      });
    });

  return map;
};

// What a single leaf is missing from its contract, scaffold and README-mirror checks.
const missingParts = (name: string, leaf: Leaf, readmeRows: ReadonlyMap<string, readonly string[]>): string[] => {
  const expectedSlug = slugFor(name);
  const missing: string[] = [];

  if (leaf.base !== expectedSlug) {
    missing.push(`filename ${leaf.base}.md != ${expectedSlug}.md`);
  }

  if (!/^##\s+Intent\s*$/m.test(leaf.text)) {
    missing.push("## Intent");
  }

  if (!/^##\s+Applicability\s*$/m.test(leaf.text)) {
    missing.push("## Applicability");
  }

  if (!/^##\s+Consequences\s*$/m.test(leaf.text)) {
    missing.push("## Consequences");
  }

  // Exact heading (not `\b`) so the presence check agrees with the sectionBody match below: a decorated
  // `## Example (...)` must not pass presence while sectionBody fails to find it.
  if (!/^##\s+Example\s*$/m.test(leaf.text)) {
    missing.push("## Example");
  }

  if (!/^##\s+Related patterns\s*$/m.test(leaf.text)) {
    missing.push("## Related patterns");
  }

  // The ts fence must live INSIDE the ## Example section, so an empty Example with a stray fence elsewhere cannot
  // pass.
  const exampleBody = sectionBody(leaf.text, "Example");

  if (exampleBody === null || !/```(ts|typescript)\b/.test(exampleBody)) {
    missing.push("ts fence in ## Example");
  }

  const conseqBody = sectionBody(leaf.text, "Consequences");

  if (conseqBody !== null && !conseqBody.split(/\r?\n/).some((l) => l.trim().length > 0)) {
    missing.push("## Consequences empty (needs >=1 content line)");
  }

  scaffoldPatterns.filter((re) => re.test(leaf.text)).forEach((re) => missing.push(`scaffolding phrase ${String(re)}`));

  const selector = /^##\s+Applicability\s*$\r?\n+([^\r\n]+)/m.exec(leaf.text)?.[1]?.trim() ?? "";

  if (selector !== "") {
    const rowLines = readmeRows.get(expectedSlug) ?? [];

    if (rowLines.length === 0) {
      missing.push("no README index row");
    } else if (!rowLines.some((line) => line.includes(selector))) {
      missing.push("Applicability first line not mirrored in README row");
    }
  }

  return missing;
};

// Reads the catalog under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkExtraPatterns(repoRoot: string): ExtraPatternsResult {
  const catalog = path.join(repoRoot, "plugins", "tddux", "skills", "tddux-refactor", "references", "extra-patterns-catalog");
  const { leaves, rows: headingRows } = collectLeaves(repoRoot, catalog);
  const readmeRows = readmeRowsBySlug(path.join(catalog, "README.md"));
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
      text("XTR-01 extra-patterns catalog completeness + per-leaf contract check (5-scope)"),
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
    return `SUMMARY: XTR-01 GREEN -- ${String(present)}/${String(expected)} extra patterns present with 5-section contract`;
  }

  return `SUMMARY: XTR-01 RED -- ${String(present)}/${String(expected)} present, ${String(failures)} check(s) FAILED`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkExtraPatterns(path.resolve(import.meta.dirname, "..", "..", "..", ".."));
  const failures = failureCount(lines);

  lines.forEach((line) => console.log(formatLine(line)));
  console.log(summaryLine(present, failures));

  if (failures !== 0) {
    process.exitCode = 1;
  }
}
