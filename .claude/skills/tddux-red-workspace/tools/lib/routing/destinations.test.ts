import assert from "node:assert/strict";
import { test } from "node:test";

import { destinationsIn, firstAffirmedIndex } from "./destinations.ts";

test("a word-bounded slug is affirmed", () => {
  assert.deepEqual(destinationsIn("that is tddux-refactor"), ["tddux-refactor"]);
});

test("a longer word is NOT a slug match", () => {
  assert.deepEqual(destinationsIn("that is tddux-redux, not a skill"), []);
});

test("an exclusion clause is not a destination", () => {
  assert.deepEqual(destinationsIn("Do NOT use tddux-tpp for this."), []);
});

test("order is first-affirmed-occurrence order", () => {
  assert.deepEqual(destinationsIn("hand to tddux-red first, then tddux-tpp"), ["tddux-red", "tddux-tpp"]);
  assert.deepEqual(destinationsIn("tddux-refactor after tddux-tpp after tddux-red"), ["tddux-refactor", "tddux-tpp", "tddux-red"]);
});

test("SELF-REFERENCE is deliberately NOT resolved (house form parses to zero destinations)", () => {
  assert.deepEqual([destinationsIn("continue here (the refactor step)"), destinationsIn("that is this skill's work")], [[], []]);
});

test("empty text affirms nothing", () => {
  assert.deepEqual(destinationsIn(""), []);
});

test('a slug is boundary-anchored on both sides and matched case-insensitively', () => {
  assert.deepEqual(
    ['fixture:tddux-red here', 'tddux-redux here', 'xtddux-red', 'tddux-red9', '-tddux-red', 'tddux-red-extra', 'TDDUX-RED'].map(destinationsIn),
    [['tddux-red'], [], [], [], [], [], ['tddux-red']],
  );
});

test("a negation after the name, inside the same clause, makes it no destination", () => {
  assert.deepEqual([destinationsIn("tddux-tpp does not own it"), destinationsIn("tddux-tpp, which does not own it")], [[], ["tddux-tpp"]]);
});

test("a negation before a contrast word does not reach a name after it", () => {
  assert.deepEqual(destinationsIn("not this one but tddux-red takes it"), ["tddux-red"]);
});

test("a negation after a conjunction does not reach back to the name", () => {
  assert.deepEqual(destinationsIn("tddux-red and not the others"), ["tddux-red"]);
});

test("a hedged guess retracted in the same sentence is no destination", () => {
  assert.deepEqual(
    [
      destinationsIn("You might think tddux-red, but in fact it waits."),
      destinationsIn("You might think tddux-red owns it."),
      destinationsIn("Route to tddux-red, but in fact it waits."),
      destinationsIn("At first glance tddux-tpp, actually it waits."),
    ],
    [[], ["tddux-red"], ["tddux-red"], []],
  );
});

test("the hedge and its retraction are read within one sentence only", () => {
  assert.deepEqual(destinationsIn("You might think so. tddux-red, but in fact it waits."), ["tddux-red"]);
  assert.deepEqual(destinationsIn("Initially tddux-red. In fact it waits."), ["tddux-red"]);
});

test("each listed negation word negates", () => {
  const words = ["not", "no", "never", "neither", "nor", "without", "isn't", "aren't", "wasn't", "weren't", "doesn't", "don't", "didn't", "cannot"];

  assert.deepEqual(
    words.filter((word) => destinationsIn(`${word} tddux-red`).length > 0),
    [],
  );
});

test("each listed hedge, with a retraction, hides the name", () => {
  const hedges = ["might guess", "may assume", "could suppose", "would expect", "might imagine", "may say", "could be tempted", "at first", "at first blush", "initially", "naively", "on first read", "tempting to say"];

  assert.deepEqual(
    hedges.filter((hedge) => destinationsIn(`${hedge} tddux-red, however it waits`).length > 0),
    [],
  );
});

test("a later affirmed occurrence counts when the first one is negated", () => {
  assert.deepEqual(destinationsIn("not tddux-red here. tddux-tpp and then tddux-red."), ["tddux-tpp", "tddux-red"]);
});

test("firstAffirmedIndex returns undefined when nothing is affirmed and advances past a zero-width match", () => {
  assert.deepEqual([firstAffirmedIndex("abc", /x/g), firstAffirmedIndex("not x", /(?=x)/g), firstAffirmedIndex("ab", /(?=b)/g)], [undefined, undefined, 1]);
});

test('a contrast word ends the negated part of the clause before a name', () => {
  assert.deepEqual([destinationsIn('not tddux-tpp but tddux-red'), destinationsIn('never tddux-tpp yet tddux-red')], [['tddux-red'], ['tddux-red']]);
});

test('a boundary word ends the clause after a name', () => {
  assert.deepEqual(
    ['tddux-red plus no extras', 'tddux-red because tddux-tpp cannot'].map(destinationsIn),
    [['tddux-red'], ['tddux-red']],
  );
});

test('punctuation ends a clause in both directions', () => {
  assert.deepEqual(['No. tddux-red owns it.', 'tddux-red; no doubt.', 'no\ntddux-red', 'no: tddux-red', 'no! tddux-red', 'no? tddux-red'].map(destinationsIn), [
    ['tddux-red'],
    ['tddux-red'],
    ['tddux-red'],
    ['tddux-red'],
    ['tddux-red'],
    ['tddux-red'],
  ]);
});

test('a negation counts only inside the clause: after the last mark and contrast word before a name, before the first mark after it', () => {
  assert.deepEqual(['a, no x, tddux-red', 'never x but not y yet tddux-red', 'tddux-red, x; not y'].map(destinationsIn), [['tddux-red'], ['tddux-red'], ['tddux-red']]);
});

test('a hedge counts only in the sentence of the name, and so does the contrast that takes it back', () => {
  assert.deepEqual(
    ['Fine. You might think tddux-tpp, but actually tddux-red.', 'You might think tddux-tpp. Really.', 'You might think tddux-tpp! Really.', 'You might think tddux-tpp? Really.'].map(destinationsIn),
    [['tddux-red'], ['tddux-tpp'], ['tddux-tpp'], ['tddux-tpp']],
  );
});

test('every hedge and contrast phrase allows more than one space between its words', () => {
  assert.deepEqual(
    [
      'You might  think tddux-tpp, but actually it is tddux-red.',
      'You might be  tempted by tddux-tpp, but actually it is tddux-red.',
      'At  first tddux-tpp, but actually it is tddux-red.',
      'On  first  read tddux-tpp, but actually it is tddux-red.',
      'It is tempting  to  say tddux-tpp, but actually it is tddux-red.',
      'Initially tddux-tpp, in  fact tddux-red.',
    ].map(destinationsIn),
    [['tddux-red'], ['tddux-red'], ['tddux-red'], ['tddux-red'], ['tddux-red'], ['tddux-red']],
  );
});

// 50,000 characters with no mark and no contrast word: each clause and sentence reader takes well under a
// millisecond when it reads from the start of the text, and seconds when it retries from every position.
test("a long answer with no punctuation is read in linear time", () => {
  const started = performance.now();
  const destinations = destinationsIn(`${"word ".repeat(10_000)}tddux-red`);

  assert.deepEqual([destinations, performance.now() - started < 500], [["tddux-red"], true]);
});

test("firstAffirmedIndex throws on a non-global RegExp instead of looping on a negated first match", () => {
  assert.throws(() => firstAffirmedIndex("not x", /x/), { message: "firstAffirmedIndex needs a global RegExp, got /x/" });
});
