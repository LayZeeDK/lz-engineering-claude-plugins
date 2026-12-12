import assert from "node:assert/strict";
import { test } from "node:test";

import { keysOnTestState } from "./vocabulary.ts";
import { flatten, foldedBlock, foldedDescription, introBody, letteredChunks, numberedItem, sentenceChunks, step1LeadIn, step1Preamble } from "./regions.ts";

test("flatten collapses every whitespace run to one space and trims; null is empty", () => {
  assert.deepEqual([flatten("  a\n\t b  c \n"), flatten(null)], ["a b c", ""]);
});

test("foldedDescription returns null rather than throwing when the key is absent", () => {
  assert.equal(foldedDescription("---\nname: fixture\n---\n"), null);
});

test("foldedDescription folds a simple block on single spaces", () => {
  assert.equal(foldedDescription("---\nname: f\ndescription: >-\n  alpha beta\n  gamma\n---\n"), "alpha beta gamma");
});

test("foldedDescription does NOT stop at a LEADING blank line inside the scalar", () => {
  assert.equal(foldedDescription("---\nname: f\ndescription: >-\n\n  alpha beta\n  gamma\n---\n"), "alpha beta gamma");
});

test("foldedDescription does NOT stop at a MID-BLOCK blank line inside the scalar", () => {
  assert.equal(foldedDescription("---\nname: f\ndescription: >-\n  alpha beta\n\n  gamma delta\n---\n"), "alpha beta gamma delta");
});

test("foldedDescription DOES stop at the next mapping key", () => {
  assert.equal(foldedDescription("---\nname: f\ndescription: >-\n  alpha beta\nallowed-tools: []\n---\n"), "alpha beta");
});

test('foldedDescription distinguishes an ABSENT key (null) from an empty block ("")', () => {
  assert.deepEqual([foldedDescription("---\nname: f\n---\n"), foldedDescription("---\nname: f\ndescription: >-\n---\n")], [null, ""]);
});

test("foldedDescription returns null for a PLAIN-scalar description", () => {
  assert.equal(foldedDescription("---\nname: f\ndescription: plain text\n---\n"), null);
});

test("foldedDescription reads a quoted empty description (\"\" or '') as empty, not as unreadable", () => {
  assert.deepEqual(
    [
      foldedDescription('---\nname: f\ndescription: ""\n---\n'),
      foldedDescription("---\nname: f\ndescription: ''\n---\n"),
      foldedDescription('---\nname: f\ndescription:  ""  \n---\n'),
    ],
    ["", "", ""],
  );
});

test("foldedDescription reads only the FIRST description line, so a plain scalar ahead of a block is null", () => {
  assert.equal(foldedDescription("---\nname: f\ndescription: plain\ndescription: >-\n  b\n---\n"), null);
});

test("foldedDescription reads a `>` block, a block ending at the text's end, and a key only at a line start", () => {
  assert.deepEqual(
    [
      foldedDescription("description: >  \n  a\n  b"),
      foldedDescription("  description: >-\n  a\n"),
      foldedDescription('description: "x"\n'),
      foldedDescription(null),
    ],
    ["a b", null, null, null],
  );
});

test("foldedBlock reads the key it is given, with regex characters taken literally", () => {
  assert.deepEqual(
    [foldedBlock("a.b: >-\n  one\n", "a.b"), foldedBlock("axb: >-\n  one\n", "a.b"), foldedBlock("other: >-\n  two\n", "other")],
    ["one", null, "two"],
  );
});

test("introBody returns null when no H1 line exists", () => {
  assert.equal(introBody("## Two modes\n\nsome body\n"), null);
});

test("introBody returns null on empty or null text", () => {
  assert.deepEqual([introBody(""), introBody(null)], [null, null]);
});

test("introBody finds the H1 and stops before the first ## heading", () => {
  assert.equal(introBody("# Title\n\nIntro text.\n\n## Two modes\n\nbody\n"), "\n\nIntro text.\n\n");
});

test("introBody needs a space after the H1 hash and reads to the end without a ## heading", () => {
  assert.deepEqual([introBody("#Title\nx\n"), introBody("#\tTitle\nrest")], [null, "\nrest"]);
});

const procedure = [
  "1. First item lead-in.",
  "   a. alpha branch",
  "   b. beta branch",
  "2. Second item text.",
  "3. Third item text.",
  "",
].join("\n");

test("numberedItem returns item 1 with its marker consumed", () => {
  assert.equal(numberedItem(procedure, 1), "First item lead-in.\n   a. alpha branch\n   b. beta branch\n");
});

test("numberedItem returns item 2, not item 1 or item 3", () => {
  assert.equal(numberedItem(procedure, 2), "Second item text.\n");
});

test("numberedItem returns null for an absent item and ignores an indented number", () => {
  assert.deepEqual([numberedItem(procedure, 4), numberedItem("  1. indented\n", 1), numberedItem("x 1. inline\n", 1)], [null, null, null]);
});

test("numberedItem reads an item whose text is a bare number, and finds no item that is only text", () => {
  assert.deepEqual([numberedItem("1. 2\n2. two\n", 2), numberedItem("1. 2", 2), numberedItem("1. 3\n", 1)], ["two\n", null, "3\n"]);
});

test("letteredChunks splits item 1 into its lettered branches", () => {
  assert.deepEqual(letteredChunks(procedure), [
    { id: "1a", text: "alpha branch\n" },
    { id: "1b", text: "beta branch\n" },
  ]);
});

test("letteredChunks returns the whole item as one branch when it has no letters, and nothing without item 1", () => {
  assert.deepEqual([letteredChunks("1. One prose blob.\n2. Two.\n"), letteredChunks("2. Two.\n")], [[{ id: "1", text: "One prose blob.\n" }], []]);
});

test("sentenceChunks splits flattened text after sentence punctuation and numbers the sentences", () => {
  assert.deepEqual(sentenceChunks("One.  Two!\nThree? See (references/x.md) here"), [
    { id: "s1", text: "One." },
    { id: "s2", text: "Two!" },
    { id: "s3", text: "Three?" },
    { id: "s4", text: "See (references/x.md) here" },
  ]);
});

test("sentenceChunks returns nothing for blank text", () => {
  assert.deepEqual(sentenceChunks(" \n\t "), []);
});

const leadInFixture = [
  "## Fixture procedure",
  "",
  "1. Classify by the ask. Lead-in prose sits here, before any lettered branch.",
  "   a. First branch: that is the red step, and the red step is tddux-red.",
  "   b. Second branch: that is the green step, and the green step is tddux-tpp.",
  "2. A later numbered step.",
  "",
].join("\n");

test("step1LeadIn returns null when the heading is absent", () => {
  assert.equal(step1LeadIn(leadInFixture, "No Such Heading"), null);
});

test("step1LeadIn returns null when numbered item 1 is absent", () => {
  assert.equal(step1LeadIn("## Fixture procedure\n\n2. Only a second item.\n", "Fixture procedure"), null);
});

test("step1LeadIn returns empty string when item 1 has no lettered sub-items", () => {
  assert.equal(step1LeadIn("## Fixture procedure\n\n1. One prose blob, no letters.\n", "Fixture procedure"), "");
});

test("step1LeadIn returns the flattened prose BEFORE the first lettered branch, marker consumed", () => {
  assert.equal(step1LeadIn(leadInFixture, "Fixture procedure"), "Classify by the ask. Lead-in prose sits here, before any lettered branch.");
});

test("step1LeadIn excludes the lettered branches themselves", () => {
  assert.equal(/tddux-red|tddux-tpp/.test(step1LeadIn(leadInFixture, "Fixture procedure") ?? "tddux-red"), false);
});

test("step1LeadIn reads null text as empty", () => {
  assert.equal(step1LeadIn(null, "Fixture procedure"), null);
});

test("step1Preamble returns the flattened prose between the heading and item 1, not item 1 or a later section", () => {
  const text = `Above.\n\n## Fixture procedure\n\nRun these steps\n   in order. Not 1. an item.\n\n${leadInFixture.split("\n").slice(2).join("\n")}\n## Next\n\nAfter.\n`;

  assert.deepEqual(
    [
      step1Preamble(text, "Fixture procedure"),
      step1Preamble(leadInFixture, "Fixture procedure"),
      step1Preamble(leadInFixture, "No Such Heading"),
      step1Preamble("## Fixture procedure\n\nProse.\n2. Only a second item.\n  1. indented\n", "Fixture procedure"),
      step1Preamble(null, "Fixture procedure"),
    ],
    ["Run these steps in order. Not 1. an item.", "", null, null, null],
  );
});

test('foldedDescription drops a whitespace-only line inside the block and ends at an unindented line', () => {
  assert.deepEqual(
    [foldedDescription('description: >-\n  alpha\n   \n  beta\nname: x\n'), foldedDescription('description: >-\n  alpha\n\t\n  beta\n')],
    ['alpha beta', 'alpha beta'],
  );
});

test('introBody stops only at a ## heading at a line start, and an H1 takes one space or tab before its title', () => {
  assert.deepEqual(
    [introBody('# T\nsee ## not a heading\n## H\nbody\n'), introBody('#  Title\nx\n##\tH\n'), introBody('a # b\n# T\nintro\n')],
    ['\nsee ## not a heading\n', '\nx\n', '\nintro\n'],
  );
});

test('numberedItem reads a two-digit item and consumes every space or tab after the marker', () => {
  assert.deepEqual(
    [numberedItem('1. one\n10. ten\n', 10), numberedItem('1.  two spaces\n', 1), numberedItem('1.\t\ttabs\n', 1)],
    ['ten\n', 'two spaces\n', 'tabs\n'],
  );
});

test('letteredChunks consumes every space or tab after a letter, and one lettered sub-item is still a branch', () => {
  assert.deepEqual(
    [letteredChunks('1. Lead.\n   a.  alpha\n   b.\t\tbeta\n'), letteredChunks('1. Lead.\n   a. only\n')],
    [
      [
        { id: '1a', text: 'alpha\n' },
        { id: '1b', text: 'beta\n' },
      ],
      [{ id: '1a', text: 'only\n' }],
    ],
  );
});

test('step1LeadIn reads the lead-in of an item 1 with a single lettered sub-item', () => {
  assert.equal(step1LeadIn('## P\n\n1. Lead  in.\n   a. only\n', 'P'), 'Lead in.');
});

test('step1Preamble finds item 1 after two spaces and returns null for a section with no item 1', () => {
  assert.deepEqual([step1Preamble('## P\n\nPre.\n1.  One.\n', 'P'), step1Preamble('## P\n\nPre text.\n', 'P')], ['Pre.', null]);
});

test("letteredChunks-blind lead-in: a banned token planted there IS caught via step1LeadIn", () => {
  assert.deepEqual(
    keysOnTestState(step1LeadIn(leadInFixture.replace("Lead-in prose sits here", "Confirm all prior tests green first"), "Fixture procedure")),
    ["all prior tests green"],
  );
});
