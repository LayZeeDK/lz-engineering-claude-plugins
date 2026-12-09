---
tags: [trigger, tddux-refactor, fire, boundary]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
disallowed_tools: [Agent]
---

tests are green. `createUser(name, email, age, role, team, active, locale)` takes seven positional args and callers keep mixing up the order. which named refactoring fits here?
