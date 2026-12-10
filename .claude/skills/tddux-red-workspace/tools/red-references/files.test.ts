import assert from "node:assert/strict";
import { test } from "node:test";

import { formatLine } from "../lib/report.ts";
import { files } from "./files.ts";
import { perFile } from "./per-file.ts";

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

// Every surface present but empty: each topic and fence row fails and each absent guard passes, so every label prints.
test('every surface present but empty prints each row of the table with its exact label and detail', () => {
  assert.deepEqual(perFile({ texts: new Map(files.map(({ name }) => [name, ''])) }).map(formatLine), [
    '  [FAIL] three-laws-and-test-selection.md: running test list -- topic token absent',
    '  [FAIL] three-laws-and-test-selection.md: one small/single step -- topic token absent',
    '  [FAIL] three-laws-and-test-selection.md: degenerate / starter case -- topic token absent',
    '  [FAIL] three-laws-and-test-selection.md: triangulation (test-selection facet) -- topic token absent',
    '  [FAIL] three-laws-and-test-selection.md: tddux-tpp GREEN firewall reference -- topic token absent',
    '  [FAIL] three-laws-and-test-selection.md: Three Laws spine present -- topic token absent',
    '  [FAIL] three-laws-and-test-selection.md: classify-first framing -- topic token absent',
    '  [FAIL] three-laws-and-test-selection.md: [j9m] Law 2 sizes the test, not the hand-forward bar -- topic token absent',
    '  [FAIL] three-laws-and-test-selection.md: >= 1 ts fence -- no tsc-strict TypeScript fence yet',
    '  [PASS] three-laws-and-test-selection.md: no scaffold phrase',
    '  [PASS] three-laws-and-test-selection.md: no stale deferral marker',
    '  [FAIL] test-structure-and-assertions.md: arrange-act-assert -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: given-when-then -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: assert-first -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: evident test data -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: one concept per test -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: four pillars -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: resistance to refactoring -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: F.I.R.S.T. properties -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: observable behavior -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: communication-based selection -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: links functional-core.md -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: links message-matrix.md -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: links seams-and-legacy.md -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: F.I.R.S.T. red-step baseline -- topic token absent',
    '  [FAIL] test-structure-and-assertions.md: >= 1 ts fence -- no tsc-strict TypeScript fence yet',
    '  [PASS] test-structure-and-assertions.md: no scaffold phrase',
    '  [PASS] test-structure-and-assertions.md: no stale deferral marker',
    '  [FAIL] naming.md: should-naming primary convention -- topic token absent',
    '  [FAIL] naming.md: behavior-oriented naming -- topic token absent',
    '  [FAIL] naming.md: Osherove three-part alternative -- topic token absent',
    '  [FAIL] naming.md: match-the-codebase naming stance section -- topic token absent',
    '  [FAIL] naming.md: >= 1 ts fence -- no tsc-strict TypeScript fence yet',
    '  [PASS] naming.md: no scaffold phrase',
    '  [FAIL] testing-stance/README.md: detection signal -- topic token absent',
    '  [FAIL] testing-stance/README.md: route table -- topic token absent',
    '  [FAIL] testing-stance/README.md: links functional-core.md -- topic token absent',
    '  [FAIL] testing-stance/README.md: links message-matrix.md -- topic token absent',
    '  [FAIL] testing-stance/README.md: links seams-and-legacy.md -- topic token absent',
    '  [PASS] testing-stance/README.md: no scaffold phrase',
    '  [FAIL] testing-stance/functional-core.md: functional core -- topic token absent',
    '  [FAIL] testing-stance/functional-core.md: imperative shell -- topic token absent',
    '  [FAIL] testing-stance/functional-core.md: value-based/output-based assert -- topic token absent',
    '  [FAIL] testing-stance/functional-core.md: no doubles in the core -- topic token absent',
    '  [FAIL] testing-stance/functional-core.md: >= 1 ts fence -- no tsc-strict TypeScript fence yet',
    '  [PASS] testing-stance/functional-core.md: no scaffold phrase',
    '  [PASS] testing-stance/functional-core.md: [lc9] no Mock rule label',
    '  [FAIL] testing-stance/message-matrix.md: incoming query -- topic token absent',
    '  [FAIL] testing-stance/message-matrix.md: incoming command -- topic token absent',
    '  [FAIL] testing-stance/message-matrix.md: outgoing command -- topic token absent',
    '  [FAIL] testing-stance/message-matrix.md: outgoing query -- topic token absent',
    '  [FAIL] testing-stance/message-matrix.md: expect-to-send warranted double -- topic token absent',
    '  [FAIL] testing-stance/message-matrix.md: [lc9] Test Spy named for the record-then-inspect double -- topic token absent',
    '  [FAIL] testing-stance/message-matrix.md: >= 1 ts fence -- no tsc-strict TypeScript fence yet',
    '  [PASS] testing-stance/message-matrix.md: no scaffold phrase',
    '  [PASS] testing-stance/message-matrix.md: [lc9] no Mock rule label',
    '  [FAIL] testing-stance/seams-and-legacy.md: seam -- topic token absent',
    '  [FAIL] testing-stance/seams-and-legacy.md: characterization -- topic token absent',
    '  [FAIL] testing-stance/seams-and-legacy.md: sequencing -- topic token absent',
    '  [FAIL] testing-stance/seams-and-legacy.md: cross-link refactoring-without-tests.md -- topic token absent',
    '  [PASS] testing-stance/seams-and-legacy.md: no scaffold phrase',
    '  [FAIL] vitest-typescript-mechanics.md: it.todo running test list -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: test.each/it.each triangulation -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: vi.* restraint -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: watch loop -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: fails for the right reason -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: advanced red pointer -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: cross-ref anti-patterns.md -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: cross-ref message-matrix.md -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: fail-for-the-right-reason procedure step -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: [j9m] collection vs act-line failure -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: [j9m] not-implemented throw is a valid red -- topic token absent',
    '  [FAIL] vitest-typescript-mechanics.md: >= 1 ts fence -- no tsc-strict TypeScript fence yet',
    '  [PASS] vitest-typescript-mechanics.md: no scaffold phrase',
    '  [PASS] vitest-typescript-mechanics.md: no stale deferral marker',
    '  [PASS] vitest-typescript-mechanics.md: [j9m] no false never-reached-the-assertion claim',
    '  [PASS] vitest-typescript-mechanics.md: [j9m] no bare broken-harness verdict on an unresolved name',
    '  [FAIL] anti-patterns.md: over-mock/test-per-class -- topic token absent',
    '  [FAIL] anti-patterns.md: private methods -- topic token absent',
    '  [FAIL] anti-patterns.md: multiple unrelated assertions -- topic token absent',
    '  [FAIL] anti-patterns.md: passes immediately / no red -- topic token absent',
    '  [FAIL] anti-patterns.md: snapshot as thinking -- topic token absent',
    '  [FAIL] anti-patterns.md: slow / order-dependent -- topic token absent',
    '  [FAIL] anti-patterns.md: listen to the tests -- topic token absent',
    '  [FAIL] anti-patterns.md: GOOS counterpoint -- topic token absent',
    '  [FAIL] anti-patterns.md: Test Desiderata -- topic token absent',
    '  [FAIL] anti-patterns.md: tradeoff/heuristic lens -- topic token absent',
    '  [FAIL] anti-patterns.md: [j9m] false-green carve-out names characterization -- topic token absent',
    '  [PASS] anti-patterns.md: no scaffold phrase',
    '  [PASS] anti-patterns.md: [j9m] no stale later-phase marker',
    '  [FAIL] SKILL.md: classify-first -- topic token absent',
    '  [FAIL] SKILL.md: Three Laws spine -- topic token absent',
    '  [FAIL] SKILL.md: stance routing step -- topic token absent',
    '  [FAIL] SKILL.md: house test idiom -- topic token absent',
    '  [FAIL] SKILL.md: natural-language override -- topic token absent',
    '  [FAIL] SKILL.md: fail for the right reason -- topic token absent',
    '  [FAIL] SKILL.md: forward tddux-tpp handoff -- topic token absent',
    '  [FAIL] SKILL.md: [j9m] valid but blunter red -- topic token absent',
    '  [FAIL] SKILL.md: [j9m] prerequisite to clear -- topic token absent',
    '  [FAIL] SKILL.md: [j9m] characterization carve-out -- topic token absent',
    '  [FAIL] SKILL.md: [lc9] side-qualification rule inline in the decision procedure -- topic token absent',
    '  [FAIL] SKILL.md: >= 1 non-ignore ts fence -- no bare tsc-strict TypeScript fence yet (a `ts ignore` fence does not count)',
    '  [PASS] SKILL.md: no scaffold phrase',
    '  [PASS] SKILL.md: no stale deferral marker',
    '  [PASS] SKILL.md: [wev G14] worked example does not deny the not-implemented throw',
    '  [PASS] SKILL.md: [wev G15] worked-example body is not the identity return',
  ]);
});

// PASS or FAIL of the one row `<name>: <label>` that a surface whose whole text is `line` prints.
function verdict(name: string, label: string, line: string): string {
  const spec = files.find((entry) => entry.name === name);
  const rows = spec === undefined ? [] : perFile({ texts: new Map([[name, line]]) }, [spec]).map(formatLine);
  const matching = rows.filter((printed) => printed.slice(9).split(' -- ')[0] === `${name}: ${label}`);

  assert.equal(matching.length, 1, `${name}: ${label}`);

  return matching[0]?.slice(3, 7) ?? '';
}

// Each line tells one alternative, optional part or anchor of the row's pattern apart from the pattern without it.
const patternCases: readonly (readonly [string, string, string, 'PASS' | 'FAIL'])[] = [
  ['three-laws-and-test-selection.md', 'one small/single step', 'take one step', 'PASS'],
  ['test-structure-and-assertions.md', 'evident test data', 'use evident data', 'PASS'],
  ['naming.md', 'match-the-codebase naming stance section', '##  Match the naming stance', 'PASS'],
  ['naming.md', 'match-the-codebase naming stance section', 'see ## Match the naming stance', 'FAIL'],
  ['testing-stance/functional-core.md', 'no doubles in the core', 'no doubles here', 'PASS'],
  ['testing-stance/functional-core.md', 'no doubles in the core', 'no double here', 'PASS'],
  ['testing-stance/message-matrix.md', 'expect-to-send warranted double', 'an expect-to-send double', 'PASS'],
  ['anti-patterns.md', 'multiple unrelated assertions', 'multiple big asserts', 'PASS'],
  ['anti-patterns.md', 'passes immediately / no red', 'it is neverred', 'PASS'],
  ['SKILL.md', 'stance routing step', '12. Route the stance', 'PASS'],
  ['SKILL.md', 'stance routing step', 'see 1. Route the stance', 'FAIL'],
  ['SKILL.md', '[wev G15] worked-example body is not the identity return', 'return total;', 'FAIL'],
  ['SKILL.md', '[wev G15] worked-example body is not the identity return', '  return total;  ', 'FAIL'],
  ['SKILL.md', '[wev G15] worked-example body is not the identity return', 'x return total;', 'PASS'],
  ['SKILL.md', '[wev G15] worked-example body is not the identity return', 'return total; x', 'PASS'],
];

test('each pattern alternative, optional part and anchor decides its row', () => {
  assert.deepEqual(
    patternCases.map(([name, label, line]) => verdict(name, label, line)),
    patternCases.map(([, , , expected]) => expected),
  );
});
