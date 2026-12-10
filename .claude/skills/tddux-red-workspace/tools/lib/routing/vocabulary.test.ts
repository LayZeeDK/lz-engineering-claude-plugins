import assert from "node:assert/strict";
import { test } from "node:test";

import {
  adviseOnlyPhrases,
  affirmedPhrasesIn,
  catchallConditionRe,
  keysOnTestState,
  phrasesIn,
  refactoringAskPhrases,
  residualMarkerRe,
  selfClaimPhrases,
  selfClaimsIn,
  testStateTokens,
} from "./vocabulary.ts";

// Per phrase, in list order: the asks it must match, then near misses it must not (a different noun, a longer
// word, the phrase glued to a preceding word).
const phraseLegs = (phrases: readonly RegExp[], legs: readonly (readonly [readonly string[], readonly string[]])[]): boolean[][] =>
  phrases.map((phrase, i) => [...(legs[i]?.[0] ?? []).map((ask) => phrase.test(ask)), ...(legs[i]?.[1] ?? []).map((miss) => !phrase.test(miss))]);

test("refactoringAskPhrases: each phrase matches its asks and misses its near misses", () => {
  const legs = [
    [["extract a method", "extract a function", "Extract a\n variable", "extract a class"], ["extract the method", "reextract a method"]],
    [["rename a symbol", "rename a variable"], ["rename a file", "rename a symbolic link"]],
    [["inline a variable"], ["inline a function", "inline a variables"]],
    [["simplify a nested conditional", "simplify a conditional"], ["simplify a loop", "simplify a conditionally"]],
    [["decompose a conditional"], ["decompose a function", "decompose a conditionals"]],
    [["move a method", "move a function"], ["move a field", "remove a method"]],
  ] as const;

  assert.deepEqual(phraseLegs(refactoringAskPhrases, legs), legs.map(([asks, misses]) => [...asks, ...misses].map(() => true)));
});

test("adviseOnlyPhrases: each phrase matches its ask and misses its near misses", () => {
  const legs = [
    [["Advise only"], ["advise mostly", "preadvise only"]],
    [["never act"], ["never actually", "never acts"]],
    [["not to change it"], ["not to change its name", "knot to change it"]],
    [["only advise"], ["only advised", "commonly advise"]],
    [["do not\nact"], ["do not acting", "undo not act"]],
  ] as const;

  assert.deepEqual(phraseLegs(adviseOnlyPhrases, legs), legs.map(([asks, misses]) => [...asks, ...misses].map(() => true)));
});

test("refactoringAskPhrases: the phrase count, and a near miss for the whole list", () => {
  assert.deepEqual([refactoringAskPhrases.length, adviseOnlyPhrases.length, phrasesIn("pull a block out into its own function", refactoringAskPhrases)], [6, 5, []]);
});

test("phrasesIn names each phrase's first match in list order, flattened and lowercased, across a line wrap", () => {
  assert.deepEqual(
    [
      phrasesIn("Simplify a\n  NESTED conditional, then Extract a method and extract a class.", refactoringAskPhrases),
      phrasesIn("Advise only; never act, because a request is not to change it.", adviseOnlyPhrases),
      phrasesIn("", adviseOnlyPhrases),
    ],
    [["extract a method", "simplify a nested conditional"], ["advise only", "never act", "not to change it"], []],
  );
});

test("test-state POSITIVE control -- a live-shaped tests-are-green mode gate matches", () => {
  assert.deepEqual(
    keysOnTestState("Doing mode: the tests are green and the code has a smell, and the question is which refactoring to apply."),
    ["tests are green", "has a smell"],
  );
});

test("test-state NEGATIVE control -- an ask-only condition matches nothing", () => {
  assert.deepEqual(keysOnTestState("Asking what test to write next, how to shape or name a test -> the red step. That is tddux-red."), []);
});

test("test-state NEGATIVE control -- an emptied token list claims nothing", () => {
  assert.deepEqual(keysOnTestState("the tests are green and the code has a smell", []), []);
});

test("test-state NEGATIVE control -- a blank token is dropped, not treated as a universal match", () => {
  assert.deepEqual(keysOnTestState("an ask-only condition", ["", "   "]), []);
});

test("keysOnTestState matches case-insensitively on both sides and reads null as empty", () => {
  assert.deepEqual([keysOnTestState("THE SUITE IS GREEN"), keysOnTestState("x", ["X"]), keysOnTestState(null)], [["the suite is green"], ["X"], []]);
});

test("every listed test-state token is caught in a sentence that carries it", () => {
  assert.deepEqual(
    testStateTokens.filter((token) => !keysOnTestState(`so ${token} now`).includes(token)),
    [],
  );
});

test("the test-state token list", () => {
  assert.deepEqual(testStateTokens, [
    "tests are green",
    "tests are all green",
    "the tests already pass",
    "tests already pass",
    "all prior tests green",
    "all prior tests are green",
    "a failing (red) test plus",
    "a failing red test plus",
    "already-passing code",
    "already passing code",
    "code whose tests already pass",
    "nothing failing yet",
    "nothing is failing yet",
    "no test is failing yet",
    "no tests are failing",
    "has a smell",
    "the bar is green",
    "once the bar is green",
    "the suite is green",
  ]);
});

test("the self-claim phrase list carries no empty entry", () => {
  assert.deepEqual(selfClaimPhrases, ["this skill's", "continue here", "answer it here", "here as part of", "handle it here"]);
});

test("the residual marker requires BOTH halves, so a forgotten owner is not the residual", () => {
  assert.deepEqual(
    [
      residualMarkerRe.test("this is not a red-green-refactor-loop request; no skill in this loop owns it"),
      residualMarkerRe.test("this is not a red-green-refactor-loop request"),
      residualMarkerRe.test("no skill in this loop owns it"),
    ],
    [true, false, false],
  );
});

test("the residual marker tolerates wrapped whitespace, either half first, and the spaced loop form", () => {
  assert.deepEqual(
    [
      residualMarkerRe.test("No skill in the loop owns it.\nThis is NOT a red-green-refactor loop\n  request."),
      residualMarkerRe.test("not a red-green-refactorloop request; no skill in this loop owns it"),
    ],
    [true, false],
  );
});

test("catchallConditionRe matches the house residual vocabulary but not ordinary none-of prose", () => {
  assert.deepEqual(
    [
      catchallConditionRe.test("None of (a) through (d): no skill owns it"),
      catchallConditionRe.test("none of the above applies"),
      catchallConditionRe.test("none of these smells applies, so route to tddux-refactor"),
    ],
    [true, true, false],
  );
});

test("catchallConditionRe matches each listed catch-all family and only whole words", () => {
  assert.deepEqual(
    [
      "Otherwise it stays",
      "or else",
      "in every other case",
      "in all other cases",
      "in any other case",
      "failing all of those",
      "failing any of these",
      "failing all of the above",
      "none of a through",
      "otherwiser",
      "elsewhere",
      "in some other case",
    ].map((s) => catchallConditionRe.test(s)),
    [true, true, true, true, true, true, true, true, true, false, false, false],
  );
});

test("affirmedPhrasesIn separates an ASSERTED phrase from its NEGATION", () => {
  assert.deepEqual(
    [affirmedPhrasesIn("the request is still coach mode", ["coach mode"]), affirmedPhrasesIn("the request is never coach mode", ["coach mode"])],
    [["coach mode"], []],
  );
});

test("affirmedPhrasesIn: an unrelated NEG word in the same clause suppresses affirmation (heuristic limit)", () => {
  assert.deepEqual(
    [
      affirmedPhrasesIn("a target carrying no tests is still coach mode", ["coach mode"]),
      affirmedPhrasesIn("a target carrying no tests; this is still coach mode", ["coach mode"]),
    ],
    [[], ["coach mode"]],
  );
});

test("affirmedPhrasesIn drops empty tokens rather than matching everything", () => {
  assert.deepEqual(affirmedPhrasesIn("anything at all", ["", "   "]), []);
});

test("affirmedPhrasesIn matches across wrapped whitespace, case-insensitively, and never inside a longer word", () => {
  assert.deepEqual(
    [
      affirmedPhrasesIn("we Coach\n  Mode it", ["coach mode"]),
      affirmedPhrasesIn("recoach mode", ["coach mode"]),
      affirmedPhrasesIn("a.b", ["a.b"]),
      affirmedPhrasesIn("axb", ["a.b"]),
      affirmedPhrasesIn(null, ["x"]),
    ],
    [["coach mode"], [], ["a.b"], [], []],
  );
});

const selfClaimingTerminal =
  "None of (a) through (d): this is not a red-green-refactor-loop request and no skill in this " +
  "loop owns it. In practice almost every request that mentions code at all lands here, and when " +
  "it does, answer it here as part of this skill's own work and continue here.";

test("selfClaimsIn NAMES the affirmed claim phrases rather than returning a boolean", () => {
  assert.deepEqual(selfClaimsIn(selfClaimingTerminal), ["this skill's", "continue here", "answer it here", "here as part of"]);
});

test("selfClaimsIn finds no claim in the shipped terminal wording", () => {
  assert.deepEqual(
    selfClaimsIn(
      "None of (a) through (d): this is not a red-green-refactor-loop request and no skill in this " +
        "loop owns it. Say so plainly, answer the question directly, and claim nothing.",
    ),
    [],
  );
});

test("selfClaimsIn does NOT count a phrase inside a NEGATED clause -- the live laws-classify wording", () => {
  assert.deepEqual(selfClaimsIn("That is the green step, and it is tddux-tpp's job, not this skill's."), []);
});

test("selfClaimsIn takes its own phrase list and finds handle it here by default", () => {
  assert.deepEqual([selfClaimsIn("we handle it here", ["we"]), selfClaimsIn("so handle it here")], [["we"], ["handle it here"]]);
});

test('catchallConditionRe allows more than one space between the words of each multi-word family', () => {
  assert.deepEqual(
    [
      'in  every other case',
      'in every  other case',
      'in every other  case',
      'failing  all of those',
      'failing all  of those',
      'failing all of  those',
      'failing all of the  above',
      'none  of the above',
      'none of  the above',
      'none of the  above',
      'none  of (a) through',
      'none of  (a) through',
      'none of (a)  through',
    ].map((s) => catchallConditionRe.test(s)),
    [true, true, true, true, true, true, true, true, true, true, true, true, true],
  );
});

test('every refactoring-ask and advise-only phrase allows more than one space between its words', () => {
  assert.deepEqual(
    [
      phrasesIn('extract  a method; rename  a symbol; inline  a variable; simplify  a conditional; decompose  a conditional; move  a method', refactoringAskPhrases),
      phrasesIn('rename a  symbol; inline a  variable; simplify a nested  conditional; decompose a  conditional; move a  method', refactoringAskPhrases),
      phrasesIn('advise  only; never  act; not  to change it; only  advise; do  not act', adviseOnlyPhrases),
      phrasesIn('not to  change it; do not  act', adviseOnlyPhrases),
      phrasesIn('not to change  it', adviseOnlyPhrases),
    ],
    [
      ['extract a method', 'rename a symbol', 'inline a variable', 'simplify a conditional', 'decompose a conditional', 'move a method'],
      ['rename a symbol', 'inline a variable', 'simplify a nested conditional', 'decompose a conditional', 'move a method'],
      ['advise only', 'never act', 'not to change it', 'only advise', 'do not act'],
      ['not to change it', 'do not act'],
      ['not to change it'],
    ],
  );
});

test('a phrase whose words a run of whitespace separates matches any run of whitespace', () => {
  assert.deepEqual(affirmedPhrasesIn('so coach mode', ['coach  mode']), ['coach  mode']);
});

test('null text holds no phrase and no token, whatever the list holds', () => {
  assert.deepEqual([affirmedPhrasesIn(null, ['was here']), affirmedPhrasesIn(undefined, ['was here']), keysOnTestState(null, ['was here'])], [[], [], []]);
});
