---
tags: [advice, tddux-refactor]
max_turns: 12
allowed_tools: [Read, Glob, Grep, Skill]
disallowed_tools: [Agent]
---

`processOrder(order)` in `src/process-order.ts` validates the cart, computes line totals and tax, and formats a receipt string, all inline in one long body. tests pass. just suggest the next step, don't change the code.
