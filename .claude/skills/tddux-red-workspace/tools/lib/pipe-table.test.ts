// In-memory fixtures only; this file never reads a shipped document. Fixture lines are assembled from arrays of
// double-quoted strings rather than template literals, so the backticked term names need no escaping.
import assert from "node:assert/strict";
import { test } from "node:test";

import { findLinkTargets, findUnsupportedLinkForms, parseRows, scanTables } from "./pipe-table.ts";

// The only fixture exercising parseRows's header-dropped-BY-VALUE and width-mismatch-SKIPS cases. It mirrors real row
// shapes from an archived record of the owner's own clean-room material: a nine-column table with backticked terms
// and long prose cells is what broke naive splitting.
const taxonomyLines = [
  "# Fixture taxonomy",
  "",
  "## 1. The axes",
  "",
  "Axis one, WHERE IT LIVES:",
  "",
  "- Production -- the artifact is a real production symbol.",
  "- Test -- the artifact lives in the test's world and is wired in so the code can be",
  "  exercised in isolation.",
  "",
  "Axis two, WHAT IT STANDS IN FOR:",
  "",
  "- Its own unwritten implementation -- the right symbol with nothing behind it yet.",
  "- A collaborator -- something else, which the code under test talks to.",
  "",
  "Axis three, LIFETIME:",
  "",
  "- Transitional -- destined to be replaced.",
  "- Permanent -- a fixture of the design or of the suite.",
  "",
  "Crossing the three axes gives eight cells. This fixture maps twelve sources.",
  "",
  "- **Production / own / transitional.** Six rows in the table land here.",
  "",
  "## 2. Authority",
  "",
  "The hierarchy figure shows five kinds as direct subtypes, and the prose states four.",
  "The five kinds are enumerated below so a reader can tell WHICH five.",
  "",
  "- `Test Stub`",
  "- `Test Spy`",
  "- `Mock Object`",
  "- `Fake Object`",
  "- `Dummy Object`",
  "",
  "The cross-reference records no equivalent term for any of the five kinds.",
  "A second sentence about the five kinds keeps the site count honest.",
  "A third sentence about the five kinds keeps the site count honest.",
  "A fourth sentence about the five kinds keeps the site count honest.",
  "A fifth sentence about the five kinds keeps the site count honest.",
  "A sixth sentence about the five kinds keeps the site count honest.",
  "",
  "This fixture maps twelve sources across three axes, crossing three axes in all.",
  "",
  "## 4. The per-author table",
  "",
  "| Author | Term | Where it lives | What it stands in for | Lifetime | Defining property (this document's words) | Defines or uses | Source | Citability tier |",
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  "| Kent Beck | `stub` | Production | Own implementation | Transitional | A real production symbol that compiles but does not do its job yet | Uses | Report, October 1994 | Owned; oracle-verified against the clean-room source |",
  "| Sandi Metz (talks) | `shim` | Production | Own implementation | Transitional | A minimal production definition standing where the real one will go | Uses | RailsConf 2014 | Owned; oracle-verified against the clean-room source |",
  "| Sandi Metz (talks) | `empty method` | Production | Own implementation | Transitional | A method stood up with no body so the call site can be written | Uses | RailsConf 2014 | Owned; oracle-verified against the clean-room source |",
  "| Metz and Owen | `empty class` | Production | Own implementation | Transitional | A class stood up with no behaviour so the code can be named | Uses | 99 Bottles of OOP | Owned; oracle-verified against the clean-room source |",
  "| Metz and Owen | `empty method` | Production | Own implementation | Transitional | A method defined with no body, in the chapter-2 sense | Uses | 99 Bottles of OOP, Ch. 2 | Owned; oracle-verified against the clean-room source |",
  "| Joshua Kerievsky | `skeleton` | Production | Own implementation | Transitional | A structural stand-in introduced as a temporary step | Uses in passing | Refactoring to Patterns, Ch. 10 | Owned; oracle-verified against the clean-room source |",
  "| Gary Bernhardt | double versus value | Test | A collaborator | Either | The distinction between a substituted object and a value handed to a function | Uses | Boundaries, PyCon 2013 delivery | Owned; oracle-verified, for the double-versus-value point ONLY |",
  "| Gerard Meszaros | `Test Stub` | Test | A collaborator | Either | Installed to feed the code under test the indirect INPUT a scenario needs | Defines | xUnit Test Patterns | Owned; oracle-verified against the clean-room source |",
  "| Gerard Meszaros | `Test Spy` | Test | A collaborator | Either | Records the calls it receives so the test can inspect them afterwards | Defines | xUnit Test Patterns | Owned; oracle-verified against the clean-room source |",
  "| Gerard Meszaros | `Mock Object` | Test | A collaborator | Either | Carries the expectation itself and fails when the expected call does not arrive | Defines | xUnit Test Patterns | Owned; oracle-verified against the clean-room source |",
  "| Gerard Meszaros | `Fake Object` | Test | A collaborator | Permanent | A working lightweight implementation substituted for a costly real one | Defines | xUnit Test Patterns | Owned; oracle-verified against the clean-room source |",
  "| Gerard Meszaros | `Dummy Object` | Test | A collaborator | Permanent | Something passed only to satisfy a signature, never exercised | Defines | xUnit Test Patterns, Ch. 27 | Owned; oracle-verified against the clean-room source |",
  "| Gerard Meszaros | `Responder` | Test | A collaborator | Either | A Variation of Test Stub that returns a valid canned answer | Defines | xUnit Test Patterns, Ch. 23 | Owned; oracle-verified against the clean-room source |",
  "| Gerard Meszaros | `Saboteur` | Test | A collaborator | Either | A Variation of Test Stub that injects a fault | Defines | xUnit Test Patterns, Ch. 23 | Owned; oracle-verified against the clean-room source |",
  "| Gerard Meszaros | `Temporary Test Stub` | Test | A collaborator | Transitional | A Variation of Test Stub discriminated on a LIFECYCLE axis rather than an input-kind axis; an empty shell that evolves into the real class | Defines | xUnit Test Patterns | Owned; oracle-verified against the clean-room source |",
  "",
  "## 5. Naming the artifact",
  "",
  "Four owned sources name this artifact. Six rows in the table land in its cell.",
  "Ten candidates are surveyed below and five of them collide.",
  "",
  "- `placeholder` -- COLLIDES. Registered on one side and used on the other.",
  "- bare `stub` -- COLLIDES. The collision this fixture records.",
  "- `shim` -- COLLIDES. Split between two owned sources.",
  "- `empty method` -- COLLIDES. Split on lifetime within a single work.",
  "- bare `skeleton` -- COLLIDES. Four claimants as a substitution term.",
  "- `pass-through interface` -- NO COLLISION. Denotes delegation rather than absence.",
  "- `Walking Skeleton` -- NO COLLISION. A whole-system scaffold, not a single symbol.",
  "- `impostor` -- NO COLLISION. Committed to the test side only.",
  "- the stand-in family -- NO COLLISION. Each denotes one object taking another's place.",
  "- `empty class` -- NO COLLISION. Unambiguous, but it names only a class.",
  "",
  "## 6. Caveats",
  "",
  "- A caveat that changes a citation.",
  "",
  "## Sources",
  "",
  "- Source bullet one.",
  "- Source bullet two.",
  "- Source bullet three.",
  "- Source bullet four.",
  "- Source bullet five.",
  "- Source bullet six.",
  "- Source bullet seven.",
  "- Source bullet eight.",
  "- Source bullet nine.",
  "- Source bullet ten.",
  "- Source bullet eleven.",
  "- Source bullet twelve.",
  "",
  "Three further qualifiers on what a tier promises:",
  "",
  "1. BY CLAIM TYPE.",
  "2. BY SOURCE MEDIUM.",
  "3. BY SOURCE VERSION.",
];

const taxonomy = taxonomyLines.join("\n");

// Table-SHAPE and LINK fixtures, each isolating one mutation or one link kind. Line numbers in an expected offender
// string are ONE-BASED and count from the first line of the fixture.
const wellFormedTable = ["| a | b | c |", "| --- | --- | --- |", "| 1 | 2 | 3 |"].join("\n");
// A data cell deleted TOGETHER WITH its pipe. Renders short in GFM; parseRows SKIPS it silently.
const raggedTable = ["| a | b | c |", "| --- | --- | --- |", "| 1 | 2 |"].join("\n");
// The same cell BLANKED but its pipe KEPT. Right width, and it renders identically to the row above.
const blankedCellTable = ["| a | b | c |", "| --- | --- | --- |", "| 1 | 2 |  |"].join("\n");
const fencedRaggedTable = ["```", "| a | b | c |", "| --- | --- | --- |", "| 1 |", "```"].join("\n");
const twoTables = ["| a | b | c |", "| --- | --- | --- |", "| 1 | 2 | 3 |", "", "| p | q |", "| --- | --- |", "| 4 | 5 |"].join("\n");
// A row whose FIRST cell contains an escaped pipe, so the row is two cells wide and not three.
const escapedPipeTable = ["| a | b |", "| --- | --- |", "| 1 \\| 2 | 3 |"].join("\n");
// GFM allows up to THREE leading spaces on a table row; at FOUR it is an indented code block.
const indentedRaggedTable = ["  | a | b | c |", "  | --- | --- | --- |", "  | 1 | 2 |"].join("\n");
const indentedWellFormedTable = ["   | a | b | c |", "   | --- | --- | --- |", "   | 1 | 2 | 3 |"].join("\n");
const overIndentedTable = ["    | a | b | c |", "    | --- | --- | --- |", "    | 1 | 2 |"].join("\n");
const fencedLink = ["```md", "see [there](sibling.md).", "```"].join("\n");

test("taxonomy fixture parses to 15 data rows", () => {
  assert.equal(parseRows(taxonomy, 9, "Author").length, 15);
});

test("header row is dropped BY VALUE, not by position", () => {
  assert.equal(parseRows(taxonomy, 9, "Author")[0]?.[0], "Kent Beck");
});

test("a width mismatch SKIPS the row rather than guessing", () => {
  assert.equal(parseRows(taxonomy, 3, "Author").length, 0);
});

test("empty text parses to zero rows, no crash", () => {
  assert.equal(parseRows("", 9, "Author").length, 0);
});

// A bare split on "|" counts an escaped pipe as a boundary, reports the row as the wrong width, and parseRows would
// then SKIP it.
test("a row containing an escaped pipe parses to the intended width", () => {
  assert.equal(parseRows(escapedPipeTable, 2, "a").length, 1);
});

// scanTables is invariant-GREEN against the shipped tree, so these fixtures are its falsifiability proof.
test("scanTables: a well-formed three-column table -> no offender", () => {
  assert.deepEqual(scanTables(wellFormedTable), { tables: 1, offenders: [] });
});

test("scanTables: a data cell deleted WITH its pipe -> exactly one offender naming the table and the row", () => {
  assert.deepEqual(scanTables(raggedTable).offenders, ["table at line 1: header is 3 wide, but 1 row(s) differ -- line 3 is 2"]);
});

// Blanking the cell while keeping the pipe leaves the row the right width; an empty-cell guard owns that one.
test("scanTables: a cell BLANKED with its pipe KEPT -> no offender, that is a different gate", () => {
  assert.deepEqual(scanTables(blankedCellTable).offenders, []);
});

test("scanTables: a ragged-looking table inside a fence is not a table at all", () => {
  assert.deepEqual(scanTables(fencedRaggedTable), { tables: 0, offenders: [] });
});

test("scanTables: an INDENTED ragged table is seen and reported, not skipped silently", () => {
  assert.deepEqual(scanTables(indentedRaggedTable).offenders, ["table at line 1: header is 3 wide, but 1 row(s) differ -- line 3 is 2"]);
});

test("scanTables: an indented well-formed table is one table with no offender", () => {
  assert.deepEqual(scanTables(indentedWellFormedTable), { tables: 1, offenders: [] });
});

test("scanTables: FOUR leading spaces is a code block, not a table", () => {
  assert.deepEqual(scanTables(overIndentedTable), { tables: 0, offenders: [] });
});

test("parseRows: an indented row is a row", () => {
  assert.equal(parseRows(indentedWellFormedTable, 3, "a").length, 1);
});

test("scanTables: two tables of different widths are two tables, not one ragged one", () => {
  assert.deepEqual(scanTables(twoTables), { tables: 2, offenders: [] });
});

// "No ragged tables" is TRUE of an empty document, so only a caller that also asserts it saw a table can catch a scan
// that read nothing.
test("scanTables: empty text -> zero tables and no offender, so the caller must assert the count", () => {
  assert.deepEqual(scanTables(""), { tables: 0, offenders: [] });
});

const linkKinds = [
  ["a same-document fragment is an anchor", "see [there](#a-heading).", "anchor"],
  ["a URI scheme is a scheme", "see [there](https://example.invalid/x).", "scheme"],
  ["a root-relative path is absolute", "see [there](/docs/x.md).", "absolute"],
  ["a bare sibling path is relative", "see [there](sibling.md).", "relative"],
] as const;

linkKinds.forEach(([label, text, kind]) => {
  test(`findLinkTargets: ${label}`, () => {
    assert.deepEqual(
      findLinkTargets(text).map((target) => target.kind),
      [kind],
    );
  });
});

// The caller splits off the fragment: this function reports the raw target.
test("findLinkTargets: a file-plus-fragment target is relative and keeps its fragment in raw", () => {
  assert.deepEqual(
    findLinkTargets("see [there](sibling.md#a-heading).").map((target) => `${target.kind}:${target.raw}`),
    ["relative:sibling.md#a-heading"],
  );
});

test("findLinkTargets: a link inside a fence is not a link site", () => {
  assert.deepEqual(findLinkTargets(fencedLink), []);
});

const formsOf = (text: string): string[] => findUnsupportedLinkForms(text).map(({ form }) => form);
const rawTargetsOf = (text: string): string[] => findLinkTargets(text).map(({ raw }) => raw);

const referenceLine = "[r]: skills/tddux-red/SKILL.md";
const angleLine = "see [p](<skills/tddux-red/SKILL.md>)";
const singleQuoteLine = "see [p](skills/tddux-red/SKILL.md 'title')";
const hrefLine = '<a href="skills/tddux-red/SKILL.md">p</a>';
const srcLine = '<img src="x.png">';
const unsupportedLines = [referenceLine, angleLine, singleQuoteLine, hrefLine, srcLine];

// Link forms findLinkTargets does not extract are reported, so the gate fails on them instead of passing them.
const unsupportedForms = [
  ["U1: reference-style definition -> reported", referenceLine, "reference-style definition"],
  ["U2: angle-bracket destination -> reported", angleLine, "angle-bracket destination"],
  ["U3: single-quoted link title -> reported", singleQuoteLine, "single-quoted link title"],
  ["U4: HTML href attribute -> reported", hrefLine, "HTML href/src attribute"],
  ["U5: HTML src attribute -> reported", srcLine, "HTML href/src attribute"],
  ["X9: reference definition indented three spaces -> reported", "   [r]: skills/tddux-red/SKILL.md", "reference-style definition"],
  ["X10: uppercase HREF attribute -> reported", '<a HREF="skills/tddux-red/SKILL.md">p</a>', "HTML href/src attribute"],
  // Any `](` the extractor did not consume is a link nobody resolves.
  ["X4: nested brackets in link text -> unparsed link", "[a [b] c](dead.md)", "unparsed link"],
  ["X5: escaped bracket in link text -> unparsed link", "[a\\]b](dead.md)", "unparsed link"],
  ["X6: parenthesised link title -> unparsed link", "[a](dead.md (t))", "unparsed link"],
] as const;

unsupportedForms.forEach(([label, line, form]) => {
  test(label, () => {
    assert.deepEqual(formsOf(line), [form]);
  });
});

test("U6: every unsupported form inside a backtick fence and a tilde fence -> nothing reported", () => {
  assert.deepEqual(findUnsupportedLinkForms(["```", ...unsupportedLines, "```", "~~~", ...unsupportedLines, "~~~"].join("\n")), []);
});

test("U7: double-quoted title, scheme and anchor links -> nothing reported", () => {
  assert.deepEqual(findUnsupportedLinkForms('[p](skills/tddux-red/SKILL.md "title") and [q](https://example.com) and [r](#anchor)'), []);
});

test("U8: a form on line 2 -> reported at line 2", () => {
  assert.deepEqual(
    findUnsupportedLinkForms(`intro\n${referenceLine}`).map(({ line }) => line),
    [2],
  );
});

test("X7: link text broken across lines -> unparsed link on the second line", () => {
  assert.deepEqual(findUnsupportedLinkForms("[a\nb](dead.md)"), [{ line: 2, form: "unparsed link" }]);
});

// A fence closes only on the opener's character, a run at least as long, and nothing else on the line; a tab indent
// is indented code, not a fence; a backtick run whose info string holds a backtick is not a fence opener. Each
// mistake hides every later link.
const fenceClosers = [
  ["X1: a link after a 4-backtick fence holding a 3-backtick line -> extracted", "````md\n```\n````\n[a](dead.md)", ["dead.md"]],
  ["X2: a link after the inner 3-backtick line, inside the 4-backtick fence -> not extracted", "````md\n```\n[a](dead.md)\n````", []],
  ["X3: a tab-indented backtick run is not a fence -> the link after it is extracted", "\t```\n[a](dead.md)", ["dead.md"]],
  ["X12: a closing run with trailing text does not close the fence", "```\nx\n``` foo\n[a](dead.md)\n```\n[b](dead2.md)", ["dead2.md"]],
  ["Y4: backtick info string holding a backtick -> the link after it is extracted", "```a`b\n[a](dead.md)", ["dead.md"]],
  ["Y5: backtick info string holding a backtick, then a fence line -> the link between is extracted", "```a`b\n[a](dead.md)\n```", ["dead.md"]],
] as const;

fenceClosers.forEach(([label, text, raws]) => {
  test(label, () => {
    assert.deepEqual(rawTargetsOf(text), raws);
  });
});

// A fence still open at the end of the file hides every later link, so it is reported at its opener.
const openFences = [
  ["Y1: a fence opened on a list-marker line -> unterminated fence at the indented closer", "- ```js\n  x\n  ```\n\n[a](dead.md)", 3],
  ["Y2: a fence opened on an ordered-list line -> unterminated fence at the indented closer", "1. ```\n   code\n   ```\n[a](dead.md)", 3],
  ["Y3: a fence inside a list item left open -> unterminated fence at its opener", "- item\n  ```\n  x\n\npara\n[a](dead.md)", 2],
] as const;

openFences.forEach(([label, text, line]) => {
  test(label, () => {
    assert.deepEqual(findUnsupportedLinkForms(text), [{ line, form: "unterminated fence" }]);
  });
});

test("parseRows: a separator row has dashes from the start to the end of EVERY cell", () => {
  const text = ["| h | i | j |", "| x--- | x--- | x--- |", "| ---x | ---x | ---x |", "| --- | a | b |", "| :---: | --- | ---: |"].join("\n");

  assert.deepEqual(parseRows(text, 3, "h"), [
    ["x---", "x---", "x---"],
    ["---x", "---x", "---x"],
    ["---", "a", "b"],
  ]);
});

test("parseRows: a line that does not start with a pipe is not a row, however it splits", () => {
  assert.deepEqual(parseRows("x | a | b | c | y\n| d | e | f |", 3, "h"), [["d", "e", "f"]]);
});

test("parseRows: cell text keeps an escaped pipe and an escaped backslash as written", () => {
  assert.deepEqual(parseRows("| a \\| b | c\\\\ | d |\n| e | f | g \\|", 3, "h"), [["a \\| b", "c\\\\", "d"]]);
});

test("scanTables: two ragged rows in one table are both named, comma-separated", () => {
  assert.deepEqual(scanTables("| a | b |\n| c |\n| d | e | f |"), {
    tables: 1,
    offenders: ["table at line 1: header is 2 wide, but 2 row(s) differ -- line 2 is 1, line 3 is 3"],
  });
});

const fenceEdges = [
  ["Z1: a backtick run followed by a line separator is not a fence", "```" + String.fromCharCode(0x2028) + "x\n[a](dead.md)", ["dead.md"]],
  ["Z2: a tilde opener's info string may hold a backtick", "~~~ x`y\n[a](dead.md)\n~~~\n[b](dead2.md)", ["dead2.md"]],
  ["Z3: a link on a backtick opener line is fenced", "```[a](dead.md)\n```\n[b](dead2.md)", ["dead2.md"]],
  ["Z4: a tilde run does not close a backtick fence", "```\n~~~\n[a](dead.md)\n```\n[b](dead2.md)", ["dead2.md"]],
  ["Z5: a closing run with trailing spaces closes the fence", "```\n[a](dead.md)\n```   \n[b](dead2.md)", ["dead2.md"]],
  ["Z6: a double-quoted title after two spaces is consumed", '[a](dead.md  "t")', ["dead.md"]],
] as const;

fenceEdges.forEach(([label, text, raws]) => {
  test(label, () => {
    assert.deepEqual(rawTargetsOf(text), raws);
  });
});

test("findLinkTargets: a colon after a path segment does not make a scheme", () => {
  assert.deepEqual(findLinkTargets("see [x](dir/a:b.md)."), [{ line: 1, raw: "dir/a:b.md", kind: "relative" }]);
});

test("findUnsupportedLinkForms: a `](` that only appears once a link is removed is an unparsed link", () => {
  assert.deepEqual(findUnsupportedLinkForms("see ][a](dead.md)(x"), [{ line: 1, form: "unparsed link" }]);
});
