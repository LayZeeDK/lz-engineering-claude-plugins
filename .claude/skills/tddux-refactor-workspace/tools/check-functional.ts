// Functional-catalog gate. The catalog is one leaf file per functional idiom under functional-catalog/<slug>.md
// (README.md is the many-to-one index, not a leaf). Asserts:
//   C1 -- each of the 19 canonical idiom names is the level-1 heading of exactly one leaf, the file name is its slug,
//         and the leaf carries the template: `Use when:`, `Correspondence:`, `Keep the OO form when:`, `## Idiom`,
//         `## Example` (with a non-ignore ts fence inside it) and `## When each fits`; no unknown heading.
//   C2 -- the `Correspondence:` value starts with the leaf's direction, dissolves-from or alternative-to, and carries
//         at least one link ../{patterns,pattern-refactorings,extra-patterns,refactorings}-catalog/<slug>.md#<anchor>
//         (refactorings-catalog targets are accepted for resolution only).
//   C3 -- each leaf's `Use when:` appears verbatim in a README row linking that leaf (slug.md or slug.md#anchor).
//   C4 -- each of the 55 GoF, Kerievsky and extra leaves (README and *-walkthrough.md skipped) carries exactly one
//         `Functional alternative:` link to a known idiom leaf, at the githubSlug anchor of the idiom's own name
//         (one-to-one) or of a pattern it serves (many-to-one), and the idiom's `Correspondence:` links that leaf
//         back. Whether the link target resolves is check-crossrefs.ts's job.
//   C5 -- a many-to-one leaf's `## When each fits` has exactly one `### <Pattern>` per served pattern, each followed by
//         exactly one non-blank line.
//   C6 -- every Example has a non-ignore ts fence; the compile itself is `npm run typecheck`.
//   C7 -- each Fowler note item appears on a README line that carries no functional-catalog leaf link.
// A `## Sources` heading or a `.planning/` link in the README is tools/evals/check-provenance.ts's job, tree-wide;
// check-hygiene.ts covers ASCII, emails and verbatim quotes. The file name is the kebab-case slug of the heading and
// the #anchor is githubSlug, the rule check-crossrefs.ts validates against.
//   node .claude/skills/tddux-refactor-workspace/tools/check-functional.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { collectH1Lines, githubSlug } from "./lib/catalog-walk.ts";
import { failureCount, formatLine, type ReportLine, type ReportRow, row, text } from "./lib/report.ts";
import { scaffoldPatterns } from "./lib/scaffold-phrases.ts";
import { sectionBody } from "./lib/section-body.ts";

interface IdiomSpec {
  // The exact level-1 heading text.
  readonly name: string;
  // The file name slug, equal to githubSlug(name) for every name here.
  readonly slug: string;
  readonly correspondence: "dissolves-from" | "alternative-to";
  // The distinct patterns a many-to-one leaf serves, each needing a `### <Pattern>` residual; fewer than two means
  // one-to-one, with no per-pattern split.
  readonly served: readonly string[];
}

// The 19 canonical idiom leaves: 13 dissolves-from and 6 alternative-to.
const idioms: readonly IdiomSpec[] = [
  { name: "First-Class Function", slug: "first-class-function", correspondence: "dissolves-from", served: ["Strategy", "Bridge", "Adapter"] },
  { name: "Thunk and Lazy Value", slug: "thunk-and-lazy-value", correspondence: "dissolves-from", served: ["Command", "Proxy"] },
  { name: "Function Composition", slug: "function-composition", correspondence: "dissolves-from", served: ["Decorator", "Chain of Responsibility", "Template Method", "Builder", "Composed Method", "Collecting Parameter"] },
  { name: "Discriminated Union and Fold", slug: "discriminated-union-and-fold", correspondence: "dissolves-from", served: ["Visitor", "State", "Interpreter", "Composite"] },
  { name: "Reducer and Store", slug: "reducer-and-store", correspondence: "dissolves-from", served: [] },
  { name: "Observer Callbacks", slug: "observer-callbacks", correspondence: "dissolves-from", served: [] },
  { name: "Generator", slug: "generator", correspondence: "dissolves-from", served: [] },
  { name: "Module Namespace", slug: "module-namespace", correspondence: "dissolves-from", served: ["Singleton", "Facade"] },
  { name: "Factory Function", slug: "factory-function", correspondence: "dissolves-from", served: ["Abstract Factory", "Factory Method", "Factory", "Creation Method"] },
  { name: "Memoization and Interning", slug: "memoization-and-interning", correspondence: "dissolves-from", served: [] },
  { name: "Immutable Snapshot", slug: "immutable-snapshot", correspondence: "dissolves-from", served: [] },
  { name: "Structural Clone", slug: "structural-clone", correspondence: "dissolves-from", served: [] },
  { name: "Branded Type", slug: "branded-type", correspondence: "dissolves-from", served: [] },
  { name: "Option and Either", slug: "option-and-either", correspondence: "alternative-to", served: [] },
  { name: "Functor and Monad", slug: "functor-and-monad", correspondence: "alternative-to", served: [] },
  { name: "Lens and Optics", slug: "lens-and-optics", correspondence: "alternative-to", served: [] },
  { name: "Currying and Partial Application", slug: "currying-and-partial-application", correspondence: "alternative-to", served: [] },
  { name: "Transducers", slug: "transducers", correspondence: "alternative-to", served: [] },
  { name: "Normalized Store", slug: "normalized-store", correspondence: "alternative-to", served: [] },
];

// The three OO catalogs whose leaves each carry a `Functional alternative:` line. Fowler takes part through the README
// map rows only.
const ooLeafDirs = ["patterns-catalog", "pattern-refactorings-catalog", "extra-patterns-catalog"] as const;

const expectedOoLeaves = 55;

// Fowler refactorings that are moot in functional code, avoided by data modeling, or worth only a light note. Each is
// a one-line README note that must not acquire a leaf link.
const noteItems = [
  "Change Reference to Value",
  "Remove Setting Method",
  "Replace Superclass with Delegate",
  "Pull Up Method",
  "Push Down Method",
  "Pull Up Field",
  "Push Down Field",
  "Pull Up Constructor Body",
  "Extract Superclass",
  "Collapse Hierarchy",
  "Remove Subclass",
  "Move Field",
  "Encapsulate Variable",
  "Encapsulate Collection",
] as const;

interface Leaf {
  // Null when the leaf does not have exactly one level-1 heading.
  readonly name: string | null;
  readonly file: string;
  readonly base: string;
  readonly text: string;
}

export interface FunctionalResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many canonical idioms have exactly one leaf.
  readonly present: number;
}

const isDir = (p: string): boolean => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

// Every idiom leaf, and a failing row for each leaf without exactly one level-1 heading. A leaf's identity is its
// single `# <Name>` heading with a trailing `[tag]` (if any) stripped off.
const collectLeaves = (repoRoot: string, catalog: string): { leaves: Leaf[]; rows: ReportRow[] } => {
  const leaves = walkMd(catalog)
    .filter((file) => path.basename(file).toLowerCase() !== "readme.md")
    .map((file): Leaf => {
      const content = fs.readFileSync(file, "utf8");
      const h1s = collectH1Lines(content);
      const h1 = h1s.length === 1 ? h1s[0] : undefined;
      const base = path.basename(file, ".md");
      const rel = path.relative(repoRoot, file);

      if (h1 === undefined) {
        return { name: null, file: rel, base, text: content };
      }

      return { name: h1.replace(/^#\s+/, "").trim().replace(/\s*\[[^\]]+\]\s*$/, "").trim(), file: rel, base, text: content };
    });
  const rows = leaves.flatMap((leaf) =>
    leaf.name === null ? [row(false, `leaf ${leaf.base}.md has exactly one level-1 heading`, `found ${String(collectH1Lines(leaf.text).length)}`)] : [],
  );

  return { leaves, rows };
};

// The GoF, Kerievsky and extra leaves: README and any *-walkthrough.md companion skipped.
const collectOoLeafFiles = (dir: string): string[] => {
  if (!isDir(dir)) {
    return [];
  }

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => {
      const lower = entry.name.toLowerCase();

      return entry.isFile() && entry.name.endsWith(".md") && lower !== "readme.md" && !lower.endsWith("-walkthrough.md");
    })
    .map((entry) => path.join(dir, entry.name));
};

// slug -> the README lines that link to that slug's leaf, with or without a #pattern-anchor.
const readmeRowsBySlug = (readmeText: string): Map<string, string[]> => {
  const map = new Map<string, string[]>();

  readmeText.split(/\r?\n/).forEach((line) => {
    [...line.matchAll(/\]\(([a-z0-9][a-z0-9-]*)\.md(?:#[a-z0-9-]+)?\)/g)].forEach((match) => {
      const slug = match[1] ?? "";
      map.set(slug, [...(map.get(slug) ?? []), line]);
    });
  });

  return map;
};

// The per-pattern residual problems of a many-to-one leaf's `## When each fits` section.
const residualProblems = (spec: IdiomSpec, leafText: string): string[] => {
  const wefBody = spec.served.length >= 2 ? sectionBody(leafText, "When each fits") : null;

  if (wefBody === null) {
    return [];
  }

  return spec.served.flatMap((pat) => {
    const subCount = (wefBody.match(new RegExp(`^###\\s+${escapeRe(pat)}\\s*$`, "gm")) ?? []).length;

    if (subCount !== 1) {
      return [`## When each fits needs exactly one "### ${pat}" (found ${String(subCount)})`];
    }

    const after = wefBody.split(new RegExp(`^###\\s+${escapeRe(pat)}\\s*$`, "m"))[1] ?? "";
    const contentLines = (after.split(/^###\s+/m)[0] ?? "").split(/\r?\n/).filter((l) => l.trim().length > 0);

    return contentLines.length === 1 ? [] : [`"### ${pat}" needs exactly one content line (found ${String(contentLines.length)})`];
  });
};

// The Correspondence problems of a leaf: a missing line, the wrong direction, or no pattern link.
const correspondenceProblems = (spec: IdiomSpec, leafText: string): string[] => {
  const val = /^Correspondence:\s*(.+?)\s*$/m.exec(leafText)?.[1];

  if (val === undefined) {
    return ["Correspondence: line"];
  }

  const direction = /^(dissolves-from|alternative-to)\b/.exec(val)?.[1];
  const problems: string[] = [];

  if (direction === undefined) {
    problems.push("Correspondence enum {dissolves-from|alternative-to}");
  } else if (direction !== spec.correspondence) {
    problems.push(`Correspondence enum "${direction}" != expected "${spec.correspondence}"`);
  }

  if (!/\]\(\.\.\/(patterns|pattern-refactorings|extra-patterns|refactorings)-catalog\/[a-z0-9-]+\.md#[a-z0-9-]+\)/.test(val)) {
    problems.push("Correspondence link ../{patterns,pattern-refactorings,extra-patterns,refactorings}-catalog/<slug>.md#<anchor>");
  }

  return problems;
};

// What a single idiom leaf is missing from its template, Correspondence, README mirror, residuals and scaffold checks.
const missingParts = (spec: IdiomSpec, leaf: Leaf, readmeRows: ReadonlyMap<string, readonly string[]>): string[] => {
  const missing: string[] = [];

  if (leaf.base !== spec.slug) {
    missing.push(`filename ${leaf.base}.md != ${spec.slug}.md`);
  }

  if (!/^Use when:\s*\S/m.test(leaf.text)) {
    missing.push("Use when: line");
  }

  if (!/^Keep the OO form when:\s*\S/m.test(leaf.text)) {
    missing.push("Keep the OO form when: line");
  }

  if (!/^##\s+Idiom\s*$/m.test(leaf.text)) {
    missing.push("## Idiom");
  }

  // Exact heading (not `\b`) so the presence check agrees with sectionBody: a decorated `## Example (Before ->
  // After)` must not pass presence while sectionBody fails to find it.
  if (!/^##\s+Example\s*$/m.test(leaf.text)) {
    missing.push("## Example");
  }

  if (!/^##\s+When each fits\s*$/m.test(leaf.text)) {
    missing.push("## When each fits");
  }

  // A stray fence outside ## Example, or a `ts ignore` fence, does not count.
  const exampleBody = sectionBody(leaf.text, "Example");
  const hasLiveTs = exampleBody !== null && exampleBody.split(/\r?\n/).some((l) => /^```(ts|typescript)\b/.test(l) && !/\bignore\b/.test(l));

  if (!hasLiveTs) {
    missing.push("non-ignore ts fence in ## Example");
  }

  missing.push(...correspondenceProblems(spec, leaf.text));

  const useWhen = /^Use when:\s*(.+?)\s*$/m.exec(leaf.text)?.[1];

  if (useWhen !== undefined) {
    const rowLines = readmeRows.get(spec.slug) ?? [];

    if (rowLines.length === 0) {
      missing.push("no README index row");
    } else if (!rowLines.some((line) => line.includes(useWhen))) {
      missing.push("Use-when not mirrored in README row");
    }
  }

  missing.push(...residualProblems(spec, leaf.text));
  scaffoldPatterns.filter((re) => re.test(leaf.text)).forEach((re) => missing.push(`scaffolding phrase ${String(re)}`));

  return missing;
};

// The row for one OO leaf's `Functional alternative:` line.
const ooLeafRow = (dir: string, file: string, idiomTextBySlug: ReadonlyMap<string, string>): ReportRow => {
  const base = path.basename(file, ".md");
  const label = `${dir}/${base}.md`;
  const all = [...fs.readFileSync(file, "utf8").matchAll(/^Functional alternative:\s*(.+?)\s*$/gm)];

  if (all.length === 0) {
    return row(false, label, "Functional alternative: line missing");
  }

  if (all.length !== 1) {
    return row(false, label, `expected exactly one Functional alternative: line, found ${String(all.length)}`);
  }

  const target = /\[([^\]]+)\]\(([^)]+)\)/.exec(all[0]?.[1] ?? "")?.[2]?.trim();

  if (target === undefined) {
    return row(false, label, "Functional alternative: has no Markdown link");
  }

  const m = /^\.\.\/functional-catalog\/([a-z0-9-]+)\.md#([a-z0-9-]+)$/.exec(target);
  const idiomSlug = m?.[1];
  const anchor = m?.[2];

  if (idiomSlug === undefined || anchor === undefined) {
    return row(false, label, `link "${target}" is not ../functional-catalog/<slug>.md#<anchor>`);
  }

  const spec = idioms.find((idiom) => idiom.slug === idiomSlug);

  if (spec === undefined) {
    return row(false, label, `unknown idiom leaf "${idiomSlug}"`);
  }

  // A one-to-one leaf's link targets its own heading anchor; a many-to-one leaf's link targets a served pattern.
  const validAnchors = spec.served.length >= 2 ? spec.served.map((p) => githubSlug(p)) : [githubSlug(spec.name)];

  if (!validAnchors.includes(anchor)) {
    return row(false, label, `anchor "#${anchor}" is not a valid ${idiomSlug} target (expected one of: ${validAnchors.join(", ")})`);
  }

  // A missing idiom leaf is check-crossrefs.ts's failure, so mutuality is checked only when it exists.
  const idiomText = idiomTextBySlug.get(idiomSlug);

  if (idiomText !== undefined && idiomText !== "") {
    const corr = /^Correspondence:\s*(.+?)\s*$/m.exec(idiomText)?.[1];
    const backRe = new RegExp(`\\.\\./${dir}/${escapeRe(base)}\\.md[#)]`);

    if (corr === undefined || !backRe.test(corr)) {
      return row(false, `${label} <-> ${idiomSlug}`, `idiom Correspondence does not name ../${dir}/${base}.md back`);
    }
  }

  return row(true, `${label} -> ${idiomSlug}#${anchor}`, "");
};

// Reads the functional catalog and the OO leaves under repoRoot and returns every line the checker prints before its
// SUMMARY line.
export function checkFunctional(repoRoot: string): FunctionalResult {
  const references = path.join(repoRoot, "plugins", "tddux", "skills", "tddux-refactor", "references");
  const catalog = path.join(references, "functional-catalog");
  const readme = path.join(catalog, "README.md");
  const readmeText = fs.existsSync(readme) ? fs.readFileSync(readme, "utf8") : "";
  const readmeRows = readmeRowsBySlug(readmeText);
  const { leaves, rows: headingRows } = collectLeaves(repoRoot, catalog);
  const byName = (name: string): Leaf[] => leaves.filter((leaf) => leaf.name === name);
  const idiomTextBySlug = new Map(leaves.map((leaf) => [leaf.base, leaf.text]));
  const idiomRows = idioms.map((spec): ReportRow => {
    const matches = byName(spec.name);
    const [leaf] = matches;

    if (leaf === undefined) {
      return row(false, spec.name, "0 leaves found");
    }

    if (matches.length > 1) {
      return row(false, spec.name, `${String(matches.length)} leaves (expected exactly 1)`);
    }

    const missing = missingParts(spec, leaf, readmeRows);

    return row(missing.length === 0, spec.name, missing.length === 0 ? "" : `missing: ${missing.join("; ")}`);
  });
  const canonical: ReadonlySet<string> = new Set(idioms.map((idiom) => idiom.name));
  const unknownRows = leaves.flatMap((leaf) =>
    leaf.name !== null && !canonical.has(leaf.name) ? [row(false, `unknown leaf heading: ${leaf.name}`, leaf.file)] : [],
  );
  const ooRows = ooLeafDirs.flatMap((dir) => collectOoLeafFiles(path.join(references, dir)).map((file) => ooLeafRow(dir, file, idiomTextBySlug)));
  const ooChecked = ooRows.length;
  const readmeLines = readmeText.split(/\r?\n/);
  const noteRows = noteItems.map((item): ReportRow => {
    const noteLines = readmeLines.filter((l) => l.includes(item));

    if (noteLines.length === 0) {
      return row(false, `note: ${item}`, "no README note row");
    }

    const hasLeafLink = noteLines.some((l) => /\]\([a-z0-9-]+\.md(?:#[a-z0-9-]+)?\)/.test(l));

    return row(!hasLeafLink, `note: ${item}`, hasLeafLink ? "note must not carry a functional-catalog leaf link" : "");
  });

  return {
    lines: [
      ...headingRows,
      text("FUN-01..04 functional-catalog completeness + per-leaf contract check (19-idiom scope, C1-C7)"),
      text(`  catalog dir: ${path.relative(repoRoot, catalog)}`),
      text(`  leaf files found: ${String(leaves.length)}`),
      text(""),
      ...idiomRows,
      ...unknownRows,
      text(""),
      text("C4 -- Functional alternative: line on the 55 OO leaves (23 gof + 27 kerievsky + 5 extra)"),
      ...ooRows,
      row(
        ooChecked === expectedOoLeaves,
        "C4 OO-leaf count == 55 (23 gof + 27 kerievsky + 5 extra)",
        ooChecked === expectedOoLeaves ? "" : `found ${String(ooChecked)}`,
      ),
      text(""),
      text("C7 -- Fowler moot / data-modeling / light items are one-line README notes (no leaf link)"),
      ...noteRows,
      text(""),
      text(`  [INFO] OO leaves checked for Functional alternative: -- ${String(ooChecked)} (expected 55)`),
    ],
    present: idioms.filter((spec) => byName(spec.name).length === 1).length,
  };
}

export function summaryLine(present: number, failures: number): string {
  if (failures === 0) {
    return `SUMMARY: FUN GREEN -- ${String(present)}/${String(idioms.length)} idiom leaves present with template + Correspondence + bidirectional Functional alternative + selector-mirror`;
  }

  return `SUMMARY: FUN RED -- ${String(present)}/${String(idioms.length)} present, ${String(failures)} check(s) FAILED (instrument-first RED baseline by design pre-content)`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkFunctional(path.resolve(import.meta.dirname, "..", "..", "..", ".."));
  const failures = failureCount(lines);

  lines.forEach((line) => console.log(formatLine(line)));
  console.log(summaryLine(present, failures));

  if (failures !== 0) {
    process.exitCode = 1;
  }
}
