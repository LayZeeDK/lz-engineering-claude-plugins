// The one reading of tools/rgr-cases.json, shared by the routing gate and the grader so the two never read a case
// differently. Repository-only; nothing here ships with the plugin.
//
// Each case is read field by field. A malformed field becomes a problem that names the case, and the case keeps a
// value the corpus floor can still report. The gate prints the problems as a FAIL row; the grader throws on them.
import { isRecord } from "../guards.ts";
import type { RoutingCase } from "./case-routing.ts";

export interface Corpus {
  readonly cases: readonly RoutingCase[];
  readonly problems: readonly string[];
}

const shown = (value: unknown): string => (typeof value === "string" ? value : String(value));

function parseCase(value: unknown, index: number): Corpus {
  const record = isRecord(value) ? value : {};
  const id = record["id"];
  const owner = record["expectedOwner"];
  const secondHop = record["expectedSecondHop"];
  const tokens = record["matchTokens"];
  const name = typeof id === "string" ? JSON.stringify(id) : String(index);
  const problems = [
    ...(typeof id === "string" ? [] : [`case ${String(index)} has no string id`]),
    ...(typeof owner === "string" ? [] : [`case ${name} has no string expectedOwner`]),
    ...(secondHop === undefined || secondHop === null || typeof secondHop === "string" ? [] : [`case ${name} has an expectedSecondHop that is not a string`]),
    ...(tokens === undefined || Array.isArray(tokens) ? [] : [`case ${name} has matchTokens that is not an array`]),
    ...(Array.isArray(tokens) && tokens.some((t: unknown) => typeof t !== "string") ? [`case ${name} has a matchTokens entry that is not a string`] : []),
  ];
  const kase: RoutingCase = {
    id: shown(id),
    expectedOwner: shown(owner),
    expectedSecondHop: typeof secondHop === "string" && secondHop !== "" ? secondHop : null,
    matchTokens: Array.isArray(tokens) ? tokens.filter((t: unknown): t is string => typeof t === "string") : [],
  };

  return { cases: [kase], problems };
}

export function parseCorpus(value: unknown): Corpus {
  const cases = isRecord(value) ? value["cases"] : undefined;

  if (!Array.isArray(cases) || cases.length === 0) {
    return { cases: [], problems: ["carries no cases[]"] };
  }

  const parsed = cases.map((entry: unknown, index) => parseCase(entry, index));

  return { cases: parsed.flatMap((one) => one.cases), problems: parsed.flatMap((one) => one.problems) };
}
