---
tags: [trigger, tddux-refactor, fire, boundary]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
disallowed_tools: [Agent]
---

tests pass. `Order.total()` only reads fields off `Customer` and none of its own. whats the refactoring here?
