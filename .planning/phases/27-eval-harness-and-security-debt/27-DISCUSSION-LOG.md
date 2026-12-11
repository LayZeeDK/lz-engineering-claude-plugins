# Phase 27: Eval harness and security debt - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in 27-CONTEXT.md.

**Date:** 2026-12-11
**Phase:** 27-eval-harness-and-security-debt
**Mode:** `--analyze --auto` (AFK run; Claude picked the recommended option for every question)
**Areas discussed:** HRN-01 grouping, slim folder key, stage race, test JSON, pre-rename names, port-cases drift,
apply suite permissions, kata links, install scripts

---

| Area | Options weighed | Selected | Why |
|------|-----------------|----------|-----|
| HRN-01 grouping | one refactor plan / grouped plans | grouped plans, smallest first | a failing CI round points at one group |
| HRN-02 folder key | random suffix / lock file / checkout path hash | checkout path hash | keeps resume, separates checkouts |
| HRN-03 race | fail / keep first / compare then keep | keep first (same ref by construction), else fail loudly | matches `buildCaseTarget` |
| HRN-04 test JSON | declared types / runtime guard / new schema dependency | runtime guard, no dependency | lars-type-safety; no new dependency |
| HRN-05 old names | rewrite run sets / alias on read | alias on read, one table | recorded runs stay as written |
| HRN-06 drift | regenerate suites / teach generator | teach generator + byte-compare test | committed suites are correct |
| SEC-01 grants | edit old versions / new version | new version, old pinned | measured runs keep their inputs |
| SEC-02 links | refuse all links / refuse outside links | refuse links resolving outside the kata | matches the requirement wording |
| SEC-03 scripts | drop flag on failure / rebuild one package | `--ignore-scripts`, rebuild one package if needed | never drop the flag |

[auto] Every row: Selected the recommended option (first-ranked in the analyze table).

## Deferred Ideas

- S4 recorded only. Phase 26 IN-02 and IN-06 left for the milestone review round.
