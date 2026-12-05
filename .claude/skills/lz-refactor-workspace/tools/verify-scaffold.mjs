#!/usr/bin/env node
// Wave-0 scaffold checker for the lz-refactor skill (Phase 6, SC1-SC4). Throwaway, node builtins
// only, no framework. Encodes nine filesystem/frontmatter assertions against the shipped skill
// dir and exits 0 only when every check passes. Run from anywhere:
//   node .claude/skills/lz-refactor-workspace/tools/verify-scaffold.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// tools -> lz-refactor-workspace -> skills -> .claude -> repo root
const repoRoot = path.resolve(here, "..", "..", "..", "..");
const SKILL_DIR = path.join(repoRoot, "plugins", "lz-tdd", "skills", "lz-refactor");
const SKILL_MD = path.join(SKILL_DIR, "SKILL.md");
const REFERENCES = path.join(SKILL_DIR, "references");

const DESC_CAP = 1536;
const LINE_CAP = 500;

let failures = 0;

const report = (ok, label, detail) => {
  if (!ok) {
    failures++;
  }

  console.log(`  [${ok ? "PASS" : "FAIL"}] ${label}${detail ? " -- " + detail : ""}`);
};

const isDir = (p) => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

const keyRe = /^([A-Za-z][A-Za-z0-9_-]*):(.*)$/;

// A key's value: a block scalar's lines up to the next unindented key, trimmed, empty lines dropped, joined with one
// space; or the inline value as it stands. A quoted empty value (`""` or `''`) has no text.
const foldValue = (block, i, inline) => {
  if (inline === '""' || inline === "''") {
    return "";
  }

  if (inline !== "" && !inline.startsWith(">") && !inline.startsWith("|")) {
    return inline;
  }

  const folded = [];

  for (let j = i + 1; j < block.length; j++) {
    if (keyRe.test(block[j]) && !/^\s/.test(block[j])) {
      break;
    }

    folded.push(block[j].trim());
  }

  return folded.filter((l) => l.length > 0).join(" ");
};

// Minimal YAML frontmatter parse: capture top-level keys and fold the description and when_to_use values. whenToUse is
// null when the key is absent and "" when it has no text.
const parseFrontmatter = (text) => {
  const lines = text.split(/\r?\n/);

  if (lines[0].trim() !== "---") {
    return { keys: [], name: null, description: null, whenToUse: null };
  }

  let end = -1;

  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === "---") {
      end = i;
      break;
    }
  }

  if (end === -1) {
    return { keys: [], name: null, description: null, whenToUse: null };
  }

  const block = lines.slice(1, end);
  const keys = [];
  let name = null;
  let description = null;
  let whenToUse = null;

  for (let i = 0; i < block.length; i++) {
    const m = block[i].match(keyRe);

    if (!m) {
      continue;
    }

    const key = m[1];
    const inline = m[2].trim();
    keys.push(key);

    if (key === "name") {
      name = inline;
    }

    if (key === "description") {
      description = foldValue(block, i, inline);
    }

    if (key === "when_to_use") {
      whenToUse = foldValue(block, i, inline);
    }
  }

  return { keys, name, description, whenToUse };
};

const scanNonAscii = (p) => {
  const buf = fs.readFileSync(p);

  for (let i = 0; i < buf.length; i++) {
    if (buf[i] > 0x7f) {
      return i;
    }
  }

  return -1;
};

const walkMd = (dir) => {
  const out = [];

  if (!isDir(dir)) {
    return out;
  }

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      out.push(...walkMd(full));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      out.push(full);
    }
  }

  return out;
};

console.log("lz-refactor Wave-0 scaffold check");
console.log(`  skill dir: ${path.relative(repoRoot, SKILL_DIR)}`);
console.log("");

// Check 1: SKILL.md exists.
const skillExists = fs.existsSync(SKILL_MD) && fs.statSync(SKILL_MD).isFile();
report(skillExists, "SC1 SKILL.md exists", skillExists ? "" : "not found");

if (!skillExists) {
  console.log("");
  console.log("SUMMARY: 1 or more checks FAILED (SKILL.md absent -- expected RED before scaffold)");
  process.exit(1);
}

const skillText = fs.readFileSync(SKILL_MD, "utf8");
const fm = parseFrontmatter(skillText);

// Check 2: frontmatter name/description + dual-mode-by-omission.
const nameOk = fm.name === "lz-refactor";
const descPresent = typeof fm.description === "string" && fm.description.length > 0;
const dmiAbsent = !fm.keys.includes("disable-model-invocation");
const uiAbsent = !fm.keys.includes("user-invocable");
report(nameOk, "SC1 name === lz-refactor", nameOk ? "" : `got ${JSON.stringify(fm.name)}`);
report(descPresent, "SC1 description present and non-empty", descPresent ? "" : "empty/absent");
report(
  dmiAbsent && uiAbsent,
  "SC1 dual-mode by omission (disable-model-invocation + user-invocable ABSENT)",
  dmiAbsent && uiAbsent ? "" : `keys: ${fm.keys.join(", ")}`
);

// Check 3: the listing text (description, plus one space and when_to_use when it has text) within cap.
const descLen = descPresent ? fm.description.length : 0;
const whenLen = fm.whenToUse ? fm.whenToUse.length : 0;
const listingLen = descLen + (fm.whenToUse ? whenLen + 1 : 0);
report(
  listingLen <= DESC_CAP,
  "SC3 description plus when_to_use length <= 1536",
  `${descLen} + ${whenLen} = ${listingLen} chars`
);

if (fm.whenToUse === "") {
  report(false, "SC3 when_to_use readable", "when_to_use has no text");
}

// Check 4: line count under cap.
const lineCount = skillText.split(/\r?\n/).length;
report(lineCount < LINE_CAP, "SC2 SKILL.md line count < 500", `${lineCount} lines (target ~90-150)`);

// Check 5: SKILL.md wires up its references. The Wave-0 scaffold had exactly 5 pointers;
// the finished skill has more (each new catalog adds one), so assert a lower bound rather
// than an exact count -- Check 6 (all resolve) + Check 7 (subdirs exist) cover integrity.
const POINTER_FLOOR = 5;
const pointerRe = /\]\((references\/[^)]+)\)/g;
const pointers = new Set();
let pm;

while ((pm = pointerRe.exec(skillText)) !== null) {
  pointers.add(pm[1]);
}

const pointerList = [...pointers];
report(
  pointerList.length >= POINTER_FLOOR,
  `SC2 at least ${POINTER_FLOOR} distinct references/ pointers`,
  `${pointerList.length} found`
);

// Check 6: every pointer resolves on disk (relative to SKILL_DIR).
let unresolved = [];

for (const rel of pointerList) {
  const target = path.join(SKILL_DIR, rel);

  if (!fs.existsSync(target)) {
    unresolved.push(rel);
  }
}

report(
  unresolved.length === 0,
  "SC2 every references/ pointer resolves on disk",
  unresolved.length === 0 ? `${pointerList.length} resolved` : `missing: ${unresolved.join(", ")}`
);

// Check 7: both catalog subdirs exist.
const fowlerDir = isDir(path.join(REFERENCES, "refactorings-catalog"));
const kerievskyDir = isDir(path.join(REFERENCES, "pattern-refactorings-catalog"));
report(
  fowlerDir && kerievskyDir,
  "SC4 catalog subdirs exist (references/refactorings-catalog + references/pattern-refactorings-catalog)",
  fowlerDir && kerievskyDir ? "" : `fowler=${fowlerDir} kerievsky=${kerievskyDir}`
);

// Check 8: description carries should-be-used + Do-not-use near-miss + lz-tpp seam.
const descLc = descPresent ? fm.description.toLowerCase() : "";
const hasShouldBeUsed = descLc.includes("should be used");
const hasDoNotUse = descLc.includes("do not use");
const hasSeam = descLc.includes("lz-tpp");
report(
  hasShouldBeUsed && hasDoNotUse && hasSeam,
  "SC3 description has should-be-used + Do-not-use + lz-tpp seam",
  `should-be-used=${hasShouldBeUsed} do-not-use=${hasDoNotUse} lz-tpp=${hasSeam}`
);

// Check 9: ASCII-only across SKILL.md and every references/*.md.
const asciiTargets = [SKILL_MD, ...walkMd(REFERENCES)];
let nonAscii = [];

for (const f of asciiTargets) {
  const at = scanNonAscii(f);

  if (at !== -1) {
    nonAscii.push(`${path.relative(repoRoot, f)}@byte${at}`);
  }
}

report(
  nonAscii.length === 0,
  "ASCII-only (SKILL.md + references/*.md)",
  nonAscii.length === 0 ? `${asciiTargets.length} files clean` : nonAscii.join(", ")
);

console.log("");

if (failures === 0) {
  console.log("SUMMARY: all checks PASSED -- scaffold is GREEN (SC1-SC4)");
  process.exit(0);
}

console.log(`SUMMARY: ${failures} check(s) FAILED -- scaffold incomplete`);
process.exit(1);
