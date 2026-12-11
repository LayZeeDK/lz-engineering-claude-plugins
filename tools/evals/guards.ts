// Narrowing and parsing of the untrusted JSON and names the eval harness reads. Repository-only; nothing here ships
// with the plugin.
import { readFileSync } from 'node:fs';

import { z } from 'zod';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function requireRecord(value: unknown, what: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new Error(`${what} is not a JSON object`);
  }

  return value;
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

const namePattern = /^[a-z0-9][a-z0-9-]*$/;

// Names become folder names under a run set, so nothing that could leave it (`..`, a slash, a drive) gets through.
export function assertName(kind: string, value: string, pattern: RegExp = namePattern): string {
  if (!pattern.test(value)) {
    throw new Error(`${kind} name ${JSON.stringify(value)} must match ${String(pattern)}`);
  }

  return value;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function issueText(issue: z.core.$ZodIssue): string {
  const path = issue.path.map(String).join('.');

  return path === '' ? issue.message : `${path} ${issue.message}`;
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

export function readJson(path: string): unknown;
export function readJson<T>(path: string, schema: z.ZodType<T>): T;
export function readJson<T>(path: string, schema?: z.ZodType<T>): unknown {
  const text = readFileSync(path, 'utf8');

  return schema === undefined ? jsonValue(text, path) : parseJson(text, schema, path);
}

// A strict object whose own issues read as `must be a JSON object` and `unknown keys a, b`.
export function exactObject<TShape extends z.core.$ZodLooseShape>(shape: TShape): z.ZodObject<TShape, z.core.$strict> {
  return z.strictObject(shape, {
    error: (issue) => (issue.code === 'unrecognized_keys' ? `unknown keys ${issue.keys.join(', ')}` : 'must be a JSON object'),
  });
}

export function jsonLines(text: string): unknown[];
export function jsonLines<T>(text: string, schema: z.ZodType<T>): T[];
export function jsonLines<T>(text: string, schema?: z.ZodType<T>): unknown[] {
  const values = text.split('\n').flatMap((line): unknown[] => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });

  return schema === undefined
    ? values
    : values.flatMap((value) => {
        const parsed = schema.safeParse(value);

        return parsed.success ? [parsed.data] : [];
      });
}
