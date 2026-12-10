import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { pathToFileURL } from "node:url";

import { failureCount, formatLine, rowLabels } from "./lib/report.ts";
import { readContext, runChecks, summary } from "./check-red-references.ts";
import { files } from "./red-references/files.ts";

const workspaceRoot = path.resolve(import.meta.dirname, "..");
const entry = path.join(import.meta.dirname, "check-red-references.ts");
const realContext = readContext(workspaceRoot);
const realLines = runChecks(realContext);
const scratch = mkdtempSync(path.join(tmpdir(), "check-red-references-"));

after(() => rmSync(scratch, { recursive: true, force: true }));

test("the rule families pass on the real tree with one row per check, the roster last", () => {
  const labels = rowLabels(realLines);

  assert.deepEqual(
    [realLines.map(formatLine).filter((line) => line.startsWith("  [FAIL]")), labels.length, labels.at(-1)],
    [[], 121, "[2ig] roster integrity: exact emitted-check count"],
  );
});

test("runChecks opens with the title, the references folder and a blank line, and ends with a blank line", () => {
  const shown = realLines.map(formatLine);

  assert.deepEqual(
    [shown.slice(0, 3), shown.at(-1)],
    [
      [
        "tddux-red Phase-18 decision-procedure + reference completeness check (RED-on-stubs by design)",
        `  references dir: ${path.join("plugins", "tddux", "skills", "tddux-red", "references")}`,
        "",
      ],
      "",
    ],
  );
});

test("summary is GREEN with exit 0 when every check passes and every surface is present", () => {
  assert.deepEqual(summary(realContext, realLines), [
    `SUMMARY: RED-REFS GREEN -- ${String(files.length)}/${String(files.length)} tddux-red surfaces authored (SKILL.md decision procedure + SEL/STR/NAME/ASRT/RTR/VIT/ANTI references) with topics + required ts fences + cross-links, no scaffold leak, no stale Phase-18 markers, the red criterion consistent across every surface that restates it, no ragged pipe table and no dead relative link anywhere in the shipped tree, no per-skill copy of the development-time vocabulary map, SEAM-02 tddux-tpp reverse pointers present, TD-02 tddux-refactor return pointer to tddux-red present, D-05 honesty gate holds`,
    0,
  ]);
});

// A workspace whose repository does not exist: every input reads as absent, and every check that needs one fails.
const missingContext = readContext(path.join(scratch, "gone", ".claude", "skills", "tddux-red-workspace"));

test("readContext over a missing repository reads every input as absent and names each failure", () => {
  assert.deepEqual(
    {
      referencesShown: missingContext.referencesShown,
      texts: missingContext.texts.size,
      tdduxTppSkill: missingContext.tdduxTppSkill,
      tdduxRefactorSkill: missingContext.tdduxRefactorSkill,
      provenance: missingContext.provenance,
      walkError: missingContext.walkError,
      walked: missingContext.walked,
      tracked: missingContext.tracked.size,
      trackedError: missingContext.trackedError,
      nonFiles: missingContext.nonFiles,
      nonFilesError: missingContext.nonFilesError,
    },
    {
      referencesShown: path.join("plugins", "tddux", "skills", "tddux-red", "references"),
      texts: 0,
      tdduxTppSkill: null,
      tdduxRefactorSkill: "",
      provenance: null,
      walkError: "plugins: TREE UNREADABLE (ENOENT)",
      walked: [],
      tracked: 0,
      trackedError: "ENOENT",
      nonFiles: [],
      nonFilesError: "ENOENT",
    },
  );
});

test("summary is RED with exit 1 and counts the surfaces present and the failed checks", () => {
  const lines = runChecks(missingContext);

  assert.deepEqual(summary(missingContext, lines), [
    `SUMMARY: RED-REFS RED -- 0/${String(files.length)} surfaces present, ${String(failureCount(lines))} check(s) FAILED (instrument-first Phase-18 RED baseline by design pre-content)`,
    1,
  ]);
});

test("readContext walks only the regular files under plugins/ and reads only the Markdown ones", () => {
  const repo = path.join(scratch, "walk");
  const plugin = path.join(repo, "plugins", "p");

  mkdirSync(path.join(repo, ".claude", "skills", "ws"), { recursive: true });
  mkdirSync(path.join(plugin, "dir"), { recursive: true });
  // A repository, so the tracked-set reads succeed quietly.
  execFileSync("git", ["init", "-q"], { cwd: repo });
  writeFileSync(path.join(plugin, "a.md"), "# a\n");
  writeFileSync(path.join(plugin, "x.json"), "{}\n");
  // A link is neither a file nor a folder entry, so the walk skips it.
  symlinkSync(path.join(plugin, "dir"), path.join(plugin, "link"), "junction");

  const { walkError, walked } = readContext(path.join(repo, ".claude", "skills", "ws"));

  assert.deepEqual(
    { walkError, walked: [...walked].sort((a, b) => a.shown.localeCompare(b.shown)) },
    {
      walkError: "",
      walked: [
        { shown: path.join("plugins", "p", "a.md"), stem: "a", content: { text: "# a\n" } },
        { shown: path.join("plugins", "p", "x.json"), stem: "x", content: null },
      ],
    },
  );
});

test("the entry prints every check line, the summary line, and exits 0", () => {
  const { status, stdout } = spawnSync(process.execPath, [entry], { encoding: "utf8", env: { ...process.env } });

  assert.deepEqual([status, stdout], [0, [...realLines.map(formatLine), summary(realContext, realLines)[0], ""].join("\n")]);
});

// A copy of the tools in a repository without plugins/ fails its checks, which the real tree never does.
test("the entry over a repository without plugins prints every line, the RED summary, and exits 1", () => {
  const repo = path.join(scratch, "copy");
  const ws = path.join(repo, ".claude", "skills", "ws");

  cpSync(import.meta.dirname, path.join(ws, "tools"), { recursive: true });
  cpSync(path.join(workspaceRoot, "..", "..", "..", "tools", "evals", "is-main.ts"), path.join(repo, "tools", "evals", "is-main.ts"));
  writeFileSync(path.join(repo, "tools", "evals", "package.json"), '{"type":"module"}\n');
  writeFileSync(path.join(ws, "package.json"), '{"type":"module"}\n');
  execFileSync("git", ["init", "-q"], { cwd: repo });

  const { status, stdout } = spawnSync(process.execPath, [path.join(ws, "tools", "check-red-references.ts")], { encoding: "utf8", env: { ...process.env } });
  const context = readContext(ws);
  const lines = runChecks(context);

  assert.deepEqual([status, stdout], [1, [...lines.map(formatLine), summary(context, lines)[0], ""].join("\n")]);
});

// An import is not a run: importing the entry prints nothing.
test("importing check-red-references.ts runs no check", () => {
  const { status, stdout } = spawnSync(
    process.execPath,
    ["--input-type=module", "--eval", `await import(${JSON.stringify(pathToFileURL(entry).href)});`],
    { encoding: "utf8", env: { ...process.env } },
  );

  assert.deepEqual([status, stdout], [0, ""]);
});
