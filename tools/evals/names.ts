// Run sets recorded before the rename name suites and cases by the old skill names. The eval CLI reads them through
// this table and never rewrites them. Repository-only; nothing here ships with the plugin.
export const renamedSkills: Readonly<Record<string, string>> = {
  'lz-red': 'tddux-red',
  'lz-tpp': 'tddux-tpp',
  'lz-refactor': 'tddux-refactor',
  'lz-tdd-coach': 'tddux-coach',
};

// Replaces each whole token, one bounded by the name's start or a hyphen and by a hyphen or the name's end.
function respell(name: string, table: ReadonlyMap<string, string>): string {
  const tokens = new RegExp(`(?<=^|-)(?:${[...table.keys()].join('|')})(?=-|$)`, 'g');

  return name.replaceAll(tokens, (token) => table.get(token) ?? token);
}

const toCurrent = new Map(Object.entries(renamedSkills));
const toOld = new Map(Object.entries(renamedSkills).map(([old, current]) => [current, old]));

// A suite or case name with each old skill token replaced by its tddux name.
export function currentName(name: string): string {
  return respell(name, toCurrent);
}

// The spelling a run set recorded before the rename used for a current suite or case name.
export function oldName(name: string): string {
  return respell(name, toOld);
}
