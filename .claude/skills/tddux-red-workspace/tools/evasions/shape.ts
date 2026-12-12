// The evasion entry shape and the checks that run before any gate does. The rules the comments number are the nine
// hard rules in check-rgr-routing.evasions.ts. Repository-only; nothing here ships with the plugin.
//
// `find` may be a string (literal, safest) or a RegExp. `verdict` is what the gate must produce on the
// entry: "caught", "open" or "ceiling" (rules 6-8). A caught entry carries `expect`, the substring
// that must appear in a FAIL line. An open or ceiling entry carries `ceiling`, the reason the gate
// cannot catch it.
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

// The verdict fields are loose on purpose: an edited copy runs without a type check, so shapeProblems is what
// rejects a bad entry at run time.
export interface Evasion extends EvasionRecord {
  readonly verdict: string;
  readonly expect?: string;
  readonly ceiling?: string;
}

export type CheckedEvasion =
  | (EvasionRecord & { readonly verdict: "caught"; readonly expect: string })
  | (EvasionRecord & { readonly verdict: "ceiling" | "open"; readonly ceiling: string });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// RULE 7 -- every entry's shape is checked before any mode runs, so no mode can skip it.
export function shapeProblems(entries: readonly unknown[]): string[] {
  return entries.flatMap((entry) => {
    const fields: Record<string, unknown> = isRecord(entry) ? entry : {};
    const id = String(fields["id"]);
    const verdict = fields["verdict"];

    if (!verdicts.some((known) => known === verdict)) {
      return [`${id} -- verdict ${String(JSON.stringify(verdict))} is not one of ${verdicts.join(", ")}`];
    }

    const expect = fields["expect"];
    const ceiling = fields["ceiling"];

    if (verdict === "caught" && typeof expect !== "string") {
      return [`${id} -- a caught entry needs an \`expect\` label`];
    }

    // An empty label is a substring of every FAIL line, so it would read any red gate as a catch.
    if (verdict === "caught" && String(expect).trim() === "") {
      return [`${id} -- a caught entry needs a non-empty \`expect\` label`];
    }

    if (verdict !== "caught" && typeof ceiling !== "string") {
      return [`${id} -- an ${String(verdict)} entry needs a \`ceiling\` reason`];
    }

    if (verdict !== "caught" && String(ceiling).trim() === "") {
      return [`${id} -- an ${String(verdict)} entry needs a non-empty \`ceiling\` reason`];
    }

    return [];
  });
}

// The checked form the runner reads. Call it only on entries that shapeProblems passed.
export function parseEvasions(entries: readonly Evasion[]): CheckedEvasion[] {
  return entries.map(({ verdict, expect, ceiling, ...record }): CheckedEvasion => {
    if (verdict === "caught" && typeof expect === "string") {
      return { ...record, verdict, expect };
    }

    if ((verdict === "open" || verdict === "ceiling") && typeof ceiling === "string") {
      return { ...record, verdict, ceiling };
    }

    throw new Error(`${record.id} -- malformed entry; check it with shapeProblems first`);
  });
}

// The lines that stop a run before anything is applied, or none. `only` is null without --only and undefined
// when --only carries no id.
export function refusal(entries: readonly Evasion[], stayGreenEntries: readonly Mutation[], only: string | null | undefined): string[] {
  // RULE 1 again -- an --only that names no entry (a typo, a renamed id, or no id at all) visits
  // nothing, and a run that checks nothing must never read as a pass.
  if (only !== null && ![...entries, ...stayGreenEntries].some((e) => e.id === only)) {
    return [`SUMMARY: EVASIONS RED -- --only ${only ?? "(no id)"} names no entry; nothing was run`];
  }

  const problems = shapeProblems(entries);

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
