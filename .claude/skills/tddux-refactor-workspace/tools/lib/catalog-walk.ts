// Where the refactor checkers read the catalog: which files are leaves, their headings and anchors, and the README
// rows that link them. Repository-only; nothing here ships with the plugin.
import fs from 'node:fs';
import path from 'node:path';

interface Fence {
  readonly char: string;
  readonly len: number;
}

// Single source of truth for fence-aware level-1 heading detection across the checker battery.
// Returns the level-1 ATX heading lines (`# Heading`) that sit OUTSIDE fenced code blocks. Shared
// by check-catalog / check-gof / check-kerievsky / check-extra-patterns / check-functional /
// check-smells (each of which collects a leaf's single H1 to establish its identity) so the
// fence-tracking rule can never diverge across the checkers. Drop-in for the former fence-blind
// `lines.filter((l) => /^#\s+\S/.test(l))`.
//
// Fence tracking (CommonMark-ish): a fence opens on a line starting with >=3 backticks or >=3 tildes;
// it closes on a later line with the SAME fence char, a run at least the opening length, and an empty
// info string. Inside a fence, a column-0 `#` (a bash/yaml/toml comment) is NOT mistaken for a
// heading. Node builtins only; no deps.
export const collectH1Lines = (text: string): string[] => {
  const out: string[] = [];
  let fence: Fence | null = null;

  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^(`{3,}|~{3,})(.*)$/);
    const run = m?.[1];
    const info = m?.[2];

    if (run !== undefined && info !== undefined) {
      const char = run.charAt(0);
      const len = run.length;

      if (fence === null) {
        fence = { char, len };
      } else if (char === fence.char && len >= fence.len && info.trim() === "") {
        fence = null;
      }

      continue;
    }

    if (fence === null && /^#\s+\S/.test(line)) {
      out.push(line);
    }
  }

  return out;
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
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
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

    return { name: h1.replace(/^#\s+/, '').trim().replace(/\s*\[[^\]]+\]\s*$/, '').trim(), ...leaf };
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
        const slug = match[1] ?? '';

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
