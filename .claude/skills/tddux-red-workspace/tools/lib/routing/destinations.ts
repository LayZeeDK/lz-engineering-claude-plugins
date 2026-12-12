// Which skills a piece of classifier text affirms as destinations. Repository-only; nothing here ships with the plugin.
//
// The classifier prose names all three skills, and most mentions sit inside exclusion clauses ("Do NOT use it to ...
// use tddux-tpp instead"), so a bare includes() would count an exclusion as a destination. Negation is therefore
// clause-scoped and read in both directions, and a hedged-then-retracted hypothetical does not count either.
// shortcut: punctuation, conjunction and hedge heuristics, not a parser; upgrade to a real clause splitter only if an
// authored branch is shown to be mis-scored.
import { skillNames } from "./surfaces.ts";

// Boundary-anchored on both sides, so "tddux-red" does not match "tddux-redux" or "tddux-red-extra"; the boundary
// class excludes "-" because the names contain one. Zero-width lookarounds rather than a consuming class, so a global
// scan can enumerate two adjacent occurrences ("tddux-red tddux-red"). The names hold only letters and hyphens, so
// they go into the pattern as they are.
const skillNameRe = (name: string): RegExp => new RegExp(`(?<![a-z0-9-])${name}(?![a-z0-9-])`, "gi");

const neg = /\b(?:not|no|never|neither|nor|without|isn't|aren't|wasn't|weren't|doesn't|don't|didn't|cannot|n't)\b/i;
const clauseMark = /[.,;:!?\n]/;
// The through-last patterns are anchored at the start: unanchored, a text with no match retries from every position
// and takes quadratic time.
const throughLastClauseMark = /^[\s\S]*[.,;:!?\n]/;
const throughLastContrast = /^[\s\S]*\b(?:but|however|rather|instead|whereas|while|though|although|yet)\b/i;
const fwdBoundary = /\b(?:and|or|but|however|rather|instead|whereas|while|though|although|yet|because|since|so|plus)\b/i;
const sentenceMark = /[.!?\n]/;
const throughLastSentenceMark = /^[\s\S]*[.!?\n]/;
const hedge = /\b(?:might|may|could|would)\s+(?:guess|think|assume|suppose|expect|imagine|say|be\s+tempted)\b|\bat\s+first\b|\binitially\b|\bnaively\b|\bon\s+first\s+read\b|\btempting\s+to\s+(?:say|think|guess|assume)\b/i;
const contrastFwd = /\b(?:but|however|actually|instead|rather|whereas|yet|in\s+fact|really)\b/i;

// The text after a match of `through`, which starts at index 0, or all of it when there is none.
const past = (text: string, through: RegExp): string => text.slice(through.exec(text)?.[0].length);

// The text before the first match of `stop`, or all of it when there is none.
const upTo = (text: string, stop: RegExp): string => text.slice(0, stop.exec(text)?.index);

// The clause before idx: back to the last punctuation mark, then after the last contrast word in it.
const clauseBefore = (text: string, idx: number): string => past(past(text.slice(0, idx), throughLastClauseMark), throughLastContrast);

// The clause after end: up to the next punctuation mark, then up to the first conjunction or contrast word in it.
const clauseAfter = (text: string, end: number): string => upTo(upTo(text.slice(end), clauseMark), fwdBoundary);

// A hedge earlier in the match's sentence that a contrast later in the same sentence takes back.
const hedgedContrastive = (text: string, idx: number, end: number): boolean =>
  hedge.test(past(text.slice(0, idx), throughLastSentenceMark)) && contrastFwd.test(upTo(text.slice(end), sentenceMark));

// Index of the first affirmed occurrence of `re` in `text`, or undefined: present, negated in neither direction, and
// not a hedged-then-retracted hypothetical. `re` must be global, as matchAll requires; the message names the pattern.
export const firstAffirmedIndex = (text: string, re: RegExp): number | undefined => {
  if (!re.global) {
    throw new Error(`firstAffirmedIndex needs a global RegExp, got ${String(re)}`);
  }

  return [...text.matchAll(re)].find((m) => {
    const end = m.index + m[0].length;
    const negated = neg.test(clauseBefore(text, m.index)) || neg.test(clauseAfter(text, end));

    return !negated && !hedgedContrastive(text, m.index, end);
  })?.index;
};

// The skill names the branch affirms, in first-affirmed-occurrence order: a two-hop branch routes to tddux-red and
// then tddux-tpp, so a destination is an ordered list. Self-reference ("continue here", "this skill") is never
// resolved to the owning slug; a literal parse is what keeps a silently self-owning branch detectable, and the
// self-claim phrases (vocabulary.ts) judge that wording instead.
export const destinationsIn = (text: string): string[] =>
  skillNames
    .flatMap((name) => {
      const idx = firstAffirmedIndex(text, skillNameRe(name));

      return idx === undefined ? [] : [{ name, idx }];
    })
    .sort((a, b) => a.idx - b.idx)
    .map((hit) => hit.name);
