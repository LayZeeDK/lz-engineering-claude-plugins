// Slim run folders: the guard that keeps every delete and fill below the runs root, and the copy of a built template
// into a fresh run folder, refused when a link in the template would let the copy leave it or loop. Repository-only;
// nothing here ships with the plugin.
import { cpSync, existsSync, readdirSync, readlinkSync, realpathSync, statSync } from 'node:fs';
import { join, posix, sep } from 'node:path';
import { forwardSlashes } from './run-set.ts';
import { markerOf } from './templates.ts';

// The harness deletes and fills only folders it made below its runs root; anything else is refused.
export function assertBelowRuns(slimRoot: string, cwd: string, verb: 'delete' | 'fill' | 'resume in'): void {
  const runsRoot = `${forwardSlashes(slimRoot)}/runs/`;

  if (!forwardSlashes(cwd).startsWith(runsRoot)) {
    throw new Error(`${cwd} is not below ${runsRoot}; refusing to ${verb} it`);
  }
}

function realPathOf(path: string): string | null {
  try {
    return realpathSync.native(path);
  } catch {
    return null;
  }
}

// Both sides go through realpathSync.native: plain realpathSync keeps a Windows 8.3 short path that .native expands.
function assertLinkInside(dir: string, root: string, link: string): void {
  const path = join(dir, link);
  const target = readlinkSync(path);
  const resolved = realPathOf(path);

  if (resolved === null) {
    throw new Error(`${link} links to ${target}, which does not resolve; refusing to copy it`);
  }

  if (resolved !== root && !resolved.startsWith(`${root}${sep}`)) {
    throw new Error(`${link} links to ${target}, outside the template ${dir}; refusing to copy it`);
  }
}

// Walks the template as cpSync with dereference copies it, into linked folders too, once every link is known to
// resolve inside it. No link may lead back to a folder the copy is already inside (by real path), whether that folder
// holds the link or is reached through other links: cpSync would copy it into itself until the path is too long. A
// loop is refused at the first link that closes it, so the walk ends.
function assertNoLinkLoop(dir: string): void {
  const visit = (folder: string, real: string, inside: ReadonlySet<string>): void => {
    readdirSync(join(dir, folder), { withFileTypes: true }).forEach((entry) => {
      const relative = posix.join(folder, entry.name);

      if (entry.isSymbolicLink()) {
        const resolved = realpathSync.native(join(dir, relative));

        if (inside.has(resolved)) {
          throw new Error(`${relative} links to ${readlinkSync(join(dir, relative))}, a folder the copy is already inside; refusing to copy it`);
        }

        if (statSync(resolved).isDirectory()) {
          visit(relative, resolved, new Set([...inside, resolved]));
        }
      } else if (entry.isDirectory()) {
        const child = `${real}${sep}${entry.name}`;
        visit(relative, child, new Set([...inside, child]));
      }
    });
  };
  const root = realpathSync.native(dir);

  visit('', root, new Set([root]));
}

// Every link in the template must resolve below the template folder, and none may make the copy loop. The first walk
// enters only real folders, never a link, so it names each link by its real path.
function assertLinksInside(dir: string): void {
  const root = realpathSync.native(dir);
  const visit = (folder: string): void => {
    readdirSync(join(dir, folder), { withFileTypes: true }).forEach((entry) => {
      const relative = posix.join(folder, entry.name);

      if (entry.isSymbolicLink()) {
        assertLinkInside(dir, root, relative);
      } else if (entry.isDirectory()) {
        visit(relative);
      }
    });
  };

  visit('');
  assertNoLinkLoop(dir);
}

// A real copy of every file, with links inside the template followed, so a run's node_modules goes with its run
// folder. A link outside the template, back to a folder the copy is already inside, or one that does not resolve, is
// refused before anything is copied, so the session can reach neither the template, the clone, nor anything outside them.
export function copyTemplate(dir: string, cwd: string, slimRoot: string): void {
  assertBelowRuns(slimRoot, cwd, 'fill');

  if (existsSync(cwd) && readdirSync(cwd).length > 0) {
    throw new Error(`${cwd} is not empty; a run starts in an empty folder`);
  }

  if (!existsSync(markerOf(dir))) {
    throw new Error(`${dir} is not a built template`);
  }

  assertLinksInside(dir);
  cpSync(dir, cwd, {
    recursive: true,
    dereference: true,
    // Without a filter, Node.js hands the copy to its native cpSyncCopyDir, which ignores dereference for nested links.
    filter: () => true,
  });
}
