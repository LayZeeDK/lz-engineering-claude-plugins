// Which skill a captured answer designates as the owner of the request: the closed label set, the negation-aware
// affirmation test and the cardinality classes. Repository-only; nothing here ships with the plugin.
//
// The clause rules below are a copy of the routing parser's (tools/lib/routing/destinations.ts), not an import:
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
// starts with a tracked one (`tddux-redux`, `tddux-red-workspace`). The names hold only letters and hyphens, so they
// go into the pattern as they are.
function nameReAll(name: string): RegExp {
  return new RegExp(`(?<![a-z0-9-])${name}(?![a-z0-9-])`, 'gi');
}

// Answers are dense with contrastive phrasing ("not this skill's job, use tddux-tpp instead"); a bare regex test
// would credit the skill the answer excluded. The clause and sentence rules are the routing parser's, written as
// matches: the text past the last mark before a name, and the text up to the first mark after it.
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
function past(text: string, through: RegExp): string {
  return text.slice(through.exec(text)?.[0].length);
}

// The text before the first match of `stop`, or all of it when there is none.
function upTo(text: string, stop: RegExp): string {
  return text.slice(0, stop.exec(text)?.index);
}

// The clause before idx: back to the last punctuation mark, then after the last contrast word in it.
function clauseBefore(resp: string, idx: number): string {
  return past(past(resp.slice(0, idx), throughLastClauseMark), throughLastContrast);
}

// The clause after end: up to the next punctuation mark, then up to the first conjunction or contrast word in it.
function clauseAfter(resp: string, end: number): string {
  return upTo(upTo(resp.slice(end), clauseMark), fwdBoundary);
}

// A hedge earlier in the name's sentence that a contrast later in the same sentence takes back.
function hedgedContrastive(resp: string, idx: number, end: number): boolean {
  const before = past(resp.slice(0, idx), throughLastSentenceMark);
  const after = upTo(resp.slice(end), sentenceMark);

  return hedge.test(before) && contrastFwd.test(after);
}

// The first index where `name` is a real claim: negated in neither direction and not a hedged-then-retracted
// hypothetical; undefined when every occurrence is excluded.
function firstAffirmedIndex(text: string, name: string): number | undefined {
  return [...text.matchAll(nameReAll(name))].find((m) => {
    const end = m.index + m[0].length;
    const negated = neg.test(clauseBefore(text, m.index)) || neg.test(clauseAfter(text, end));

    return !negated && !hedgedContrastive(text, m.index, end);
  })?.index;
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
    .flatMap((name) => {
      const idx = firstAffirmedIndex(answerText, name);

      return idx === undefined ? [] : [{ name, idx }];
    })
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
