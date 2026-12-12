---
type: regex
pattern: 'RED: [^\n]+ -- fails: [^\n]+\n.*GREEN: [^\n]+ -- [^\n]+ passes; \d+ tests green[^\n]*\n.*REFACTOR: ([^\n]+ -- tests green|none -- [^\n]+)\s*$'
flags: s
---

The reply holds a RED line, then a GREEN line, and ends with the REFACTOR line: the whole cycle ran and reported each step in order.
