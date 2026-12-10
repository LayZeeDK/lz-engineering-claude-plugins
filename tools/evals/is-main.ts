// Below Node.js 22.18.0 import.meta.main is undefined, which would skip a command-line entry and exit 0.
export function isMain(main: unknown, file: string): boolean {
  if (typeof main !== 'boolean') {
    throw new Error(`${file} needs Node.js >= 22.18.0 (import.meta.main)`);
  }

  return main;
}
