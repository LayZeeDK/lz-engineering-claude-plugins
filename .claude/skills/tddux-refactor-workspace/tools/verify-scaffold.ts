// Scaffold checker for the tddux-refactor skill, node builtins only, no framework. Encodes nine
// filesystem/frontmatter assertions against the shipped skill dir and exits 0 only when every check passes. Run
// from anywhere:
//   node .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { catalogFolders, isDir, markdownFiles, referencesDir } from "./lib/catalog-walk.ts";
import { printReport } from "./lib/leaf-catalog.ts";
import { type ReportLine, type ReportRow, row, text } from "./lib/report.ts";

const descCap = 1536;
const lineCap = 500;

const keyRe = /^([A-Za-z][A-Za-z0-9_-]*):(.*)$/;

// A key's value: a block scalar's lines up to the next unindented key, trimmed, empty lines dropped, joined with one
// space; or the inline value as it stands. A quoted empty value (`""` or `''`) has no text.
const foldValue = (block: readonly string[], i: number, inline: string): string => {
  if (inline === '""' || inline === "''") {
    return "";
  }

  if (inline !== "" && !inline.startsWith(">") && !inline.startsWith("|")) {
    return inline;
  }

  const following = block.slice(i + 1);
  const end = following.findIndex((line) => keyRe.test(line) && !/^\s/.test(line));
  const folded = (end === -1 ? following : following.slice(0, end)).map((line) => line.trim());

  return folded.filter((l) => l.length > 0).join(" ");
};

export interface Frontmatter {
  readonly keys: readonly string[];
  readonly name: string | null;
  readonly description: string | null;
}

// Minimal YAML frontmatter parse: capture top-level keys and fold the description value; a key given twice keeps its
// last value.
export const parseFrontmatter = (text: string): Frontmatter => {
  const [first, ...rest] = text.split(/\r?\n/);
  const end = rest.findIndex((line) => line.trim() === "---");
  // Stryker disable next-line ArrayDeclaration: the filler line holds no colon, so it parses to no key, as the empty block does
  const block = first?.trim() === "---" && end !== -1 ? rest.slice(0, end) : [];
  const entries = block.flatMap((line, i) => {
    const m = line.match(keyRe);
    const key = m?.[1];
    const value = m?.[2];

    return key === undefined || value === undefined ? [] : [{ i, key, inline: value.trim() }];
  });
  const name = entries.findLast(({ key }) => key === "name");
  const description = entries.findLast(({ key }) => key === "description");

  return {
    keys: entries.map(({ key }) => key),
    name: name === undefined ? null : name.inline,
    description: description === undefined ? null : foldValue(block, description.i, description.inline),
  };
};

// The offset of the first byte above 0x7f in a file, or -1 when every byte is ASCII.
export const scanNonAscii = (p: string): number => fs.readFileSync(p).findIndex((byte) => byte > 0x7f);

// The frontmatter rows: name, description present, and dual-mode by omission.
const frontmatterRows = (fm: Frontmatter, description: string): ReportRow[] => {
  const dualMode = !fm.keys.includes("disable-model-invocation") && !fm.keys.includes("user-invocable");

  return [
    row(fm.name === "tddux-refactor", "SC1 name === tddux-refactor", fm.name === "tddux-refactor" ? "" : `got ${JSON.stringify(fm.name)}`),
    row(description.length > 0, "SC1 description present and non-empty", description.length > 0 ? "" : "empty/absent"),
    row(
      dualMode,
      "SC1 dual-mode by omission (disable-model-invocation + user-invocable ABSENT)",
      dualMode ? "" : `keys: ${fm.keys.join(", ")}`,
    ),
  ];
};

// SKILL.md links its references. The first scaffold had exactly 5 pointers; the finished skill has more (each new
// catalog adds one), so the count has a lower bound, and every pointer must resolve relative to the skill folder.
const pointerRows = (skillText: string, skillDir: string): ReportRow[] => {
  const pointerFloor = 5;
  const pointerList = [...new Set([...skillText.matchAll(/\]\((references\/[^)]+)\)/g)].flatMap(([, rel]) => (rel === undefined ? [] : [rel])))];
  const unresolved = pointerList.filter((rel) => !fs.existsSync(path.join(skillDir, rel)));

  return [
    row(pointerList.length >= pointerFloor, `SC2 at least ${String(pointerFloor)} distinct references/ pointers`, `${String(pointerList.length)} found`),
    row(
      unresolved.length === 0,
      "SC2 every references/ pointer resolves on disk",
      unresolved.length === 0 ? `${String(pointerList.length)} resolved` : `missing: ${unresolved.join(", ")}`,
    ),
  ];
};

const catalogRow = (references: string): ReportRow => {
  const fowlerDir = isDir(path.join(references, catalogFolders.refactorings));
  const kerievskyDir = isDir(path.join(references, catalogFolders.patternRefactorings));

  return row(
    fowlerDir && kerievskyDir,
    `SC4 catalog subdirs exist (references/${catalogFolders.refactorings} + references/${catalogFolders.patternRefactorings})`,
    fowlerDir && kerievskyDir ? "" : `fowler=${String(fowlerDir)} kerievsky=${String(kerievskyDir)}`,
  );
};

// The description carries should-be-used, the Do-not-use near miss, and the tddux-tpp seam.
const phraseRow = (description: string): ReportRow => {
  const descLc = description.toLowerCase();
  const hasShouldBeUsed = descLc.includes("should be used");
  const hasDoNotUse = descLc.includes("do not use");
  const hasSeam = descLc.includes("tddux-tpp");

  return row(
    hasShouldBeUsed && hasDoNotUse && hasSeam,
    "SC3 description has should-be-used + Do-not-use + tddux-tpp seam",
    `should-be-used=${String(hasShouldBeUsed)} do-not-use=${String(hasDoNotUse)} tddux-tpp=${String(hasSeam)}`,
  );
};

// ASCII-only across SKILL.md and every references/*.md.
const asciiRow = (repoRoot: string, skillMd: string, references: string): ReportRow => {
  const asciiTargets = [skillMd, ...markdownFiles(references)];
  const nonAscii = asciiTargets.flatMap((f) => {
    const at = scanNonAscii(f);

    return at === -1 ? [] : [`${path.relative(repoRoot, f)}@byte${String(at)}`];
  });

  return row(
    nonAscii.length === 0,
    "ASCII-only (SKILL.md + references/*.md)",
    nonAscii.length === 0 ? `${String(asciiTargets.length)} files clean` : nonAscii.join(", "),
  );
};

export interface ScaffoldResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // Whether SKILL.md exists; without it only its own row is checked.
  readonly skillFound: boolean;
}

// Reads the skill under repoRoot and returns every line the checker prints before its SUMMARY line.
export function verifyScaffold(repoRoot: string): ScaffoldResult {
  const references = referencesDir(repoRoot);
  const skillDir = path.dirname(references);
  const skillMd = path.join(skillDir, "SKILL.md");
  const skillFound = fs.existsSync(skillMd) && fs.statSync(skillMd).isFile();
  const header = [text("tddux-refactor Wave-0 scaffold check"), text(`  skill dir: ${path.relative(repoRoot, skillDir)}`), text("")];

  if (!skillFound) {
    return { lines: [...header, row(false, "SC1 SKILL.md exists", "not found"), text("")], skillFound };
  }

  const skillText = fs.readFileSync(skillMd, "utf8");
  const fm = parseFrontmatter(skillText);
  const description = fm.description ?? "";
  const lineCount = skillText.split(/\r?\n/).length;

  return {
    lines: [
      ...header,
      row(true, "SC1 SKILL.md exists", ""),
      ...frontmatterRows(fm, description),
      // The description is the skill listing text.
      row(description.length <= descCap, "SC3 description length <= 1536", `${String(description.length)} chars`),
      row(lineCount < lineCap, "SC2 SKILL.md line count < 500", `${String(lineCount)} lines (target ~90-150)`),
      ...pointerRows(skillText, skillDir),
      catalogRow(references),
      phraseRow(description),
      asciiRow(repoRoot, skillMd, references),
      text(""),
    ],
    skillFound,
  };
}

export function summaryLine(skillFound: boolean, failures: number): string {
  if (!skillFound) {
    return "SUMMARY: 1 or more checks FAILED (SKILL.md absent -- expected RED before scaffold)";
  }

  if (failures === 0) {
    return "SUMMARY: all checks PASSED -- scaffold is GREEN (SC1-SC4)";
  }

  return `SUMMARY: ${String(failures)} check(s) FAILED -- scaffold incomplete`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, skillFound } = verifyScaffold(path.resolve(import.meta.dirname, "..", "..", "..", ".."));

  process.exitCode = printReport(lines, (failures) => summaryLine(skillFound, failures), console.log);
}
