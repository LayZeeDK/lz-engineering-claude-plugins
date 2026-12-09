---
tags: [trigger, tddux-red, fire, forward]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
disallowed_tools: [Agent]
---

legacy `PriceCalculator` has no tests and reaches into a global clock. how do i get a first test around it before i add behavior?
