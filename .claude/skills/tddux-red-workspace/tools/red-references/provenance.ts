// Checks over provenance/principle-backing-sources.md, the repository-only map of who backs each tddux-red
// recommendation and how the backing was checked. Every check that opens that file carries its path in its label.
import { findBookCitedAsOwned } from "../lib/provenance-honesty.ts";
import { type ReportLine, row } from "../lib/report.ts";
import { type GuardResult, rowScopedGuards } from "../lib/row-guards.ts";

export interface ProvenanceContext {
  // The provenance file's text, or null when it does not exist.
  readonly provenance: string | null;
}

export const provenanceLabel = "provenance/principle-backing-sources.md";

// The tier and named-source topics. Each is one word or hyphenated term, so a match anywhere in the file is a match on
// one of its lines; a missing file fails every topic.
const provenanceTopics = [
  { label: "owned/oracle-verified tier", re: /oracle-verified/i },
  { label: "no-oracle tier", re: /no-oracle/i },
  { label: "named Phase-17 source (Khorikov)", re: /Khorikov/i },
] as const;

// The honesty gate and the tier topics. The honesty gate fails any row tagged "Owned; oracle-verified ..." whose
// Source cell still cites Kent Beck, Test-Driven Development by Example, which is summary-only and never gateable; it
// emits nothing when the file is missing, and the roster's exact count is what catches that.
export function provenanceTiers(context: ProvenanceContext): ReportLine[] {
  const lines: ReportLine[] = [];

  if (context.provenance !== null) {
    const bookOwnedViolations = findBookCitedAsOwned(context.provenance);

    lines.push(
      row(
        bookOwnedViolations.length === 0,
        `${provenanceLabel}: D-05 honesty gate (no Owned row cites the book)`,
        bookOwnedViolations.length === 0 ? "" : `violating rows: ${bookOwnedViolations.join(", ")}`,
      ),
    );
  }

  provenanceTopics.forEach((topic) => {
    const hit = context.provenance !== null && topic.re.test(context.provenance);

    lines.push(row(hit, `${provenanceLabel}: ${topic.label}`, hit ? "" : "topic token absent"));
  });

  return lines;
}

// The row-scoped guards, one report row each. They need parsed cells rather than a line match. A missing file reads
// as "" and every guard fails on "".
export const rowGuards: readonly { readonly label: string; readonly run: (text: string) => GuardResult }[] = [
  { label: `${provenanceLabel}: [2ig] failure-versus-error boundary ROW backed`, run: rowScopedGuards.failureVsErrorRowBacked },
  { label: `${provenanceLabel}: [2ig] classify-first seam ROW backed with the canonical tier`, run: rowScopedGuards.seamRowBacked },
  { label: `${provenanceLabel}: [2ig] Three Laws spine ROW backed`, run: rowScopedGuards.threeLawsRowBacked },
  { label: `${provenanceLabel}: [2ig] kanban-cycle essay named IN THE ROW`, run: rowScopedGuards.kanbanEssayNamedInRow },
];

export function provenanceRows(context: ProvenanceContext): ReportLine[] {
  // Stryker disable next-line StringLiteral: any text without a pipe table gives every guard the same found-0 verdict as ""
  const provenanceText = context.provenance ?? "";

  return rowGuards.map((guard) => {
    const { ok, why } = guard.run(provenanceText);

    return row(ok, guard.label, ok ? "" : why);
  });
}
