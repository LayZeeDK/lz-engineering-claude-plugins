import assert from "node:assert/strict";
import { test } from "node:test";

import { parseCorpus } from "./corpus.ts";

test("parseCorpus reads each case field by field and names every malformed field", () => {
  assert.deepEqual(
    parseCorpus({
      cases: [
        { id: "c1", request: "r", expectedOwner: "tddux-red", expectedSecondHop: "tddux-tpp", matchTokens: ["a", 1, "b"] },
        { id: 7, expectedOwner: null, expectedSecondHop: "", matchTokens: "a" },
        "not a case",
        { id: "c3", expectedOwner: "NONE", expectedSecondHop: 5, matchTokens: [] },
        { id: "c4", expectedOwner: "tddux-red", expectedSecondHop: null },
      ],
    }),
    {
      cases: [
        { id: "c1", expectedOwner: "tddux-red", expectedSecondHop: "tddux-tpp", matchTokens: ["a", "b"] },
        { id: "7", expectedOwner: "null", expectedSecondHop: null, matchTokens: [] },
        { id: "undefined", expectedOwner: "undefined", expectedSecondHop: null, matchTokens: [] },
        { id: "c3", expectedOwner: "NONE", expectedSecondHop: null, matchTokens: [] },
        { id: "c4", expectedOwner: "tddux-red", expectedSecondHop: null, matchTokens: [] },
      ],
      problems: [
        'case "c1" has a matchTokens entry that is not a string',
        "case 1 has no string id",
        "case 1 has no string expectedOwner",
        "case 1 has matchTokens that is not an array",
        "case 2 has no string id",
        "case 2 has no string expectedOwner",
        'case "c3" has an expectedSecondHop that is not a string',
      ],
    },
  );
});

test("parseCorpus finds no cases, and says so, without a non-empty cases array", () => {
  const none = { cases: [], problems: ["carries no cases[]"] };

  assert.deepEqual(
    [parseCorpus(null), parseCorpus([]), parseCorpus({ cases: {} }), parseCorpus({ cases: [] }), parseCorpus("x"), parseCorpus(Object.assign(() => undefined, { cases: [{ id: "f1" }] }))],
    [none, none, none, none, none, none],
  );
});
