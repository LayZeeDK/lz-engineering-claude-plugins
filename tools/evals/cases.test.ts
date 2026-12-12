import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, test } from 'node:test';

import { evalRepo, evalsRoots, findSuite, listCases, listSuites, readCaseYaml, readFrontmatter, readSuite, treeFiles } from './cases.ts';

const root = mkdtempSync(join(tmpdir(), 'tddux-evals-cases-')).replaceAll('\\', '/');

after(() => rmSync(root, { recursive: true, force: true }));

function put(path: string, text: string): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

function thrown(action: () => unknown): string {
  try {
    action();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }

  return 'no error';
}

test('readFrontmatter reads scalars, quoted strings, numbers, booleans and flow lists', () => {
  const text = [
    '---',
    'tags: [forward, "held out", \'x\']',
    'max_turns: 3',
    'scored: false',
    "input_match: '\"skill\"\\s*:\\s*''tddux-tpp'''",
    'name: plain-value',
    'quoted: "a\\"b"',
    'empty: []',
    '---',
    '',
    'Make the test pass.',
    '',
  ].join('\r\n');

  assert.deepEqual(readFrontmatter(text), {
    data: {
      tags: ['forward', 'held out', 'x'],
      max_turns: 3,
      scored: false,
      input_match: `"skill"\\s*:\\s*'tddux-tpp'`,
      name: 'plain-value',
      quoted: 'a"b',
      empty: [],
    },
    body: 'Make the test pass.\n',
  });
});

test('readFrontmatter gives the whole text as body when there is no frontmatter', () => {
  assert.deepEqual(readFrontmatter('Just a prompt.\n'), { data: {}, body: 'Just a prompt.\n' });
});

test('readFrontmatter throws, naming the line, on YAML the harness cannot read', () => {
  const lines = ['tags:\n  - a', 'nested:\n  key: value', 'x: |', "x: 'open", 'x: a: b', 'x: {a: 1}', '- a'];

  assert.deepEqual(
    lines.map((line) => {
      try {
        readFrontmatter(`---\n${line}\n---\nbody\n`);

        return 'read';
      } catch (error) {
        return error instanceof Error && error.message.includes('frontmatter') ? 'refused' : 'other';
      }
    }),
    lines.map(() => 'refused'),
  );
  assert.throws(() => readFrontmatter('---\ntags: [a]\n'), /no closing/);
});

test('readSuite fills defaults and refuses unknown keys and bad values', () => {
  put(`${root}/suites/demo/suite.json`, '{"backend":"plugin-eval"}');
  put(`${root}/suites/bad-key/suite.json`, '{"backend":"slim","heavyy":true}');
  put(`${root}/suites/bad-backend/suite.json`, '{"backend":"other"}');
  put(`${root}/suites/bad-timeout/suite.json`, '{"backend":"slim","timeoutMinutes":0}');

  assert.deepEqual(readSuite(`${root}/suites/demo`), {
    name: 'demo',
    dir: `${root}/suites/demo`,
    backend: 'plugin-eval',
    ablation: 'none',
    allowTools: [],
    scaffold: false,
    heavy: false,
    allow: null,
    timeoutMinutes: 15,
    invokeTwin: null,
    target: null,
    skill: null,
  });
  assert.throws(() => readSuite(`${root}/suites/bad-key`), /unknown keys heavyy/);
  assert.throws(() => readSuite(`${root}/suites/bad-backend`), /backend must be/);
  assert.throws(() => readSuite(`${root}/suites/bad-timeout`), /timeoutMinutes/);

  put(`${root}/suites/kata/suite.json`, '{"backend":"slim","target":"gilded-rose-ts"}');
  put(`${root}/suites/pe-target/suite.json`, '{"backend":"plugin-eval","target":"gilded-rose-ts"}');
  put(`${root}/suites/bad-target/suite.json`, '{"backend":"slim","target":"../kata"}');
  assert.equal(readSuite(`${root}/suites/kata`).target, 'gilded-rose-ts');
  assert.throws(() => readSuite(`${root}/suites/pe-target`), /target has the wrong type/);
  assert.throws(() => readSuite(`${root}/suites/bad-target`), /template name/);
});

test('evalsRoots names both suite roots, and evalRepo honours _TDDUX_INTERNAL_EVAL_REPO', () => {
  assert.deepEqual(evalsRoots('W:/repo'), ['W:/repo/evals/tddux', 'W:/repo/evals/tddux-apply']);
  assert.match(evalRepo({ _TDDUX_INTERNAL_EVAL_REPO: root }), /tddux-evals-cases-/);
  assert.equal(evalRepo({}), resolve(import.meta.dirname, '..', '..').replaceAll('\\', '/'));
});

test('findSuite finds one suite by name and throws on none or two', () => {
  const roots = [`${root}/r1`, `${root}/r2`];
  put(`${root}/r1/only/suite.json`, '{"backend":"plugin-eval"}');
  put(`${root}/r1/twice/suite.json`, '{"backend":"plugin-eval"}');
  put(`${root}/r2/twice/suite.json`, '{"backend":"slim"}');

  assert.equal(findSuite(roots, 'only').name, 'only');
  assert.throws(() => findSuite(roots, 'missing'), /found 0/);
  assert.throws(() => findSuite(roots, 'twice'), /found 2/);
});

test('listSuites gives the suite folders of each evals root that exists, the plain root first, names sorted', () => {
  const both = `${root}/ls-both`;
  put(`${both}/evals/tddux-apply/kata/suite.json`, '{"backend":"slim"}');
  put(`${both}/evals/tddux/zeta/suite.json`, '{"backend":"plugin-eval"}');
  put(`${both}/evals/tddux/alpha/suite.json`, '{"backend":"plugin-eval"}');
  put(`${both}/evals/tddux/no-suite/demo-01/prompt.md`, 'Stray.\n');
  put(`${both}/evals/tddux/notes.md`, 'Not a folder.\n');

  assert.deepEqual(listSuites(both), [
    `${both}/evals/tddux/alpha`,
    `${both}/evals/tddux/zeta`,
    `${both}/evals/tddux-apply/kata`,
  ]);

  const plainOnly = `${root}/ls-plain`;
  put(`${plainOnly}/evals/tddux/alpha/suite.json`, '{"backend":"plugin-eval"}');

  assert.deepEqual(listSuites(plainOnly), [`${plainOnly}/evals/tddux/alpha`]);

  const applyOnly = `${root}/ls-apply`;
  put(`${applyOnly}/evals/tddux-apply/kata/suite.json`, '{"backend":"slim"}');

  assert.deepEqual(listSuites(applyOnly), [`${applyOnly}/evals/tddux-apply/kata`]);
  assert.deepEqual(listSuites(`${root}/ls-none`), []);
});

test('listCases lists case folders with prompt.md, with their tags, and refuses a name without the suite prefix', () => {
  put(`${root}/l/demo/suite.json`, '{"backend":"plugin-eval"}');
  put(`${root}/l/demo/demo-02/prompt.md`, 'Second.\n');
  put(`${root}/l/demo/demo-01/prompt.md`, '---\ntags: [a, b]\n---\nFirst.\n');
  mkdirSync(`${root}/l/demo/fixtures`, { recursive: true });

  assert.deepEqual(
    listCases(readSuite(`${root}/l/demo`)).map(({ name, tags, body }) => ({ name, tags, body })),
    [
      { name: 'demo-01', tags: ['a', 'b'], body: 'First.\n' },
      { name: 'demo-02', tags: [], body: 'Second.\n' },
    ],
  );

  put(`${root}/l/demo/other-01/prompt.md`, 'Stray.\n');
  assert.throws(() => listCases(readSuite(`${root}/l/demo`)), /must start with demo-/);
});

test('readCaseYaml reads schema_version, name, tags and context.scaffold_script, and names any other line', () => {
  const text = 'schema_version: "1.1"\nname: real-demo\ntags: [real, shape]\ncontext:\n  scaffold_script: checkout.sh\n';

  assert.deepEqual(readCaseYaml(text), {
    schemaVersion: '1.1',
    name: 'real-demo',
    tags: ['real', 'shape'],
    scaffoldScript: 'checkout.sh',
  });
  assert.deepEqual(readCaseYaml('name: bare\n'), { schemaVersion: null, name: 'bare', tags: [], scaffoldScript: null });
  assert.throws(() => readCaseYaml('name: x\ngraders:\n  - a\n'), /line 2 "graders:"/);
  assert.throws(() => readCaseYaml('context:\n  history_file: h.jsonl\n'), /line 2 " {2}history_file: h.jsonl"/);
  assert.throws(() => readCaseYaml('  scaffold_script: s.sh\n'), /line 1/);
  assert.throws(() => readCaseYaml('name: a\nname: b\n'), /line 2/);
  assert.throws(() => readCaseYaml('tags: real\n'), /tags must be a flow list/);
});

test('readFrontmatter reads a closing line right after the opening one, skips blank lines, trims values and drops every blank line before the body', () => {
  assert.deepEqual(readFrontmatter('---\n---\nbody\n'), { data: {}, body: 'body\n' });
  assert.deepEqual(readFrontmatter('---\na: 12 \n\n   \nb: true\nc: 1a\nd: a"\ne: a]\nf: [ ]\n---\n\n\nbody\n'), {
    data: { a: 12, b: true, c: '1a', d: 'a"', e: 'a]', f: [] },
    body: 'body\n',
  });
});

test('readFrontmatter names the line and the reason for each value it cannot read', () => {
  const lines = ["x: 'a'b", "x: 'a'b'", 'x: "a', 'x:', 'x: [a', ' a: 1', 'a:b'];

  assert.deepEqual(
    lines.map((line) => thrown(() => readFrontmatter(`---\n${line}\n---\n`))),
    [
      `frontmatter line ${JSON.stringify("x: 'a'b")} has an unclosed single quote`,
      `frontmatter line ${JSON.stringify("x: 'a'b'")} has an unclosed single quote`,
      `frontmatter line ${JSON.stringify('x: "a')} has a double-quoted value the harness cannot read`,
      'frontmatter line "x:" is YAML the harness cannot read',
      'frontmatter line "x: [a" is YAML the harness cannot read',
      'frontmatter line " a: 1" is not a key: value line',
      'frontmatter line "a:b" is not a key: value line',
    ],
  );
});

test('readCaseYaml reads CRLF text, skips blank lines and trims values', () => {
  assert.deepEqual(readCaseYaml('name: a \r\n   \r\ntags: [x]\r\ncontext:\r\n  scaffold_script: s.sh \r\n'), {
    schemaVersion: null,
    name: 'a',
    tags: ['x'],
    scaffoldScript: 's.sh',
  });
  assert.equal(readCaseYaml('name: a]\n').name, 'a]');
});

test('readCaseYaml names the line of each field it does not read, and the field of each value of the wrong kind', () => {
  const texts = [
    'xname: a',
    'name:x',
    'context: x',
    'context:\n   scaffold_script: s.sh',
    'context:\n  scaffold_script: s.sh\rx',
    'context:\nname: n\n  scaffold_script: s.sh',
    'context:\n  scaffold_script: a.sh\n  scaffold_script: b.sh',
    'name:',
    'tags: [a',
    'name: 1',
  ];

  assert.deepEqual(
    texts.map((text) => thrown(() => readCaseYaml(`${text}\n`))),
    [
      'case.yaml line 1 "xname: a" is not a field the harness reads',
      'case.yaml line 1 "name:x" is not a field the harness reads',
      'case.yaml line 1 "context: x" is not a field the harness reads',
      'case.yaml line 2 "   scaffold_script: s.sh" is not a field the harness reads',
      'case.yaml line 2 "  scaffold_script: s.sh\\rx" is not a field the harness reads',
      'case.yaml line 3 "  scaffold_script: s.sh" is not a field the harness reads',
      'case.yaml line 3 "  scaffold_script: b.sh" is not a field the harness reads',
      'frontmatter line "name:" is YAML the harness cannot read',
      'frontmatter line "tags: [a" is YAML the harness cannot read',
      'case.yaml name must be a string',
    ],
  );
});

test('readSuite reads every key, and names the file and the key of each value it refuses', () => {
  put(
    `${root}/full/full/suite.json`,
    JSON.stringify({
      backend: 'slim',
      ablation: 'with-without',
      allowTools: ['Read'],
      scaffold: true,
      heavy: true,
      allow: 'Bash(npm test)',
      timeoutMinutes: 30,
      invokeTwin: 'full-invoke',
      target: 'kata',
      skill: 'tddux-red',
    }),
  );
  assert.deepEqual(readSuite(`${root}/full/full`), {
    name: 'full',
    dir: `${root}/full/full`,
    backend: 'slim',
    ablation: 'with-without',
    allowTools: ['Read'],
    scaffold: true,
    heavy: true,
    allow: 'Bash(npm test)',
    timeoutMinutes: 30,
    invokeTwin: 'full-invoke',
    target: 'kata',
    skill: 'tddux-red',
  });

  const refused: Record<string, string> = {
    array: '[]',
    keys: '{"backend":"slim","a":1,"b":2}',
    backend: '{"backend":"other"}',
    ablation: '{"backend":"slim","ablation":"x"}',
    tools: '{"backend":"slim","allowTools":"Read"}',
    scaffold: '{"backend":"slim","scaffold":"yes"}',
    heavy: '{"backend":"slim","heavy":"yes"}',
    allow: '{"backend":"slim","allow":1}',
    timeout: '{"backend":"slim","timeoutMinutes":0}',
    twin: '{"backend":"slim","invokeTwin":1}',
    target: '{"backend":"slim","target":1}',
    skill: '{"backend":"slim","skill":1}',
    'skill-name': '{"backend":"slim","skill":"Bad"}',
    Bad: '{"backend":"slim"}',
  };

  for (const [name, text] of Object.entries(refused)) {
    put(`${root}/refused/${name}/suite.json`, text);
  }

  const file = (name: string): string => `${root}/refused/${name}/suite.json`;
  assert.deepEqual(
    Object.keys(refused).map((name) => thrown(() => readSuite(`${root}/refused/${name}`))),
    [
      `${file('array')}: must be a JSON object`,
      `${file('keys')}: unknown keys a, b`,
      `${file('backend')}: backend must be plugin-eval or slim`,
      `${file('ablation')}: ablation must be none or with-without`,
      `${file('tools')}: allowTools must be a list of tool names`,
      `${file('scaffold')}: scaffold has the wrong type or value`,
      `${file('heavy')}: heavy has the wrong type or value`,
      `${file('allow')}: allow has the wrong type or value`,
      `${file('timeout')}: timeoutMinutes has the wrong type or value`,
      `${file('twin')}: invokeTwin has the wrong type or value`,
      `${file('target')}: target must be a string`,
      `${file('skill')}: skill must be a string`,
      `${file('skill-name')}: skill skill name "Bad" must match /^[a-z0-9][a-z0-9-]*$/`,
      'suite name "Bad" must match /^[a-z0-9][a-z0-9-]*$/',
    ],
  );
});

test('evalRepo turns every backslash of _TDDUX_INTERNAL_EVAL_REPO into a slash', () => {
  assert.equal(evalRepo({ _TDDUX_INTERNAL_EVAL_REPO: `${root}\\x` }), `${root}/x`);
});

test('treeFiles lists every file under a folder in path order, skips links, and gives none for a missing folder', () => {
  put(`${root}/t/tree/a/z.txt`, 'z\n');
  put(`${root}/t/tree/a.txt`, 'a\n');
  put(`${root}/t/elsewhere/f.txt`, 'f\n');
  symlinkSync(`${root}/t/elsewhere`, `${root}/t/tree/link`, 'junction');

  assert.deepEqual([treeFiles(`${root}/t`, 'tree'), treeFiles(`${root}/t`, 'missing')], [['tree/a.txt', 'tree/a/z.txt'], []]);
});

test('findSuite names a bad suite name, and both roots when it finds no suite', () => {
  const roots = [`${root}/f1`, `${root}/f2`];

  assert.deepEqual(
    [thrown(() => findSuite(roots, '../x')), thrown(() => findSuite(roots, 'none'))],
    [
      'suite name "../x" must match /^[a-z0-9][a-z0-9-]*$/',
      `suite none: expected one folder with a suite.json under ${root}/f1, ${root}/f2, found 0`,
    ],
  );
});

test('listCases checks case folders in code-unit order, and names the prompt.md it cannot read', () => {
  const suite = (name: string, cases: Record<string, string>): string => {
    put(`${root}/lc/${name}/suite.json`, '{"backend":"plugin-eval"}');

    for (const [folder, prompt] of Object.entries(cases)) {
      put(`${root}/lc/${name}/${folder}/prompt.md`, prompt);
    }

    return thrown(() => listCases(readSuite(`${root}/lc/${name}`)));
  };

  assert.deepEqual(
    [
      // U+E000 sorts before U+10000 by UTF-8 bytes (a Linux listing) and after it by UTF-16 code units (.sort()).
      suite('order', { 'x\u{E000}': 'One.\n', 'x\u{10000}': 'Two.\n' }),
      suite('upper', { 'upper-A': 'One.\n' }),
      suite('open', { 'open-01': '---\ntags: [a]\n' }),
      suite('tag', { 'tag-01': '---\ntags: a\n---\nOne.\n' }),
    ],
    [
      'case x\u{10000} in suite order must start with order-',
      'case name "upper-A" must match /^[a-z0-9][a-z0-9-]*$/',
      `${root}/lc/open/open-01/prompt.md: frontmatter has no closing --- line`,
      `${root}/lc/tag/tag-01/prompt.md: tags must be a list`,
    ],
  );
});
