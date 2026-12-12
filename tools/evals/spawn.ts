// Starting a backend's child process: its output logged to files, a timeout that stops it, and a kill that takes the
// processes it started too. Repository-only; nothing here ships with the plugin.
import { spawn, spawnSync, type SpawnSyncOptions } from 'node:child_process';
import { closeSync, mkdirSync, openSync, writeFileSync } from 'node:fs';

export interface Command {
  readonly file: string;
  readonly prefix: readonly string[];
}

// A .ts stand-in (the dry-run stubs) runs under this Node.js; anything else is the program itself.
export function scriptOrBinary(path: string): Command {
  return path.endsWith('.ts') ? { file: process.execPath, prefix: [path] } : { file: path, prefix: [] };
}

// spawnSync's overloads return Buffer or string output by encoding; killTree reads neither, so any one overload fits.
type RunSync = (command: string, args: readonly string[], options: SpawnSyncOptions) => unknown;

export function killTree(
  pid: number | undefined,
  platform: NodeJS.Platform = process.platform,
  run: RunSync = spawnSync,
  kill: typeof process.kill = process.kill,
): void {
  if (pid === undefined) {
    return;
  }

  if (platform === 'win32') {
    run('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true });
  } else {
    kill(-pid, 'SIGKILL');
  }
}

export function detachedFor(timeoutMs: number | undefined, platform: NodeJS.Platform): boolean {
  return timeoutMs !== undefined && platform !== 'win32';
}

export interface Spawned {
  readonly status: number | null;
  readonly timedOut: boolean;
}

// The child's output goes to files in raw/, so a run's evidence stays with the run and the console stays readable. A
// child still running after timeoutMs is stopped and reported as timed out.
export function spawnLogged(command: Command, args: readonly string[], rawDir: string, log: string, timeoutMs?: number): Promise<Spawned> {
  mkdirSync(rawDir, { recursive: true });
  const stdout = openSync(`${rawDir}/${log}.stdout.txt`, 'w');
  const stderr = openSync(`${rawDir}/${log}.stderr.txt`, 'w');

  return new Promise((done) => {
    // With a timeout, its own process group off Windows, so the timeout can stop the processes it started too.
    const child = spawn(command.file, [...command.prefix, ...args], {
      stdio: ['ignore', stdout, stderr],
      // Stryker disable next-line BooleanLiteral: windowsHide only keeps a console window from showing on Windows; no output, status or file changes
      windowsHide: true,
      detached: detachedFor(timeoutMs, process.platform),
    });
    let finished = false;
    let timedOut = false;
    const timer = timeoutMs === undefined
      ? undefined
      : setTimeout(() => {
          timedOut = true;
          killTree(child.pid);
        }, timeoutMs);
    // A spawn error is followed by close, and the files may be closed once only.
    const finish = (status: number | null): void => {
      if (finished) {
        return;
      }

      finished = true;
      clearTimeout(timer);
      closeSync(stdout);
      closeSync(stderr);
      done({ status, timedOut });
    };
    // Stryker disable next-line MuirProteusNodeListenerOnce: a child emits error again only when child.kill or child.send fails, and this code calls neither (killTree stops it by pid)
    child.on('error', (error) => {
      writeFileSync(`${rawDir}/${log}.spawn-error.txt`, `${error.message}\n`);
      finish(null);
    });
    // Stryker disable next-line MuirProteusNodeEventName: the child's stdio are files, not pipes, so close follows exit at once with the same status, and a spawn error settles through the error listener
    child.on('close', (status) => finish(status));
  });
}
