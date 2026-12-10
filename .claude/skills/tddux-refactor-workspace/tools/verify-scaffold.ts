// Scaffold checker for the tddux-refactor skill, node builtins only, no framework. Encodes nine
// filesystem/frontmatter assertions against the shipped skill dir and exits 0 only when every check passes. Run
// from anywhere:
//   node .claude/skills/tddux-refactor-workspace/tools/verify-scaffold.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";

const here = import.meta.dirname;
// tools -> tddux-refactor-workspace -> skills -> .claude -> repo root
const repoRoot = path.resolve(here, "..", "..", "..", "..");
const skillDir = path.join(repoRoot, "plugins", "tddux", "skills", "tddux-refactor");
const skillMd = path.join(skillDir, "SKILL.md");
const references = path.join(skillDir, "references");

const descCap = 1536;
const lineCap = 500;

const isDir = (p: string): boolean => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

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

function run(): number {
  let failures = 0;

  const report = (ok: boolean, label: string, detail: string): void => {
    if (!ok) {
      failures++;
    }

    console.log(`  [${ok ? "PASS" : "FAIL"}] ${label}${detail ? " -- " + detail : ""}`);
  };

  console.log("tddux-refactor Wave-0 scaffold check");
  console.log(`  skill dir: ${path.relative(repoRoot, skillDir)}`);
  console.log("");

  // Check 1: SKILL.md exists.
  const skillExists = fs.existsSync(skillMd) && fs.statSync(skillMd).isFile();
  report(skillExists, "SC1 SKILL.md exists", skillExists ? "" : "not found");

  if (!skillExists) {
    console.log("");
    console.log("SUMMARY: 1 or more checks FAILED (SKILL.md absent -- expected RED before scaffold)");

    return 1;
  }

  const skillText = fs.readFileSync(skillMd, "utf8");
  const fm = parseFrontmatter(skillText);

  // Check 2: frontmatter name/description + dual-mode-by-omission.
  const nameOk = fm.name === "tddux-refactor";
  const description = fm.description ?? "";
  const descPresent = description.length > 0;
  const dmiAbsent = !fm.keys.includes("disable-model-invocation");
  const uiAbsent = !fm.keys.includes("user-invocable");
  report(nameOk, "SC1 name === tddux-refactor", nameOk ? "" : `got ${JSON.stringify(fm.name)}`);
  report(descPresent, "SC1 description present and non-empty", descPresent ? "" : "empty/absent");
  report(
    dmiAbsent && uiAbsent,
    "SC1 dual-mode by omission (disable-model-invocation + user-invocable ABSENT)",
    dmiAbsent && uiAbsent ? "" : `keys: ${fm.keys.join(", ")}`
  );

  // Check 3: the description, which is the skill listing text, within cap.
  const descLen = description.length;
  report(descLen <= descCap, "SC3 description length <= 1536", `${descLen} chars`);

  // Check 4: line count under cap.
  const lineCount = skillText.split(/\r?\n/).length;
  report(lineCount < lineCap, "SC2 SKILL.md line count < 500", `${lineCount} lines (target ~90-150)`);

  // Check 5: SKILL.md links its references. The first scaffold had exactly 5 pointers; the finished skill has more
  // (each new catalog adds one), so assert a lower bound rather than an exact count -- Check 6 (all resolve) +
  // Check 7 (subdirs exist) cover integrity.
  const pointerFloor = 5;
  const pointerRe = /\]\((references\/[^)]+)\)/g;
  const pointerList = [...new Set([...skillText.matchAll(pointerRe)].flatMap((pm) => (pm[1] === undefined ? [] : [pm[1]])))];
  report(
    pointerList.length >= pointerFloor,
    `SC2 at least ${pointerFloor} distinct references/ pointers`,
    `${pointerList.length} found`
  );

  // Check 6: every pointer resolves on disk (relative to skillDir).
  const unresolved = pointerList.filter((rel) => !fs.existsSync(path.join(skillDir, rel)));
  report(
    unresolved.length === 0,
    "SC2 every references/ pointer resolves on disk",
    unresolved.length === 0 ? `${pointerList.length} resolved` : `missing: ${unresolved.join(", ")}`
  );

  // Check 7: both catalog subdirs exist.
  const fowlerDir = isDir(path.join(references, "refactorings-catalog"));
  const kerievskyDir = isDir(path.join(references, "pattern-refactorings-catalog"));
  report(
    fowlerDir && kerievskyDir,
    "SC4 catalog subdirs exist (references/refactorings-catalog + references/pattern-refactorings-catalog)",
    fowlerDir && kerievskyDir ? "" : `fowler=${fowlerDir} kerievsky=${kerievskyDir}`
  );

  // Check 8: description carries should-be-used + Do-not-use near-miss + tddux-tpp seam.
  const descLc = description.toLowerCase();
  const hasShouldBeUsed = descLc.includes("should be used");
  const hasDoNotUse = descLc.includes("do not use");
  const hasSeam = descLc.includes("tddux-tpp");
  report(
    hasShouldBeUsed && hasDoNotUse && hasSeam,
    "SC3 description has should-be-used + Do-not-use + tddux-tpp seam",
    `should-be-used=${hasShouldBeUsed} do-not-use=${hasDoNotUse} tddux-tpp=${hasSeam}`
  );

  // Check 9: ASCII-only across SKILL.md and every references/*.md.
  const asciiTargets = [skillMd, ...walkMd(references)];
  const nonAscii = asciiTargets.flatMap((f) => {
    const at = scanNonAscii(f);

    return at === -1 ? [] : [`${path.relative(repoRoot, f)}@byte${at}`];
  });
  report(
    nonAscii.length === 0,
    "ASCII-only (SKILL.md + references/*.md)",
    nonAscii.length === 0 ? `${asciiTargets.length} files clean` : nonAscii.join(", ")
  );

  console.log("");

  if (failures === 0) {
    console.log("SUMMARY: all checks PASSED -- scaffold is GREEN (SC1-SC4)");

    return 0;
  }

  console.log(`SUMMARY: ${failures} check(s) FAILED -- scaffold incomplete`);

  return 1;
}

if (isMain(import.meta.main, import.meta.filename)) {
  process.exitCode = run();
}
