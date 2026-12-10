// Principle-backing gate, a sibling of check-principles.ts with the same line-oriented topic-token model. Asserts,
// per backing reference:
//   - red-green-refactor.md: the cycle, the two rules, Fake It, Triangulate, Obvious Implementation and the tddux-tpp
//     seam;
//   - tidying.md: structural / behavioral separation, coupling, cohesion, options, plus at least one link into
//     refactorings-catalog/<slug>.md (presence only; check-crossrefs.ts resolves links);
//   - refactoring-without-tests.md: seams, characterization test, the change algorithm, Sprout, Wrap, Subclass and
//     Override, Extract Interface.
// No draft scaffold phrase may appear in any of the three, and a missing file fails. A `## Sources` heading is
// tools/evals/check-provenance.ts's job, tree-wide. Line-oriented, so a soft-wrapped phrase cannot pass.
//   node .claude/skills/tddux-refactor-workspace/tools/check-backing.ts
import fs from "node:fs";
import path from "node:path";

import { isMain } from "../../../../tools/evals/is-main.ts";
import { failureCount, formatLine, type ReportLine, type ReportRow, row, text } from "./lib/report.ts";
import { scaffoldPatterns } from "./lib/scaffold-phrases.ts";

interface Topic {
  readonly label: string;
  readonly re: RegExp;
}

interface BackingFile {
  readonly name: string;
  // red-green-refactor.md lives in the plugin-wide references folder because tddux-red reads it too; a missing file
  // there must fail like any other, never be skipped.
  readonly pluginWide: boolean;
  readonly topics: readonly Topic[];
}

// Each topic: a label + a line-matching pattern (case-insensitive unless the link pattern).
const files: readonly BackingFile[] = [
  {
    name: "red-green-refactor.md",
    pluginWide: true,
    topics: [
      { label: "red-green-refactor cycle", re: /red-green-refactor/i },
      { label: "the two rules", re: /two rules/i },
      { label: "Fake It", re: /fake it/i },
      { label: "Triangulate", re: /triangulate/i },
      { label: "Obvious Implementation", re: /obvious implementation/i },
      { label: "tddux-tpp seam", re: /tddux-tpp/i },
    ],
  },
  {
    name: "tidying.md",
    pluginWide: false,
    topics: [
      { label: "structural change", re: /structural/i },
      { label: "behavioral change", re: /behavioral/i },
      { label: "coupling", re: /coupling/i },
      { label: "cohesion", re: /cohesion/i },
      { label: "options", re: /options/i },
      // The dirname-relative forms check-crossrefs.ts resolves (bare or ./), not ../, which from references/ would
      // resolve outside the tree.
      { label: ">=1 refactorings-catalog cross-link", re: /\]\((?:\.\/)?refactorings-catalog\/[a-z0-9-]+\.md/ },
    ],
  },
  {
    name: "refactoring-without-tests.md",
    pluginWide: false,
    topics: [
      { label: "seams", re: /seams?/i },
      { label: "characterization test", re: /characterization test/i },
      { label: "the change algorithm", re: /change algorithm/i },
      { label: "Sprout Method/Class", re: /sprout/i },
      { label: "Wrap Method/Class", re: /wrap/i },
      { label: "Subclass and Override", re: /subclass and override/i },
      { label: "Extract Interface", re: /extract interface/i },
    ],
  },
];

export interface BackingResult {
  // Every line printed before the SUMMARY line, in order.
  readonly lines: readonly ReportLine[];
  // How many of the backing references exist.
  readonly present: number;
}

const fileRows = (spec: BackingFile, filePath: string): ReportRow[] => {
  if (!fs.existsSync(filePath)) {
    return [row(false, `${spec.name} exists`, "not found")];
  }

  const content = fs.readFileSync(filePath, "utf8");
  // A topic pattern never matches a carriage return, so a CRLF line needs no trim.
  const lines = content.split('\n');
  const topicRows = spec.topics.map((topic) => {
    const hit = lines.some((line) => topic.re.test(line));

    return row(hit, `${spec.name}: ${topic.label}`, hit ? "" : "topic token absent");
  });
  const scaffold = scaffoldPatterns.find((re) => re.test(content));

  return [...topicRows, row(scaffold === undefined, `${spec.name}: no scaffold phrase`, scaffold === undefined ? "" : `matches ${String(scaffold)}`)];
};

// Reads the backing references under repoRoot and returns every line the checker prints before its SUMMARY line.
export function checkBacking(repoRoot: string): BackingResult {
  const references = path.join(repoRoot, "plugins", "tddux", "skills", "tddux-refactor", "references");
  const pluginReferences = path.join(repoRoot, "plugins", "tddux", "references");
  const filePath = (spec: BackingFile): string => path.join(spec.pluginWide ? pluginReferences : references, spec.name);

  return {
    lines: [
      text("PRIN-01/02/03 principle-backing topic + shape check"),
      text(`  references dir: ${path.relative(repoRoot, references)}`),
      text(`  plugin-wide references dir: ${path.relative(repoRoot, pluginReferences)}`),
      text(""),
      ...files.flatMap((spec) => fileRows(spec, filePath(spec))),
      text(""),
    ],
    present: files.filter((spec) => fs.existsSync(filePath(spec))).length,
  };
}

export function summaryLine(present: number, failures: number): string {
  if (failures === 0) {
    return `SUMMARY: PRIN-01/02/03 backing GREEN -- ${String(present)}/${String(files.length)} references authored with core topics`;
  }

  return `SUMMARY: PRIN-01/02/03 backing RED -- ${String(present)}/${String(files.length)} references present, ${String(failures)} check(s) FAILED (instrument-first RED baseline by design pre-content)`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const { lines, present } = checkBacking(path.resolve(import.meta.dirname, "..", "..", "..", ".."));
  const failures = failureCount(lines);

  lines.forEach((line) => console.log(formatLine(line)));
  console.log(summaryLine(present, failures));

  if (failures !== 0) {
    process.exitCode = 1;
  }
}
