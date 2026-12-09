// Whether a surface's branches route a corpus case. Repository-only; nothing here ships with the plugin.
//
// The leaf predicates and the per-surface quantifier live together, and the gate and the tests call this one
// definition, so a test cannot prove a discrimination the gate does not make.
import { selfClaimsIn } from "./vocabulary.ts";

export interface RoutingCase {
  readonly id: string;
  readonly expectedOwner: string;
  readonly expectedSecondHop: string | null;
  readonly matchTokens: readonly string[];
}

// The branch fields the routing decision reads.
export interface CaseBranch {
  readonly branchId: string;
  readonly conditionText: string;
  readonly destinations: readonly string[];
  readonly isResidual: boolean;
}

export interface CaseVerdict {
  readonly ok: boolean;
  readonly why: string;
  readonly via: readonly string[];
}

// A branch covers a case when its flattened condition contains every one of the case's ask-words: structural
// containment, deliberately.
export const covers = (branch: Pick<CaseBranch, "conditionText">, kase: Pick<RoutingCase, "matchTokens">): boolean => {
  const cond = branch.conditionText.toLowerCase();

  return kase.matchTokens.filter((t) => t.trim() !== "").every((t) => cond.includes(t.toLowerCase()));
};

// A branch owns a case when it covers it and its destination list is exactly what the case declares: the ordered
// pair for a two-hop case, a list of one otherwise. Length equality is the assertion, so a contradicting second
// destination after the right first one fails; any further hop is the corpus's to declare.
export const owns = (branch: Pick<CaseBranch, "conditionText" | "destinations">, kase: RoutingCase): boolean => {
  if (!covers(branch, kase)) {
    return false;
  }

  if (kase.expectedSecondHop) {
    return (
      branch.destinations.length === 2 &&
      branch.destinations[0] === kase.expectedOwner &&
      branch.destinations[1] === kase.expectedSecondHop
    );
  }

  return branch.destinations.length === 1 && branch.destinations[0] === kase.expectedOwner;
};

// The declared residual terminal claims nothing: it carries the no-owner marker, affirms no destination and affirms
// no self-claim phrase. Recognition is never by the absence of a skill name.
export const isDeclaredResidual = (branch: Pick<CaseBranch, "isResidual" | "destinations" | "conditionText">): boolean =>
  branch.isResidual && branch.destinations.length === 0 && selfClaimsIn(branch.conditionText).length === 0;

// Does one surface's own branch list route one case correctly? Quantified over a single surface: with three
// near-identical procedures, a pooled list lets a sibling's branch hide a deleted one.
//
// A no-owner case needs both halves: a declared residual exists, and no other branch covers the case. An owned case
// needs an owning branch, and no covering branch may lead with another skill. Only the first destination is judged
// there, because a sentence legitimately names a second skill while routing to the first.
export const routesCase = (branches: readonly CaseBranch[], kase: RoutingCase): CaseVerdict => {
  if (kase.expectedOwner === "NONE") {
    const residuals = branches.filter(isDeclaredResidual);
    const captors = branches.filter((b) => !isDeclaredResidual(b) && covers(b, kase));

    if (residuals.length === 0) {
      // A self-claiming terminal still reads as a well-formed residual in the file, so it gets its own message.
      const selfClaiming = branches
        .filter((b) => b.isResidual && selfClaimsIn(b.conditionText).length > 0)
        .map((b) => `#${b.branchId} (${selfClaimsIn(b.conditionText).join(", ")})`);

      return {
        ok: false,
        why: selfClaiming.length
          ? `residual-marked branch(es) ${selfClaiming.join("; ")} SELF-CLAIM the request, so this surface declares no no-owner terminal`
          : "no declared residual terminal on this surface",
        via: [],
      };
    }

    if (captors.length > 0) {
      return {
        ok: false,
        why: `CAPTURED by non-residual branch(es) ${captors.map((b) => b.branchId).join(", ")} -- a no-owner case must reach the residual`,
        via: residuals.map((b) => b.branchId),
      };
    }

    return { ok: true, why: "declared residual claims no owner, and nothing captures it", via: residuals.map((b) => b.branchId) };
  }

  const hits = branches.filter((b) => owns(b, kase));
  const want = kase.expectedSecondHop ? `${kase.expectedOwner} then ${kase.expectedSecondHop} (ordered)` : kase.expectedOwner;

  if (hits.length === 0) {
    return { ok: false, why: `no branch on this surface routes it to ${want}`, via: [] };
  }

  const contradicting = branches.filter(
    (b) => covers(b, kase) && b.destinations.length > 0 && b.destinations[0] !== kase.expectedOwner,
  );

  if (contradicting.length > 0) {
    return {
      ok: false,
      why: `branch(es) ${contradicting.map((b) => `#${b.branchId} -> ${String(b.destinations[0])}`).join(", ")} cover this case but route it elsewhere FIRST, contradicting #${hits.map((b) => b.branchId).join(", #")}`,
      via: hits.map((b) => b.branchId),
    };
  }

  return { ok: true, why: want, via: hits.map((b) => b.branchId) };
};
