import assert from "node:assert/strict";
import { test } from "node:test";

import { formatLine } from "../lib/report.ts";
import { crossSkillPointers } from "./cross-skill.ts";

const tppPointers = "tddux-tpp/SKILL.md: SEAM-02 reverse pointers (tddux-red AND tddux-refactor)";
const refactorPointer = "tddux-refactor/SKILL.md: TD-02 return pointer to tddux-red";

test("both skills pointing at their neighbours pass both checks", () => {
  assert.deepEqual(
    crossSkillPointers({ tdduxTppSkill: "see tddux-red and tddux-refactor", tdduxRefactorSkill: "back to tddux-red" }).map(formatLine),
    [`  [PASS] ${tppPointers}`, `  [PASS] ${refactorPointer}`],
  );
});

test("a tddux-tpp skill missing either pointer fails", () => {
  assert.deepEqual(
    [
      ...crossSkillPointers({ tdduxTppSkill: "see tddux-red only", tdduxRefactorSkill: "tddux-red" }),
      ...crossSkillPointers({ tdduxTppSkill: "see tddux-refactor only", tdduxRefactorSkill: "tddux-red" }),
    ]
      .map(formatLine)
      .filter((line) => line.includes("SEAM-02")),
    [`  [FAIL] ${tppPointers} -- tddux-tpp skill missing one or both reverse pointers`, `  [FAIL] ${tppPointers} -- tddux-tpp skill missing one or both reverse pointers`],
  );
});

test("a missing tddux-tpp skill emits no row, and an unreadable tddux-refactor skill fails its check", () => {
  assert.deepEqual(crossSkillPointers({ tdduxTppSkill: null, tdduxRefactorSkill: "" }).map(formatLine), [
    `  [FAIL] ${refactorPointer} -- tddux-refactor skill carries no return pointer to the red step`,
  ]);
});
