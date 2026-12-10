// Four exported pure functions over a GitHub pipe table and the links around it -- parseRows, scanTables,
// findLinkTargets, findUnsupportedLinkForms -- plus ONE shared cell splitter behind all of them. Node builtins
// only, no deps.
//
// WHY a parser at all: guards in check-red-references named a specific table row in their own LABEL while
// matching anywhere in the file, so the row could be deleted outright and the guard still reported PASS. Row-scoping
// needs cells, and cells need a parse. See lib/row-guards.ts for the guards themselves.
//
// WHY THE SPLIT IS SHARED. `parseRows` SKIPS a row whose width does not match, and `scanTables` FAILS a row whose
// width does not match its header. If the two disagreed about how wide a row is, the shape guard would report clean
// while the parser silently dropped the row. So there is exactly ONE splitter, `splitCells`, and both call it. It is
// aware of a backslash-escaped pipe, which a bare `line.split("|")` miscounts as a cell boundary.
//
// SCOPE. `parseRows` has exactly ONE cell-level target: provenance/principle-backing-sources.md. INVARIANT of that
// target, which is what keeps the narrow shape safe: every line of it that starts with `|` splits into exactly 3
// cells (5 parts on `|`), header and separator rows included. Its two tables share a column count and a header
// first cell, so ONE call returns the data rows of BOTH. That is wanted: every guard over the provenance file asks
// about a row, not about which of the two tables holds it. State the invariant, not a number a later change can
// falsify.
//
// `scanTables` and `findLinkTargets`, by contrast, are GENERAL over any tree a caller hands them, so they carry no
// per-file measurement at all and none may be added: their callers assert what they SAW each run, via an
// anti-vacuity leg on a seen-count, which is a live assertion where a comment is not.
//
// This is NOT a Markdown parser and must never become one. It handles exactly the shape these documents actually
// use, and FAILS CLOSED on anything else: a row whose cell count does not match is SKIPPED rather than guessed at,
// and row-guards.ts turns "row not found" into a loud FAIL via its exactly-one-row rule. A skipped row can therefore
// never pass silently.
//
// "The shape these documents use" includes a GFM-legal INDENTED row (up to three leading spaces), which both
// scanners RECOGNISE rather than skip -- see tableRowRe. An unrecognised table would be skipped SILENTLY, and no
// seen-count can catch it.
//
// `scanTables` and `findLinkTargets` are pure and disk-free so their classification is fixture-testable, and both
// are FENCE-AWARE: a fenced line is neither a table row nor a link site, and it closes any table that was open.
// Neither can report a problem on empty text -- "no ragged tables" and "no links" are both true of an empty
// document -- so each caller in check-red-references carries its own anti-vacuity leg on the count of things it
// actually saw.
//
// A third scanner, `findUnsupportedLinkForms`, reports the link forms `findLinkTargets` cannot extract, so the
// package-link gate fails on them instead of passing them unchecked.

export type LinkKind = "anchor" | "absolute" | "scheme" | "relative";

export interface LinkTarget {
  readonly line: number;
  readonly raw: string;
  readonly kind: LinkKind;
}

export interface LinkForm {
  readonly line: number;
  readonly form: string;
}

export interface TableScan {
  readonly tables: number;
  readonly offenders: readonly string[];
}

interface OpenFence {
  readonly run: string;
  readonly line: number;
}

// A separator cell: three or more dashes, optionally colon-aligned on either side.
const separatorCellRe = /^:?-{3,}:?$/;

// THE one row recognizer, shared for the same reason as the one cell splitter below. GFM allows up to THREE leading
// spaces on a table row; at four it is an indented code block and not a row at all, which is why the bound is exact
// rather than `\s*`. Both consumers test THIS constant, so they cannot drift apart about what counts as a row.
const tableRowRe = /^ {0,3}\|/;

// A fence open or close: up to three leading SPACES (a tab is indented code), then three or more backticks or
// tildes, then the rest of the line. A fence closes only on the opener's character, a run at least as long as the
// opener's, and nothing but whitespace after it, so a shorter inner fence, a tilde fence inside a backtick fence,
// or a line with an info string does not end it.
const fenceRe = /^ {0,3}(`{3,}|~{3,})(.*)$/;

// One inline link. The target excludes whitespace and `)`, and an optional quoted title is consumed so it never
// lands in the captured target.
const linkRe = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

// Link forms linkRe does not extract. A line matching one of these carries a link nobody resolves.
const unsupportedLinkForms = [
  { form: "reference-style definition", re: /^ {0,3}\[[^\]]+\]:/ },
  { form: "angle-bracket destination", re: /\]\(\s*</ },
  { form: "single-quoted link title", re: /\]\([^)\s]+\s+'/ },
  { form: "HTML href/src attribute", re: /\b(?:href|src)\s*=/i },
] as const;

// THE one cell splitter. Trimmed cells of a pipe-table line, with the two empty ends produced by the leading and
// trailing pipe already dropped. A backslash-escaped pipe is part of its cell, not a boundary: `a \| b` is ONE cell.
const splitCells = (line: string): string[] => {
  const parts: string[] = [];
  // Stryker disable next-line StringLiteral: the first part is the text before the leading pipe, which slice(1, -1) drops
  let current = "";
  let escaped = false;

  [...line].forEach((char) => {
    // Keep the escape AND the character it escapes -- consuming the pair is what stops an escaped pipe being read as
    // a boundary.
    if (escaped || char !== "|") {
      current += char;
      escaped = !escaped && char === "\\";

      return;
    }

    parts.push(current);
    current = "";
  });

  parts.push(current);

  return parts.slice(1, -1).map((cell) => cell.trim());
};

// Walk every line once, tracking fence state, and hand each line to a visitor with its ONE-BASED number and
// whether it is fenced -- true for an opening delimiter and the lines after it, false again from the closing
// delimiter on, which holds nothing a visitor reads. An
// unterminated fence leaves every following line fenced, and skipped content is the SILENT direction for a link
// gate, so the open fence is returned for the caller to report. Fences inside list items and blockquotes are not
// modelled: a list-item fence usually ends up unterminated (returned, loud), and a blockquote fence's content is
// scanned (loud).
const scanLines = (
  text: string,
  visit: (line: string, lineNumber: number, fenced: boolean) => void,
): { readonly line: number } | null => {
  // An object, so the open fence the callback sets is not narrowed away after the walk.
  const state: { open: OpenFence | null } = { open: null };

  text.split(/\r?\n/).forEach((line, index) => {
    const fence = fenceRe.exec(line);

    if (fence !== null) {
      // Stryker disable next-line StringLiteral: a match always sets both groups, so neither default is ever read
      const [, run = "", rest = ""] = fence;

      // A backtick opener's info string may not hold a backtick, so such a line is not a fence. A run is one character
      // repeated, so it holds the opener's run exactly when it is of the same character and at least as long.
      if (state.open === null && (!run.includes("`") || !rest.includes("`"))) {
        state.open = { run, line: index + 1 };
      } else if (state.open !== null && run.includes(state.open.run) && rest.trim() === "") {
        // A closing delimiter holds no table row and no link, so it is visited as an unfenced line.
        state.open = null;
      }
    }

    visit(line, index + 1, state.open !== null);
  });

  return state.open === null ? null : { line: state.open.line };
};

// Data rows of a GitHub pipe table, as arrays of trimmed cell strings, in document order. A row of any width other
// than columnCount is SKIPPED; the header is dropped by the value of its first cell, not by position.
export function parseRows(text: string, columnCount: number, headerFirstCell: string): string[][] {
  const rows: string[][] = [];

  for (const line of text.split(/\r?\n/)) {
    if (!tableRowRe.test(line)) {
      continue;
    }

    const cells = splitCells(line);

    // Width mismatch: SKIP. Never guess at which cell is missing -- the caller's exactly-one-row rule reports the
    // resulting absence as a failure, so this fails closed.
    if (cells.length !== columnCount) {
      continue;
    }

    if (cells.every((cell) => separatorCellRe.test(cell))) {
      continue;
    }

    // Header dropped BY VALUE, so a table that gains a leading caption row does not lose a data row (and a document
    // with two same-shaped tables drops both headers).
    if (cells[0] === headerFirstCell) {
      continue;
    }

    rows.push(cells);
  }

  return rows;
}

// Every pipe table in a document, checked for a RAGGED row -- one whose cell count differs from the count set by
// the first pipe row of its run. A run of consecutive pipe-leading lines is one table. Any other line closes it,
// including a fenced one. The separator row is not special, since a well-formed table's separator is the same width
// as its header.
//
// Deleting a data cell TOGETHER WITH its pipe leaves a row that renders as short in GFM and that `parseRows`
// silently SKIPS; this finds it. Deleting only the cell CONTENT and keeping the pipe is a different mutation -- the
// row stays the right width and the two render identically -- so it belongs to an empty-cell guard, not here.
//
// Returns the number of tables SEEN, and one offender string per table carrying at least one ragged row. The table
// count is what lets a caller assert it scanned something: this function cannot report an offender on empty text.
export function scanTables(text: string): TableScan {
  const offenders: string[] = [];
  let tables = 0;
  let open: { headerLine: number; width: number; ragged: { line: number; width: number }[] } | null = null;

  const closeTable = (): void => {
    if (open !== null && open.ragged.length > 0) {
      const detail = open.ragged.map(({ line, width }) => `line ${String(line)} is ${String(width)}`).join(", ");

      offenders.push(
        `table at line ${String(open.headerLine)}: header is ${String(open.width)} wide, but ${String(open.ragged.length)} row(s) differ -- ${detail}`,
      );
    }

    open = null;
  };

  scanLines(text, (line, lineNumber, fenced) => {
    if (fenced || !tableRowRe.test(line)) {
      closeTable();

      return;
    }

    const width = splitCells(line).length;

    if (open === null) {
      tables++;
      open = { headerLine: lineNumber, width, ragged: [] };

      return;
    }

    if (width !== open.width) {
      open.ragged.push({ line: lineNumber, width });
    }
  });

  closeTable();

  return { tables, offenders };
}

// Every inline link target in a document, classified, in document order. Pure and disk-free ON PURPOSE: the
// classification is the part worth a fixture, and resolving a path against a real tree is the caller's job.
//
// Kinds: `anchor` for a same-document fragment, `absolute` for a drive-letter, root, UNC or `file:` path, `scheme`
// for any other URI scheme, `relative` for everything else. Only `relative` is resolvable against a directory; an
// `absolute` target can never be inside a package, so a caller checking package links fails it.
export function findLinkTargets(text: string): LinkTarget[] {
  const targets: LinkTarget[] = [];

  scanLines(text, (line, lineNumber, fenced) => {
    if (fenced) {
      return;
    }

    // linkRe's lastIndex is 0 here: the loop below and replace() both leave it at 0.
    let match: RegExpExecArray | null;

    while ((match = linkRe.exec(line)) !== null) {
      // Stryker disable next-line StringLiteral: the group is not optional, so a match always sets it and the default is never read
      const [, raw = ""] = match;

      targets.push({ line: lineNumber, raw, kind: linkKind(raw) });
    }
  });

  return targets;
}

// Every link form in a document that `findLinkTargets` does not extract: reference-style definitions, angle-bracket
// destinations, single-quoted titles, HTML `href`/`src` attributes, and, on a line with none of those, any `](` the
// extractor did not consume (an "unparsed link"), plus a fence still open at the end of the file (an "unterminated
// fence", at its opener), which hid every later line. This is the loud partner of `findLinkTargets`: a form listed
// here is never extracted, so the caller must fail on it.
//
// Fence-aware like `findLinkTargets`. Inline code is NOT stripped, on purpose, so a form inside backticks also
// reports: the error is a loud false failure, never a silent pass.
export function findUnsupportedLinkForms(text: string): LinkForm[] {
  const found: LinkForm[] = [];

  const unterminated = scanLines(text, (line, lineNumber, fenced) => {
    if (fenced) {
      return;
    }

    const forms: string[] = unsupportedLinkForms.filter(({ re }) => re.test(line)).map(({ form }) => form);

    // Any `](` left after removing the links linkRe reads is a link it could not read: nested or escaped brackets, a
    // parenthesised title, or link text that started on an earlier line.
    if (forms.length === 0 && line.replace(linkRe, "").includes("](")) {
      forms.push("unparsed link");
    }

    forms.forEach((form) => found.push({ line: lineNumber, form }));
  });

  // Every line after an unterminated fence was skipped, so its links went unchecked.
  if (unterminated !== null) {
    found.push({ line: unterminated.line, form: "unterminated fence" });
  }

  return found;
}

const linkKind = (raw: string): LinkKind => {
  if (raw.startsWith("#")) {
    return "anchor";
  }

  // A drive letter and `file:` are tested before the scheme, which would otherwise match them.
  if (/^([a-z]|file):/i.test(raw) || raw.startsWith("/") || raw.startsWith("\\")) {
    return "absolute";
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) {
    return "scheme";
  }

  return "relative";
};
