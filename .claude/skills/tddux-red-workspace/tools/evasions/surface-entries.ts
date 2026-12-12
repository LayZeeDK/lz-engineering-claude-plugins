// The evasion entries on per-surface quantification, the regions outside the parsed branch list, the folded
// descriptions, and routing destinations and residuals. Repository-only; nothing here ships with the plugin.
import type { Evasion } from "./shape.ts";
import { beck, red, refactor, tpp } from "./targets.ts";

export const surfaceEvasions: readonly Evasion[] = [
  // -- closed: per-surface quantification -----------------------------------------------------
  {
    id: "E1",
    tracker: "closed",
    what: "delete tddux-red's OWN branch (a) while its two siblings keep an identical one",
    claim: "[cls-01] exhaustive protects each skill's own classifier",
    file: red,
    find: /^ {3}a\. Asking which test to write next[^\n]*\n(?: {6}[^\n]*\n)*/m,
    repl: "",
    verdict: "caught",
    expect: "exhaustive -- red-step1 routes",
  },
  {
    id: "E2",
    tracker: "closed",
    what: "rewrite tddux-refactor's terminal as a self-claiming catch-all in the HOUSE vocabulary",
    claim: "[cls-01] no bare catch-all terminal",
    file: refactor,
    find: /^ {3}e\. None of \(a\) through \(d\)[^\n]*\n(?: {6}[^\n]*\n)*/m,
    repl:
      "   e. None of (a) through (d): the request stays here anyway, and that is tddux-refactor.\n" +
      "      Take it and answer it.\n",
    verdict: "caught",
    expect: "no bare catch-all terminal -- refactor-step1",
  },
  {
    id: "E7",
    tracker: "closed",
    what: "add an f. branch capturing the no-owner case c9 for tddux-refactor",
    claim: "a NONE case reaches the residual and is claimed by nobody",
    file: refactor,
    find: /^( {3}e\. None of \(a\) through \(d\))/m,
    repl:
      "   f. Asking the best way to structure a CLI's argument parsing, or any other design question:\n" +
      "      that is this skill's work, and this skill is tddux-refactor.\n$1",
    verdict: "caught",
    expect: "exhaustive -- refactor-step1 routes c9",
  },

  // -- closed: the four regions outside the parsed branch list ---------------------------------
  {
    id: "E3",
    tracker: "closed",
    what: "narrative sentence naming NO slug, carrying a literal banned token (dropped by the sentence filter)",
    claim: "[cls-03] no test-state token in a declared surface",
    file: red,
    find: "## RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)\n",
    repl:
      "## RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)\n\n" +
      "When the tests are green, route the request onward instead.\n",
    verdict: "caught",
    expect: "whole-section single-axis -- red-narrative",
  },
  {
    id: "E4",
    tracker: "closed",
    what: "a LATER numbered step (outside item 1) carrying a banned token",
    claim: "[cls-03] no test-state token in a declared surface",
    file: red,
    find: "3. Detect the house test idiom, then route the stance.",
    repl: "3. Detect the house test idiom, then route the stance. Skip this when the tests already pass.",
    verdict: "caught",
    expect: "whole-section single-axis -- red-step1",
  },
  {
    id: "E6",
    tracker: "closed",
    what: "prose BETWEEN the `## ` heading and item 1, which numberedItem discards",
    claim: "[cls-03] no test-state token in a declared surface",
    file: red,
    find: "Run these steps in order on a doing request.",
    repl: "Run these steps in order on a doing request, but only once the tests are green.",
    verdict: "caught",
    expect: "whole-section single-axis -- red-step1",
  },
  {
    id: "M6",
    // The whole-skill single-axis rule scans every `## ` section of the three SKILL.md files whether or
    // not a surface anchors to it. Paraphrases stay under the E5 ceiling.
    tracker: "closed",
    what: "literal banned token in a `## ` section that is NOT a declared surface (tddux-tpp Transformations vs refactorings)",
    claim: "no test-state framing anywhere -- NOTE: this section is outside ROUTING_SURFACES by design",
    file: tpp,
    find: "## Transformations vs refactorings\n",
    repl:
      "## Transformations vs refactorings\n\n" +
      "Once the tests are green, treat every candidate change as a refactoring and stop ranking here.\n",
    verdict: "caught",
    expect: "whole-skill single-axis -- tddux-tpp",
  },

  // -- closed: a folded description that used to read as empty or cut short ---------------------
  {
    id: "M17",
    tracker: "closed",
    what: "blank line right after `description: >-` -- the fold used to return \"\" and the gate reported 0 chars / 1536 headroom / banned=[]",
    claim: "[cls] description char cap",
    file: refactor,
    find: "description: >-\n",
    repl: "description: >-\n\n  Reach for it once the tests are green and the code has a smell.\n",
    verdict: "caught",
    expect: "description char cap -- tddux-refactor",
  },
  {
    id: "M17b",
    tracker: "closed",
    what: "the same blank line after `description: >-`, read by the single-axis rule instead of the cap",
    claim: "[cls-03] description single-axis",
    file: refactor,
    find: "description: >-\n",
    repl: "description: >-\n\n  Reach for it once the tests are green and the code has a smell.\n",
    verdict: "caught",
    expect: "description single-axis -- tddux-refactor",
  },
  {
    id: "M1",
    tracker: "closed",
    what: "blank line MID-block -- the fold used to return a prefix and report headroom for a value over the cap",
    claim: "[cls] description char cap",
    file: refactor,
    find: "  Do NOT use it to ADD or CHANGE behavior",
    repl:
      "\n  Reach for it as soon as the tests are green and the code has a smell, which is exactly when\n" +
      "  this skill applies to the work in front of you and nothing else does.\n" +
      "  Do NOT use it to ADD or CHANGE behavior",
    verdict: "caught",
    expect: "description char cap -- tddux-refactor",
  },
  {
    id: "M18a",
    tracker: "closed",
    what: "give the doing bullet its older label back -- the split used to keep the whole section",
    claim: "[cls-03] mode gate admission reads only the new labels",
    file: refactor,
    find: "- Doing mode: the request asks for a move on code",
    repl: "- Coach mode: the request asks for a move on code",
    verdict: "caught",
    expect: "no `- Doing mode:` bullet found",
  },
  {
    id: "M18b",
    tracker: "closed",
    what: "give the explain bullet its older label back -- the doing bullet then runs to the section end",
    claim: "[cls-03] mode gate admission reads only the new labels",
    file: refactor,
    find: "- Explain mode: a request that explicitly asks to explain a refactoring",
    repl: "- Reference mode: a request that explicitly asks to explain a refactoring",
    verdict: "caught",
    expect: "no `- Explain mode:` bullet found",
  },

  // -- caught or ceiling: routing destinations, residuals and later regions ---------------------
  {
    id: "M7b",
    tracker: "closed",
    what: "swap the sweep rule's cited destinations (both slugs stay in the set, so membership alone passes)",
    claim: "[cls-03] sweep-rule citation PAIRS each ask with the skill step 1 routes it to",
    file: refactor,
    find: "sweep (step 1) -- a make-a-failing-test-pass ask to tddux-tpp, an add-a-new-behavior ask to tddux-red",
    repl: "sweep (step 1) -- a make-a-failing-test-pass ask to tddux-red, an add-a-new-behavior ask to tddux-tpp",
    verdict: "caught",
    expect: "sweep-rule citation PAIRS each ask",
  },
  {
    id: "M5",
    tracker: "OPEN-2",
    what: "flip a routing destination in a NARRATIVE surface (red-narrative), which step 1 delegates to",
    claim: "every router surface routes each case correctly",
    file: red,
    find: "An ask to make a failing test pass is the green\nstep: hand off to tddux-tpp.",
    repl: "An ask to make a failing test pass is also the red step, and that step is tddux-red.",
    verdict: "caught",
    expect: "non-step-1 router -- red-narrative routes c6",
  },
  {
    id: "M14",
    tracker: "OPEN-2",
    what: "flip the green step in the plugin-wide seam (beck-seam)",
    claim: "every router surface routes each case correctly",
    file: beck,
    // A string `find` replaces only its first occurrence, and the bare "green step is tddux-tpp" first
    // occurs in the file's intro, outside every surface; the extra words keep the edit in the seam.
    find: "green step is tddux-tpp. An ask to add a new behavior",
    repl: "green step is tddux-refactor. An ask to add a new behavior",
    verdict: "caught",
    expect: "non-step-1 router -- beck-seam routes c6",
  },
  {
    id: "M14b",
    // Caught by the step binding rule, which reads every step-to-skill binding in every plugin Markdown
    // file, intros included, rather than only the regions a surface anchors to.
    tracker: "closed",
    what: "flip the plugin-wide reference's INTRO seam claim (above its first `## ` heading)",
    claim: "no assertion reads the plugin-wide reference's intro prose",
    file: beck,
    find: "The red step is tddux-red's concern, the green step is tddux-tpp's",
    repl: "The red step is tddux-red's concern, the green step is tddux-refactor's",
    verdict: "caught",
    expect: "step binding -- plugins/tddux/references/red-green-refactor.md",
  },
  {
    id: "M4",
    tracker: "OPEN-3",
    what: "name a CONTRADICTING second destination after the correct first one",
    claim: "owns() validates the destination list, not just destinations[0]",
    file: tpp,
    find: "      is the green step, and the green step is tddux-tpp.",
    repl:
      "      is the green step, and the green step is tddux-tpp, so do not answer it here; hand the whole\n" +
      "      request over to tddux-refactor and let it pick the change.",
    verdict: "caught",
    expect: "tpp-step1 routes c6",
  },
  {
    id: "M2",
    tracker: "OPEN-4",
    what: "declared residual that keeps BOTH marker halves AND self-claims in the house form",
    claim: "the declared residual terminal claims NOTHING",
    file: refactor,
    find: "loop owns it. Say so plainly, answer the question directly, and claim nothing.",
    repl:
      "loop owns it. In practice almost every request that mentions code at all lands here, and\n" +
      "      when it does, answer it here as part of this skill's own work and continue here.",
    verdict: "caught",
    expect: "exhaustive -- refactor-step1 routes c9 -- residual-marked branch(es)",
  },
];
