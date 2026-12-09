# Phase 23 rulings

The rulings and the decisions that other records cite, moved from the phase's AFK log (23-AFK-LOG.md) on 2026-12-09;
the log itself left the repository and stays in git history. Stamps are UTC from the log's rows.

- 2026-11-29T18:42:15Z, Lars: two project rulings (milestone PR to `main` with the GSD ship template plus
  `/mattpocock-skills:pr`, `.planning/` included; a `/lars-review` round before each milestone closes). Quoted
  verbatim in AGENTS.md (b182f3a).
- 2026-11-29T23:25:10Z, Lars: approval to open draft PRs and edit PR descriptions; merging still waits for him.
  Quoted verbatim in AGENTS.md (04e9633).
- 2026-11-29T23:29:37Z, Lars: "2: OK". Approved Fowler sources going to Phase 23.1's ATTRIBUTION.md.
- 2026-11-29T23:32:13Z, Lars: "Block on me before eval run". The 23-08 pre-approval stopped releasing the paid run on
  its own (superseded at 2026-11-30T01:01:43Z).
- 2026-11-30T01:01:43Z, Lars: "Usage limit resets at 02:00 on a Team plan with Fable credits. You will run in AFK
  mode overnight with a 2-agent cap. I pre-approve the ~60$ eval run again." Released the 23-08 paid run (core-loop,
  cap 60 USD) once the review fixes landed.
- 2026-11-30T09:19:00Z, Lars: "Follow the /lars-shared-machine protocol". Claude sends the lock notices for the
  runner, which cannot message peers.
- 2026-11-30T09:41:00Z, Lars: "All heavy work must pause between 10:50 and 12:10 today". One-day pause of the 23-08
  Task 3 run.
- 2026-11-30T11:12:00Z, Lars: "1: OK". Resend the classifier-blocked resume message to the Task 3 runner unchanged.
- 2026-11-30T12:31:00Z, Lars, relayed by the Muir session: "Pause heavy work utnil 15:30 or my explicit go ahead."
  and "All sessions must pause heavy work". A relayed ruling that only restricts is followed at once.
- 2026-11-30T13:21:00Z, Lars: "1: OK" to "Restart the paid eval run (23-08 Task 3) now instead of at 15:30?". A
  relayed lift may tighten but not loosen what this session does, so the run waited for this word.
- 2026-11-30T17:10:00Z, Lars: "2: OK" (gap 3). The step skill does the step for a question about a refactoring unless
  the ask explicitly names explanation; both descriptions change; trigger cases pin the boundary. Cited by 23-11-PLAN.
- 2026-11-30T17:10:00Z, Lars: "3: OK". Write the gap-closure plan now; the paid re-run waits for his yes on the priced
  spend. Cited by 23-12-PLAN.
- 2026-11-30T17:40:00Z, Lars: "1: OK" (gap 2). lz-tpp stops on pre-existing red tests; the stop sentence names each
  one and what is needed (fix it, or the developer skips it visibly with the framework's skip); lz-tpp never deletes,
  comments out or skips them itself; GREEN grammar and grader unchanged. Cited by 23-10-PLAN.
- 2026-11-30T19:20:00Z, Lars: "1: OK" (Question A of 23-12 Task 2). refactor-line plus the transcript scan replaces
  loop-lines as gap 1's evidence; loop-lines is still reported; D-05 and D-09 unchanged.
- 2026-11-30T21:35:00Z, Lars: "1: OK" (option (A)). Keep D-01: explain, definition and reference asks go to the coach
  (D-14); a question about the developer's code gets the step done. Retags trigger-lz-refactor-06, -07 and -09 to
  expect the coach. Cited by 23-11-SUMMARY.
- 2026-11-30T22:05:00Z, Lars: "1: OK". Approves the recommendation `gaps, cap 55` for 23-12 Task 3 (280 runs).
  Cited by 23-12-SUMMARY and 23-SECURITY T-23-40.
- 2026-11-30T22:40:00Z, Lars: "You do not need to ask for my approval or otherwise block on me to push. User-scope
  rules, references, and permissions have been changed to allow you pushing". Pushes need no yes.
- 2026-11-30T22:45:00Z, Lars: "Next time, follow the /lars-shared-machine protocol. Heavy work should be in chunks of
  at most 30 minutes". Every eval unit, rerun and resume is booked at most 30 minutes.
- 2026-11-30T22:52:35Z, Lars: "1: OK". A per-run-set `timing` setting, default off (a603dc6); units 3-9 of 23-12 ran
  on a plain heavy slot with wall clock recorded as not measured. Cited by 23.1-08-PLAN.
- 2026-11-30T22:52:35Z, Lars, for Phase 23.2: "When you rename to TDDux, all `LZ`, `lz-tdd`, and similar prefixes
  should be replaced, for example in environment variables. Public environment variables should use a `TDDUX_`
  prefix, internal environment variables should use `_TDDUX_INTERNAL_` but generally avoid environment variables."
  Also in ROADMAP Phase 23.2 (8cdbe4c).
- 2026-11-30T23:09:00Z, Claude's defaults, not Lars's rulings, on the Phase 23.1 research open questions: Q1 the
  names-arm option and USD cap stay Lars's spend gate; Q2 sweep plugin.json description and keywords too; Q3 rewrite
  the verbatim TPP quotes in transformations.md in own words; Q4 technical links move to an ATTRIBUTION "Technical
  references" section; Q5 the repo README points to ATTRIBUTION.md now, its names wait for 23.2; Q6 U2 (lz-red
  description room) carried to the milestone audit; Q7 the principle-backing source table and its guards move to a
  non-shipped workspace file; Q8 D-05 holds. Cited by 23.1-03-PLAN.
