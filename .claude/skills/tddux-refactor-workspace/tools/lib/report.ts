// The lines a checker prints: a check row (`  [PASS] <label> -- <detail>`) or a plain text line. Rule families return
// lines and the entry prints them, so a test can assert the rows instead of stdout. No IO and no exit here.

export interface ReportRow {
  readonly kind: "row";
  readonly ok: boolean;
  readonly label: string;
  readonly detail: string;
}

export interface ReportText {
  readonly kind: "text";
  readonly text: string;
}

export type ReportLine = ReportRow | ReportText;

export function row(ok: boolean, label: string, detail: string): ReportRow {
  return { kind: "row", ok, label, detail };
}

export function text(line: string): ReportText {
  return { kind: "text", text: line };
}

// An empty detail prints no ` -- ` part.
export function formatLine(line: ReportLine): string {
  if (line.kind === "text") {
    return line.text;
  }

  return `  [${line.ok ? "PASS" : "FAIL"}] ${line.label}${line.detail === "" ? "" : ` -- ${line.detail}`}`;
}

function rows(lines: readonly ReportLine[]): ReportRow[] {
  return lines.filter((line) => line.kind === "row");
}

export function failureCount(lines: readonly ReportLine[]): number {
  return rows(lines).filter((line) => !line.ok).length;
}

// The label of every row, in order; text lines have none.
export function rowLabels(lines: readonly ReportLine[]): string[] {
  return rows(lines).map((line) => line.label);
}
