// The relative-link gate's package model, used by check-red-references.
//
// A packaged plugin is the git-tracked files of plugins/<plugin>/ copied to a root that is NOT named after the
// plugin. trackedFiles reads that set from git; packageLinkProblems is pure: a target is resolved segment by segment
// against the set, never on the disk. The disk would accept untracked, git-ignored and junction-reached files, and on
// Windows it ignores letter case. The boundary test walks the target's own segments before any lookup, so a `..`
// that climbs above the plugin root fails even when it comes back in through the plugin's folder name. The lookup
// walk then requires every segment before the last, and a trailing-slash target, to be a tracked directory, as a
// POSIX install would.
//
// packageLinkGate takes its source files from the same tracked set, so a tracked symlink is checked and an untracked
// or git-ignored file is not: exactly the files that ship. A tracked entry under plugins/ that is not a regular file
// is also a hit of its own (trackedNonFiles): the disk walk the other gates use skips symlinked files, and it reads a
// submodule's checked-out files, which do not ship.
import { execFileSync } from "node:child_process";
import path from "node:path";

import { findLinkTargets, findUnsupportedLinkForms, type LinkTarget } from "./pipe-table.ts";

export interface NonFileEntry {
  readonly mode: string;
  readonly path: string;
}

export interface PackageLinkGateResult {
  readonly hits: readonly string[];
  // The targets the core acted on, not anchors or scheme URLs, so a caller can fail a gate that resolved nothing.
  readonly resolved: number;
}

const dead = "dead (target is not in the package)";
const leavesPackage = "LEAVES PACKAGE";
const backslash = "uses backslash separators (no such path on a POSIX install)";
const notInAPlugin = "NOT IN A PLUGIN (a file directly under plugins/ ships in no package)";
const markdownRe = /\.(md|markdown)$/i;

// Repo-relative posix paths of the git-tracked files under plugins/. Reads the index, so a staged file counts.
// Throws when git fails; the caller fails closed.
export function trackedFiles(repoRoot: string): Set<string> {
  // -z keeps non-ASCII names unquoted.
  const listed = execFileSync("git", ["ls-files", "-z", "--", "plugins"], { cwd: repoRoot, encoding: "utf8" });

  return new Set(listed.split("\0").filter((entry) => entry !== ""));
}

// The entries in raw `git ls-files -s -z` output that are not regular files (any mode other than 100644 and 100755,
// such as a 120000 symlink or a 160000 gitlink), in listing order. Each record is `<mode> <object> <stage>TAB<path>`.
// Throws on a non-empty record of any other shape or with an empty path.
export function nonFileEntries(listing: string): NonFileEntry[] {
  return listing
    .split("\0")
    .filter((entry) => entry !== "")
    .flatMap((record) => {
      const tab = record.indexOf("\t");
      const mode = tab === -1 ? undefined : /^([0-7]{6}) [0-9a-f]+ [0-9]$/.exec(record.slice(0, tab))?.[1];
      const entryPath = record.slice(tab + 1);

      if (mode === undefined || entryPath === "") {
        throw new Error(`malformed git ls-files -s record: ${record}`);
      }

      return mode === "100644" || mode === "100755" ? [] : [{ mode, path: entryPath }];
    });
}

// The git-tracked entries under plugins/ that are not regular files. Reads the index, so a staged entry counts.
// Throws when git fails; the caller fails closed.
export function trackedNonFiles(repoRoot: string): NonFileEntry[] {
  const listed = execFileSync("git", ["ls-files", "-s", "-z", "--", "plugins"], { cwd: repoRoot, encoding: "utf8" });

  return nonFileEntries(listed);
}

// Problems with one link target from findLinkTargets, judged against the plugin package its source file (a
// repo-relative posix path) lives in. The target is walked segment by segment against the tracked set rather than
// normalised lexically. Empty when the link is fine.
export function packageLinkProblems(
  target: Pick<LinkTarget, "raw" | "kind">,
  sourceRel: string,
  tracked: ReadonlySet<string>,
): string[] {
  if (target.kind === "anchor" || target.kind === "scheme") {
    return [];
  }

  // A package copied to its own root cannot contain a rooted path.
  if (target.kind === "absolute") {
    return [leavesPackage];
  }

  const hash = target.raw.indexOf("#");
  const filePart = hash === -1 ? target.raw : target.raw.slice(0, hash);

  if (filePart === "") {
    return [];
  }

  // Backslashes count as separators here so that a `..\` escape is still caught as one.
  const sourceDir = path.posix.dirname(sourceRel);
  let depth = sourceDir.split("/").length - 2;
  const escapes = filePart
    .replaceAll("\\", "/")
    .split("/")
    .some((segment) => {
      if (segment === "..") {
        depth--;
      } else if (segment !== "" && segment !== ".") {
        depth++;
      }

      return depth < 0;
    });

  if (escapes) {
    return [leavesPackage];
  }

  if (filePart.includes("\\")) {
    return [backslash];
  }

  // A directory is tracked when it holds at least one tracked file.
  const isTrackedDir = (dir: string): boolean => [...tracked].some((file) => file.startsWith(`${dir}/`));
  const segments = filePart.split("/").filter((segment) => segment !== "");
  const resolved = sourceDir.split("/");

  const breaks = segments.some((segment, index) => {
    if (segment === ".") {
      return false;
    }

    if (segment === "..") {
      resolved.pop();

      return false;
    }

    resolved.push(segment);

    // POSIX resolves every segment before the last against a real directory, so a file or a missing directory there
    // breaks the path even when a later `..` would cancel it lexically.
    return index < segments.length - 1 && !isTrackedDir(resolved.join("/"));
  });

  if (breaks) {
    return [dead];
  }

  const resolvedPath = resolved.join("/");

  if (filePart.endsWith("/")) {
    return isTrackedDir(resolvedPath) ? [] : [dead];
  }

  return tracked.has(resolvedPath) || isTrackedDir(resolvedPath) ? [] : [dead];
}

// The error code of a failed call, or its message when it has no code.
export function errorReason(error: unknown): string {
  const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
  const message = error instanceof Error ? error.message : undefined;

  return String(code ?? message);
}

// The whole package-link gate over the tracked `.md` files: every dead or escaping link, every link form the
// extractor cannot read, and every unreadable file is a hit. readText reads one tracked file by its repo-relative
// path.
export function packageLinkGate(tracked: ReadonlySet<string>, readText: (rel: string) => string): PackageLinkGateResult {
  const hits: string[] = [];
  let resolved = 0;

  [...tracked]
    .filter((file) => markdownRe.test(file))
    .sort()
    .forEach((rel) => {
      // The package boundary is plugins/<plugin>/, so a file above it has no package to resolve against.
      if (rel.split("/").length < 3) {
        hits.push(`${rel}: ${notInAPlugin}`);

        return;
      }

      let text: string;

      try {
        text = readText(rel);
      } catch (error) {
        hits.push(`${rel}: UNREADABLE (${errorReason(error)})`);

        return;
      }

      findUnsupportedLinkForms(text).forEach(({ line, form }) => {
        hits.push(`${rel}:${String(line)} -> unsupported link form (${form}), not checked`);
      });
      findLinkTargets(text).forEach((target) => {
        if (target.kind !== "anchor" && target.kind !== "scheme") {
          resolved++;
        }

        packageLinkProblems(target, rel, tracked).forEach((problem) => {
          hits.push(`${rel}:${String(target.line)} -> ${target.raw} ${problem}`);
        });
      });
    });

  return { hits, resolved };
}
