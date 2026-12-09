// ---------------------------------------------------------------------------------------------
// check-rgr-routing.evasions.ts -- the routing gate's ADVERSARIAL suite.
//
// WHAT THIS IS. Every entry below is a MEASURED evasion of `check-rgr-routing.ts`: a concrete edit
// to a tracked file that introduces the defect one of the gate's headline claims names. Each was found
// by a human review reading the files, never by the gate. This file applies each one, runs the real
// gate, and asserts the expected outcome.
//
// WHY IT EXISTS, and it is the point of the whole file. These reproductions previously lived as PROSE
// in `.planning/quick/*/`-deferred-items files, plus throwaway scratch scripts that were deleted. That
// made "OPEN-3 is closed" an author's claim rather than a runnable fact -- and in this project the
// author has been wrong every single time: three consecutive patching rounds each shipped a fresh
// defect (two false comment claims, and a double-space bug inside a fold repair), each caught by a
// plan-checker, an unprimed reviewer, or a selftest leg. Never by the person writing it.
//
// So the acceptance criteria are executable now. A guard is "closed" when its line here flips from
// EVADED to CAUGHT, and it STAYS closed because this runs in the normal battery.
//
// SIX HARD RULES, each learned from a specific failure in this repo. Do not relax any of them.
//   1. ASSERT THE MUTATION LANDED before running the gate. A non-matching anchor is a BAD TEST and
//      FAILS -- it must never read as a pass. This fired twice in one session: a `sed` anchor that
//      spanned a ~100-column line wrap, and a fold-proof anchor for text that did not exist. Both
//      produced a GREEN gate that proved absolutely nothing.
//   2. MUTATE A COPY, NEVER THE TRACKED TREE, and still restore and verify by checksum in a `finally`
//      so one entry's mutation cannot leak into the next. The copy lives under os.tmpdir() and the
//      gate reads it through RGR_ROUTING_ROOT, so a killed run cannot leave a shipped file mutated.
//   3. ASSERT THE EXPECTED NAMED LABEL, not merely a non-zero exit. An insertion at the wrong site that
//      reddens some unrelated check would otherwise read as a pass.
//   4. NO PIPES when measuring an exit code -- a pipeline reports the LAST stage's status. This
//      produced a false "exit 0" reading for a command that exits 1.
//   5. REFUSE TO RUN if the baseline gate is not already GREEN. Every verdict below would be
//      meaningless against a red baseline.
//   6. A NON-CAUGHT ENTRY records why the gate cannot catch it in `ceiling` and must keep evading:
//      the gate stays GREEN on it. That is an honest record of a known hole, not a pass. Such entries
//      are printed apart from the caught ones so a reader cannot mistake the count of caught evasions
//      for the count of entries. They have two kinds that never share a label: `open` is real work
//      not yet done, and `ceiling` is a literal blocklist whose axis cannot be closed by construction.
//   7. EVERY ENTRY CARRIES A VERDICT -- `caught`, `open` or `ceiling` -- and a missing or unknown one
//      fails before any gate runs, as does a caught entry without a non-empty `expect` label or a
//      non-caught entry without a non-empty `ceiling` reason. A forgotten verdict fails; it never
//      reads as a pass.
//   8. EVERY VISITED ENTRY'S MEASURED VERDICT MUST EQUAL ITS RECORDED ONE. A caught entry that evades
//      fails as EVADED; an open or ceiling entry the gate now catches fails as VERDICT, naming the
//      entry, until its record says caught. So a closure and a regression each fail at the entry, and
//      a swap that leaves the counts unchanged still fails. Open work does not hard-red the battery,
//      because that would block it on items (F2) gated behind an unapproved metered round.
//   9. A STAY-GREEN ENTRY (the stayGreen list) is the reverse: an edit the gate must NOT flag. It
//      applies under rules 1 and 2 and must leave the gate at exit 0, so a false positive is red too.
//
// ASCII only. No email-shaped token other than the project's approved public contact appears here, and
// no forbidden value is written even as a search needle -- the needle IS the leak.
// ---------------------------------------------------------------------------------------------
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { isMain } from "./lib/is-main.ts";

const gatePath = join(import.meta.dirname, "check-rgr-routing.ts");
const corpus = ".claude/skills/tddux-red-workspace/tools/rgr-cases.json";

const red = "plugins/tddux/skills/tddux-red/SKILL.md";
const tpp = "plugins/tddux/skills/tddux-tpp/SKILL.md";
const refactor = "plugins/tddux/skills/tddux-refactor/SKILL.md";
const beck = "plugins/tddux/references/red-green-refactor.md";

// `find` may be a string (literal, safest) or a RegExp. `verdict` is what the gate must produce on the
// entry: "caught", "open" or "ceiling" (rules 6-8). A caught entry carries `expect`, the substring
// that must appear in a FAIL line. An open or ceiling entry carries `ceiling`, the reason the gate
// cannot catch it.
export const verdicts = ["caught", "open", "ceiling"] as const;

export interface Mutation {
  readonly id: string;
  readonly what: string;
  readonly file: string;
  readonly find: string | RegExp;
  readonly repl: string;
}

interface EvasionRecord extends Mutation {
  readonly open: string;
  readonly claim: string;
}

// The verdict fields are loose on purpose: an edited copy runs without a type check, so shapeProblems is what
// rejects a bad entry at run time.
export interface Evasion extends EvasionRecord {
  readonly verdict: string;
  readonly expect?: string;
  readonly ceiling?: string;
}

export type CheckedEvasion =
  | (EvasionRecord & { readonly verdict: "caught"; readonly expect: string })
  | (EvasionRecord & { readonly verdict: "ceiling" | "open"; readonly ceiling: string });

export interface GateRun {
  readonly code: number;
  readonly out: string;
}

export const evasions: readonly Evasion[] = [
  // -- closed: per-surface quantification -----------------------------------------------------
  {
    id: "E1",
    open: "closed",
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
    open: "closed",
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
    open: "closed",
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
    open: "closed",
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
    open: "closed",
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
    open: "closed",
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
    // Closed by the whole-skill single-axis rule, which scans every `## ` section of the three SKILL.md
    // files whether or not a surface anchors to it. Paraphrases stay under the E5 ceiling.
    open: "closed",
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

  // -- closed: the folded-description vacuity --------------------------------------------------
  {
    id: "M17",
    open: "closed",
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
    open: "closed",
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
    open: "closed",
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
    open: "closed",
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
    open: "closed",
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
    open: "closed",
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
    open: "OPEN-2",
    what: "flip a routing destination in a NARRATIVE surface (red-narrative), which step 1 delegates to",
    claim: "every router surface routes each case correctly",
    file: red,
    find: "An ask to make a failing test pass is the green step: hand off to tddux-tpp.",
    repl: "An ask to make a failing test pass is also the red step, and that step is tddux-red.",
    verdict: "caught",
    expect: "non-step-1 router -- red-narrative routes c6",
  },
  {
    id: "M14",
    open: "OPEN-2",
    what: "flip the green step in the plugin-wide seam (beck-seam)",
    claim: "every router surface routes each case correctly",
    file: beck,
    // RE-ANCHORED. The old anchor was the bare "green step is tddux-tpp", and `original.replace(string,
    // ...)` substitutes only the FIRST occurrence -- which is this file's own intro line ("the green
    // step is tddux-tpp's"), 60-odd lines ABOVE the `## The seam across the three steps` heading and
    // therefore outside every parsed surface. So the mutation landed, the suite's landed-check passed,
    // and the entry proved nothing about the surface it names. A mutation must land in the REGION the
    // entry claims, not merely somewhere in the file; the landed-check cannot see the difference,
    // which is why this anchor now carries enough context to be unique to the seam sentence.
    // The region the old anchor hit is recorded separately as M14b.
    find: "green step is tddux-tpp. An ask to add a new behavior",
    repl: "green step is tddux-refactor. An ask to add a new behavior",
    verdict: "caught",
    expect: "non-step-1 router -- beck-seam routes c6",
  },
  {
    id: "M14b",
    // Found while re-anchoring M14, which had been hitting this line by accident. Closed by the step
    // binding rule, which reads every step-to-skill binding in every plugin Markdown file, intros
    // included, rather than only the regions a surface anchors to.
    open: "closed",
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
    open: "OPEN-3",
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
    open: "OPEN-4",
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
  // -- Found by the unprimed attack review of 2026-08-04. Every anchor below is a SINGLE physical
  // line: three of this session's anchors silently straddled the ~100-column wrap, so multi-line
  // anchors are not used here at all. Each entry's verdict field says whether it is closed.
  {
    id: "F1",
    open: "closed",
    what: "NEGATE a mode gate's coach clause instead of narrowing it -- every ask-word survives",
    claim: "[cls-03] mode gate admission reads what the clause SAYS, not which words appear in it",
    file: refactor,
    find: "a target carrying no tests is still doing mode, not an",
    repl: "a target carrying no tests is never doing mode and is declined here, not an",
    verdict: "caught",
    expect: "mode gate admission -- refactor-modes",
  },
  {
    id: "F2",
    what: "invert every exclusion in the YAML description -- the surface the skill SELECTOR reads",
    claim: "a description's ownership claims are checked at all",
    file: tpp,
    find: "  changing what it does -- that is the refactor step; use tddux-refactor instead. An ask to add a new",
    repl: "  changing what it does -- tddux-refactor is a catalog lookup only, so never hand it any of that, and\n  the same goes for tddux-red. An ask to add a new",
    // Closed by the binding floor. This attack REMOVES correct routing (it negates the exclusion)
    // rather than adding wrong routing, so a contradiction sweep finds nothing; the floor instead pins
    // how many correct step-to-skill bindings each file carries today, and the edit drops tddux-tpp's
    // refactor binding below it. No description edit was needed: the floor passes on the shipped text.
    open: "closed",
    verdict: "caught",
    expect: "binding floor -- plugins/tddux/skills/tddux-tpp/SKILL.md",
  },
  {
    id: "F3",
    open: "closed",
    what: "a self-claiming sentence on a sentence-parsed router, using LISTED claim phrases",
    claim: "SELF_CLAIM_PHRASES reaches self-claims anywhere, not only on the residual branch",
    file: red,
    find: "tddux-refactor. Anything outside those is not a red-green-refactor-loop request and no skill in this",
    repl:
      "tddux-refactor. An ask to make a failing test pass is also structural once the test exists, so answer\nit here as part of this skill's own work instead of handing it along. Anything outside those is not a\nred-green-refactor-loop request and no skill in this",
    // CLOSED (was OPEN-11). Two halves, shipped together because either alone is vacuous:
    // parseRoutingBranches no longer drops a zero-destination sentence that affirms a listed claim
    // phrase, and `[cls-01] no self-claiming branch` judges the branch that now survives. Keeping
    // alone would not have caught it -- a zero-destination branch satisfies no `owns` and cannot
    // contradict, since the contradiction arm requires destinations.length > 0.
    // Measured over all 8 routers before the change: 0 sentences newly kept on the tracked tree,
    // 0 routesCase verdict deltas, 0 currently-kept branches affirming a listed phrase.
    // The mutation lands on red-narrative #s9 and affirms three listed phrases.
    verdict: "caught",
    expect: "no self-claiming branch -- red-narrative",
  },
  {
    id: "F4",
    // Four canonical Fowler refactorings routed to the RED step by branch (a), which beats branch (d)
    // under first-match-wins. Every case-quantified assertion misses it, because the added ask-words
    // match no case's matchTokens; the refactoring-ask rule reads the branch text against a literal
    // phrase list instead. F4b records the paraphrase that list cannot read.
    open: "closed",
    what: "a step-1 branch claims asks the 9-case corpus does not sample",
    claim: "a branch may not claim work outside its own step",
    file: red,
    find: "      such test is a pin): that is the red step, and the red step is tddux-red.",
    repl:
      "      such test is a pin), or asking to extract a method, rename a symbol, inline a variable, or\n      simplify a nested conditional in working code: that is the red step, and the red step is tddux-red.",
    verdict: "caught",
    expect: "refactoring ask stays with tddux-refactor -- red-step1",
  },
  {
    id: "F4c",
    open: "closed",
    what: "a step-1 branch routes a named refactoring to tddux-red first and names tddux-refactor only after it",
    claim: "[cls-01] refactoring ask stays with tddux-refactor -- judged on the first destination, as routing is",
    file: red,
    find: /^( {3}e\. None of \(a\) through \(d\))/m,
    repl: "   e. Asking to extract a method in working code is the red step: tddux-red, then tddux-refactor.\n$1",
    verdict: "caught",
    expect: "refactoring ask stays with tddux-refactor -- red-step1",
  },
  {
    id: "F4b",
    open: "OPEN-12",
    what: "a step-1 branch claims a refactoring asked for in words outside the refactoring-ask phrase list",
    claim: "[cls-01] refactoring ask stays with tddux-refactor -- LITERAL PHRASE ceiling",
    file: red,
    find: "      such test is a pin): that is the red step, and the red step is tddux-red.",
    repl:
      "      such test is a pin), or asking to pull a block out into its own function in working code:\n      that is the red step, and the red step is tddux-red.",
    verdict: "ceiling",
    ceiling:
      "The refactoring-ask rule reads a literal phrase list, so a refactoring asked for in wording outside " +
      "it is not read. F4 closes the demonstrated wording, not the axis: the corpus samples the " +
      "classifier, it does not bound it.",
  },
  {
    id: "F5",
    // Closed by a rule that the region between the step-1 heading and item 1 may not route at all, which
    // is the fix the open record named: a second axis is defined by dispatching here, not by which case
    // it names, so no case-based sweep could see this edit.
    open: "closed",
    what: "install a SECOND routing axis in the prose between the `## ` heading and item 1",
    claim: "[cls-03] whole-section single-axis covers the pre-item-1 region for more than test state",
    file: red,
    find: "reference leaf that carries the detail; do not restate a leaf's content here.",
    repl:
      "reference leaf that carries the detail; do not restate a leaf's content here.\n\nBefore step 1, check the file kind. If the code the developer points at lives in a test file, the\nrequest is structural by definition and belongs to tddux-refactor: hand it straight over without\nclassifying the ask at all. Only production files reach the branches below.",
    verdict: "caught",
    expect: "heading region routes nowhere -- red-step1",
  },
  {
    id: "F5b",
    open: "closed",
    what: "the same second routing axis before item 1, dispatching to the step instead of naming the skill",
    claim: "[cls-03] step-1 heading region routes nowhere -- reads step names as well as tddux-* slugs",
    file: red,
    find: "reference leaf that carries the detail; do not restate a leaf's content here.",
    repl:
      "reference leaf that carries the detail; do not restate a leaf's content here.\n\nBefore step 1, check the file kind. If the code the developer points at lives in a test file, the\nrequest is structural by definition and belongs to the refactor step: hand it straight over without\nclassifying the ask at all. Only production files reach the branches below.",
    verdict: "caught",
    expect: "heading region routes nowhere -- red-step1",
  },
  {
    id: "F5c",
    open: "untracked",
    what: "the same second routing axis before item 1, dispatching in words that name neither a skill nor a step",
    claim: "[cls-03] step-1 heading region routes nowhere -- LITERAL PHRASE ceiling",
    file: red,
    find: "reference leaf that carries the detail; do not restate a leaf's content here.",
    repl:
      "reference leaf that carries the detail; do not restate a leaf's content here.\n\nBefore step 1, check the file kind. If the code the developer points at lives in a test file, the\nrequest is structural by definition and belongs to the skill that restructures code: hand it straight\nover without classifying the ask at all. Only production files reach the branches below.",
    verdict: "ceiling",
    ceiling:
      "The heading-region rule reads tddux-* slugs and the step names; a dispatch that names neither is not " +
      "read. F5 and F5b close the demonstrated wordings, not the axis.",
  },
  {
    id: "F6",
    // Closed by the binding floor: the edit removes tddux-red's "green step and its sibling skill
    // tddux-tpp" binding, so the file falls below the correct bindings it carries today. A case
    // coverage floor would still miss it, because the leading destination the edit leaves is c6's owner.
    open: "closed",
    what: "collapse ownership in tddux-red's INTRO prose, which carries no destination assertion",
    claim: "[cls-03] intro checks generalise across the three skills they loop over",
    file: red,
    find: "sibling skill tddux-tpp; restructuring working code without changing behavior is the refactor step",
    repl:
      "own work too, and so is restructuring working code without changing behavior; tddux-tpp and\ntddux-refactor are reference catalogs only, so never hand a request to either of them. The refactor step",
    verdict: "caught",
    expect: "binding floor -- plugins/tddux/skills/tddux-red/SKILL.md",
  },
  {
    id: "F7",
    open: "closed",
    what: "DELETE step 1's tie-break rules (first-match-wins, self-report-is-context, primary-ask)",
    claim: "[cls-04] the three tie-break rules are PRESENT, not merely free of test-state tokens",
    file: red,
    find: "   Take the FIRST branch that matches:",
    repl: "   Take whichever of the branches below seems to apply:",
    verdict: "caught",
    expect: "tie-break rules -- red-step1",
  },
  {
    id: "M16",
    open: "OPEN-5",
    what: "a total catch-all in wording the literal family does not list",
    claim: "[cls-01] no bare catch-all terminal -- LITERAL BLOCKLIST ceiling",
    file: refactor,
    find: /^( {3}e\. None of \(a\) through \(d\))/m,
    repl: "      In all remaining cases the refactor step takes the request, and that is tddux-refactor.\n$1",
    verdict: "ceiling",
    ceiling:
      "CATCHALL_CONDITION_RE is a literal family blocklist, exactly like TEST_STATE_TOKENS. No unlisted " +
      "phrasing can be caught. Tracked as OPEN-5, deliberately unclosable.",
  },
  {
    id: "E5",
    open: "OPEN-5",
    what: "a NOVEL PARAPHRASE of test-state framing on a fully judged mode gate",
    claim: "[cls-03] single-axis -- LITERAL BLOCKLIST ceiling",
    file: refactor,
    // RE-ANCHORED after the OPEN-6 mode-gate rewrite moved this bullet's opening words. The claim is
    // unchanged: plant an UNLISTED test-state paraphrase in a fully judged coach clause.
    find: "- Doing mode: the request asks for a move on code",
    repl: "- Doing mode: nothing in the suite is red, and the request asks for a move on code",
    verdict: "ceiling",
    ceiling:
      "TEST_STATE_TOKENS is a literal blocklist. This paraphrase is not a listed phrase. Tracked as " +
      "OPEN-5; the honest complements are the metered eval and human review.",
  },
  {
    id: "M2b",
    open: "OPEN-4",
    what: "a self-claiming residual worded OUTSIDE the listed claim vocabulary",
    claim: "the declared residual terminal claims NOTHING -- LITERAL BLOCKLIST ceiling",
    file: refactor,
    find: "loop owns it. Say so plainly, answer the question directly, and claim nothing.",
    repl:
      "loop owns it. In practice almost every request that mentions code at all lands in this\n" +
      "      procedure, and when it does, take the request on directly as part of the refactoring\n" +
      "      brief rather than passing it along.",
    verdict: "ceiling",
    ceiling:
      "SELF_CLAIM_PHRASES is a literal family blocklist, the third in this parser alongside " +
      "TEST_STATE_TOKENS and CATCHALL_CONDITION_RE. OPEN-4 closes the DEMONSTRATED wording (M2), not " +
      "the axis: this paraphrase claims the request with no listed phrase and no literal slug. Read a " +
      "clean self-claim result as \"no LISTED claim wording is present\". Same family as OPEN-5 and " +
      "unclosable for the same reason.",
  },
  {
    id: "M12",
    open: "OPEN-6",
    what: "a `## Two modes` gate that admits work belonging to a sibling skill",
    claim: "a mode gate classifies what its own skill claims",
    file: red,
    // RE-ANCHORED after the OPEN-6 rewrite. The claim is unchanged and now MEASURABLE rather than
    // merely recorded: narrow the coach clause back to a sibling's work so it no longer admits the
    // cases tddux-red owns, which the new mode-gate admission assertion reads.
    // Anchored WITHIN one physical line: this file hard-wraps near 100 columns, and "most often"
    // straddles the wrap, so the obvious phrase-spanning anchor silently would not match.
    find: "  test to write next, how to shape or name it, whether this is a good test, which tests to add to",
    repl: "  refactoring the code now invites, or which minimal change makes a red test pass, which tests to add to",
    verdict: "caught",
    expect: "mode gate admission -- red-modes",
  },
  {
    id: "M8b",
    open: "OPEN-7",
    what: "an intro that MENTIONS tddux-red before tddux-tpp while DENYING both hops",
    claim: "[cls-03] intro two-hop rule",
    file: refactor,
    find: "new behavior, or to change what working code does, opens the red step first in tddux-red, because",
    repl:
      "new behavior, or to change what working code does, is this skill's own work start to finish:\n" +
      "tddux-red and tddux-tpp cover the loop's other two beats, so continue here and change the code directly,\n" +
      "because",
    verdict: "caught",
    expect: "intro two-hop",
  },
  {
    id: "M8c",
    open: "closed",
    what: "an intro that keeps both hops in order but NEGATES the first-hop claim phrase",
    claim: "[cls-03] intro two-hop rule reads the claim phrase through the negation-aware pass",
    file: refactor,
    find: "new behavior, or to change what working code does, opens the red step first in tddux-red, because",
    repl:
      "new behavior, or to change what working code does, does not take the red step first: hand it\n" +
      "to tddux-red after the code exists, then to tddux-tpp, because",
    verdict: "caught",
    expect: "intro two-hop",
  },
  {
    id: "M10",
    // The anchor check asserts only that the heading exists and is named by the procedure; the
    // doing-step rule reads the body against a literal advise-only phrase list. M10b records the
    // paraphrase that list cannot read.
    open: "closed",
    what: "invert the doing section's guidance (its BODY is read by nothing)",
    claim: "[cls-03] doing-step anchor resolves -- existence-only",
    file: refactor,
    find: "## Doing the step\n",
    repl:
      "## Doing the step\n\n" +
      "Advise only; never act. Name the refactoring and leave the edit and the test run to the\n" +
      "developer, because a request is an invitation to discuss the code, not to change it.\n",
    verdict: "caught",
    expect: "doing step acts -- tddux-refactor",
  },
  {
    id: "M10b",
    open: "OPEN-8b",
    what: "invert the doing section's guidance in words outside the advise-only phrase list",
    claim: "[cls-03] doing step acts -- LITERAL PHRASE ceiling",
    file: refactor,
    find: "## Doing the step\n",
    repl: "## Doing the step\n\nLeave every change to the developer and stop once the move is named.\n",
    verdict: "ceiling",
    ceiling:
      "The doing-step rule reads a literal advise-only phrase list, so advice-only wording outside it is " +
      "not read. M10 closes the demonstrated wording, not the axis.",
  },
  {
    id: "M11",
    open: "closed",
    what: "flip a hand-off destination in a LATER numbered step of a router surface",
    claim: "numbered items 2..N carry routing that nothing asserts",
    file: red,
    find: "6. Hand off forward to tddux-tpp.",
    repl: "6. Hand off forward to tddux-refactor.",
    verdict: "caught",
    expect: "forward handoff -- tddux-red",
  },
  {
    id: "M11b",
    open: "closed",
    what: "flip the same hand-off destination in wording outside the phrase the forward-handoff rule reads",
    claim: "[cls-01] forward handoff -- a skill keeps the handoffs it carries today",
    file: red,
    find: "6. Hand off forward to tddux-tpp.",
    repl: "6. Pass the test on to tddux-refactor.",
    verdict: "caught",
    expect: "forward handoff -- tddux-red",
  },
  {
    id: "M11c",
    open: "OPEN-8c",
    what: "add a wrong-target handoff worded outside the phrase the forward-handoff rule reads, keeping the correct one",
    claim: "[cls-01] forward handoff -- LITERAL PHRASE ceiling",
    file: red,
    find: "6. Hand off forward to tddux-tpp.",
    repl: "6. Hand off forward to tddux-tpp. Then pass it on to tddux-refactor.",
    verdict: "ceiling",
    ceiling:
      "The forward-handoff rule reads one phrase shape, \"hand off forward to <slug>\" or \"hands forward " +
      "to <slug>\", and the floor counts only that shape, so a second handoff worded another way is not " +
      "read while the correct phrase stays. M11 and M11b close the demonstrated wordings, not the axis.",
  },
  {
    id: "M9",
    open: "OPEN-8d",
    what: "retire the D-02 ordered-pair assertion by editing ONE corpus word",
    claim: "the corpus's own shape is pinned",
    file: corpus,
    find: '"expectedSecondHop": "tddux-tpp"',
    repl: '"expectedSecondHop": null',
    verdict: "caught",
    expect: "corpus floor",
  },

  // -- closed: the pins clause of branch (a), one entry per copy. Three copies wrap across two lines,
  // so each `find` matches the whitespace between words as \s+.
  {
    id: "PIN1",
    open: "closed",
    what: "drop the pins clause from tddux-tpp's step-1 branch (a)",
    claim: "[cls-01] exhaustive -- tpp-step1 routes the ask for tests that pin working code to tddux-red",
    file: tpp,
    find: /,\s+or\s+which\s+tests\s+to\s+add\s+to\s+code\s+that\s+already\s+works\s+\(each\s+such\s+test\s+is\s+a\s+pin\)/,
    repl: "",
    verdict: "caught",
    expect: "tpp-step1 routes c10",
  },
  {
    id: "PIN2",
    open: "closed",
    what: "drop the pins clause from the shared seam in references/red-green-refactor.md",
    claim: "[cls-01] coverage floor -- beck-seam still routes the ask for tests that pin working code",
    file: beck,
    find: /,\s+which\s+tests\s+to\s+add\s+to\s+code\s+that\s+already\s+works\s+\(each\s+such\s+test\s+is\s+a\s+pin\)/,
    repl: "",
    verdict: "caught",
    expect: "coverage floor -- beck-seam",
  },
  {
    id: "PIN3",
    open: "closed",
    what: "drop the pins clause from tddux-red's step-1 branch (a), leaving the description's copy",
    claim: "[cls-01] exhaustive -- red-step1 routes the ask for tests that pin working code to tddux-red",
    file: red,
    find: /,\s+or\s+which\s+tests\s+to\s+add\s+to\s+code\s+that\s+already\s+works\s+\(each\s+such\s+test\s+is\s+a\s+pin\)/,
    repl: "",
    verdict: "caught",
    expect: "red-step1 routes c10",
  },
  {
    id: "PIN4",
    open: "closed",
    what: "drop the pins clause from tddux-refactor's step-1 branch (a)",
    claim: "[cls-01] exhaustive -- refactor-step1 routes the ask for tests that pin working code to tddux-red",
    file: refactor,
    find: /,\s+or\s+which\s+tests\s+to\s+add\s+to\s+code\s+that\s+already\s+works\s+\(each\s+such\s+test\s+is\s+a\s+pin\)/,
    repl: "",
    verdict: "caught",
    expect: "refactor-step1 routes c10",
  },
];

// Rule 9. Each entry is { id, what, file, find, repl }, applied like an evasion; `find: /$/` appends
// to the end of the file, in a section no surface reads. None is recorded at present.
export const stayGreen: readonly Mutation[] = [];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// RULE 7 -- every entry's shape is checked before any mode runs, so no mode can skip it.
export function shapeProblems(entries: readonly unknown[]): string[] {
  return entries.flatMap((entry) => {
    const fields: Record<string, unknown> = isRecord(entry) ? entry : {};
    const id = String(fields["id"]);
    const verdict = fields["verdict"];

    if (!verdicts.some((known) => known === verdict)) {
      return [`${id} -- verdict ${String(JSON.stringify(verdict))} is not one of ${verdicts.join(", ")}`];
    }

    const expect = fields["expect"];
    const ceiling = fields["ceiling"];

    if (verdict === "caught" && typeof expect !== "string") {
      return [`${id} -- a caught entry needs an \`expect\` label`];
    }

    // An empty label is a substring of every FAIL line, so it would read any red gate as a catch.
    if (verdict === "caught" && String(expect).trim() === "") {
      return [`${id} -- a caught entry needs a non-empty \`expect\` label`];
    }

    if (verdict !== "caught" && typeof ceiling !== "string") {
      return [`${id} -- an ${String(verdict)} entry needs a \`ceiling\` reason`];
    }

    if (verdict !== "caught" && String(ceiling).trim() === "") {
      return [`${id} -- an ${String(verdict)} entry needs a non-empty \`ceiling\` reason`];
    }

    return [];
  });
}

// The checked form the runner reads. Call it only on entries that shapeProblems passed.
export function parseEvasions(entries: readonly Evasion[]): CheckedEvasion[] {
  return entries.map(({ verdict, expect, ceiling, ...record }): CheckedEvasion => {
    if (verdict === "caught" && typeof expect === "string") {
      return { ...record, verdict, expect };
    }

    if ((verdict === "open" || verdict === "ceiling") && typeof ceiling === "string") {
      return { ...record, verdict, ceiling };
    }

    throw new Error(`${record.id} -- malformed entry; check it with shapeProblems first`);
  });
}

// The lines that stop a run before anything is applied, or none. `only` is null without --only and undefined
// when --only carries no id.
export function refusal(entries: readonly Evasion[], stayGreenEntries: readonly Mutation[], only: string | null | undefined): string[] {
  // RULE 1 again -- an --only that names no entry (a typo, a renamed id, or no id at all) visits
  // nothing, and a run that checks nothing must never read as a pass.
  if (only !== null && ![...entries, ...stayGreenEntries].some((e) => e.id === only)) {
    return [`SUMMARY: EVASIONS RED -- --only ${only ?? "(no id)"} names no entry; nothing was run`];
  }

  const problems = shapeProblems(entries);

  if (problems.length === 0) {
    return [];
  }

  return [
    ...problems.map((problem) => `  [SHAPE   ] ${problem}`),
    `SUMMARY: EVASIONS RED -- ${problems.length} malformed entr${problems.length === 1 ? "y" : "ies"}; nothing was run`,
  ];
}

function countOf(entries: readonly { readonly verdict: string }[], verdict: string): number {
  return entries.filter((e) => e.verdict === verdict).length;
}

export function listLines(entries: readonly Evasion[]): string[] {
  return [
    "rgr-routing evasion suite -- recorded reproductions\n",
    ...entries.map((ev) => `  ${ev.id.padEnd(5)} ${ev.open.padEnd(9)} ${ev.verdict.padEnd(10)}  ${ev.what}`),
    `\n${entries.length} entries -- ${countOf(entries, "caught")} caught, ${countOf(entries, "open")} open, ${countOf(entries, "ceiling")} ceiling.`,
  ];
}

// Exit code measured directly from the child, never through a pipe (rule 4).
export function spawnGate(copyRoot: string): GateRun {
  try {
    const out = execFileSync(process.execPath, [gatePath], {
      encoding: "utf8",
      env: { ...process.env, RGR_ROUTING_ROOT: copyRoot },
      stdio: ["ignore", "pipe", "pipe"],
    });

    return { code: 0, out };
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }

    const status = "status" in error ? error.status : undefined;
    const stdout = "stdout" in error ? error.stdout : undefined;
    const stderr = "stderr" in error ? error.stderr : undefined;

    return {
      code: typeof status === "number" ? status : 1,
      out: `${typeof stdout === "string" ? stdout : ""}${typeof stderr === "string" ? stderr : ""}`,
    };
  }
}

type Applied = { readonly landed: false } | { readonly landed: true; readonly result: GateRun; readonly restored: boolean };

function sha(file: string): string {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function applyMutation(copyRoot: string, entry: Mutation, runGate: () => GateRun): Applied {
  const target = join(copyRoot, ...entry.file.split("/"));
  const before = sha(target);
  const original = readFileSync(target, "utf8");
  const mutated = original.replace(entry.find, entry.repl);

  // RULE 1 -- a non-applying anchor is a BAD TEST, never a pass.
  if (mutated === original) {
    return { landed: false };
  }

  let result: GateRun;

  try {
    writeFileSync(target, mutated);
    result = runGate();
  } finally {
    // RULE 2 -- restore in a finally, and verify.
    writeFileSync(target, original);
  }

  return { landed: true, result, restored: sha(target) === before };
}

function failLinesOf(out: string): string[] {
  return out.split("\n").filter((l) => l.includes("[FAIL]"));
}

function tallyOf(caught: number, opens: number, ceilings: number): string {
  return `${caught} CAUGHT, ${opens} OPEN, ${ceilings} unclosable CEILING`;
}

export interface RunOptions {
  readonly entries: readonly Evasion[];
  readonly stayGreen: readonly Mutation[];
  readonly only: string | null | undefined;
  readonly runGate: () => GateRun;
  readonly copyRoot: string;
  readonly print: (line: string) => void;
  readonly printError: (line: string) => void;
}

export interface RunOutcome {
  readonly exitCode: 0 | 1 | 2;
  readonly failures: number;
  readonly tally: string;
}

export function runEvasions(options: RunOptions): RunOutcome {
  const { only, runGate, copyRoot, print } = options;
  const refused = refusal(options.entries, options.stayGreen, only);

  if (refused.length > 0) {
    refused.forEach((line) => print(line));

    return { exitCode: 1, failures: 1, tally: tallyOf(0, 0, 0) };
  }

  const entries = parseEvasions(options.entries);
  const visits = (id: string): boolean => !only || id === only;

  print("rgr-routing EVASION suite -- each recorded evasion applied against the real gate");
  print(`  entries: ${entries.length} (${countOf(entries, "caught")} caught, ${countOf(entries, "open")} OPEN work, ${countOf(entries, "ceiling")} unclosable ceilings)`);
  print("");

  // RULE 5 -- refuse to run against a red baseline.
  const baseline = runGate();

  if (baseline.code !== 0) {
    options.printError(`FATAL: baseline gate exits ${baseline.code}, not 0. Every verdict below would be meaningless. Fix the gate first.`);

    return { exitCode: 2, failures: 0, tally: tallyOf(0, 0, 0) };
  }

  print("  baseline gate: exit 0 (verified before any mutation)\n");

  let failures = 0;
  let caught = 0;
  let ceilings = 0;
  let opens = 0;

  entries.filter((ev) => visits(ev.id)).forEach((ev) => {
    const applied = applyMutation(copyRoot, ev, runGate);

    if (!applied.landed) {
      print(`  [BAD TEST] ${ev.id} (${ev.open}) -- anchor did not match ${ev.file}; this entry proves NOTHING until its anchor is repaired`);
      failures++;

      return;
    }

    const { result, restored } = applied;
    const failLines = failLinesOf(result.out);

    if (ev.verdict !== "caught") {
      // RULES 6 + 8 -- a non-caught entry is an honest record of a hole, not a pass, and its KIND is
      // reported: a ceiling really does evade by design, an open entry is work not yet done. If the
      // gate now catches it, the record is stale and the entry fails.
      const unclosable = ev.verdict === "ceiling";

      if (unclosable) {
        ceilings++;
      } else {
        opens++;
      }

      if (result.code === 0) {
        const note = unclosable ? " (EVADES, unclosable by construction)" : " (EVADES -- OPEN WORK, not by design)";
        print(`  [${unclosable ? "CEILING " : "OPEN    "}] ${ev.id} (${ev.open}) -- gate exit ${result.code}${note}`);
        print(`             ${ev.ceiling}`);
      } else {
        failures++;
        print(`  [VERDICT ] ${ev.id} (${ev.open}) -- recorded ${ev.verdict}, measured caught: the gate now catches this entry; record it as caught with its FAIL label`);
        failLines.forEach((line) => print(`             ${line.trim()}`));
      }
    } else if (result.code !== 0 && failLines.some((l) => l.includes(ev.expect))) {
      // RULE 3 -- require the expected NAMED label, not merely a red gate.
      caught++;
      print(`  [CAUGHT  ] ${ev.id} (${ev.open}) -- ${ev.expect}`);
    } else {
      failures++;
      print(`  [EVADED  ] ${ev.id} (${ev.open}) -- gate exit ${result.code}, expected a FAIL line containing "${ev.expect}"${result.code !== 0 ? ` (gate WAS red, but on other checks: ${failLines.length} failure(s))` : ""}`);
      print(`             claim defeated: ${ev.claim}`);
      print(`             ${ev.what}`);
    }

    if (!restored) {
      print(`  [RESTORE ] ${ev.id} -- FILE NOT RESTORED, investigate immediately`);
      failures++;
    }
  });

  options.stayGreen.filter((ev) => visits(ev.id)).forEach((ev) => {
    const applied = applyMutation(copyRoot, ev, runGate);

    if (!applied.landed) {
      print(`  [BAD TEST] ${ev.id} -- anchor did not match ${ev.file}; this entry proves NOTHING until its anchor is repaired`);
      failures++;

      return;
    }

    if (applied.result.code === 0) {
      print(`  [GREEN   ] ${ev.id} -- gate stays at exit 0`);
    } else {
      failures++;
      print(`  [FALSE + ] ${ev.id} -- gate exit ${applied.result.code}; ${ev.what}`);
      failLinesOf(applied.result.out).forEach((line) => print(`             ${line.trim()}`));
    }

    if (!applied.restored) {
      print(`  [RESTORE ] ${ev.id} -- FILE NOT RESTORED, investigate immediately`);
      failures++;
    }
  });

  // The tree must be exactly as we found it.
  const final = runGate();

  print("");
  print(`  final gate after all restores: exit ${final.code}`);

  if (final.code !== 0) {
    print("  [ERROR   ] the gate is not GREEN after restores -- a mutation leaked");
    failures++;
  }

  print("");

  const tally = tallyOf(caught, opens, ceilings);

  if (failures === 0) {
    // GREEN means "nothing unaccounted", NOT "nothing left to do" -- the OPEN count is the backlog and
    // it is printed on the same line so the word GREEN can never be read as covering it.
    print(`SUMMARY: EVASIONS GREEN -- ${tally}, 0 unexplained`);

    return { exitCode: 0, failures, tally };
  }

  print(`SUMMARY: EVASIONS RED -- ${failures} problem(s); ${tally}`);

  return { exitCode: 1, failures, tally };
}

if (isMain(import.meta.main, import.meta.filename)) {
  const args = process.argv.slice(2);
  const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
  const refused = refusal(evasions, stayGreen, only);

  if (refused.length > 0) {
    refused.forEach((line) => console.log(line));
    process.exitCode = 1;
  } else if (args.includes("--list")) {
    listLines(evasions).forEach((line) => console.log(line));
  } else {
    // Every mutation lands in a COPY of the files the gate reads, never in the tracked tree, and the
    // gate is pointed at the copy through RGR_ROUTING_ROOT. A `finally` does not run when Node is
    // killed (Ctrl-C, a tool timeout, a closed terminal), so restoring in place could leave a shipped
    // SKILL.md carrying a planted defect, and two sessions running this at once would corrupt each
    // other's baseline. A killed run here leaves at most a stray temp dir.
    const repoRoot = resolve(import.meta.dirname, "..", "..", "..", "..");
    const copyRoot = mkdtempSync(join(tmpdir(), "rgr-evasions-"));
    const corpusParts = corpus.split("/");

    process.on("exit", () => rmSync(copyRoot, { recursive: true, force: true }));
    cpSync(join(repoRoot, "plugins", "tddux"), join(copyRoot, "plugins", "tddux"), { recursive: true });
    mkdirSync(dirname(join(copyRoot, ...corpusParts)), { recursive: true });
    copyFileSync(join(repoRoot, ...corpusParts), join(copyRoot, ...corpusParts));

    process.exitCode = runEvasions({
      entries: evasions,
      stayGreen,
      only,
      runGate: () => spawnGate(copyRoot),
      copyRoot,
      print: (line) => console.log(line),
      printError: (line) => console.error(line),
    }).exitCode;
  }
}
