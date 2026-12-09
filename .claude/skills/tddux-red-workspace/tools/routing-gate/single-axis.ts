// Single-axis: no routing text keys on test state. Three scopes: each parsed branch, the step-1 lead-in that the
// lettered split leaves out, and each declared section whole, before any chunking or filtering. Repository-only;
// nothing here ships with the plugin.
//
// The test-state tokens are a literal blocklist, so a clean result means no listed phrase is present, never that no
// test-state framing exists. A surface whose parse failed has no branches and passes the branch rule; the scan floor
// already reports it once.
import { sectionBody } from "../lib/section-body.ts";
import { step1LeadIn } from "../lib/routing/regions.ts";
import { keysOnTestState } from "../lib/routing/vocabulary.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { flatten, type GateContext, parsedOf, textOf } from "./context.ts";

export function branchSingleAxis(context: GateContext): ReportLine[] {
  return [
    text("[cls-03] single-axis -- no branch keys on test state"),
    ...context.surfaces.map((surface) => {
      const branches = parsedOf(context, surface).branches;
      const offenders = branches.filter((b) => b.keysOnTestState.length > 0);

      return row(
        offenders.length === 0,
        `[cls-03] single-axis -- ${surface.id} has no test-state-keyed branch`,
        offenders.length === 0
          ? `${String(branches.length)} branch(es) key on the ask only`
          : offenders.map((b) => `#${b.branchId} keys on [${b.keysOnTestState.join(" | ")}]`).join("; "),
      );
    }),
    text(""),
  ];
}

export function step1LeadInAxis(context: GateContext): ReportLine[] {
  return [
    text("[cls-03] step-1 lead-in -- the blind spot before the first lettered branch"),
    ...context.step1Surfaces.map((surface) => {
      const label = `[cls-03] step-1 lead-in single-axis -- ${surface.id}`;
      const leadIn = step1LeadIn(textOf(context, surface.file), surface.heading);

      if (leadIn === null) {
        return row(false, label, `lead-in unreachable -- no "## ${surface.heading}" section or no numbered item 1 in ${surface.file}`);
      }

      const offenders = keysOnTestState(leadIn);
      const clean = leadIn === "" ? "no lettered sub-items, so the whole item is one branch and already judged above" : "no test-state token in the lead-in prose";

      return row(offenders.length === 0, label, offenders.length === 0 ? clean : `keys on [${offenders.join(" | ")}]`);
    }),
    text(""),
  ];
}

// The coarse complement to the branch rule: it cannot name the branch, but no region of a declared surface is
// outside every assertion (items after 1, prose before item 1, and dropped sentence fragments included).
export function wholeSection(context: GateContext): ReportLine[] {
  return [
    text("[cls-03] whole-section single-axis -- no test-state token anywhere in a declared surface"),
    ...context.surfaces.map((surface) => {
      const label = `[cls-03] whole-section single-axis -- ${surface.id}`;
      const body = sectionBody(textOf(context, surface.file), surface.heading);

      if (body === null) {
        return row(false, label, `section unreachable -- no "## ${surface.heading}" line in ${surface.file}`);
      }

      const offenders = keysOnTestState(flatten(body));

      return row(
        offenders.length === 0,
        label,
        offenders.length === 0
          ? "no test-state token anywhere in the section, filtered or not"
          : `keys on [${offenders.join(" | ")}] somewhere in the section (may be outside any parsed branch)`,
      );
    }),
    text(""),
  ];
}
