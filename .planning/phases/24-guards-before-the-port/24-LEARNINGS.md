---
phase: 24
phase_name: "Guards before the port"
project: "tddux"
generated: "2026-12-09"
counts:
  decisions: 4
  lessons: 4
  patterns: 3
  surprises: 2
missing_artifacts:
  - "24-UAT.md"
---

# Phase 24 Learnings: Guards before the port

## Decisions

### Per-entry recorded verdict replaces the OPEN-count ratchet
Each evasion entry records `caught`, `open` or `ceiling`; any entry whose measured verdict differs fails the suite
and names the entry. A shape check runs before every mode, so a missing or misspelled verdict fails.

**Rationale:** the count ratchet passed a net-zero swap (one evasion closes, another opens, count stays 8); the old
suite exited 0 on that swap in the Step 0 control.
**Source:** 24-CONTEXT.md (D-01), 24-01-SUMMARY.md

### Guard the copies now, build one source later
Copied files get drift tests in `tools/evals/copies.test.ts` (byte equality for true copies, marked-region or
filtered compare for near-copies); shared modules wait for Phases 25-26, which rewrite these files anyway.

**Rationale:** building a shared module before the port would be rewritten by the port; a path-based guard fails
loudly when the port renames a file.
**Source:** 24-CONTEXT.md (D-03..D-05), 24-03-SUMMARY.md

### The skill folders are the one source of the skill list
`identity.test.ts` reads `plugins/tddux/skills` and checks every listing place against it; CHANGELOG only has to name
every folder somewhere.

**Rationale:** Claude Code already discovers skills from those folders; released CHANGELOG sections stay as shipped.
**Source:** 24-CONTEXT.md (D-08..D-10)

### Plans ran one at a time on the main checkout
Dispatch isolation was set to `none` per plan instead of worktrees.

**Rationale:** worktrees lack `node_modules`, and 24-02's check runs 24-01's suite.
**Source:** .planning/AFK-LOG-2026-12-09.md

---

## Lessons

### A guard needs its own failing control, not only a green run
The first review found four guards that still passed after the thing they guard was gone (no `e2e-*` folder, an
`--only` id matching nothing, near-copy compares narrower than the shared code, a mutation path filter missing
inputs).

**Context:** every plan ran controls for the case it was built for; the gaps were the neighbouring cases.
**Source:** 24-REVIEW.md, 24-REVIEW-FIX.md

### Research can invalidate an auto-picked decision
D-06 ("add the check as it stands") left success criterion 3 false, because the refactor workspace checked no e2e
prompt at all; it was amended after research.

**Context:** an `--auto` discuss picks before research has measured the code.
**Source:** 24-CONTEXT.md (D-06), 24-RESEARCH.md

### A test that reads a file must be in the mutation workflow's paths and key
Twice (WR-04, then the new guard-controls test) a test read files the Evals mutation push paths and cache key did
not list, so an edit there would neither trigger a run nor change the key.

**Context:** the paths and key are hand lists in `evals-mutation.yml`.
**Source:** 24-REVIEW.md (WR-04), 24-VALIDATION.md

### Manual controls can be automated without a seam
The GATE-01 and D-07 controls ran by hand in execution; the nyquist auditor automated all of them by copying the
scripts into an OS temp tree and running edited copies there.

**Context:** both scripts locate their inputs relative to their own file, so a copied tree is enough.
**Source:** 24-VALIDATION.md

---

## Patterns

### Byte-identical marked regions for shared code in near-copies
Mark the shared part with `// <name>: begin` / `end` comments in both files and compare the regions in a test;
a missing marker throws.

**When to use:** two files that must differ in places but share logic, before a shared module exists.
**Source:** 24-02-SUMMARY.md, 24-REVIEW-FIX.md (WR-03)

### Run guarded scripts on copies in a temp folder
Copy the script and the inputs it reads into an OS temp folder, edit the copy, assert the exit code and the named
line, remove the folder in `t.after`.

**When to use:** proving a checker fails on a bad input without touching the tracked tree.
**Source:** 24-VALIDATION.md (`tools/evals/guard-controls.test.ts`)

### Build forbidden-looking samples from parts at run time
Email-shaped control samples are joined at run time and use the reserved `example.invalid` domain, so no literal
reaches a commit.

**When to use:** any control for the public-repo email allowlist.
**Source:** 24-02-SUMMARY.md, 24-SECURITY.md (T-24-05)

---

## Surprises

### The old evasion suite never failed on a closed evasion
It counted by recorded state, so a closed evasion only showed up as a count change; the net-zero swap was invisible.

**Impact:** GATE-01 needed a redesign of the compare, not a new threshold.
**Source:** 24-RESEARCH.md, 24-01-SUMMARY.md

### Nine listing places, not eight
Research found nine shipped places naming the skills plus a hardcoded copy in `identity.test.ts`, one more than the
milestone audit counted.

**Impact:** D-09 was widened before planning.
**Source:** 24-CONTEXT.md (D-09)
