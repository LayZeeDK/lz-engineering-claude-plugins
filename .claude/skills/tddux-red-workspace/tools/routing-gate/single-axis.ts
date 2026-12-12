// Single-axis: no routing text keys on test state. Four scopes: each parsed branch, the step-1 lead-in that the
// lettered split leaves out, each declared section whole, before any chunking or filtering, and every section of the
// three SKILL.md files. The prose between a step-1 heading and its item 1 may not route at all. Repository-only;
// nothing here ships with the plugin.
//
// The test-state tokens are a literal blocklist, so a clean result means no listed phrase is present, never that no
// test-state framing exists. A surface whose parse failed has no branches and passes the branch rule; the scan floor
// already reports it once.
import { sectionBody } from "../lib/section-body.ts";
import { flatten, step1LeadIn, step1Preamble } from "../lib/routing/regions.ts";
import { skillNames } from "../lib/routing/surfaces.ts";
import { keysOnTestState } from "../lib/routing/vocabulary.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import { type GateContext, parsedOf, skillFile, textOf } from "./context.ts";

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

// The prose between a step-1 heading and item 1 may not route at all: a second axis is defined by dispatching there,
// whatever case it names. A dispatch is read as a tddux-* slug or a step name ("the refactor step"); one worded any
// other way is not read. The region is whitespace-flattened, so one space separates the words.
const dispatchTargetRe = /\btddux-[a-z]+|\b(?:red|green|refactor) step\b/gi;

export function step1PreambleRoutesNowhere(context: GateContext): ReportLine[] {
  return [
    text("[cls-03] step-1 heading region -- the prose before item 1 names no skill"),
    ...context.step1Surfaces.map((surface) => {
      const label = `[cls-03] step-1 heading region routes nowhere -- ${surface.id}`;
      const region = step1Preamble(textOf(context, surface.file), surface.heading);

      if (region === null) {
        return row(false, label, `region unreachable -- no "## ${surface.heading}" section or no numbered item 1 in ${surface.file}`);
      }

      const targets = [...region.matchAll(dispatchTargetRe)].map((m) => m[0]);

      return row(
        targets.length === 0,
        label,
        targets.length === 0 ? "no tddux-* slug or step name before item 1" : `names [${targets.join(", ")}] before item 1`,
      );
    }),
    text(""),
  ];
}

// Every `## ` section of each SKILL.md, declared surface or not, with fenced code removed. Kept to the three SKILL.md
// files: the same scan over the reference files hits legitimate prose about a green bar.
export function wholeSkill(context: GateContext): ReportLine[] {
  return [
    text("[cls-03] whole-skill single-axis -- no test-state token in any section of a SKILL.md"),
    ...skillNames.map((skill) => {
      const label = `[cls-03] whole-skill single-axis -- ${skill}`;
      const sections = textOf(context, skillFile(skill)).split(/^##[ \t]/m).slice(1);

      if (sections.length === 0) {
        return row(false, label, `no "## " section found in ${skillFile(skill)}`);
      }

      const offenders = sections.flatMap((section) => {
        // A split always yields a first element, so heading is the section's first line.
        const [heading, ...body] = section.split("\n");
        const tokens = keysOnTestState(flatten(body.join("\n").replace(/^[ \t]*```[\s\S]*?^[ \t]*```[^\n]*/gm, "")));

        return tokens.length === 0 ? [] : [`## ${String(heading).trim()}: [${tokens.join(" | ")}]`];
      });

      return row(offenders.length === 0, label, offenders.length === 0 ? "no test-state token in any section body" : offenders.join("; "));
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
