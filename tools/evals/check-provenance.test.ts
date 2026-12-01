import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { lintProvenance } from './check-provenance.ts';

const root = mkdtempSync(join(tmpdir(), 'lz-evals-check-provenance-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

const requirements = '# Requirements\n\n- [ ] **LAW-01**: one\n- [ ] **DST-04**: two\n';
const archivedRequirements = '# Requirements\n\n- [x] **SKEL-04**: three\n- [x] **TPP-07**: four\n';

let repos = 0;

// A fresh repository under the temp root: each file at its path under the repository, plugins/lz-tdd/notes.md holding
// the given text, and a current and an archived requirements file unless the files name their own.
function repo(text: string, files: Record<string, string> = {}): string {
  repos++;
  const dir = `${root}/r${String(repos)}`;
  const defaults = {
    '.planning/REQUIREMENTS.md': requirements,
    '.planning/milestones/v0-REQUIREMENTS.md': archivedRequirements,
    'plugins/lz-tdd/notes.md': text,
  };

  for (const [path, contents] of Object.entries({ ...defaults, ...files })) {
    const file = `${dir}/${path}`;
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, contents);
  }

  return dir;
}

function byLine(found: readonly string[]): string[] {
  return found.map((line) => line.replace(/^plugins\/lz-tdd\/notes\.md:(\d+):\d+: /, '$1 '));
}

function notes(text: string): string[] {
  return byLine(lintProvenance(repo(text)).notes);
}

function script(dir: string): { status: number | null; stdout: string } {
  return spawnSync(process.execPath, [fileURLToPath(new URL('check-provenance.ts', import.meta.url))], {
    encoding: 'utf8',
    env: { ...process.env, LZ_EVAL_REPO: dir },
  });
}

test('a Sources heading, a Source: line, a .planning/ link, a planning id and a phase number are each a planning note', () => {
  const text = [
    '## Sources (placeholder)',
    'Source: a talk',
    'See [plan](../../.planning/phases/x.md).',
    'Written in original words (DST-04); see LAW-02, SKEL-04, TPP-07 and D-10.',
    'Phase 16 filled it; Phases 16-17 cover the rest.',
  ].join('\n');

  assert.deepEqual(notes(text), [
    '1 ## Sources',
    '2 Source:',
    '3 .planning/',
    '4 DST-04',
    '4 LAW-02',
    '4 SKEL-04',
    '4 TPP-07',
    '4 D-10',
    '5 Phase 16',
    '5 Phases 16-17',
  ]);
});

test('a Sources heading is a planning note with a tab or several spaces after ## and up to three spaces before it', () => {
  assert.deepEqual(notes('##\tSources\n##  Sources\n   ## Sources\n    ## Sources is code'), ['1 ## Sources', '2 ## Sources', '3 ## Sources']);
});

test('every shipped file gets the rules, ATTRIBUTION.md included', () => {
  const dir = repo('Clean.', { 'plugins/lz-tdd/ATTRIBUTION.md': '# Attribution\n\nCredit rule LAW-02.\n' });

  assert.deepEqual(lintProvenance(dir), { problems: [], notes: ['plugins/lz-tdd/ATTRIBUTION.md:3:13: LAW-02'], files: 2 });
});

test('text that only looks like a planning id or note is not one', () => {
  const text = [
    'Ticket T-1, a Tier-1 pattern, Law-3, UTF-8, ISO-8601, ES-2015, x-10 and A-1.',
    'Each phase 2 build; a Source: label mid-line; ### Sources and sinks; planning/ alone.',
    '### Sources and sinks',
    'Sources: are not the label.',
  ].join('\n');

  assert.deepEqual(notes(text), []);
});

test('a two-digit code whose prefix no requirements file defines is not a planning id', () => {
  assert.deepEqual(notes('UTF-16, COVID-19, IE-11 and order INV-01 stay; LAW-01 goes.'), ['1 LAW-01']);
});

test('a planning id or phase number inside a fenced code block is sample code, not a planning note', () => {
  const text = [
    '```ts',
    "const sku = 'LAW-01'; // Phase 2",
    '~~~',
    '```',
    '~~~~',
    'D-10 and Phase 3',
    '~~~~',
    'LAW-02 in prose goes.',
  ].join('\n');

  assert.deepEqual(notes(text), ['8 LAW-02']);
  assert.deepEqual(notes(text.replaceAll('\n', '\r\n')), ['8 LAW-02']);
});

test('a heading that starts with a phase number names a step of the page, not a planning phase', () => {
  assert.deepEqual(notes('### Phase 1: write the test\n## Phase 2\nWritten in Phase 16.'), ['3 Phase 16']);
});

test('with no requirements file to read the prefixes from, the check fails instead of passing every id', () => {
  const dir = repo('LAW-01.', { '.planning/REQUIREMENTS.md': '# Requirements\n', '.planning/milestones/v0-REQUIREMENTS.md': '' });

  assert.deepEqual(lintProvenance(dir), {
    problems: ['.planning/REQUIREMENTS.md: no requirement id such as **LAW-01** in it or in .planning/milestones/*-REQUIREMENTS.md'],
    notes: [],
    files: 1,
  });
});

test('a named path that does not exist is a problem', () => {
  assert.deepEqual(lintProvenance(repo('Clean.'), ['plugins/lz-tdd/refernces']), {
    problems: ['plugins/lz-tdd/refernces: no such file or folder'],
    notes: [],
    files: 0,
  });
});

test('run as a script, a planning note fails the check with its own line, even when ATTRIBUTION.md cannot be read', () => {
  const result = script(repo('Original words (DST-04).', { 'plugins/lz-tdd/ATTRIBUTION.md': '# Attribution\n' }));

  assert.equal(result.status, 1);
  assert.match(result.stdout, /^plugins\/lz-tdd\/notes\.md:1:17: DST-04\n\[ERROR\] 1 planning note\(s\)/);
});

test('run as a script, a clean plugin passes with the OK line', () => {
  const result = script(repo('Write the failing test first.'));

  assert.equal(result.status, 0);
  assert.equal(result.stdout, '[OK] no planning notes in 1 files\n');
});
