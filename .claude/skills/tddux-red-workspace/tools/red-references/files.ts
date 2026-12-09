// The surface spec table of the reference checker: one entry per tddux-red RED reference plus the SKILL.md router.
//
// topics = content-present patterns, including filename-presence tokens for the required cross-links. Each topic is
// matched PER LINE, so a needle containing a newline can never match; a topic opts into the whole text with
// `wholeText`, which only a needle that must span lines may set, since a whole-text match lets a multi-token needle
// match across a line break.
// requireFence = assert >= 1 tsc-strict ts fence (false for nav-only or prose-only files that carry no example).
// requireNonIgnoreFence = assert >= 1 BARE ts fence (exactly ```ts / ```typescript), which the tsc extractor compiles;
// a ```ts ignore fence does NOT satisfy it.
// atSkillRoot = the file sits at the skill root, not under references/.
// deferral = a must-REMAIN later-phase marker for a co-edited stub. absent = the inverse: FAILS while the pattern is
// still PRESENT on any line; one guard or an array of them, each reported under its own label.
// scaffoldExempt = scaffoldPatterns entries to skip FOR THIS ENTRY ONLY, for a file where one of those words is a
// genuine domain term rather than a draft marker; the shared list is never edited.
// labelPrefix = prepended to the entry's AUTO-GENERATED labels (exists / fence / scaffold), so a wholly new surface
// can be attributed as new work. Unset on every entry, whose reported labels are therefore unchanged.

export interface Topic {
  readonly label: string;
  readonly re: RegExp;
  readonly wholeText?: boolean;
}

export interface LineGuard {
  readonly label: string;
  readonly re: RegExp;
}

export interface FileSpec {
  readonly name: string;
  readonly atSkillRoot?: boolean;
  readonly requireFence?: boolean;
  readonly requireNonIgnoreFence?: boolean;
  readonly topics: readonly Topic[];
  readonly deferral?: LineGuard | null;
  readonly absent?: LineGuard | readonly LineGuard[];
  readonly scaffoldExempt?: readonly RegExp[];
  readonly labelPrefix?: string;
}

export const files: readonly FileSpec[] = [
  {
    name: "three-laws-and-test-selection.md",
    requireFence: true,
    topics: [
      { label: "running test list", re: /test list/i },
      { label: "one small/single step", re: /one (small |single )?step/i },
      { label: "degenerate / starter case", re: /degenerate|starter|empty|zero|null/i },
      { label: "triangulation (test-selection facet)", re: /triangulat/i },
      { label: "tddux-tpp GREEN firewall reference", re: /tddux-tpp/i },
      { label: "Three Laws spine present", re: /three laws|law 1|law 2|law 3/i },
      { label: "classify-first framing", re: /classify/i },
      // Law 2 sizes the TEST; the hand-forward bar is a different question. The two must be disambiguated here as
      // well as in SKILL.md, since this file states Law 2 at length.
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
      { label: "arrange-act-assert", re: /arrange-act-assert/i },
      { label: "given-when-then", re: /given-when-then/i },
      { label: "assert-first", re: /assert-first/i },
      { label: "evident test data", re: /evident (test )?data/i },
      { label: "one concept per test", re: /one concept/i },
      { label: "four pillars", re: /four pillars/i },
      { label: "resistance to refactoring", re: /resistance to refactoring/i },
      { label: "F.I.R.S.T. properties", re: /F\.I\.R\.S\.T\./ },
      { label: "observable behavior", re: /observable behavior/i },
      { label: "communication-based selection", re: /communication-based/i },
      // The assertions slice points at the three stance leaves.
      { label: "links functional-core.md", re: /functional-core\.md/ },
      { label: "links message-matrix.md", re: /message-matrix\.md/ },
      { label: "links seams-and-legacy.md", re: /seams-and-legacy\.md/ },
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
      // Requires the SECTION HEADING that carries the guidance, not a generic word pair anywhere on a line; the file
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
    // The label word `Mock rule` heads bullets whose own bodies say "double", the umbrella term. A Mock Object is the
    // one kind of double that carries the expectation itself, so labelling a no-double rule after it names the wrong
    // artifact. Same needle on message-matrix.md; each file is reported on its own.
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
      // The outgoing-command example records a call and inspects it afterwards, which is a Test Spy; a Mock Object
      // carries the expectation itself. The needle requires the recording behaviour WITH the name, so a mention with
      // the semantics stripped fails. Whole-text with a bounded window, because the pairing wraps at both live sites
      // and a per-line needle over a wrapped phrase can never match.
      {
        label: "[lc9] Test Spy named for the record-then-inspect double",
        re: /test spy\b[\s\S]{0,80}record/i,
        wholeText: true,
      },
    ],
    deferral: null,
    absent: { label: "[lc9] no Mock rule label", re: /Mock rule/i },
  },
  {
    name: "testing-stance/seams-and-legacy.md",
    requireFence: false,
    topics: [
      { label: "seam", re: /\bseam/i },
      { label: "characterization", re: /characterization/i },
      { label: "sequencing", re: /sequenc/i },
      // Cross-linked, not copied.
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
      { label: "advanced red pointer", re: /expectTypeOf|fast-check/ },
      { label: "cross-ref anti-patterns.md", re: /anti-patterns\.md/ },
      { label: "cross-ref message-matrix.md", re: /message-matrix\.md/ },
      // Ties the red-bar mechanic to the fail-for-the-right-reason procedure step.
      { label: "fail-for-the-right-reason procedure step", re: /procedure step|law-02|law 2/i },
      // The criterion restated on the mechanics surface: `collection` is the measured boundary (only a missing MODULE
      // fails at collection); the not-implemented throw is a valid-but-blunter red.
      { label: "[j9m] collection vs act-line failure", re: /collection/i },
      { label: "[j9m] not-implemented throw is a valid red", re: /not-implemented|not implemented/i },
    ],
    absent: [
      { label: "no stale deferral marker", re: /Phase 18/i },
      // Measured false on the pinned toolchain (vitest 4.1.10, tsc 6.0.3): a missing named export and a bare
      // undeclared identifier both throw AT THE ACT LINE, so the body did run.
      { label: "[j9m] no false never-reached-the-assertion claim", re: /never reached its assertion/i },
      // An unresolved name is not a broken harness; that verdict is reserved for collection.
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
      // The false-green recognizer must acknowledge the characterization exception, or the skill's own legacy stance
      // is condemned by its own gate (a pin is green by construction).
      { label: "[j9m] false-green carve-out names characterization", re: /characterization/i },
    ],
    deferral: null,
    // The fail-for-the-right-reason procedure ships, so a marker deferring it to a later phase is wrong. The needle is
    // `/later phase/i`, not `/in a later phase/i`: absent guards run PER LINE, and the live marker wrapped between "in
    // a" and "later phase", so the longer phrase could never match.
    absent: { label: "[j9m] no stale later-phase marker", re: /later phase/i },
  },
  {
    name: "SKILL.md",
    atSkillRoot: true,
    requireNonIgnoreFence: true,
    topics: [
      { label: "classify-first", re: /classify/i },
      { label: "Three Laws spine", re: /three laws|law 1|law 2|law 3/i },
      // Requires a NUMBERED step that routes the stance, which is what "stance routing step" asserts.
      { label: "stance routing step", re: /^\d+\.\s.*\broute\b.*\bstance\b/i },
      { label: "house test idiom", re: /house .*idiom|test idiom|idiom/i },
      { label: "natural-language override", re: /override|plain language|stance preference/i },
      { label: "fail for the right reason", re: /right reason|AssertionError/ },
      { label: "forward tddux-tpp handoff", re: /tddux-tpp/i },
      // The four-tier red hierarchy on the router: an assertion failure is the SHARPEST red, a not-implemented throw
      // a valid but BLUNTER one, a collection or build failure a PREREQUISITE to clear rather than the red you hand
      // forward, and the CHARACTERIZATION test is exempt from the false-green rule because it is green by
      // construction.
      { label: "[j9m] valid but blunter red", re: /blunter/i },
      { label: "[j9m] prerequisite to clear", re: /prerequisite/i },
      { label: "[j9m] characterization carve-out", re: /characterization/i },
      // The side-qualification rule must live IN the decision procedure, not in an appendix, so the phrase must occur
      // BEFORE the `## Reference material` heading that closes the procedure. A file-wide needle would be satisfied by
      // the appendix placement this label says is wrong.
      {
        label: "[lc9] side-qualification rule inline in the decision procedure",
        re: /which side they mean[\s\S]*?\n## Reference material/i,
        wholeText: true,
      },
    ],
    absent: [
      { label: "no stale deferral marker", re: /Phase 18/i },
      // The trailing clause of the fenced comment that denied what step 5 sanctions. The correct sibling clause in the
      // prose lead-in, about a compile error, differs by two words and is deliberately NOT caught.
      { label: "[wev G14] worked example does not deny the not-implemented throw", re: /not a missing symbol/i },
      // The exact bare return statement of the example's wrong body, semicolon included: a real implementation begins
      // with the same two words followed by an operator, and must not trip the guard.
      { label: "[wev G15] worked-example body is not the identity return", re: /^\s*return total;\s*$/ },
    ],
  },
];
