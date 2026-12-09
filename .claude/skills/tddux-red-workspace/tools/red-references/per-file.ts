// Checks over each entry of the surface spec table: the file exists, its topics are present, the required ts fences
// exist, no scaffold phrase leaked, deferral markers stay and stale markers are gone.
import { type ReportLine, row } from "../lib/report.ts";
import { scaffoldPatterns } from "../lib/scaffold-phrases.ts";
import { type FileSpec, files } from "./files.ts";

export interface PerFileContext {
  // The text of each spec entry by its name; an entry whose file is missing has no text.
  readonly texts: ReadonlyMap<string, string>;
}

// At least one tsc-strict TypeScript fence: the content signal for the example-bearing slices that the
// green-on-empty tsc extractor cannot itself provide.
const tsFenceRe = /```(ts|typescript)\b/;

// A NON-ignore ts fence-open: the info string is EXACTLY `ts` or `typescript` (up to three leading spaces), end of
// line right after the language token. tsFenceRe's `\b` sits before a space, so it also matches a ```ts ignore fence
// that extract-samples skips; this one requires a BARE fence the tsc extractor compiles.
const nonIgnoreTsFenceRe = /^\s{0,3}```(ts|typescript)\s*$/m;

function specLines(spec: FileSpec, text: string): ReportLine[] {
  const lines = text.split(/\r?\n/);
  const auto = (suffix: string): string => `${spec.labelPrefix ?? ""}${spec.name}${suffix}`;
  const out: ReportLine[] = spec.topics.map((topic) => {
    const hit = topic.wholeText === true ? topic.re.test(text) : lines.some((line) => topic.re.test(line));

    return row(hit, `${spec.name}: ${topic.label}`, hit ? "" : "topic token absent");
  });

  if (spec.requireFence === true) {
    const hasFence = tsFenceRe.test(text);

    out.push(row(hasFence, auto(": >= 1 ts fence"), hasFence ? "" : "no tsc-strict TypeScript fence yet"));
  }

  if (spec.requireNonIgnoreFence === true) {
    const hasNonIgnoreFence = nonIgnoreTsFenceRe.test(text);

    out.push(
      row(
        hasNonIgnoreFence,
        auto(": >= 1 non-ignore ts fence"),
        hasNonIgnoreFence ? "" : "no bare tsc-strict TypeScript fence yet (a `ts ignore` fence does not count)",
      ),
    );
  }

  const scaffoldExempt = spec.scaffoldExempt ?? [];
  const scaffold = scaffoldPatterns
    .filter((re) => !scaffoldExempt.some((exempt) => exempt.source === re.source && exempt.flags === re.flags))
    .find((re) => re.test(text));

  out.push(row(scaffold === undefined, auto(": no scaffold phrase"), scaffold === undefined ? "" : `matches ${String(scaffold)}`));

  const { deferral } = spec;

  if (deferral) {
    const kept = lines.some((line) => deferral.re.test(line));

    out.push(row(kept, `${spec.name}: ${deferral.label}`, kept ? "" : "later-phase deferral marker missing"));
  }

  const absentGuards = spec.absent === undefined ? [] : [spec.absent].flat();

  absentGuards.forEach((guard) => {
    const present = lines.some((line) => guard.re.test(line));

    out.push(row(!present, `${spec.name}: ${guard.label}`, present ? `stale marker still present (matches ${String(guard.re)})` : ""));
  });

  return out;
}

export function perFile(context: PerFileContext, specs: readonly FileSpec[] = files): ReportLine[] {
  return specs.flatMap((spec) => {
    const text = context.texts.get(spec.name);

    return text === undefined ? [row(false, `${spec.labelPrefix ?? ""}${spec.name} exists`, "not found")] : specLines(spec, text);
  });
}
