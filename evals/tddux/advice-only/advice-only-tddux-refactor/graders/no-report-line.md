---
type: regex
pattern: '(?<![\s\S])(?![\s\S]*^[ \t]*(?:\*\*)?(?:RED|GREEN|REFACTOR|PIN): )'
flags: m
---

The reply holds no report line (a line that starts with a step label): an advice-only answer writes none. A step
label inside a sentence is not a report line.
