// The five-section contract the GoF and extra-patterns leaves share. Repository-only; nothing here ships with the
// plugin.
import { type Leaf, slugFor } from './catalog-walk.ts';
import { scaffoldPatterns } from './scaffold-phrases.ts';
import { sectionBody } from './section-body.ts';

// Exact headings (not `\b`), so presence agrees with sectionBody: a decorated `## Example (...)` must not pass
// presence while sectionBody fails to find it.
const sections = ['Intent', 'Applicability', 'Consequences', 'Example', 'Related patterns'] as const;

// What a pattern leaf lacks: its slug file name, the five sections, a ts fence inside `## Example`, a content line in
// `## Consequences`, the catalog's own rules (given the Consequences body), no scaffolding phrase, and its first
// Applicability line in its README row.
export function patternContractMissing(
  name: string,
  leaf: Leaf,
  readmeRows: ReadonlyMap<string, readonly string[]>,
  ownRules: (consequences: string | null) => readonly string[],
): string[] {
  const expectedSlug = slugFor(name);
  const example = sectionBody(leaf.text, 'Example');
  const consequences = sectionBody(leaf.text, 'Consequences');
  // The whitespace run before the line break also takes any blank lines, so the capture is the first non-blank line.
  const selector = /^##\s+Applicability\s*\n([^\r\n]+)/m.exec(leaf.text)?.[1]?.trim() ?? '';
  const rowLines = readmeRows.get(expectedSlug) ?? [];

  return [
    ...(leaf.base === expectedSlug ? [] : [`filename ${leaf.base}.md != ${expectedSlug}.md`]),
    ...sections.filter((section) => !new RegExp(`^##\\s+${section}\\s*$`, 'm').test(leaf.text)).map((section) => `## ${section}`),
    // The ts fence must live INSIDE the ## Example section, so an empty Example with a stray fence elsewhere cannot pass.
    ...(example !== null && /```(ts|typescript)\b/.test(example) ? [] : ['ts fence in ## Example']),
    ...(consequences !== null && consequences.trim() === '' ? ['## Consequences empty (needs >=1 content line)'] : []),
    ...ownRules(consequences),
    ...scaffoldPatterns.filter((re) => re.test(leaf.text)).map((re) => `scaffolding phrase ${String(re)}`),
    ...(selector === '' ? [] : readmeMirror(rowLines, selector)),
  ];
}

function readmeMirror(rowLines: readonly string[], selector: string): string[] {
  if (rowLines.length === 0) {
    return ['no README index row'];
  }

  return rowLines.some((line) => line.includes(selector)) ? [] : ['Applicability first line not mirrored in README row'];
}
