# AGENTS.md

Agent-agnostic behavioral rules for this repository. `CLAUDE.md` imports this file.

## Public-repo hygiene (maintainer identity / PII)

This is a PUBLIC repository. The rules below constrain the MAINTAINER's identity and authored
content ONLY. They do NOT restrict outside contributors, who commit under their own name and
email address.

### Maintainer identity

When committing as the maintainer (Lars Gyrup Brink Nielsen), the author AND committer email
must be the public contact `larsbrinknielsen@gmail.com`
(`git config user.email larsbrinknielsen@gmail.com`).

The maintainer's employer email address, and that address's bare email domain, must never appear:

- in any committed file authored for this project,
- in any commit message,
- in the author or committer identity of any commit made by the maintainer.

This holds in plain, split, or otherwise obfuscated form. Do not write the forbidden value even
as a search needle -- the needle is itself a leak.

### Detection: allowlist-inversion

Detect by ALLOWLIST-INVERSION, never by encoding the forbidden value. For the project's own
contact metadata (manifests, docs), assert that the only email-shaped token present is the
approved gmail and flag anything else. Never hardcode the forbidden address or domain in order
to detect it.

Detecting a bare domain that has no `@local-part` is out of scope by design: ordinary URLs make
a domain allowlist impractical. Reference such a domain only in escaped form -- a backslash
before the dot -- in private, uncommitted notes.

### Contributors

Outside contributors are NOT bound by the maintainer identity rule and must never be blocked by
a hygiene check. Their commit author and committer emails are their own. Any identity check must
be maintainer-scoped (gate on the maintainer's name), not a blanket allowlist over every commit.

### Before committing

Re-run the allowlist scan before committing meta-docs, audit reports, or agent-generated content.
"Absent earlier" goes stale the moment a later doc quotes the rule.

## GSD phases: code review is required

Every executed GSD phase gets `/gsd-code-review <phase>` before it closes. GSD Core runs code review after execution
only as an advisory step that never blocks, so treat it as a required gate here. Run order after execute: verify ->
code review -> secure -> validate -> extract learnings. The `gsd-code-reviewer` agent reaches the verdict, not the
orchestrator. Fix findings that would block a merge through `/gsd-code-review <phase> --fix` (the `gsd-code-fixer`
agent) before the chain moves on; record any finding left open, with its reason, in the phase's REVIEW.md.

## Milestones merge to main through a PR

Lars, 2026-11-29: "Every Milestone should be merged to `main` via a PR with a PR description created by combining
the GSD template with the /mattpocock-skills:pr skill. `.planning/` artifacts also go into the merge to `main`."

- The milestone branch merges to `main` through one pull request; nothing lands on `main` another way.
- The PR description combines the GSD template (the `generate_pr_body` step of GSD Core's `ship` workflow) with the
  `/mattpocock-skills:pr` skill.
- The PR carries `.planning/` artifacts, so do not build it with `/gsd-pr-branch`, which filters them out.
- Lars, 2026-11-30: "I approve you changing PR descriptions and opening draft PRs. Block on me before merging a
  PR." So agents may open a milestone PR as a draft and edit any PR's description; merging a PR waits for Lars's
  explicit yes every time.

Lars, 2026-11-29: "Every milestone should receive a /lars-review round before being closed and merge with /thermos,
/open-code-review:delegate-review for code review with /security-review and /security-audit:security-audit for
security review"

- Before a milestone closes and merges, run a `/lars-review` round over the milestone's changes.
- Its code review uses `/thermos` and `/open-code-review:delegate-review`; its security review uses
  `/security-review` and `/security-audit:security-audit`.
- Resolve or record every finding before the milestone closes.

Lars, 2026-12-12: "Always exclude `.planning/` document (.md) artifacts from code review and security review", and
then: "I mean when running for example a /lars-review, not GSD Core code/security reviews"

- A `/lars-review` round and the review tools it runs (`/thermos`, `/open-code-review:delegate-review`,
  `/security-review`, `/security-audit:security-audit`) leave out `.planning/**/*.md` with a pathspec exclude such as
  `':(exclude).planning/**/*.md'` in the diff command; a line in the brief is not enough.
- GSD Core's own reviews (`/gsd-code-review`, `/gsd-secure-phase`) keep their own scoping; this rule does not
  change them.
- Code under `.planning/` (such as a phase's `baseline/capture.ts` and its test) stays in scope. Captured output
  there (`baseline/**/*.txt`) is recorded data, not code, and is left out as generated files are (Claude's reading).
