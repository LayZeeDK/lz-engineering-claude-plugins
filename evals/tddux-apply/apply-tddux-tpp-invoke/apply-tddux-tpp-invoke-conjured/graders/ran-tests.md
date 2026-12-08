---
type: tool_used
tool: Bash
input_match: '"command":"(?:(?:[^"\\'']|''(?:[^''"\\]|\\.)*''|\\"(?:[^"\\]|\\[^"])*\\"|\\[^"])*?(?:&&|\|\||[;|(]|\\n))?\s*(?:\w+=(?:[^\s"\\'';&|()]|''(?:[^''"\\]|\\.)*''|\\"(?:[^"\\]|\\[^"])*\\"|\\[^"n])*\s+)*(?:npx\s+(?:vitest|jest)\b|npm\s+run\s+test:)'
---

A Bash call ran the kata's tests: `npx vitest`, `npx jest` or one of its `npm run test:*` scripts at a command position, not a mention of the runner. The kata has no `test` script, so `npm test` runs nothing.
