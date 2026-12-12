import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { formatLine, type ReportLine } from './lib/report.ts';
import { parseFrontmatter, scanNonAscii, verifyScaffold } from './verify-scaffold.ts';

const repo = join(import.meta.dirname, '..', '..', '..', '..');
const skillParts = ['plugins', 'tddux', 'skills', 'tddux-refactor'];
const root = mkdtempSync(join(tmpdir(), 'tddux-refactor-verify-scaffold-'));

after(() => rmSync(root, { recursive: true, force: true }));

// verify-scaffold.ts reads the skill four folders above itself and imports isMain from tools/evals and its lib/
// modules, so a copy at the same depth, with those modules beside it, checks a copied skill.
function stageScript(copy: string): string {
  const script = join(copy, '.claude', 'skills', 'tddux-refactor-workspace', 'tools', 'verify-scaffold.ts');
  const evals = join(copy, 'tools', 'evals');

  mkdirSync(evals, { recursive: true });
  cpSync(join(import.meta.dirname, 'lib'), join(dirname(script), 'lib'), { recursive: true });
  cpSync(join(import.meta.dirname, 'verify-scaffold.ts'), script);
  cpSync(join(repo, 'tools', 'evals', 'is-main.ts'), join(evals, 'is-main.ts'));
  writeFileSync(join(evals, 'package.json'), '{"type":"module"}\n');

  return script;
}

function runOnCopy(change: (text: string) => string): { status: number | null; stdout: string } {
  const copy = mkdtempSync(join(root, 'repo-'));
  const script = stageScript(copy);
  const skill = join(copy, ...skillParts);
  cpSync(join(repo, ...skillParts), skill, { recursive: true });
  writeFileSync(join(skill, 'SKILL.md'), change(readFileSync(join(skill, 'SKILL.md'), 'utf8')));
  const { status, stdout } = spawnSync(process.execPath, [script], { encoding: 'utf8' });

  return { status, stdout };
}

test('parseFrontmatter folds a block description and lists every top-level key', () => {
  const text = ['---', 'name: tddux-refactor', 'description: >-', '  First line,', '', '  second line.', 'license: MIT', '---', 'body: no key'].join('\n');

  assert.deepEqual(parseFrontmatter(text), {
    keys: ['name', 'description', 'license'],
    name: 'tddux-refactor',
    description: 'First line, second line.',
  });
});

test('parseFrontmatter folds a block description up to the closing fence, and a block a key follows at once is empty', () => {
  assert.deepEqual(parseFrontmatter(['---', 'name: x', 'description: |', '  one', '  two', '---'].join('\n')), {
    keys: ['name', 'description'],
    name: 'x',
    description: 'one two',
  });
  assert.deepEqual(parseFrontmatter(['---', 'description: >', 'name: x', '---'].join('\n')), {
    keys: ['description', 'name'],
    name: 'x',
    description: '',
  });
});

test('parseFrontmatter gives null for a key the frontmatter lacks', () => {
  assert.deepEqual(parseFrontmatter('---\nname: x\n---\n'), { keys: ['name'], name: 'x', description: null });
});

test('parseFrontmatter keeps the last value of a key given twice', () => {
  assert.deepEqual(parseFrontmatter('---\nname: a\nname: b\n---\n'), { keys: ['name', 'name'], name: 'b', description: null });
});

test('scanNonAscii gives the offset of the first byte above 0x7f, or -1', () => {
  const dir = mkdtempSync(join(root, 'bytes-'));
  const ascii = join(dir, 'ascii.md');
  const mixed = join(dir, 'mixed.md');

  writeFileSync(ascii, Uint8Array.from([0x61, 0x7f, 0x0a]));
  writeFileSync(mixed, Uint8Array.from([0x61, 0x62, 0x7f, 0x80, 0xff]));

  assert.deepEqual([scanNonAscii(ascii), scanNonAscii(mixed)], [-1, 3]);
});

// An import is not a run: importing the entry prints nothing.
test('importing verify-scaffold.ts runs no check', () => {
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'verify-scaffold.ts')).href)});`],
    { encoding: 'utf8' },
  );

  assert.deepEqual([status, stdout], [0, '']);
});

test('the shipped skill copied unchanged passes, and SC3 reports the description length alone', () => {
  const { status, stdout } = runOnCopy((text) => text);

  assert.equal(status, 0);
  assert.match(stdout, /\[PASS\] SC3 description length <= 1536 -- \d+ chars\n/);
});

test('a description over 1536 characters fails SC3', () => {
  const { status, stdout } = runOnCopy((text) => text.replace('description: >-\n', `description: >-\n  ${'x'.repeat(1536)}\n`));

  assert.equal(status, 1);
  assert.match(stdout, /\[FAIL\] SC3 description length <= 1536 -- \d+ chars\n/);
});

// A synthetic skill: each key is a path under the skill folder, so the expected report is fixed by the test, not by
// the shipped skill's text.
function writeSkill(files: Readonly<Record<string, string | Uint8Array>>): string {
  const copy = mkdtempSync(join(root, 'skill-'));

  Object.entries(files).forEach(([file, content]) => {
    const target = join(copy, ...skillParts, file);

    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  });

  return copy;
}

function runOnSkill(files: Record<string, string | Uint8Array>): { status: number | null; lines: string[] } {
  const script = stageScript(writeSkill(files));
  const { status, stdout } = spawnSync(process.execPath, [script], { encoding: 'utf8' });

  return { status, lines: stdout.split('\n') };
}

const frontmatter = [
  'name: tddux-refactor',
  'description: This skill should be used to refactor. Do not use it to pass a test; use tddux-tpp.',
  'license: MIT',
];
const body = [
  '',
  '# Fixture',
  '',
  'name: a body line is no frontmatter key',
  '',
  '- [a](references/a.md)',
  '- [b](references/b.md)',
  '- [c](references/c.md)',
  '- [d](references/refactorings-catalog/d.md)',
  '- [e](references/pattern-refactorings-catalog/e.md)',
  '',
];
const skillText = (head: string[], tail: string[] = body): string => ['---', ...head, '---', ...tail].join('\n');
const skill = {
  'SKILL.md': skillText(frontmatter),
  'references/a.md': '# a\n',
  'references/b.md': '# b\n',
  'references/c.md': '# c\n',
  'references/notes.txt': 'not Markdown\n',
  'references/refactorings-catalog/d.md': '# d\n',
  'references/pattern-refactorings-catalog/e.md': '# e\n',
};

const passingReport = {
  exists: '  [PASS] SC1 SKILL.md exists',
  name: '  [PASS] SC1 name === tddux-refactor',
  description: '  [PASS] SC1 description present and non-empty',
  dualMode: '  [PASS] SC1 dual-mode by omission (disable-model-invocation + user-invocable ABSENT)',
  length: '  [PASS] SC3 description length <= 1536 -- 83 chars',
  lines: '  [PASS] SC2 SKILL.md line count < 500 -- 16 lines (target ~90-150)',
  pointers: '  [PASS] SC2 at least 5 distinct references/ pointers -- 5 found',
  resolved: '  [PASS] SC2 every references/ pointer resolves on disk -- 5 resolved',
  catalogs:
    '  [PASS] SC4 catalog subdirs exist (references/refactorings-catalog + references/pattern-refactorings-catalog)',
  phrases:
    '  [PASS] SC3 description has should-be-used + Do-not-use + tddux-tpp seam -- should-be-used=true do-not-use=true tddux-tpp=true',
  ascii: '  [PASS] ASCII-only (SKILL.md + references/*.md) -- 6 files clean',
};
const passed = 'SUMMARY: all checks PASSED -- scaffold is GREEN (SC1-SC4)';
const failed = (count: number): string => `SUMMARY: ${count} check(s) FAILED -- scaffold incomplete`;

function report(changes: Partial<typeof passingReport>, summary: string): string[] {
  return [
    'tddux-refactor Wave-0 scaffold check',
    `  skill dir: ${join(...skillParts)}`,
    '',
    ...Object.values({ ...passingReport, ...changes }),
    '',
    summary,
    '',
  ];
}

const noDescription = {
  description: '  [FAIL] SC1 description present and non-empty -- empty/absent',
  length: '  [PASS] SC3 description length <= 1536 -- 0 chars',
  phrases:
    '  [FAIL] SC3 description has should-be-used + Do-not-use + tddux-tpp seam -- should-be-used=false do-not-use=false tddux-tpp=false',
};

const failingLabels = (lines: readonly ReportLine[]): string[] => lines.flatMap((line) => (line.kind === 'row' && !line.ok ? [line.label] : []));

test('verifyScaffold reads the skill under the root it is given and returns a passing row per check', () => {
  const { lines, skillFound } = verifyScaffold(writeSkill(skill));

  assert.deepEqual([lines.map(formatLine), skillFound], [report({}, passed).slice(0, -2), true]);
});

test('verifyScaffold stops after the first row when SKILL.md is absent', () => {
  const { 'SKILL.md': _, ...references } = skill;
  const { lines, skillFound } = verifyScaffold(writeSkill(references));

  assert.deepEqual([failingLabels(lines), skillFound], [['SC1 SKILL.md exists'], false]);
});

const oneFailingRow = [
  ['another name', { 'SKILL.md': skillText(['name: other', ...frontmatter.slice(1)]) }, 'SC1 name === tddux-refactor'],
  [
    'a user-invocable key',
    { 'SKILL.md': skillText([...frontmatter, 'user-invocable: true']) },
    'SC1 dual-mode by omission (disable-model-invocation + user-invocable ABSENT)',
  ],
  [
    'a description over the cap',
    { 'SKILL.md': skillText(['name: tddux-refactor', `${frontmatter[1] ?? ''}${'x'.repeat(1536)}`, 'license: MIT']) },
    'SC3 description length <= 1536',
  ],
  ['500 lines', { 'SKILL.md': skillText(frontmatter, [...Array.from({ length: 500 }, () => ''), ...body]) }, 'SC2 SKILL.md line count < 500'],
  [
    'four pointers',
    { 'SKILL.md': skillText(frontmatter, body.filter((line) => line !== '- [a](references/a.md)')) },
    'SC2 at least 5 distinct references/ pointers',
  ],
  ['a missing pointer target', { 'references/a.md': null }, 'SC2 every references/ pointer resolves on disk'],
  [
    'a missing description phrase',
    { 'SKILL.md': skillText(['name: tddux-refactor', 'description: This skill should be used to refactor; use tddux-tpp.', 'license: MIT']) },
    'SC3 description has should-be-used + Do-not-use + tddux-tpp seam',
  ],
  ['a non-ASCII byte', { 'references/b.md': Uint8Array.from([0x80]) }, 'ASCII-only (SKILL.md + references/*.md)'],
] as const;

oneFailingRow.forEach(([title, changes, label]) => {
  test(`verifyScaffold fails one row for ${title}`, () => {
    const files = Object.fromEntries(
      Object.entries({ ...skill, ...changes }).flatMap(([file, content]) => (content === null ? [] : [[file, content] as const])),
    );

    assert.deepEqual(failingLabels(verifyScaffold(writeSkill(files)).lines), [label]);
  });
});

test('verifyScaffold fails the description and catalog rows for an empty description and a missing catalog folder', () => {
  const { 'references/pattern-refactorings-catalog/e.md': _, ...files } = skill;
  const { lines } = verifyScaffold(writeSkill({ ...files, 'SKILL.md': skillText(['name: tddux-refactor', 'description: ""'], ['- [a](references/a.md)']) }));

  assert.deepEqual(failingLabels(lines), [
    'SC1 description present and non-empty',
    'SC2 at least 5 distinct references/ pointers',
    'SC4 catalog subdirs exist (references/refactorings-catalog + references/pattern-refactorings-catalog)',
    'SC3 description has should-be-used + Do-not-use + tddux-tpp seam',
  ]);
});

test('a synthetic skill that meets every check passes with the full report', () => {
  const { status, lines } = runOnSkill(skill);

  assert.deepEqual(lines, report({}, passed));
  assert.equal(status, 0);
});

test('a skill folder without SKILL.md fails the first check and stops', () => {
  const { 'SKILL.md': _, ...references } = skill;
  const { status, lines } = runOnSkill(references);

  assert.deepEqual(lines, [
    'tddux-refactor Wave-0 scaffold check',
    `  skill dir: ${join(...skillParts)}`,
    '',
    '  [FAIL] SC1 SKILL.md exists -- not found',
    '',
    'SUMMARY: 1 or more checks FAILED (SKILL.md absent -- expected RED before scaffold)',
    '',
  ]);
  assert.equal(status, 1);
});

for (const [title, name, got] of [
  ['another name', 'name: tddux-other', '"tddux-other"'],
  ['a name key without a value', 'name:', '""'],
] as const) {
  test(`${title} fails the name check and reports the name it got`, () => {
    const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText([name, ...frontmatter.slice(1)]) });

    assert.deepEqual(lines, report({ name: `  [FAIL] SC1 name === tddux-refactor -- got ${got}` }, failed(1)));
    assert.equal(status, 1);
  });
}

test('a frontmatter line that holds a lone carriage return is no key', () => {
  const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(['name: tddux-refactor\rx', ...frontmatter.slice(1)]) });

  assert.deepEqual(lines, report({ name: '  [FAIL] SC1 name === tddux-refactor -- got null' }, failed(1)));
  assert.equal(status, 1);
});

for (const [title, description] of [
  ['a double-quoted empty description', 'description: ""'],
  ["a single-quoted empty description", "description: ''"],
] as const) {
  test(`${title} fails as empty`, () => {
    const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(['name: tddux-refactor', description, 'license: MIT']) });

    assert.deepEqual(lines, report({ ...noDescription, lines: passingReport.lines }, failed(2)));
    assert.equal(status, 1);
  });
}

test('a frontmatter without a description key fails as absent', () => {
  const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(['name: tddux-refactor', 'license: MIT']) });

  assert.deepEqual(
    lines,
    report({ ...noDescription, lines: '  [PASS] SC2 SKILL.md line count < 500 -- 15 lines (target ~90-150)' }, failed(2)),
  );
  assert.equal(status, 1);
});

test('a one-character description is present', () => {
  const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(['name: tddux-refactor', 'description: x', 'license: MIT']) });

  assert.deepEqual(
    lines,
    report(
      {
        length: '  [PASS] SC3 description length <= 1536 -- 1 chars',
        phrases: noDescription.phrases,
      },
      failed(1),
    ),
  );
  assert.equal(status, 1);
});

// The block's lines up to the next unindented key, trimmed, empty lines dropped, joined with one space.
const blockLines = ['  This skill should be used to refactor.', '', '  Note: do not use it to pass a test;', '  use tddux-tpp.', '  !'];
const folded = {
  length: '  [PASS] SC3 description length <= 1536 -- 91 chars',
  lines: '  [PASS] SC2 SKILL.md line count < 500 -- 21 lines (target ~90-150)',
};

for (const indicator of [' >-', ' |', ' |-', '']) {
  test(`a description block after "description:${indicator}" folds its lines up to the next key`, () => {
    const head = ['name: tddux-refactor', `description:${indicator}`, ...blockLines, 'license: MIT'];
    const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(head) });

    assert.deepEqual(lines, report(folded, passed));
    assert.equal(status, 0);
  });
}

for (const [key, line] of [
  ['disable-model-invocation', 'disable-model-invocation: false'],
  ['user-invocable', 'user-invocable: true'],
] as const) {
  test(`a ${key} key fails the dual-mode check and lists the keys`, () => {
    const head = ['name: tddux-refactor', 'description: >-', ...blockLines, 'license: MIT', line];
    const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(head) });
    const dualMode = `  [FAIL] SC1 dual-mode by omission (disable-model-invocation + user-invocable ABSENT) -- keys: name, description, license, ${key}`;

    assert.deepEqual(
      lines,
      report({ ...folded, dualMode, lines: '  [PASS] SC2 SKILL.md line count < 500 -- 22 lines (target ~90-150)' }, failed(1)),
    );
    assert.equal(status, 1);
  });
}

test('fences with spaces around them still open and close the frontmatter', () => {
  const text = [' --- ', ...frontmatter, '---  ', ...body].join('\n');
  const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': text });

  assert.deepEqual(lines, report({}, passed));
  assert.equal(status, 0);
});

for (const [title, text] of [
  ['a SKILL.md without an opening fence', ['# Title', ...frontmatter, '---', ...body].join('\n')],
  ['a SKILL.md without a closing fence', ['---', ...frontmatter, ...body].join('\n')],
  ['an empty frontmatter', ['---', '---', ...frontmatter, '---', ...body].join('\n')],
] as const) {
  test(`${title} has no frontmatter keys`, () => {
    const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': text });
    const lineCount = text.split('\n').length;

    assert.deepEqual(
      lines,
      report(
        {
          ...noDescription,
          name: '  [FAIL] SC1 name === tddux-refactor -- got null',
          lines: `  [PASS] SC2 SKILL.md line count < 500 -- ${lineCount} lines (target ~90-150)`,
        },
        failed(3),
      ),
    );
    assert.equal(status, 1);
  });
}

for (const [length, verdict, summary, exitStatus] of [
  [1536, 'PASS', passed, 0],
  [1537, 'FAIL', failed(1), 1],
] as const) {
  test(`a ${length}-character description gets ${verdict} on the 1536 cap`, () => {
    const text = 'This skill should be used to refactor. Do not use it to pass a test; use tddux-tpp.';
    const head = ['name: tddux-refactor', `description: ${text}${'x'.repeat(length - text.length)}`, 'license: MIT'];
    const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(head) });

    assert.deepEqual(lines, report({ length: `  [${verdict}] SC3 description length <= 1536 -- ${length} chars` }, summary));
    assert.equal(status, exitStatus);
  });
}

for (const [count, verdict, summary, exitStatus] of [
  [499, 'PASS', passed, 0],
  [500, 'FAIL', failed(1), 1],
] as const) {
  test(`a SKILL.md of ${count} lines gets ${verdict} on the 500-line cap`, () => {
    const padding = Array.from({ length: count - body.length - 5 }, () => '');
    const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(frontmatter, [...padding, ...body]) });

    assert.deepEqual(lines, report({ lines: `  [${verdict}] SC2 SKILL.md line count < 500 -- ${count} lines (target ~90-150)` }, summary));
    assert.equal(status, exitStatus);
  });
}

test('four distinct pointers fall below the floor of five', () => {
  const tail = body.filter((line) => line !== '- [a](references/a.md)');
  const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(frontmatter, tail) });

  assert.deepEqual(
    lines,
    report(
      {
        lines: '  [PASS] SC2 SKILL.md line count < 500 -- 15 lines (target ~90-150)',
        pointers: '  [FAIL] SC2 at least 5 distinct references/ pointers -- 4 found',
        resolved: '  [PASS] SC2 every references/ pointer resolves on disk -- 4 resolved',
      },
      failed(1),
    ),
  );
  assert.equal(status, 1);
});

test('pointers to missing files fail the resolve check and are listed', () => {
  const tail = [...body.slice(0, -1), '- [x](references/x.md)', '- [y](references/y.md)', ''];
  const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(frontmatter, tail) });

  assert.deepEqual(
    lines,
    report(
      {
        lines: '  [PASS] SC2 SKILL.md line count < 500 -- 18 lines (target ~90-150)',
        pointers: '  [PASS] SC2 at least 5 distinct references/ pointers -- 7 found',
        resolved: '  [FAIL] SC2 every references/ pointer resolves on disk -- missing: references/x.md, references/y.md',
      },
      failed(1),
    ),
  );
  assert.equal(status, 1);
});

const catalogs = '  [FAIL] SC4 catalog subdirs exist (references/refactorings-catalog + references/pattern-refactorings-catalog)';

test('a skill without the refactorings catalog folder fails the catalog check', () => {
  const { 'references/refactorings-catalog/d.md': _, ...files } = skill;
  const { status, lines } = runOnSkill(files);

  assert.deepEqual(
    lines,
    report(
      {
        resolved: '  [FAIL] SC2 every references/ pointer resolves on disk -- missing: references/refactorings-catalog/d.md',
        catalogs: `${catalogs} -- fowler=false kerievsky=true`,
        ascii: '  [PASS] ASCII-only (SKILL.md + references/*.md) -- 5 files clean',
      },
      failed(2),
    ),
  );
  assert.equal(status, 1);
});

test('a skill without the pattern refactorings catalog folder fails the catalog check', () => {
  const { 'references/pattern-refactorings-catalog/e.md': _, ...files } = skill;
  const { status, lines } = runOnSkill(files);

  assert.deepEqual(
    lines,
    report(
      {
        resolved:
          '  [FAIL] SC2 every references/ pointer resolves on disk -- missing: references/pattern-refactorings-catalog/e.md',
        catalogs: `${catalogs} -- fowler=true kerievsky=false`,
        ascii: '  [PASS] ASCII-only (SKILL.md + references/*.md) -- 5 files clean',
      },
      failed(2),
    ),
  );
  assert.equal(status, 1);
});

test('a skill without a references folder checks SKILL.md alone', () => {
  const { status, lines } = runOnSkill({ 'SKILL.md': skill['SKILL.md'] });
  const missing = 'references/a.md, references/b.md, references/c.md, references/refactorings-catalog/d.md, references/pattern-refactorings-catalog/e.md';

  assert.deepEqual(
    lines,
    report(
      {
        resolved: `  [FAIL] SC2 every references/ pointer resolves on disk -- missing: ${missing}`,
        catalogs: `${catalogs} -- fowler=false kerievsky=false`,
        ascii: '  [PASS] ASCII-only (SKILL.md + references/*.md) -- 1 files clean',
      },
      failed(2),
    ),
  );
  assert.equal(status, 1);
});

for (const [missing, description, length, found] of [
  ['should be used', 'This skill refactors. Do not use it to pass a test; use tddux-tpp.', 66, 'should-be-used=false do-not-use=true tddux-tpp=true'],
  ['do not use', 'This skill should be used to refactor. Never use it to pass a test; use tddux-tpp.', 82, 'should-be-used=true do-not-use=false tddux-tpp=true'],
  ['tddux-tpp', 'This skill should be used to refactor. Do not use it to pass a test; use the green step.', 88, 'should-be-used=true do-not-use=true tddux-tpp=false'],
] as const) {
  test(`a description without "${missing}" fails the phrase check`, () => {
    const head = ['name: tddux-refactor', `description: ${description}`, 'license: MIT'];
    const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': skillText(head) });

    assert.deepEqual(
      lines,
      report(
        {
          length: `  [PASS] SC3 description length <= 1536 -- ${length} chars`,
          phrases: `  [FAIL] SC3 description has should-be-used + Do-not-use + tddux-tpp seam -- ${found}`,
        },
        failed(1),
      ),
    );
    assert.equal(status, 1);
  });
}

test('non-ASCII bytes in SKILL.md and a nested reference are reported at their first byte', () => {
  const heading = `# Fixture ${String.fromCharCode(0xe9)}`;
  const text = skillText(frontmatter, body.map((line) => (line === '# Fixture' ? heading : line)));
  // 0x7f is still ASCII; 0x80 is the first byte above it.
  const bytes = Uint8Array.from([0x61, 0x7f, 0x62, 0x80, 0x0a]);
  const { status, lines } = runOnSkill({ ...skill, 'SKILL.md': text, 'references/pattern-refactorings-catalog/e.md': bytes });
  const at = `${join(...skillParts, 'SKILL.md')}@byte150, ${join(...skillParts, 'references', 'pattern-refactorings-catalog', 'e.md')}@byte3`;

  assert.deepEqual(lines, report({ ascii: `  [FAIL] ASCII-only (SKILL.md + references/*.md) -- ${at}` }, failed(1)));
  assert.equal(status, 1);
});
