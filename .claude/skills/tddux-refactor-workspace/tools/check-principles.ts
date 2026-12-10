// Fowler Ch.2 principles checker. Asserts each topic token appears on one line of principles.md (line-oriented, so a
// soft-wrapped phrase cannot pass): definition, two hats, rule of three, preparatory, comprehension, litter-pickup,
// performance, YAGNI. A missing principles.md fails.
//   node .claude/skills/tddux-refactor-workspace/tools/check-principles.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { referencesDir } from "./lib/catalog-walk.ts";
import { failureCount, formatLine, type ReportLine, row, text } from "./lib/report.ts";

// Each entry: a label + a line-matching pattern (case-insensitive).
const topics = [
  { label: "definition of refactoring", re: /\bdefinition\b/i },
  { label: "two hats", re: /\btwo hats\b/i },
  { label: "rule of three", re: /\brule of three\b/i },
  { label: "preparatory refactoring", re: /\bpreparatory\b/i },
  { label: "comprehension refactoring", re: /\bcomprehension\b/i },
  { label: "litter-pickup refactoring", re: /\blitter[-\s]pickup\b/i },
  { label: "performance", re: /\bperformance\b/i },
  { label: "YAGNI", re: /\byagni\b/i },
] as const;

export interface PrinciplesResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many topics are present; null when principles.md is absent.
  readonly present: number | null;
}

// Reads principles.md under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkPrinciples(repoRoot: string): PrinciplesResult {
  const principles = path.join(referencesDir(repoRoot), "principles.md");
  const header = [text("FWL-03 Fowler Ch.2 principles topic check"), text(`  principles file: ${path.relative(repoRoot, principles)}`), text("")];

  if (!fs.existsSync(principles)) {
    return { lines: [...header, row(false, "principles.md exists", "not found"), text("")], present: null };
  }

  // A topic pattern never matches a carriage return, so a CRLF line needs no trim.
  const lines = fs.readFileSync(principles, "utf8").split('\n');
  const hits = topics.map((topic) => ({ label: topic.label, hit: lines.some((line) => topic.re.test(line)) }));

  return {
    lines: [...header, ...hits.map(({ label, hit }) => row(hit, label, hit ? "" : "topic token absent")), text("")],
    present: hits.filter(({ hit }) => hit).length,
  };
}

export function summaryLine(present: number | null, failures: number): string {
  if (present === null) {
    return "SUMMARY: FWL-03 RED -- principles.md absent";
  }

  if (failures === 0) {
    return `SUMMARY: FWL-03 GREEN -- ${String(present)}/${String(topics.length)} Ch.2 topics present`;
  }

  return `SUMMARY: FWL-03 RED -- ${String(present)}/${String(topics.length)} Ch.2 topics present, ${String(failures)} absent`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkPrinciples(path.resolve(import.meta.dirname, "..", "..", "..", ".."));
  const failures = failureCount(lines);

  lines.forEach((line) => console.log(formatLine(line)));
  console.log(summaryLine(present, failures));

  if (failures !== 0) {
    process.exitCode = 1;
  }
}
