// Four gates over the whole shipped tree, plugins/: no bare contested word, no ragged pipe table, every relative link
// resolves inside its plugin package, and no test-double taxonomy copy.
//
// Three of them read ONE disk walk of plugins/ that the entry makes. A walk failure is recorded as a HIT for every gate
// that reads the walk, never filtered away: an empty file list would hand each gate a pass that checked nothing. Each
// gate also carries its own seen-count leg, so a readable-but-empty tree cannot pass either. The disk walk is kept on
// purpose: an untracked file is scanned, which is stricter, and the no-copy gate must also catch an untracked copy. The
// link gate reads the git-tracked set instead, which is exactly what ships, and fails on any tracked symlink or
// gitlink, so the walk skipping symlinked files or reading a submodule's checkout cannot misreport what ships.
//
// A number that a later change will move is a defect in a comment, not documentation: write the invariant -- a zero, a
// direction, a reason -- or let a guard derive it.
import { type NonFileEntry, packageLinkGate } from "../lib/package-links.ts";
import { scanTables } from "../lib/pipe-table.ts";
import { type ReportLine, row } from "../lib/report.ts";

// One file of the walk.
export interface WalkedFile {
  // The path relative to the repository root, as printed.
  readonly shown: string;
  // The file name without its extension.
  readonly stem: string;
  // A `.md` file's text or the reason it could not be read; null for every other file.
  readonly content: { readonly text: string } | { readonly unreadable: string } | null;
}

export interface ShippedTreeContext {
  // "" when the walk succeeded, else the hit every walk gate reports.
  readonly walkError: string;
  readonly walked: readonly WalkedFile[];
  // The git-tracked files under plugins/, or the reason git failed (then the set is empty).
  readonly tracked: ReadonlySet<string>;
  readonly trackedError: string | null;
  // The tracked entries under plugins/ that are not regular files, or the reason git failed.
  readonly nonFiles: readonly NonFileEntry[];
  readonly nonFilesError: string | null;
  // Reads one tracked file by its repo-relative path; the package-link gate decides which files it reads.
  readonly readTracked: (rel: string) => string;
}

export const bareQualifierLabel = "[wev G17] no bare unqualified contested word in the shipped tree";
export const raggedTableLabel = "[lc9] no ragged pipe table";
export const linkResolvesLabel = "[lc9] every relative markdown link in the shipped tree resolves inside its plugin package";
export const taxonomyCopyLabel = "[lc9] no test-double taxonomy copy in the shipped tree";

const bareWordRe = /\b(?:stub|stubs|stubbed|stubbing)\b/gi;
const sideQualifiedRe = /(production|collaborator)-side\s+$/i;
const metaMentionRe = /\bthe word\s+[`'"]?$/i;
const taxonomyCopyStem = "test-double-taxonomy";

const nonFileReasons = new Map([
  ["120000", "TRACKED SYMLINK (mode 120000; the G17, N1 and N3 disk walk skips symlinked files, so none may ship)"],
  ["160000", "TRACKED GITLINK (mode 160000; a submodule ships as an empty folder while the disk walk reads its checkout)"],
]);

function walkHits(context: ShippedTreeContext): string[] {
  return context.walkError === "" ? [] : [context.walkError];
}

type MarkdownFile = { readonly shown: string; readonly text: string } | { readonly hit: string };

// The markdown files of the walk, each with its text or with the hit its unreadable file gives.
function markdownFiles(context: ShippedTreeContext): MarkdownFile[] {
  return context.walked.flatMap(({ shown, content }): MarkdownFile[] => {
    if (content === null) {
      return [];
    }

    return "text" in content ? [{ shown, text: content.text }] : [{ hit: `${shown}: UNREADABLE (${content.unreadable})` }];
  });
}

// Never use the contested word unqualified: say production-side or collaborator-side. Every .md under plugins/, with
// nothing excluded or hand-listed, so the scope cannot drift from the label when a shipped file is added. The allowlist
// is exactly two forms: an IMMEDIATELY PRECEDING canonical side qualifier, and the meta-mention that quotes the word as
// a word. The capitalised bare form is deliberately not allowlisted. Every hit is reported by file and line.
function bareQualifier(context: ShippedTreeContext): ReportLine {
  const hits = walkHits(context);
  const markdown = markdownFiles(context);

  // A readable-but-EMPTY tree has no bare word in it, so the scan's nonzero size is asserted every run.
  if (markdown.length === 0) {
    hits.push("NO FILE WAS SCANNED, so this gate checked nothing");
  }

  markdown.forEach((file) => {
    if ("hit" in file) {
      hits.push(file.hit);

      return;
    }

    // Each exec loop runs until exec returns null, which resets the shared regex's lastIndex to 0 for the next line.
    file.text.split(/\r?\n/).forEach((line, index) => {
      let match: RegExpExecArray | null;

      while ((match = bareWordRe.exec(line)) !== null) {
        const before = line.slice(0, match.index);

        if (sideQualifiedRe.test(before) || metaMentionRe.test(before)) {
          continue;
        }

        hits.push(`${file.shown}:${String(index + 1)} (${match[0]})`);
      }
    });
  });

  return row(hits.length === 0, bareQualifierLabel, hits.length === 0 ? "" : `${String(hits.length)} bare use(s): ${hits.join("; ")}`);
}

// Deleting a data cell TOGETHER WITH its pipe leaves a row that renders short and that parseRows silently SKIPS, so
// every row-scoped guard over that table stops seeing the row. scanTables cannot report an offender on empty text, so
// the gate also FAILS when it saw no table at all.
function raggedTables(context: ShippedTreeContext): ReportLine {
  const hits = walkHits(context);
  let tablesSeen = 0;

  markdownFiles(context).forEach((file) => {
    if ("hit" in file) {
      hits.push(file.hit);

      return;
    }

    const { tables, offenders } = scanTables(file.text);

    // Stryker disable next-line AssignmentOperator: table counts are never negative and the sum is only compared with 0, which subtracting them reaches exactly when adding them does
    tablesSeen += tables;
    offenders.forEach((offender) => hits.push(`${file.shown}: ${offender}`));
  });

  if (tablesSeen === 0) {
    hits.push("NO TABLE WAS SCANNED, so this gate checked nothing");
  }

  return row(hits.length === 0, raggedTableLabel, hits.length === 0 ? "" : `${String(hits.length)} problem(s): ${hits.join("; ")}`);
}

// A packaged plugin is the git-tracked files of plugins/<plugin>/ copied to their own root, so a relative link that
// leaves that root is broken in the package even when its target exists in the repo (Lars's ruling, 2026-11-07: links
// broken by packaging the plugin must be resolved). Anchors and scheme URLs are skipped by KIND, not by an allowlist;
// a link form the extractor cannot read is a hit. The tracked set fails CLOSED: a git error or an empty set is a hit.
// The gate also FAILS when it resolved no link, counting only the targets the core acts on, so a tree of only anchors
// and scheme URLs cannot pass. A plugin-wide shared reference is cited as inline code with a plugin-root variable
// path, never as a Markdown link, because as a link it would fail here, correctly.
function linksResolve(context: ShippedTreeContext): ReportLine {
  const hits: string[] = [];

  if (context.trackedError !== null) {
    hits.push(`git ls-files FAILED (${context.trackedError}), so no link target could be looked up`);
  }

  context.nonFiles.forEach(({ mode, path: rel }) => {
    hits.push(`${rel}: ${nonFileReasons.get(mode) ?? `TRACKED NON-FILE ENTRY (mode ${mode})`}`);
  });

  if (context.nonFilesError !== null) {
    hits.push(`git ls-files -s FAILED (${context.nonFilesError}), so a tracked symlink or gitlink could not be ruled out`);
  }

  if (context.tracked.size === 0) {
    hits.push("NO TRACKED FILE WAS FOUND under plugins/, so this gate checked nothing");
  }

  const { hits: packageLinkHits, resolved } = packageLinkGate(context.tracked, context.readTracked);

  hits.push(...packageLinkHits);

  if (resolved === 0) {
    hits.push("NO RELATIVE LINK WAS RESOLVED, so this gate checked nothing");
  }

  return row(hits.length === 0, linkResolvesLabel, hits.length === 0 ? "" : `${String(hits.length)} unresolved: ${hits.join("; ")}`);
}

// The test-double taxonomy is used by tddux-red only and must never ship again as per-skill copies. Matched on the
// file-name STEM over EVERY file of the walk, so a copy re-added as `.markdown`, `.txt` or anything else fails by name.
function noTaxonomyCopy(context: ShippedTreeContext): ReportLine {
  const hits = [...walkHits(context), ...context.walked.filter(({ stem }) => stem === taxonomyCopyStem).map(({ shown }) => shown)];

  return row(hits.length === 0, taxonomyCopyLabel, hits.length === 0 ? "" : `${String(hits.length)} copy/copies: ${hits.join("; ")}`);
}

export function shippedTree(context: ShippedTreeContext): ReportLine[] {
  return [bareQualifier(context), raggedTables(context), linksResolve(context), noTaxonomyCopy(context)];
}
