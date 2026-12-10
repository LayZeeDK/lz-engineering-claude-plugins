---
phase: 25
phase_name: "Red workspace port and routing gate"
project: "tddux"
generated: "2026-12-10"
counts:
  decisions: 4
  lessons: 4
  patterns: 3
  surprises: 3
missing_artifacts:
  - "25-UAT.md"
---

# Phase 25 Learnings: Red workspace port and routing gate

## Decisions

### Port and split first, close evasions second
Plans 01-05 moved every red workspace script to TypeScript with printed output held byte-identical to a committed
before-port capture; only then did 06-07 change gate behaviour.

**Rationale:** a behaviour change mixed into a port cannot be told apart from a port bug; the capture compare
(`7 same, 0 differ`) proved each port step.
**Source:** 25-CONTEXT.md (D-01, D-14), 25-01..25-05-SUMMARY.md

### Record what the gate cannot reach as a ceiling, with the reason
Paraphrased evasions (F4b, M10b, M11c, F5c) are ceilings: the suite fails if the gate starts catching one, so the
record stays true.

**Rationale:** a literal-phrase gate cannot read paraphrase; pretending otherwise would need a false-positive-prone
rule on the shipped tree.
**Source:** 25-CONTEXT.md (D-12), 25-06-SUMMARY.md, 25-REVIEW-FIX.md

### Reviewer-B finding 1 stays a ceiling for 0.1.1
Closing it needs new shipped skill text, which this debt-only milestone excludes; recorded as FUT-RED-ASKS for Lars to
rule on.

**Rationale:** no file under `plugins/` changes in 0.1.1 (Lars, 2026-12-09).
**Source:** 25-CONTEXT.md (D-11), REQUIREMENTS.md

### A phase may close with mutation below 100 if CI reports a score
The newly ported files entered the mutate scope below 100; Phase 26 brings them to 100.

**Rationale:** Lars's ruling (2026-11-28): phases may close below 100, the milestone may not.
**Source:** 25-CONTEXT.md (D-06)

---

## Lessons

### A rule that passes on an empty match checks nothing
The forward-handoff rule passed when a skill had no handoff at all, and its test asserted that pass; deleting the only
handoff left the gate green. A floor on today's count fixed it.

**Context:** the gate's own tests encoded the hole, so only an outside review found it.
**Source:** 25-REVIEW-A.md (CR-01), 25-REVIEW-FIX.md

### "Contains" is not "routes first"
The refactoring-ask rule exempted any branch that named tddux-refactor anywhere; first-match-wins means only the first
destination counts.

**Context:** the contradiction check elsewhere already used `destinations[0]`; the new rule did not reuse it.
**Source:** 25-REVIEW-A.md (CR-02)

### Real-tree tests run inside the Stryker sandbox on instrumented copies
The layout guard counted lines of Stryker's instrumented `run.ts` (511, source 232) and stopped the evasions shard
before any mutant ran. The guard now reads the checked-out workspace through the repository path.

**Context:** every local check was green; only the CI mutation run showed it, and only after a file grew near 500.
**Source:** 25-VERIFICATION.md, commit b56dfbf9

### Nothing tied CI shards to the source tree
A new subfolder could be added to the Stryker config and never be mutated in CI. A test now expands each shard's
patterns and requires exactly one shard per source file.

**Context:** shard lists are hand-written in the workflow.
**Source:** 25-REVIEW-B.md (WR-01), 25-REVIEW-FIX.md (WR-08)

---

## Patterns

### Capture, port, compare
Commit the printed output of every checker before a port (`baseline/capture.ts --write`), and compare after each step
(`--check`).

**When to use:** any rewrite that must not change behaviour.
**Source:** 25-01-SUMMARY.md

### Pin an evasion's expect to its own rule's full label
A short fragment such as `description` can be satisfied by another rule's FAIL line.

**When to use:** writing evasion entries or any test that matches output lines.
**Source:** 25-REVIEW-FIX.md (WR-01)

### Prove a rule on the evasion and on the clean tree in the same commit
Each new gate rule flips its entry's recorded verdict in the commit that adds it, and the gate stays green on the
shipped tree.

**When to use:** adding or tightening a gate rule.
**Source:** 25-06-SUMMARY.md

---

## Surprises

### `port-cases.ts` regenerates the trigger suites differently from what is committed
Running it dropped trigger-tddux-red cases 37-41 and flipped trigger-tddux-refactor 06/07/09; the drift predates
this phase and was not committed.

**Impact:** a question for Lars, since regenerating changes which trigger cases the eval runs.
**Source:** 25-07-SUMMARY.md

### Three documented RUN-GATE.md commands named scripts that never existed in the repo
**Impact:** removed in the review fixes, with the commits that retired them named.
**Source:** 25-REVIEW-B.md (IN-03), 25-REVIEW-FIX.md

### The review fixes changed the record more than execution did
Evasions went from 34/0/6 to 38/0/7 and the gate from 174 to 180 rows after review, so plan-time counts in the
validation map went stale.

**Impact:** checks now assert `0 OPEN ... 0 unexplained` and exit codes, not fixed counts.
**Source:** 25-VALIDATION.md
