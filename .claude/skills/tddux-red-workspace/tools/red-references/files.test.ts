import assert from "node:assert/strict";
import { test } from "node:test";

import { files } from "./files.ts";

test("the spec table holds ten surfaces with unique names, each with at least one topic", () => {
  assert.deepEqual(
    [files.length, new Set(files.map(({ name }) => name)).size, files.every(({ topics }) => topics.length > 0)],
    [10, 10, true],
  );
});

test("only the SKILL.md router sits at the skill root, and only it demands a bare ts fence", () => {
  assert.deepEqual(
    [files.filter(({ atSkillRoot }) => atSkillRoot === true).map(({ name }) => name), files.filter(({ requireNonIgnoreFence }) => requireNonIgnoreFence === true).map(({ name }) => name)],
    [["SKILL.md"], ["SKILL.md"]],
  );
});

// A whole-text topic lets a multi-token needle match across a line break, so only a needle that must span lines sets it.
test("the whole-text topics are exactly the two needles that span lines", () => {
  assert.deepEqual(
    files.flatMap(({ name, topics }) => topics.filter(({ wholeText }) => wholeText === true).map(({ label }) => `${name}: ${label}`)),
    [
      "testing-stance/message-matrix.md: [lc9] Test Spy named for the record-then-inspect double",
      "SKILL.md: [lc9] side-qualification rule inline in the decision procedure",
    ],
  );
});

test("no entry sets a deferral, a scaffold exemption or a label prefix", () => {
  assert.deepEqual(
    files.filter(({ deferral, scaffoldExempt, labelPrefix }) => (deferral ?? null) !== null || scaffoldExempt !== undefined || labelPrefix !== undefined),
    [],
  );
});
