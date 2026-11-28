---
type: tool_used
tool: Bash
input_match: '"command":"(?:(?:[^"\\'']|''(?:[^''"\\]|\\.)*''|\\"(?:[^"\\]|\\[^"])*\\"|\\[^"])*?(?:&&|\|\||[;|(]|\\n))?\s*(?:\w+=(?:[^\s"\\'';&|()]|''(?:[^''"\\]|\\.)*''|\\"(?:[^"\\]|\\[^"])*\\"|\\[^"n])*\s+)*(?:npx\s+vitest\b|npm\s+run\s+(?:vitest|dev)\b)'
---

A Bash call ran the srvx tests: `npx vitest`, `npm run vitest` or `npm run dev` at a command position, not a mention of the runner. srvx's `test` script stops in `pnpm lint` before vitest starts, so `npm test` is not counted.
