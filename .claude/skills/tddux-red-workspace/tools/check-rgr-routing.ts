// Semantic routing gate over the plugin's red-green-refactor classifier surfaces. Repository-only; nothing here ships
// with the plugin. Every assertion is derived from a parsed (condition -> destination) table rather than from token
// presence: every corpus case lands on a named owner (exhaustive), no case is self-claimed by two step-1 procedures
// (at-most-one), and no routing text keys on test state (single-axis), plus the floors, citation, intro, contradiction,
// tie-break, description, forward-handoff, step-binding, whole-skill, step-1 heading-region, refactoring-ask,
// doing-step and ask-class drift rules under routing-gate/.
//
// A GREEN result proves the authored classifier is exhaustive, disjoint and single-axis over the corpus; it does not
// prove that a model routes correctly, which is the metered eval's claim. The phrase lists are literal, so a green
// single-axis result means no listed phrase is present.
//
// Exit 0 when every check passes, 1 when one fails, 2 when the corpus cannot be read or parsed.
//   node .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts
import { isMain } from "../../../../tools/evals/is-main.ts";
import { failureCount, formatLine, type ReportLine } from "./lib/report.ts";
import { citations, doingStepActs } from "./routing-gate/citations.ts";
import { noBareCatchAll, noSelfClaim, refactoringAskStaysWithRefactor } from "./routing-gate/claims.ts";
import { type GateContext, header, readContext, repoRootFrom } from "./routing-gate/context.ts";
import { contradictions } from "./routing-gate/contradictions.ts";
import { descriptionCap, descriptionCharCap, descriptionSingleAxis } from "./routing-gate/descriptions.ts";
import { askClassDrift } from "./routing-gate/drift.ts";
import { bindingFloorRows, stepBindings } from "./routing-gate/bindings.ts";
import { atMostOne, exhaustive, nonStep1Routers } from "./routing-gate/exhaustive.ts";
import { corpusFloor, scanFloor } from "./routing-gate/floors.ts";
import { forwardHandoffs } from "./routing-gate/handoffs.ts";
import { introSingleAxis, introTwoHop } from "./routing-gate/intro.ts";
import { modeGates } from "./routing-gate/mode-gates.ts";
import { branchSingleAxis, step1LeadInAxis, step1PreambleRoutesNowhere, wholeSection, wholeSkill } from "./routing-gate/single-axis.ts";
import { tieBreak } from "./routing-gate/tie-break.ts";

// Every line the gate prints before its SUMMARY line, in order.
export function runGate(context: GateContext): ReportLine[] {
  return [
    ...header(context),
    ...scanFloor(context),
    ...corpusFloor(context),
    ...exhaustive(context),
    ...nonStep1Routers(context),
    ...modeGates(context),
    ...noBareCatchAll(context),
    ...noSelfClaim(context),
    ...atMostOne(context),
    ...branchSingleAxis(context),
    ...citations(context),
    ...introSingleAxis(context),
    ...introTwoHop(context),
    ...contradictions(context),
    ...tieBreak(context),
    ...step1LeadInAxis(context),
    ...wholeSection(context),
    ...descriptionCap(context),
    ...descriptionSingleAxis(context),
    ...forwardHandoffs(context),
    ...stepBindings(context),
    ...bindingFloorRows(context),
    ...wholeSkill(context),
    ...step1PreambleRoutesNowhere(context),
    ...refactoringAskStaysWithRefactor(context),
    ...doingStepActs(context),
    ...askClassDrift(context),
  ];
}

export function summaryLine(context: GateContext, failures: number): string {
  const step1 = String(context.step1Surfaces.length);

  return failures === 0
    ? `SUMMARY: RGR-ROUTING GREEN -- ${String(context.cases.length)} corpus cases exhaustive and at-most-one over ${step1} step-1 procedures, no bare catch-all terminal, no test-state key in any of ${String(context.surfaces.length)} surfaces, in any intro paragraph, or in any of ${step1} step-1 lead-ins, citations resolve, descriptions within the ${String(descriptionCharCap)}-char cap and single-axis`
    : `SUMMARY: RGR-ROUTING RED -- ${String(failures)} hard failure(s)`;
}

if (isMain(import.meta.main, import.meta.filename)) {
  const result = readContext(repoRootFrom(process.env["RGR_ROUTING_ROOT"], import.meta.dirname));

  if (result.ok) {
    const lines = runGate(result.context);
    const failures = failureCount(lines);

    lines.forEach((line) => console.log(formatLine(line)));
    console.log(summaryLine(result.context, failures));
    process.exitCode = failures === 0 ? 0 : 1;
  } else {
    console.log(result.message);
    process.exitCode = 2;
  }
}
