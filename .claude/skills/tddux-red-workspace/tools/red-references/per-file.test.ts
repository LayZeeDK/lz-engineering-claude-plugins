import assert from "node:assert/strict";
import { test } from "node:test";

import { formatLine } from "../lib/report.ts";
import { files, type FileSpec } from "./files.ts";
import { perFile } from "./per-file.ts";

function printed(texts: Readonly<Record<string, string>>, specs: readonly FileSpec[]): string[] {
  return perFile({ texts: new Map(Object.entries(texts)) }, specs).map(formatLine);
}

const topicSpec: FileSpec = {
  name: "a.md",
  topics: [
    { label: "per-line pair", re: /alpha beta/ },
    { label: "spanning pair", re: /alpha\s+beta/, wholeText: true },
  ],
};

test("a missing file is one failing exists row, carrying the label prefix", () => {
  assert.deepEqual(printed({}, [{ name: "a.md", labelPrefix: "[new] ", topics: [{ label: "t", re: /t/ }] }]), ["  [FAIL] [new] a.md exists -- not found"]);
});

test("the real spec table on no files gives one failing exists row per surface", () => {
  assert.deepEqual(
    printed({}, files),
    files.map(({ name }) => `  [FAIL] ${name} exists -- not found`),
  );
});

test("a topic on one line passes both matchers, and the scaffold check passes on clean text", () => {
  assert.deepEqual(printed({ "a.md": "alpha beta\n" }, [topicSpec]), [
    "  [PASS] a.md: per-line pair",
    "  [PASS] a.md: spanning pair",
    "  [PASS] a.md: no scaffold phrase",
  ]);
});

test("a topic wrapped across lines fails the per-line matcher and passes the whole-text one", () => {
  assert.deepEqual(printed({ "a.md": "alpha\nbeta\n" }, [topicSpec]).slice(0, 2), [
    "  [FAIL] a.md: per-line pair -- topic token absent",
    "  [PASS] a.md: spanning pair",
  ]);
});

const fenceSpec: FileSpec = { name: "f.md", requireFence: true, requireNonIgnoreFence: true, topics: [] };

test("a bare ts fence satisfies both fence checks", () => {
  assert.deepEqual(printed({ "f.md": "```ts\nconst a = 1;\n```\n" }, [fenceSpec]).slice(0, 2), [
    "  [PASS] f.md: >= 1 ts fence",
    "  [PASS] f.md: >= 1 non-ignore ts fence",
  ]);
});

test("a ts ignore fence satisfies only the loose fence check", () => {
  assert.deepEqual(printed({ "f.md": "```ts ignore\nconst a = 1;\n```\n" }, [fenceSpec]).slice(0, 2), [
    "  [PASS] f.md: >= 1 ts fence",
    "  [FAIL] f.md: >= 1 non-ignore ts fence -- no bare tsc-strict TypeScript fence yet (a `ts ignore` fence does not count)",
  ]);
});

test('a bare fence counts only at the start of a line, indented up to three spaces and with trailing spaces', () => {
  assert.deepEqual(
    [printed({ 'f.md': 'x ```ts\nconst a = 1;\n```\n' }, [fenceSpec])[1], printed({ 'f.md': '  ```ts  \nconst a = 1;\n```\n' }, [fenceSpec])[1]],
    ['  [FAIL] f.md: >= 1 non-ignore ts fence -- no bare tsc-strict TypeScript fence yet (a `ts ignore` fence does not count)', '  [PASS] f.md: >= 1 non-ignore ts fence'],
  );
});

test('an exemption with the same flags but another source exempts nothing', () => {
  assert.deepEqual(printed({ 'a.md': 'a TODO here\n' }, [{ name: 'a.md', topics: [], scaffoldExempt: [/zzz/] }]), ['  [FAIL] a.md: no scaffold phrase -- matches /\\bTODO\\b/']);
});

test("text without a fence fails both fence checks", () => {
  assert.deepEqual(printed({ "f.md": "prose\n" }, [fenceSpec]).slice(0, 2), [
    "  [FAIL] f.md: >= 1 ts fence -- no tsc-strict TypeScript fence yet",
    "  [FAIL] f.md: >= 1 non-ignore ts fence -- no bare tsc-strict TypeScript fence yet (a `ts ignore` fence does not count)",
  ]);
});

test("a scaffold phrase fails the scaffold check unless the entry exempts that pattern", () => {
  assert.deepEqual(
    [
      ...printed({ "a.md": "a TODO here\n" }, [{ name: "a.md", topics: [] }]),
      ...printed({ "a.md": "a TODO here\n" }, [{ name: "a.md", topics: [], scaffoldExempt: [/\bTODO\b/] }]),
      ...printed({ "a.md": "a TODO here\n" }, [{ name: "a.md", topics: [], scaffoldExempt: [/\bTODO\b/i] }]),
    ],
    ["  [FAIL] a.md: no scaffold phrase -- matches /\\bTODO\\b/", "  [PASS] a.md: no scaffold phrase", "  [FAIL] a.md: no scaffold phrase -- matches /\\bTODO\\b/"],
  );
});

test("a deferral marker passes while kept and fails once removed", () => {
  const spec: FileSpec = { name: "a.md", topics: [], deferral: { label: "keeps the marker", re: /later/ } };

  assert.deepEqual(
    [...printed({ "a.md": "x\ndone later\n" }, [spec]), ...printed({ "a.md": "x\n" }, [spec])].filter((line) => line.includes("marker")),
    ["  [PASS] a.md: keeps the marker", "  [FAIL] a.md: keeps the marker -- later-phase deferral marker missing"],
  );
});

test("an absent guard, single or in an array, fails while its pattern is on a line", () => {
  const single: FileSpec = { name: "a.md", topics: [], absent: { label: "no old", re: /old/ } };
  const several: FileSpec = { name: "a.md", topics: [], absent: [{ label: "no old", re: /old/ }, { label: "no stale", re: /stale/ }] };

  assert.deepEqual(
    [...printed({ "a.md": "new\n" }, [single]), ...printed({ "a.md": "an old line\n" }, [several])].filter((line) => !line.includes("scaffold")),
    ["  [PASS] a.md: no old", "  [FAIL] a.md: no old -- stale marker still present (matches /old/)", "  [PASS] a.md: no stale"],
  );
});
