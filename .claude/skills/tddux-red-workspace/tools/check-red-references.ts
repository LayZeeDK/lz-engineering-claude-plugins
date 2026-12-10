// Content-completeness gate for the tddux-red SKILL.md decision procedure and its RED references, plus the checks
// over the whole shipped tree and the repository-only provenance file. Repository-only; nothing here ships with the
// plugin. Reads every input once, runs the rule families under red-references/ in order, prints one line per check
// and the SUMMARY line, and exits 1 when a check fails.
//   node .claude/skills/tddux-red-workspace/tools/check-red-references.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { errorReason, trackedFiles, trackedNonFiles } from "./lib/package-links.ts";
import { failureCount, formatLine, type ReportLine, text } from "./lib/report.ts";
import { crossSkillPointers, type CrossSkillContext } from "./red-references/cross-skill.ts";
import { files } from "./red-references/files.ts";
import { perFile, type PerFileContext } from "./red-references/per-file.ts";
import { type ProvenanceContext, provenanceRows, provenanceTiers } from "./red-references/provenance.ts";
import { roster } from "./red-references/roster.ts";
import { shippedTree, type ShippedTreeContext, type WalkedFile } from "./red-references/shipped-tree.ts";

export interface RedReferencesContext extends PerFileContext, CrossSkillContext, ProvenanceContext, ShippedTreeContext {
  // The references folder relative to the repository root, as printed in the header.
  readonly referencesShown: string;
}

function readIfExists(file: string): string | null {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

// Every file under dir, at any depth; the markdown subset is derived from it, so one walk serves every consumer.
function collectFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return collectFiles(full);
    }

    return entry.isFile() ? [full] : [];
  });
}

function walkPlugins(repoRoot: string): Pick<ShippedTreeContext, "walkError" | "walked"> {
  const pluginsDir = path.join(repoRoot, "plugins");
  let all: string[];

  try {
    all = collectFiles(pluginsDir);
  } catch (error) {
    return { walkError: `${path.relative(repoRoot, pluginsDir)}: TREE UNREADABLE (${errorReason(error)})`, walked: [] };
  }

  const walked = all.map((file): WalkedFile => {
    const shown = path.relative(repoRoot, file);
    const stem = path.basename(file, path.extname(file));

    if (!file.endsWith(".md")) {
      return { shown, stem, content: null };
    }

    try {
      return { shown, stem, content: { text: fs.readFileSync(file, "utf8") } };
    } catch (error) {
      return { shown, stem, content: { unreadable: errorReason(error) } };
    }
  });

  return { walkError: "", walked };
}

function readTrackedSets(repoRoot: string): Pick<ShippedTreeContext, "tracked" | "trackedError" | "nonFiles" | "nonFilesError"> {
  let tracked: ReadonlySet<string> = new Set();
  let trackedError: string | null = null;

  try {
    tracked = trackedFiles(repoRoot);
  } catch (error) {
    trackedError = errorReason(error);
  }

  try {
    return { tracked, trackedError, nonFiles: trackedNonFiles(repoRoot), nonFilesError: null };
  } catch (error) {
    return { tracked, trackedError, nonFiles: [], nonFilesError: errorReason(error) };
  }
}

function readOrEmpty(file: string): string {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return "";
  }
}

// Reads every input of the checks from the workspace folder and the repository it sits in.
export function readContext(workspaceRoot: string): RedReferencesContext {
  // tddux-red-workspace -> skills -> .claude -> repo root
  const repoRoot = path.resolve(workspaceRoot, "..", "..", "..");
  const skillsDir = path.join(repoRoot, "plugins", "tddux", "skills");
  const skillRoot = path.join(skillsDir, "tddux-red");
  const referencesDir = path.join(skillRoot, "references");
  const texts = new Map(
    files.flatMap((spec) => {
      const specText = readIfExists(path.join(spec.atSkillRoot === true ? skillRoot : referencesDir, spec.name));

      return specText === null ? [] : [[spec.name, specText] as const];
    }),
  );

  return {
    referencesShown: path.relative(repoRoot, referencesDir),
    texts,
    tdduxTppSkill: readIfExists(path.join(skillsDir, "tddux-tpp", "SKILL.md")),
    tdduxRefactorSkill: readOrEmpty(path.join(skillsDir, "tddux-refactor", "SKILL.md")),
    provenance: readIfExists(path.join(workspaceRoot, "provenance", "principle-backing-sources.md")),
    ...walkPlugins(repoRoot),
    ...readTrackedSets(repoRoot),
    readTracked: (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8"),
  };
}

// Every line the checker prints before its SUMMARY line, in order.
export function runChecks(context: RedReferencesContext): ReportLine[] {
  const lines = [
    text("tddux-red Phase-18 decision-procedure + reference completeness check (RED-on-stubs by design)"),
    text(`  references dir: ${context.referencesShown}`),
    text(""),
    ...perFile(context),
    ...crossSkillPointers(context),
    ...provenanceTiers(context),
    ...shippedTree(context),
    ...provenanceRows(context),
  ];

  return [...lines, ...roster(lines), text("")];
}

// The SUMMARY line the entry prints after the check lines, and the exit code it sets.
export function summary(context: RedReferencesContext, lines: readonly ReportLine[]): readonly [string, number] {
  const failures = failureCount(lines);
  const filesPresent = files.filter((spec) => context.texts.has(spec.name)).length;

  if (failures === 0) {
    return [
      `SUMMARY: RED-REFS GREEN -- ${String(filesPresent)}/${String(files.length)} tddux-red surfaces authored (SKILL.md decision procedure + SEL/STR/NAME/ASRT/RTR/VIT/ANTI references) with topics + required ts fences + cross-links, no scaffold leak, no stale Phase-18 markers, the red criterion consistent across every surface that restates it, no ragged pipe table and no dead relative link anywhere in the shipped tree, no per-skill copy of the development-time vocabulary map, SEAM-02 tddux-tpp reverse pointers present, TD-02 tddux-refactor return pointer to tddux-red present, D-05 honesty gate holds`,
      0,
    ];
  }

  return [
    `SUMMARY: RED-REFS RED -- ${String(filesPresent)}/${String(files.length)} surfaces present, ${String(failures)} check(s) FAILED (instrument-first Phase-18 RED baseline by design pre-content)`,
    1,
  ];
}

if (isMain(import.meta.main, import.meta.filename)) {
  const context = readContext(path.resolve(import.meta.dirname, ".."));
  const lines = runChecks(context);
  const [summaryLine, exitCode] = summary(context, lines);

  lines.forEach((line) => console.log(formatLine(line)));
  console.log(summaryLine);
  process.exitCode = exitCode;
}
