import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

import { formatLine, rowLabels } from "./lib/report.ts";
import { readContext, runChecks } from "./check-red-references.ts";

const workspaceRoot = path.resolve(import.meta.dirname, "..");
const entry = path.join(import.meta.dirname, "check-red-references.ts");

test("the rule families pass on the real tree with one row per check, the roster last", () => {
  const lines = runChecks(readContext(workspaceRoot));
  const labels = rowLabels(lines);

  assert.deepEqual(
    [lines.map(formatLine).filter((line) => line.startsWith("  [FAIL]")), labels.length, labels.at(-1)],
    [[], 121, "[2ig] roster integrity: exact emitted-check count"],
  );
});

test("the entry exits 0 and ends with the GREEN summary line", () => {
  const { status, stdout } = spawnSync(process.execPath, [entry], { encoding: "utf8", env: { ...process.env } });

  assert.deepEqual([status, stdout.trimEnd().split(/\r?\n/).at(-1)?.startsWith("SUMMARY: RED-REFS GREEN")], [0, true]);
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
