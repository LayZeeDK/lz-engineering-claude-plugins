// The leaf contract the Fowler and Kerievsky refactoring catalogs share. Repository-only; nothing here ships with the
// plugin.
import { type Leaf, slugFor } from './catalog-walk.ts';
import { scaffoldPatterns } from './scaffold-phrases.ts';
import { sectionBody } from './section-body.ts';

// Exact headings (not `\b`), so presence agrees with sectionBody: a decorated `## Example (...)` must not pass
// presence while sectionBody fails to find it.
const sections = ['Motivation', 'Mechanics', 'Example'] as const;

// What a refactoring leaf lacks: its slug file name, a `Use when:` line, the three sections, a ts/js fence inside
// `## Example`, the catalog's own rules, no scaffolding phrase, and its `Use when:` line in its README row.
export function fowlerContractMissing(
  name: string,
  leaf: Leaf,
  readmeRows: ReadonlyMap<string, readonly string[]>,
  ownRules: readonly string[],
): string[] {
  const expectedSlug = slugFor(name);
  const example = sectionBody(leaf.text, 'Example');
  const useWhen = /^Use when:\s*(.+?)\s*$/m.exec(leaf.text)?.[1];

  return [
    ...(leaf.base === expectedSlug ? [] : [`filename ${leaf.base}.md != ${expectedSlug}.md`]),
    ...(/^Use when:\s*\S/m.test(leaf.text) ? [] : ['Use when: line']),
    ...sections.filter((section) => !new RegExp(`^##\\s+${section}\\s*$`, 'm').test(leaf.text)).map((section) => `## ${section}`),
    // The fence must live INSIDE the ## Example section, so an empty Example with a stray fence in ## Motivation
    // cannot pass. Refactoring leaves allow JS, unlike the ts-only pattern leaves.
    ...(example !== null && /```(ts|typescript|js|javascript)\b/.test(example) ? [] : ['ts/js fence in ## Example']),
    ...ownRules,
    ...scaffoldPatterns.filter((re) => re.test(leaf.text)).map((re) => `scaffolding phrase ${String(re)}`),
    ...(useWhen === undefined ? [] : readmeMirror(readmeRows.get(expectedSlug) ?? [], useWhen)),
  ];
}

function readmeMirror(rowLines: readonly string[], useWhen: string): string[] {
  if (rowLines.length === 0) {
    return ['no README index row'];
  }

  return rowLines.some((line) => line.includes(useWhen)) ? [] : ['Use-when not mirrored in README row'];
}
