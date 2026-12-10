import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import { headingPlaceholder, normalizeForJudge, pathPlaceholder, shippedSectionHeadings } from './judge-blinding.ts';

const workspace = join(import.meta.dirname, '..', '..');
const repoRoot = join(workspace, '..', '..', '..');
const fixtureDir = join(workspace, 'fixtures-routing');
const root = mkdtempSync(join(tmpdir(), 'judge-blinding-'));

after(() => rmSync(root, { recursive: true, force: true }));

function fixtureHeadings(): readonly string[] {
  const value: unknown = JSON.parse(readFileSync(join(fixtureDir, 'fixtures.json'), 'utf8'));
  const headings = typeof value === 'object' && value !== null && 'judge_blinding_headings' in value ? value.judge_blinding_headings : undefined;

  if (!Array.isArray(headings)) {
    throw new Error('fixtures.json: judge_blinding_headings is not an array');
  }

  return headings.filter((h: unknown): h is string => typeof h === 'string');
}

const headings = fixtureHeadings();

function put(file: string, text: string): string {
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, text);

  return file;
}

test('the placeholders', () => {
  assert.deepEqual([pathPlaceholder, headingPlaceholder], ['[reference path]', '[section heading]']);
});

test('both leak kinds in the leaky fixture are replaced by placeholders, counted and reported', () => {
  const answer = readFileSync(join(fixtureDir, 'answers', 'leaky-answer.md'), 'utf8');
  const normalized = normalizeForJudge(answer, headings);
  const expected = answer
    .replace('${CLAUDE_PLUGIN_ROOT}/references/rgr-routing.md', '[reference path]')
    .replace('${CLAUDE_PLUGIN_ROOT}', '[reference path]')
    .replace('plugins/tddux/references/rgr-routing.md', '[reference path]')
    .replace('RED vs the green step (tddux-tpp) and the refactor step (tddux-refactor)', '[section heading]');

  assert.deepEqual(normalized, {
    text: expected,
    fired: ['reference-path', 'section-heading'],
    counts: { referencePath: 3, sectionHeading: 1 },
    changed: true,
  });
  assert.ok(normalized.text.includes('tddux-refactor.'), 'a bare destination name stays');
});

test('an answer with no leak reports no normalization', () => {
  assert.deepEqual(normalizeForJudge('hand it to tddux-refactor once the bar is green', headings), {
    text: 'hand it to tddux-refactor once the bar is green',
    fired: [],
    counts: { referencePath: 0, sectionHeading: 0 },
    changed: false,
  });
});

test('one leak kind alone fires alone', () => {
  assert.deepEqual(normalizeForJudge('see references/x.md', []).fired, ['reference-path']);
  assert.deepEqual(normalizeForJudge('per Two modes', headings).fired, ['section-heading']);
});

test('a path ends at a quote, a bracket, a comma or a semicolon', () => {
  assert.equal(normalizeForJudge('("${PLUGIN_ROOT}/a.md", x;', []).text, '("[reference path]", x;');
  assert.equal(normalizeForJudge("'docs/references/a-b_c.1.md';", []).text, "'[reference path]';");
  assert.equal(normalizeForJudge('at references\\x,', []).text, 'at [reference path],');
});

test('a heading matches whatever its whitespace and case, as a literal, and a short heading is left alone', () => {
  assert.equal(normalizeForJudge('the COACH\n  decision procedure says', headings).text, 'the [section heading] says');
  assert.equal(normalizeForJudge('Edge (cases) and Edge cases', ['Edge (cases)']).text, '[section heading] and Edge cases');
  assert.equal(normalizeForJudge('abcde abcdef', ['abcde', 'abcdef']).text, 'abcde [section heading]');
});

test('shippedSectionHeadings takes SKILL.md level-2 and level-3 headings and the table headings and bold titles', () => {
  const dir = mkdtempSync(join(root, 'tree-'));
  const skills = join(dir, 'skills');

  put(join(skills, 'a', 'SKILL.md'), '# Top level only\n## Second heading  \n### Third heading here\n#### Fourth level\n## Short\n');
  put(join(skills, 'b', 'SKILL.md'), 'no headings\n');
  put(join(skills, 'README.md'), '## Not a skill folder\n');

  const table = put(join(dir, 'table.md'), '# Table title\n**Bold edge title.** text\n**Colon note:** x\n**tiny**\n#### Too deep\n');

  assert.deepEqual(shippedSectionHeadings(skills, table), [
    'Third heading here',
    'Bold edge title',
    'Second heading',
    'Table title',
    'Colon note',
  ]);
});

test('a heading is trimmed and any run of its whitespace matches any run in the answer', () => {
  assert.deepEqual(
    [normalizeForJudge('see Edge cases.', ['  Edge cases  ']).text, normalizeForJudge('see Edge cases', ['Edge  cases']).text],
    ['see [section heading].', 'see [section heading]'],
  );
});

test('shippedSectionHeadings keeps a six-character heading, drops the spaces after the hashes and reads a bold title only at the start of a line', () => {
  const dir = mkdtempSync(join(root, 'edge-'));
  const skills = join(dir, 'skills');

  put(join(skills, 'a', 'SKILL.md'), '## Sixchr\n##  Two spaced\n');

  const table = put(join(dir, 'table.md'), '#  Spaced title\nx **Mid bold title** y\n**Bold no period** text\n');

  assert.deepEqual(shippedSectionHeadings(skills, table), ['Bold no period', 'Spaced title', 'Two spaced', 'Sixchr']);
});

test('shippedSectionHeadings fails closed on an unreadable source or an empty set', () => {
  const dir = mkdtempSync(join(root, 'bad-'));
  const skills = join(dir, 'skills');
  const table = put(join(dir, 'table.md'), 'no headings\n');
  const missingDir = join(dir, 'nowhere');

  assert.throws(() => shippedSectionHeadings(missingDir, table), {
    message: new RegExp(
      `^grade-routing: cannot list ${missingDir.replaceAll('\\', '\\\\')} to derive the judge-blinding heading set \\(fail closed\\): ENOENT`,
    ),
  });

  mkdirSync(join(skills, 'a'), { recursive: true });

  assert.throws(() => shippedSectionHeadings(skills, table), {
    message: new RegExp(`^grade-routing: cannot read ${join(skills, 'a', 'SKILL.md').replaceAll('\\', '\\\\')} for the heading set \\(fail closed\\): ENOENT`),
  });

  put(join(skills, 'a', 'SKILL.md'), '## Real heading\n');

  assert.throws(() => shippedSectionHeadings(skills, join(dir, 'gone.md')), { message: /gone\.md for the heading set \(fail closed\): ENOENT/ });

  put(join(skills, 'a', 'SKILL.md'), 'none\n');

  assert.throws(() => shippedSectionHeadings(skills, table), {
    message: `grade-routing: derived ZERO section headings from ${skills}; the judge-blinding pass would be vacuous and a leak would go unstripped (fail closed)`,
  });
});

test('the real derived set reaches the shared table headings and edge-case titles only variants B and C carry', () => {
  const derived = shippedSectionHeadings(join(repoRoot, 'plugins', 'tddux', 'skills'), join(workspace, 'variants', 'rgr-routing.md'));

  assert.ok(normalizeForJudge("Per the routing table's Edge cases, this goes to tddux-red.", derived).fired.includes('section-heading'));
  assert.ok(normalizeForJudge('As the table says, the residual terminal claims nothing.', derived).fired.includes('section-heading'));
  assert.ok(derived.every((heading, index) => index === 0 || (derived[index - 1] ?? '').length >= heading.length), 'longest first');
});
