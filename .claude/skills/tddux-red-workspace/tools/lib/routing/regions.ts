// The regions of a skill file the routing rules read: the folded description, the intro, numbered items, lettered
// branches, the step-1 lead-in and sentences. Repository-only; nothing here ships with the plugin.
import { sectionBody } from "../section-body.ts";

export interface Chunk {
  readonly id: string;
  readonly text: string;
}

export const flatten = (s: string | null): string => (s ?? "").replace(/\s+/g, " ").trim();

export const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The folded YAML block scalar under the first `<key>:` line, its lines trimmed and joined with single spaces. null
// when the key is absent or its first line is not a block (a plain scalar there is unreadable, and a later block must
// not stand in for it); "" for a quoted empty value or an empty block. Blank lines are inside the scalar, as YAML has
// it: the block ends only at a line that is neither blank nor indented (the next key, or the closing `---`). A blank
// line contributes no text, so it adds no second space to the measured length.
export const foldedBlock = (text: string | null, key: string): string | null => {
  if (text === null) {
    return null;
  }

  const lines = text.split("\n");
  const k = escapeRegExp(key);
  const start = lines.findIndex((l) => new RegExp(`^${k}:`).test(l));
  const first = lines[start];

  if (first === undefined) {
    return null;
  }

  if (new RegExp(`^${k}:\\s*(""|'')\\s*$`).test(first)) {
    return "";
  }

  if (!new RegExp(`^${k}:\\s*>-?\\s*$`).test(first)) {
    return null;
  }

  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^\S/.test(line));

  return (end === -1 ? rest : rest.slice(0, end))
    .filter((line) => line.trim() !== "")
    .map((line) => line.trim())
    .join(" ");
};

export const foldedDescription = (text: string | null): string | null => foldedBlock(text, "description");

// Prose between the H1 title and the first `## ` heading, or null when no H1 line is found. Every surface anchors to a
// `## ` heading, so this region is read by its own rules.
export const introBody = (text: string | null): string | null => {
  const afterH1 = text?.split(/^#[ \t].+/m)[1];

  return afterH1 === undefined ? null : afterH1.slice(0, /^##[ \t]/m.exec(afterH1)?.index);
};

// Text of top-level numbered item `n`, or null. Anchored at column zero, so an indented lettered sub-item or a nested
// bullet is never taken for a new item; the `n. ` marker is consumed.
export const numberedItem = (body: string, n: number): string | null => {
  // The split keeps each captured number, so a number sits just before its item's text. An item's text cannot equal a
  // bare number unless it ends the body, where no text follows it.
  const parts = body.split(/^(\d+)\.[ \t]+/m);
  const at = parts.indexOf(String(n));

  return at === -1 ? null : (parts[at + 1] ?? null);
};

const letteredSplit = (item: string): string[] => item.split(/^[ \t]*([a-z])\.[ \t]+/m);

// Item 1 split into its a./b./c. sub-items, with ids 1a, 1b, ... When item 1 has no lettered sub-item the whole item
// is one branch with id 1, so a prose blob carrying several conditions is still judged.
export const letteredChunks = (body: string): Chunk[] => {
  const item = numberedItem(body, 1);

  if (item === null) {
    return [];
  }

  const parts = letteredSplit(item);

  if (parts.length === 1) {
    return [{ id: "1", text: item }];
  }

  // The split keeps each captured letter, so every letter at an odd index has its sub-item's text right after it.
  return parts.flatMap((letter, i) => (i % 2 === 1 ? [{ id: `1${letter}`, text: String(parts[i + 1]) }] : []));
};

// The section under `## <heading>`, or null when the text or the heading is absent.
const sectionOf = (text: string | null, heading: string): string | null => (text === null ? null : sectionBody(text, heading));

// The flattened prose of item 1 before its first lettered branch, which letteredChunks leaves out. null when the
// heading or item 1 is absent (a failure for the caller to report); "" when item 1 has no lettered sub-items, since
// letteredChunks then returns the whole item as one branch.
export const step1LeadIn = (text: string | null, heading: string): string | null => {
  const body = sectionOf(text, heading);

  if (body === null) {
    return null;
  }

  const item = numberedItem(body, 1);

  if (item === null) {
    return null;
  }

  const parts = letteredSplit(item);

  return parts.length === 1 ? "" : flatten(String(parts[0]));
};

// The flattened prose between a section's `## ` heading and its top-level item 1, which numberedItem discards. null
// when the heading or item 1 is absent; "" when item 1 follows the heading directly.
export const step1Preamble = (text: string | null, heading: string): string | null => {
  const body = sectionOf(text, heading);

  if (body === null) {
    return null;
  }

  const parts = body.split(/^1\.[ \t]/m);

  return parts.length === 1 ? null : flatten(String(parts[0]));
};

// The flattened section split after each `.`, `!` or `?` that whitespace follows, with ids s1, s2, ... A link target
// such as "(references/smells.md)" has no whitespace after its period, so it does not split.
// shortcut: punctuation split, not a sentence tokenizer; an abbreviation merges two fragments, which no "does a branch
// exist that ..." rule can turn from FAIL to PASS.
export const sentenceChunks = (body: string): Chunk[] => {
  const flat = flatten(body);

  if (flat === "") {
    return [];
  }

  return flat.split(/(?<=[.!?])\s/).map((text, i) => ({ id: `s${String(i + 1)}`, text }));
};
