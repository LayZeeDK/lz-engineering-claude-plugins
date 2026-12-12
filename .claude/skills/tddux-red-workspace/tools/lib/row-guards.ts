// ROW-SCOPED guards for check-red-references, all over the table in provenance/principle-backing-sources.md; the
// checker hands them that file's text, and their labels name that file.
//
// Every export here is a PURE function returning `{ ok, why }`, so it maps 1:1 onto the checker's report funnel
// and onto an in-memory test fixture. Node builtins only, no deps.
//
// WHY THIS MODULE EXISTS. Guards that named a specific table row in their own LABEL while their needle matched
// ANYWHERE in the file let decoy prose (a Sources bullet, a section lead-in, a cross-link) keep them PASSing with the
// row gone. Fix: parse the row, key on its FULL name, and assert the specific cell.
//
// Every retired guard is recorded BY NAME in retiredLabels below, and the checker's roster gate asserts none of
// those labels is still emitted; that is what makes a retirement an assertion rather than an absence.
//
// THE INVARIANT THIS MODULE ENFORCES ON ITSELF: EXACTLY ONE ROW, OR FAIL (`oneRow`). A lookup that quietly finds
// ZERO rows and reports "no violations" is a guard that cannot fail, which is worse than no guard. Every row lookup
// here is exactly-one-or-FAIL, and the `why` names how many were found. The tests prove it with a DUPLICATED-row
// fixture as well as an empty-text one, because finding two is as wrong as finding none.
import { parseRows } from "./pipe-table.ts";

export interface GuardResult {
  readonly ok: boolean;
  readonly why: string;
}

type Row = readonly string[];

// Column indices keyed BY NAME, never by a magic number at the call site.
const backingColumns = 3;
// Stryker disable next-line StringLiteral: the header row's first cell matches no guard's predicate, so keeping the header changes no lookup
const backingHeader = "Recommendation";
const backing = { Recommendation: 0, Source: 1, Tier: 2 } as const;

const ok = (): GuardResult => ({ ok: true, why: "" });
const fail = (why: string): GuardResult => ({ ok: false, why });

// parseRows keeps only rows of backingColumns cells, so every column index is present.
// Stryker disable next-line StringLiteral: every row comes from parseRows with backingColumns cells, so the fallback is never read
const cell = (row: Row, column: number): string => row[column] ?? "";

// Exactly one matching row, or a failure naming how many were found, so an empty match never passes.
const oneRow = (
  rows: readonly Row[],
  predicate: (row: Row) => boolean,
  description: string,
): { readonly row: Row | undefined; readonly why: string } => {
  const matches = rows.filter(predicate);

  if (matches.length !== 1) {
    return { row: undefined, why: `expected exactly ONE ${description}, found ${String(matches.length)}` };
  }

  // Stryker disable next-line StringLiteral: the caller reads why only when no row was found
  return { row: matches[0], why: "" };
};

const backingRows = (text: string): Row[] => parseRows(text, backingColumns, backingHeader);

interface RowCellGuard {
  readonly rows: readonly Row[];
  readonly predicate: (row: Row) => boolean;
  readonly description: string;
  readonly column: number;
  readonly columnName: string;
  readonly cellRe: RegExp;
  readonly expectation: string;
}

// Shared shape: resolve exactly one row by its FULL name, then assert one named cell.
const rowCellGuard = ({ rows, predicate, description, column, columnName, cellRe, expectation }: RowCellGuard): GuardResult => {
  const { row, why } = oneRow(rows, predicate, description);

  if (!row) {
    return fail(why);
  }

  if (!cellRe.test(cell(row, column))) {
    return fail(`${description}: its ${columnName} cell does not ${expectation} -- cell reads "${cell(row, column)}"`);
  }

  return ok();
};

// The old needle /failure|error boundary/i was satisfied by prose lines carrying the bare word "failure".
export const failureVsErrorRowBacked = (text: string): GuardResult =>
  rowCellGuard({
    rows: backingRows(text),
    predicate: (r) => /failure-versus-error boundary/i.test(cell(r, backing.Recommendation)),
    description: "the failure-versus-error boundary backing row",
    column: backing.Source,
    columnName: "Source",
    cellRe: /Fowler[\s\S]*Refactoring 2nd Edition Ch\. 4/i,
    expectation: "name Fowler's Refactoring 2e Ch. 4",
  });

// The old needle /seam|handoff/i was satisfied by prose lines. Asserts the CANONICAL no-oracle tier string, not
// merely a non-empty tier: a bare non-empty check cannot fail on this table and is not acceptable.
export const seamRowBacked = (text: string): GuardResult =>
  rowCellGuard({
    rows: backingRows(text),
    predicate: (r) => /Classify-first and the forward tddux-tpp handoff/i.test(cell(r, backing.Recommendation)),
    description: "the classify-first / forward tddux-tpp handoff backing row",
    column: backing.Tier,
    columnName: "Access tier",
    cellRe: /^Unowned; high-confidence core only \(no-oracle\)\.?$/i,
    expectation: "match the canonical no-oracle tier string",
  });

// The old needle was kept PASSing by the section lead-in.
export const threeLawsRowBacked = (text: string): GuardResult =>
  rowCellGuard({
    rows: backingRows(text),
    predicate: (r) => /Three Laws of TDD spine/i.test(cell(r, backing.Recommendation)),
    description: "the Three Laws of TDD spine backing row",
    column: backing.Source,
    columnName: "Source",
    cellRe: /Robert C\. Martin/,
    expectation: "name Robert C. Martin",
  });

// The old needle was kept PASSing by a prose bullet. Asserts the row names the owned ESSAY and NOT the book: the
// honesty gate fails any row citing the book with a tier beginning `Owned`, so a revert to the book would be caught
// twice -- but only if this guard looks at the ROW's own cell.
export const kanbanEssayNamedInRow = (text: string): GuardResult => {
  const rows = backingRows(text);
  const predicate = (r: Row): boolean => /clear the compile error/i.test(cell(r, backing.Recommendation));
  const guard = rowCellGuard({
    rows,
    predicate,
    description: "the clear-the-compile-error backing row",
    column: backing.Source,
    columnName: "Source",
    cellRe: /TDD is Kanban for Code/,
    expectation: "name the owned kanban-cycle essay",
  });

  if (!guard.ok) {
    return guard;
  }

  // The guard found exactly one such row, so this reads that row's Source cell.
  if (rows.some((r) => predicate(r) && /Test-Driven Development by Example/i.test(cell(r, backing.Source)))) {
    return fail("the clear-the-compile-error backing row cites the BOOK, not the owned essay");
  }

  return ok();
};

export const rowScopedGuards = {
  failureVsErrorRowBacked,
  seamRowBacked,
  threeLawsRowBacked,
  kanbanEssayNamedInRow,
};

// The superseded file-scoped needles, replicated here EXACTLY as the checker evaluated them (per line, over the
// whole file). They exist for one purpose: the tests assert each one PASSES on the same evasion fixture its
// replacement FAILS, so the "catches an evasion the old guard passed" evidence is committed. One entry per row-scoped
// guard, and the tests assert that parity so the two sets cannot drift apart.
const fileScoped =
  (re: RegExp) =>
  (text: string): boolean =>
    // Stryker disable next-line Regex: no needle is anchored or matches a line break, so a CRLF line left unsplit gives the same verdict
    text.split(/\r?\n/).some((line) => re.test(line));

export const oldNeedles = {
  failureVsErrorRowBacked: fileScoped(/failure|error boundary/i),
  seamRowBacked: fileScoped(/seam|handoff/i),
  threeLawsRowBacked: fileScoped(/three laws/i),
  kanbanEssayNamedInRow: fileScoped(/TDD is Kanban for Code/),
};

// The EIGHTY retired labels AS EMITTED. The checker composes `<filename>: <label>` inside the FILES loop and emits a
// post-loop label verbatim, so these are the strings the roster gate's retired-label assertion must look for -- NOT
// the bare `label` values in FILES. Getting the composition wrong makes the assertion TRUE ON NOTHING: a mistyped
// retired label is trivially "not emitted", so the roster gate is blind to a transcription error by construction,
// which is why these were transcribed from a CAPTURED RUN of the battery rather than from the source or from memory.
//
// SHAPES VARY, and these are the likely transcription errors:
//   * two early originals carry NO bracket prefix at all;
//   * the auto-generated scaffold label puts its bracket prefix FIRST, before the filename;
//   * the byte-identity label has NO colon after the filename;
//   * the owned-source count label has no filename prefix at all, because it reported across two files.
// Adding a prefix that does not exist, or normalising a shape, would make that entry unmatchable.
export const retiredLabels: readonly string[] = [
  "principle-backing.md: Three Laws backing row",
  "principle-backing.md: tddux-tpp seam backing row",
  "principle-backing.md: [j9m] test-double taxonomy backing row",
  "principle-backing.md: [j9m] failure-vs-error boundary row",
  "principle-backing.md: [wev G16] kanban-cycle essay named as the owned surface",
  "test-double-taxonomy.md: [wev G8] Bernhardt row names a specific delivery",
  "test-double-taxonomy.md: [j9m] table of contents",
  "test-double-taxonomy.md: [j9m] lifetime axis",
  "test-double-taxonomy.md: [j9m] bare-stub collision headline",
  "test-double-taxonomy.md: [j9m] defines-vs-uses column",
  "test-double-taxonomy.md: [j9m] Self Shunt disclosure model",
  "test-double-taxonomy.md: [j9m] Saboteur polarity caveat",
  "test-double-taxonomy.md: [j9m] Overspecified Software citation",
  "test-double-taxonomy.md: [j9m] Cooper false-friend caveat",
  "test-double-taxonomy.md: [j9m] degraded-scan confidence caveat",
  "test-double-taxonomy.md: [j9m] appendices not exhaustive",
  "test-double-taxonomy.md: [j9m] authority is per cell",
  "test-double-taxonomy.md: [j9m] Meszaros scoped as a reference frame, not the spine",
  "test-double-taxonomy.md: [j9m] inherited disagreement named",
  "test-double-taxonomy.md: [j9m] no declared precedence for the TDD content sources",
  "test-double-taxonomy.md: [wev G6] three-axis count named",
  "test-double-taxonomy.md: [wev G7] never-assert-an-empty-cell doctrine stated",
  "test-double-taxonomy.md: [wev G9] tier assertions are version-bound",
  "test-double-taxonomy.md: [wev G10] transcript mistranscription named",
  "test-double-taxonomy.md: [wev G13] independent vocabularies, no seniority claim",
  "test-double-taxonomy.md: [2ig] five-kind count attributed to the hierarchy figure",
  "test-double-taxonomy.md: [2ig] prose states four by folding two members",
  "test-double-taxonomy.md: [2ig] the five kinds enumerated as direct subtypes",
  "test-double-taxonomy.md: [2ig] naming citation versus meaning citation",
  "test-double-taxonomy.md: [2ig] Temporary Test Stub relationship on the lifecycle axis",
  "test-double-taxonomy.md: [2ig] contested-word absence hedged to the swept scope",
  "test-double-taxonomy.md: [2ig] numeral absence hedged to the parts read end to end",
  "test-double-taxonomy.md: [2ig] positive remote-variant finding across an address space",
  "test-double-taxonomy.md: [2ig] do-nothing hook is the real near-miss trap",
  "test-double-taxonomy.md: [2ig] non-optional kanban qualifier carried",
  "[j9m] test-double-taxonomy.md: no scaffold phrase",
  "test-double-taxonomy.md: [wev G1] no invented term",
  "test-double-taxonomy.md: [wev G2] no empty-cell assertion",
  "test-double-taxonomy.md: [wev G3] no skill-relative self-reference",
  "test-double-taxonomy.md: [wev G4] no unaudited-mapping caveat",
  "test-double-taxonomy.md: [wev G5] no degraded-scan carve-out",
  "test-double-taxonomy.md: [wev G11] no non-occurring Metz term",
  "test-double-taxonomy.md: [wev G12] no superseded two-axis or four-cell wording",
  "test-double-taxonomy.md: [2ig] no set-scoped emptiness assertion",
  "test-double-taxonomy.md: [2ig] no deliberate-negative intent inference",
  "test-double-taxonomy.md: [2ig] no every-available-name universal quantifier",
  "test-double-taxonomy.md: [2ig] no possessive five-kinds attribution",
  "test-double-taxonomy.md: [2ig] no two-appendix count",
  "test-double-taxonomy.md: [2ig] no only-occurrence skeleton phrasing",
  "test-double-taxonomy.md: [gap] no chronology or seniority token",
  "[j9m] test-double-taxonomy.md byte-identical across all three skills",
  "test-double-taxonomy.md: [2ig] Bernhardt row names a specific delivery",
  "test-double-taxonomy.md: [2ig] Temporary Test Stub row states its relationship",
  "principle-backing.md: [2ig] test-double taxonomy ROW backed",
  "test-double-taxonomy.md: [2ig] mapped-source count re-derived",
  "test-double-taxonomy.md: [2ig] cell count re-derived from the axes",
  "test-double-taxonomy.md: [2ig] axis count re-derived",
  "test-double-taxonomy.md: [2ig] cell row count re-derived",
  "[2ig] owned-source count re-derived across both files",
  "test-double-taxonomy.md: [2ig] kinds count re-derived from the enumeration",
  "test-double-taxonomy.md: [2ig] closing-qualifier count re-derived",
  "test-double-taxonomy.md: [2ig] ambiguity survey counts re-derived",
  "test-double-taxonomy.md: [2ig] no empty data cell in the per-author table",
  "test-double-taxonomy.md: [gap] no chronology or seniority phrase (wrap-proof)",
  // The attribution gate: its subject, the attribution of the mockist school's name, left the shipped text.
  "[lc9] mockist label attributed to Fowler at both sites",
  // Relabelled, not removed: these checks read provenance/principle-backing-sources.md and now name it.
  "principle-backing.md: owned/oracle-verified tier",
  "principle-backing.md: no-oracle tier",
  "principle-backing.md: named Phase-17 source (Khorikov)",
  "principle-backing.md: D-05 honesty gate (no Owned row cites the book)",
  "principle-backing.md: [2ig] failure-versus-error boundary ROW backed",
  "principle-backing.md: [2ig] classify-first seam ROW backed with the canonical tier",
  "principle-backing.md: [2ig] Three Laws spine ROW backed",
  "principle-backing.md: [2ig] kanban-cycle essay named IN THE ROW",
  "principle-backing.md: [23.1] every recommendation row has a provenance row",
  // The eval-gate divergence paragraph left the shipped text, and the advanced-red topic was relabelled.
  "vitest-typescript-mechanics.md: [j9m] instrument divergence recorded",
  "vitest-typescript-mechanics.md: ADV forward-pointer",
  // The checks of the shipped principle-backing.md, deleted on Lars's 2026-12-04 ruling.
  "principle-backing.md: >= 1 recommendation link",
  "principle-backing.md: no scaffold phrase",
  "principle-backing.md: no stale deferral marker",
  "principle-backing.md: [23.1] same recommendation rows as provenance/principle-backing-sources.md",
];
