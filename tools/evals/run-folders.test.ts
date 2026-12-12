import assert from 'node:assert/strict';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test, type TestContext } from 'node:test';

import { muirTestEach, muirTestFor } from '@muirjs/madrox-node-test';

import { errorMessage } from './guards.ts';
import { assertBelowRuns, copyTemplate } from './run-folders.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-run-folders-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

const guardRoot = `${root}/guard`;
const verbs = ['delete', 'fill'] as const;

// Titles name only the part below the slim root: the root is a fresh temporary folder in every process.
muirTestEach(verbs.flatMap((verb) => ['/runs/a', '\\runs\\a'].map((tail) => [verb, tail] as const)))(
  'assertBelowRuns lets %s go ahead for <slim root>%s',
  (verb, tail) => {
    assert.doesNotThrow(() => assertBelowRuns(guardRoot, `${guardRoot}${tail}`, verb));
  },
);

muirTestEach(verbs.flatMap((verb) => ['/elsewhere/a', '/runs-x/a', '\\elsewhere\\a'].map((tail) => [verb, tail] as const)))(
  'assertBelowRuns refuses to %s <slim root>%s',
  (verb, tail) => {
    const cwd = `${guardRoot}${tail}`;

    assert.throws(() => assertBelowRuns(guardRoot, cwd, verb), { message: `${cwd} is not below ${guardRoot}/runs/; refusing to ${verb} it` });
  },
);

interface LinkKata {
  readonly base: string;
  readonly slimRoot: string;
  readonly dir: string;
  readonly cwd: string;
}

// A template folder holding copyTemplate's marker and one file, with a not yet created run folder.
function linkKata(name: string): LinkKata {
  const base = `${root}/links-${name}`;
  const slimRoot = `${base}/slim`;
  const dir = `${slimRoot}/templates/kata`;
  put(`${dir}/.git/template.json`, '{}\n');
  put(`${dir}/src/a.txt`, 'a\n');

  return { base, slimRoot, dir, cwd: `${slimRoot}/runs/run` };
}

// False once the test is skipped because this system refuses to create the link.
function linkOrSkip(t: TestContext, target: string, path: string, type: 'junction' | 'file'): boolean {
  mkdirSync(join(path, '..'), { recursive: true });

  try {
    symlinkSync(target, path, type);
  } catch (error) {
    if (!errorMessage(error).startsWith('EPERM:')) {
      throw error;
    }

    t.skip(`this system refuses to create a ${type} link (EPERM)`);

    return false;
  }

  return true;
}

test('copyTemplate refuses a run folder holding one entry', () => {
  const k = linkKata('one-entry');
  put(`${k.cwd}/x.txt`, 'x\n');

  assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: `${k.cwd} is not empty; a run starts in an empty folder` });
});

test('copyTemplate copies a nested linked folder as real files', (t) => {
  const k = linkKata('nested');
  put(`${k.dir}/vendor/shared/shared.txt`, 'shared\n');

  if (linkOrSkip(t, `${k.dir}/vendor/shared`, `${k.dir}/node_modules/linked`, 'junction')) {
    copyTemplate(k.dir, k.cwd, k.slimRoot);

    assert.deepEqual([lstatSync(`${k.cwd}/node_modules/linked`).isSymbolicLink(), readFileSync(`${k.cwd}/node_modules/linked/shared.txt`, 'utf8')], [false, 'shared\n']);
  }
});

function outsideMessage(k: LinkKata, link: string): string {
  return `${link} links to ${readlinkSync(`${k.dir}/${link}`)}, outside the template ${k.dir}; refusing to copy it`;
}

test('copyTemplate refuses a link to a folder outside the template and copies nothing', (t) => {
  const k = linkKata('outside');
  put(`${k.base}/outside/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.base}/outside`, `${k.dir}/out`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'out') });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate refuses a link to a file outside the template', (t) => {
  const k = linkKata('outside-file');
  put(`${k.base}/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.base}/secret.txt`, `${k.dir}/secret.txt`, 'file')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'secret.txt') });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate refuses a link that does not resolve and copies nothing', (t) => {
  const k = linkKata('dangling');

  if (linkOrSkip(t, `${k.base}/nowhere`, `${k.dir}/gone`, 'junction')) {
    const message = `gone links to ${readlinkSync(`${k.dir}/gone`)}, which does not resolve; refusing to copy it`;

    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate refuses a link to a sibling folder whose name starts with the template folder name', (t) => {
  const k = linkKata('sibling');
  put(`${k.dir}-evil/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.dir}-evil`, `${k.dir}/evil`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'evil') });
  }
});

test('copyTemplate refuses an outside link two real folders deep', (t) => {
  const k = linkKata('deep');
  put(`${k.base}/outside/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.base}/outside`, `${k.dir}/src/deep/out`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'src/deep/out') });
  }
});

test('copyTemplate names an outside link by its real path, not through an inside link to its folder', (t) => {
  const k = linkKata('through');
  put(`${k.base}/outside/secret.txt`, 'secret\n');

  if (linkOrSkip(t, `${k.base}/outside`, `${k.dir}/real/out`, 'junction') && linkOrSkip(t, `${k.dir}/real`, `${k.dir}/in`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: outsideMessage(k, 'real/out') });
  }
});

function loopMessage(k: LinkKata, link: string): string {
  return `${link} links to ${readlinkSync(`${k.dir}/${link}`)}, a folder the copy is already inside; refusing to copy it`;
}

test('copyTemplate refuses two links that lead into each other, and copies nothing', (t) => {
  const k = linkKata('loop-pair');
  put(`${k.dir}/pkgs/a/index.txt`, 'a\n');

  if (linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/node_modules/a`, 'junction') && linkOrSkip(t, `${k.dir}/node_modules`, `${k.dir}/pkgs/a/node_modules/c`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: loopMessage(k, 'node_modules/a/node_modules/c') });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate refuses a link back to a folder the copy entered through another link', (t) => {
  const k = linkKata('loop-entered');
  put(`${k.dir}/pkgs/a/index.txt`, 'a\n');

  if (linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/node_modules/a`, 'junction') && linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/pkgs/a/up`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: loopMessage(k, 'node_modules/a/up') });
  }
});

test('copyTemplate copies two links to one folder, and a link to a file, as real copies', (t) => {
  const k = linkKata('loop-shared');
  put(`${k.dir}/pkgs/a/index.txt`, 'a\n');

  if (
    linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/node_modules/a`, 'junction') &&
    linkOrSkip(t, `${k.dir}/pkgs/a`, `${k.dir}/node_modules/b`, 'junction') &&
    linkOrSkip(t, `${k.dir}/src/a.txt`, `${k.dir}/pkgs/a/a.txt`, 'file')
  ) {
    copyTemplate(k.dir, k.cwd, k.slimRoot);

    assert.deepEqual(
      [readFileSync(`${k.cwd}/node_modules/a/index.txt`, 'utf8'), readFileSync(`${k.cwd}/node_modules/b/a.txt`, 'utf8')],
      ['a\n', 'a\n'],
    );
  }
});

muirTestFor([
  { what: 'the template folder itself', link: 'root', target: '' },
  { what: 'the folder it sits in', link: 'src/again', target: 'src' },
  { what: 'a folder two levels above it', link: 'src/deep/up', target: 'src' },
] as const)('copyTemplate refuses a link to $what, which the copy would follow without end, and copies nothing', ({ link, target }, t) => {
  const k = linkKata(`loop-${link.replaceAll('/', '-')}`);

  if (linkOrSkip(t, join(k.dir, target), `${k.dir}/${link}`, 'junction')) {
    assert.throws(() => copyTemplate(k.dir, k.cwd, k.slimRoot), { message: loopMessage(k, link) });
    assert.equal(existsSync(k.cwd), false);
  }
});

test('copyTemplate copies a link to a folder beside its own whose name starts with that folder name', (t) => {
  const k = linkKata('loop-prefix');
  put(`${k.dir}/sr/b.txt`, 'b\n');

  if (linkOrSkip(t, `${k.dir}/sr`, `${k.dir}/src/near`, 'junction')) {
    copyTemplate(k.dir, k.cwd, k.slimRoot);

    assert.equal(readFileSync(`${k.cwd}/src/near/b.txt`, 'utf8'), 'b\n');
  }
});
