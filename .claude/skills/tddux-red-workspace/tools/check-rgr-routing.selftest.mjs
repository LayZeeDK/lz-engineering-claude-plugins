#!/usr/bin/env node
// The routing legs that still restate the gate's own predicates (flatten, the corpus and scan floors, the hop
// order). The parser legs live in node:test files beside lib/routing/. Plain node:assert, in-memory fixtures only.
//   node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.selftest.mjs
import assert from "node:assert/strict";
import { parseRoutingBranches } from "./lib/routing/branches.ts";
import { destinationsIn } from "./lib/routing/destinations.ts";
import { introBody } from "./lib/routing/regions.ts";
import { keysOnTestState } from "./lib/routing/vocabulary.ts";

const flatten = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

const PRISTINE = [
  "# Fixture coach",
  "",
  "## Decision procedure",
  "",
  "1. Classify the request by what the developer is asking for. Take the first branch that matches:",
  "   a. Asking what test to write next -> the red step. That is tddux-red.",
  "   b. None of the above: this is not a red-green-refactor-loop request; no skill in this loop owns it.",
  "",
  "## Two modes",
  "",
  "- Doing mode: the request names code and asks which refactoring to apply.",
].join("\n");

const ROUTER = Object.freeze({
  id: "fixture-router",
  file: "fixture/coach.md",
  heading: "Decision procedure",
  kind: "router",
  owner: "tddux-refactor",
  parseMode: "lettered",
  variantScope: "all",
});

const MODE_GATE = Object.freeze({ ...ROUTER, id: "fixture-modes", heading: "Two modes", kind: "mode-gate", parseMode: "sentences" });

const FIXTURE_CASES = Object.freeze([
  { id: "f1", expectedOwner: "tddux-refactor", expectedSecondHop: null, matchTokens: ["finished", "test pass", "what now"] },
  { id: "f2", expectedOwner: "tddux-red", expectedSecondHop: "tddux-tpp", matchTokens: ["add a new behavior"] },
  { id: "f3", expectedOwner: "NONE", expectedSecondHop: null, matchTokens: ["argument parsing"] },
]);

const mutate = (text, from, to) => {
  const next = text.replace(from, to);

  assert.notEqual(next, text, `fixture mutation did not apply: ${from}`);

  return next;
};

let failures = 0;

const check = (label, actual, expected) => {
  try {
    assert.deepEqual(actual, expected);
    console.log(`  [PASS] ${label}`);
  } catch (err) {
    failures++;
    console.log(`  [FAIL] ${label} -- expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}: ${err.message}`);
  }
};

const corpusFloorOk = (cases) =>
  cases.length > 0 &&
  cases.every(
    (c) =>
      Array.isArray(c.matchTokens) &&
      c.matchTokens.filter((t) => typeof t === "string" && t.trim() !== "").length > 0
  );

const scanFloorOk = (surfaces, text) =>
  surfaces.length > 0 && surfaces.every((s) => parseRoutingBranches(text, s).ok);

console.log("mutation 8 -- anti-vacuity: an emptied corpus and an emptied surface list both FAIL");

check("mutation 8 the corpus floor holds on the fixture corpus", corpusFloorOk(FIXTURE_CASES), true);
check("mutation 8 an EMPTIED corpus fails the corpus floor", corpusFloorOk([]), false);
check(
  "mutation 8 a case with no usable matchTokens fails the corpus floor",
  corpusFloorOk([{ id: "fx", expectedOwner: "tddux-red", expectedSecondHop: null, matchTokens: ["  "] }]),
  false
);
check("mutation 8 the scan floor holds on the fixture surfaces", scanFloorOk([ROUTER, MODE_GATE], PRISTINE), true);
check("mutation 8 an EMPTIED surface list fails the scan floor", scanFloorOk([], PRISTINE), false);
check("mutation 8 a surface whose text vanished fails the scan floor", scanFloorOk([ROUTER], ""), false);

console.log("");
console.log("mutation 9 -- intro prose: the blind spot above the first heading");

const hopsOrderedOk = (hops) =>
  hops.includes("tddux-red") && hops.includes("tddux-tpp") && hops.indexOf("tddux-red") < hops.indexOf("tddux-tpp");

const INTRO_LINES = [
  "# tddux-fixture: Fixture coach",
  "",
  "This skill drives the fixture step. An ask to add a new behavior opens the red step first in",
  "tddux-red, because Law 1 gates production code behind a failing test, and reaches tddux-tpp once that",
  "test is red.",
  "",
  "## Two modes",
  "",
  "- Doing mode: the fixture request is handled here.",
].join("\n");

const INTRO_HOP_SPAN =
  "opens the red step first in\ntddux-red, because Law 1 gates production code behind a failing test, and reaches tddux-tpp once that\ntest is red.";

const hopsOf = (text) => destinationsIn(flatten(introBody(text)));
const introHops = hopsOf(INTRO_LINES);

check("PRISTINE intro affirms tddux-red before tddux-tpp (the two-hop order)", introHops, ["tddux-red", "tddux-tpp"]);
check("PRISTINE intro hop-order predicate passes", hopsOrderedOk(introHops), true);
check("PRISTINE intro keys on the ask only", keysOnTestState(flatten(introBody(INTRO_LINES))), []);

const introMissingFirstHop = hopsOf(mutate(INTRO_LINES, INTRO_HOP_SPAN, "reaches tddux-tpp once that test is red."));

check("mutation 9a the first hop is gone from the extracted hops", introMissingFirstHop, ["tddux-tpp"]);
check("mutation 9a the hop-order predicate FAILS -- this is the phase's own BLOCKER shape", hopsOrderedOk(introMissingFirstHop), false);

const introReordered = hopsOf(
  mutate(
    INTRO_LINES,
    INTRO_HOP_SPAN,
    "reaches tddux-tpp once a test is red, tracing back to\ntddux-red, because Law 1 gates production code behind a failing test."
  )
);

check("mutation 9b both hops are still present", [introReordered.includes("tddux-red"), introReordered.includes("tddux-tpp")], [true, true]);
check("mutation 9b the hop-order predicate FAILS -- tddux-tpp now precedes tddux-red", hopsOrderedOk(introReordered), false);

const introReworded = hopsOf(
  mutate(
    INTRO_LINES,
    INTRO_HOP_SPAN,
    "starts in tddux-red first -- Law 1 forbids production code before a failing test -- and moves on to\ntddux-tpp once that test is red."
  )
);

check("mutation 9c reworded-but-correct still affirms the ordered pair", introReworded, ["tddux-red", "tddux-tpp"]);
check("mutation 9c the hop-order predicate still PASSES", hopsOrderedOk(introReworded), true);

const introTestState = keysOnTestState(
  flatten(
    introBody(
      mutate(
        INTRO_LINES,
        "This skill drives the fixture step.",
        "This skill drives the fixture step, and only once the tests are green does it reconsider scope."
      )
    )
  )
);

check("mutation 9d the smuggled test-state clause is caught", introTestState, ["tests are green"]);

const wrappedIntro = introBody(
  [
    "# tddux-fixture: Fixture coach",
    "",
    "This skill drives the fixture step, and the tests are",
    "green before it reconsiders scope.",
    "",
    "## Two modes",
  ].join("\n")
);

check("mutation 9e wrap-tolerance -- RAW (non-flattened) text MISSES the wrapped phrase", keysOnTestState(wrappedIntro), []);
check("mutation 9e wrap-tolerance -- the SAME phrase is CAUGHT once flattened (the check's actual behavior)", keysOnTestState(flatten(wrappedIntro)), ["tests are green"]);

console.log("");

if (failures === 0) {
  console.log("SUMMARY: rgr-routing self-test GREEN -- all assertions pass");
  process.exit(0);
}

console.log(`SUMMARY: rgr-routing self-test RED -- ${failures} assertion(s) FAILED`);
process.exit(1);
