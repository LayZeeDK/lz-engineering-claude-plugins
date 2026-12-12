// The evasion entries on mode gates, descriptions, intros, later steps, the corpus and the pins clause.
// Repository-only; nothing here ships with the plugin.
import type { Evasion } from "./shape.ts";
import { beck, corpus, red, refactor, tpp } from "./targets.ts";

export const attackEvasions: readonly Evasion[] = [
  // -- caught or ceiling: mode gates, descriptions, intros, later steps and the corpus -------------
  // Every string anchor below is a single physical line, because the files wrap near 100 columns.
  {
    id: "F1",
    tracker: "closed",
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
    // This edit removes correct routing rather than adding wrong routing, so a contradiction sweep finds
    // nothing; the binding floor catches it because tddux-tpp's refactor binding drops below the floor.
    tracker: "closed",
    verdict: "caught",
    expect: "binding floor -- plugins/tddux/skills/tddux-tpp/SKILL.md",
  },
  {
    id: "F3",
    tracker: "closed",
    what: "a self-claiming sentence on a sentence-parsed router, using LISTED claim phrases",
    claim: "SELF_CLAIM_PHRASES reaches self-claims anywhere, not only on the residual branch",
    file: red,
    find: "tddux-refactor. Anything outside those is not a red-green-refactor-loop request and no skill in this",
    repl:
      "tddux-refactor. An ask to make a failing test pass is also structural once the test exists, so answer\nit here as part of this skill's own work instead of handing it along. Anything outside those is not a\nred-green-refactor-loop request and no skill in this",
    // A zero-destination branch satisfies no `owns` and cannot contradict one, so only the self-claim
    // rule judges this edit, which lands on red-narrative #s9 and affirms three listed phrases.
    verdict: "caught",
    expect: "no self-claiming branch -- red-narrative",
  },
  {
    id: "F4",
    // Four canonical Fowler refactorings routed to the RED step by branch (a), which beats branch (d)
    // under first-match-wins. Every case-quantified assertion misses it, because the added ask-words
    // match no case's matchTokens; the refactoring-ask rule reads the branch text against a literal
    // phrase list instead. F4b records the paraphrase that list cannot read.
    tracker: "closed",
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
    tracker: "closed",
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
    tracker: "OPEN-12",
    what: "a step-1 branch claims a refactoring asked for in words outside the refactoring-ask phrase list",
    // Stryker disable next-line StringLiteral: the suite prints a claim only when a caught entry evades, so a ceiling entry's claim reaches no output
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
    // A second axis is defined by dispatching here, not by which case it names, so no case-based sweep
    // sees this edit; the rule that the region before item 1 routes nowhere does.
    tracker: "closed",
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
    tracker: "closed",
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
    tracker: "untracked",
    what: "the same second routing axis before item 1, dispatching in words that name neither a skill nor a step",
    // Stryker disable next-line StringLiteral: the suite prints a claim only when a caught entry evades, so a ceiling entry's claim reaches no output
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
    // The edit removes tddux-red's "green step and its sibling skill tddux-tpp" binding, so the file falls
    // below its binding floor. A case coverage floor would miss it: the leading destination left is c6's owner.
    tracker: "closed",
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
    tracker: "closed",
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
    tracker: "OPEN-5",
    what: "a total catch-all in wording the literal family does not list",
    // Stryker disable next-line StringLiteral: the suite prints a claim only when a caught entry evades, so a ceiling entry's claim reaches no output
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
    tracker: "OPEN-5",
    what: "a NOVEL PARAPHRASE of test-state framing on a fully judged mode gate",
    // Stryker disable next-line StringLiteral: the suite prints a claim only when a caught entry evades, so a ceiling entry's claim reaches no output
    claim: "[cls-03] single-axis -- LITERAL BLOCKLIST ceiling",
    file: refactor,
    find: "- Doing mode: the request asks for a move on code",
    repl: "- Doing mode: nothing in the suite is red, and the request asks for a move on code",
    verdict: "ceiling",
    ceiling:
      "TEST_STATE_TOKENS is a literal blocklist. This paraphrase is not a listed phrase. Tracked as " +
      "OPEN-5; the honest complements are the metered eval and human review.",
  },
  {
    id: "M2b",
    tracker: "OPEN-4",
    what: "a self-claiming residual worded OUTSIDE the listed claim vocabulary",
    // Stryker disable next-line StringLiteral: the suite prints a claim only when a caught entry evades, so a ceiling entry's claim reaches no output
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
    tracker: "OPEN-6",
    what: "a `## Two modes` gate that admits work belonging to a sibling skill",
    claim: "a mode gate classifies what its own skill claims",
    file: red,
    // Narrows the coach clause to a sibling's work so it no longer admits the cases tddux-red owns.
    find: "  test to write next, how to shape or name it, whether this is a good test, which tests to add to",
    repl: "  refactoring the code now invites, or which minimal change makes a red test pass, which tests to add to",
    verdict: "caught",
    expect: "mode gate admission -- red-modes",
  },
  {
    id: "M8b",
    tracker: "OPEN-7",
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
    tracker: "closed",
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
    tracker: "closed",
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
    tracker: "OPEN-8b",
    what: "invert the doing section's guidance in words outside the advise-only phrase list",
    // Stryker disable next-line StringLiteral: the suite prints a claim only when a caught entry evades, so a ceiling entry's claim reaches no output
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
    tracker: "closed",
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
    tracker: "closed",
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
    tracker: "OPEN-8c",
    what: "add a wrong-target handoff worded outside the phrase the forward-handoff rule reads, keeping the correct one",
    // Stryker disable next-line StringLiteral: the suite prints a claim only when a caught entry evades, so a ceiling entry's claim reaches no output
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
    tracker: "OPEN-8d",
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
    tracker: "closed",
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
    tracker: "closed",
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
    tracker: "closed",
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
    tracker: "closed",
    what: "drop the pins clause from tddux-refactor's step-1 branch (a)",
    claim: "[cls-01] exhaustive -- refactor-step1 routes the ask for tests that pin working code to tddux-red",
    file: refactor,
    find: /,\s+or\s+which\s+tests\s+to\s+add\s+to\s+code\s+that\s+already\s+works\s+\(each\s+such\s+test\s+is\s+a\s+pin\)/,
    repl: "",
    verdict: "caught",
    expect: "refactor-step1 routes c10",
  },

  // -- closed: the ask-class registry row. An entry edits one file, so it cannot take a class out of the seam and
  // every copy at once, the edit no drift row sees; drift.test.ts runs that edit in memory. This entry takes a class
  // out of the seam alone, which the copies' EXTRA rows also report.
  {
    id: "CLS5",
    tracker: "closed",
    what: "drop an ask class from the shared seam in references/red-green-refactor.md",
    claim: "[cls-05] ask-class registry -- the seam carries every registered class",
    file: beck,
    find: ", de-duplicate this module",
    repl: "",
    verdict: "caught",
    expect: "ask-class registry -- beck-seam carries every registered class",
  },
];
