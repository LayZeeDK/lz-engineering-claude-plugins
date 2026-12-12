// Narrowing and parsing of the untrusted JSON and names the eval harness reads. Repository-only; nothing here ships
// with the plugin.
import { readFileSync } from 'node:fs';

import { z } from 'zod';

const namePattern = /^[a-z0-9][a-z0-9-]*$/;

// Names become folder names under a run set, so nothing that could leave it (`..`, a slash, a drive) gets through.
export function assertName(kind: string, value: string, pattern: RegExp = namePattern): string {
  if (!pattern.test(value)) {
    throw new Error(`${kind} name ${JSON.stringify(value)} must match ${String(pattern)}`);
  }

  return value;
}

// assertName as a schema, for names read from JSON: a bad one is reported at its path like every other field.
export function nameSchema(kind: string): z.ZodString {
  return z
    .string({ error: 'must be a string' })
    .regex(namePattern, { error: (issue) => `${kind} name ${JSON.stringify(issue.input)} must match ${String(namePattern)}` });
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// A record key that fails its schema reads as that schema's own message, not "Invalid key in record".
function issueText(issue: z.core.$ZodIssue): string {
  const path = issue.path.map(String).join('.');
  const message = issue.code === 'invalid_key' ? (issue.issues[0]?.message ?? issue.message) : issue.message;

  return path === '' ? message : `${path} ${message}`;
}

export function parseValue<T>(value: unknown, schema: z.ZodType<T>, what: string): T {
  const result = schema.safeParse(value);

  if (!result.success) {
    throw new Error(`${what}: ${result.error.issues.map(issueText).join('; ')}`);
  }

  return result.data;
}

function jsonValue(text: string, what: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${what} is not valid JSON: ${errorMessage(error)}`);
  }
}

export function parseJson<T>(text: string, schema: z.ZodType<T>, what: string): T {
  return parseValue(jsonValue(text, what), schema, what);
}

export function readJson<T>(path: string, schema: z.ZodType<T>): T {
  return parseJson(readFileSync(path, 'utf8'), schema, path);
}

// A strict object whose own issues read as `must be a JSON object` and `unknown keys a, b`.
export function exactObject<TShape extends z.core.$ZodLooseShape>(shape: TShape): z.ZodObject<TShape, z.core.$strict> {
  return z.strictObject(shape, {
    error: (issue) => (issue.code === 'unrecognized_keys' ? `unknown keys ${issue.keys.join(', ')}` : 'must be a JSON object'),
  });
}

// The values that match the schema, parsed, in order; every other value is dropped.
export function matching<T>(values: readonly unknown[], schema: z.ZodType<T>): T[] {
  return values.flatMap((value) => {
    const parsed = schema.safeParse(value);

    return parsed.success ? [parsed.data] : [];
  });
}

// The lines of text that are JSON and match the schema, parsed, in order; every other line is dropped.
export function jsonLines<T>(text: string, schema: z.ZodType<T>): T[] {
  return text.split('\n').flatMap((line): T[] => {
    try {
      return matching([JSON.parse(line)], schema);
    } catch {
      return [];
    }
  });
}
