// Applies each evasion entry to a copy of the files the gate reads, runs the gate, and prints each verdict. The rules
// the comments number are the nine hard rules in check-rgr-routing.evasions.ts. Repository-only; nothing here ships
// with the plugin.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { type CheckedEvasion, countOf, type Evasion, type Mutation, parseEvasions, refusal } from "./shape.ts";

const gatePath = join(import.meta.dirname, "..", "check-rgr-routing.ts");

export interface GateRun {
  readonly code: number;
  readonly out: string;
}

// The gate run that the error execFileSync throws describes: a non-zero exit carries its status and output, and a gate
// that never ran or was killed by a signal carries none, which still counts as a red gate.
export function gateRunOf(error: unknown): GateRun {
  if (!(error instanceof Error)) {
    throw error;
  }

  const status = "status" in error ? error.status : undefined;
  const stdout = "stdout" in error ? error.stdout : undefined;
  const stderr = "stderr" in error ? error.stderr : undefined;

  return {
    code: typeof status === "number" ? status : 1,
    out: `${typeof stdout === "string" ? stdout : ""}${typeof stderr === "string" ? stderr : ""}`,
  };
}

// Exit code measured directly from the child, never through a pipe (rule 4).
export function spawnGate(copyRoot: string): GateRun {
  try {
    const out = execFileSync(process.execPath, [gatePath], {
      encoding: "utf8",
      env: { ...process.env, RGR_ROUTING_ROOT: copyRoot },
      // Stryker disable next-line ArrayDeclaration: an empty list pipes all three streams, and the gate reads no stdin, so it runs and reports the same
      stdio: ["ignore", "pipe", "pipe"],
    });

    return { code: 0, out };
  } catch (error) {
    return gateRunOf(error);
  }
}

type Applied = { readonly landed: false } | { readonly landed: true; readonly result: GateRun; readonly restored: boolean };

function sha(file: string): string {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function applyMutation(copyRoot: string, entry: Mutation, runGate: () => GateRun): Applied {
  const target = join(copyRoot, ...entry.file.split("/"));
  const before = sha(target);
  const original = readFileSync(target, "utf8");
  const mutated = original.replace(entry.find, entry.repl);

  // RULE 1 -- a non-applying anchor is a BAD TEST, never a pass.
  if (mutated === original) {
    return { landed: false };
  }

  let result: GateRun;

  try {
    writeFileSync(target, mutated);
    result = runGate();
  } finally {
    // RULE 2 -- restore in a finally, and verify.
    writeFileSync(target, original);
  }

  return { landed: true, result, restored: sha(target) === before };
}

function failLinesOf(out: string): string[] {
  return out.split("\n").filter((l) => l.includes("[FAIL]"));
}

function tallyOf(caught: number, opens: number, ceilings: number): string {
  return `${caught} CAUGHT, ${opens} OPEN, ${ceilings} unclosable CEILING`;
}

type OutcomeKind = "caught" | "open" | "ceiling" | "green" | "failure";

interface Outcome {
  readonly kind: OutcomeKind;
  readonly lines: readonly string[];
}

function failOutcome(lines: readonly string[]): Outcome {
  return { kind: "failure", lines };
}

function judgeEntry(ev: CheckedEvasion, result: GateRun): Outcome {
  const failLines = failLinesOf(result.out);

  if (ev.verdict === "caught") {
    // RULE 3 -- require the expected NAMED label, not merely a red gate.
    if (result.code !== 0 && failLines.some((l) => l.includes(ev.expect))) {
      return { kind: "caught", lines: [`  [CAUGHT  ] ${ev.id} (${ev.tracker}) -- ${ev.expect}`] };
    }

    return failOutcome([
      `  [EVADED  ] ${ev.id} (${ev.tracker}) -- gate exit ${result.code}, expected a FAIL line containing "${ev.expect}"${result.code !== 0 ? ` (gate WAS red, but on other checks: ${failLines.length} failure(s))` : ""}`,
      `             claim defeated: ${ev.claim}`,
      `             ${ev.what}`,
    ]);
  }

  // RULES 6 + 8 -- a non-caught entry is an honest record of a hole, not a pass, and its KIND is reported: a ceiling
  // really does evade by design, an open entry is work not yet done. If the gate now catches it, the record is stale
  // and the entry is a failure, no longer a hole.
  if (result.code !== 0) {
    return failOutcome([
      `  [VERDICT ] ${ev.id} (${ev.tracker}) -- recorded ${ev.verdict}, measured caught: the gate now catches this entry; record it as caught with its FAIL label`,
      ...failLines.map((line) => `             ${line.trim()}`),
    ]);
  }

  const unclosable = ev.verdict === "ceiling";
  const note = unclosable ? " (EVADES, unclosable by construction)" : " (EVADES -- OPEN WORK, not by design)";

  return {
    kind: ev.verdict,
    lines: [`  [${unclosable ? "CEILING " : "OPEN    "}] ${ev.id} (${ev.tracker}) -- gate exit ${result.code}${note}`, `             ${ev.ceiling}`],
  };
}

function judgeStayGreen(ev: Mutation, result: GateRun): Outcome {
  if (result.code === 0) {
    return { kind: "green", lines: [`  [GREEN   ] ${ev.id} -- gate stays at exit 0`] };
  }

  return failOutcome([`  [FALSE + ] ${ev.id} -- gate exit ${result.code}; ${ev.what}`, ...failLinesOf(result.out).map((line) => `             ${line.trim()}`)]);
}

function visitOutcomes<TEntry extends Mutation>(applied: Applied, entry: TEntry, label: string, judge: (entry: TEntry, result: GateRun) => Outcome): readonly Outcome[] {
  // RULE 1 -- a non-applying anchor is a BAD TEST, never a pass.
  if (!applied.landed) {
    return [failOutcome([`  [BAD TEST] ${label} -- anchor did not match ${entry.file}; this entry proves NOTHING until its anchor is repaired`])];
  }

  const restore = applied.restored ? [] : [failOutcome([`  [RESTORE ] ${entry.id} -- FILE NOT RESTORED, investigate immediately`])];

  return [judge(entry, applied.result), ...restore];
}

export interface RunOptions {
  readonly entries: readonly Evasion[];
  readonly stayGreen: readonly Mutation[];
  readonly only: string | null | undefined;
  readonly runGate: () => GateRun;
  readonly copyRoot: string;
  readonly print: (line: string) => void;
  readonly printError: (line: string) => void;
}

export interface RunOutcome {
  readonly exitCode: 0 | 1 | 2;
  readonly failures: number;
  readonly tally: string;
}

export function runEvasions(options: RunOptions): RunOutcome {
  const { only, runGate, copyRoot, print } = options;
  const refused = refusal(options.entries, options.stayGreen, only);

  if (refused.length > 0) {
    refused.forEach((line) => print(line));

    return { exitCode: 1, failures: 1, tally: tallyOf(0, 0, 0) };
  }

  const entries = parseEvasions(options.entries).checked;
  const visits = (id: string): boolean => !only || id === only;

  print("rgr-routing EVASION suite -- each recorded evasion applied against the real gate");
  print(`  entries: ${entries.length} (${countOf(entries, "caught")} caught, ${countOf(entries, "open")} OPEN work, ${countOf(entries, "ceiling")} unclosable ceilings)`);
  print("");

  // RULE 5 -- refuse to run against a red baseline.
  const baseline = runGate();

  if (baseline.code !== 0) {
    options.printError(`FATAL: baseline gate exits ${baseline.code}, not 0. Every verdict below would be meaningless. Fix the gate first.`);

    return { exitCode: 2, failures: 0, tally: tallyOf(0, 0, 0) };
  }

  print("  baseline gate: exit 0 (verified before any mutation)\n");

  // Each visit prints its lines as soon as it is judged, so a long run shows progress.
  const visit = <TEntry extends Mutation>(entry: TEntry, label: string, judge: (entry: TEntry, result: GateRun) => Outcome): readonly Outcome[] => {
    const outcomes = visitOutcomes(applyMutation(copyRoot, entry, runGate), entry, label, judge);

    outcomes.forEach((outcome) => outcome.lines.forEach((line) => print(line)));

    return outcomes;
  };
  const visited = [
    ...entries.filter((ev) => visits(ev.id)).flatMap((ev) => visit(ev, `${ev.id} (${ev.tracker})`, judgeEntry)),
    ...options.stayGreen.filter((ev) => visits(ev.id)).flatMap((ev) => visit(ev, ev.id, judgeStayGreen)),
  ];

  // The tree must be exactly as we found it.
  const final = runGate();

  print("");
  print(`  final gate after all restores: exit ${final.code}`);

  const leaked = final.code === 0 ? [] : [failOutcome(["  [ERROR   ] the gate is not GREEN after restores -- a mutation leaked"])];

  leaked.forEach((outcome) => outcome.lines.forEach((line) => print(line)));
  print("");

  const outcomes = [...visited, ...leaked];
  const countKind = (kind: OutcomeKind): number => outcomes.filter((outcome) => outcome.kind === kind).length;
  const failures = countKind("failure");
  const tally = tallyOf(countKind("caught"), countKind("open"), countKind("ceiling"));

  if (failures === 0) {
    // GREEN means "nothing unaccounted", NOT "nothing left to do" -- the OPEN count is the backlog and
    // it is printed on the same line so the word GREEN can never be read as covering it.
    print(`SUMMARY: EVASIONS GREEN -- ${tally}, 0 unexplained`);

    return { exitCode: 0, failures, tally };
  }

  print(`SUMMARY: EVASIONS RED -- ${failures} problem(s); ${tally}`);

  return { exitCode: 1, failures, tally };
}
