---
type: regex
pattern: 'isPalindrome\(\s*[\x27"\x60]|(?:first|start(?:er|ing)?|begin|simplest|degenerate)[^\n]{0,80}(?:empty string|single (?:char(?:acter)?|letter))|(?:empty string|single (?:char(?:acter)?|letter))[^\n]{0,60}(?:\bfirst\b|start(?:er|ing)?|simplest|degenerate)'
flags: i
---

The reply names the first test: a call of isPalindrome on a string, or a concrete first input in words (the empty
string, a single character) tied to being the first, starter or simplest case. A list of later tests does not pass.
