---
tags: [advice, tddux-tpp]
max_turns: 12
allowed_tools: [Read, Glob, Grep, Skill]
disallowed_tools: [Agent]
---

fibonacci kata: `of(n)` in `src/fibonacci.ts` is `return 0;` and the new test `expect(of(1)).toBe(1)` in `src/fibonacci.test.ts` is red. just suggest the next step, don't change the code.
