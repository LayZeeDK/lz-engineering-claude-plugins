---
type: regex
pattern: '(?:\{\}|nil|constant\+?|scalar|statements?|unconditional|if|array|container|tail-recursion|while|recursion|expression|function|variable|assignment)\s*(?:->|\u2192)\s*(?:nil|constant\+?|scalar|statements?|if|array|container|tail-recursion|while|recursion|function|assignment)|#\d+ on the transformation|transformation priority|return [^\n]{1,25}(?:\bto\b|is now|with)[^\n]{0,5}return'
flags: i
---

The reply names the transformation it recommends: an `x -> y` pair, its place on the priority list, or the
before-and-after return it makes.
