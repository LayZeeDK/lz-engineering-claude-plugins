// Which skills a piece of classifier text affirms as destinations. Repository-only; nothing here ships with the plugin.
//
// The classifier prose names all three skills, and most mentions sit inside exclusion clauses ("Do NOT use it to ...
// use tddux-tpp instead"), so a bare includes() would count an exclusion as a destination. Negation is therefore
// clause-scoped and read in both directions, and a hedged-then-retracted hypothetical does not count either.
// shortcut: punctuation, conjunction and hedge heuristics, not a parser; upgrade to a real clause splitter only if an
// authored branch is shown to be mis-scored.
import { skillNames } from "./surfaces.ts";

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Boundary-anchored on both sides, so "tddux-red" does not match "tddux-redux" or "tddux-red-extra"; the boundary
// class excludes "-" because the names contain one. Zero-width lookarounds rather than a consuming class, so a global
// scan can enumerate two adjacent occurrences ("tddux-red tddux-red").
const skillNameRe = (name: string, flags: string): RegExp => new RegExp(`(?<![a-z0-9-])${escapeRe(name)}(?![a-z0-9-])`, flags);

export const matchesSkillName = (text: string, name: string): boolean => skillNameRe(name, "i").test(text);

const neg = /\b(?:not|no|never|neither|nor|without|isn't|aren't|wasn't|weren't|doesn't|don't|didn't|cannot|n't)\b/i;
const contrast = /\b(?:but|however|rather|instead|whereas|while|though|although|yet)\b/gi;
const fwdBoundary = /\b(?:and|or|but|however|rather|instead|whereas|while|though|although|yet|because|since|so|plus)\b/i;
const hedge =
  /\b(?:might|may|could|would)\s+(?:guess|think|assume|suppose|expect|imagine|say|be\s+tempted)\b|\bat\s+first(?:\s+glance|\s+blush)?\b|\binitially\b|\bnaively\b|\bon\s+first\s+read\b|\btempting\s+to\s+(?:say|think|guess|assume)\b/i;
const contrastFwd = /\b(?:but|however|actually|instead|rather|whereas|yet|in\s+fact|really)\b/i;

// The clause before idx: back to the last punctuation mark, then after the last contrast word in it.
const clauseBefore = (text: string, idx: number): string => {
  let start = idx;

  while (start > 0 && !".,;:!?\n".includes(text.charAt(start - 1))) {
    start--;
  }

  const clause = text.slice(start, idx);
  const last = [...clause.matchAll(contrast)].at(-1);

  return last === undefined ? clause : clause.slice(last.index + last[0].length);
};

// The clause after end: up to the next punctuation mark, then up to the first conjunction or contrast word in it.
const clauseAfter = (text: string, end: number): string => {
  let stop = end;

  while (stop < text.length && !".,;:!?\n".includes(text.charAt(stop))) {
    stop++;
  }

  const clause = text.slice(end, stop);
  const fm = clause.search(fwdBoundary);

  return fm >= 0 ? clause.slice(0, fm) : clause;
};

const sentenceAround = (text: string, idx: number, end: number): { readonly before: string; readonly after: string } => {
  let s = idx;

  while (s > 0 && !".!?\n".includes(text.charAt(s - 1))) {
    s--;
  }

  let e = end;

  while (e < text.length && !".!?\n".includes(text.charAt(e))) {
    e++;
  }

  return { before: text.slice(s, idx), after: text.slice(end, e) };
};

const hedgedContrastive = (text: string, idx: number, end: number): boolean => {
  const { before, after } = sentenceAround(text, idx, end);

  return hedge.test(before) && contrastFwd.test(after);
};

// Index of the first affirmed occurrence of `re` in `text`, or -1: present, negated in neither direction, and not a
// hedged-then-retracted hypothetical. `re` must be global: the loop advances lastIndex, which a non-global RegExp
// ignores, so a negated first match would repeat forever.
export const firstAffirmedIndex = (text: string, re: RegExp): number => {
  if (!re.global) {
    throw new Error(`firstAffirmedIndex needs a global RegExp, got ${String(re)}`);
  }

  let m: RegExpExecArray | null;

  while ((m = re.exec(text)) !== null) {
    const idx = m.index;
    const end = idx + m[0].length;
    const negated = neg.test(clauseBefore(text, idx)) || neg.test(clauseAfter(text, end));

    if (!negated && !hedgedContrastive(text, idx, end)) {
      return idx;
    }

    if (re.lastIndex === m.index) {
      re.lastIndex++;
    }
  }

  return -1;
};

// The skill names the branch affirms, in first-affirmed-occurrence order: a two-hop branch routes to tddux-red and
// then tddux-tpp, so a destination is an ordered list. Self-reference ("continue here", "this skill") is never
// resolved to the owning slug; a literal parse is what keeps a silently self-owning branch detectable, and the
// self-claim phrases (vocabulary.ts) judge that wording instead.
export const destinationsIn = (branchText: string | null): string[] => {
  const text = branchText ?? "";

  return skillNames
    .map((name) => ({ name, idx: firstAffirmedIndex(text, skillNameRe(name, "gi")) }))
    .filter((hit) => hit.idx >= 0)
    .sort((a, b) => a.idx - b.idx)
    .map((hit) => hit.name);
};
