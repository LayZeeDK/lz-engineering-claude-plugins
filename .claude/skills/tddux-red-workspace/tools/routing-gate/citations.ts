// Same-file citations in tddux-refactor/SKILL.md: the sweep rule's "(step 1)" citation names the skills step 1 sends
// each behaviour-change ask to, the procedure's pointer to the doing section names that heading verbatim, and the
// doing section it points to says the step acts. Repository-only; nothing here ships with the plugin.
import { sectionBody } from "../lib/section-body.ts";
import { destinationsIn } from "../lib/routing/destinations.ts";
import type { RoutingBranch } from "../lib/routing/branches.ts";
import { skillNames } from "../lib/routing/surfaces.ts";
import { adviseOnlyPhrases, phrasesIn } from "../lib/routing/vocabulary.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { flatten, type GateContext, refactorSkillFile, textOf } from "./context.ts";

export const behaviorChangeAskTokens: readonly string[] = [
  "changing behavior",
  "change behavior",
  "add or change behavior",
  "add a new behavior",
  "failing test pass",
];

// A negator in a short window right before the token turns a behaviour-change mention into a behaviour-preserving
// one ("without changing behavior"); an unrelated "not" earlier in a long condition does not.
const negatedAskRe = /\b(?:without|not|never|no|preserv\w*|rather\s+than)\b[^.;:]{0,40}$/i;

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// True when some token appears in `cond` outside a negation.
export const affirmsBehaviorChangeAsk = (cond: string): boolean => {
  const lowered = cond.toLowerCase();

  return behaviorChangeAskTokens.some((token) =>
    [...lowered.matchAll(new RegExp(escapeRe(token), "g"))].some((m) => !negatedAskRe.test(lowered.slice(0, m.index))),
  );
};

const anchorHeading = "Doing the step";
const sweepHeading = "Whole-package / directory sweeps";
const procedureHeading = "Decision procedure";
const step1CitationRe = /\(step\s*1\)/i;
const slugRe = /\btddux-(?:red|tpp|refactor)\b/i;

// Words of an ask phrase joined by hyphens or whitespace: the sweep rule hyphenates ("make-a-failing-test-pass")
// where step-1 conditions use spaces. Normalising hyphens globally would corrupt the slugs.
const looseAskRe = (token: string): RegExp => new RegExp(token.split(/\s+/).join("[-\\s]+"), "i");

// The destinations of the step-1 branches that affirm a behaviour-change ask. The citation check can only fail while
// this is a strict subset of the slugs, so that is a row of its own.
export const behaviorChangeDestinations = (branches: readonly RoutingBranch[]): Set<string> =>
  new Set(branches.filter((b) => affirmsBehaviorChangeAsk(b.conditionText)).flatMap((b) => b.destinations));

// Each ask token mapped to the first destination of the first step-1 branch that names it.
export const askRouting = (branches: readonly RoutingBranch[]): Map<string, string> => {
  const pairs = branches
    .filter((b) => affirmsBehaviorChangeAsk(b.conditionText) && b.destinations.length > 0)
    .flatMap((b) => behaviorChangeAskTokens.filter((token) => looseAskRe(token).test(b.conditionText)).map((token) => [token, String(b.destinations[0])] as const));

  return new Map(pairs.filter(([token], i) => pairs.findIndex(([other]) => other === token) === i));
};

// Every (ask, slug) pairing in the citing sentences, with the ones step 1 routes elsewhere.
export const askPairings = (citing: readonly string[], routing: ReadonlyMap<string, string>): { readonly checked: number; readonly mispaired: string[] } => {
  const pairs = citing.flatMap((sentence) =>
    [...routing].flatMap(([token, expected]) => {
      const m = looseAskRe(token).exec(sentence);
      const slug = m === null ? null : slugRe.exec(sentence.slice(m.index + m[0].length));

      return slug === null ? [] : [{ token, expected, found: slug[0].toLowerCase() }];
    }),
  );

  return {
    checked: pairs.length,
    mispaired: pairs.filter((p) => p.found !== p.expected).map((p) => `"${p.token}" -> ${p.found} but step 1 routes it to ${p.expected}`),
  };
};

function sweepRows(sweepBody: string, branches: readonly RoutingBranch[], destinations: ReadonlySet<string>): ReportLine[] {
  const citing = flatten(sweepBody)
    .split(/(?<=[.!?])\s+/)
    .filter((s) => step1CitationRe.test(s));
  const cited = [...new Set(citing.flatMap((sentence) => destinationsIn(sentence)))];
  const unresolved = cited.filter((name) => !destinations.has(name));
  const { checked, mispaired } = askPairings(citing, askRouting(branches));
  const resolved = unresolved.length === 0 ? `cites [${cited.join(", ")}], each a step-1 behavior-change destination` : `cites [${unresolved.join(", ")}], which step 1 does not route a behavior-change ask to`;
  const paired = mispaired.length === 0 ? `${String(checked)} ask-to-skill pairing(s) resolve against step 1` : `${String(mispaired.length)} mispaired: ${mispaired.join("; ")}`;

  return [
    row(
      citing.length > 0 && unresolved.length === 0,
      "[cls-03] sweep-rule citation resolves",
      citing.length === 0 ? `no sweep sentence carries a "(step 1)" citation, so the rule it cites cannot be checked` : resolved,
    ),
    // Set membership alone lets two slugs that are both destinations be swapped, so each ask is paired too.
    row(
      checked > 0 && mispaired.length === 0,
      "[cls-03] sweep-rule citation PAIRS each ask with the skill step 1 routes it to",
      checked === 0
        ? "no ask-to-skill pairing found in the citing sentence(s), so the pairing cannot be checked -- set membership alone would let a swap pass"
        : paired,
    ),
  ];
}

// The pointer is read from the procedure section, which stops at the next `## `, so the heading it points at cannot
// satisfy it.
function anchorRow(refactorText: string): ReportLine {
  const procedureBody = sectionBody(refactorText, procedureHeading);
  const reasons = [
    ...(sectionBody(refactorText, anchorHeading) === null ? [`no "## ${anchorHeading}" heading in tddux-refactor/SKILL.md`] : []),
    ...(procedureBody !== null && flatten(procedureBody).includes(anchorHeading)
      ? []
      : [`the decision procedure's prose pointer does not name "${anchorHeading}" verbatim`]),
  ];

  return row(reasons.length === 0, "[cls-03] doing-step anchor resolves", reasons.length === 0 ? "heading present and named verbatim by the procedure" : reasons.join("; "));
}

// The doing section's body says the step acts: no wording turns it into advice. The phrases are a literal list, so
// advice-only wording outside it is not read.
export function doingStepActs(context: GateContext): ReportLine[] {
  const body = sectionBody(textOf(context, refactorSkillFile), anchorHeading);
  const advice = body === null ? [] : phrasesIn(flatten(body), adviseOnlyPhrases);

  return [
    text("[cls-03] doing step -- the doing section tddux-refactor's procedure points to says the step acts"),
    row(
      body !== null && advice.length === 0,
      "[cls-03] doing step acts -- tddux-refactor",
      body === null
        ? `no "## ${anchorHeading}" heading in tddux-refactor/SKILL.md`
        : advice.length === 0
          ? "no advise-only wording in the doing section"
          : `the doing section advises instead of acting: [${advice.join(" | ")}]`,
    ),
    text(""),
  ];
}

export function citations(context: GateContext): ReportLine[] {
  const refactorText = textOf(context, refactorSkillFile);
  const sweepBody = sectionBody(refactorText, sweepHeading);
  const branches = context.parsed.get("refactor-step1")?.branches ?? [];
  const destinations = behaviorChangeDestinations(branches);
  const listed = [...destinations].join(", ");
  const skills = skillNames.length;

  return [
    text("[cls-03] citations resolve inside tddux-refactor/SKILL.md"),
    row(
      destinations.size > 0 && destinations.size < skills,
      "[cls-03] sweep-rule citation is DISCRIMINATING",
      destinations.size === 0
        ? "no step-1 branch affirms a behavior-change ask, so the citation check has nothing to resolve against"
        : destinations.size >= skills
          ? `all ${String(skills)} slugs are behavior-change destinations {${listed}}, so the citation check below cannot fail -- it has degenerated into "some sentence contains a (step 1) citation"`
          : `behaviour-change destinations {${listed}} is a strict subset of the ${String(skills)} slugs, so a wrong citation can still fail`,
    ),
    ...(sweepBody === null
      ? [row(false, "[cls-03] sweep-rule citation resolves", `heading absent -- no "## ${sweepHeading}" section`)]
      : sweepRows(sweepBody, branches, destinations)),
    anchorRow(refactorText),
    text(""),
  ];
}
