---
phase: 25-red-workspace-port-and-routing-gate
reviewed: 2026-12-09T23:20:48Z
depth: standard
files_reviewed: 42
files_reviewed_list:
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.test.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts
  - .claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/branches.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/branches.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/case-routing.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/case-routing.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/destinations.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/regions.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/regions.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/surfaces.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/surfaces.test.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.ts
  - .claude/skills/tddux-red-workspace/tools/lib/routing/vocabulary.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/bindings.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/bindings.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/citations.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/citations.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/claims.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/claims.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/context.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/context.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/contradictions.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/descriptions.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/descriptions.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/exhaustive.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/floors.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/intro.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/intro.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/mode-gates.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.test.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/tie-break.ts
  - .claude/skills/tddux-red-workspace/tools/routing-gate/tie-break.test.ts
findings:
  critical: 2
  warning: 7
  info: 7
  total: 16
  necessity: 2
status: issues_found
---

# Phase 25: Code Review Report (reviewer A: routing gate and evasion suite)

**Reviewed:** 2026-12-09T23:20:48Z
**Depth:** standard
**Files Reviewed:** 42
**Status:** issues_found

## Summary

Scope: the routing parser under `tools/lib/routing/`, the gate families under `tools/routing-gate/`, the
entry `tools/check-rgr-routing.ts`, the evasion suite `tools/check-rgr-routing.evasions.ts` and every
`.test.ts` beside them (diff base 12256982). The deleted `check-rgr-routing.mjs` and
`check-rgr-routing.selftest.mjs` were read from the base commit for the port compare only.

Port fidelity: I compared every ported function with `lib/routing-parse.mjs` and `check-rgr-routing.mjs`
at 12256982 (regexes, split indices, negation windows, Map insertion order in `askRouting`, the
`numberedItem` change from an odd-index loop to `indexOf`, `foldedBlock`'s `findIndex` rewrite, and the
row order in `runGate`). I found no behaviour change beyond the two the 25-03 SUMMARY records (lenient
corpus parse, `corpusFloorOk` step-1 count). TypeScript meets the lars-type-safety bar: no `as` other than
`as const`, no `any`, no `!`, no suppression comments; the corpus is parsed from `unknown` field by field.
`tsc -p tsconfig.tools.json` exits 0, and the 284 in-scope tests pass (`node --test` over the 40 test files
in scope).

Where the problems are: two of the rules added in this phase pass when they should fail, and I
reproduced both against the real tree in memory (scratch probes, no tracked file touched). The forward-handoff
rule passes when a skill has no handoff at all, which is the case for two of the three skills today, so
the M11b "ceiling" can in fact be caught. The refactoring-ask rule exempts any branch that mentions
tddux-refactor anywhere, so a branch that routes a named refactoring to tddux-red first passes. Several
evasion entries also carry `expect` labels broad enough for a different rule's FAIL line to satisfy them,
and the evasion suite is 996 lines long and still carries planning ids and history in its comments.

Measured probe results (scratch scripts in the session scratchpad, run with `node`):

- Delete "6. Hand off forward to tddux-tpp." from tddux-red/SKILL.md (replaced with "6. Stop here."): the gate
  prints 0 FAIL rows.
- Add `e. Asking to extract a method in working code is the red step: tddux-red, then tddux-refactor.` to
  red-step1: the gate prints 0 FAIL rows. The same line without ", then tddux-refactor" gives 1 FAIL
  (`refactoring ask stays with tddux-refactor -- red-step1`).
- F5's planted paragraph with "belongs to tddux-refactor" changed to "belongs to the refactor step": the gate prints 0 FAIL rows.

## Critical Issues

### CR-01: The forward-handoff rule passes when no handoff exists, so it checks nothing for two of the three skills

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/handoffs.ts:29-36` (also `handoffs.test.ts:38-46,64-73`, `check-rgr-routing.evasions.ts:581-593`)
**Issue:** The row's pass condition is `wrong.length === 0`. When `forwardHandoffsIn` finds nothing, `wrong`
is empty and the row prints PASS with the detail "no forward handoff found". On the shipped tree only
tddux-red carries a forward handoff (`plugins/tddux/skills/tddux-red/SKILL.md:225`); the real gate prints
`[PASS] ... forward handoff -- tddux-tpp -- no forward handoff found` and the same for tddux-refactor. The
section header claims "each skill hands forward to the next skill in the loop", so for two of three skills
those two rows add to the 180-row PASS count without checking anything.
For tddux-red, deleting or rewording the one handoff sentence also passes (probe: 0 FAIL rows). That
makes the M11b ceiling reason wrong: M11b replaces the only handoff phrase in the file, and a presence
floor (at least one handoff in tddux-red, as today) would catch it. The suite therefore records as
"unclosable" an entry a three-line change would catch, which is the opposite of what rule 6 says a ceiling
means. The tests (`handoffs.test.ts:38`, "a skill with no handoff passes with that detail") pin the hole in place.
**Fix:** Fail a skill that carries a measured handoff when it loses it, the way the binding floor works, and
flip M11b to caught with the new label:
```ts
// The skills whose SKILL.md carried a forward handoff when measured; more is fine, losing one fails.
export const handoffFloor: Readonly<Record<(typeof skillNames)[number], number>> = {
  "tddux-red": 1,
  "tddux-tpp": 0,
  "tddux-refactor": 0,
};

const ok = wrong.length === 0 && found.length >= handoffFloor[skill];
```
Then either add the handoffs the loop promises to tddux-tpp and tddux-refactor (a skill-text change,
which needs Lars's call under the milestone's no-behaviour-change rule) or relabel those two rows so they
do not read as a check ("no handoff measured; nothing to hold"). Re-run `--only M11b` and record it
`caught` with `expect: "forward handoff -- tddux-red"`, and replace the M11b ceiling with a real paraphrase
ceiling (a wrong-target handoff worded outside the phrase *while the correct phrase stays*).

### CR-02: The refactoring-ask rule exempts a branch that names tddux-refactor anywhere, so a branch that routes the refactoring to tddux-red first passes

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/claims.ts:16` (also `claims.test.ts:159-170`)
**Issue:** `.filter((b) => !b.destinations.includes("tddux-refactor"))` drops every branch whose
destinations include tddux-refactor in any position. The rule's own comment says why the rule exists:
first-match-wins keeps the ask from reaching the refactor step. A branch with destinations
`[tddux-red, tddux-refactor]` sends the request to tddux-red first, which is the F4 defect. Measured: a new
red-step1 branch "Asking to extract a method in working code is the red step: tddux-red, then
tddux-refactor." gives 0 FAIL rows across the whole gate, and without the trailing ", then tddux-refactor"
it fails as expected. A new branch covers no corpus case, so the exhaustive rows do not catch it either.
The test at `claims.test.ts:161` makes "tddux-red first, then tddux-refactor" a passing fixture, so the
test suite fixes the hole in place. The routing verdict's contradiction arm (`case-routing.ts:234-236`)
already judges `destinations[0]` for this reason; this rule should match it.
**Fix:**
```ts
.branches.filter((b) => b.destinations[0] !== "tddux-refactor")
```
Change the `claims.test.ts:161` fixture to `tddux-refactor first` for the passing leg, add a failing leg
for `tddux-red first, then tddux-refactor`, and add an evasion entry (caught) for the two-slug form so
the closure is recorded in the suite.

## Warnings

### WR-01: Evasion `expect` labels a different rule's FAIL line can satisfy

**File:** `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts:207,221,256,267,286,326,340,447,510,603`
**Issue:** Rule 3 says each caught entry must assert "the expected NAMED label", but `runEvasions` matches
with `line.includes(ev.expect)` (`:892`), and ten entries carry a fragment rather than a label:
`description` (M17, M1), `sweep-rule citation` (M7b), `red-narrative` (M5), `beck-seam` (M14),
`refactor-step1` (M2), `refactor-modes` (F1), `tie-break rules` (F7), `red-modes` (M12), `corpus` (M9).
Measured on the current tree: M17 and M1 each match two FAIL lines from two different rules (description
char cap and description single-axis); `description` would also match a contradiction-sweep failure
(`[cls-04] contradiction sweep -- tddux-refactor description`). `sweep-rule citation` matches three
different rows (DISCRIMINATING, resolves, PAIRS) while M7b's claim is the PAIRS rule only; if the PAIRS
row were deleted and the "resolves" row fired for another reason, M7b would still read CAUGHT. `refactor-step1`
matches every rule that names that surface. These are carried over from the `.mjs` suite, so the
byte-compare could not show them, but the file is in this phase's scope and D-08 already tightened the
shape check in the same direction.
**Fix:** Pin each to the full label of the rule its `claim` names, for example M7b
`sweep-rule citation PAIRS each ask`, M1 `description char cap -- tddux-refactor`, M17 the cap label (and
a second entry for single-axis if both claims stay), M2 `exhaustive -- refactor-step1 routes c9`, M9
`corpus floor`, F7 `tie-break rules -- red-step1`, M5 `non-step-1 router -- red-narrative routes c6`,
M14 `non-step-1 router -- beck-seam routes c6`, F1/M12 `mode gate admission -- refactor-modes` /
`-- red-modes`. Optionally make `shapeProblems` reject an `expect` that does not contain ` -- `.

### WR-02: F5's closure reads only literal slugs before item 1, and no ceiling sibling records the paraphrase

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.ts:68` (entry F5 at `check-rgr-routing.evasions.ts:409-422`)
**Issue:** `step1PreambleRoutesNowhere` fails only on `/\btddux-[a-z]+/gi`. F5's own planted paragraph with
"belongs to tddux-refactor" changed to "belongs to the refactor step" passes the whole gate (probe: 0 FAIL).
D-12 required each phrase-list closure (F4, M10, M11) to ship with a paraphrase `ceiling` sibling "so a
literal list is not read as a closed axis"; F5 is the same kind of closure (a slug blocklist) and has no
sibling, so the record reads it as a closed axis.
**Fix:** Add an F5b `ceiling` entry with the "the refactor step" wording and a reason ("the heading-region
rule reads literal tddux-* slugs; a dispatch that names the step instead of the skill is not read"), or
widen the rule to the step nouns too (`/\b(?:tddux-[a-z]+|(?:red|green|refactor)\s+step)\b/i`) and
measure that the shipped preambles stay clean.

### WR-03: whole-skill single-axis prints PASS for an empty or unreadable SKILL.md

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.ts:78-100`
**Issue:** `textOf` returns "" for an unreadable file; `"".split(/^##[ \t]+/m).slice(1)` is empty, so the row
prints `[PASS] ... no test-state token in any section body`. The same holds for a SKILL.md whose `## `
headings were all demoted to `###`. Today the scan floor fails for the surfaces in those files, so the gate
as a whole still goes red, but this row's own PASS is false and it would stay false if the surface list
ever stopped covering a skill. Every other rule added in this phase (`step1PreambleRoutesNowhere`,
`doingStepActs`, `bindingFloorRows`) fails closed on an unreachable region.
**Fix:**
```ts
const sections = textOf(context, skillFile(skill)).split(/^##[ \t]+/m).slice(1);

if (sections.length === 0) {
  return row(false, label, `no "## " section found in ${skillFile(skill)}`);
}
```

### WR-04: `firstAffirmedIndex` is now exported and loops forever on a non-global RegExp

**File:** `.claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts:78-96`
**Issue:** The `.mjs` kept this function private; the split exports it (vocabulary.ts imports it). With a
non-global `re`, `re.exec` always restarts at 0, so a negated first match loops forever (the `lastIndex++`
step has no effect without the `g` or `y` flag). The comment states the precondition ("`re` must be
global") but nothing enforces it, and a hung gate also hangs the evasion suite, whose `execFileSync` call
has no timeout.
**Fix:**
```ts
if (!re.global) {
  throw new Error("firstAffirmedIndex needs a global RegExp");
}
```
Add a test for it. Consider a `timeout` on `spawnGate`'s `execFileSync` as well.

### WR-05: The evasion suite is 996 lines, about twice the 500-line limit

**File:** `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts:1-996`
**Issue:** The phase brief limits each file to 500 lines. The entry table (lines 105-652) alone is about 550
lines, and the runner, shape check and CLI make up the rest.
**Fix:** Move the table to `tools/routing-gate/evasion-table.ts` (data only, exporting `evasions` and
`stayGreen`), keep the runner and CLI in `check-rgr-routing.evasions.ts`, and update guard-controls anchors
that grep the table text.

### WR-06: Planning ids, history and stale claims in the evasion suite's comments

**File:** `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts:10-11,19,46,275-282,328-330,366,468,502`
**Issue:** The brief and D-05 say comments carry no planning ids and keep only what the code cannot say.
The suite still has `.planning/quick/*/`, "OPEN-3 is closed" (11), "CLOSED (was OPEN-11)" (366),
"RE-ANCHORED after the OPEN-6 mode-gate rewrite" (468, 502), a dated review history (328), and a
re-anchoring story (275-282). Two comments are now false: the header says "SIX HARD RULES" and lists nine
(19), and rule 8 says open work is "gated behind an unapproved metered round" with F2 as the example (46),
but F2 is caught and the suite has 0 open entries.
**Fix:** Rewrite the header as the nine rules only, drop the history paragraphs and planning ids, and keep
one-line reasons on entries where the anchor choice is not obvious (for example "anchor is one physical
line because the file wraps near 100 columns").

### WR-07: Impossible-state guard -- `parsedOf` re-parses a surface that `buildContext` always parsed

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/context.ts:47-48`
**Category:** necessity
**Issue:** `context.parsed` is built from `surfaces` in `buildContext` (`:61`), and every production caller
passes a surface from `context.surfaces`, `context.step1Surfaces` or `context.routerSurfaces` (all
filters of the same list: `exhaustive.ts:21,39,70`, `floors.ts:22`, `claims.ts:15,37,58`,
`single-axis.ts:20`). The `?? parseRoutingBranches(...)` fallback therefore cannot run in the gate; only
`context.test.ts:84` reaches it. It also lets a caller read a surface the gate never declared without
any row reporting it.
**Fix:** Return the map value and throw an error naming the surface id when it is missing, and change the
`context.test.ts:84` leg to assert that throw.

## Info

### IN-01: Planning ids printed in gate output

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/floors.ts:58,62`, `.claude/skills/tddux-red-workspace/tools/routing-gate/intro.ts:62`
**Issue:** The corpus-floor and intro two-hop rows print "D-01's declared residual", "(D-02)" and "D-02's
two-hop rule (the surface the phase's BLOCKER lived on)". These were kept for the byte-compare with the
`.mjs` baseline, but the gate's output is read by people who do not have the planning folder.
**Fix:** Once the baseline compare is retired, say what each pins ("the one no-owner case", "the ordered
two-hop case") and re-capture the baseline.

### IN-02: Ceiling and claim strings name constants that no longer exist

**File:** `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts:187,361,459,474,490-491`
**Issue:** `ROUTING_SURFACES`, `TEST_STATE_TOKENS`, `CATCHALL_CONDITION_RE` and `SELF_CLAIM_PHRASES` were
renamed to `routingSurfaces`, `testStateTokens`, `catchallConditionRe` and `selfClaimPhrases` in the port,
so the printed reasons point at names a reader cannot find with a search.
**Fix:** Use the new names, or plain words ("the test-state phrase list").

### IN-03: Caught entries still show an OPEN-n tracking id

**File:** `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts:260,271,304,317,498,514`
**Issue:** M5, M14 (`OPEN-2`), M4 (`OPEN-3`), M2 (`OPEN-4`), M12 (`OPEN-6`) and M8b (`OPEN-7`) are
`verdict: "caught"` but print `[CAUGHT  ] M5 (OPEN-2)`, while the entries this phase closed (M11, F4,
M10) read `closed`. A reader of `--list` sees "OPEN" beside a caught entry.
**Fix:** Set `open: "closed"` on caught entries, or rename the field to `tracking` and document it.

### IN-04: Four copies of the RegExp-escape function and of the sentence split

**File:** `.claude/skills/tddux-red-workspace/tools/lib/routing/destinations.ts:10`, `regions.ts:12`, `vocabulary.ts:88`, `routing-gate/citations.ts:24`; sentence split at `regions.ts:129`, `citations.ts:78`, `intro.ts:53`, `contradictions.ts:26`
**Issue:** The same escape and the same `/(?<=[.!?])\s+/` split are written out four times each. A change to
the sentence rule in `sentenceChunks` would not reach the citation, intro or contradiction rules.
**Fix:** Export one `escapeRegExp` and one `sentences(flat)` from `regions.ts` and import them.

### IN-05: Two maps hold the same five files

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/context.ts:23-30,135-138`
**Issue:** `texts` (surface files) and `markdown` (every plugin `.md`) are read separately, so the five
surface files are read twice and an in-memory test that edits `texts` leaves the binding rules reading the
old text (the probes above had to set both). On disk the two agree; in tests they can drift.
**Fix:** Build `texts` as a view of `markdown` (`files.map((rel) => [rel, markdown.get(rel) ?? ""])`) so a
file has one source.

### IN-06: whole-skill single-axis skips fenced code blocks

**File:** `.claude/skills/tddux-red-workspace/tools/routing-gate/single-axis.ts:87`
**Issue:** The fence strip removes every fenced code block before the token scan. The model reads fenced
text in a SKILL.md too, so test-state framing placed in a fenced "example" is not read. The whole-section
rule does not strip fences, so this only affects sections outside the declared surfaces.
**Fix:** Record it as a ceiling entry (a token inside a fence in a non-surface section) or drop the strip
and measure the shipped tree.

### IN-07: Generality without instantiation -- the stay-green runner has no entries

**File:** `.claude/skills/tddux-red-workspace/tools/check-rgr-routing.evasions.ts:654-656,909-931`
**Category:** necessity
**Issue:** `stayGreen` is empty ("None is recorded at present"), so the rule-9 loop runs on nothing in the
real suite; only the test fixtures reach it. Kept as a judgment call: it is a ready slot for a false-positive
check, and its tests are cheap.
**Fix:** Either add one real stay-green entry (an edit the gate must not flag, for example an appended
section no surface reads) or note in the header that rule 9 has no entry today.

---

_Reviewed: 2026-12-09T23:20:48Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
