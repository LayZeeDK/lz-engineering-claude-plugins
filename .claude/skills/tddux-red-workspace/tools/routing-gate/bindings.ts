// Step-to-skill bindings across every Markdown file of the plugin: a sentence that says which skill a step is ("the
// green step is tddux-tpp", "the refactor step; use tddux-refactor") must pair the step with its own skill, and the
// files that carry bindings today keep at least as many correct ones. Repository-only; nothing here ships with the
// plugin.
//
// The binding pattern is one sentence shape; a binding worded another way is not read, which is why the floor counts
// what the shipped text binds today instead of what it could bind.
import { flatten } from "../lib/routing/regions.ts";
import { type ReportLine, row, text } from "../lib/report.ts";
import type { GateContext } from "./context.ts";

export type Step = "red" | "green" | "refactor";

export const steps: readonly Step[] = ["red", "green", "refactor"];

export const stepOwner: Readonly<Record<Step, string>> = { red: "tddux-red", green: "tddux-tpp", refactor: "tddux-refactor" };

export interface StepBinding {
  readonly step: Step;
  readonly skill: string;
}

type StepCounts = Readonly<Record<Step, number>>;

// The correct bindings each file carried when measured on the shipped tree. More is fine; fewer fails, and so does a
// listed file that is missing.
export const bindingFloor = {
  "plugins/tddux/references/red-green-refactor.md": { red: 2, green: 2, refactor: 2 },
  "plugins/tddux/skills/tddux-red/SKILL.md": { red: 1, green: 2, refactor: 3 },
  "plugins/tddux/skills/tddux-red/references/three-laws-and-test-selection.md": { red: 1, green: 1, refactor: 1 },
  "plugins/tddux/skills/tddux-refactor/SKILL.md": { red: 1, green: 1, refactor: 1 },
  "plugins/tddux/skills/tddux-tpp/SKILL.md": { red: 2, green: 1, refactor: 2 },
} as const satisfies Readonly<Record<string, StepCounts>>;

const bindingRe = /\b(red|green|refactor) step,?(?: is| and its sibling skill|; use| is the| belongs to| goes to) (tddux-[a-z]+)/gi;

// Every binding in `source`, in order, read over whitespace-flattened text so a binding wrapped across lines counts.
// Both groups take part in every match.
export const stepBindingsIn = (source: string): StepBinding[] =>
  [...flatten(source).matchAll(bindingRe)].map((m) => {
    const word = String(m[1]).toLowerCase();
    const step: Step = word === "red" ? "red" : word === "green" ? "green" : "refactor";

    return { step, skill: String(m[2]).toLowerCase() };
  });

const correct = (binding: StepBinding): boolean => stepOwner[binding.step] === binding.skill;

export const correctCounts = (bindings: readonly StepBinding[]): StepCounts => ({
  red: bindings.filter((b) => b.step === "red" && correct(b)).length,
  green: bindings.filter((b) => b.step === "green" && correct(b)).length,
  refactor: bindings.filter((b) => b.step === "refactor" && correct(b)).length,
});

// One row per file that carries a binding, in the order of context.markdown (sorted by path when read from disk).
export function stepBindings(context: GateContext): ReportLine[] {
  const bound = [...context.markdown]
    .map(([rel, source]) => ({ rel, bindings: stepBindingsIn(source) }))
    .filter(({ bindings }) => bindings.length > 0);

  return [
    text("[cls-01] step binding -- every step-to-skill binding in the plugin pairs a step with its own skill"),
    ...bound.map(({ rel, bindings }) => {
      const wrong = bindings.filter((b) => !correct(b));

      return row(
        wrong.length === 0,
        `[cls-01] step binding -- ${rel}`,
        wrong.length === 0
          ? `${String(bindings.length)} binding(s), each step to its own skill`
          : `wrong: ${wrong.map((b) => `${b.step} step -> ${b.skill}, expected ${stepOwner[b.step]}`).join("; ")}`,
      );
    }),
    text(""),
  ];
}

export function bindingFloorRows(context: GateContext): ReportLine[] {
  return [
    text("[cls-01] binding floor -- each file keeps the correct bindings it carries today"),
    ...Object.entries(bindingFloor).map(([rel, floor]) => {
      const label = `[cls-01] binding floor -- ${rel}`;
      const source = context.markdown.get(rel);

      if (source === undefined) {
        return row(false, label, "file missing, so its floor cannot hold");
      }

      const counts = correctCounts(stepBindingsIn(source));
      const below = steps.filter((step) => counts[step] < floor[step]);
      const found = steps.map((step) => `${step} ${String(counts[step])} (floor ${String(floor[step])})`).join(", ");

      return row(below.length === 0, label, below.length === 0 ? found : `${found}; below the floor at [${below.join(", ")}]`);
    }),
    text(""),
  ];
}
