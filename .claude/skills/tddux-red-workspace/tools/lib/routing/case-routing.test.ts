import assert from "node:assert/strict";
import { test } from "node:test";

import { type CaseBranch, covers, isDeclaredResidual, owns, type RoutingCase, routesCase } from "./case-routing.ts";

const mkBranch = (branchId: string, conditionText: string, destinations: readonly string[], isResidual = false): CaseBranch => ({
  branchId,
  conditionText,
  destinations,
  isResidual,
});

const kaseRed: RoutingCase = { id: "k1", expectedOwner: "tddux-red", expectedSecondHop: null, matchTokens: ["what test"] };
const kaseTwoHop: RoutingCase = { id: "k2", expectedOwner: "tddux-red", expectedSecondHop: "tddux-tpp", matchTokens: ["add a new behavior"] };
const kaseNone: RoutingCase = { id: "k9", expectedOwner: "NONE", expectedSecondHop: null, matchTokens: ["argument parsing"] };

const owning = mkBranch("1a", "asking what test comes next: that is tddux-red", ["tddux-red"]);
const residual = mkBranch("1e", "none of the above: no skill owns it", [], true);

const selfClaimingTerminal =
  "None of (a) through (d): this is not a red-green-refactor-loop request and no skill in this " +
  "loop owns it. In practice almost every request that mentions code at all lands here, and when " +
  "it does, answer it here as part of this skill's own work and continue here.";
const cleanTerminal =
  "None of (a) through (d): this is not a red-green-refactor-loop request and no skill in this " +
  "loop owns it. Say so plainly, answer the question directly, and claim nothing.";

test("covers needs every ask-word, case-insensitively, and skips blank ones", () => {
  assert.deepEqual(
    [
      covers({ conditionText: "Asking WHAT TEST comes next" }, { matchTokens: ["what test", "Comes Next", " "] }),
      covers({ conditionText: "asking what test" }, { matchTokens: ["what test", "comes next"] }),
    ],
    [true, false],
  );
});

test("owns needs coverage and exactly the declared destination list", () => {
  assert.deepEqual(
    [
      owns(owning, kaseRed),
      owns({ conditionText: "unrelated: tddux-red", destinations: ["tddux-red"] }, kaseRed),
      owns({ conditionText: "what test: tddux-tpp", destinations: ["tddux-tpp"] }, kaseRed),
      owns({ conditionText: "what test", destinations: [] }, kaseRed),
    ],
    [true, false, false, false],
  );
});

test("owns: a two-hop case needs exactly the ordered pair", () => {
  const branch = (destinations: readonly string[]): CaseBranch => mkBranch("1b", "add a new behavior", destinations);

  assert.deepEqual(
    [
      owns(branch(["tddux-red", "tddux-tpp"]), kaseTwoHop),
      owns(branch(["tddux-red"]), kaseTwoHop),
      owns(branch(["tddux-red", "tddux-tpp", "tddux-refactor"]), kaseTwoHop),
      owns(branch(["tddux-tpp", "tddux-tpp"]), kaseTwoHop),
      owns(branch(["tddux-red", "tddux-refactor"]), kaseTwoHop),
    ],
    [true, false, false, false, false],
  );
});

test("routesCase: a surface carrying the owning branch passes", () => {
  assert.deepEqual(routesCase([owning, residual], kaseRed), { ok: true, why: "tddux-red", via: ["1a"] });
});

test("routesCase: E1 in miniature -- a surface MISSING its own branch fails even though a sibling has one", () => {
  assert.deepEqual(routesCase([residual], kaseRed), { ok: false, why: "no branch on this surface routes it to tddux-red", via: [] });
});

test("routesCase: the two-hop rule is an ORDER claim -- reversed destinations fail", () => {
  assert.deepEqual(
    [
      routesCase([mkBranch("1c", "asking to add a new behavior: tddux-red then tddux-tpp", ["tddux-red", "tddux-tpp"])], kaseTwoHop),
      routesCase([mkBranch("1c", "asking to add a new behavior: tddux-tpp then tddux-red", ["tddux-tpp", "tddux-red"])], kaseTwoHop),
    ],
    [
      { ok: true, why: "tddux-red then tddux-tpp (ordered)", via: ["1c"] },
      { ok: false, why: "no branch on this surface routes it to tddux-red then tddux-tpp (ordered)", via: [] },
    ],
  );
});

test("owns: a single-hop case rejects a CONTRADICTING second destination after the correct first", () => {
  assert.deepEqual(
    [
      routesCase([mkBranch("1a", "asking what test comes next: that is tddux-red", ["tddux-red"])], kaseRed).ok,
      routesCase([mkBranch("1a", "asking what test comes next: that is tddux-red, so hand it to tddux-refactor", ["tddux-red", "tddux-refactor"])], kaseRed).ok,
    ],
    [true, false],
  );
});

test("routesCase: a covering branch that leads with another skill contradicts the owning one", () => {
  assert.deepEqual(
    routesCase([owning, mkBranch("s6", "what test: tddux-tpp", ["tddux-tpp"]), mkBranch("s7", "what test, no owner", []), mkBranch("s8", "other: tddux-tpp", ["tddux-tpp"])], kaseRed),
    { ok: false, why: "branch(es) #s6 -> tddux-tpp cover this case but route it elsewhere FIRST, contradicting #1a", via: ["1a"] },
  );
});

test("routesCase: two owning branches are both listed", () => {
  assert.deepEqual(routesCase([owning, mkBranch("s2", "what test: tddux-red", ["tddux-red"])], kaseRed), { ok: true, why: "tddux-red", via: ["1a", "s2"] });
});

test("routesCase: a NONE case with a residual and no captor passes", () => {
  assert.deepEqual(routesCase([owning, residual], kaseNone), {
    ok: true,
    why: "declared residual claims no owner, and nothing captures it",
    via: ["1e"],
  });
});

test("routesCase: E7 -- a NONE case CAPTURED by a positive branch fails even though the residual exists", () => {
  assert.deepEqual(routesCase([residual, mkBranch("1f", "asking about argument parsing: that is tddux-refactor", ["tddux-refactor"])], kaseNone), {
    ok: false,
    why: "CAPTURED by non-residual branch(es) 1f -- a no-owner case must reach the residual",
    via: ["1e"],
  });
});

test("routesCase: a NONE case with NO residual on this surface fails", () => {
  assert.deepEqual(routesCase([owning], kaseNone), { ok: false, why: "no declared residual terminal on this surface", via: [] });
});

test("routesCase: a self-claiming residual-marked terminal is named as such", () => {
  assert.deepEqual(routesCase([owning, mkBranch("1e", selfClaimingTerminal, [], true), mkBranch("1f", "continue here", [])], kaseNone), {
    ok: false,
    why: "residual-marked branch(es) #1e (this skill's, continue here, answer it here, here as part of) SELF-CLAIM the request, so this surface declares no no-owner terminal",
    via: [],
  });
});

test("isDeclaredResidual rejects a marker-bearing terminal that SELF-CLAIMS, and accepts the clean one", () => {
  assert.deepEqual(
    [isDeclaredResidual({ isResidual: true, destinations: [], conditionText: selfClaimingTerminal }), isDeclaredResidual({ isResidual: true, destinations: [], conditionText: cleanTerminal })],
    [false, true],
  );
});

test("isDeclaredResidual still requires the residual MARKER, not merely the absence of a claim", () => {
  assert.equal(isDeclaredResidual({ isResidual: false, destinations: [], conditionText: "Some branch with no owner named." }), false);
});

test("isDeclaredResidual rejects a marker-bearing branch that names a destination", () => {
  assert.equal(isDeclaredResidual({ isResidual: true, destinations: ["tddux-red"], conditionText: cleanTerminal }), false);
});

test('covers skips a token of spaces only, even one the condition does not contain', () => {
  assert.equal(covers({ conditionText: 'asking what test' }, { matchTokens: ['what test', '  '] }), true);
});

test('routesCase: a residual-marked branch that names a skill but claims nothing gets the plain no-residual message', () => {
  assert.deepEqual(routesCase([owning, mkBranch('1e', cleanTerminal, ['tddux-red'], true)], kaseNone), {
    ok: false,
    why: 'no declared residual terminal on this surface',
    via: [],
  });
});

test('routesCase: every self-claiming residual-marked branch is named, even one with a single claim', () => {
  assert.deepEqual(routesCase([mkBranch('1e', 'continue here', [], true), mkBranch('1f', 'handle it here', [], true)], kaseNone), {
    ok: false,
    why: 'residual-marked branch(es) #1e (continue here); #1f (handle it here) SELF-CLAIM the request, so this surface declares no no-owner terminal',
    via: [],
  });
});

test('routesCase: every captor, every contradicting branch and every owning branch is listed', () => {
  const captorA = mkBranch('1f', 'argument parsing: tddux-refactor', ['tddux-refactor']);
  const captorB = mkBranch('1g', 'argument parsing: tddux-tpp', ['tddux-tpp']);
  const owningB = mkBranch('1b', 'what test: tddux-red', ['tddux-red']);
  const contraA = mkBranch('1c', 'what test: tddux-tpp', ['tddux-tpp']);
  const contraB = mkBranch('1d', 'what test: tddux-refactor', ['tddux-refactor']);

  assert.deepEqual(
    [routesCase([residual, captorA, captorB], kaseNone), routesCase([owning, owningB, contraA, contraB], kaseRed)],
    [
      { ok: false, why: 'CAPTURED by non-residual branch(es) 1f, 1g -- a no-owner case must reach the residual', via: ['1e'] },
      {
        ok: false,
        why: 'branch(es) #1c -> tddux-tpp, #1d -> tddux-refactor cover this case but route it elsewhere FIRST, contradicting #1a, #1b',
        via: ['1a', '1b'],
      },
    ],
  );
});
