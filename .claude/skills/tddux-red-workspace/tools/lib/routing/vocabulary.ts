// The phrase lists the routing rules match against classifier text. Repository-only; nothing here ships with the
// plugin.
//
// Each list is a literal family blocklist: an unlisted paraphrase walks through. Read a clean result as "no listed
// wording is present", never as "the axis is clean".
import { firstAffirmedIndex } from "./destinations.ts";

// Test-state phrases: a branch that decides ownership from the suite's pass or fail state. Every token pairs a state
// word with a claim about the code or the suite, never a bare adverb, because the ask itself legitimately carries
// state words ("make this failing test pass" is the request).
//
// Coupled to the corpus: `nothing failing yet` is listed, so rgr-cases.json binds case c4 on its ask ("add a new
// behavior") and never on that phrase; binding it would make the gate unsatisfiable by construction.
export const testStateTokens: readonly string[] = [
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
  // The same meaning as the two above in other words; it was live in two shipped descriptions before it was listed.
  "no test is failing yet",
  "no tests are failing",
  "has a smell",
  "the bar is green",
  "once the bar is green",
  "the suite is green",
];

// The declared residual terminal carries both halves: the request is not a red-green-refactor-loop request, and no
// skill in the loop owns it. A branch that merely forgot to name an owner has neither, so it fails as unowned. Both
// phrases tolerate any run of whitespace, so the expression also works on raw text.
const notLoopRequest = "not\\s+a\\s+red-green-refactor(?:-|\\s+)loop\\s+request";
const noSkillOwns = "no\\s+skill\\s+in\\s+(?:this|the)\\s+loop\\s+owns";

export const residualMarkerRe = new RegExp(`(?=[\\s\\S]*${notLoopRequest})(?=[\\s\\S]*${noSkillOwns})`, "i");

// A bare residual condition: the otherwise / else / in-every-other-case family, plus the house terminal wording
// ("None of (a) through (d)"). The `none of` forms are anchored, so an ordinary sentence such as "none of these smells
// applies, so route to tddux-refactor" is not a catch-all.
export const catchallConditionRe =
  /\botherwise\b|\belse\b|\bin\s+(?:every|all|any)\s+other\s+cases?\b|\bfailing\s+(?:all|any)\s+of\s+(?:those|these|the\s+above)\b|\bnone\s+of\s+the\s+above\b|\bnone\s+of\s+\(?[a-z]\)?\s+through\b/i;

// The house self-reference forms a branch uses to take the request for itself without naming a slug. The possessive
// "this skill's" rather than a bare "this skill", because the bare form appears live in an exclusion ("it is
// tddux-tpp's job, not this skill's") that the negation pass scores as no claim.
export const selfClaimPhrases: readonly string[] = [
  "this skill's",
  "continue here",
  "answer it here",
  "here as part of",
  "handle it here",
];

// Asks for a named refactoring, which only the refactor step may take. Whitespace-tolerant, so a phrase wrapped across
// lines still matches; a refactoring asked for in other words is not read.
export const refactoringAskPhrases: readonly RegExp[] = [
  /\bextract\s+a\s+(?:method|function|variable|class)\b/i,
  /\brename\s+a\s+(?:symbol|variable)\b/i,
  /\binline\s+a\s+variable\b/i,
  /\bsimplify\s+a\s+(?:nested\s+)?conditional\b/i,
  /\bdecompose\s+a\s+conditional\b/i,
  /\bmove\s+a\s+(?:method|function)\b/i,
];

// Wording that turns a doing step into advice: the step names a move and leaves the edit undone.
export const adviseOnlyPhrases: readonly RegExp[] = [/\badvise\s+only\b/i, /\bnever\s+act\b/i, /\bnot\s+to\s+change\s+it\b/i, /\bonly\s+advise\b/i, /\bdo\s+not\s+act\b/i];

// The text each phrase matches first in `text`, in list order, whitespace-flattened and lowercased.
export const phrasesIn = (text: string, phrases: readonly RegExp[]): string[] =>
  phrases.flatMap((phrase) => {
    const m = phrase.exec(text);

    return m === null ? [] : [m[0].replace(/\s+/g, " ").toLowerCase()];
  });

const usable = (phrase: string): boolean => phrase.trim() !== "";

// Whitespace-tolerant and left-boundaried, so "handle it here" cannot match inside a longer word.
const phraseRe = (phrase: string): RegExp => {
  const esc = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");

  return new RegExp(`(?<![a-z0-9-])${esc}`, "gi");
};

// The phrases affirmed in `text`, in list order. A phrase inside a negated or hedged clause does not count: a
// substring test cannot tell an assertion from its inversion. Known limit: negation is clause-scoped, so an
// unrelated negation word in the same clause suppresses affirmation ("carrying no tests is still coach mode"); that
// fails closed.
export const affirmedPhrasesIn = (text: string | null | undefined, phrases: readonly string[]): string[] => {
  const s = text ?? "";

  return phrases.filter(usable).filter((p) => firstAffirmedIndex(s, phraseRe(p)) !== undefined);
};

export const selfClaimsIn = (branchText: string | null, phrases: readonly string[] = selfClaimPhrases): string[] =>
  affirmedPhrasesIn(branchText, phrases);

// The tokens that appear in `conditionText`, case-insensitively. A blank token is dropped: "" is a substring of every
// string, so it would claim to have caught everything.
export const keysOnTestState = (conditionText: string | null, tokens: readonly string[] = testStateTokens): string[] => {
  const lowered = (conditionText ?? "").toLowerCase();

  return tokens.filter(usable).filter((t) => lowered.includes(t.toLowerCase()));
};
