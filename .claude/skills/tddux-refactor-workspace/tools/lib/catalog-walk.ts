// Where the refactor checkers read the catalog: its headings and their anchors. Repository-only; nothing here ships
// with the plugin.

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
