// The --report summary over captured runs, with Pass@k and Pass^k on skill-firing.
import fs from 'node:fs';
import path from 'node:path';

import { skillFlag } from './command.ts';
import type { Meta } from './command.ts';
import { isRecord, readJson } from './suite.ts';

// C(n, r) as an exact-ish float (small n here).
export function comb(n: number, r: number): number {
  if (r < 0 || r > n) {
    return 0;
  }

  const k = Math.min(r, n - r);
  const steps = Array.from({ length: Math.ceil(k) }, (_, i) => i);
  const num = steps.reduce((product, i) => product * (n - i), 1);
  const den = steps.reduce((product, i) => product * (i + 1), 1);

  return num / den;
}

// Pass@k (optimistic): prob >=1 of k sampled runs "passes". Pass^k (conservative): all k pass.
// n = total runs, c = passing runs. Returns null when k > n.
export function passAtK(n: number, c: number, k: number): number | null {
  return k > n ? null : 1 - comb(n - c, k) / comb(n, k);
}

export function passHatK(n: number, c: number, k: number): number | null {
  return k > n ? null : comb(c, k) / comb(n, k);
}

const pct = (v: number | null): string => (v === null ? '  -  ' : v.toFixed(2));

function readMetas(dir: string): Meta[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((ent): Meta[] => {
    const full = path.join(dir, ent.name);

    if (ent.isDirectory()) {
      return readMetas(full);
    }

    if (ent.name !== 'meta.json') {
      return [];
    }

    const value: unknown = readJson(full);

    return [isRecord(value) ? value : {}];
  });
}

export function report(resultsRoot: string): void {
  if (!fs.existsSync(resultsRoot)) {
    console.log('no results/ dir yet -- nothing to report');

    return;
  }

  const sortKey = (m: Meta): string => `${String(m['mode'])}${String(m['arm'])}${String(m['prompt_id'])}${String(m['run_idx'] || 0)}`;
  const metas = readMetas(resultsRoot).sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  console.log('\n=== captured runs ===');

  metas.forEach((m) => {
    // Stryker disable next-line MuirProteusJsNumericLiteral: any fallback between -500 and 500 rounds to 0 seconds below
    const elapsedMs = Number(m['elapsed_ms'] || 0);

    console.log(
      `${String(m['mode']).padEnd(9)} ${String(m['arm']).padEnd(10)} ${String(m['prompt_id'])} run-${String(m['run_idx'] || 1)} ${String(m['target'] || '').padEnd(3)} ` +
        `exit ${String(m['exit_code'])}  ${String(Math.round(elapsedMs / 1000)).padStart(4)}s  ${String(m['answer_chars'])} chars  ${skillFlag(m)}`,
    );
  });

  // Skill-fire reliability per (mode, arm, prompt). "fired" = a tddux skill was invoked (the
  // deterministic, gradeable signal). Answer-quality grading stays qualitative (read answer.md).
  const groups = new Map<string, Meta[]>();

  metas.forEach((m) => {
    const key = `${String(m['mode'])}|${String(m['arm'])}|${String(m['prompt_id'])}`;
    const group = groups.get(key) ?? [];

    group.push(m);
    groups.set(key, group);
  });

  console.log('\n=== skill-fire reliability (fired = any tddux skill invoked) ===');
  console.log('mode/arm/prompt          n  fired  pass@1  pass@3  pass^3   skills');
  const pooled = new Map<string, { n: number; c: number }>();

  [...groups.entries()].sort().forEach(([key, runs]) => {
    const [mode, arm, pid] = key.split('|');
    const n = runs.length;
    const c = runs.filter((m) => m['used_refactor'] || m['used_tpp']).length;
    const skills =
      [...new Set(runs.flatMap((m) => [m['used_refactor'] ? 'tddux-refactor' : null, m['used_tpp'] ? 'tddux-tpp' : null]).filter(Boolean))].join('+') ||
      '-';
    console.log(
      `${`${String(mode)}/${String(arm)}/${String(pid)}`.padEnd(24)} ${n}  ${String(c).padStart(2)}/${n}   ${pct(passAtK(n, c, 1))}   ${pct(passAtK(n, c, 3))}   ${pct(passHatK(n, c, 3))}   ${skills}`,
    );
    const pk = `${String(mode)}|${String(arm)}`;
    const agg = pooled.get(pk) ?? { n: 0, c: 0 };

    agg.n += n;
    agg.c += c;
    pooled.set(pk, agg);
  });

  console.log('\n=== overall (pooled across prompts) ===');

  [...pooled.entries()].sort().forEach(([pk, { n, c }]) => {
    console.log(`${pk.replace('|', '/').padEnd(24)} ${n}  ${String(c).padStart(2)}/${n}   pass@1 ${pct(passAtK(n, c, 1))}`);
  });

  console.log(`\n${metas.length} runs captured. (Pass@k on skill-firing; grade answer quality by reading answer.md vs targets.json.)`);
}
