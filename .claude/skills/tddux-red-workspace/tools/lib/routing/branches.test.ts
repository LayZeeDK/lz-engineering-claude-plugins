import assert from "node:assert/strict";
import { test } from "node:test";

import { parseRoutingBranches } from "./branches.ts";
import { isDeclaredResidual, type RoutingCase, routesCase } from "./case-routing.ts";
import type { RoutingSurface } from "./surfaces.ts";

// A synthetic coach document in the target shape: disjoint lettered branches naming one owner each, an ordered
// two-hop branch, and a terminal that claims nothing and says so; the mode gate below keys on the ask only.
const pristine = [
  "# Fixture coach",
  "",
  "## Decision procedure",
  "",
  "1. Classify the request by what the developer is asking for. Take the first branch that matches:",
  "   a. Asking what test to write next, how to shape or name a test, or whether a test is a good",
  "      test -> the red step. That is tddux-red.",
  "   b. Asking to make a failing test pass, or to add a new behavior -> the red step FIRST, so that",
  "      is tddux-red, and once a red test is in play the green step is tddux-tpp.",
  "   c. Just finished making a test pass and asking what now, or asking to clean up or tidy code",
  "      including a test file without changing what it does -> the refactor step. That is",
  "      tddux-refactor.",
  "   d. None of the above: this is not a red-green-refactor-loop request. Say so and answer it",
  "      directly; no skill in this loop owns it.",
  "2. Recognize the smell. Read the fixture leaf; do not restate its content here.",
  "",
  "## Two modes",
  "",
  "- Doing mode: the request names code and asks which refactoring to apply. Present it via the",
  "  decision procedure above.",
  "- Explain mode: the request asks to explain a refactoring, a smell, or a principle. Answer from",
  "  the fixture reference leaf; do not restate its content here.",
  "",
  "## Sources",
  "",
  "- Fixture source row, present so the section split has a level-2 heading to stop at.",
].join("\n");

const router: RoutingSurface = {
  id: "fixture-router",
  file: "fixture/coach.md",
  heading: "Decision procedure",
  kind: "router",
  owner: "tddux-refactor",
  parseMode: "lettered",
  variantScope: "all",
};

const modeGate: RoutingSurface = { ...router, id: "fixture-modes", heading: "Two modes", kind: "mode-gate", parseMode: "sentences" };

const postGreen: RoutingCase = { id: "f1", expectedOwner: "tddux-refactor", expectedSecondHop: null, matchTokens: ["finished", "test pass", "what now"] };
const twoHop: RoutingCase = { id: "f2", expectedOwner: "tddux-red", expectedSecondHop: "tddux-tpp", matchTokens: ["add a new behavior"] };
const noOwner: RoutingCase = { id: "f3", expectedOwner: "NONE", expectedSecondHop: null, matchTokens: ["argument parsing"] };
const fixtureCases = [postGreen, twoHop, noOwner];

// A mutation that does not apply throws, so a check expecting FAIL never runs on pristine text by accident.
const mutate = (text: string, from: string, to: string): string => {
  const next = text.replace(from, to);

  assert.notEqual(next, text, `fixture mutation did not apply: ${from}`);

  return next;
};

const dropLine = (text: string, marker: string): string => {
  const lines = text.split("\n");
  const kept = lines.filter((line) => !line.includes(marker));

  assert.notEqual(kept.length, lines.length, `fixture line drop did not apply: ${marker}`);

  return kept.join("\n");
};

// The bare word-boundary presence test the old guard used, kept as the measurement of what it cannot see.
const oldNeedle = (text: string): boolean => /\btddux-red\b/.test(text);

const branchesOf = (text: string, surface: RoutingSurface = router) => parseRoutingBranches(text, surface).branches;
const uncovered = (text: string): string[] => fixtureCases.filter((c) => !routesCase(branchesOf(text), c).ok).map((c) => c.id);

const m1 = dropLine(
  mutate(pristine, "   d. None of the above: this is not a red-green-refactor-loop request. Say so and answer it", "   d. Otherwise the request stays here, and that is tddux-refactor."),
  "no skill in this loop owns it",
);
const m2 = dropLine(dropLine(dropLine(pristine, "c. Just finished making a test pass"), "including a test file without changing what it does"), "      tddux-refactor.");
const m4 = mutate(pristine, "## Decision procedure", "## Routing procedure");

test("PRISTINE router parses ok", () => {
  assert.deepEqual(parseRoutingBranches(pristine, router).ok, true);
});

test('a parse that succeeds carries no failure reason', () => {
  assert.equal(parseRoutingBranches(pristine, router).why, '');
});

test("PRISTINE router yields the four lettered branches", () => {
  assert.deepEqual(branchesOf(pristine).map((b) => b.branchId), ["1a", "1b", "1c", "1d"]);
});

test("PRISTINE every branch either names a destination or IS the declared residual", () => {
  assert.equal(branchesOf(pristine).every((b) => b.destinations.length > 0 || isDeclaredResidual(b)), true);
});

test("PRISTINE no branch is a bare catch-all", () => {
  assert.deepEqual(branchesOf(pristine).filter((b) => b.isBareCatchAll).map((b) => b.branchId), []);
});

test("PRISTINE no branch keys on test state", () => {
  assert.deepEqual(branchesOf(pristine).filter((b) => b.keysOnTestState.length > 0).map((b) => b.branchId), []);
});

test("PRISTINE the two-hop branch destinations are the ORDERED pair", () => {
  assert.deepEqual(branchesOf(pristine)[1]?.destinations, ["tddux-red", "tddux-tpp"]);
});

test("PRISTINE the residual terminal claims nothing", () => {
  assert.deepEqual(branchesOf(pristine)[3]?.destinations, []);
});

test("PRISTINE the residual terminal carries the explicit no-owner marker", () => {
  assert.equal(branchesOf(pristine)[3]?.isResidual, true);
});

test("PRISTINE a branch record carries its surface, flattened condition and evidence", () => {
  assert.deepEqual(branchesOf(pristine)[0], {
    surfaceId: "fixture-router",
    branchId: "1a",
    conditionText: "Asking what test to write next, how to shape or name a test, or whether a test is a good test -> the red step. That is tddux-red.",
    destinations: ["tddux-red"],
    keysOnTestState: [],
    selfClaims: [],
    isResidual: false,
    isBareCatchAll: false,
  });
});

test("PRISTINE mode gate parses ok", () => {
  assert.equal(parseRoutingBranches(pristine, modeGate).ok, true);
});

test("PRISTINE mode gate keys on the ask only", () => {
  assert.deepEqual(branchesOf(pristine, modeGate).filter((b) => b.keysOnTestState.length > 0).map((b) => b.branchId), []);
});

test("PRISTINE a mode gate keeps sentences that name no destination", () => {
  assert.deepEqual(branchesOf(pristine, modeGate).map((b) => b.branchId), ["s1", "s2", "s3", "s4"]);
});

test("PRISTINE every corpus case is covered", () => {
  assert.deepEqual(uncovered(pristine), []);
});

test("mutation 1 still parses (the defect is in the branch, not the structure)", () => {
  assert.equal(parseRoutingBranches(m1, router).ok, true);
});

test("mutation 1 the terminal is flagged as a bare catch-all", () => {
  assert.deepEqual(branchesOf(m1).filter((b) => b.isBareCatchAll).map((b) => b.branchId), ["1d"]);
});

test("mutation 1 the terminal is NOT the declared residual", () => {
  assert.equal(branchesOf(m1)[3]?.isResidual, false);
});

test("mutation 1 the terminal names the surface's own owner", () => {
  assert.deepEqual(branchesOf(m1)[3]?.destinations, ["tddux-refactor"]);
});

test("mutation 2 still parses", () => {
  assert.equal(parseRoutingBranches(m2, router).ok, true);
});

test("mutation 2 the post-green case is no longer covered", () => {
  assert.equal(routesCase(branchesOf(m2), postGreen).ok, false);
});

test("mutation 2 the OTHER cases are untouched", () => {
  assert.deepEqual([routesCase(branchesOf(m2), twoHop).ok, routesCase(branchesOf(m2), noOwner).ok], [true, true]);
});

test("mutation 3 exactly the mutated branch keys on test state, and the matched token is NAMED", () => {
  const m3 = mutate(pristine, "   c. Just finished making a test pass and asking what now,", "   c. The tests are green and you just finished making a test pass and asking what now,");
  const offenders = branchesOf(m3).filter((b) => b.keysOnTestState.length > 0);

  assert.deepEqual(offenders.map((b) => [b.branchId, b.keysOnTestState]), [["1c", ["tests are green"]]]);
});

test("mutation 4 the parse reports NOT ok, with zero branches and the absent heading named", () => {
  assert.deepEqual(parseRoutingBranches(m4, router), { ok: false, why: 'heading absent -- no "## Decision procedure" line in this file', branches: [] });
});

test("mutation 5 a vanished surface file fails closed with a reason that names an empty surface", () => {
  const why = 'surface text is empty -- unreadable file or empty document, so heading "Decision procedure" is unreachable';

  assert.deepEqual(
    [parseRoutingBranches("", router), parseRoutingBranches(" \n", router), parseRoutingBranches(null, router)],
    [{ ok: false, why, branches: [] }, { ok: false, why, branches: [] }, { ok: false, why, branches: [] }],
  );
});

test("mutation 6 an incidental sibling mention outside any branch changes nothing", () => {
  const m6 = mutate(
    pristine,
    "- Fixture source row, present so the section split has a level-2 heading to stop at.",
    "- Fixture source row; see also tddux-tpp for the green step and tddux-red for the red step.",
  );

  assert.deepEqual([branchesOf(m6), uncovered(m6)], [branchesOf(pristine), []]);
});

test("mutation 7 a reworded-but-correct branch keeps its case and its owner", () => {
  const m7 = mutate(
    pristine,
    "   c. Just finished making a test pass and asking what now, or asking to clean up or tidy code",
    "   c. You have just finished making a test pass and are asking what now, or you want code tidied,",
  );
  const branches = branchesOf(m7);

  assert.deepEqual(
    [
      branches[2]?.conditionText === branchesOf(pristine)[2]?.conditionText,
      routesCase(branches, postGreen).ok,
      branches[2]?.destinations,
      branches.some((b) => b.isBareCatchAll),
      branches.some((b) => b.keysOnTestState.length > 0),
    ],
    [false, true, ["tddux-refactor"], false, false],
  );
});

test("OLD NEEDLE goes GREEN on fixtures the parsed table FAILS", () => {
  assert.deepEqual(
    [oldNeedle(m1), branchesOf(m1).some((b) => b.isBareCatchAll), oldNeedle(m4), parseRoutingBranches(m4, router).ok, oldNeedle(m2), routesCase(branchesOf(m2), postGreen).ok],
    [true, true, true, false, true, false],
  );
});

test("a section that parses to zero branches fails with its parse mode named", () => {
  assert.deepEqual(parseRoutingBranches("## Decision procedure\n\nNo numbered item.\n", router), {
    ok: false,
    why: 'section "Decision procedure" parsed to zero branches (parseMode lettered)',
    branches: [],
  });
});

test("a lettered branch that flattens to nothing is dropped", () => {
  assert.deepEqual(branchesOf("## Decision procedure\n\n1. Lead.\n   a. \n   b. tddux-red\n").map((b) => b.branchId), ["1b"]);
});

const narrative: RoutingSurface = { ...router, id: "fixture-narrative", heading: "Narrative", parseMode: "sentences" };

test("a sentence router keeps a sentence that names a skill, declares the residual or self-claims, and drops the rest", () => {
  const text = [
    "## Narrative",
    "",
    "A lead-in with no skill. That is tddux-red. This is not a red-green-refactor-loop request and no skill in this loop owns it.",
    "So answer it here instead. Another pointer.",
  ].join("\n");

  assert.deepEqual(
    branchesOf(text, narrative).map((b) => [b.branchId, b.isResidual, b.selfClaims, b.isBareCatchAll]),
    [
      ["s2", false, [], false],
      ["s3", true, [], false],
      ["s4", false, ["answer it here"], false],
    ],
  );
});

test("a sentence router with nothing but fragments parses to zero branches", () => {
  assert.equal(parseRoutingBranches("## Narrative\n\nJust prose. More prose.\n", narrative).ok, false);
});

test("a catch-all condition on the declared residual is not a bare catch-all", () => {
  const text = "## Decision procedure\n\n1. Lead.\n   a. Otherwise: not a red-green-refactor-loop request; no skill in this loop owns it.\n   b. Otherwise tddux-red.\n";

  assert.deepEqual(branchesOf(text).map((b) => b.isBareCatchAll), [false, true]);
});
