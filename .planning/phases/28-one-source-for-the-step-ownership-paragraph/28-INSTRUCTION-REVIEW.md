---
phase: 28-one-source-for-the-step-ownership-paragraph
reviewed: 2026-12-12
range: f3796b70..ca0dd04e
round: 8
reviewers:
  - plugin-dev:skill-reviewer
  - thermos:thermo-nuclear-reviewer
  - thermos:thermo-nuclear-code-quality-reviewer
status: closed
---

# Phase 28 instruction-file review (D-07), round 1

Three reviewers, neutral briefs, no prior findings given. Raw reports are in the session scratchpad
(p28-review-skill.md, p28-thermos-bug.md, p28-thermos-quality.md). No blocker; no High finding. Triage is Claude's.

## Fix in this phase

| Id | Source | Finding | Fix |
|----|--------|---------|-----|
| IR-01 | skill 1, bug L2 | "how to structure this test" in branch (a) can capture "restructure this test" (a test tidy, branch (d)); (a) is first-match, and `structure this test` is a substring of `restructure this test` | Narrow the clause to the test being written, in the description's own terms (arrange-act-assert or given-when-then), with a token that is not a substring of a tidy ask; update the c12 corpus token, the drift class token and the removal controls together |
| IR-02 | quality 5, skill 3 | In the three step-1 tables the new clauses sit before "how to name it", so "it" reads as the codebase's tests; the order also differs from the seam | Use the seam's order (new clauses after "how to name it") in all three tables |
| IR-03 | bug L1 | "Does this test fail for the right reason?" reaches tddux-red, but the doing text never says to run the named test and read its red bar; read literally, the skill writes a new test | Extend the "asked whether a test is a good test, give the verdict" sentence to cover whether it fails for the right reason (run it, read the failure) |
| IR-04 | quality 5, bug cosmetic | tddux-red's Doing bullet says both "how to shape or name it" and the new structure clause | Merge into one clause |
| IR-05 | skill 4, quality 5 | "how to match how the codebase already writes its tests" doubles "how" | "how to fit the way the codebase already writes its tests" (token `already writes its tests` stays whole) |
| IR-06 | skill 5, quality 5 | Short leftover lines in all four copies | Reflow the inserted lines only; step-1 lead-in lines and evasion anchors stay byte-identical |
| IR-07 | quality 4 | `drift.ts:74-80`: an unknown "is (x)" letter gives owner `''` silently; nested ternary | Report an unknown back-reference as a FAIL row; early returns |
| IR-08 | quality 2 | `drift.test.ts:401-437` copies `askClasses` and `omits` verbatim | Replace with invariants: unique ids, every omitted id is a known class the seam carries |
| IR-09 | quality 3 | `editInSection` in drift.test.ts duplicates `withoutWords`; c11-c13 triples typed by hand | Reuse one section-edit utility for the new tests; read the triples from the corpus `matchTokens` |
| IR-10 | quality 6, 7 | `tokens` renamed into `matchTokens` by an adapter; `omits` Record turned into a Map; prefix string twice; `port-cases.test.ts:251` missing space | Name the field `matchTokens`; declare the Map; one prefix constant; add the space |

## Round 2 (plugin-dev:skill-reviewer on the text after f637aec6), fix in this phase

| Id | Severity | Finding | Fix |
|----|----------|---------|-----|
| IR-17 | major | "how to fit the way the codebase already writes its tests" has no new-test guard, so "rewrite this test file to match how the codebase writes its tests" (a tidy, (d)) matches (a) first | "how to fit a new test to the way the codebase already writes its tests" in all five places (token `already writes its tests` stays whole) |
| IR-18 | minor | "the new test" alone separates a test being written from restructuring an existing one | "how to structure the test being written (arrange-act-assert or given-when-then)" |
| IR-19 | minor | (a) says "will fail", the ask and tddux-red's Doing paragraph say "fails" | "whether this test fails or will fail for the right reason" (keeps the `fail for the right reason` token contiguous) in the four copies and the Doing bullet |
| IR-20 | minor | "run that test and read its failure" assumes it fails; the run paragraph says "Run the new test" | "run that test alone and read its result against step 5 rather than writing a new one: where a failure starts, or, when it passes, whether it is a pin or a false green" |
| IR-21 | cosmetic | tddux-red line 38 about 122 columns; early breaks in branch (a) and the seam | Reflow the changed lines only |

## Round 3 (plugin-dev:skill-reviewer on the text after d5dfbf04)

Routing of all target asks and their tidy neighbours checked correct; branch (a) copies identical.

| Id | Severity | Finding | Disposition |
|----|----------|---------|-------------|
| IR-22 | major | The run-only right-reason verdict meets two report-line rules: "every completed step that wrote or ran a test" ends with a line, and "a verdict on a test with nothing to fix" ends with none | Fixed by Claude: the no-line list now says "a verdict on a test it did not run with nothing to fix", and the run sentence says a test you ran gets its RED or PIN line |
| IR-23 | minor | The run-that-test sentence is uneven and does not say a false green is a defect | Fixed by Claude: "write no new test: run that test alone and read its result against step 5 -- for a failing test, whether its failure originates in the code under test; for a passing test, whether it is a pin or a false green", and "a false green included" on the fix sentence |
| IR-24 | minor | (d)'s last sentence ("how it reads as a test -- is (a)") pulls a readability tidy back toward (a) | Recorded: the sentence predates the phase and "how it reads as a test" is a registered ask class in five copies; changing it is a routing change for the milestone round |
| IR-25 | cosmetic | Wrapping in red-green-refactor.md lines 69-74 | Not fixed: wrapping only |
| IR-26 | cosmetic | "whether this test fails" sits under the lead "Asking which test to write next" | Not fixed: lead-in lines are anchored |
| IR-27 | cosmetic | The laws copy omits "(each such test is a pin)" | Not fixed: meaning unchanged |

## Round 4 (plugin-dev:skill-reviewer on Claude's IR-22/IR-23 edit)

Verdict: nothing above minor; the two paragraphs and the RED, PIN, false-green and fixed-after-verdict rules agree.

| Id | Severity | Finding | Disposition |
|----|----------|---------|-------------|
| IR-28 | minor | The report-line sentence came before the fix sentence, inviting a line after the first run of a defective test | Fixed by Claude: the fix sentence comes first; the test ends with its RED or PIN line "from its last run" |
| IR-29 | minor | An advice-only right-reason ask that finds a false green has no stated line | Recorded: edge case, not a contradiction; milestone round |
| IR-30 | minor | A wrong-reason failure that cannot be cleared from the test file has no stop route | Recorded: outside RED-01's intent; milestone round |
| IR-31 | cosmetic | Short leftover lines at 80, 83, 99 | Not fixed: those short lines sit before anchored lines |

Round 4 found nothing above minor; the remaining items are edge cases outside the phase.

## Round 5 (thermos bug and quality reviewers on f3796b70..ca0dd04e, after 28-VERIFICATION SC2)

Both found nothing above Low/minor. Raw reports: scratchpad p28-thermos-bug-final.md, p28-thermos-quality-final.md.

| Id | Source | Finding | Disposition |
|----|--------|---------|-------------|
| IR-32 | bug L1 | The narratives step 1 points to still omit the three asks; "structure" there matches the refactor clause first | Recorded: same as IR-12 (declared omission, drift.ts) |
| IR-33 | bug L2 | Only "the test being written" keeps an existing-test restructure ("convert these tests to given-when-then") in (d), and no token guards that phrase | Fix: add `the test being written` to the `shape` class and c12 tokens with a removal control; an eval neighbour for the ask is recorded for the milestone round |
| IR-34 | bug L3 | A right-reason false green on code that already works reaches the false-green rule's "pick the next test", which writes a new test | Fix: the right-reason sentence says a false green there is kept as a pin and no next test is picked |
| IR-35 | quality M1 (= code review IN-05) | Test-only editing utilities live in context.ts | Fix: move to a test-support module |
| IR-36 | quality M2 | Five copies of "load the real tree" in tests | Fix: one shared loader |
| IR-37 | quality M3 | Registry integrity check only in drift.test.ts; driftOf ignores an omission naming an unknown class | Fix: export the check from drift.ts and make an unknown omission a FAIL row |
| IR-38b | skill reviewer on 0df2b310 | Name both defect kinds, mark the no-next-test exception, let the stand-in clear a defect | Fixed by Claude in 1e30fd03 |
| IR-39 | thermos bug M1 on 1e30fd03 | "does what the test asks" makes every false green a pin | Fixed by Claude: the behavior "the test is named for" |
| IR-40 | thermos bug M2, quality F2 | No ending for a defect that cannot be cleared, or may not be under an advice-only request | Fixed by Claude: verdict, what is needed, no report line |
| IR-41 | thermos quality F1, bug L2 | The fixed-after-verdict rule sends a passing test to "pick the next test" | Fixed by Claude: "except that a right-reason verdict picks no next test" |
| IR-42 | thermos bug L1 | The closed two-item defect list drops other step-5 faults | Fixed by Claude: "any step-5 fault, such as" |
| IR-43 | thermos quality F3, F4 | "fix" a stand-in; long sentences | Fixed by Claude: right-reason sentences in their own paragraph, "clear ... by creating the stand-in" |
| IR-44 | thermos bug L3 | "will fail for the right reason" on a test not yet in a file | Recorded: edge case for the milestone round |
| IR-45 | round 7 skill 1, thermos bug L1 | "cannot clear from the test file" sends the missing-stand-in case to the stop branch | Fixed by Claude in 57612ea4: "cannot clear in the test or with the stand-in" |
| IR-46 | round 7 skill 2 | A clean run under an advice-only request met both "ran a test, report line" and "advice only, no line" | Fixed by Claude: the no-line list says "advice with no test run" |
| IR-47 | round 7 skill 3 | The run rule names only "the new test" | Fixed by Claude: "as the run rule below runs a new one" |
| IR-48 | round 7 thermos bug L2 | A passing test with a hollow assertion on working code read as a pin | Fixed by Claude: an assertion that does not state the expected result is a defect; a pin has no defect |
| IR-49 | round 7 skill 4, 5 | No-shell-tool case; the no-next-test exception covers only the right-reason verdict | Recorded for the milestone round |
| IR-50 | round 8 thermos quality 1, 2 | The cannot-clear ending was missing from the no-line rules; "false green" no longer named in the defect list | Fixed by Claude: the ending is a stopped step; "(a false green)" |
| IR-51 | round 8 thermos quality 3 | "pick no next test" stated twice | Not fixed: cosmetic, both copies agree |
| IR-52 | round 9 (skill reviewer and thermos bug on 2c4388a0) | Nothing above minor/low. Open wording points: report sentence before the stop sentence; the stop ending lacks "one sentence"; a question about several tests stops the whole step; false green labelled two ways; edits made before a stop go unmentioned; the stop list does not point to the new trigger | Recorded for the milestone review round (with IR-24, IR-29, IR-30, IR-44, IR-49), so one edit and one review cover them |
| IR-38 | quality C1-C8, bug cosmetic | Template trailing space, `in` discriminant, repeated literals, drift.ts:2 "a paraphrase passes" overstates | Fix C1, C3 and the comment; rest cosmetic, not fixed |

## Recorded, not fixed in this phase

| Id | Source | Finding | Why not now |
|----|--------|---------|-------------|
| IR-11 | quality 1 | Two registries for one concept (drift ask classes vs corpus cases) and two per-surface tables with opposite meaning (drift `omits` vs `floors.ts` `coverageFloor`) | A real one-truth point, but merging them rewrites the floors and exhaustive gates that predate this phase; carried to the milestone /lars-review round with this price: one registry on `RoutingSurface`, coverage floor derived as registry minus omits |
| IR-12 | skill 2 | The narrative sections step 1 points to still list only the old asks | By design (D-10; 28-RESEARCH Open Question 9): the narratives are subset copies with pinned omissions; widening them is narrative parity, out of scope; carried to the milestone round |
| IR-13 | bug L3 | The ask-class registry is closed: an ask added to the seam but not to the registry is never reported; substring tokens can match an unrelated sentence | Loud, not silent, on today's tree; the IR-11 merge removes the closed list |
| IR-14 | bug L2 | c9 ("structure this CLI's argument parsing") is one word from the new clause | Only a metered run can show a misroute; c5 and c9 join Arm A of the RED-01 eval proposal |
| IR-15 | skill 6 | Branch (a)'s lead-in "Asking which test to write next" no longer covers its list | Pre-existing (already true of "how to name it"); lead-in lines are anchored by build-variants.ts |
| IR-16 | quality 6 | `owner` uses `''` for "routes nowhere"; single-token arrays; short tokens | Low; IR-07 makes the unknown-letter case loud |
