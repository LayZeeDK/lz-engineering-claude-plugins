// Completeness and per-leaf contract checker for the Kerievsky pattern-directed refactorings catalog. The catalog is
// one leaf file per refactoring under pattern-refactorings-catalog/<slug>.md (README.md is the index and
// *-walkthrough.md files are overflow companions, not leaves). Repository-only; nothing here ships with the plugin.
// Asserts:
//   - each of the 27 canonical Kerievsky names is the level-1 heading of exactly one leaf, with no duplicate and no
//     unknown or misspelled heading;
//   - each leaf file name is the kebab-case slug of its heading name (the cross-link target);
//   - each leaf carries the Fowler contract fields: a one-line `Use when:` selector, `## Motivation`, `## Mechanics`
//     and `## Example` sections, and a ts/js fence;
//   - plus the three Kerievsky field labels, in step with the leaf template:
//       Direction:              value in {To, To/Towards, Towards, Away, n/a}, the vocabulary of the book's
//                               Refactoring Directions table (`To/Towards` for the both-listed refactorings, `n/a`
//                               for the table-absent utilities);
//       Pattern:                a GoF-23 name links to ../patterns-catalog/<slug>.md#<slug>; an extra-5 name links to
//                               ../extra-patterns-catalog/<slug>.md#<slug>; a token in neither set (n/a -- utility,
//                               Class / type-safe value) stays free text. Exact-name set lookup, never substring
//                               (Factory vs Factory Method);
//       Composed refactorings:  at least one link matching ../refactorings-catalog/<slug>.md#<slug> (presence only;
//                               check-crossrefs resolves links);
//   - the 3 de-patterning cases (Inline Singleton, Move Accumulation to Visitor, Encapsulate Composite with Builder)
//     carry Direction: Away and an "away from <pattern>" callout in the leaf body;
//   - no draft-scaffolding phrase is left in a leaf;
//   - each leaf's `Use when:` line appears verbatim in its README index row.
// check-hygiene guards against verbatim GoF/Kerievsky text and non-ASCII bytes.
//   node .claude/skills/tddux-refactor-workspace/tools/check-kerievsky.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { collectH1Lines, githubSlug } from "./lib/catalog-walk.ts";
import { failureCount, formatLine, type ReportLine, type ReportRow, row, text } from "./lib/report.ts";
import { scaffoldPatterns } from "./lib/scaffold-phrases.ts";

// The 27 canonical Kerievsky pattern-directed refactoring names (public facts, industriallogic.com
// catalog), grouped by the book's six catalog chapters. Chapter counts: 6 + 6 + 7 + 3 + 2 + 3 = 27.
// A name change here moves in step with the authored leaf H1 slugs.
const names = [
  // Ch.6 Creation (6)
  "Replace Constructors with Creation Methods",
  "Move Creation Knowledge to Factory",
  "Encapsulate Classes with Factory",
  "Introduce Polymorphic Creation with Factory Method",
  "Encapsulate Composite with Builder",
  "Inline Singleton",
  // Ch.7 Simplification (6)
  "Compose Method",
  "Replace Conditional Logic with Strategy",
  "Move Embellishment to Decorator",
  "Replace State-Altering Conditionals with State",
  "Replace Implicit Tree with Composite",
  "Replace Conditional Dispatcher with Command",
  // Ch.8 Generalization (7)
  "Form Template Method",
  "Extract Composite",
  "Replace One/Many Distinctions with Composite",
  "Replace Hard-Coded Notifications with Observer",
  "Unify Interfaces with Adapter",
  "Extract Adapter",
  "Replace Implicit Language with Interpreter",
  // Ch.9 Protection (3)
  "Replace Type Code with Class",
  "Limit Instantiation with Singleton",
  "Introduce Null Object",
  // Ch.10 Accumulation (2)
  "Move Accumulation to Collecting Parameter",
  "Move Accumulation to Visitor",
  // Ch.11 Utilities (3)
  "Chain Constructors",
  "Unify Interfaces",
  "Extract Parameter",
] as const;

const expected = 27;

// The 3 named de-patterning cases: present AND flagged Direction: Away + an "away from <pattern>" callout in the
// body.
const away: ReadonlySet<string> = new Set([
  "Inline Singleton",
  "Move Accumulation to Visitor",
  "Encapsulate Composite with Builder",
]);

// The Pattern: field gate. A GoF-23 name MUST link to ../patterns-catalog/<slug>.md#<slug>; an extra-5 name MUST link
// to ../extra-patterns-catalog/<slug>.md#<slug>; a token in NEITHER set (the `n/a -- utility` sentinels + `Class /
// type-safe value`) MUST NOT link into either pattern catalog (free text). Membership is EXACT-name set lookup, NEVER
// substring -- so `Factory` (extra) maps to extra-patterns-catalog/factory.md and is never confused with `Factory
// Method` (patterns-catalog/factory-method.md). Resolving the link target is check-crossrefs's job.
const gof23: ReadonlySet<string> = new Set([
  // Creational (5)
  "Abstract Factory",
  "Builder",
  "Factory Method",
  "Prototype",
  "Singleton",
  // Structural (7)
  "Adapter",
  "Bridge",
  "Composite",
  "Decorator",
  "Facade",
  "Flyweight",
  "Proxy",
  // Behavioral (11)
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
]);

const extra5: ReadonlySet<string> = new Set([
  "Null Object",
  "Factory",
  "Creation Method",
  "Composed Method",
  "Collecting Parameter",
]);

interface Leaf {
  // Null when the leaf does not have exactly one level-1 heading.
  readonly name: string | null;
  readonly file: string;
  readonly base: string;
  readonly text: string;
}

export interface KerievskyResult {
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
  const files = walkMd(catalog).filter((file) => {
    const baseName = path.basename(file).toLowerCase();

    return baseName !== "readme.md" && !baseName.endsWith("-walkthrough.md");
  });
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

  // Accept a leading `./` and/or a trailing `#anchor` (mirrors the smell-link regexes in check-smells), so README
  // rows written with those forms are not silently missed.
  fs.readFileSync(readme, "utf8")
    .split(/\r?\n/)
    .forEach((line) => {
      [...line.matchAll(/\]\((?:\.\/)?([a-z0-9][a-z0-9-]*)\.md(?:#[^)\s]+)?\)/g)].forEach((match) => {
        const slug = match[1] ?? "";
        map.set(slug, [...(map.get(slug) ?? []), line]);
      });
    });

  return map;
};

// What is wrong with the leaf's `Pattern:` line, or null when it is right. If the line carries a Markdown link, the
// declared name is the link text and the link URL is validated; else the declared name is the leading token before
// ` (` (the parenthetical qualifier, if any).
const patternProblem = (leafText: string): string | null => {
  const value = /^Pattern:\s*(.+?)\s*$/m.exec(leafText)?.[1];

  if (value === undefined) {
    return "Pattern: field";
  }

  const link = /\[([^\]]+)\]\(([^)]+)\)/.exec(value);
  const declaredName = link === null ? (value.split(" (")[0] ?? "").trim() : (link[1] ?? "").trim();
  const linkUrl = link === null ? null : (link[2] ?? "").trim();

  // File part uses the filename slug (slugFor); anchor part uses the GitHub anchor slug (githubSlug) -- the same
  // function check-crossrefs validates with, so build and validation cannot diverge.
  if (gof23.has(declaredName)) {
    const want = `../patterns-catalog/${slugFor(declaredName)}.md#${githubSlug(declaredName)}`;

    return linkUrl === want ? null : `Pattern "${declaredName}" must link to ${want}`;
  }

  if (extra5.has(declaredName)) {
    const want = `../extra-patterns-catalog/${slugFor(declaredName)}.md#${githubSlug(declaredName)}`;

    return linkUrl === want ? null : `Pattern "${declaredName}" must link to ${want}`;
  }

  // A token naming no real pattern (n/a -- utility, Class / type-safe value) MUST stay free text.
  if (linkUrl !== null && /\.\.\/(?:patterns-catalog|extra-patterns-catalog)\//.test(linkUrl)) {
    return `Pattern free-text token "${declaredName}" must not link into a pattern catalog`;
  }

  return null;
};

// What a single leaf is missing from its contract, Kerievsky fields, scaffold and README-mirror checks.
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

  if (!/^##\s+Example\b/m.test(leaf.text)) {
    missing.push("## Example");
  }

  if (!/```(ts|typescript|js|javascript)\b/.test(leaf.text)) {
    missing.push("ts/js fence");
  }

  // A leading-token match accepts `To`, the compound `To/Towards` (routes as To), `Towards`, `Away` and the `n/a`
  // sentinel. The coach keys only on `Away`.
  if (!/^Direction:\s*(To|Towards|Away|n\/a)\b/m.test(leaf.text)) {
    missing.push("Direction: field (To|To/Towards|Towards|Away|n/a)");
  }

  const pattern = patternProblem(leaf.text);

  if (pattern !== null) {
    missing.push(pattern);
  }

  // Presence of at least one cross-link to a refactorings-catalog leaf H1 anchor; check-crossrefs resolves it.
  if (!/^Composed refactorings:.*\]\(\.\.\/refactorings-catalog\/[a-z0-9-]+\.md#[a-z0-9-]+\)/m.test(leaf.text)) {
    missing.push("Composed refactorings cross-link");
  }

  if (away.has(name)) {
    if (!/^Direction:\s*Away\b/m.test(leaf.text)) {
      missing.push("Direction: Away (de-patterning case)");
    }

    if (!/away from\s+\S/i.test(leaf.text)) {
      missing.push('"away from <pattern>" callout');
    }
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
export function checkKerievsky(repoRoot: string): KerievskyResult {
  const catalog = path.join(repoRoot, "plugins", "tddux", "skills", "tddux-refactor", "references", "pattern-refactorings-catalog");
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
      text("KRV-01/02/04 pattern-refactorings catalog completeness + per-leaf contract check (27-scope)"),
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
    return `SUMMARY: KRV GREEN -- ${String(present)}/${String(expected)} refactorings present with contract + Direction + Pattern + Composed refactorings fields`;
  }

  return `SUMMARY: KRV RED -- ${String(present)}/${String(expected)} present, ${String(failures)} check(s) FAILED`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkKerievsky(path.resolve(import.meta.dirname, "..", "..", "..", ".."));
  const failures = failureCount(lines);

  lines.forEach((line) => console.log(formatLine(line)));
  console.log(summaryLine(present, failures));

  if (failures !== 0) {
    process.exitCode = 1;
  }
}
