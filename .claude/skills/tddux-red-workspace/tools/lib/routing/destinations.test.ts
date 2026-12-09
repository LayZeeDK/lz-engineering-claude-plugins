import assert from "node:assert/strict";
import { test } from "node:test";

import { destinationsIn, firstAffirmedIndex, matchesSkillName } from "./destinations.ts";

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

test("null text affirms nothing", () => {
  assert.deepEqual(destinationsIn(null), []);
});

test("matchesSkillName is boundary-anchored on both sides", () => {
  assert.deepEqual(
    [
      matchesSkillName("fixture:tddux-red here", "tddux-red"),
      matchesSkillName("tddux-redux here", "tddux-red"),
      matchesSkillName("xtddux-red", "tddux-red"),
      matchesSkillName("TDDUX-RED", "tddux-red"),
      matchesSkillName("tddux-red", "tddux.red"),
    ],
    [true, false, false, true, false],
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

test("firstAffirmedIndex returns -1 when nothing matches and advances past a zero-width match", () => {
  assert.deepEqual([firstAffirmedIndex("abc", /x/g), firstAffirmedIndex("not x", /(?=x)/g), firstAffirmedIndex("ab", /(?=b)/g)], [-1, -1, 1]);
});

test("firstAffirmedIndex throws on a non-global RegExp instead of looping on a negated first match", () => {
  assert.throws(() => firstAffirmedIndex("not x", /x/), { message: "firstAffirmedIndex needs a global RegExp, got /x/" });
});
