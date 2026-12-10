import assert from "node:assert/strict";
import { test } from "node:test";

import { formatLine } from "../lib/report.ts";
import { bareQualifierLabel, linkResolvesLabel, raggedTableLabel, type ShippedTreeContext, shippedTree, taxonomyCopyLabel, type WalkedFile } from "./shipped-tree.ts";

const cleanText = ["| a | b |", "| --- | --- |", "| 1 | 2 |", "", "A production-side stub and [b](b.md)."].join("\n");

function markdown(shown: string, text: string): WalkedFile {
  return { shown, stem: shown.slice(shown.lastIndexOf("/") + 1, shown.lastIndexOf(".")), content: { text } };
}

// One plugin with two tracked Markdown files, read from the same texts the walk saw.
function tree(texts: Readonly<Record<string, string>>, overrides: Partial<ShippedTreeContext> = {}): ShippedTreeContext {
  const entries = Object.entries(texts);

  return {
    walkError: "",
    walked: entries.map(([shown, text]) => markdown(shown, text)),
    tracked: new Set(entries.map(([shown]) => shown)),
    trackedError: null,
    nonFiles: [],
    nonFilesError: null,
    readTracked: (rel) => texts[rel] ?? "",
    ...overrides,
  };
}

const clean = { "plugins/p/a.md": cleanText, "plugins/p/b.md": "[a](a.md)\n" };

function printed(context: ShippedTreeContext): string[] {
  return shippedTree(context).map(formatLine);
}

test("a clean tree passes all four gates", () => {
  assert.deepEqual(printed(tree(clean)), [
    `  [PASS] ${bareQualifierLabel}`,
    `  [PASS] ${raggedTableLabel}`,
    `  [PASS] ${linkResolvesLabel}`,
    `  [PASS] ${taxonomyCopyLabel}`,
  ]);
});

// Literal labels, so a rename at the emission site fails here.
test('the four gates print under their labels', () => {
  assert.deepEqual(printed(tree(clean)), [
    '  [PASS] [wev G17] no bare unqualified contested word in the shipped tree',
    '  [PASS] [lc9] no ragged pipe table',
    '  [PASS] [lc9] every relative markdown link in the shipped tree resolves inside its plugin package',
    '  [PASS] [lc9] no test-double taxonomy copy in the shipped tree',
  ]);
});

test('a qualifier or meta-mention allows the word only when it ends right before it', () => {
  const text = ['a production-side x stub', 'a production-side  stub', 'the word x stub', 'the word  stub', 'the word stub'].join('\n');

  assert.equal(
    printed(tree({ ...clean, 'plugins/p/c.md': text }))[0],
    `  [FAIL] ${bareQualifierLabel} -- 2 bare use(s): plugins/p/c.md:1 (stub); plugins/p/c.md:3 (stub)`,
  );
});

test('two taxonomy copies are both listed, separated by a semicolon', () => {
  const copies: WalkedFile[] = ['plugins/p/test-double-taxonomy.md', 'plugins/q/test-double-taxonomy.txt'].map((shown) => ({ shown, stem: 'test-double-taxonomy', content: null }));

  assert.equal(
    printed(tree(clean, { walked: [...tree(clean).walked, ...copies] }))[3],
    `  [FAIL] ${taxonomyCopyLabel} -- 2 copy/copies: plugins/p/test-double-taxonomy.md; plugins/q/test-double-taxonomy.txt`,
  );
});

test("a bare contested word fails by file and line; a qualified one and a meta-mention pass", () => {
  const text = "a production-side stub\nthe word `stub` is quoted\nthen a Stub and stubbing\n";

  assert.equal(
    printed(tree({ ...clean, "plugins/p/c.md": text }))[0],
    `  [FAIL] ${bareQualifierLabel} -- 2 bare use(s): plugins/p/c.md:3 (Stub); plugins/p/c.md:3 (stubbing)`,
  );
});

test("a data cell deleted with its pipe fails the ragged-table gate", () => {
  assert.equal(
    printed(tree({ ...clean, "plugins/p/c.md": "| a | b |\n| --- | --- |\n| 1 |\n" }))[1],
    `  [FAIL] ${raggedTableLabel} -- 1 problem(s): plugins/p/c.md: table at line 1: header is 2 wide, but 1 row(s) differ -- line 3 is 1`,
  );
});

test("a dead link fails the link gate", () => {
  assert.equal(
    printed(tree({ ...clean, "plugins/p/c.md": "[gone](nope.md)\n" }))[2],
    `  [FAIL] ${linkResolvesLabel} -- 1 unresolved: plugins/p/c.md:1 -> nope.md dead (target is not in the package)`,
  );
});

test("a taxonomy copy under any extension fails by name", () => {
  const copy: WalkedFile = { shown: "plugins/p/test-double-taxonomy.txt", stem: "test-double-taxonomy", content: null };

  assert.equal(
    printed(tree(clean, { walked: [...tree(clean).walked, copy] }))[3],
    `  [FAIL] ${taxonomyCopyLabel} -- 1 copy/copies: plugins/p/test-double-taxonomy.txt`,
  );
});

test("a failed walk is a hit for every walk gate, and the empty walk fails the seen-count legs", () => {
  assert.deepEqual(printed(tree(clean, { walkError: "plugins: TREE UNREADABLE (ENOENT)", walked: [] })), [
    `  [FAIL] ${bareQualifierLabel} -- 2 bare use(s): plugins: TREE UNREADABLE (ENOENT); NO FILE WAS SCANNED, so this gate checked nothing`,
    `  [FAIL] ${raggedTableLabel} -- 2 problem(s): plugins: TREE UNREADABLE (ENOENT); NO TABLE WAS SCANNED, so this gate checked nothing`,
    `  [PASS] ${linkResolvesLabel}`,
    `  [FAIL] ${taxonomyCopyLabel} -- 1 copy/copies: plugins: TREE UNREADABLE (ENOENT)`,
  ]);
});

test("an unreadable Markdown file is a hit for both text gates", () => {
  const unreadable: WalkedFile = { shown: "plugins/p/c.md", stem: "c", content: { unreadable: "EACCES" } };
  const lines = printed(tree(clean, { walked: [...tree(clean).walked, unreadable] }));

  assert.deepEqual(lines.slice(0, 2), [
    `  [FAIL] ${bareQualifierLabel} -- 1 bare use(s): plugins/p/c.md: UNREADABLE (EACCES)`,
    `  [FAIL] ${raggedTableLabel} -- 1 problem(s): plugins/p/c.md: UNREADABLE (EACCES)`,
  ]);
});

test("a git failure, a tracked symlink and an empty tracked set are link-gate hits", () => {
  assert.equal(
    printed(
      tree(clean, {
        tracked: new Set(),
        trackedError: "ENOENT",
        nonFiles: [{ mode: "120000", path: "plugins/p/l.md" }, { mode: "100664", path: "plugins/p/odd.md" }],
      }),
    )[2],
    `  [FAIL] ${linkResolvesLabel} -- 5 unresolved: git ls-files FAILED (ENOENT), so no link target could be looked up; ` +
      "plugins/p/l.md: TRACKED SYMLINK (mode 120000; the G17, N1 and N3 disk walk skips symlinked files, so none may ship); " +
      "plugins/p/odd.md: TRACKED NON-FILE ENTRY (mode 100664); " +
      "NO TRACKED FILE WAS FOUND under plugins/, so this gate checked nothing; NO RELATIVE LINK WAS RESOLVED, so this gate checked nothing",
  );
});

test("a git failure listing non-file entries and a gitlink are link-gate hits", () => {
  assert.equal(
    printed(tree(clean, { nonFiles: [{ mode: "160000", path: "plugins/p/sub" }] }))[2],
    `  [FAIL] ${linkResolvesLabel} -- 1 unresolved: plugins/p/sub: TRACKED GITLINK (mode 160000; a submodule ships as an empty folder while the disk walk reads its checkout)`,
  );
  assert.equal(
    printed(tree(clean, { nonFilesError: "EPERM" }))[2],
    `  [FAIL] ${linkResolvesLabel} -- 1 unresolved: git ls-files -s FAILED (EPERM), so a tracked symlink or gitlink could not be ruled out`,
  );
});
