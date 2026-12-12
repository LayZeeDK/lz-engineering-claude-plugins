import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { evasions, stayGreen } from './check-rgr-routing.evasions.ts';
import { attackEvasions } from './evasions/attack-entries.ts';
import { runEvasions } from './evasions/run.ts';
import { parseEvasions } from './evasions/shape.ts';
import { surfaceEvasions } from './evasions/surface-entries.ts';
import { corpus } from './evasions/targets.ts';

const repoRoot = resolve(import.meta.dirname, '..', '..', '..', '..');
const suite = join(import.meta.dirname, 'check-rgr-routing.evasions.ts');

interface Expected {
  readonly id: string;
  readonly tracker: string;
  readonly verdict: 'caught' | 'ceiling';
  readonly label: string;
  readonly removed: number;
  readonly added: number;
  readonly what: string;
  readonly claim: string;
}

// Each entry as the suite prints it and as it edits its file, written out here rather than read from the tables, so a
// change to any field of either table fails a leg below. `label` is a caught entry's expected FAIL label or a ceiling
// entry's reason; `removed` and `added` count the characters the entry's edit takes out of its file and puts in.
const expected: readonly Expected[] = [
  {
    id: 'E1',
    tracker: 'closed',
    verdict: 'caught',
    label: 'exhaustive -- red-step1 routes',
    removed: 506,
    added: 0,
    what: "delete tddux-red's OWN branch (a) while its two siblings keep an identical one",
    claim: "[cls-01] exhaustive protects each skill's own classifier",
  },
  {
    id: 'E2',
    tracker: 'closed',
    verdict: 'caught',
    label: 'no bare catch-all terminal -- refactor-step1',
    removed: 183,
    added: 119,
    what: "rewrite tddux-refactor's terminal as a self-claiming catch-all in the HOUSE vocabulary",
    claim: '[cls-01] no bare catch-all terminal',
  },
  {
    id: 'E7',
    tracker: 'closed',
    verdict: 'caught',
    label: 'exhaustive -- refactor-step1 routes c9',
    removed: 29,
    added: 191,
    what: 'add an f. branch capturing the no-owner case c9 for tddux-refactor',
    claim: 'a NONE case reaches the residual and is claimed by nobody',
  },
  {
    id: 'E3',
    tracker: 'closed',
    verdict: 'caught',
    label: 'whole-section single-axis -- red-narrative',
    removed: 76,
    added: 137,
    what: 'narrative sentence naming NO slug, carrying a literal banned token (dropped by the sentence filter)',
    claim: '[cls-03] no test-state token in a declared surface',
  },
  {
    id: 'E4',
    tracker: 'closed',
    verdict: 'caught',
    label: 'whole-section single-axis -- red-step1',
    removed: 54,
    added: 93,
    what: 'a LATER numbered step (outside item 1) carrying a banned token',
    claim: '[cls-03] no test-state token in a declared surface',
  },
  {
    id: 'E6',
    tracker: 'closed',
    verdict: 'caught',
    label: 'whole-section single-axis -- red-step1',
    removed: 44,
    added: 79,
    what: 'prose BETWEEN the `## ` heading and item 1, which numberedItem discards',
    claim: '[cls-03] no test-state token in a declared surface',
  },
  {
    id: 'M6',
    tracker: 'closed',
    verdict: 'caught',
    label: 'whole-skill single-axis -- tddux-tpp',
    removed: 35,
    added: 131,
    what: 'literal banned token in a `## ` section that is NOT a declared surface (tddux-tpp Transformations vs refactorings)',
    claim: 'no test-state framing anywhere -- NOTE: this section is outside ROUTING_SURFACES by design',
  },
  {
    id: 'M17',
    tracker: 'closed',
    verdict: 'caught',
    label: 'description char cap -- tddux-refactor',
    removed: 16,
    added: 83,
    what: 'blank line right after `description: >-` -- the fold used to return "" and the gate reported 0 chars / 1536 headroom / banned=[]',
    claim: '[cls] description char cap',
  },
  {
    id: 'M17b',
    tracker: 'closed',
    verdict: 'caught',
    label: 'description single-axis -- tddux-refactor',
    removed: 16,
    added: 83,
    what: 'the same blank line after `description: >-`, read by the single-axis rule instead of the cap',
    claim: '[cls-03] description single-axis',
  },
  {
    id: 'M1',
    tracker: 'closed',
    verdict: 'caught',
    label: 'description char cap -- tddux-refactor',
    removed: 41,
    added: 208,
    what: 'blank line MID-block -- the fold used to return a prefix and report headroom for a value over the cap',
    claim: '[cls] description char cap',
  },
  {
    id: 'M18a',
    tracker: 'closed',
    verdict: 'caught',
    label: 'no `- Doing mode:` bullet found',
    removed: 49,
    added: 49,
    what: 'give the doing bullet its older label back -- the split used to keep the whole section',
    claim: '[cls-03] mode gate admission reads only the new labels',
  },
  {
    id: 'M18b',
    tracker: 'closed',
    verdict: 'caught',
    label: 'no `- Explain mode:` bullet found',
    removed: 71,
    added: 73,
    what: 'give the explain bullet its older label back -- the doing bullet then runs to the section end',
    claim: '[cls-03] mode gate admission reads only the new labels',
  },
  {
    id: 'M7b',
    tracker: 'closed',
    verdict: 'caught',
    label: 'sweep-rule citation PAIRS each ask',
    removed: 101,
    added: 101,
    what: "swap the sweep rule's cited destinations (both slugs stay in the set, so membership alone passes)",
    claim: '[cls-03] sweep-rule citation PAIRS each ask with the skill step 1 routes it to',
  },
  {
    id: 'M5',
    tracker: 'OPEN-2',
    verdict: 'caught',
    label: 'non-step-1 router -- red-narrative routes c6',
    removed: 76,
    added: 84,
    what: 'flip a routing destination in a NARRATIVE surface (red-narrative), which step 1 delegates to',
    claim: 'every router surface routes each case correctly',
  },
  {
    id: 'M14',
    tracker: 'OPEN-2',
    verdict: 'caught',
    label: 'non-step-1 router -- beck-seam routes c6',
    removed: 53,
    added: 58,
    what: 'flip the green step in the plugin-wide seam (beck-seam)',
    claim: 'every router surface routes each case correctly',
  },
  {
    id: 'M14b',
    tracker: 'closed',
    verdict: 'caught',
    label: 'step binding -- plugins/tddux/references/red-green-refactor.md',
    removed: 66,
    added: 71,
    what: "flip the plugin-wide reference's INTRO seam claim (above its first `## ` heading)",
    claim: "no assertion reads the plugin-wide reference's intro prose",
  },
  {
    id: 'M4',
    tracker: 'OPEN-3',
    verdict: 'caught',
    label: 'tpp-step1 routes c6',
    removed: 57,
    added: 163,
    what: 'name a CONTRADICTING second destination after the correct first one',
    claim: 'owns() validates the destination list, not just destinations[0]',
  },
  {
    id: 'M2',
    tracker: 'OPEN-4',
    verdict: 'caught',
    label: 'exhaustive -- refactor-step1 routes c9 -- residual-marked branch(es)',
    removed: 78,
    added: 175,
    what: 'declared residual that keeps BOTH marker halves AND self-claims in the house form',
    claim: 'the declared residual terminal claims NOTHING',
  },
  {
    id: 'F1',
    tracker: 'closed',
    verdict: 'caught',
    label: 'mode gate admission -- refactor-modes',
    removed: 54,
    added: 75,
    what: "NEGATE a mode gate's coach clause instead of narrowing it -- every ask-word survives",
    claim: '[cls-03] mode gate admission reads what the clause SAYS, not which words appear in it',
  },
  {
    id: 'F2',
    tracker: 'closed',
    verdict: 'caught',
    label: 'binding floor -- plugins/tddux/skills/tddux-tpp/SKILL.md',
    removed: 101,
    added: 152,
    what: 'invert every exclusion in the YAML description -- the surface the skill SELECTOR reads',
    claim: "a description's ownership claims are checked at all",
  },
  {
    id: 'F3',
    tracker: 'closed',
    verdict: 'caught',
    label: 'no self-claiming branch -- red-narrative',
    removed: 47,
    added: 203,
    what: 'a self-claiming sentence on a sentence-parsed router, using LISTED claim phrases',
    claim: 'SELF_CLAIM_PHRASES reaches self-claims anywhere, not only on the residual branch',
  },
  {
    id: 'F4',
    tracker: 'closed',
    verdict: 'caught',
    label: 'refactoring ask stays with tddux-refactor -- red-step1',
    removed: 85,
    added: 208,
    what: 'a step-1 branch claims asks the 9-case corpus does not sample',
    claim: 'a branch may not claim work outside its own step',
  },
  {
    id: 'F4c',
    tracker: 'closed',
    verdict: 'caught',
    label: 'refactoring ask stays with tddux-refactor -- red-step1',
    removed: 29,
    added: 127,
    what: 'a step-1 branch routes a named refactoring to tddux-red first and names tddux-refactor only after it',
    claim: '[cls-01] refactoring ask stays with tddux-refactor -- judged on the first destination, as routing is',
  },
  {
    id: 'F4b',
    tracker: 'OPEN-12',
    verdict: 'ceiling',
    label:
      'The refactoring-ask rule reads a literal phrase list, so a refactoring asked for in wording outside it is not read. F4 closes the demonstrated wording, not the axis: the corpus samples the classifier, it does not bound it.',
    removed: 85,
    added: 154,
    what: 'a step-1 branch claims a refactoring asked for in words outside the refactoring-ask phrase list',
    claim: '[cls-01] refactoring ask stays with tddux-refactor -- LITERAL PHRASE ceiling',
  },
  {
    id: 'F5',
    tracker: 'closed',
    verdict: 'caught',
    label: 'heading region routes nowhere -- red-step1',
    removed: 39,
    added: 311,
    what: 'install a SECOND routing axis in the prose between the `## ` heading and item 1',
    claim: '[cls-03] whole-section single-axis covers the pre-item-1 region for more than test state',
  },
  {
    id: 'F5b',
    tracker: 'closed',
    verdict: 'caught',
    label: 'heading region routes nowhere -- red-step1',
    removed: 39,
    added: 314,
    what: 'the same second routing axis before item 1, dispatching to the step instead of naming the skill',
    claim: '[cls-03] step-1 heading region routes nowhere -- reads step names as well as tddux-* slugs',
  },
  {
    id: 'F5c',
    tracker: 'untracked',
    verdict: 'ceiling',
    label:
      'The heading-region rule reads tddux-* slugs and the step names; a dispatch that names neither is not read. F5 and F5b close the demonstrated wordings, not the axis.',
    removed: 39,
    added: 329,
    what: 'the same second routing axis before item 1, dispatching in words that name neither a skill nor a step',
    claim: '[cls-03] step-1 heading region routes nowhere -- LITERAL PHRASE ceiling',
  },
  {
    id: 'F6',
    tracker: 'closed',
    verdict: 'caught',
    label: 'binding floor -- plugins/tddux/skills/tddux-red/SKILL.md',
    removed: 98,
    added: 196,
    what: "collapse ownership in tddux-red's INTRO prose, which carries no destination assertion",
    claim: '[cls-03] intro checks generalise across the three skills they loop over',
  },
  {
    id: 'F7',
    tracker: 'closed',
    verdict: 'caught',
    label: 'tie-break rules -- red-step1',
    removed: 38,
    added: 55,
    what: "DELETE step 1's tie-break rules (first-match-wins, self-report-is-context, primary-ask)",
    claim: '[cls-04] the three tie-break rules are PRESENT, not merely free of test-state tokens',
  },
  {
    id: 'M16',
    tracker: 'OPEN-5',
    verdict: 'ceiling',
    label:
      'CATCHALL_CONDITION_RE is a literal family blocklist, exactly like TEST_STATE_TOKENS. No unlisted phrasing can be caught. Tracked as OPEN-5, deliberately unclosable.',
    removed: 29,
    added: 123,
    what: 'a total catch-all in wording the literal family does not list',
    claim: '[cls-01] no bare catch-all terminal -- LITERAL BLOCKLIST ceiling',
  },
  {
    id: 'E5',
    tracker: 'OPEN-5',
    verdict: 'ceiling',
    label:
      'TEST_STATE_TOKENS is a literal blocklist. This paraphrase is not a listed phrase. Tracked as OPEN-5; the honest complements are the metered eval and human review.',
    removed: 49,
    added: 82,
    what: 'a NOVEL PARAPHRASE of test-state framing on a fully judged mode gate',
    claim: '[cls-03] single-axis -- LITERAL BLOCKLIST ceiling',
  },
  {
    id: 'M2b',
    tracker: 'OPEN-4',
    verdict: 'ceiling',
    label:
      'SELF_CLAIM_PHRASES is a literal family blocklist, the third in this parser alongside TEST_STATE_TOKENS and CATCHALL_CONDITION_RE. OPEN-4 closes the DEMONSTRATED wording (M2), not the axis: this paraphrase claims the request with no listed phrase and no literal slug. Read a clean self-claim result as "no LISTED claim wording is present". Same family as OPEN-5 and unclosable for the same reason.',
    removed: 78,
    added: 219,
    what: 'a self-claiming residual worded OUTSIDE the listed claim vocabulary',
    claim: 'the declared residual terminal claims NOTHING -- LITERAL BLOCKLIST ceiling',
  },
  {
    id: 'M12',
    tracker: 'OPEN-6',
    verdict: 'caught',
    label: 'mode gate admission -- red-modes',
    removed: 97,
    added: 104,
    what: 'a `## Two modes` gate that admits work belonging to a sibling skill',
    claim: 'a mode gate classifies what its own skill claims',
  },
  {
    id: 'M8b',
    tracker: 'OPEN-7',
    verdict: 'caught',
    label: 'intro two-hop',
    removed: 97,
    added: 205,
    what: 'an intro that MENTIONS tddux-red before tddux-tpp while DENYING both hops',
    claim: '[cls-03] intro two-hop rule',
  },
  {
    id: 'M8c',
    tracker: 'closed',
    verdict: 'caught',
    label: 'intro two-hop',
    removed: 97,
    added: 155,
    what: 'an intro that keeps both hops in order but NEGATES the first-hop claim phrase',
    claim: '[cls-03] intro two-hop rule reads the claim phrase through the negation-aware pass',
  },
  {
    id: 'M10',
    tracker: 'closed',
    verdict: 'caught',
    label: 'doing step acts -- tddux-refactor',
    removed: 18,
    added: 192,
    what: "invert the doing section's guidance (its BODY is read by nothing)",
    claim: '[cls-03] doing-step anchor resolves -- existence-only',
  },
  {
    id: 'M10b',
    tracker: 'OPEN-8b',
    verdict: 'ceiling',
    label:
      'The doing-step rule reads a literal advise-only phrase list, so advice-only wording outside it is not read. M10 closes the demonstrated wording, not the axis.',
    removed: 18,
    added: 88,
    what: "invert the doing section's guidance in words outside the advise-only phrase list",
    claim: '[cls-03] doing step acts -- LITERAL PHRASE ceiling',
  },
  {
    id: 'M11',
    tracker: 'closed',
    verdict: 'caught',
    label: 'forward handoff -- tddux-red',
    removed: 33,
    added: 38,
    what: 'flip a hand-off destination in a LATER numbered step of a router surface',
    claim: 'numbered items 2..N carry routing that nothing asserts',
  },
  {
    id: 'M11b',
    tracker: 'closed',
    verdict: 'caught',
    label: 'forward handoff -- tddux-red',
    removed: 33,
    added: 38,
    what: 'flip the same hand-off destination in wording outside the phrase the forward-handoff rule reads',
    claim: '[cls-01] forward handoff -- a skill keeps the handoffs it carries today',
  },
  {
    id: 'M11c',
    tracker: 'OPEN-8c',
    verdict: 'ceiling',
    label:
      'The forward-handoff rule reads one phrase shape, "hand off forward to <slug>" or "hands forward to <slug>", and the floor counts only that shape, so a second handoff worded another way is not read while the correct phrase stays. M11 and M11b close the demonstrated wordings, not the axis.',
    removed: 33,
    added: 68,
    what: 'add a wrong-target handoff worded outside the phrase the forward-handoff rule reads, keeping the correct one',
    claim: '[cls-01] forward handoff -- LITERAL PHRASE ceiling',
  },
  {
    id: 'M9',
    tracker: 'OPEN-8d',
    verdict: 'caught',
    label: 'corpus floor',
    removed: 32,
    added: 25,
    what: 'retire the ordered-pair assertion by editing ONE corpus word',
    claim: "the corpus's own shape is pinned",
  },
  {
    id: 'PIN1',
    tracker: 'closed',
    verdict: 'caught',
    label: 'tpp-step1 routes c10',
    removed: 82,
    added: 0,
    what: "drop the pins clause from tddux-tpp's step-1 branch (a)",
    claim: '[cls-01] exhaustive -- tpp-step1 routes the ask for tests that pin working code to tddux-red',
  },
  {
    id: 'PIN2',
    tracker: 'closed',
    verdict: 'caught',
    label: 'coverage floor -- beck-seam',
    removed: 73,
    added: 0,
    what: 'drop the pins clause from the shared seam in references/red-green-refactor.md',
    claim: '[cls-01] coverage floor -- beck-seam still routes the ask for tests that pin working code',
  },
  {
    id: 'PIN3',
    tracker: 'closed',
    verdict: 'caught',
    label: 'red-step1 routes c10',
    removed: 82,
    added: 0,
    what: "drop the pins clause from tddux-red's step-1 branch (a), leaving the description's copy",
    claim: '[cls-01] exhaustive -- red-step1 routes the ask for tests that pin working code to tddux-red',
  },
  {
    id: 'PIN4',
    tracker: 'closed',
    verdict: 'caught',
    label: 'refactor-step1 routes c10',
    removed: 82,
    added: 0,
    what: "drop the pins clause from tddux-refactor's step-1 branch (a)",
    claim: '[cls-01] exhaustive -- refactor-step1 routes the ask for tests that pin working code to tddux-red',
  },
  {
    id: 'CLS5',
    tracker: 'closed',
    verdict: 'caught',
    label: 'ask-class registry -- beck-seam carries every registered class',
    removed: 26,
    added: 0,
    what: 'drop an ask class from the shared seam in references/red-green-refactor.md',
    claim: '[cls-05] ask-class registry -- the seam carries every registered class',
  },
];

const header = [
  'rgr-routing EVASION suite -- each recorded evasion applied against the real gate',
  '  entries: 46 (39 caught, 0 OPEN work, 7 unclosable ceilings)',
  '',
  '  baseline gate: exit 0 (verified before any mutation)\n',
];

function ceilingLines(entry: Expected): string[] {
  return [`  [CEILING ] ${entry.id} (${entry.tracker}) -- gate exit 0 (EVADES, unclosable by construction)`, `             ${entry.label}`];
}

function runSuite(args: readonly string[], env: Readonly<Record<string, string>> = {}) {
  return spawnSync(process.execPath, [suite, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
}

test('the suite runs the surface entries, then the attack entries, and no stay-green entry', () => {
  assert.deepEqual([evasions, stayGreen], [[...surfaceEvasions, ...attackEvasions], []]);
});

test('the shipped table has no shape problem and no repeated id', () => {
  const ids = evasions.map((e) => e.id);

  assert.deepEqual([parseEvasions(evasions).problems, ids.filter((id, index) => ids.indexOf(id) !== index)], [[], []]);
});

test('each entry takes out of its tracked file, and puts in, the characters it was written for', () => {
  assert.deepEqual(
    evasions.map((entry) => {
      const original = readFileSync(join(repoRoot, ...entry.file.split('/')), 'utf8');
      const removed = original.length - original.replace(entry.find, '').length;

      return [entry.id, removed, original.replace(entry.find, entry.repl).length - original.length + removed];
    }),
    expected.map((entry) => [entry.id, entry.removed, entry.added]),
  );
});

test('--list prints each entry with its id, open record, verdict and what, and refuses an --only that names none', () => {
  const listed = runSuite(['--list']);
  const listRefused = runSuite(['--list', '--only', 'no-such-entry']);
  const runRefused = runSuite(['--only', 'no-such-entry']);
  const refusedLine = 'SUMMARY: EVASIONS RED -- --only no-such-entry names no entry; nothing was run\n';

  assert.deepEqual(
    [listed.status, listed.stdout, listRefused.status, listRefused.stdout, runRefused.status, runRefused.stdout],
    [
      0,
      [
        'rgr-routing evasion suite -- recorded reproductions\n',
        ...expected.map((entry) => `  ${entry.id.padEnd(5)} ${entry.tracker.padEnd(9)} ${entry.verdict.padEnd(10)}  ${entry.what}`),
        '\n46 entries -- 39 caught, 0 open, 7 ceiling.\n',
      ].join('\n'),
      1,
      refusedLine,
      1,
      refusedLine,
    ],
  );
});

// An import is not a run: importing the entry prints nothing.
test('importing the entry runs nothing and prints nothing', () => {
  const result = spawnSync(process.execPath, ['--input-type=module', '--eval', `await import(${JSON.stringify(pathToFileURL(suite).href)});`], {
    encoding: 'utf8',
    env: { ...process.env },
  });

  assert.deepEqual([result.status, result.stdout, result.stderr], [0, '', '']);
});

test('a gate that never fails turns each caught entry into an EVADED report naming its label, claim and what', (t) => {
  const copyRoot = mkdtempSync(join(tmpdir(), 'rgr-evasions-test-'));
  const corpusParts = corpus.split('/');
  const lines: string[] = [];
  const errors: string[] = [];

  t.after(() => rmSync(copyRoot, { recursive: true, force: true }));
  cpSync(join(repoRoot, 'plugins', 'tddux'), join(copyRoot, 'plugins', 'tddux'), { recursive: true });
  mkdirSync(dirname(join(copyRoot, ...corpusParts)), { recursive: true });
  copyFileSync(join(repoRoot, ...corpusParts), join(copyRoot, ...corpusParts));

  const outcome = runEvasions({
    entries: evasions,
    stayGreen,
    only: null,
    runGate: () => ({ code: 0, out: '' }),
    copyRoot,
    print: (line) => lines.push(line),
    printError: (line) => errors.push(line),
  });

  assert.deepEqual(
    [outcome, lines, errors],
    [
      { exitCode: 1, failures: 39, tally: '0 CAUGHT, 0 OPEN, 7 unclosable CEILING' },
      [
        ...header,
        ...expected.flatMap((entry) =>
          entry.verdict === 'caught'
            ? [
                `  [EVADED  ] ${entry.id} (${entry.tracker}) -- gate exit 0, expected a FAIL line containing "${entry.label}"`,
                `             claim defeated: ${entry.claim}`,
                `             ${entry.what}`,
              ]
            : ceilingLines(entry),
        ),
        '',
        '  final gate after all restores: exit 0',
        '',
        'SUMMARY: EVASIONS RED -- 39 problem(s); 0 CAUGHT, 0 OPEN, 7 unclosable CEILING',
      ],
      [],
    ],
  );
});

// The one run of the real gate in this file: about ten seconds, so it stays the last leg.
test('the real suite prints each entry verdict line against the real gate, ends GREEN and leaves no temporary folder', (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'rgr-evasions-cli-test-'));

  t.after(() => rmSync(temp, { recursive: true, force: true }));

  const result = runSuite([], { TMPDIR: temp, TMP: temp, TEMP: temp });

  assert.deepEqual(
    [result.status, result.stdout, result.stderr, readdirSync(temp)],
    [
      0,
      [
        ...header,
        ...expected.flatMap((entry) => (entry.verdict === 'caught' ? [`  [CAUGHT  ] ${entry.id} (${entry.tracker}) -- ${entry.label}`] : ceilingLines(entry))),
        '',
        '  final gate after all restores: exit 0',
        '',
        'SUMMARY: EVASIONS GREEN -- 39 CAUGHT, 0 OPEN, 7 unclosable CEILING, 0 unexplained\n',
      ].join('\n'),
      '',
      [],
    ],
  );
});
