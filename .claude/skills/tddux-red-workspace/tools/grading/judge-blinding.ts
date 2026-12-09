// Strips what would tell a blind judge which arm an answer came from. Repository-only; nothing here ships with the
// plugin.
//
// Every arm carries byte-identical descriptions, so two leaks remain: a path (variants B and C may cite the shared
// table by path or through the plugin-root variable) and a heading (A and B may recite a per-skill heading that C
// deletes). Each is replaced by a neutral placeholder, not deleted, so the judge still sees that the answer pointed
// somewhere. A recited heading that holds a skill name loses that name for the judge; extraction reads the raw text.
import fs from 'node:fs';
import path from 'node:path';

const pluginRootRe = /\$\{[A-Z_]*PLUGIN_ROOT\}[^\s)"'`,;]*/g;
const referencePathRe = /[^\s)"'`,;]*references[\\/][A-Za-z0-9._-]+/g;
export const pathPlaceholder = '[reference path]';
export const headingPlaceholder = '[section heading]';
// Below this length a heading is too generic to identify an arm.
const minHeadingLength = 6;

export interface Normalized {
  readonly text: string;
  readonly fired: readonly string[];
  readonly counts: { readonly referencePath: number; readonly sectionHeading: number };
  readonly changed: boolean;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// A heading that may have been re-wrapped by the model quoting it.
function phraseReAll(phrase: string): RegExp {
  const esc = phrase
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\s+/g, '\\s+');

  return new RegExp(esc, 'gi');
}

function readOrThrow(file: string, what: string): string {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (error) {
    throw new Error(`grade-routing: cannot read ${file} for ${what} (fail closed): ${messageOf(error)}`);
  }
}

// The arm-identifying headings, derived from the shipped SKILL.md files plus the shared table that only variants B
// and C carry, so a rewording cannot leave the set stale. An unreadable source throws: an unblinded answer in front
// of a judge is worse than no grade.
export function shippedSectionHeadings(skillsDir: string, variantTable: string): string[] {
  let entries: fs.Dirent[];

  try {
    entries = fs.readdirSync(skillsDir, { withFileTypes: true });
  } catch (error) {
    throw new Error(
      `grade-routing: cannot list ${skillsDir} to derive the judge-blinding heading set (fail closed): ${messageOf(error)}`,
    );
  }

  const headings = new Set<string>();
  const add = (heading: string | undefined): void => {
    if (heading !== undefined && heading.length >= minHeadingLength) {
      headings.add(heading);
    }
  };

  entries
    .filter((entry) => entry.isDirectory())
    .forEach((entry) => {
      const raw = readOrThrow(path.join(skillsDir, entry.name, 'SKILL.md'), 'the heading set');

      raw.split('\n').forEach((line) => add(/^#{2,3}\s+(.+?)\s*$/.exec(line)?.[1]));
    });

  // `#` to `###` headings, plus a bold title that opens a paragraph (its trailing period dropped, so a recital
  // without it still matches).
  readOrThrow(variantTable, 'the heading set')
    .split('\n')
    .forEach((line) => add((/^#{1,3}\s+(.+?)\s*$/.exec(line) ?? /^\*\*(.+?)[.:]?\*\*/.exec(line))?.[1]));

  if (headings.size === 0) {
    throw new Error(
      `grade-routing: derived ZERO section headings from ${skillsDir}; the judge-blinding pass would be ` +
        'vacuous and a leak would go unstripped (fail closed)',
    );
  }

  // Longest first, so a heading that is a prefix of another cannot mask it.
  return [...headings].sort((a, b) => b.length - a.length);
}

export function normalizeForJudge(answerText: string, headings: readonly string[]): Normalized {
  let pathHits = 0;
  let headingHits = 0;
  const pathReplacer = (): string => {
    pathHits += 1;

    return pathPlaceholder;
  };
  const headingReplacer = (): string => {
    headingHits += 1;

    return headingPlaceholder;
  };
  const text = headings
    .filter((heading) => heading.length >= minHeadingLength)
    .reduce(
      (current, heading) => current.replace(phraseReAll(heading), headingReplacer),
      answerText.replace(pluginRootRe, pathReplacer).replace(referencePathRe, pathReplacer),
    );
  const fired = [...(pathHits > 0 ? ['reference-path'] : []), ...(headingHits > 0 ? ['section-heading'] : [])];

  return {
    text,
    fired,
    counts: { referencePath: pathHits, sectionHeading: headingHits },
    changed: text !== answerText,
  };
}
