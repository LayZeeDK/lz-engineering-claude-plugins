// The plugin's red-green-refactor classifier surfaces, as data. Repository-only; nothing here ships with the plugin.

// The three shipped skill slugs. This order does not decide destination order: destinationsIn orders by the first
// affirmed occurrence in the branch text.
export const skillNames = ["tddux-red", "tddux-tpp", "tddux-refactor"] as const;

// router: decides which skill owns the request. mode-gate: decides doing versus explaining within one skill; it names
// no destination by design, and is listed so the single-axis rule still holds it to keying on the ask.
export type SurfaceKind = "router" | "mode-gate";

// lettered: numbered item 1 of a decision procedure, split into a./b./c. branches. sentences: prose, split on
// sentence boundaries.
export type ParseMode = "lettered" | "sentences";

// all: present in every placement variant. variant-a: the per-skill narrative sections, present in the tracked tree
// (which is variant A) and in variant B; variant C collapses them into one shared table.
export type VariantScope = "all" | "variant-a";

export interface RoutingSurface {
  readonly id: string;
  // Repository-relative, with forward slashes.
  readonly file: string;
  // The `## ` heading the surface is read from; a renamed heading makes the parse fail instead of reading nothing.
  readonly heading: string;
  readonly kind: SurfaceKind;
  // The skill whose file the surface lives in, or "plugin" for the plugin-wide reference.
  readonly owner: string;
  readonly parseMode: ParseMode;
  readonly variantScope: VariantScope;
}

export const routingSurfaces: readonly RoutingSurface[] = [
  {
    id: "refactor-step1",
    file: "plugins/tddux/skills/tddux-refactor/SKILL.md",
    heading: "Decision procedure",
    kind: "router",
    owner: "tddux-refactor",
    parseMode: "lettered",
    variantScope: "all",
  },
  {
    id: "refactor-modes",
    file: "plugins/tddux/skills/tddux-refactor/SKILL.md",
    heading: "Two modes",
    kind: "mode-gate",
    owner: "tddux-refactor",
    parseMode: "sentences",
    variantScope: "all",
  },
  {
    id: "refactor-narrative",
    file: "plugins/tddux/skills/tddux-refactor/SKILL.md",
    heading: "Refactoring vs the red step (tddux-red) and the green step (tddux-tpp)",
    kind: "router",
    owner: "tddux-refactor",
    parseMode: "sentences",
    variantScope: "variant-a",
  },
  {
    id: "red-step1",
    file: "plugins/tddux/skills/tddux-red/SKILL.md",
    heading: "Decision procedure",
    kind: "router",
    owner: "tddux-red",
    parseMode: "lettered",
    variantScope: "all",
  },
  {
    id: "red-modes",
    file: "plugins/tddux/skills/tddux-red/SKILL.md",
    heading: "Two modes",
    kind: "mode-gate",
    owner: "tddux-red",
    parseMode: "sentences",
    variantScope: "all",
  },
  {
    id: "red-narrative",
    file: "plugins/tddux/skills/tddux-red/SKILL.md",
    heading: "RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)",
    kind: "router",
    owner: "tddux-red",
    parseMode: "sentences",
    variantScope: "variant-a",
  },
  {
    id: "tpp-step1",
    file: "plugins/tddux/skills/tddux-tpp/SKILL.md",
    heading: "Decision procedure",
    kind: "router",
    owner: "tddux-tpp",
    parseMode: "lettered",
    variantScope: "all",
  },
  {
    id: "tpp-modes",
    file: "plugins/tddux/skills/tddux-tpp/SKILL.md",
    heading: "Two modes",
    kind: "mode-gate",
    owner: "tddux-tpp",
    parseMode: "sentences",
    variantScope: "all",
  },
  {
    id: "tpp-narrative",
    file: "plugins/tddux/skills/tddux-tpp/SKILL.md",
    heading: "The green step vs the red step (tddux-red) and the refactor step (tddux-refactor)",
    kind: "router",
    owner: "tddux-tpp",
    parseMode: "sentences",
    variantScope: "variant-a",
  },
  {
    id: "laws-classify",
    file: "plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md",
    heading: "The Three Laws spine and classify-first",
    kind: "router",
    owner: "tddux-red",
    parseMode: "sentences",
    variantScope: "all",
  },
  {
    id: "beck-seam",
    file: "plugins/tddux/references/red-green-refactor.md",
    heading: "The seam across the three steps",
    kind: "router",
    owner: "plugin",
    parseMode: "sentences",
    variantScope: "all",
  },
];
