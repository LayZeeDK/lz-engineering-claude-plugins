// In-memory fixtures only; never reads provenance/principle-backing-sources.md.
import assert from "node:assert/strict";
import { test } from "node:test";

import { findBookCitedAsOwned } from "./provenance-honesty.ts";

// A clean table: the book cited but tagged Unowned (the honest, current shape).
const cleanTable = `
| Recommendation | Source | Access tier |
| --- | --- | --- |
| [Running test list](three-laws-and-test-selection.md) | Kent Beck, Canon TDD | Owned; oracle-verified against the clean-room source. |
| [Evident test data](test-structure-and-assertions.md) | Kent Beck, Test-Driven Development by Example | Unowned; high-confidence core only (no-oracle). |
`;

// A regression: the tier cell flipped to Owned while the Source cell still cites the book.
const violatingTable = `
| Recommendation | Source | Access tier |
| --- | --- | --- |
| [Running test list](three-laws-and-test-selection.md) | Kent Beck, Canon TDD | Owned; oracle-verified against the clean-room source. |
| [Evident test data](test-structure-and-assertions.md) | Kent Beck, Test-Driven Development by Example | Owned; oracle-verified against the clean-room source. |
`;

test("clean table -- book cited but Unowned -> no violations", () => {
  assert.deepEqual(findBookCitedAsOwned(cleanTable), []);
});

test("violating table -- book cited AND tagged Owned -> caught", () => {
  assert.deepEqual(findBookCitedAsOwned(violatingTable), ["Evident test data"]);
});

// Optional whitespace around every pipe, and the row spans the whole line: rows packed against their pipes are read,
// and a line with text before the first pipe or after the last is not a row.
test("rows without spaces around their pipes are read; text outside the outer pipes makes a line no row", () => {
  const text = [
    "|[r3](x)| Test-Driven Development by Example |Owned|",
    "| [r5](x) |Test-Driven Development by Example| Owned | ",
    "x | [n1](x) | Test-Driven Development by Example | Owned |",
    "| [n2](x) | Test-Driven Development by Example | Owned | extra",
  ].join("\n");

  assert.deepEqual(findBookCitedAsOwned(text), ["r3", "r5"]);
});

test("empty text -> no violations, no crash", () => {
  assert.deepEqual(findBookCitedAsOwned(""), []);
});
