// Where the refactor checkers read the catalog: which files are leaves, their headings and anchors, and the README
// rows that link them. Repository-only; nothing here ships with the plugin.
import fs from 'node:fs';
import path from 'node:path';

export interface Fence {
  // The info string, trimmed.
  readonly info: string;
  // The first word of the info string, lowercased; empty when there is no info string.
  readonly language: string;
  // Zero-based line numbers of the opening delimiter and of the closing one; a fence left open closes at the line
  // count.
  readonly open: number;
  readonly close: number;
  readonly body: readonly string[];
  readonly terminated: boolean;
}

// A fence delimiter, after CommonMark: up to three leading spaces (a tab makes indented code), then three or more
// backticks or tildes; a line holding a lone carriage return or a line separator is none.
const fenceRe = /^ {0,3}(`{3,}|~{3,})(?=.*$)/;

interface OpenFence {
  readonly run: string;
  readonly info: string;
  readonly open: number;
}

interface FenceScan {
  readonly closed: readonly Fence[];
  readonly open: OpenFence | null;
}

function fenceOf(lines: readonly string[], { info, open }: OpenFence, close: number): Fence {
  return {
    info,
    // A split with limit 1 always holds exactly the first word, which String gives back as it is.
    language: String(info.split(/\s/, 1)).toLowerCase(),
    open,
    close,
    body: lines.slice(open + 1, close),
    terminated: close < lines.length,
  };
}

// THE fence reader of the workspace: every fenced code block of a Markdown text, in order. A backtick opener whose
// info string holds a backtick is not a fence. A fence closes on a run of the opener's character at least as long as
// the opener's, with nothing but whitespace after it; a fence never closed runs to the end of the text.
export function fences(markdown: string): Fence[] {
  const lines = markdown.split(/\r?\n/);
  const scan = lines.reduce<FenceScan>(
    ({ closed, open }, line, index) => {
      const run = fenceRe.exec(line)?.[1];

      if (run === undefined) {
        return { closed, open };
      }

      const rest = line.slice(line.indexOf(run) + run.length);

      if (open === null) {
        return run.includes('`') && rest.includes('`') ? { closed, open } : { closed, open: { run, info: rest.trim(), open: index } };
      }

      // A run repeats one character, so it holds the opener's run exactly when it is of that character and as long.
      return run.includes(open.run) && rest.trim() === '' ? { closed: [...closed, fenceOf(lines, open, index)], open: null } : { closed, open };
    },
    { closed: [], open: null },
  );

  return scan.open === null ? [...scan.closed] : [...scan.closed, fenceOf(lines, scan.open, lines.length)];
}

// The level-1 ATX heading lines (`# Heading`) outside fenced code blocks, so a `#` comment in a bash or yaml fence is
// never read as a leaf's name. Every checker takes a leaf's single H1 from here.
export const collectH1Lines = (text: string): string[] => {
  const lines = text.split(/\r?\n/);
  const blocks = fences(text);
  // The stretches outside the fences: from the start or a fence's closer up to the next opener or the end. A closer
  // line is never a heading, so a stretch may start on it.
  const starts = [0, ...blocks.map(({ close }) => close)];
  const ends = [...blocks.map(({ open }) => open), lines.length];

  return starts.flatMap((start, index) => lines.slice(start, ends[index])).filter((line) => /^#\s+\S/.test(line));
};

// Single source of truth for GitHub-flavored heading -> anchor slugs across the checker
// battery. Rule: lowercase, drop the characters GitHub drops (anything outside word chars /
// whitespace / hyphen), then COLLAPSE each whitespace run to a single hyphen. Note this is not
// exact github-slugger parity on whitespace: github-slugger replaces each individual space with a
// hyphen (so a run of N spaces yields N hyphens), whereas `.replace(/\s+/g, "-")` here yields one
// hyphen per run. The two agree for headings with single-space separators (all our catalog
// headings). Shared by check-kerievsky (which BUILDS the required cross-link anchors)
// and check-crossrefs (which VALIDATES anchors against a file's headings) so the anchor a
// checker DEMANDS can never diverge from the anchor a checker VALIDATES -- or from the
// anchor github.com actually generates.
//
// NOTE: this is the ANCHOR rule, deliberately distinct from the FILENAME rule (slugFor:
// `replace(/[^a-z0-9]+/g, "-")`). The two agree for names that are alphanumeric + single
// spaces, and legitimately differ only on droppable punctuation -- e.g. the Kerievsky name
// "Replace One/Many Distinctions with Composite" is the file `replace-one-many-...` (slugFor
// collapses the "/" run to a hyphen) but the GitHub anchor `replace-onemany-...` (githubSlug
// drops the "/"). Filenames keep slugFor; anchors use githubSlug.
export function githubSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

// kebab-case file name slug of a canonical name, the cross-link target of its leaf.
export function slugFor(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function referencesDir(repoRoot: string): string {
  return path.join(repoRoot, 'plugins', 'tddux', 'skills', 'tddux-refactor', 'references');
}

// The catalog folders under referencesDir.
export const catalogFolders = {
  refactorings: 'refactorings-catalog',
  patternRefactorings: 'pattern-refactorings-catalog',
  patterns: 'patterns-catalog',
  extraPatterns: 'extra-patterns-catalog',
  functional: 'functional-catalog',
  smells: 'smells',
} as const;

export function isDir(p: string): boolean {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

// Every .md file under dir, subfolders included, in readdirSync order; none when dir is not a folder.
export function markdownFiles(dir: string): string[] {
  if (!isDir(dir)) {
    return [];
  }

  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return markdownFiles(full);
    }

    return entry.isFile() && entry.name.endsWith('.md') ? [full] : [];
  });
}

export interface LeafOptions {
  // Also skip each *-walkthrough.md companion of a pattern-refactorings leaf.
  readonly skipWalkthrough?: boolean;
}

// The leaf files of a catalog folder: its Markdown files except README.md. Checker output follows this order.
export function leafFiles(dir: string, { skipWalkthrough = false }: LeafOptions = {}): string[] {
  return markdownFiles(dir).filter((file) => {
    const name = path.basename(file).toLowerCase();

    return name !== 'readme.md' && !(skipWalkthrough && name.endsWith('-walkthrough.md'));
  });
}

export interface Leaf {
  // The single level-1 heading with a trailing `[tag]` stripped; null when the leaf has h1Count other than 1.
  readonly name: string | null;
  // Relative to the repository root.
  readonly file: string;
  readonly base: string;
  readonly text: string;
  readonly h1Count: number;
}

// Every leaf of a catalog folder. A leaf without exactly one level-1 heading gets a null name; the caller reports it.
export function readLeaves(dir: string, repoRoot: string, options: LeafOptions = {}): Leaf[] {
  return leafFiles(dir, options).map((file): Leaf => {
    const text = fs.readFileSync(file, 'utf8');
    const h1s = collectH1Lines(text);
    const h1 = h1s.length === 1 ? h1s[0] : undefined;
    const leaf = { file: path.relative(repoRoot, file), base: path.basename(file, '.md'), text, h1Count: h1s.length };

    if (h1 === undefined) {
      return { name: null, ...leaf };
    }

    return { name: h1.replace('#', '').replace(/\[[^\]]+\]\s*$/, '').trim(), ...leaf };
  });
}

// README link forms, the slug in group 1: `](slug.md)` only; also with a `#kebab-anchor`; also with a leading `./`
// and any anchor.
export const plainLink = /\]\(([a-z0-9][a-z0-9-]*)\.md\)/g;
export const anchoredLink = /\]\(([a-z0-9][a-z0-9-]*)\.md(?:#[a-z0-9-]+)?\)/g;
export const relativeOrAnchoredLink = /\]\((?:\.\/)?([a-z0-9][a-z0-9-]*)\.md(?:#[^)\s]+)?\)/g;

// slug -> the README lines that link to that slug's leaf; empty when the README is missing.
export function readmeRowsBySlug(readme: string, linkPattern: RegExp): Map<string, string[]> {
  const map = new Map<string, string[]>();

  if (!fs.existsSync(readme)) {
    return map;
  }

  fs.readFileSync(readme, 'utf8')
    .split(/\r?\n/)
    .forEach((line) => {
      [...line.matchAll(linkPattern)].forEach((match) => {
        const slug = String(match[1]);

        map.set(slug, [...(map.get(slug) ?? []), line]);
      });
    });

  return map;
}

// The GitHub anchor of every heading in text; a repeated slug gets -1, -2 ... as github-slugger does.
export function headingAnchors(text: string): ReadonlySet<string> {
  const seen = new Map<string, number>();

  return new Set(
    text.split(/\r?\n/).flatMap((line) => {
      const heading = /^#{1,6}\s+(.+?)\s*#*\s*$/.exec(line)?.[1];

      if (heading === undefined) {
        return [];
      }

      const base = githubSlug(heading);
      const count = seen.get(base);

      seen.set(base, count === undefined ? 0 : count + 1);

      return [count === undefined ? base : `${base}-${String(count + 1)}`];
    }),
  );
}

const anchorCache = new Map<string, ReadonlySet<string>>();

// headingAnchors of a file, read once per path for the life of the process.
export function anchorsOf(file: string): ReadonlySet<string> {
  const cached = anchorCache.get(file);

  if (cached !== undefined) {
    return cached;
  }

  const anchors = headingAnchors(fs.readFileSync(file, 'utf8'));

  anchorCache.set(file, anchors);

  return anchors;
}
