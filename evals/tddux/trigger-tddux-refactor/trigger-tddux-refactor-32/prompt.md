---
tags: [trigger, tddux-refactor, quiet, boundary]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
disallowed_tools: [Agent]
---

tests are green. `createUser(name, email, age, role, team, active, locale)` takes seven positional args and callers keep mixing up the order. can you explain what introduce parameter object is and why it helps here? just want to understand it
