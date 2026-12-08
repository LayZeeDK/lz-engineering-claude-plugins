import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { lintProvenance } from './check-provenance.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-check-provenance-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

const requirements = '# Requirements\n\n- [ ] **LAW-01**: one\n- [ ] **DST-04**: two\n';
const archivedRequirements = '# Requirements\n\n- [x] **SKEL-04**: three\n- [x] **TPP-07**: four\n';

let repos = 0;

// A fresh repository under the temp root: each file at its path under the repository, plugins/tddux/notes.md holding
// the given text, and a current and an archived requirements file unless the files name their own.
function repo(text: string, files: Record<string, string> = {}): string {
  repos++;
  const dir = `${root}/r${String(repos)}`;
  const defaults = {
    '.planning/REQUIREMENTS.md': requirements,
    '.planning/milestones/v0-REQUIREMENTS.md': archivedRequirements,
    'plugins/tddux/notes.md': text,
  };

  for (const [path, contents] of Object.entries({ ...defaults, ...files })) {
    const file = `${dir}/${path}`;
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, contents);
  }

  return dir;
}

function byLine(found: readonly string[]): string[] {
  return found.map((line) => line.replace(/^plugins\/tddux\/notes\.md:(\d+):\d+: /, '$1 '));
}

function notes(text: string): string[] {
  return byLine(lintProvenance(repo(text)).notes);
}

const checker = new URL('check-provenance.ts', import.meta.url);

// The check run as a script in the repository, with the test's environment naming that repository.
function script(dir: string): { status: number | null; stdout: string; stderr: string } {
  const { status, stdout, stderr } = spawnSync(process.execPath, [fileURLToPath(checker)], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: dir },
  });

  return { status, stdout, stderr };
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

test('a Sources or Source heading at any level is a planning note, also with a parenthetical or colon after it', () => {
  assert.deepEqual(notes('# Sources\n### Sources\n## Source\n###### SOURCES:\n## Sources (placeholder)'), [
    '1 # Sources',
    '2 ### Sources',
    '3 ## Source',
    '4 ###### SOURCES',
    '5 ## Sources',
  ]);
});

test('a Source: or Sources: label is a planning note in bold, after a list marker or quote, and as Source tags:', () => {
  const text = [
    '**Source:** a talk',
    '**Sources**: a talk',
    '- Source: a talk',
    '  * Source: owned, oracle-verified',
    '1. Source: a talk',
    '> Source: a talk',
    'Sources: a talk',
    'Source tags: x',
    '- __Source tag__: x',
  ].join('\n');

  assert.deepEqual(notes(text), [
    '1 **Source:',
    '2 **Sources**:',
    '3 Source:',
    '4 Source:',
    '5 Source:',
    '6 Source:',
    '7 Sources:',
    '8 Source tags:',
    '9 __Source tag__:',
  ]);
});

test('every shipped file gets the rules, ATTRIBUTION.md included', () => {
  const dir = repo('Clean.', { 'plugins/tddux/ATTRIBUTION.md': '# Attribution\n\nCredit rule LAW-02.\n' });

  assert.deepEqual(lintProvenance(dir), { problems: [], notes: ['plugins/tddux/ATTRIBUTION.md:3:13: LAW-02'], files: 2 });
});

test('text that only looks like a planning id or note is not one', () => {
  const text = [
    'Ticket T-1, a Tier-1 pattern, Law-3, UTF-8, ISO-8601, ES-2015, x-10 and A-1.',
    'Each phase 2 build; a Source: label mid-line; ### Sources and sinks; planning/ alone.',
    '### Sources and sinks',
    '## Source code layout',
    'Source code and a Sources list are not the label.',
  ].join('\n');

  assert.deepEqual(notes(text), []);
});

test('a two-digit code whose prefix no requirements file defines is not a planning id', () => {
  assert.deepEqual(notes('UTF-16, COVID-19, IE-11 and order INV-01 stay; LAW-01 goes.'), ['1 LAW-01']);
});

test('a review finding id and a threat id are planning ids without a requirements file defining them', () => {
  assert.deepEqual(notes('Fixed per WR-01, CR-02, IN-03, IM-04 and threat T-23-01; T-1 and T-23 stay.'), [
    '1 WR-01',
    '1 CR-02',
    '1 IN-03',
    '1 IM-04',
    '1 T-23-01',
  ]);
});

test('a requirement id defined in bold with the colon inside the bold also defines its prefix', () => {
  const dir = repo('ZED-02 goes.', { '.planning/REQUIREMENTS.md': '- [ ] **ZED-01:** one\n- [ ] **ZAP-01 (late)**: two\n' });

  assert.deepEqual(byLine(lintProvenance(dir).notes), ['1 ZED-02']);
  assert.deepEqual(byLine(lintProvenance(repo('ZAP-03 goes.', { '.planning/REQUIREMENTS.md': '- **ZAP-01 (late)**: two\n' })).notes), [
    '1 ZAP-03',
  ]);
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

test('inside a fenced code block a .planning/ link is a planning note, and a Sources heading or Source: line is not', () => {
  assert.deepEqual(notes(['```md', 'See ../../.planning/x.md', '## Sources', 'Source: x', '```'].join('\n')), ['2 .planning/']);
});

test('a line opening with backticks that hold another backtick is an inline code span, not a fence', () => {
  assert.deepEqual(notes('```inline``` code\nLAW-01 goes.'), ['2 LAW-01']);
});

test('a fence closer indented further than its opener, as in a list item, still closes the fence', () => {
  assert.deepEqual(notes(['- item', '   ```ts', "   const sku = 'LAW-01';", '    ```', 'LAW-02 goes.'].join('\n')), ['5 LAW-02']);
});

test('a fence still open at the end of a file is a problem, so a misread fence cannot hide the rest of the file', () => {
  assert.deepEqual(lintProvenance(repo('Intro.\n~~~\nLAW-01 hidden.')), {
    problems: ['plugins/tddux/notes.md:2: code fence not closed; the rest of the file was not scanned'],
    notes: [],
    files: 0,
  });
});

test('a heading that starts with a phase number names a step of the page, not a planning phase', () => {
  assert.deepEqual(notes('### Phase 1: write the test\n## Phase 2\nWritten in Phase 16.'), ['3 Phase 16']);
});

test('with no requirement id in the requirements files, the check fails instead of passing every id', () => {
  const dir = repo('LAW-01.', { '.planning/milestones/v0-REQUIREMENTS.md': '# Requirements\n' });
  rmSync(`${dir}/.planning/REQUIREMENTS.md`);

  assert.deepEqual(lintProvenance(dir), {
    problems: ['no requirement id such as **LAW-01** in .planning/REQUIREMENTS.md or .planning/milestones/*-REQUIREMENTS.md'],
    notes: [],
    files: 0,
  });
});

test('a current requirements file with no requirement id in it is a problem, even when the archived ones have ids', () => {
  assert.deepEqual(lintProvenance(repo('SKEL-04.', { '.planning/REQUIREMENTS.md': '# Requirements\n' })), {
    problems: ['.planning/REQUIREMENTS.md: no requirement id such as **LAW-01** in it'],
    notes: [],
    files: 0,
  });
});

test('without a current requirements file, the archived requirement ids are still planning ids', () => {
  const dir = repo('SKEL-04 goes; LAW-01 stays.');
  rmSync(`${dir}/.planning/REQUIREMENTS.md`);

  assert.deepEqual(lintProvenance(dir), { problems: [], notes: ['plugins/tddux/notes.md:1:1: SKEL-04'], files: 1 });
});

test('a plugin with no shipped text to scan is a problem', () => {
  const dir = repo('Clean.', { 'plugins/tddux/src/sample.ts': '// LAW-01' });
  rmSync(`${dir}/plugins/tddux/notes.md`);

  assert.deepEqual(lintProvenance(dir), {
    problems: ['no file to scan under plugins/tddux'],
    notes: [],
    files: 0,
  });
});

test('run as a script, a planning note fails the check with its own line, even when ATTRIBUTION.md cannot be read', () => {
  assert.deepEqual(script(repo('Original words (DST-04).', { 'plugins/tddux/ATTRIBUTION.md': '# Attribution\n' })), {
    status: 1,
    stdout:
      'plugins/tddux/notes.md:1:17: DST-04\n[ERROR] 1 planning note(s); shipped text carries no Sources section, Source: line, .planning/ link, planning id or phase number\n',
    stderr: '',
  });
});

test('run as a script, a clean plugin passes with the OK line', () => {
  assert.deepEqual(script(repo('Write the failing test first.', { 'plugins/tddux/more.md': 'More.' })), {
    status: 0,
    stdout: '[OK] no planning notes in 2 files\n',
    stderr: '',
  });
});

test('run as a script, a problem is printed with its summary and exits 1', () => {
  assert.deepEqual(script(repo('Intro.\n~~~\nLAW-01 hidden.')), {
    status: 1,
    stdout: 'plugins/tddux/notes.md:2: code fence not closed; the rest of the file was not scanned\n[ERROR] 1 problem(s) above; no planning note was checked\n',
    stderr: '',
  });
});

test('imported, not run, the check prints nothing and leaves the exit status alone', () => {
  const result = spawnSync(process.execPath, ['--import', checker.href, '-e', ''], {
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: repo('LAW-01 goes.') },
  });

  assert.deepEqual([result.status, result.stdout], [0, '']);
});

test('only the archived files named *-REQUIREMENTS.md define planning ids, and a missing milestones folder is no problem', () => {
  assert.deepEqual(notes('ROAD-01 stays; LAW-01 goes.'), ['1 LAW-01']);

  const dir = repo('ROAD-01 stays; LAW-01 goes.', { '.planning/milestones/v0-ROADMAP.md': '- **ROAD-01**: one\n' });

  assert.deepEqual(byLine(lintProvenance(dir).notes), ['1 LAW-01']);
  rmSync(`${dir}/.planning/milestones`, { recursive: true });
  assert.deepEqual(byLine(lintProvenance(dir).notes), ['1 LAW-01']);
});

test('the opening fence line is inside the block, and a single tilde opens no fence', () => {
  assert.deepEqual(notes(['```LAW-01', 'code', '```', 'LAW-02 goes.', '~ LAW-03 goes.'].join('\n')), ['4 LAW-02', '5 LAW-03']);
});

test('only a line of nothing but the fence run, spaces around it allowed, closes a fence', () => {
  const text = ['```', 'see ```', 'LAW-01 hidden.', '``` LAW-02', 'LAW-03 hidden.', '```  ', 'LAW-04 goes.'].join('\n');

  assert.deepEqual(notes(text), ['7 LAW-04']);
});

test('a heading marker counts only at the start of a line, and a heading may hold several spaces before Phase', () => {
  assert.deepEqual(notes('Text ## Phase 3 goes.\n##  Phase 1: two spaces\nText ## Sources'), ['1 Phase 3']);
});

test('a Source: label counts after a number of two digits, after a marker with two spaces, and with spaces before tags', () => {
  assert.deepEqual(notes('10. Source: a talk\n-  Source: a talk\nSource  tags: x'), ['1 Source:', '2 Source:', '3 Source tags:']);
});

test('notes on one line are listed left to right whatever rule found them', () => {
  assert.deepEqual(notes('LAW-01 then .planning/x'), ['1 LAW-01', '1 .planning/']);
});
