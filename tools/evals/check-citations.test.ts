import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { main } from './check-citations.ts';

const root = mkdtempSync(join(tmpdir(), 'lz-evals-check-citations-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

let folders = 0;

// A fresh folder under the temp root holding each file at its relative path.
function tree(contents: Record<string, string>): string {
  folders++;
  const dir = `${root}/t${String(folders)}`;

  for (const [path, text] of Object.entries(contents)) {
    const file = `${dir}/${path}`;
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
  }

  return dir;
}

const attribution = '# Attribution\n\n## Books\n\n- Jo Ash, _Two Words: A Subtitle_ (2001).\n';

function run(paths: readonly string[]): { code: number; lines: string[] } {
  const lines: string[] = [];
  const code = main(paths, (line) => {
    lines.push(line);
  });

  return { code, lines };
}

test('a chapter citation is reported with its file, line and column, then the error count', () => {
  const dir = tree({ 'ATTRIBUTION.md': attribution, 'notes.md': 'See Ch. 9 for more' });
  const { code, lines } = run([dir]);

  assert.equal(lines[0], `${dir}/notes.md:1:5: Ch. 9`);
  assert.match(lines[1] ?? '', /^\[ERROR\] 1 citation\(s\)/);
  assert.equal(code, 1);
});

test('a folder with no citation prints the OK line and returns 0', () => {
  const dir = tree({ 'ATTRIBUTION.md': attribution, 'notes.md': 'Write the failing test first.' });

  assert.deepEqual(run([dir]), { code: 0, lines: ['[OK] no citations'] });
});

test('run as a script, the check prints each hit and exits 1', () => {
  const dir = tree({ 'ATTRIBUTION.md': attribution, 'notes.md': 'See Ch. 9 for more' });
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('check-citations.ts', import.meta.url)), dir], {
    encoding: 'utf8',
  });

  assert.equal(result.status, 1);
  assert.match(result.stdout, /notes\.md:1:5: Ch\. 9/);
});
