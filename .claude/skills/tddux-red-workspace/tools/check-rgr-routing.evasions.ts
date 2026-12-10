// ---------------------------------------------------------------------------------------------
// check-rgr-routing.evasions.ts -- the routing gate's ADVERSARIAL suite.
//
// Every entry in evasions/*-entries.ts is a measured evasion of `check-rgr-routing.ts`: a concrete edit
// to a tracked file that introduces the defect one of the gate's headline claims names. This file
// applies each one, runs the real gate, and asserts the recorded outcome, so a guard counts as closed
// only while its entry reads CAUGHT here.
//
// NINE HARD RULES. Do not relax any of them.
//   1. ASSERT THE MUTATION LANDED before running the gate. A non-matching anchor is a BAD TEST and
//      FAILS -- it must never read as a pass. An anchor that spans a line wrap does not match, so
//      anchors stay within one physical line unless the `find` is a RegExp matching `\s+`.
//   2. MUTATE A COPY, NEVER THE TRACKED TREE, and still restore and verify by checksum in a `finally`
//      so one entry's mutation cannot leak into the next. The copy lives under os.tmpdir() and the
//      gate reads it through RGR_ROUTING_ROOT, so a killed run cannot leave a shipped file mutated.
//   3. ASSERT THE EXPECTED NAMED LABEL, not merely a non-zero exit. An insertion at the wrong site that
//      reddens some unrelated check would otherwise read as a pass.
//   4. NO PIPES when measuring an exit code -- a pipeline reports the LAST stage's status.
//   5. REFUSE TO RUN if the baseline gate is not already GREEN. Every verdict below would be
//      meaningless against a red baseline.
//   6. A NON-CAUGHT ENTRY records why the gate cannot catch it in `ceiling` and must keep evading:
//      the gate stays GREEN on it. That is an honest record of a known hole, not a pass. Such entries
//      are printed apart from the caught ones so a reader cannot mistake the count of caught evasions
//      for the count of entries. They have two kinds that never share a label: `open` is real work
//      not yet done, and `ceiling` is a literal blocklist whose axis cannot be closed by construction.
//   7. EVERY ENTRY CARRIES A VERDICT -- `caught`, `open` or `ceiling` -- and a missing or unknown one
//      fails before any gate runs, as does a caught entry without a non-empty `expect` label or a
//      non-caught entry without a non-empty `ceiling` reason. A forgotten verdict fails; it never
//      reads as a pass.
//   8. EVERY VISITED ENTRY'S MEASURED VERDICT MUST EQUAL ITS RECORDED ONE. A caught entry that evades
//      fails as EVADED; an open or ceiling entry the gate now catches fails as VERDICT, naming the
//      entry, until its record says caught. So a closure and a regression each fail at the entry, and
//      a swap that leaves the counts unchanged still fails. An open entry that still evades does not
//      red the battery: it is printed as OPEN and counted on the summary line.
//   9. A STAY-GREEN ENTRY (the stayGreen list) is the reverse: an edit the gate must NOT flag. It
//      applies under rules 1 and 2 and must leave the gate at exit 0, so a false positive is red too.
//
// ASCII only. No email-shaped token other than the project's approved public contact appears here, and
// no forbidden value is written even as a search needle -- the needle IS the leak.
// ---------------------------------------------------------------------------------------------
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { attackEvasions } from "./evasions/attack-entries.ts";
import { runEvasions, spawnGate } from "./evasions/run.ts";
import { type Evasion, listLines, type Mutation, refusal } from "./evasions/shape.ts";
import { surfaceEvasions } from "./evasions/surface-entries.ts";
import { corpus } from "./evasions/targets.ts";
import { isMain } from "../../../../tools/evals/is-main.ts";

export const evasions: readonly Evasion[] = [...surfaceEvasions, ...attackEvasions];

// Rule 9. Each entry is { id, what, file, find, repl }, applied like an evasion; `find: /$/` appends
// to the end of the file, in a section no surface reads. None is recorded at present.
export const stayGreen: readonly Mutation[] = [];

if (isMain(import.meta.main, import.meta.filename)) {
  const { argv } = process;
  const only = argv.includes("--only") ? argv[argv.indexOf("--only") + 1] : null;

  if (argv.includes("--list")) {
    const refused = refusal(evasions, stayGreen, only);

    if (refused.length > 0) {
      refused.forEach((line) => console.log(line));
      process.exitCode = 1;
    } else {
      listLines(evasions).forEach((line) => console.log(line));
    }
  } else {
    // Every mutation lands in a COPY of the files the gate reads, never in the tracked tree, and the
    // gate is pointed at the copy through RGR_ROUTING_ROOT. A `finally` does not run when Node is
    // killed (Ctrl-C, a tool timeout, a closed terminal), so restoring in place could leave a shipped
    // SKILL.md carrying a planted defect, and two sessions running this at once would corrupt each
    // other's baseline. A killed run here leaves at most a stray temp dir. runEvasions refuses a
    // malformed table or an unknown --only itself, before it runs any gate.
    const repoRoot = resolve(import.meta.dirname, "..", "..", "..", "..");
    // Stryker disable next-line StringLiteral: the prefix only names the temporary folder, which the run deletes before it ends
    const copyRoot = mkdtempSync(join(tmpdir(), "rgr-evasions-"));
    const corpusParts = corpus.split("/");

    try {
      cpSync(join(repoRoot, "plugins", "tddux"), join(copyRoot, "plugins", "tddux"), { recursive: true });
      mkdirSync(dirname(join(copyRoot, ...corpusParts)), { recursive: true });
      copyFileSync(join(repoRoot, ...corpusParts), join(copyRoot, ...corpusParts));

      process.exitCode = runEvasions({
        entries: evasions,
        stayGreen,
        only,
        runGate: () => spawnGate(copyRoot),
        copyRoot,
        print: (line) => console.log(line),
        printError: console.error,
      }).exitCode;
    } finally {
      rmSync(copyRoot, { recursive: true });
    }
  }
}
