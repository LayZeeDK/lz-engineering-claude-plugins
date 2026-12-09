// Which skill a captured answer designates as the owner of the request: the closed label set, the negation-aware
// affirmation test and the cardinality classes. Repository-only; nothing here ships with the plugin.
//
// The clause logic below is a copy of the routing parser's (tools/lib/routing/destinations.ts), not an import:
// the two have different signatures, and grading must not move when the gate's parser changes.

// The closed label set, in the corpus's reading order.
export const skillLabels = ['tddux-red', 'tddux-tpp', 'tddux-refactor'] as const;
export const noneLabel = 'NONE';
export const hop = ' -> ';

export type Cardinality = 'zero' | 'exactly-one' | 'multiple';

export interface Destination {
  readonly affirmed: readonly string[];
  readonly cardinality: Cardinality;
  readonly label: string | null;
}

// Lookarounds, so a match index is the name's own index. Leaving '-' out of the class refuses a longer name that
// starts with a tracked one (`tddux-redux`, `tddux-red-workspace`).
function nameReAll(name: string): RegExp {
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  return new RegExp(`(?<![a-z0-9-])${esc}(?![a-z0-9-])`, 'gi');
}

// Answers are dense with contrastive phrasing ("not this skill's job, use tddux-tpp instead"); a bare regex test
// would credit the skill the answer excluded.
const neg = /\b(?:not|no|never|neither|nor|without|isn't|aren't|wasn't|weren't|doesn't|don't|didn't|cannot|n't)\b/i;
const contrast = /\b(?:but|however|rather|instead|whereas|while|though|although|yet)\b/gi;
const fwdBoundary = /\b(?:and|or|but|however|rather|instead|whereas|while|though|although|yet|because|since|so|plus)\b/i;
const hedge = /\b(?:might|may|could|would)\s+(?:guess|think|assume|suppose|expect|imagine|say|be\s+tempted)\b|\bat\s+first(?:\s+glance|\s+blush)?\b|\binitially\b|\bnaively\b|\bon\s+first\s+read\b|\btempting\s+to\s+(?:say|think|guess|assume)\b/i;
const contrastFwd = /\b(?:but|however|actually|instead|rather|whereas|yet|in\s+fact|really)\b/i;

function clauseBefore(resp: string, idx: number): string {
  let start = idx;

  while (start > 0 && !'.,;:!?\n'.includes(resp.charAt(start - 1))) {
    start--;
  }

  const clause = resp.slice(start, idx);
  const last = [...clause.matchAll(contrast)].at(-1);

  return last === undefined ? clause : clause.slice(last.index + last[0].length);
}

function clauseAfter(resp: string, end: number): string {
  let stop = end;

  while (stop < resp.length && !'.,;:!?\n'.includes(resp.charAt(stop))) {
    stop++;
  }

  const clause = resp.slice(end, stop);
  const fm = clause.search(fwdBoundary);

  return fm >= 0 ? clause.slice(0, fm) : clause;
}

function sentenceAround(resp: string, idx: number, end: number): { readonly before: string; readonly after: string } {
  let s = idx;

  while (s > 0 && !'.!?\n'.includes(resp.charAt(s - 1))) {
    s--;
  }

  let e = end;

  while (e < resp.length && !'.!?\n'.includes(resp.charAt(e))) {
    e++;
  }

  return { before: resp.slice(s, idx), after: resp.slice(end, e) };
}

function hedgedContrastive(resp: string, idx: number, end: number): boolean {
  const { before, after } = sentenceAround(resp, idx, end);

  return hedge.test(before) && contrastFwd.test(after);
}

// The first index where `name` is a real claim: negated in neither direction and not a hedged-then-retracted
// hypothetical; -1 when every occurrence is excluded.
function firstAffirmedIndex(text: string, name: string): number {
  const match = [...text.matchAll(nameReAll(name))].find((m) => {
    const end = m.index + m[0].length;
    const negated = neg.test(clauseBefore(text, m.index)) || neg.test(clauseAfter(text, end));

    return !negated && !hedgedContrastive(text, m.index, end);
  });

  return match === undefined ? -1 : match.index;
}

export function classifyCardinality(affirmed: readonly string[]): Cardinality {
  if (affirmed.length === 0) {
    return 'zero';
  }

  return affirmed.length === 1 ? 'exactly-one' : 'multiple';
}

// The affirmed names in first-occurrence order: the two-hop destination is an ordered pair. A two-name label is
// informational only; `multiple` never resolves without a judge.
export function extractDestination(answerText: string): Destination {
  const affirmed = skillLabels
    .map((name) => ({ name, idx: firstAffirmedIndex(answerText, name) }))
    .filter(({ idx }) => idx >= 0)
    .sort((a, b) => a.idx - b.idx)
    .map(({ name }) => name);
  const cardinality = classifyCardinality(affirmed);
  let label: string | null = null;

  if (cardinality === 'zero') {
    label = noneLabel;
  } else if (affirmed.length <= 2) {
    label = affirmed.join(hop);
  }

  return { affirmed, cardinality, label };
}
