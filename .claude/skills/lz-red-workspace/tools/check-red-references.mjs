#!/usr/bin/env node
// Phase-18 content-completeness gate for the lz-red SKILL.md decision procedure + the RED references
// (extended in place from the Phase-16 SEL/STR/NAME core gate and the Phase-17 ASRT/RTR/VIT/ANTI
// slices; D-13 instrument-first, extend-in-place, no sibling checker). A mirror of check-backing.mjs
// (per-file topic-token presence + SUMMARY + process.exit(0|1), accumulate-then-exit, run from
// anywhere), with these additions over the bare template: a PER-FILE `requireFence` flag (>= 1
// tsc-strict ts fence, borrowed from check-catalog's fence idiom); a `requireNonIgnoreFence` flag (a
// BARE ts fence only, so a coverage-skipping ts-ignore fence cannot satisfy VIT-02); a per-entry
// `dir` base override (SKILL.md sits at the skill root, not under references/); an `absent`
// no-stale-marker guard (the D-14 inverse of `deferral`); filename-presence cross-link tokens folded
// into `topics`; and a post-loop SEAM-02 block reading the shipped lz-tpp/SKILL.md.
//
// Eleven FILES entries: the SKILL.md router (dir-override entry -- decision-procedure tokens + a
// non-ignore ts fence + a no-stale-marker guard) plus the ten lz-red references. The four co-edited
// Phase-18 slices (three-laws-and-test-selection, test-structure-and-assertions,
// vitest-typescript-mechanics, principle-backing) had their must-REMAIN Phase-18 deferral guards
// FLIPPED to positive content topics + an `absent: /Phase 18/i` no-stale-marker guard; every
// Phase-16/17 topic is kept as the regression floor.
//
// ELEVEN FILES entries as of quick-260729-lc9. A twelfth was added by quick-260728-j9m for the
// cross-author test-double vocabulary map and is now REMOVED, together with the sha256 byte-identity
// gate that policed its three per-skill copies: that material is scoped to development-time reference
// only, so it no longer ships in any skill and the shipped tree carries no copy of it.
//
// THE FORWARD CONSTRAINT, recorded here because it is the reason the gate was deleted rather than
// narrowed: if a future milestone needs this material inside the plugin, it goes in as ONE plugin-wide
// shared reference, never as byte-identical per-skill copies. Narrowing the digest gate to a single copy
// would have made its predicate vacuous on a one-element array -- the guard-that-cannot-fail class this
// file's own header condemns -- so it is deleted outright. Guard N3 below now enforces the absence
// positively, which is what makes the constraint machine-checked instead of prose-checked.
//
// Surviving additions from quick-260728-j9m, both still PURELY ADDITIVE:
//   - `absent` accepts EITHER a single guard object or an ARRAY of them, so one file can carry several
//     no-stale-text guards, each independently reported under its own label.
//   - An OPTIONAL per-entry `scaffoldExempt` array filters SCAFFOLD_RES for that entry only, for a file
//     where one of those words is a genuine domain term rather than a draft marker. No entry sets it
//     today; the shared phrase list in lib/scaffold-phrases.mjs stays untouched, because the
//     lz-refactor battery imports it too and an exemption must never reach another file.
//
// Revised in quick-260728-wev, again extended IN PLACE (no sibling checker). That task's acceptance
// gate found the instrument itself defective, so the instrument was fixed FIRST and every new guard
// was demonstrated to FAIL against the unmodified tree before any content was edited; the per-guard
// evidence is recorded in 260728-wev-RED-BASELINE.md. THREE stale topics were removed and SEVENTEEN
// guards (G1-G17) added:
//   - R1, the `/\bcoined\b/i` topic. Its needle OUTLIVED ITS SUBJECT: two unrelated occurrences about
//     Meszaros coining the umbrella term keep it PASSing after the coinage it policed is gone. A
//     guard that cannot fail is worse than no guard, so it is removed rather than narrowed.
//   - R2, the `/unaudited/i` topic. Its subject -- the fabricated cross-reference mapping caveat --
//     is deleted, and it cannot coexist with the G4 absent guard that replaces it.
//   - R3, the `/vintage/i` topic. The MIRROR of R1: a SUBJECT DELETED FROM UNDER A NEEDLE, which
//     produces a false FAIL. Its sole occurrence was the opening line of the seniority block the
//     revision deletes, so it would have flipped PASS to FAIL and blocked the phase. Both are the
//     same coupling bug -- a positive topic silently depending on prose another change may move.
//   - G1-G5, G11, G12 and G6-G10, G13 all read the vocabulary map and RETIRED with it in
//     quick-260729-lc9; G14 and G15 net-new SEMANTIC guards on the lz-red SKILL.md worked example (the
//     entry already had an absent guard -- what it lacked was any guard on the example, which is why
//     stale contradicting text passed at 12/12); G16 a principle-backing.md positive topic; G17 a
//     net-new post-loop bare-qualifier gate, which SURVIVES with a widened scope and a renamed label.
//
// Extended again by the 260729-2ig GAP CLOSURE, TWO checks, both purely additive. The [2ig] round was
// required to ban chronology / seniority / ordering constructions and to build the guard forbidding
// them; the requirement was missing from that round's CONTEXT.md, so neither happened and the battery
// went 173/173 GREEN over a surviving one. The ban is split across TWO mechanisms because its needles
// come in two shapes:
//   - `[gap] no chronology or seniority token` -- an `absent` entry on the taxonomy carrying the
//     SINGLE-TOKEN stems. Per line, which is safe here precisely because a stem cannot wrap.
//   - `[gap] no chronology or seniority phrase (wrap-proof)` -- a post-loop block carrying the four
//     MULTI-WORD constructions against whitespace-flattened text, because no per-line needle over them
//     can match once the phrase wraps, and none narrows to a single token without false-failing live
//     prose. EXPECTED_CHECKS moves 172 -> 174; see the arithmetic note there.
//
// RED against the current placeholder / un-filled Phase-18 slices BY DESIGN -- this is the
// instrument-first Wave-0 Nyquist baseline, NOT a failure. The tsc extractor is GREEN-on-empty (it
// compiles whatever fences exist), so it cannot be the content-completeness signal; THIS checker is.
// The SKILL.md placeholder trips /\bplaceholder\b/i, carries no bare ts fence, and still carries the
// deferral marker; the four co-edited slices still carry their `/Phase 18/i` marker; and lz-tpp has
// no reverse pointers yet -- so the gate is RED now and flips GREEN only when later waves author the
// decision procedure + a tsc-strict Vitest fence, fill the four slices, remove every deferral marker,
// and add both lz-tpp reverse pointers. The Phase-17.1 D-05 honesty gate stays intact.
//   node .claude/skills/lz-red-workspace/tools/check-red-references.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SCAFFOLD_RES } from "./lib/scaffold-phrases.mjs";
import { findBookCitedAsOwned } from "./lib/provenance-honesty.mjs";
import { ROW_SCOPED_GUARDS, RETIRED_LABELS, everyRecommendationHasProvenance } from "./lib/row-guards.mjs";
import { scanTables } from "./lib/pipe-table.mjs";
import { packageLinkGate, trackedFiles, trackedNonFiles } from "./lib/package-links.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
// tools -> lz-red-workspace -> skills -> .claude -> repo root
const repoRoot = path.resolve(here, "..", "..", "..", "..");
const REFERENCES = path.join(repoRoot, "plugins", "lz-tdd", "skills", "lz-red", "references");
// The lz-red skill ROOT (parent of references/). The SKILL.md FILES entry resolves against it via a
// per-entry `dir` override, since the checker otherwise reads only references/ (Pitfall 2).
const SKILL_ROOT = path.join(repoRoot, "plugins", "lz-tdd", "skills", "lz-red");
// [23.1] The repository-only source map behind principle-backing.md. Phase 23.1 moved the Source and
// Access tier columns out of the shipped file (the shipped tree names no people or works), so every
// guard whose needle is a source, a tier or a name reads this file instead, by a path change only.
const PROVENANCE_PATH = path.join(here, "..", "provenance", "principle-backing-sources.md");
const readOrEmpty = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "");

// One entry per lz-red RED reference (subdir names include the `testing-stance/` segment, joined
// under REFERENCES). topics = content-present line patterns (present once the slice is authored),
// including filename-presence tokens for the required cross-links / cross-references. requireFence =
// assert >= 1 tsc-strict ts fence for that file (VIT-02 "examples throughout"; false for nav-only /
// prose-only files the tsc extractor skips or that carry no example). deferral = a must-REMAIN
// later-phase marker for a CO-EDITED stub, so a wave fills only its own slice. absent = the inverse
// of deferral (D-14 no-stale-marker guard): FAILS if the pattern is still PRESENT, so once a slice
// is filled its `/Phase 18/i` deferral artifact must be gone. The needle is `/Phase 18/i` ONLY --
// LAW-0 / SEAM-0 legitimately remain as requirement refs (LAW-01 / SEAM-01) in filled content.
// requireNonIgnoreFence = assert >= 1 BARE ts fence (exactly ```ts / ```typescript) the tsc extractor
// actually compiles; unlike requireFence's looser TS_FENCE_RE a ```ts ignore fence does NOT satisfy
// it (VIT-02 real coverage). dir = optional per-entry base dir (defaults to REFERENCES); the SKILL.md
// entry sets it to the skill root so the checker reaches the router at the tree root.
// absent accepts a single guard object OR an array of them (j9m): the DEL-7 sweep needs several
// no-stale-text guards on one file, and an array keeps them independently reported and named.
// scaffoldExempt = optional array of SCAFFOLD_RES patterns to skip FOR THIS ENTRY ONLY, for a file
// where one of those words is a genuine domain term rather than a draft marker.
// labelPrefix = optional string prepended to this entry's AUTO-GENERATED labels (exists / fence /
// scaffold), so a wholly NEW surface can be attributed as new work the same way its hand-written
// topic labels are. Defaults to "" and is unset on all eleven pre-existing entries, whose reported
// labels are therefore byte-unchanged.
const FILES = [
  {
    name: "three-laws-and-test-selection.md",
    requireFence: true,
    topics: [
      { label: "running test list", re: /test list/i },
      { label: "one small/single step", re: /one (small |single )?step/i },
      { label: "degenerate / starter case", re: /degenerate|starter|empty|zero|null/i },
      { label: "triangulation (test-selection facet)", re: /triangulat/i },
      { label: "lz-tpp GREEN firewall reference", re: /lz-tpp/i },
      // Phase-18 spine slice (filled this phase; LAW-01, SEAM-01).
      { label: "Three Laws spine present", re: /three laws|law 1|law 2|law 3/i },
      { label: "classify-first framing", re: /classify/i },
      // DEL-7a: Law 2 sizes the TEST; the hand-forward bar is a different question. The two must be
      // disambiguated here as well as in SKILL.md, since this file states Law 2 at length.
      {
        label: "[j9m] Law 2 sizes the test, not the hand-forward bar",
        re: /hand forward|hand it forward|sizes the test/i,
      },
    ],
    absent: { label: "no stale deferral marker", re: /Phase 18/i },
  },
  {
    name: "test-structure-and-assertions.md",
    requireFence: true,
    topics: [
      // STR slice (Phase 16, kept -- regression floor).
      { label: "arrange-act-assert", re: /arrange-act-assert/i },
      { label: "given-when-then", re: /given-when-then/i },
      { label: "assert-first", re: /assert-first/i },
      { label: "evident test data", re: /evident (test )?data/i },
      { label: "one concept per test", re: /one concept/i },
      // ASRT slice (Phase 17, filled this milestone).
      { label: "four pillars", re: /four pillars/i },
      { label: "resistance to refactoring", re: /resistance to refactoring/i },
      { label: "F.I.R.S.T. properties", re: /F\.I\.R\.S\.T\./ },
      { label: "observable behavior", re: /observable behavior/i },
      { label: "communication-based selection", re: /communication-based/i },
      // ASRT-02 spine (ROADMAP SC1): the assertions slice points at the three stance leaves.
      { label: "links functional-core.md", re: /functional-core\.md/ },
      { label: "links message-matrix.md", re: /message-matrix\.md/ },
      { label: "links seams-and-legacy.md", re: /seams-and-legacy\.md/ },
      // Phase-18 slice (filled this phase; LAW-02 leans on the owned F.I.R.S.T. row).
      { label: "F.I.R.S.T. red-step baseline", re: /red-step baseline/i },
    ],
    absent: { label: "no stale deferral marker", re: /Phase 18/i },
  },
  {
    name: "naming.md",
    requireFence: true,
    topics: [
      { label: "should-naming primary convention", re: /\bshould\b/i },
      { label: "behavior-oriented naming", re: /behavior/i },
      { label: "Osherove three-part alternative", re: /osherove|three-part/i },
      // [lc9] The label claimed the NAMING stance while the needle was a generic word pair -- "match"
      // plus either "house" or "stance" anywhere on a line. It now requires the SECTION HEADING that
      // carries the guidance, and the label is retitled to the scope the heading actually has: the file
      // says "codebase's naming stance", not "house".
      { label: "match-the-codebase naming stance section", re: /^#+\s+match\b.*naming stance/i },
    ],
    deferral: null,
  },
  {
    name: "testing-stance/README.md",
    requireFence: false,
    topics: [
      { label: "detection signal", re: /detection signal/i },
      { label: "route table", re: /route table/i },
      { label: "links functional-core.md", re: /functional-core\.md/ },
      { label: "links message-matrix.md", re: /message-matrix\.md/ },
      { label: "links seams-and-legacy.md", re: /seams-and-legacy\.md/ },
    ],
    deferral: null,
  },
  {
    name: "testing-stance/functional-core.md",
    requireFence: true,
    topics: [
      { label: "functional core", re: /functional core/i },
      { label: "imperative shell", re: /imperative shell/i },
      { label: "value-based/output-based assert", re: /value-based|output-based/i },
      { label: "no doubles in the core", re: /no (test )?doubles?/i },
    ],
    deferral: null,
    // [lc9] N6. The label word `Mock rule` heads bullets whose own bodies say "double", which is the
    // umbrella term. A Mock Object is one specific kind of double -- the kind that carries the
    // expectation itself -- so labelling a no-double rule after it names the wrong artifact. Same needle
    // as N5 on message-matrix.md; the two files are swept together and each is reported on its own file.
    absent: { label: "[lc9] no Mock rule label", re: /Mock rule/i },
  },
  {
    name: "testing-stance/message-matrix.md",
    requireFence: true,
    topics: [
      { label: "incoming query", re: /incoming query/i },
      { label: "incoming command", re: /incoming command/i },
      { label: "outgoing command", re: /outgoing command/i },
      { label: "outgoing query", re: /outgoing query/i },
      { label: "expect-to-send warranted double", re: /expect[ -]to[ -]send|expect to send/i },
      // [lc9] N4. The outgoing-command example records a call and inspects it afterwards, which is a
      // Test Spy. A Mock Object is reserved for a double that CARRIES THE EXPECTATION ITSELF, so the
      // example must name the artifact it actually demonstrates.
      //
      // The needle carries the label's SECOND half too. A bare /test spy/i satisfied the label with the
      // two words appearing anywhere, so the "for the record-then-inspect double" clause -- the whole
      // reason the rename happened -- was unenforced, and a mention with the semantics stripped would
      // have passed. Now the recording behaviour must appear WITH the name. Whole-text with a bounded
      // window rather than per-line, because the pairing wraps at both live sites and a per-line needle
      // over a wrapped phrase can never match: the `later phase` guard on anti-patterns.md already had
      // to be narrowed for exactly that reason.
      {
        label: "[lc9] Test Spy named for the record-then-inspect double",
        re: /test spy\b[\s\S]{0,80}record/i,
        wholeText: true,
      },
    ],
    deferral: null,
    // [lc9] N5. See N6 on functional-core.md for why the label word is wrong.
    absent: { label: "[lc9] no Mock rule label", re: /Mock rule/i },
  },
  {
    name: "testing-stance/seams-and-legacy.md",
    requireFence: false,
    topics: [
      { label: "seam", re: /\bseam/i },
      { label: "characterization", re: /characterization/i },
      { label: "sequencing", re: /sequenc/i },
      // RTR-01 cross-link presence guard (check-backing cross-link idiom): cross-linked, not copied.
      { label: "cross-link refactoring-without-tests.md", re: /refactoring-without-tests\.md/ },
    ],
    deferral: null,
  },
  {
    name: "vitest-typescript-mechanics.md",
    requireFence: true,
    topics: [
      { label: "it.todo running test list", re: /it\.todo|test\.todo/ },
      { label: "test.each/it.each triangulation", re: /test\.each|it\.each/ },
      { label: "vi.* restraint", re: /restraint/i },
      { label: "watch loop", re: /watch/i },
      { label: "fails for the right reason", re: /right reason|AssertionError/ },
      { label: "ADV forward-pointer", re: /ADV-0|expectTypeOf|fast-check/ },
      // Cross-reference filename-presence tokens for the leaf's outbound links.
      { label: "cross-ref anti-patterns.md", re: /anti-patterns\.md/ },
      { label: "cross-ref message-matrix.md", re: /message-matrix\.md/ },
      // Phase-18 slice (filled this phase; ties the red-bar mechanic to the LAW-02 procedure step).
      { label: "fail-for-the-right-reason procedure step", re: /procedure step|law-02|law 2/i },
      // DEL-7b/7c/7f: the criterion restated correctly on the mechanics surface. `collection` is the
      // measured boundary (only a missing MODULE fails at collection); the not-implemented throw is a
      // valid-but-blunter red; and the divergence from this project's own stricter gate is recorded.
      { label: "[j9m] collection vs act-line failure", re: /collection/i },
      { label: "[j9m] not-implemented throw is a valid red", re: /not-implemented|not implemented/i },
      { label: "[j9m] instrument divergence recorded", re: /stricter than/i },
    ],
    absent: [
      { label: "no stale deferral marker", re: /Phase 18/i },
      // DEL-7c: MEASURED FALSE on the pinned toolchain (vitest 4.1.10, tsc 6.0.3) -- a missing named
      // export and a bare undeclared identifier both throw AT THE ACT LINE, so the body DID run.
      { label: "[j9m] no false never-reached-the-assertion claim", re: /never reached its assertion/i },
      // DEL-7b: an unresolved name is not a broken harness; reserve that verdict for collection.
      { label: "[j9m] no bare broken-harness verdict on an unresolved name", re: /broken harness/i },
    ],
  },
  {
    name: "anti-patterns.md",
    requireFence: false,
    topics: [
      { label: "over-mock/test-per-class", re: /over-mock|test-per-class/i },
      { label: "private methods", re: /private method/i },
      { label: "multiple unrelated assertions", re: /unrelated assert|multiple.*assert/i },
      { label: "passes immediately / no red", re: /passes immediately|never.?red|no red/i },
      { label: "snapshot as thinking", re: /snapshot/i },
      { label: "slow / order-dependent", re: /order-dependent|slow test/i },
      { label: "listen to the tests", re: /listen to the tests/i },
      { label: "GOOS counterpoint", re: /goos|counterpoint/i },
      { label: "Test Desiderata", re: /desiderata/i },
      { label: "tradeoff/heuristic lens", re: /tradeoff|heuristic/i },
      // DEL-7b: anti-pattern 4's recognizer must acknowledge the characterization carve-out, or the
      // skill's own legacy stance is condemned by its own gate (a pin is green by construction).
      { label: "[j9m] false-green carve-out names characterization", re: /characterization/i },
    ],
    deferral: null,
    // DEL-7: the fail-for-the-right-reason procedure ships in THIS change, so the marker deferring it
    // to a later phase is now wrong.
    // NEEDLE NARROWED from the specified `/in a later phase/i`: absent guards are evaluated PER LINE,
    // and the live marker wraps ("... in a" / "later phase)."), so the longer phrase can never match
    // and the guard would report PASS while the stale text is fully present. `/later phase/i` matches
    // the wrapped tail and is the file's only occurrence, so it gates the removal for real.
    absent: { label: "[j9m] no stale later-phase marker", re: /later phase/i },
  },
  {
    name: "principle-backing.md",
    requireFence: false,
    topics: [
      // [23.1] The tier topics and the named-source topic read the provenance file: the shipped file
      // carries no tier and no name. The link topic below stays on the shipped file.
      { label: "owned/oracle-verified tier", re: /oracle-verified/i, file: PROVENANCE_PATH },
      { label: "no-oracle tier", re: /no-oracle/i, file: PROVENANCE_PATH },
      // [lc9] SCOPED TO THE COLUMN THE LABEL NAMES. The old needle /\]\([^)]+\.md/ matched ANY markdown
      // link anywhere in the file -- a Sources bullet or a prose cross-link satisfied a label that says
      // "recommendation". Anchoring to a row's FIRST cell is what makes it a Recommendation-column link,
      // since Recommendation is column 0 of this table.
      { label: ">= 1 recommendation link", re: /^\|\s*\[[^\]]+\]\([^)]+\.md/ },
      { label: "named Phase-17 source (Khorikov)", re: /Khorikov/i, file: PROVENANCE_PATH },
      // [2ig] FIVE file-scoped topics REMOVED here, each REPLACED by a row-scoped guard in the
      // post-loop [2ig] block below. Every one of them named a specific table ROW in its own label
      // while its needle matched anywhere in the file, so the row could be deleted outright and the
      // guard still reported PASS. Measured decoy counts, worst first:
      //   `lz-tpp seam backing row` (/seam|handoff/i)                 -> 6 decoy prose lines
      //   `[j9m] failure-vs-error boundary row` (/failure|error .../i) -> 5 decoy prose lines
      //   `[j9m] test-double taxonomy backing row`                    -> 1 decoy prose cross-link
      //   `Three Laws backing row` (/three laws/i)                    -> 1 decoy section lead-in
      //   `[wev G16] kanban-cycle essay ...`                           -> 1 decoy prose bullet
      // Their replacements assert the ROW's own cell (and, for the seam row, the CANONICAL tier string
      // rather than a bare non-empty tier, which on this table could never fail). Removal-and-
      // replacement pairings are recorded in 260729-2ig-RED-BASELINE.md so no guard was silently
      // dropped, and the six retired labels are asserted ABSENT by the roster gate.
    ],
    absent: { label: "no stale deferral marker", re: /Phase 18/i },
  },
  {
    // NET-NEW (D-13, Pitfall 2): the SKILL.md decision procedure sits at the skill ROOT, so it resolves
    // via the `dir` override (the checker reads references/ only by default). requireNonIgnoreFence
    // demands a BARE ts fence the tsc extractor compiles (VIT-02), not a skipped `ts ignore` fence.
    name: "SKILL.md",
    dir: SKILL_ROOT,
    requireNonIgnoreFence: true,
    topics: [
      { label: "classify-first", re: /classify/i },
      { label: "Three Laws spine", re: /three laws|law 1|law 2|law 3/i },
      // [lc9] The label claims a procedure STEP; the needle was a bare word, satisfied by any mention of
      // routing anywhere in the router. It now requires a NUMBERED step that routes the stance, which is
      // what "stance routing step" asserts.
      { label: "stance routing step", re: /^\d+\.\s.*\broute\b.*\bstance\b/i },
      { label: "house test idiom", re: /house .*idiom|test idiom|idiom/i },
      { label: "natural-language override", re: /override|plain language|stance preference/i },
      { label: "fail for the right reason", re: /right reason|AssertionError/ },
      { label: "forward lz-tpp handoff", re: /lz-tpp/i },
      // DEL-7b: the four-tier red hierarchy on the router. An assertion failure is the SHARPEST red,
      // a not-implemented throw is a valid but BLUNTER one, a collection or build failure is a
      // PREREQUISITE to clear rather than the red you hand forward, and the CHARACTERIZATION test is
      // carved out of the false-green rule because it is green by construction.
      { label: "[j9m] valid but blunter red", re: /blunter/i },
      { label: "[j9m] prerequisite to clear", re: /prerequisite/i },
      { label: "[j9m] characterization carve-out", re: /characterization/i },
      // [lc9] N9. The side-qualification rule must live IN the decision procedure, not in an appendix. The
      // needle is REGION-SCOPED for exactly that reason: it requires the phrase to occur BEFORE the
      // `## Reference material` heading, which is the stable key that closes the `## Decision
      // procedure` slice. A file-wide needle would be satisfied by an appendix placement, which is the
      // placement this guard's own label says is wrong -- the "needle outlives its subject" class.
      //
      // This needle spans a newline, so it is the one topic in this file that opts into the whole-text
      // matcher above. Measured through the real evaluator, three ways: absent -> FAIL, rule in the
      // decision procedure -> PASS, rule ONLY in the appendix -> FAIL.
      {
        label: "[lc9] side-qualification rule inline in the decision procedure",
        re: /which side they mean[\s\S]*?\n## Reference material/i,
        wholeText: true,
      },
    ],
    // [wev] G14 and G15 are the entry's first SEMANTIC guards on the worked example. The entry
    // already carried an absent guard (the stale-marker one below); what it lacked was any guard on
    // the example itself, which is why stale contradicting text and a latent false green both passed
    // at 12/12.
    absent: [
      { label: "no stale deferral marker", re: /Phase 18/i },
      // G14: the trailing clause of the fenced comment that denied what step 5 sanctions. The
      // CORRECT sibling clause in the prose lead-in -- about a compile error -- differs by two words
      // and is deliberately NOT caught by this needle.
      { label: "[wev G14] worked example does not deny the not-implemented throw", re: /not a missing symbol/i },
      // G15: the exact bare return statement of the example's wrong body, semicolon included. The
      // semicolon matters: a real implementation begins with the same two words followed by an
      // operator, and must not trip the guard.
      { label: "[wev G15] worked-example body is not the identity return", re: /^\s*return total;\s*$/ },
    ],
  },
];

// File-level assertion (per-file via requireFence): at least one tsc-strict TypeScript fence
// (check-catalog fence idiom). A reliable RED-until-authored content signal for the example-bearing
// slices that the GREEN-on-empty tsc extractor cannot itself provide (VIT-02: >= 1 Vitest example).
const TS_FENCE_RE = /```(ts|typescript)\b/;

// A NON-ignore ts fence-open: the info string is EXACTLY `ts` or `typescript` (CommonMark allows up
// to three leading spaces), end-of-line right after the language token. Unlike TS_FENCE_RE -- whose
// `\b` sits before a space, so it also matches a coverage-skipping ```ts ignore fence that
// extract-samples.mjs silently skips -- this requires a BARE fence the tsc extractor actually
// compiles, so VIT-02 gets real tsc --strict coverage (Pitfall 3).
const NON_IGNORE_TS_FENCE_RE = /^\s{0,3}```(ts|typescript)\s*$/m;

let failures = 0;
// [2ig] Roster instrumentation. `emitted` and `emittedLabels` are maintained INSIDE the single report()
// funnel, so every check -- loop, post-loop block, or future addition -- is counted and named without
// any call site having to remember to. The roster gate below reads them.
let emitted = 0;
const emittedLabels = [];

const report = (ok, label, detail) => {
  if (!ok) {
    failures++;
  }

  emitted++;
  emittedLabels.push(label);

  console.log(`  [${ok ? "PASS" : "FAIL"}] ${label}${detail ? " -- " + detail : ""}`);
};

console.log("lz-red Phase-18 decision-procedure + reference completeness check (RED-on-stubs by design)");
console.log(`  references dir: ${path.relative(repoRoot, REFERENCES)}`);
console.log("");

let filesPresent = 0;

for (const spec of FILES) {
  const filePath = path.join(spec.dir ?? REFERENCES, spec.name);
  // Auto-generated labels carry the entry's optional labelPrefix (unset, so empty, on all eleven
  // pre-existing entries) -- see the labelPrefix note above.
  const auto = (suffix) => `${spec.labelPrefix ?? ""}${spec.name}${suffix}`;

  if (!fs.existsSync(filePath)) {
    report(false, auto(" exists"), "not found");
    continue;
  }

  filesPresent++;
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);

  // [lc9] The `topics` matcher is PER LINE, because `lines` has already had every newline stripped by
  // the split above. A needle containing a newline can therefore never match any element of `lines` --
  // it is structurally unmatchable, RED even when the content is right. Guard N9 needs a REGION-scoped
  // needle (a phrase that must occur BEFORE a named heading), which is the first multi-line needle this
  // mechanism has ever carried, so the mechanism has to admit one.
  //
  // The opt-in is per entry and STRICTLY ADDITIVE: a topic that does not set it keeps the per-line path
  // byte-for-byte. It is set on N9 ALONE and must stay that way -- a blanket flip to whole-text would
  // loosen every one of the ~100 pre-existing per-line topics, since a multi-token needle would start
  // matching across a line break. The `absent` matcher below is per-line for the same reason and is
  // deliberately NOT given the same opt-in; no `absent` guard here carries a multi-line needle.
  // [23.1] A topic may set `file` to read another document under its entry's label; a missing file
  // reads as "" and the topic fails. Used only by the principle-backing.md topics retargeted at the
  // provenance file.
  for (const topic of spec.topics) {
    const topicText = topic.file ? readOrEmpty(topic.file) : text;
    const topicLines = topic.file ? topicText.split(/\r?\n/) : lines;
    const hit = topic.wholeText ? topic.re.test(topicText) : topicLines.some((line) => topic.re.test(line));
    report(hit, `${spec.name}: ${topic.label}`, hit ? "" : "topic token absent");
  }

  if (spec.requireFence) {
    const hasFence = TS_FENCE_RE.test(text);
    report(hasFence, auto(": >= 1 ts fence"), hasFence ? "" : "no tsc-strict TypeScript fence yet");
  }

  if (spec.requireNonIgnoreFence) {
    const hasNonIgnoreFence = NON_IGNORE_TS_FENCE_RE.test(text);
    report(
      hasNonIgnoreFence,
      auto(": >= 1 non-ignore ts fence"),
      hasNonIgnoreFence ? "" : "no bare tsc-strict TypeScript fence yet (a `ts ignore` fence does not count)"
    );
  }

  // Per-entry scaffold exemptions (j9m): filter the SHARED phrase list for this entry only, never
  // edit it. An exempt pattern is one whose word is a genuine domain term in that specific document.
  const scaffoldExempt = spec.scaffoldExempt ?? [];
  const scaffoldRes = SCAFFOLD_RES.filter(
    (re) => !scaffoldExempt.some((exempt) => exempt.source === re.source && exempt.flags === re.flags)
  );
  const scaffold = scaffoldRes.find((re) => re.test(text));
  report(!scaffold, auto(": no scaffold phrase"), scaffold ? `matches ${scaffold}` : "");

  if (spec.deferral) {
    const kept = lines.some((line) => spec.deferral.re.test(line));
    report(kept, `${spec.name}: ${spec.deferral.label}`, kept ? "" : "later-phase deferral marker missing");
  }

  // Inverse of deferral (D-14): a filled slice must NOT keep its `/Phase 18/i` deferral artifact.
  // PASS only when NO line matches. Accepts a single guard or an ARRAY of them (j9m), so one file can
  // carry several no-stale-text guards and each is reported independently under its own label.
  if (spec.absent) {
    const absentGuards = Array.isArray(spec.absent) ? spec.absent : [spec.absent];

    for (const guard of absentGuards) {
      const present = lines.some((line) => guard.re.test(line));
      report(!present, `${spec.name}: ${guard.label}`, present ? `stale marker still present (matches ${guard.re})` : "");
    }
  }
}

// SEAM-02 (D-09): the reverse pointers in the SHIPPED lz-tpp skill. The red-green-refactor seam is
// fully wired only when lz-tpp/SKILL.md points BACK at BOTH siblings -- lz-red (the red step) AND
// lz-refactor (the refactor step), added in one edit. Reads a path OUTSIDE the lz-red references
// tree, so it is a standalone post-loop block (mirrors the D-05 honesty-gate idiom).
//
// RESTORED after the [lc9] 0.0.3 scope revert removed it. That revert was correct on its own terms
// -- it enforced "0.0.3 must not modify already-shipped skills" -- but the owner has since reversed
// that scope call for SEAM-02 specifically, so the requirement is live again and needs its guard
// back. Without this block the pointer can be removed a second time and the battery stays green,
// which is exactly how the requirement went stale-Complete the first time. The sibling [lc9] N8
// presence gate is deliberately NOT restored: it mandated test-double-taxonomy content in lz-tpp,
// and that taxonomy remains descoped to .planning/.
const lzTppSkillPath = path.join(repoRoot, "plugins", "lz-tdd", "skills", "lz-tpp", "SKILL.md");

if (fs.existsSync(lzTppSkillPath)) {
  const lzTppText = fs.readFileSync(lzTppSkillPath, "utf8");
  const bothPointers = /lz-red/.test(lzTppText) && /lz-refactor/.test(lzTppText);

  report(
    bothPointers,
    "lz-tpp/SKILL.md: SEAM-02 reverse pointers (lz-red AND lz-refactor)",
    bothPointers ? "" : "lz-tpp skill missing one or both reverse pointers"
  );
}

// TD-02 (quick-260803-53q): the SIBLING of the SEAM-02 block above, in the mirror direction. The
// 2026-08-03 milestone re-audit measured ZERO occurrences of `lz-red` in the shipped lz-refactor
// router, so the lz-refactor -> lz-red return hop of the red-green-refactor seam did not exist while
// SEAM-02 was marked Complete. Prose alone did not hold it the first time; this guard is what keeps
// the pointer from disappearing a second time in silence.
//
// Deliberately NOT existsSync-gated, unlike the SEAM-02 and D-05 blocks it sits between. This file's
// own header condemns an existsSync-gated post-loop block as a silent vacuous pass, and an
// emit-nothing path would make the roster gate fire on the COUNT rather than on the guard that found
// something. The try/catch yields the empty string instead, which has no match, so the guard fails
// CLOSED with no extra branch and report() runs exactly once every run.
const lzRefactorSkillPath = path.join(repoRoot, "plugins", "lz-tdd", "skills", "lz-refactor", "SKILL.md");
let lzRefactorText = "";

try {
  lzRefactorText = fs.readFileSync(lzRefactorSkillPath, "utf8");
} catch {
  lzRefactorText = "";
}

const lzRefactorPointsBack = /lz-red/.test(lzRefactorText);

report(
  lzRefactorPointsBack,
  "lz-refactor/SKILL.md: TD-02 return pointer to lz-red",
  lzRefactorPointsBack ? "" : "lz-refactor skill carries no return pointer to the red step"
);

// Phase-17.1 D-05 honesty gate: no principle-backing.md row may be tagged "Owned;
// oracle-verified ..." while its Source cell still cites Kent Beck, Test-Driven Development by
// Example (Access: book, summary-only, never gateable -- 17.1-CONTEXT.md D-05). Generic over the
// whole table so a future tier-cell flip that forgets to also fix the Source cell trips this, not
// just the six Beck rows re-tiered in Phase 17.1. See lib/provenance-honesty.mjs.
// [23.1] The Source and Access tier columns now live in the provenance file, so the gate reads it.
const principleBackingPath = path.join(REFERENCES, "principle-backing.md");

if (fs.existsSync(PROVENANCE_PATH)) {
  const bookOwnedViolations = findBookCitedAsOwned(fs.readFileSync(PROVENANCE_PATH, "utf8"));

  report(
    bookOwnedViolations.length === 0,
    "principle-backing.md: D-05 honesty gate (no Owned row cites the book)",
    bookOwnedViolations.length === 0 ? "" : `violating rows: ${bookOwnedViolations.join(", ")}`
  );
}

// [SCOPE 0.0.3] SEAM-02 reverse-pointer guard REMOVED, and the lz-tpp path constant with it. The guard
// MANDATED cross-skill pointer content inside plugins/lz-tdd/skills/lz-tpp/SKILL.md -- an ALREADY
// SHIPPED skill that the 0.0.3 lz-red milestone must not modify. That file has been reverted to its
// lz-tdd@0.0.2 state, so a guard requiring the 0.0.3 content is enforcing an out-of-scope change and
// cannot stay. This instrument may READ another skill's files, but it must not REQUIRE content this
// milestone is not allowed to put there. Reinstating the seam belongs to a later milestone that
// legitimately owns lz-tpp. Do NOT re-add it here.

// [wev] G17 BARE-QUALIFIER GATE. The hard rule -- never use the contested word unqualified, say
// production-side or collaborator-side -- was enforced by NOTHING, so a regression was silent, and
// three of the six violations live at baseline were introduced by the very merge under review. A
// standalone post-loop block (the D-05 / SEAM-02 idiom) because it reads a whole tree plus paths
// outside the lz-red references dir.
//
// Scope: EVERY .md under plugins/, straight from the shared shipped-tree walk. NOTHING is excluded, and
// nothing is hand-listed -- which is the point, because a hand-listed scope drifts from the label the
// moment a shipped file is added outside it.
//
// [lc9] The per-basename exclusion is DELETED, not narrowed to a vacuous one-element filter, and the
// deletion is SELF-ENFORCING: if that document is ever re-added to a shipped reference tree, this gate
// now fires loudly on it, because the word is its subject matter and occurs many times in it. That is
// the correct outcome under the owner constraint. Keeping a filter with nothing left to filter would
// preserve the retired mechanism's shape, which is exactly what the constraint forbids. Measured: the
// walked file count is unchanged by the deletion -- this gate never scanned those copies.
//
// [lc9] The LABEL is renamed with the scope it now has. It previously said "outside the taxonomy",
// which after that document leaves the tree names something there is nothing to be outside OF -- a
// stale claim in the instrument's OWN OUTPUT, which is the same class this task exists to close,
// pointed at the gate rather than at the prose.
//
// [2ig] The sibling trees were the WIDENING half of a two-part fix. The claim that the hard rule was
// machine-enforced was false for two thirds of the shipped surface while this gate walked only ONE of the
// three reference trees. Widening alone is not enough -- this gate lives in the lz-red development
// workspace, OUTSIDE the plugin, and is not shipped, so no installed copy carries it however wide the
// scope. MEASURED at widening time: ZERO new hits across both added trees.
//
// [lc9] Widened again, to the whole walk, and MEASURED: ZERO new hits from the one file that was missing.
// The gate still only READS the sibling trees; it requires no content there, which is what keeps it
// compatible with lz-tpp and lz-refactor being out of scope for this milestone.
//
// Allowlist is exactly two forms and nothing else: an IMMEDIATELY PRECEDING canonical side
// qualifier, and the meta-mention form that quotes the word as a word. The capitalised bare form is
// deliberately NOT allowlisted -- it is canonicalised at the site instead.
//
// Fails CLOSED on an unreadable file, and reports every hit BY FILE AND LINE so a failure is
// actionable rather than a bare count.
const BARE_WORD_RE = /\b(stub|stubs|stubbed|stubbing)\b/gi;
const SIDE_QUALIFIED_RE = /(production|collaborator)-side\s+$/i;
const META_MENTION_RE = /\bthe word\s+[`'"]?$/i;
const BARE_QUALIFIER_LABEL = "[wev G17] no bare unqualified contested word in the shipped tree";

// [lc9] EVERY file, at any depth. This walk used to filter on `.md`, so a taxonomy copy re-added as
// `.markdown` or `.txt` was invisible to a gate whose label says "no copy", unqualified. It now returns
// every file and the `.md` list is DERIVED from it at the single call site below, so ONE walk serves both
// the markdown-only consumers and the no-copy gate, and no second directory walker exists to drift.
const collectFiles = (dir) => {
  const found = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      found.push(...collectFiles(full));
      continue;
    }

    if (entry.isFile()) {
      found.push(full);
    }
  }

  return found;
};


// THE ONE WALK of the shipped tree, declared here because THREE gates below consume it (G17, N1, N3);
// N2 reads its sources from the git-tracked set instead, and fails on any tracked symlink or gitlink under
// plugins/, so this walk skipping symlinked files or reading a submodule's checkout cannot misreport what ships.
// A MISSING or unreadable tree is recorded as an error string and pushed as a HIT by every consumer,
// never filtered away: an existsSync FILTER would silently narrow the scope and hand each gate a vacuous
// pass, which is the whole defect this arrangement exists to close.
const PLUGINS_DIR = path.join(repoRoot, "plugins");
let pluginsAllFiles = [];
let pluginsMarkdown = [];
let pluginsWalkError = "";

try {
  // ONE walk, two views: the markdown subset for the qualifier and shape gates, the full list for
  // the no-copy gate, which must see any extension.
  pluginsAllFiles = collectFiles(PLUGINS_DIR);
  pluginsMarkdown = pluginsAllFiles.filter((file) => file.endsWith(".md"));
} catch (err) {
  pluginsWalkError = `${path.relative(repoRoot, PLUGINS_DIR)}: TREE UNREADABLE (${err.code ?? err.message})`;
}

// [lc9] G17's targets are now THE SHIPPED-TREE WALK ITSELF, so the label's "in the shipped tree" is true
// as written. The hand-listed set (three references/ trees plus three SKILL.md routers) missed exactly one
// shipped markdown file, plugins/lz-tdd/README.md -- clean at measurement time, so latent rather than an
// active false green, but a label must not claim more than its needle covers. The true walk was already
// being computed a few lines below for the other gates; it is simply reused.
const bareQualifierHits = pluginsWalkError === "" ? [] : [pluginsWalkError];
const bareQualifierTargets = pluginsMarkdown;

// ANTI-VACUITY. The per-tree try/catch this replaces was G17's only protection against scanning nothing;
// a readable-but-EMPTY tree would still hand an absence gate a permanent pass, since a document with no
// text has no bare word in it. Asserting the scan's nonzero magnitude every run is strictly better than
// recording a file count in this comment, where it would go stale.
if (bareQualifierTargets.length === 0) {
  bareQualifierHits.push("NO FILE WAS SCANNED, so this gate checked nothing");
}

for (const file of bareQualifierTargets) {
  const shown = path.relative(repoRoot, file);
  let bareText;

  try {
    bareText = fs.readFileSync(file, "utf8");
  } catch (err) {
    bareQualifierHits.push(`${shown}: UNREADABLE (${err.code ?? err.message})`);
    continue;
  }

  bareText.split(/\r?\n/).forEach((line, index) => {
    BARE_WORD_RE.lastIndex = 0;
    let match;

    while ((match = BARE_WORD_RE.exec(line)) !== null) {
      const before = line.slice(0, match.index);

      if (SIDE_QUALIFIED_RE.test(before) || META_MENTION_RE.test(before)) {
        continue;
      }

      bareQualifierHits.push(`${shown}:${index + 1} (${match[0]})`);
    }
  });
}

report(
  bareQualifierHits.length === 0,
  BARE_QUALIFIER_LABEL,
  bareQualifierHits.length === 0 ? "" : `${bareQualifierHits.length} bare use(s): ${bareQualifierHits.join("; ")}`
);

// ===============================================================================================
// [lc9] FOUR post-loop gates over the shipped tree (G17 bare qualifier above, N1 table shape, N2 link
// resolution, N3 no taxonomy copy). THREE consume the ONE walk declared above rather than adding a
// second directory walker; N2 reads the git-tracked set, which is exactly what ships. Plus one
// cross-file content gate (N7 attribution).
//
// G17, N1 and N3 keep the disk walk on purpose: an untracked file there is scanned, which is stricter,
// and N3 must also catch an untracked copy. The walk skips a symlinked Markdown file; no tracked symlink
// exists under plugins/ to miss.
//
// GENERAL RULE FOR EVERY COMMENT BELOW: a number that a later commit in this same task set will change
// is a defect, not documentation. Write the invariant -- a zero, a direction, a reason -- or write
// nothing and let a guard derive it. The census totals for this tree move the moment the taxonomy
// copies are deleted, so none of them is recorded here.
//
// Every walk gate shares ONE walk and ONE error record. A walk failure is recorded as a HIT for every
// gate that consumes it, never filtered away: an empty file list would otherwise hand each gate a
// vacuous pass, which is exactly the guard-that-cannot-fail class this file's own header condemns. Each
// gate also carries its own seen-count leg, so a readable-but-empty tree cannot pass either.
// ===============================================================================================

// [lc9] N1 TABLE SHAPE GATE. The GENERAL form of the mutation the narrow row-count repairs kept
// chasing: deleting a data cell TOGETHER WITH its pipe leaves a row that renders short in GFM and that
// parseRows silently SKIPS, so every row-scoped guard over that table quietly stops seeing the row.
// scanTables compares every row's cell count against the count its table's first row set.
//
// MEASURED at authoring time: 0 ragged rows across the shipped tree, so this gate is INVARIANT-GREEN
// from the start and its falsifiability proof is the fixture set in tools/row-guards.selftest.mjs --
// including the pipe-deletion case that must return exactly one offender -- not a baseline failure.
//
// ANTI-VACUITY, and it is load-bearing rather than defensive noise: scanTables is a pure function that
// CANNOT report an offender on empty text, because "no ragged tables" is true of an empty document. So a
// mistyped path would yield 0 files -> 0 offenders -> a permanent PASS. The gate therefore also FAILS
// when it saw no table at all, which is also how the nonzero magnitude of the scan gets asserted every
// run -- strictly better than writing a table count into this comment, where it would go stale.
//
// [lc9] SCOPE: THE SHIPPED TREE ONLY, via the ONE walk above. The departed document's archived copy in
// the planning tree is deliberately NOT a target of this gate. All THREE reasons are recorded at the
// retirement note above the TWO_IG_GUARDS roster below, and ONLY THERE; lib/row-guards.mjs mirrors just
// the first of them (the guard-that-cannot-fail argument) -- MEASURED, `coupling` and `milestone` both
// count 0 in that file against `surface` at 4 as the positive control. They are CITED here rather than
// restated, because two copies of one rationale drift -- and this gate having pointed at that copy while
// the note argued against it was exactly that drift. Kept TEXTUALLY SEPARATE
// from G17's scope on purpose: the two gates walk different trees and must not share a constant.
const RAGGED_TABLE_LABEL = "[lc9] no ragged pipe table";
const raggedHits = pluginsWalkError === "" ? [] : [pluginsWalkError];
let tablesSeen = 0;

for (const file of pluginsMarkdown) {
  const shown = path.relative(repoRoot, file);
  let shapeText;

  try {
    shapeText = fs.readFileSync(file, "utf8");
  } catch (err) {
    raggedHits.push(`${shown}: UNREADABLE (${err.code ?? err.message})`);
    continue;
  }

  const { tables, offenders } = scanTables(shapeText);

  tablesSeen += tables;
  offenders.forEach((offender) => raggedHits.push(`${shown}: ${offender}`));
}

if (tablesSeen === 0) {
  raggedHits.push("NO TABLE WAS SCANNED, so this gate checked nothing");
}

report(
  raggedHits.length === 0,
  RAGGED_TABLE_LABEL,
  raggedHits.length === 0 ? "" : `${raggedHits.length} problem(s): ${raggedHits.join("; ")}`
);

// [lc9] N2 RELATIVE-LINK RESOLUTION GATE. A dead relative link is a whole failure class this battery
// did not carry at all, and removing a shipped reference creates several at once. Anchors and scheme URLs
// are skipped by KIND rather than by an allowlist; a rooted target (drive letter, root or UNC path) is
// acted on and fails.
//
// An allowlist was MEASURED unnecessary rather than forgotten, and only the ZEROES are recorded here
// because they are the facts the no-allowlist decision rests on: 0 absolute links, 0 links inside code
// fences. A link form the extractor cannot read (a reference-style definition, an angle-bracket
// destination, a single-quoted title, an HTML href/src) is a hit, so it fails instead of passing
// unchecked. The shipped tree DOES carry https links now (the plugin
// README and the functional-catalog Sources cite the repository by URL), but a scheme URL is skipped by
// KIND, so it needs no allowlist either. The link, file and anchor TOTALS are deliberately NOT written
// down -- every one of them moves when a reference is added or removed.
//
// PACKAGING BOUNDARY. A packaged plugin is the git-tracked files of plugins/<plugin>/ copied to their own
// root, so a relative link that leaves that root is broken in the package even when its target exists
// in the repo (Lars's ruling, 2026-11-07: links broken by packaging the plugin must be resolved). The
// source files are the tracked `.md` files, so a tracked symlink is checked and an untracked file is
// not. Targets resolve against the `git ls-files` set, never the disk, and the lookup is
// case-sensitive. A target that escapes the plugin root its file lives under, or is rooted, is a hit
// labelled LEAVES PACKAGE and fails before any lookup. The tracked set fails CLOSED: a git error or an
// empty set is a hit, so the gate cannot pass having looked nothing up.
//
// The fragment split is REQUIRED, not optional: the lz-refactor catalogs carry file-plus-fragment
// links, and resolving `foo.md#bar` as a path would report every one of them dead.
//
// ANTI-VACUITY: FAIL when no link was RESOLVED at all, for the same reason as N1 -- a document with no
// links has no dead links, so a mistyped path passes forever otherwise.
//
// The counter counts the targets the core ACTS ON (relative and absolute), NOT anchors or scheme URLs,
// and that distinction is the whole
// point of an anti-vacuity leg: it has to count the thing the gate ACTS ON, exactly as N1's `tablesSeen`
// counts the tables scanTables actually saw. Counting every kind was a live defect -- a tree of only
// anchors and scheme URLs, or a regression that stopped `linkKind` returning "relative", left the count
// positive and the gate GREEN having resolved nothing. MEASURED against an all-anchor fixture tree
// through the real gate: PASS before this fix, RED after.
//
// A target that is not an anchor or a `scheme:` URL IS checked against the package -- which is why a
// plugin-wide shared reference is cited as INLINE CODE carrying a plugin-root variable path and never as
// a Markdown link: as a link it would fail here, correctly.
const LINK_RESOLVES_LABEL =
  "[lc9] every relative markdown link in the shipped tree resolves inside its plugin package";
const deadLinkHits = [];
let trackedPluginFiles = new Set();

try {
  trackedPluginFiles = trackedFiles(repoRoot);
} catch (err) {
  deadLinkHits.push(`git ls-files FAILED (${err.code ?? err.message}), so no link target could be looked up`);
}

const NON_FILE_REASONS = {
  120000: "TRACKED SYMLINK (mode 120000; the G17, N1 and N3 disk walk skips symlinked files, so none may ship)",
  160000: "TRACKED GITLINK (mode 160000; a submodule ships as an empty folder while the disk walk reads its checkout)",
};

try {
  for (const { mode, path: rel } of trackedNonFiles(repoRoot)) {
    deadLinkHits.push(`${rel}: ${NON_FILE_REASONS[mode] ?? `TRACKED NON-FILE ENTRY (mode ${mode})`}`);
  }
} catch (err) {
  deadLinkHits.push(`git ls-files -s FAILED (${err.code ?? err.message}), so a tracked symlink or gitlink could not be ruled out`);
}

if (trackedPluginFiles.size === 0) {
  deadLinkHits.push("NO TRACKED FILE WAS FOUND under plugins/, so this gate checked nothing");
}

const { hits: packageLinkHits, resolved: relativeLinksResolved } = packageLinkGate(trackedPluginFiles, (rel) =>
  fs.readFileSync(path.join(repoRoot, rel), "utf8")
);

deadLinkHits.push(...packageLinkHits);

if (relativeLinksResolved === 0) {
  deadLinkHits.push("NO RELATIVE LINK WAS RESOLVED, so this gate checked nothing");
}

report(
  deadLinkHits.length === 0,
  LINK_RESOLVES_LABEL,
  deadLinkHits.length === 0 ? "" : `${deadLinkHits.length} unresolved: ${deadLinkHits.join("; ")}`
);

// [lc9] N3 NO-COPY GATE. The owner constraint is that this material is used by lz-red only and must
// never ship again as byte-identical per-skill copies. That constraint was violated ONCE ALREADY and
// survived three consecutive acceptance reviews, for exactly one reason: nothing checked it. Prose
// cannot enforce a constraint; this gate can. FAILS BY NAME on every copy it finds.
//
// [lc9] Matched on the basename STEM over EVERY file, not on `test-double-taxonomy.md` over the markdown
// list. The label says "no copy" unqualified, and an extension is not a constraint: a copy re-added as
// `.markdown`, `.txt` or anything else satisfied the old needle while violating the rule the label states.
// MEASURED: a `.txt` copy planted under plugins/ passed this gate before the change and FAILS by name
// after it. The rule got STRICTER -- no carve-out was added and nothing was scoped away.
const TAXONOMY_COPY_STEM = "test-double-taxonomy";
const TAXONOMY_COPY_LABEL = "[lc9] no test-double taxonomy copy in the shipped tree";
const taxonomyCopyHits = pluginsWalkError === "" ? [] : [pluginsWalkError];

for (const file of pluginsAllFiles) {
  if (path.basename(file, path.extname(file)) === TAXONOMY_COPY_STEM) {
    taxonomyCopyHits.push(path.relative(repoRoot, file));
  }
}

report(
  taxonomyCopyHits.length === 0,
  TAXONOMY_COPY_LABEL,
  taxonomyCopyHits.length === 0 ? "" : `${taxonomyCopyHits.length} copy/copies: ${taxonomyCopyHits.join("; ")}`
);

// [lc9] N7 ATTRIBUTION GATE. Read strictly, the current clause names the school's PROPONENTS rather
// than its NAMERS. The label is Fowler's own contribution, and the counterpoint POSITION stays sourced
// where it already is. ONE report over TWO files, because it is one claim restated in a dependent --
// the same reasoning the owned-source count guard records for its own two-file shape.
//
// [lc9] BOTH halves are now scoped to what the LABEL claims. The needle was a bare file-wide
// `includes("Fowler's label")`: it enforced "at both sites" (two files) and NOTHING ELSE in the label --
// not the mockist SUBJECT, not the ATTRIBUTION RELATION. anti-patterns.md carries FOUR mockist mentions
// and ONE attribution, so the gate could not tell whether the attribution was attached to the right one
// and stayed green if it moved to an unrelated sentence while every mockist mention went bare.
//   - anti-patterns.md: the attribution must appear WITH its subject, within a bounded window. Whole-text
//     rather than per-line, because the live site wraps.
//   - principle-backing.md: the attribution lives in a TABLE ROW's Source cell, and this file already had
//     `backingRows` + `rowCellGuard` for that table, so the gate uses the row machinery rather than
//     inventing a second mechanism. See lib/row-guards.mjs.
// Still ONE report, so the emitted-check count is unchanged.
// [23.1] The row guards read the provenance file, which holds the Source and Access tier columns the
// shipped file no longer carries; `backingText` (the shipped file) feeds the correspondence guard.
const backingText = readOrEmpty(principleBackingPath);
const provenanceText = readOrEmpty(PROVENANCE_PATH);

const FOWLER_LABEL_LABEL = "[lc9] mockist label attributed to Fowler at both sites";
const MOCKIST_ATTRIBUTION_RE = /mockist[\s\S]{0,80}Fowler's label/i;
const fowlerLabelHits = [];
const antiPatternsPath = path.join(REFERENCES, "anti-patterns.md");

try {
  if (!MOCKIST_ATTRIBUTION_RE.test(fs.readFileSync(antiPatternsPath, "utf8"))) {
    fowlerLabelHits.push("anti-patterns.md: no site ties the attribution to the mockist school");
  }
} catch (err) {
  fowlerLabelHits.push(`anti-patterns.md: UNREADABLE (${err.code ?? err.message})`);
}

// A MISSING principle-backing.md yields "" here, and the row guard FAILS on "" -- proven by the
// anti-vacuity control in the selftest -- so this half fails closed without an existsSync branch.
const mockistRowGuard = ROW_SCOPED_GUARDS.mockistCounterpointRowAttributed(provenanceText);

if (!mockistRowGuard.ok) {
  fowlerLabelHits.push(`principle-backing.md: ${mockistRowGuard.why}`);
}

report(
  fowlerLabelHits.length === 0,
  FOWLER_LABEL_LABEL,
  fowlerLabelHits.length === 0 ? "" : fowlerLabelHits.join("; ")
);

// [SCOPE 0.0.3] N8 inline-rule PRESENCE gate REMOVED, for the same reason as SEAM-02 above: it
// mandated the side-qualification rule inside the ALREADY SHIPPED lz-tpp router, which the 0.0.3
// milestone must not modify. What is LOST is real and worth stating plainly, because G17 is an ABSENCE
// gate: deleting the rule outright still satisfies G17, since absence of a bare contested word is
// exactly what deleting the rule produces. So the shipped tree is protected against the bare word
// REAPPEARING, but nothing now requires lz-tpp to CARRY the rule. That is the correct trade while
// lz-tpp is out of scope -- the alternative is enforcing content this milestone is forbidden to write.
// The rule belongs with the shared reference once the cross-author material is relocated to a
// plugin-wide reference. Do NOT re-add a presence mandate on another skill's file here.

// [2ig] ROW-SCOPED and COUNT guards, from lib/row-guards.mjs. Post-loop because they need PARSED CELLS
// rather than a line match, and because two of them read across files. Each returns `{ ok, why }` and
// maps onto exactly ONE report call, so the roster arithmetic below stays legible.
//
// A MISSING file yields "" here, and EVERY guard FAILS on "" -- proven by the anti-vacuity control in
// tools/row-guards.selftest.mjs. That is DELIBERATELY unlike the existsSync-gated D-05 and SEAM-02
// blocks above, which emit NOTHING at all if their file vanishes (a fully silent vacuous pass that the
// roster gate exists partly to catch).
//
// `backingText` and `provenanceText` are declared ABOVE the N7 gate, because N7 consumes a row-scoped
// guard too, and `readOrEmpty` sits at the top because FILES topics use it. Only the declarations moved
// -- no report call did, so the emission order is unchanged.

// [lc9] FOUR row-scoped guards, down from seven plus nine count guards. The two guards keyed on rows of
// the departed document, and the guard asserting the backing row that LINKED to it, are RETIRED BY NAME
// in RETIRED_LABELS -- not retargeted at the archived copy. Retargeting was rejected for three reasons,
// recorded so the choice is not silently re-opened: a frozen archive has no regression surface, so a
// guard on it can only fail on a deliberate archive edit (the guard-that-cannot-fail class in a new
// costume); pointing shipped-skill checks at a planning artifact lets a planning-doc edit redden the
// skill gate, which is the wrong direction of coupling; and no .planning/ subdirectory survives a
// milestone close, so every retargeted guard would break at the next one.
const TWO_IG_GUARDS = [
  {
    label: "principle-backing.md: [2ig] failure-versus-error boundary ROW backed",
    run: () => ROW_SCOPED_GUARDS.failureVsErrorRowBacked(provenanceText),
  },
  {
    label: "principle-backing.md: [2ig] classify-first seam ROW backed with the canonical tier",
    run: () => ROW_SCOPED_GUARDS.seamRowBacked(provenanceText),
  },
  {
    label: "principle-backing.md: [2ig] Three Laws spine ROW backed",
    run: () => ROW_SCOPED_GUARDS.threeLawsRowBacked(provenanceText),
  },
  {
    label: "principle-backing.md: [2ig] kanban-cycle essay named IN THE ROW",
    run: () => ROW_SCOPED_GUARDS.kanbanEssayNamedInRow(provenanceText),
  },
];

for (const guard of TWO_IG_GUARDS) {
  const { ok: guardOk, why } = guard.run();

  report(guardOk, guard.label, guardOk ? "" : why);
}

// [23.1] CORRESPONDENCE GUARD. The row guards above moved to the repository-only provenance file, and a
// guard over a copy nobody edits cannot fail -- the objection recorded above TWO_IG_GUARDS. This guard
// ties the copy to the shipped file: every recommendation row of the shipped principle-backing.md must
// have a row with the same first cell in the provenance file, so a recommendation added or renamed in
// the shipped text without its provenance row turns the battery red. It fails on an empty file on
// either side. An inline literal, so the roster's NEW_LABELS copy catches a rename.
const CORRESPONDENCE_LABEL = "principle-backing.md: [23.1] every recommendation row has a provenance row";
const correspondence = everyRecommendationHasProvenance(backingText, provenanceText);

report(correspondence.ok, CORRESPONDENCE_LABEL, correspondence.why);

// [2ig] ROSTER INTEGRITY. The LAST report, and it snapshots the count BEFORE its own emission so the
// literal below equals the guard total and the arithmetic stays legible.
//
// EXPECTED_CHECKS is a HAND-MAINTAINED LITERAL, PREDICTED from the guard inventory in advance, never set
// from a post-hoc measurement. Deriving it by summing topics plus flags would be WRONG ON PURPOSE:
// deleting a guard would lower BOTH sides, making the gate unable to fail. A tolerance band would be
// just as wrong -- six removals against five additions lands inside any band. The prediction:
//
//   146 (baseline) - 6 (superseded file-scoped topics) + 7 (row-scoped) + 9 (count) + 6 (absent)
//   + 10 (positive topics) = 172
//
// Note the row-scoped swap is NOT net-zero: seven in for six out is +1. Only the six-for-six sub-swap
// cancels. If the measured count is not exactly 172, a guard was dropped or duplicated -- FIND WHICH
// before changing the literal.
//
// [gap] +2, so 174. The chronology ban is TWO checks because its needles come in two shapes and each
// shape needs a different mechanism: one `absent` entry for the single-token stems (per line, and a stem
// cannot wrap) plus one post-loop block for the four multi-word constructions (whitespace-flattened,
// because a per-line needle over them can never match once the phrase wraps). Leaving this literal at
// 172 would fail the whole battery on the roster gate rather than on the guard that found something,
// which is the wrong signal.
//
// WHAT THIS GATE CATCHES that nothing else does: a deleted `topics` or `absent` entry; `topics: []`
// (the loop emits nothing) and `absent: []` (truthy, so the presence check does not save you); and an
// existsSync-gated post-loop block that silently emits nothing -- the D-05 honesty gate and the
// restored SEAM-02 block both do exactly that today if their file vanishes, a fully silent vacuous
// pass.
//
// WHAT IT DOES NOT CATCH, and nobody may mistake this gate for sufficient: a guard WEAKENED IN PLACE
// leaves the count unchanged. Only the selftest evasion proofs cover that. A bare count is also blind to
// a SHORT SWAP that happens to balance, which is why the label-set assertions below exist and why
// tools/row-guards.selftest.mjs asserts the exported guard NAME set independently.
// [lc9] +9 additions and -58 RETIREMENTS, then -2 for the 0.0.3 SCOPE REVERT, then +1 for the
// SEAM-02 RESTORE, so 124:
//
//   174 ([gap] baseline) + 9 ([lc9] additions) - 58 (retirements) - 2 (scope) + 1 (SEAM-02) = 124
//
// The 2 scope removals were SEAM-02 and the [lc9] N8 presence gate. Both MANDATED content inside the
// already-shipped lz-tpp skill, which the 0.0.3 lz-red milestone was held not to modify; that file was
// reverted to lz-tdd@0.0.2, so both guards were enforcing an out-of-scope change at the time.
//
// SEAM-02 has since been RESTORED by owner decision -- the milestone audit found the requirement was
// still marked Complete in REQUIREMENTS.md and asserted as shipped in CHANGELOG.md while the pointer
// was absent, and the owner elected to re-land the pointer rather than descope the requirement. So the
// scope subtraction stands at -2 (it records what [lc9] did) and the restore is a separate +1 term
// rather than an edit to that figure, which keeps each decision legible on its own line.
//
// The N8 presence gate stays removed: it mandated test-double-taxonomy content, and that taxonomy is
// still descoped to .planning/. Neither is in RETIRED_LABELS: that roster records the taxonomy
// retirements of this task, and mixing a scope removal into it would blur two different reasons for a
// guard's absence.
//
// The nine additions were made INSTRUMENT-FIRST, before any content edit and before the deletion, so
// each one's ability to fail was demonstrated against the unmodified tree rather than asserted
// afterwards; the per-guard evidence is in 260729-lc9-RED-BASELINE.md. Four are FILES-entry guards and
// five are post-loop blocks.
//
// The 58 retirements are the whole surface that read the departed document: its FILES entry (29 topics
// + 14 absent guards + 1 auto scaffold check = 44), the sha256 byte-identity gate, its two row-scoped
// guards, the backing row that LINKED to it, the nine count guards, and the chronology phrase gate.
// Every one is recorded BY NAME in RETIRED_LABELS, so the roster gate can tell a deliberate retirement
// from an accidental drop -- without that list the two are the same green run.
//
// [53q] +1 for the TD-02 return-pointer guard, so 125:
//
//   124 ([lc9] baseline with SEAM-02 restored) + 1 (TD-02 return pointer) = 125
//
// It is the SIBLING of the restored SEAM-02 pointer guard, in the mirror direction: SEAM-02 asserts
// lz-tpp points at both neighbours, TD-02 asserts lz-refactor points back at the red step. Carried as
// its own term rather than folded into the +1 above, so each decision stays legible on its own line.
//
// [23.1] +1 for the principle-backing correspondence guard, so 126:
//
//   125 ([53q] baseline) + 1 (correspondence guard) = 126
//
// The tier, source and row guards that moved to the provenance file changed their path, not their
// labels, so they add and retire nothing.
const EXPECTED_CHECKS = 126;
const ROSTER_LABEL = "[2ig] roster integrity: exact emitted-check count";

// Every label the surviving [2ig] round and the [lc9] round ADD, composed exactly as emitted
// (`<filename>: <label>` inside the FILES loop, verbatim for a post-loop block). Hand-maintained
// alongside EXPECTED_CHECKS for the same reason: a short swap that balances the count still fails here.
// The roster label itself is absent from this list -- it has not been emitted yet at the moment it is
// checked.
//
// [lc9] PRUNED to the survivors, and the composition is spelled out because it moved twice: the FOUR
// remaining row-scoped guard labels, plus the EIGHT surviving [lc9] additions (the ninth was the N8
// presence gate, removed with SEAM-02 by the 0.0.3 scope revert), plus the G17 label = 13. Every label
// removed from here is now recorded in RETIRED_LABELS instead, which is what turns a retirement into an
// assertion rather than an absence.
//
// FIVE of these 13 entries are STRING LITERALS, and every one of the five can catch a RENAME: G17's label
// plus the four [lc9] additions. What makes a literal an assertion is that the roster's copy of the text is
// INDEPENDENT of the emission site's. G17's site pushes the BARE_QUALIFIER_LABEL constant while this list
// spells the same text out; each [lc9] site declares its own inline literal, which this list restates
// (prefixed with the FILES entry name for the three emitted inside that loop). Either shape means a rename
// edits ONE side only, so missingNewLabels fires. Listing a CONSTANT closes nothing: the emission site
// pushes the same constant this list would name, so a rename moves both sides together and the leg stays
// green -- a guard that cannot fail. That blind spot is why a guard rename was once invisible to all THREE
// roster legs -- the count nets to zero, the new label is absent from this list, and the old label is
// absent from RETIRED_LABELS -- which is how 59 labels vanished against 58 rostered.
// MEASURED on BOTH literal shapes, because "five catch a rename" is a claim about the [lc9] entries too and
// the G17 proof does not cover them. G17: with its label value changed, the battery exits 0 before this
// entry and 1 after. An [lc9] entry: with the side-qualification guard's own emission-site literal renamed,
// the battery exits 1 and the roster reports `123 checks, equal to the PREDICTED literal; MISSING new
// label(s): SKILL.md: [lc9] side-qualification rule inline in the decision procedure` -- the COUNT leg is blind
// to a rename, exactly as described, and the LITERAL is what fires.
//
// Recorded so the true extent is not lost: the remaining 8 of these 13 entries are rename-BLIND, by TWO
// distinct mechanisms that a single count would flatten. FOUR are PROPERTY-derived -- `TWO_IG_GUARDS.map(...)`
// reads each label off the same guard object that carries it to the report call. FOUR more are
// CONSTANT-derived, listed below through the very constants their own report calls push. Converting them
// needs one rename proof each and is out of scope here.
const NEW_LABELS = [
  ...TWO_IG_GUARDS.map((guard) => guard.label),
  "[wev G17] no bare unqualified contested word in the shipped tree",
  // [lc9] The eight surviving additions, composed EXACTLY as emitted. The FILES loop emits
  // `<entry name>: <label>`, so the two testing-stance labels carry that path segment; a post-loop label
  // is verbatim.
  "testing-stance/message-matrix.md: [lc9] Test Spy named for the record-then-inspect double",
  "testing-stance/message-matrix.md: [lc9] no Mock rule label",
  "testing-stance/functional-core.md: [lc9] no Mock rule label",
  "SKILL.md: [lc9] side-qualification rule inline in the decision procedure",
  RAGGED_TABLE_LABEL,
  LINK_RESOLVES_LABEL,
  TAXONOMY_COPY_LABEL,
  FOWLER_LABEL_LABEL,
  // [23.1] Spelled out, not the constant, so a rename at the emission site fires missingNewLabels.
  "principle-backing.md: [23.1] every recommendation row has a provenance row",
];

const emittedBeforeRoster = emitted;
const missingNewLabels = NEW_LABELS.filter((label) => !emittedLabels.includes(label));
const survivingRetiredLabels = RETIRED_LABELS.filter((label) => emittedLabels.includes(label));
const rosterOk =
  emittedBeforeRoster === EXPECTED_CHECKS &&
  missingNewLabels.length === 0 &&
  survivingRetiredLabels.length === 0;
const rosterDetail = [
  emittedBeforeRoster === EXPECTED_CHECKS
    ? `${emittedBeforeRoster} checks, equal to the PREDICTED literal`
    : `emitted ${emittedBeforeRoster}, PREDICTED ${EXPECTED_CHECKS} -- a guard was dropped or duplicated`,
  missingNewLabels.length === 0
    ? `all ${NEW_LABELS.length} new labels present`
    : `MISSING new label(s): ${missingNewLabels.join("; ")}`,
  survivingRetiredLabels.length === 0
    ? `none of the ${RETIRED_LABELS.length} retired labels survive`
    : `RETIRED label(s) still emitted: ${survivingRetiredLabels.join("; ")}`,
].join("; ");

report(rosterOk, ROSTER_LABEL, rosterDetail);

console.log("");

if (failures === 0) {
  console.log(`SUMMARY: RED-REFS GREEN -- ${filesPresent}/${FILES.length} lz-red surfaces authored (SKILL.md decision procedure + SEL/STR/NAME/ASRT/RTR/VIT/ANTI references) with topics + required ts fences + cross-links, no scaffold leak, no stale Phase-18 markers, the red criterion consistent across every surface that restates it, no ragged pipe table and no dead relative link anywhere in the shipped tree, no per-skill copy of the development-time vocabulary map, SEAM-02 lz-tpp reverse pointers present, TD-02 lz-refactor return pointer to lz-red present, D-05 honesty gate holds`);
  process.exit(0);
}

console.log(`SUMMARY: RED-REFS RED -- ${filesPresent}/${FILES.length} surfaces present, ${failures} check(s) FAILED (instrument-first Phase-18 RED baseline by design pre-content)`);
process.exit(1);
