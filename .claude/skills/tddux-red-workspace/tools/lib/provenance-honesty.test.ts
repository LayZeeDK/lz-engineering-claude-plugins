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

test("empty text -> no violations, no crash", () => {
  assert.deepEqual(findBookCitedAsOwned(""), []);
});
