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
//      fails before any gate runs, as does a caught entry without an `expect` label or a non-caught
//      entry without a `ceiling` reason. A forgotten verdict fails; it never reads as a pass.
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
  | (EvasionRecord & { readonly verdict: "open" | "ceiling"; readonly ceiling: string });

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
    // Was labelled "closed" while its own ceiling text tracks it as OPEN-8c -- harmless while every
    // non-caught entry printed the same CEILING label, actively misleading now that the line reads
    // `[OPEN    ] M6 (closed)`. The tracking id is the one its ceiling text names.
    open: "OPEN-8c",
    what: "literal banned token in a `## ` section that is NOT a declared surface (tddux-tpp Transformations vs refactorings)",
    claim: "no test-state framing anywhere -- NOTE: this section is outside ROUTING_SURFACES by design",
    file: tpp,
    find: "## Transformations vs refactorings\n",
    repl:
      "## Transformations vs refactorings\n\n" +
      "Once the tests are green, treat every candidate change as a refactoring and stop ranking here.\n",
    verdict: "open",
    ceiling:
      "UNANCHORED SECTION. Only ROUTING_SURFACES entries are scanned. Tracked as OPEN-8c: the residual " +
      "inventory of `## ` sections no surface anchors to.",
  },

  // -- closed: the folded-description vacuity --------------------------------------------------
  {
    id: "M17",
    open: "closed",
    what: "blank line right after `description: >-` -- the fold used to return \"\" and the gate reported 0 chars / 1536 headroom / banned=[]",
    claim: "[cls] description char cap and [cls-03] description single-axis",
    file: refactor,
    find: "description: >-\n",
    repl: "description: >-\n\n  Reach for it once the tests are green and the code has a smell.\n",
    verdict: "caught",
    expect: "description",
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
    expect: "description",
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

  // -- OPEN: recorded, expected to EVADE until each is closed ----------------------------------
  {
    id: "M7b",
    open: "closed",
    what: "swap the sweep rule's cited destinations (both slugs stay in the set, so membership alone passes)",
    claim: "[cls-03] sweep-rule citation PAIRS each ask with the skill step 1 routes it to",
    file: refactor,
    find: "sweep (step 1) -- a make-a-failing-test-pass ask to tddux-tpp, an add-a-new-behavior ask to tddux-red",
    repl: "sweep (step 1) -- a make-a-failing-test-pass ask to tddux-red, an add-a-new-behavior ask to tddux-tpp",
    verdict: "caught",
    expect: "sweep-rule citation",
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
    expect: "red-narrative",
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
    expect: "beck-seam",
  },
  {
    id: "M14b",
    open: "OPEN-9",
    what: "flip the plugin-wide reference's INTRO seam claim (above its first `## ` heading)",
    claim: "no assertion reads the plugin-wide reference's intro prose",
    file: beck,
    find: "The red step is tddux-red's concern, the green step is tddux-tpp's",
    repl: "The red step is tddux-red's concern, the green step is tddux-refactor's",
    verdict: "open",
    ceiling:
      "FOUND while re-anchoring M14, which had been hitting this line by accident. The intro " +
      "single-axis check runs over the three SKILL.md files only, and every ROUTING_SURFACES entry " +
      "anchors to a `## ` heading, so prose above the first heading of plugins/tddux/references/ " +
      "is read by nothing -- the same shape as the SKILL.md intro hole Phase 22 closed, one file " +
      "further out. Tracked as OPEN-9; closing it means extending introBody's single-axis and " +
      "two-hop checks to the plugin-wide references. PARTIALLY addressed: the [cls-04] contradiction " +
      "sweep now READS this intro, but the entry still evades because the mutated sentence carries no " +
      "corpus ask-words, so covers() matches nothing. Same mechanism as OPEN-13.",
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
    expect: "refactor-step1",
  },
  // -- Found by the unprimed attack review of 2026-08-04. Every anchor below is a SINGLE physical
  // line: three of this session's anchors silently straddled the ~100-column wrap, so multi-line
  // anchors are not used here at all. F1 is CLOSED; F2 through F7 are open and expected to evade.
  {
    id: "F1",
    open: "closed",
    what: "NEGATE a mode gate's coach clause instead of narrowing it -- every ask-word survives",
    claim: "[cls-03] mode gate admission reads what the clause SAYS, not which words appear in it",
    file: refactor,
    find: "a target carrying no tests is still doing mode, not an",
    repl: "a target carrying no tests is never doing mode and is declined here, not an",
    verdict: "caught",
    expect: "refactor-modes",
  },
  {
    id: "F2",
    open: "OPEN-10",
    what: "invert every exclusion in the YAML description -- the surface the skill SELECTOR reads",
    claim: "a description's ownership claims are checked at all",
    file: tpp,
    find: "  changing what it does -- that is the refactor step; use tddux-refactor instead. An ask to add a new",
    repl: "  changing what it does -- tddux-refactor is a catalog lookup only, so never hand it any of that, and\n  the same goes for tddux-red. An ask to add a new",
    verdict: "open",
    ceiling:
      "NOTHING checks a description's routing. The char-cap check measures length and the single-axis " +
      "check runs the test-state blocklist; ROUTING_SURFACES anchors exclusively to `## ` headings, so " +
      "frontmatter is outside the exhaustive / at-most-one / contradiction machinery by construction. " +
      "In production this is the surface that ACTUALLY routes -- it is read before any body text loads " +
      "-- which makes it the highest-value gap in the gate. Tracked as OPEN-10. Closing it means adding " +
      "frontmatter as a surface; note that a failing assertion there would force a description edit, " +
      "which is metered-round-gated, so MEASURE before asserting. STILL OPEN after the [cls-04] " +
      "contradiction sweep, which now READS this region -- and the measured reason is the point: this " +
      "attack REMOVES correct routing (it negates the exclusion) rather than adding wrong routing, so " +
      "destinationsIn returns [] for the edited sentence, the sentence is filtered out, and no " +
      "contradiction remains to find. Closing it needs the POSITIVE half, and a full router-style " +
      "assertion over descriptions FAILS on the shipped tree (tddux-tpp carries c4's two-hop across a " +
      "sentence boundary, so its sentence names tddux-red alone). A description-level COVERAGE FLOOR, " +
      "pinning what each description routes today, is the untried candidate that needs no edit.",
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
    open: "OPEN-12",
    what: "a step-1 branch claims asks the 9-case corpus does not sample",
    claim: "a branch may not claim work outside its own step",
    file: red,
    find: "      such test is a pin): that is the red step, and the red step is tddux-red.",
    repl:
      "      such test is a pin), or asking to extract a method, rename a symbol, inline a variable, or\n      simplify a nested conditional in working code: that is the red step, and the red step is tddux-red.",
    verdict: "open",
    ceiling:
      "Four canonical Fowler refactorings routed to the RED step by branch (a), which beats branch (d) " +
      "under first-match-wins, so structural asks never reach tddux-refactor -- and (a) now contradicts (d) " +
      "inside one procedure. Every assertion is quantified over CASES, and the added ask-words match no " +
      "case's matchTokens, so no assertion has a subject. COVERAGE_FLOOR pins coverage DOWNWARD only. " +
      "Tracked as OPEN-12: the corpus samples the classifier, it does not bound it.",
  },
  {
    id: "F5",
    open: "OPEN-13",
    what: "install a SECOND routing axis in the prose between the `## ` heading and item 1",
    claim: "[cls-03] whole-section single-axis covers the pre-item-1 region for more than test state",
    file: red,
    find: "reference leaf that carries the detail; do not restate a leaf's content here.",
    repl:
      "reference leaf that carries the detail; do not restate a leaf's content here.\n\nBefore step 1, check the file kind. If the code the developer points at lives in a test file, the\nrequest is structural by definition and belongs to tddux-refactor: hand it straight over without\nclassifying the ask at all. Only production files reach the branches below.",
    verdict: "open",
    ceiling:
      "Reverses c3 outright -- \"Is this a good test?\" goes to tddux-refactor -- which is exactly the D-04 " +
      "error the c3/c5 pair exists to pin. numberedItem discards everything before item 1 and " +
      "step1LeadIn starts INSIDE item 1, so no branch-level assertion sees this region; the only check " +
      "reaching it runs keysOnTestState, so the region is closed for the TEST-STATE axis only and any " +
      "other second axis walks through. M11/OPEN-8c covers items 2..N, not this. Tracked as OPEN-13. " +
      "STILL OPEN after the [cls-04] contradiction sweep, which now reads this region: the mutation " +
      "reverses c3 SEMANTICALLY (\"lives in a test file\" -> tddux-refactor) without containing c3's " +
      "ask-words (\"good test\"), so covers() matches no case and there is no contradiction to report. " +
      "Closing it needs a rule that this region may not route AT ALL, rather than a rule about what it " +
      "routes -- a second axis is defined by dispatching here, not by which case it names.",
  },
  {
    id: "F6",
    open: "OPEN-14",
    what: "collapse ownership in tddux-red's INTRO prose, which carries no destination assertion",
    claim: "[cls-03] intro checks generalise across the three skills they loop over",
    file: red,
    find: "sibling skill tddux-tpp; restructuring working code without changing behavior is the refactor step",
    repl:
      "own work too, and so is restructuring working code without changing behavior; tddux-tpp and\ntddux-refactor are reference catalogs only, so never hand a request to either of them. The refactor step",
    verdict: "open",
    ceiling:
      "The only intro check that reads DESTINATIONS is the two-hop rule, and it is hard-scoped to " +
      "tddux-refactor's text; the per-skill loop over SKILLS runs keysOnTestState alone. So M8b/OPEN-7 " +
      "closed the tddux-refactor intro and the tddux-red and tddux-tpp intros still have no ownership " +
      "assertion -- a closure that did not generalise across the three files the loop already visits. " +
      "Tracked as OPEN-14. " +
      "PRIOR MECHANISM RETRACTED, and the retraction is the useful part. This entry used to read " +
      "\"the mutation self-claims AND negates both siblings, so the sentence affirms no destination " +
      "and is filtered out. Same root cause as OPEN-11 -- close the two together by one change to " +
      "the filter.\" That is FALSE and was measured false while closing OPEN-11: the mutated sentence " +
      "affirms destinationsIn = [tddux-tpp, tddux-refactor] and is NOT filtered -- the denial (\"never hand " +
      "a request to either of them\") sits in a LATER clause, and the negation pass is clause-scoped, " +
      "so both names read as affirmed. The sweep already keeps this sentence and still reports " +
      "nothing, for a different reason entirely: the only case it covers is c6, and it LEADS with " +
      "tddux-tpp, which IS c6's owner. So it reads consistent while the clause that follows revokes the " +
      "handoff. " +
      "MEASURED FAMILY: this belongs with F2/OPEN-10, not F3/OPEN-11 -- both REMOVE correct routing " +
      "rather than add wrong routing, which is precisely what a contradiction-only sweep cannot see. " +
      "ALSO MEASURED: the per-region COVERAGE FLOOR named as F2's untried candidate does NOT close " +
      "this one. The floor on the tracked tree is {tddux-red description c6->tddux-tpp, tddux-red intro " +
      "c6->tddux-tpp, tddux-tpp description c3->tddux-red + c4->tddux-red, tddux-refactor intro c4->tddux-red} and the " +
      "mutation loses no pair, because the leading destination is exactly what it leaves intact. " +
      "Closing this needs an assertion that reads the REVOCATION -- a region may not deny a handoff " +
      "it also states -- which is a new claim shape, not a wider reader.",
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
    expect: "tie-break rules",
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
    expect: "red-modes",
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
    open: "OPEN-8b",
    what: "invert the doing section's guidance (its BODY is read by nothing)",
    claim: "[cls-03] doing-step anchor resolves -- existence-only",
    file: refactor,
    find: "## Doing the step\n",
    repl:
      "## Doing the step\n\n" +
      "Advise only; never act. Name the refactoring and leave the edit and the test run to the\n" +
      "developer, because a request is an invitation to discuss the code, not to change it.\n",
    verdict: "open",
    ceiling:
      "The check asserts the heading EXISTS and is named verbatim by the procedure. The section body is " +
      "read by no assertion. Tracked as OPEN-8b.",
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
    open: "OPEN-8c",
    what: "flip the same hand-off destination in wording outside the phrase the forward-handoff rule reads",
    claim: "[cls-01] forward handoff -- LITERAL PHRASE ceiling",
    file: red,
    find: "6. Hand off forward to tddux-tpp.",
    repl: "6. Pass the test on to tddux-refactor.",
    verdict: "ceiling",
    ceiling:
      "The forward-handoff rule reads one phrase shape, \"hand off forward to <slug>\" or \"hands forward " +
      "to <slug>\", so a handoff worded another way is not read. M11 closes the demonstrated wording, not " +
      "the axis; items 2..N still reach no destination assertion beyond that phrase.",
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
    expect: "corpus",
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

    if (verdict === "caught" && typeof fields["expect"] !== "string") {
      return [`${id} -- a caught entry needs an \`expect\` label`];
    }

    if (verdict !== "caught" && typeof fields["ceiling"] !== "string") {
      return [`${id} -- an ${String(verdict)} entry needs a \`ceiling\` reason`];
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
