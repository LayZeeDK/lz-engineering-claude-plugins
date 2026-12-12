// Narrowing of untrusted values and the file reads the workspace scripts share. Repository-only; nothing here ships
// with the plugin.
//
// tools/evals/guards.ts has an errorMessage too, but it imports zod, which a workspace install does not carry, so
// importing it would break the workspace's own CI job.
import { readFileSync } from 'node:fs';

// An object with named fields: not null and not an array.
export function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// The parsed value, or which step failed and why, so each caller words its own fail-closed message.
export type JsonRead =
  | { readonly ok: true; readonly value: unknown }
  | { readonly ok: false; readonly step: 'read' | 'parse'; readonly reason: string };

// The file's text, or empty when it cannot be read; for inputs whose absence a later check reports by content.
export function readOrEmpty(file: string): string {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

export function readJson(file: string): JsonRead {
  let raw: string;

  try {
    raw = readFileSync(file, 'utf8');
  } catch (error) {
    return { ok: false, step: 'read', reason: errorMessage(error) };
  }

  try {
    const value: unknown = JSON.parse(raw);

    return { ok: true, value };
  } catch (error) {
    return { ok: false, step: 'parse', reason: errorMessage(error) };
  }
}
