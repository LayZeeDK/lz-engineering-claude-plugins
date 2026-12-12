import assert from 'node:assert/strict';
import { test } from 'node:test';

import { scaffoldPatterns } from './scaffold-phrases.ts';

function matches(text: string): boolean {
  return scaffoldPatterns.some((pattern) => pattern.test(text));
}

['TODO: write this', 'shown once it exists', 'to be authored later', '## Sources (Placeholder)', 'TBD'].forEach((marker) => {
  test(`the draft marker in "${marker}" matches`, () => {
    assert.equal(matches(marker), true);
  });
});

test('each pattern matches its own marker and no other', () => {
  assert.deepEqual(
    ['TODO', 'once it exists', 'to be authored', 'placeholder', 'TBD'].map((marker) =>
      scaffoldPatterns.map((pattern) => pattern.test(marker)),
    ),
    [
      [true, false, false, false, false],
      [false, true, false, false, false],
      [false, false, true, false, false],
      [false, false, false, true, false],
      [false, false, false, false, true],
    ],
  );
});

['the todos list renders', 'a TODOS banner', 'placeholders', 'TBDs', 'a plain sentence'].forEach((text) => {
  test(`"${text}" holds no draft marker`, () => {
    assert.equal(matches(text), false);
  });
});
