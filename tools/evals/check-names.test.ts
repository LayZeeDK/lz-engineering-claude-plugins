import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { muirTestEach } from '@muirjs/madrox-node-test';

import { exceptions, lintNames } from './check-names.ts';
import { currentName, oldName, renamedSkills } from './names.ts';

const root = mkdtempSync(join(tmpdir(), 'evals-check-names-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

let repos = 0;

function git(dir: string, args: readonly string[]): string {
  const result = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', windowsHide: true });

  if (result.status !== 0) {
    throw new Error(result.stderr);
  }

  return result.stdout.trim();
}

function put(dir: string, files: Record<string, string>): void {
  for (const [path, contents] of Object.entries(files)) {
    const file = `${dir}/${path}`;
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, contents);
  }
}

// A fresh git repository under the temp root with each file at its path, every one committed.
function repo(files: Record<string, string>): string {
  repos++;
  const dir = `${root}/r${String(repos)}`;
  mkdirSync(dir, { recursive: true });
  git(dir, ['init', '-q']);
  put(dir, files);
  git(dir, ['add', '-A']);
  git(dir, ['-c', 'user.name=evals', '-c', 'user.email=larsbrinknielsen@gmail.com', 'commit', '-q', '--allow-empty', '-m', 'x']);

  return dir;
}

test('a committed file holding an old plugin name is one hit with its path, line and column', () => {
  const report = lintNames(repo({ 'notes.md': 'intro\nuse lz-tdd here, or lz-red.\n' }));

  assert.deepEqual([report.ok, report.hits], [false, ['notes.md:2:5: lz-tdd', 'notes.md:2:21: lz-red']]);
});

test('the same file with the old name replaced is no hit, and the report is ok', () => {
  const report = lintNames(repo({ 'notes.md': 'intro\nuse tddux here\n' }));

  assert.deepEqual(report, { ok: true, hits: [], files: 1 });
});

test('an untracked file that is not ignored is scanned; an ignored one is not', () => {
  const dir = repo({ '.gitignore': 'ignored.md\n' });
  put(dir, { 'new.md': 'lz-red\n', 'ignored.md': 'lz-red\n' });

  assert.deepEqual(lintNames(dir).hits, ['new.md:1:1: lz-red']);
});

test('a path carrying an old name is one path hit, however many segments carry one', () => {
  assert.deepEqual(lintNames(repo({ 'plugins/lz-tdd/lz-notes.md': 'clean\n' })).hits, ['plugins/lz-tdd/lz-notes.md: path']);
});

test('a symlink is skipped, so the file it points at is not read through it', () => {
  const dir = repo({ 'notes.md': 'clean\n' });
  put(root, { 'outside/target.md': 'lz-red\n' });
  symlinkSync(`${root}/outside/target.md`, `${dir}/link.md`, 'file');

  assert.deepEqual(lintNames(dir), { ok: true, hits: [], files: 1 });
});

test('the uppercase prefix with an underscore, the bare word and a camel-case identifier are each a hit; LZMA is not', () => {
  const text = 'set LZ_EVAL_REPO first\nthe lz skill\nconst lzTdd = runLzRed(LZMA);\n';

  assert.deepEqual(lintNames(repo({ 'notes.md': text })).hits, [
    'notes.md:1:5: LZ_EVAL_REPO',
    'notes.md:2:5: lz',
    'notes.md:3:7: lzTdd',
    'notes.md:3:18: LzRed',
  ]);
});

test('an old name right after a backslash escape letter is a hit; one glued to a plain word is not', () => {
  const text = "'intro\\nlz-red' and /\\blz-tpp\\b/ but xlz-red\n";

  assert.deepEqual(lintNames(repo({ 'notes.ts': text })).hits, ['notes.ts:1:9: lz-red', 'notes.ts:1:24: lz-tpp']);
});

test('a match inside an SRI integrity token is no hit, and a hit after it on the line keeps its column', () => {
  const line = '{"integrity": "sha512-Ab+lz/Q9xw==", "other": "sha1-lz+0", "name": "lz-x"}';
  const report = lintNames(repo({ 'package-lock.json': `${line}\n` }));

  assert.deepEqual(report.hits, [`package-lock.json:1:${String(line.indexOf('lz-x') + 1)}: lz-x`]);
});

function hits(files: Record<string, string>): readonly string[] {
  return lintNames(repo(files)).hits;
}

function marketplace(pluginName: string): string {
  return `${JSON.stringify({ name: 'tddux', plugins: [{ name: pluginName, source: './plugins/tddux' }], renames: { 'lz-tdd': 'tddux' } }, null, 2)}\n`;
}

test('renames-key: the old plugin name as a key of the marketplace renames map is allowed', () => {
  assert.deepEqual(hits({ '.claude-plugin/marketplace.json': marketplace('tddux') }), []);
});

test('renames-key: the old plugin name as a plugin entry name in the same file is a hit', () => {
  assert.deepEqual(hits({ '.claude-plugin/marketplace.json': marketplace('lz-tdd') }), ['.claude-plugin/marketplace.json:5:16: lz-tdd']);
});

test('renames-key: the same key is a hit when the manifest does not parse, when renames is no map, or in another file', () => {
  const key = '"lz-tdd": "tddux"';

  assert.deepEqual(hits({ '.claude-plugin/marketplace.json': `{"renames": {${key}},}\n` }), ['.claude-plugin/marketplace.json:1:15: lz-tdd']);
  assert.deepEqual(hits({ '.claude-plugin/marketplace.json': `{"renames": "x", ${key}}\n` }), ['.claude-plugin/marketplace.json:1:19: lz-tdd']);
  assert.deepEqual(hits({ '.claude-plugin/marketplace.json': `{"renames": null, ${key}}\n` }), ['.claude-plugin/marketplace.json:1:20: lz-tdd']);
  assert.deepEqual(hits({ 'other/marketplace.json': marketplace('tddux') }), ['other/marketplace.json:10:6: lz-tdd']);
});

test('renames-key: other fields of the wrong type hide no renames, and a renames map with a value that is not a name is none', () => {
  assert.deepEqual(hits({ '.claude-plugin/marketplace.json': '{"name": 1, "plugins": 2, "renames": {"lz-tdd": "tddux"}}\n' }), []);
  assert.deepEqual(hits({ '.claude-plugin/marketplace.json': '{"renames": {"lz-tdd": 3}}\n' }), ['.claude-plugin/marketplace.json:1:15: lz-tdd']);
});

test('renames-key: the manifest is read with its line breaks, so numbers on two lines do not join into one', () => {
  assert.deepEqual(hits({ '.claude-plugin/marketplace.json': '{"renames": {"lz-tdd": "tddux"}, "n": [1\n2]}\n' }), [
    '.claude-plugin/marketplace.json:1:15: lz-tdd',
  ]);
});

test('renames-key: a key with space before its colon is allowed; a value before an allowed key on its line is a hit', () => {
  assert.deepEqual(hits({ '.claude-plugin/marketplace.json': '{"renames": {"lz-a" : "lz-b", "lz-c": "tddux"}}\n' }), [
    '.claude-plugin/marketplace.json:1:24: lz-b',
  ]);
});

test('published-tags: the 0.0.1 and 0.0.2 tags and their %40 forms are allowed', () => {
  assert.deepEqual(hits({ 'notes.md': '[lz-tdd@0.0.1] [lz-tdd@0.0.2]: tag/lz-tdd%400.0.1 tag/lz-tdd%400.0.2.\n' }), []);
});

test('published-tags: the 0.0.3 tag, its %40 form and a 0.0.10 tag are hits', () => {
  assert.deepEqual(hits({ 'notes.md': 'lz-tdd@0.0.3 lz-tdd%400.0.3 lz-tdd@0.0.10 lz-tdd@0.0.2.1\n' }), [
    'notes.md:1:1: lz-tdd@0.0.3',
    'notes.md:1:14: lz-tdd%400.0.3',
    'notes.md:1:29: lz-tdd@0.0.10',
    'notes.md:1:43: lz-tdd@0.0.2.1',
  ]);
});

test('published-tags: a tag later on the line does not allow an old name before it', () => {
  assert.deepEqual(hits({ 'notes.md': 'lz-red then lz-tdd@0.0.1\n' }), ['notes.md:1:1: lz-red']);
});

const unreleased = '# Changelog\n\n## [tddux@0.0.3] - Unreleased\n\n- a tddux change\n\n';

test('changelog-released: an old name on the line right above the released heading is a hit', () => {
  assert.deepEqual(hits({ 'CHANGELOG.md': `${unreleased}- lz-red planned\n## [lz-tdd@0.0.2] - 2026-07-09\n` }), ['CHANGELOG.md:7:3: lz-red']);
});

test('changelog-released: the released heading counts only at the start of a line', () => {
  assert.deepEqual(hits({ 'CHANGELOG.md': `${unreleased}See ## [lz-tdd@0.0.2] below.\n- lz-red planned\n` }), ['CHANGELOG.md:8:3: lz-red']);
});

test('changelog-released: an old name below the first released heading of CHANGELOG.md is allowed', () => {
  assert.deepEqual(hits({ 'CHANGELOG.md': `${unreleased}## [lz-tdd@0.0.2] - 2026-07-09\n\n- lz-red shipped\n` }), []);
});

test('changelog-released: an old name in the unreleased section above it is a hit', () => {
  const text = `${unreleased}- lz-red planned\n\n## [lz-tdd@0.0.2] - 2026-07-09\n\n- lz-red shipped\n`;

  assert.deepEqual(hits({ 'CHANGELOG.md': text, 'other.md': '## [lz-tdd@0.0.2]\n- lz-red\n' }), [
    'CHANGELOG.md:7:3: lz-red',
    'other.md:2:3: lz-red',
  ]);
});

test('changelog-released: with no released heading, every old name in CHANGELOG.md is a hit', () => {
  assert.deepEqual(hits({ 'CHANGELOG.md': `${unreleased}- lz-red planned\n` }), ['CHANGELOG.md:7:3: lz-red']);
});

const migration ='# tddux\n\n## Moving an existing install\n\n/plugin marketplace remove lz-engineering-claude-plugins\n\n## License\n\n';

test('readme-migration: an old name in the README section under Moving an existing install is allowed', () => {
  assert.deepEqual(hits({ 'README.md': `${migration}MIT\n` }), []);
});

test('readme-migration: an old name in the next section of the README is a hit', () => {
  assert.deepEqual(hits({ 'README.md': `${migration}lz-tdd was the old name\n` }), ['README.md:9:1: lz-tdd']);
});

test('readme-migration: the section runs to the end of a README with no later heading, and needs its heading', () => {
  assert.deepEqual(hits({ 'README.md': '# tddux\n\n## Moving an existing install\n\nlz-tdd\n' }), []);
  assert.deepEqual(hits({ 'README.md': '# tddux\n\nlz-tdd\n\n## License\n' }), ['README.md:3:1: lz-tdd']);
});

test('readme-migration: the heading may end in spaces; the section runs to the line above the next heading', () => {
  const text = '# tddux\n\n## Moving an existing install  \n\nlz-a\nlz-b\n## License\n';

  assert.deepEqual(hits({ 'README.md': text }), []);
});

test('readme-migration: an old name on the next heading line is a hit', () => {
  assert.deepEqual(hits({ 'README.md': '# tddux\n\n## Moving an existing install\n\nlz-a\n## License lz-tdd\n' }), ['README.md:6:12: lz-tdd']);
});

test('readme-migration: an old name on the line above the section heading, or in another file, is a hit', () => {
  assert.deepEqual(hits({ 'README.md': '# tddux\nlz-tdd\n## Moving an existing install\n' }), ['README.md:2:1: lz-tdd']);
  assert.deepEqual(hits({ 'docs.md': `${migration}MIT\n` }), ['docs.md:5:28: lz-engineering-claude-plugins']);
});

test('external-repos: a named repository later on the line does not allow an old name before it', () => {
  assert.deepEqual(hits({ 'notes.md': 'lz-red and lz-oop\n' }), ['notes.md:1:1: lz-red']);
});

test('external-repos: the three named repositories are allowed as whole words', () => {
  assert.deepEqual(hits({ 'notes.md': 'lz-node-test, LayZeeDK/lz-oop.git and lz-advisor-claude-plugins.\n' }), []);
});

test('external-repos: another lz- word, or a named repository with more name after it, is a hit', () => {
  assert.deepEqual(hits({ 'notes.md': 'lz-nodes and lz-oop-x or lz-oopx\n' }), [
    'notes.md:1:1: lz-nodes',
    'notes.md:1:14: lz-oop-x',
    'notes.md:1:26: lz-oopx',
  ]);
});

test('a path is judged name by name: an allowed name first does not hide a later old name, and one later is allowed', () => {
  const clean = 'clean\n';

  assert.deepEqual(
    hits({ 'lz-oop/lz-red.md': clean, 'lz-tdd@0.0.2/lz-red.md': clean, 'lz-tdd@0.0.2/notes.md': clean, 'docs/lz-oop/notes.md': clean }),
    ['lz-oop/lz-red.md: path', 'lz-tdd@0.0.2/lz-red.md: path'],
  );
});

test('history: files under .planning/ and evals/results/ are not scanned, path or content', () => {
  assert.deepEqual(hits({ '.planning/phases/lz-red.md': 'lz-red\n', 'evals/results/run.json': '"lz-red"\n' }), []);
});

test('history: a file under evals/ outside results/ is scanned', () => {
  assert.deepEqual(hits({ 'evals/cases/notes.md': 'lz-red\n', 'evals/results-notes.md': 'lz-red\n' }), [
    'evals/cases/notes.md:1:1: lz-red',
    'evals/results-notes.md:1:1: lz-red',
  ]);
});

test('own-files: the guard and its test are not scanned', () => {
  assert.deepEqual(hits({ 'tools/evals/check-names.ts': 'lz-red\n', 'tools/evals/check-names.test.ts': 'lz-red\n' }), []);
});

test('own-files: a third file in tools/evals is scanned', () => {
  assert.deepEqual(hits({ 'tools/evals/check-other.ts': 'lz-red\n' }), ['tools/evals/check-other.ts:1:1: lz-red']);
});

test('own-files: the alias table in tools/evals/names.ts is not scanned; a sibling path holding the same text is', () => {
  assert.deepEqual(
    hits({ 'tools/evals/names.ts': 'lz-red\n', 'tools/evals/names.test.ts': 'lz-red\n', 'tools/names.ts': 'lz-red\n', 'tools/evals/names.tsx': 'lz-red\n' }),
    ['tools/evals/names.test.ts:1:1: lz-red', 'tools/evals/names.tsx:1:1: lz-red', 'tools/names.ts:1:1: lz-red'],
  );
});

test('the alias table maps the three step skills and the coach to their tddux names', () => {
  assert.deepEqual(renamedSkills, { 'lz-red': 'tddux-red', 'lz-tpp': 'tddux-tpp', 'lz-refactor': 'tddux-refactor', 'lz-tdd-coach': 'tddux-coach' });
});

muirTestEach([
  ['trigger-lz-red', 'trigger-tddux-red'],
  ['trigger-lz-tpp-14', 'trigger-tddux-tpp-14'],
  ['trigger-lz-refactor', 'trigger-tddux-refactor'],
  ['trigger-lz-refactor-ws', 'trigger-tddux-refactor-ws'],
  ['apply-lz-red-srvx-invoke', 'apply-tddux-red-srvx-invoke'],
  ['advice-only-lz-tpp', 'advice-only-tddux-tpp'],
  ['lz-tdd-coach', 'tddux-coach'],
  ['lz-red-lz-tpp-lz-refactor', 'tddux-red-tddux-tpp-tddux-refactor'],
])('currentName maps %s to %s and oldName maps it back; each leaves the other spelling alone', (old, current) => {
  assert.deepEqual([currentName(old), oldName(current), currentName(current), oldName(old)], [current, old, current, old]);
});

muirTestEach([
  ['routing'],
  ['harness-probes'],
  ['advice-only'],
  ['apply-loop'],
  ['xlz-red'],
  ['lz-redx'],
  ['trigger-lz-reds-01'],
  ['lz-tdd'],
  ['lz-tdd-coachx'],
])('currentName and oldName leave %s as it is: no whole skill token in it', (name) => {
  assert.deepEqual([currentName(name), oldName(name)], [name, name]);
});

test('oldName replaces only whole tddux skill tokens', () => {
  assert.deepEqual(
    ['xtddux-red', 'tddux-redx', 'tddux-coach-01', 'apply-tddux-red-srvx-invoke'].map((name) => oldName(name)),
    ['xtddux-red', 'tddux-redx', 'lz-tdd-coach-01', 'apply-lz-red-srvx-invoke'],
  );
});

test('each exception names its rule once, in kebab case, and says why in words', () => {
  const names = exceptions.map(({ name }) => name);

  assert.equal(new Set(names).size, exceptions.length);
  assert.deepEqual(
    exceptions.filter(({ name, reason }) => !/^[a-z]+(?:-[a-z]+)*$/.test(name) || !/^[a-z].* [a-z]+/.test(reason)),
    [],
  );
});

test('a tracked file deleted from the working tree is not scanned', () => {
  const dir = repo({ 'notes.md': 'clean\n', 'gone.md': 'lz-red\n' });
  rmSync(`${dir}/gone.md`);

  assert.deepEqual(lintNames(dir), { ok: true, hits: [], files: 1 });
});

test('a file list longer than a pipe holds is read whole', () => {
  const long = 'x'.repeat(120);
  const files = Object.fromEntries(Array.from({ length: 600 }, (_, index) => [`${String(index).padStart(3, '0')}${long}.md`, 'clean\n']));
  const report = lintNames(repo({ ...files, [`z${long}.md`]: 'lz-red\n' }));

  assert.deepEqual([report.files, report.hits], [601, [`z${long}.md:1:1: lz-red`]]);
});

test('a folder that is no git repository fails the scan with the git error', () => {
  const dir = `${root}/not-a-repo`;
  mkdirSync(dir, { recursive: true });

  assert.throws(
    () => lintNames(dir),
    (error: unknown) => error instanceof Error && error.message.startsWith(`git ls-files failed in ${dir}: fatal: not a git repository`),
  );
});

const checker = new URL('check-names.ts', import.meta.url);

// The check run as a script, with the test's environment naming the repository.
function script(dir: string): { status: number | null; stdout: string; stderr: string } {
  const { status, stdout, stderr } = spawnSync(process.execPath, [fileURLToPath(checker)], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: dir },
  });

  return { status, stdout, stderr };
}

test('run as a script on a clean repository, the check prints the OK line and exits 0', () => {
  assert.deepEqual(script(repo({ 'a.md': 'clean\n', 'b.md': 'clean\n' })), { status: 0, stdout: 'check-names: OK (2 files)\n', stderr: '' });
});

test('run as a script, the check prints each old name and the count, and exits 1', () => {
  assert.deepEqual(script(repo({ 'a.md': 'lz-red and lz-tpp\n', 'b.md': 'clean\n', 'c.md': 'clean\n' })), {
    status: 1,
    stdout: 'a.md:1:1: lz-red\na.md:1:12: lz-tpp\n[ERROR] check-names: 2 old name(s) in 3 files scanned\n',
    stderr: '',
  });
});

test('imported, not run, the check prints nothing and leaves the exit status alone', () => {
  const result = spawnSync(process.execPath, ['--import', checker.href, '-e', ''], {
    encoding: 'utf8',
    env: { ...process.env, _TDDUX_INTERNAL_EVAL_REPO: repo({ 'a.md': 'lz-red\n' }) },
  });

  assert.deepEqual([result.status, result.stdout], [0, '']);
});
