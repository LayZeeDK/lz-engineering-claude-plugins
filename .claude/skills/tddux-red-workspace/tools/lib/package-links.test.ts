// The per-link core of the relative-link gate in check-red-references. Each target goes through findLinkTargets
// first, so the kind classification is exercised together with the core. The core cases use an in-memory tracked
// set; the tracked-set builder runs against a throwaway git repository in the OS temp folder.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs, { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";

import { errorReason, nonFileEntries, packageLinkGate, packageLinkProblems, trackedFiles, trackedNonFiles } from "./package-links.ts";
import { findLinkTargets, type LinkTarget } from "./pipe-table.ts";

const readme = "plugins/tddux/README.md";
const tdduxRedSkill = "plugins/tddux/skills/tddux-red/SKILL.md";
const tdduxRefactorSkill = "plugins/tddux/skills/tddux-refactor/SKILL.md";
const tracked: ReadonlySet<string> = new Set([readme, tdduxRedSkill, tdduxRefactorSkill]);

function targetOf(raw: string): LinkTarget {
  const [target] = findLinkTargets(`[p](${raw})`);

  if (target === undefined) {
    throw new Error(`no link target in [p](${raw})`);
  }

  return target;
}

const problemsOf = (raw: string, sourceRel: string, trackedSet: ReadonlySet<string> = tracked): string[] =>
  packageLinkProblems(targetOf(raw), sourceRel, trackedSet);

const shapeOf = (problems: readonly string[]): { count: number; dead: boolean; leavesPackage: boolean } => ({
  count: problems.length,
  dead: problems.some((problem) => problem.includes("dead")),
  leavesPackage: problems.some((problem) => problem.includes("LEAVES PACKAGE")),
});

const oneDead = { count: 1, dead: true, leavesPackage: false } as const;

// Every node:fs entry point the core could reach, replaced for the rest of the test by a recorder that never touches
// the real file system. A UNC target must not reach the network even in a run against a core that still calls fs.
const fsEntryPoints = ["existsSync", "statSync", "lstatSync", "realpathSync", "accessSync", "readdirSync", "readFileSync"] as const;

function recordFs(t: TestContext): readonly string[] {
  const calls: string[] = [];

  fsEntryPoints.forEach((name) => {
    t.mock.method(fs, name, (...args: readonly unknown[]) => {
      calls.push(`${name}(${String(args[0])})`);

      if (name === "existsSync") {
        return false;
      }

      throw Object.assign(new Error(`ENOENT: recorder, ${name}`), { code: "ENOENT" });
    });
  });
  // Propagates the replaced default-export properties to every `import { name } from "node:fs"` binding.
  syncBuiltinESMExports();
  t.after(() => {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  });

  return calls;
}

function leavesWithoutFs(label: string, raw: string): void {
  test(label, (t) => {
    const fsCalls = recordFs(t);
    const { leavesPackage } = shapeOf(problemsOf(raw, readme));

    assert.deepEqual({ leavesPackage, fsCalls }, { leavesPackage: true, fsCalls: [] });
  });
}

test("floor: in-package link to a tracked file -> fine", () => {
  assert.deepEqual(problemsOf("skills/tddux-red/SKILL.md", readme), []);
});

test("floor: file-plus-fragment link to a tracked file -> fine", () => {
  assert.deepEqual(problemsOf("skills/tddux-red/SKILL.md#x", readme), []);
});

test("floor: in-package `..` link to a tracked file -> fine", () => {
  assert.deepEqual(problemsOf("../tddux-refactor/SKILL.md", tdduxRedSkill), []);
});

test("floor: target neither on disk nor tracked -> one dead problem", () => {
  assert.deepEqual(shapeOf(problemsOf("skills/tddux-red/no-such-file.md", readme)), oneDead);
});

test("floor: `../../README.md` escapes the package -> LEAVES PACKAGE", () => {
  assert.equal(shapeOf(problemsOf("../../README.md", readme)).leavesPackage, true);
});

test("floor: `..\\..\\README.md` escapes the package -> LEAVES PACKAGE", () => {
  assert.equal(shapeOf(problemsOf("..\\..\\README.md", readme)).leavesPackage, true);
});

test("F1: target on disk but not in the tracked set -> one dead problem", () => {
  assert.deepEqual(shapeOf(problemsOf("skills/tddux-red/SKILL.md", readme, new Set([readme]))), oneDead);
});

test("F4: target differing only in letter case from a tracked file -> one dead problem", () => {
  assert.deepEqual(shapeOf(problemsOf("SKILLS/TDDUX-RED/SKILL.md", readme)), oneDead);
});

leavesWithoutFs("F2: UNC target -> LEAVES PACKAGE with zero fs calls", "\\\\127.0.0.1\\tdduxjfm-probe\\x.md");
leavesWithoutFs("F2: relative escape -> LEAVES PACKAGE with zero fs calls", "../../README.md");
leavesWithoutFs("F2: root-absolute target -> LEAVES PACKAGE with zero fs calls", "/etc/x.md");

["C:/Windows/win.ini", "C:\\x.md", "c:..\\..\\README.md"].forEach((raw) => {
  test(`F3: drive-letter target \`${raw}\` classifies absolute`, () => {
    assert.equal(targetOf(raw).kind, "absolute");
  });
  leavesWithoutFs(`F3: drive-letter target \`${raw}\` -> LEAVES PACKAGE with zero fs calls`, raw);
});

// The installed package root is not named after the plugin, so a `..` that climbs above the root and comes back in
// through its folder name is broken in the package even though it normalises inside.
const reEntries = [
  ["H1: `../tddux/...` re-enters through the plugin folder name -> LEAVES PACKAGE", "../tddux/skills/tddux-red/SKILL.md", readme],
  ["H1: `../../plugins/tddux/README.md` re-enters from the repo root -> LEAVES PACKAGE", "../../plugins/tddux/README.md", readme],
  ["H1: `../../../tddux/README.md` from a nested file re-enters -> LEAVES PACKAGE", "../../../tddux/README.md", tdduxRedSkill],
] as const;

reEntries.forEach(([label, raw, source]) => {
  test(label, () => {
    assert.equal(shapeOf(problemsOf(raw, source)).leavesPackage, true);
  });
});

test("M1: backslash-separated in-package target -> one backslash problem", () => {
  const problems = problemsOf("skills\\tddux-red\\SKILL.md", readme);

  assert.deepEqual(
    { count: problems.length, backslash: problems.some((problem) => problem.includes("backslash")) },
    { count: 1, backslash: true },
  );
});

const fineLinks = [
  ["M3: directory link with a trailing slash -> fine", "skills/tddux-red/"],
  ["M3: directory link without a trailing slash -> fine", "skills"],
  ["M3: `.` names the plugin root -> fine", "."],
  ["K6: `..` out of a tracked directory -> fine", "skills/tddux-red/../tddux-refactor/SKILL.md"],
] as const;

fineLinks.forEach(([label, raw]) => {
  test(label, () => {
    assert.deepEqual(problemsOf(raw, readme), []);
  });
});

// On a POSIX install a path through a file or a missing directory fails with ENOTDIR or ENOENT, even when `..` would
// cancel the segment lexically.
const deadLinks = [
  ["M3: directory that holds no tracked file -> one dead problem", "skills/no-such-dir/"],
  ["M3: a name that is only a prefix of a tracked directory -> one dead problem", "skills/tddux-re"],
  ["K1: trailing slash after a tracked file -> one dead problem", "README.md/"],
  ["K2: trailing slash after a nested tracked file -> one dead problem", "skills/tddux-red/SKILL.md/"],
  ["K3: `..` out of a missing directory -> one dead problem", "no-such-dir/.."],
  ["K4: a path through a missing directory -> one dead problem", "no-such-dir/../skills/tddux-red/SKILL.md"],
  ["K5: a path through a file used as a directory -> one dead problem", "skills/tddux-red/SKILL.md/../SKILL.md"],
] as const;

deadLinks.forEach(([label, raw]) => {
  test(label, () => {
    assert.deepEqual(shapeOf(problemsOf(raw, readme)), oneDead);
  });
});

["file:///C:/x.md", "file:../../README.md"].forEach((raw) => {
  test(`L2: \`${raw}\` classifies absolute`, () => {
    assert.equal(targetOf(raw).kind, "absolute");
  });
  leavesWithoutFs(`L2: \`${raw}\` -> LEAVES PACKAGE with zero fs calls`, raw);
});

// A core that switched to `import { existsSync } from "node:fs"` keeps its own binding, so the recorder must reach
// named imports too, or the zero-fs-calls cases above could pass while the core touches disk.
test("L1: the fs recorder records a call made through a named import", (t) => {
  const fsCalls = recordFs(t);

  existsSync("tdduxjfm-recorder-probe.md");

  assert.deepEqual(fsCalls, ["existsSync(tdduxjfm-recorder-probe.md)"]);
});

// The gate reads exactly the tracked `.md` files, reports a dead link and an unsupported form as hits, and counts
// only the targets it resolved.
test("W1: packageLinkGate reads only the tracked .md files and reports a dead link and an unsupported form", () => {
  const gateTexts = new Map([
    ["plugins/p/a.md", "[ok](b.md)\n[gone](nope.md)\n"],
    ["plugins/p/b.md", "[r]: a.md\n"],
  ]);
  const reads: string[] = [];
  const { hits, resolved } = packageLinkGate(new Set(["plugins/p/a.md", "plugins/p/b.md", "plugins/p/plugin.json"]), (rel) => {
    reads.push(rel);

    const text = gateTexts.get(rel);

    if (text === undefined) {
      throw new Error(`no fixture text for ${rel}`);
    }

    return text;
  });

  assert.deepEqual(
    { reads, resolved, hits },
    {
      reads: ["plugins/p/a.md", "plugins/p/b.md"],
      resolved: 2,
      hits: [
        "plugins/p/a.md:2 -> nope.md dead (target is not in the package)",
        "plugins/p/b.md:1 -> unsupported link form (reference-style definition), not checked",
      ],
    },
  );
});

test("W3: an unreadable tracked file is one hit and the gate continues", () => {
  const result = packageLinkGate(new Set(["plugins/p/a.md", "plugins/p/b.md"]), (rel) => {
    if (rel === "plugins/p/a.md") {
      throw Object.assign(new Error("EACCES: denied"), { code: "EACCES" });
    }

    return "[ok](a.md)\n";
  });

  assert.deepEqual(result, { hits: ["plugins/p/a.md: UNREADABLE (EACCES)"], resolved: 1 });
});

test("W4: errorReason gives an error's code, else its message; a thrown non-error has neither", () => {
  assert.deepEqual(
    [
      errorReason(Object.assign(new Error("EACCES: denied"), { code: "EACCES" })),
      errorReason(new Error("no code here")),
      errorReason("a thrown string"),
    ],
    ["EACCES", "no code here", "undefined"],
  );
});

test("X8: tracked `.MD` and `.markdown` files are read and their dead links reported", () => {
  assert.deepEqual(packageLinkGate(new Set(["plugins/p/Docs.MD", "plugins/p/n.markdown"]), () => "[a](dead.md)\n").hits, [
    "plugins/p/Docs.MD:1 -> dead.md dead (target is not in the package)",
    "plugins/p/n.markdown:1 -> dead.md dead (target is not in the package)",
  ]);
});

test("X11: a Markdown file directly under plugins/ -> one hit naming the file", () => {
  assert.deepEqual(packageLinkGate(new Set(["plugins/README.md", "plugins/p/a.md"]), () => "[a](a.md)\n").hits, [
    "plugins/README.md: NOT IN A PLUGIN (a file directly under plugins/ ships in no package)",
  ]);
});

// The disk walk skips symlinked files and reads a submodule's checkout, so an index entry that is not a regular file
// is found from the index modes instead.
const objectId = "a".repeat(40);
const lsRecord = (mode: string, rel: string): string => `${mode} ${objectId} 0\t${rel}\0`;
const malformedRecord = { message: /^malformed git ls-files -s record/ };

test("T1: nonFileEntries returns the one mode-120000 entry among regular files", () => {
  assert.deepEqual(
    nonFileEntries(lsRecord("100644", "plugins/p/a.md") + lsRecord("120000", "plugins/p/link.md") + lsRecord("100644", "plugins/p/b.md")),
    [{ mode: "120000", path: "plugins/p/link.md" }],
  );
});

test("T2: nonFileEntries over regular and executable files -> none", () => {
  assert.deepEqual(nonFileEntries(lsRecord("100644", "plugins/p/a.md") + lsRecord("100755", "plugins/p/run.sh")), []);
});

test("T3: a symlink path with a space and a non-ASCII name comes back verbatim", () => {
  assert.deepEqual(nonFileEntries(lsRecord("120000", "plugins/p/spaced \u00f8.md")), [{ mode: "120000", path: "plugins/p/spaced \u00f8.md" }]);
});

test("T4: an empty listing -> none", () => {
  assert.deepEqual(nonFileEntries(""), []);
});

test("T5: a record with no tab -> throws malformed", () => {
  assert.throws(() => nonFileEntries("120000 x\0"), malformedRecord);
});

test("T8: a mode-160000 gitlink -> reported", () => {
  assert.deepEqual(nonFileEntries(lsRecord("100644", "plugins/p/a.md") + lsRecord("160000", "plugins/p/sub")), [
    { mode: "160000", path: "plugins/p/sub" },
  ]);
});

test("T9: a record with an empty path -> throws malformed", () => {
  assert.throws(() => nonFileEntries(lsRecord("120000", "")), malformedRecord);
});

test("T10: a record without a tab whose text minus its last character looks like a mode line -> throws malformed", () => {
  assert.throws(() => nonFileEntries(`120000 ${objectId} 0x\0`), { message: `malformed git ls-files -s record: 120000 ${objectId} 0x` });
});

test("T11: a mode line with text before the mode or after the stage -> throws malformed", () => {
  assert.throws(() => nonFileEntries(`x120000 ${objectId} 0\tplugins/p/a.md\0`), malformedRecord);
  assert.throws(() => nonFileEntries(`120000 ${objectId} 0x\tplugins/p/a.md\0`), malformedRecord);
});

test("P1: an anchor-kind target is never resolved, whatever its raw text", () => {
  assert.deepEqual(packageLinkProblems({ kind: "anchor", raw: "missing.md" }, readme, tracked), []);
});

test("P2: a fragment-only relative target resolves to nothing, even beside no tracked file", () => {
  assert.deepEqual(packageLinkProblems({ kind: "relative", raw: "#x" }, "plugins/p/a.md", new Set()), []);
});

test("P3: a missing file with a fragment is dead", () => {
  assert.deepEqual(problemsOf("missing.md#frag", readme), ["dead (target is not in the package)"]);
});

test("P4: `.` and empty segments do not deepen the path, so a climb past them leaves the package", () => {
  assert.deepEqual(
    [problemsOf("./../x.md", "plugins/p/a.md"), problemsOf("a//../../x.md", "plugins/p/a.md", new Set(["plugins/p/a/b.md"]))],
    [["LEAVES PACKAGE"], ["LEAVES PACKAGE"]],
  );
});

test("W5: the gate reads only names ending in a Markdown extension, sorted, and counts only path targets", () => {
  const reads: string[] = [];
  const result = packageLinkGate(new Set(["plugins/p/b.md", "plugins/p/a.md.txt", "plugins/p/a.md"]), (rel) => {
    reads.push(rel);

    return "[here](#top) [web](https://example.invalid/x) [b](b.md)\n";
  });

  assert.deepEqual({ reads, result }, { reads: ["plugins/p/a.md", "plugins/p/b.md"], result: { hits: [], resolved: 2 } });
});

// The tracked-set builder, against a real git repository: only the git-tracked files under plugins/ belong to the
// package, and a non-ASCII name comes back unquoted.
test("the tracked-set builders over a scratch git repository", async (t) => {
  const repo = mkdtempSync(join(tmpdir(), "tdduxjfm-tracked-"));

  t.after(() => rmSync(repo, { recursive: true, force: true }));

  const git = (...args: readonly string[]): string => execFileSync("git", args, { cwd: repo, encoding: "utf8", stdio: "pipe" });
  const pluginDir = join(repo, "plugins", "p");

  git("init", "-q");
  mkdirSync(pluginDir, { recursive: true });
  writeFileSync(join(repo, ".gitignore"), "plugins/p/ignored.md\n");

  ["tracked.md", "spaced \u00f8.md", "untracked.md", "ignored.md"].forEach((name) => {
    writeFileSync(join(pluginDir, name), "x\n");
  });

  git("add", "--", ".gitignore", "plugins/p/tracked.md", "plugins/p/spaced \u00f8.md");

  const trackedBeforeLink = [...trackedFiles(repo)].sort();

  // A symlink index entry, staged without a file system symlink, so no Windows privilege is needed.
  const blob = execFileSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, input: "tracked.md", encoding: "utf8" }).trim();

  git("update-index", "--add", "--cacheinfo", `120000,${blob},plugins/p/linked.md`);

  await t.test("M2: trackedFiles lists only the git-tracked files under plugins/, non-ASCII names unquoted", () => {
    assert.deepEqual(trackedBeforeLink, ["plugins/p/spaced \u00f8.md", "plugins/p/tracked.md"]);
  });

  await t.test("W2: packageLinkGate over trackedFiles reads a tracked symlink and skips untracked and ignored files", () => {
    const reads: string[] = [];

    packageLinkGate(trackedFiles(repo), (rel) => {
      reads.push(rel);

      return "";
    });

    assert.deepEqual(reads, ["plugins/p/linked.md", "plugins/p/spaced \u00f8.md", "plugins/p/tracked.md"]);
  });

  await t.test("T6: trackedNonFiles finds the staged mode-120000 entry in a real repo", () => {
    assert.deepEqual(trackedNonFiles(repo), [{ mode: "120000", path: "plugins/p/linked.md" }]);
  });

  await t.test("T7: trackedNonFiles throws when git fails, so the caller fails closed", () => {
    assert.throws(() => trackedNonFiles(join(repo, "no-such-dir")), { code: "ENOENT" });
  });
});
