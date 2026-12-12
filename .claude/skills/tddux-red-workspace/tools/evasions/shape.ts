// The evasion entry shape and the checks that run before any gate does. The rules the comments number are the nine
// hard rules in check-rgr-routing.evasions.ts. Repository-only; nothing here ships with the plugin.
//
// `find` may be a string (literal, safest) or a RegExp. `verdict` is what the gate must produce on the
// entry: "caught", "open" or "ceiling" (rules 6-8). A caught entry carries `expect`, the substring
// that must appear in a FAIL line. An open or ceiling entry carries `ceiling`, the reason the gate
// cannot catch it.
import { isRecord } from "../lib/guards.ts";

export const verdicts = ["caught", "open", "ceiling"] as const;

export interface Mutation {
  readonly id: string;
  readonly what: string;
  readonly file: string;
  readonly find: string | RegExp;
  readonly repl: string;
}

interface EvasionRecord extends Mutation {
  // The tracker record the entry came from ("closed", "untracked" or a tracker id); the verdict is its status.
  readonly tracker: string;
  readonly claim: string;
}

// The verdict fields are loose on purpose: an edited copy runs without a type check, so parseEvasions is what
// rejects a bad entry at run time.
export interface Evasion extends EvasionRecord {
  readonly verdict: string;
  readonly expect?: string;
  readonly ceiling?: string;
}

export type CheckedEvasion =
  | (EvasionRecord & { readonly verdict: "caught"; readonly expect: string })
  | (EvasionRecord & { readonly verdict: "ceiling" | "open"; readonly ceiling: string });

export interface ParsedEvasions {
  readonly checked: readonly CheckedEvasion[];
  readonly problems: readonly string[];
}

// One entry in its checked form, or the problem that rejects it.
function parseEntry(entry: unknown): CheckedEvasion | string {
  const fields: Readonly<Record<string, unknown>> = isRecord(entry) ? entry : {};
  const { id, what, file, find, repl, tracker, claim, verdict, expect, ceiling } = fields;
  const name = String(id);

  if (verdict !== "caught" && verdict !== "open" && verdict !== "ceiling") {
    return `${name} -- verdict ${String(JSON.stringify(verdict))} is not one of ${verdicts.join(", ")}`;
  }

  const notString = Object.entries({ id, what, file, repl, tracker, claim }).find(([, value]) => typeof value !== "string");

  if (notString !== undefined) {
    return `${name} -- \`${notString[0]}\` is not a string`;
  }

  if (typeof find !== "string" && !(find instanceof RegExp)) {
    return `${name} -- \`find\` is neither a string nor a RegExp`;
  }

  const record = { id: name, what: String(what), file: String(file), find, repl: String(repl), tracker: String(tracker), claim: String(claim) };

  if (verdict === "caught") {
    if (typeof expect !== "string") {
      return `${name} -- a caught entry needs an \`expect\` label`;
    }

    // An empty label is a substring of every FAIL line, so it would read any red gate as a catch.
    if (expect.trim() === "") {
      return `${name} -- a caught entry needs a non-empty \`expect\` label`;
    }

    return { ...record, verdict, expect };
  }

  if (typeof ceiling !== "string") {
    return `${name} -- an ${verdict} entry needs a \`ceiling\` reason`;
  }

  if (ceiling.trim() === "") {
    return `${name} -- an ${verdict} entry needs a non-empty \`ceiling\` reason`;
  }

  return { ...record, verdict, ceiling };
}

// RULE 7 -- every entry is parsed before any mode runs, so no mode can skip the check. The runner reads only the
// checked entries; any problem stops the run.
export function parseEvasions(entries: readonly unknown[]): ParsedEvasions {
  const parsed = entries.map(parseEntry);

  return { checked: parsed.filter((entry) => typeof entry !== "string"), problems: parsed.filter((entry) => typeof entry === "string") };
}

// The lines that stop a run before anything is applied, or none. `only` is null without --only and undefined
// when --only carries no id.
export function refusal(entries: readonly Evasion[], stayGreenEntries: readonly Mutation[], only: string | null | undefined): string[] {
  // RULE 1 again -- an --only that names no entry (a typo, a renamed id, or no id at all) visits
  // nothing, and a run that checks nothing must never read as a pass.
  if (only !== null && ![...entries, ...stayGreenEntries].some((e) => e.id === only)) {
    return [`SUMMARY: EVASIONS RED -- --only ${only ?? "(no id)"} names no entry; nothing was run`];
  }

  const { problems } = parseEvasions(entries);

  if (problems.length === 0) {
    return [];
  }

  return [
    ...problems.map((problem) => `  [SHAPE   ] ${problem}`),
    `SUMMARY: EVASIONS RED -- ${problems.length} malformed entr${problems.length === 1 ? "y" : "ies"}; nothing was run`,
  ];
}

export function countOf(entries: readonly { readonly verdict: string }[], verdict: string): number {
  return entries.filter((e) => e.verdict === verdict).length;
}

export function listLines(entries: readonly Evasion[]): string[] {
  return [
    "rgr-routing evasion suite -- recorded reproductions\n",
    ...entries.map((ev) => `  ${ev.id.padEnd(5)} ${ev.tracker.padEnd(9)} ${ev.verdict.padEnd(10)}  ${ev.what}`),
    `\n${entries.length} entries -- ${countOf(entries, "caught")} caught, ${countOf(entries, "open")} open, ${countOf(entries, "ceiling")} ceiling.`,
  ];
}
