// Parse one classifier surface into (condition -> destination) branches, so a routing verdict is derived from a
// parsed table rather than matched with a presence needle. Repository-only; nothing here ships with the plugin.
//
// The heading is an input to the parse: a renamed heading makes the parse fail with a reason instead of passing.
// Each branch is whitespace-flattened on its own, which makes a multi-word phrase wrap-proof without flattening the
// file. These records describe what the authored text says, never whether a model routes correctly.
import { sectionBody } from "../section-body.ts";
import { destinationsIn } from "./destinations.ts";
import { flatten, letteredChunks, sentenceChunks } from "./regions.ts";
import type { RoutingSurface } from "./surfaces.ts";
import { catchallConditionRe, keysOnTestState, residualMarkerRe, selfClaimsIn } from "./vocabulary.ts";

export interface RoutingBranch {
  readonly surfaceId: string;
  readonly branchId: string;
  readonly conditionText: string;
  readonly destinations: readonly string[];
  // The matched tokens and phrases rather than booleans, so a report can name what it caught.
  readonly keysOnTestState: readonly string[];
  readonly selfClaims: readonly string[];
  readonly isResidual: boolean;
  // A catch-all condition on a branch that is not the declared residual. The branch's owner is not required:
  // a self-claim in the house self-reference form names no slug, and requiring one would make this check unable to
  // fail on the branches it exists to catch.
  readonly isBareCatchAll: boolean;
}

// ok: false is a failure for the caller to report against the surface, never a skip: the text is empty (an
// unreadable file), the heading is absent, or the section parsed to zero branches.
export interface ParseResult {
  readonly ok: boolean;
  readonly why: string;
  readonly branches: readonly RoutingBranch[];
}

// Sentence-split routers drop a sentence that affirms no skill, declares no residual and claims nothing for itself:
// prose sections carry lead-ins and pointers that are not branches. A self-claiming sentence is kept, so the gate's
// no-self-claim rule can judge it. Mode gates name no destination by design and lettered items are delimited by
// structure, so neither is filtered.
const isProseFragment = (surface: RoutingSurface, branch: RoutingBranch): boolean =>
  surface.kind === "router" &&
  surface.parseMode === "sentences" &&
  branch.destinations.length === 0 &&
  !branch.isResidual &&
  branch.selfClaims.length === 0;

const toBranch = (surface: RoutingSurface, branchId: string, conditionText: string): RoutingBranch => {
  const isResidual = residualMarkerRe.test(conditionText);

  return {
    surfaceId: surface.id,
    branchId,
    conditionText,
    destinations: destinationsIn(conditionText),
    keysOnTestState: keysOnTestState(conditionText),
    selfClaims: selfClaimsIn(conditionText),
    isResidual,
    isBareCatchAll: catchallConditionRe.test(conditionText) && !isResidual,
  };
};

export const parseRoutingBranches = (text: string | null, surface: RoutingSurface): ParseResult => {
  const raw = text ?? "";
  const body = sectionBody(raw, surface.heading);

  if (body === null) {
    const why =
      raw.trim() === ""
        ? `surface text is empty -- unreadable file or empty document, so heading "${surface.heading}" is unreachable`
        : `heading absent -- no "## ${surface.heading}" line in this file`;

    return { ok: false, why, branches: [] };
  }

  const chunks = surface.parseMode === "lettered" ? letteredChunks(body) : sentenceChunks(body);
  const branches = chunks
    .map((chunk) => toBranch(surface, chunk.id, flatten(chunk.text)))
    .filter((branch) => branch.conditionText !== "" && !isProseFragment(surface, branch));

  if (branches.length === 0) {
    return {
      ok: false,
      why: `section "${surface.heading}" parsed to zero branches (parseMode ${surface.parseMode})`,
      branches: [],
    };
  }

  return { ok: true, why: "", branches };
};
