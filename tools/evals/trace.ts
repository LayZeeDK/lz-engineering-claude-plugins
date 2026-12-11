// Readers of what the Claude Code CLI itself wrote: the stream-json trace of a `claude plugin eval` run and the
// run-slim `--out` file. The model that ran, its cost and its tokens come from here, never from a field the harness
// or the eval command echoes back. Repository-only; nothing here ships with the plugin.
import { existsSync, readdirSync } from 'node:fs';
import { z } from 'zod';
import { jsonLines } from './guards.ts';
import type { Tokens } from './run-set.ts';

// One stream-json line: a JSON object. Each reader below picks the lines of its kind out of a list of them.
export const traceLineSchema = z.record(z.string(), z.unknown());

const initSchema = z.object({
  type: z.literal('system'),
  subtype: z.literal('init'),
  model: z.string().nullable().catch(null),
  claude_code_version: z.string().nullable().catch(null),
});

// A result line as the CLI wrote it; a field of the wrong type reads as absent.
const resultLineSchema = z.looseObject({
  type: z.literal('result'),
  session_id: z.string().optional().catch(undefined),
  total_cost_usd: z.number().optional().catch(undefined),
  num_turns: z.number().optional().catch(undefined),
  is_error: z.boolean().optional().catch(undefined),
  result: z.string().optional().catch(undefined),
  modelUsage: z.record(z.string(), z.unknown()).optional().catch(undefined),
});

// The last result line, or no fields at all when the session printed none.
export type ResultLine = Partial<z.infer<typeof resultLineSchema>>;

function pick<T>(entries: readonly unknown[], schema: z.ZodType<T>): T[] {
  return entries.flatMap((entry) => {
    const parsed = schema.safeParse(entry);

    return parsed.success ? [parsed.data] : [];
  });
}

function lastResult(entries: readonly unknown[]): ResultLine | null {
  return pick(entries, resultLineSchema).at(-1) ?? null;
}

export interface TraceModels {
  readonly init: string | null;
  readonly used: string[];
  readonly claudeCodeVersion: string | null;
}

// The init line's model and every modelUsage key of the last result line.
export function traceModels(entries: readonly unknown[]): TraceModels {
  const [init] = pick(entries, initSchema);

  return {
    init: init?.model ?? null,
    used: Object.keys(lastResult(entries)?.modelUsage ?? {}),
    claudeCodeVersion: init?.claude_code_version ?? null,
  };
}

const tokenCount = z.number().catch(0);

// One modelUsage value; a value that is not an object adds no tokens.
const modelTokensSchema = z.object({
  inputTokens: tokenCount,
  outputTokens: tokenCount,
  cacheReadInputTokens: tokenCount,
  cacheCreationInputTokens: tokenCount,
});

export function usageTokens(usage: ResultLine['modelUsage']): Tokens {
  const perModel = pick(Object.values(usage ?? {}), modelTokensSchema);
  const sum = (key: keyof z.infer<typeof modelTokensSchema>): number => perModel.reduce((total, model) => total + model[key], 0);

  return {
    input: sum('inputTokens'),
    output: sum('outputTokens'),
    cacheRead: sum('cacheReadInputTokens'),
    cacheCreation: sum('cacheCreationInputTokens'),
  };
}

export interface TraceResult {
  readonly sessionId: string | null;
  readonly costUsd: number;
  readonly turns: number;
  readonly isError: boolean;
  readonly resultText: string | null;
  readonly tokens: Tokens;
}

export function resultFacts(result: ResultLine): TraceResult {
  return {
    sessionId: result.session_id ?? null,
    costUsd: result.total_cost_usd ?? 0,
    turns: result.num_turns ?? 0,
    isError: result.is_error === true,
    resultText: result.result ?? null,
    tokens: usageTokens(result.modelUsage),
  };
}

// The last result line, or null when the session printed none (it was killed or crashed).
export function traceResult(entries: readonly unknown[]): TraceResult | null {
  const result = lastResult(entries);

  return result === null ? null : resultFacts(result);
}

// A usage limit ends a session at once with status 0 and is_error false; only its result text says so.
// The apostrophe is straight or curly (U+2019); a result object naming a rate limit in an error type also counts.
const limitText = new RegExp(`^You['${String.fromCharCode(0x2019)}]ve hit your .*limit`, 'i');

export function limitStopped(text: string | null, result?: unknown): boolean {
  return (text !== null && limitText.test(text)) || namesRateLimit(result);
}

const kindText = z.string().optional().catch(undefined);

// Every place a result or a side run can name its error kind; anything else reads as no kind.
const errorKindsSchema = z
  .object({
    type: kindText,
    subtype: kindText,
    error_type: kindText,
    error: z.union([z.string(), z.object({ type: kindText })]).optional().catch(undefined),
  })
  .catch({});

function namesRateLimit(result: unknown): boolean {
  const { type, subtype, error_type: errorType, error } = errorKindsSchema.parse(result);
  const kinds = [type, subtype, errorType, typeof error === 'string' ? error : error?.type];

  return kinds.some((kind) => kind !== undefined && /rate[_ -]?limit/i.test(kind));
}

export interface SlimOutput {
  readonly cwd: string | null;
  readonly status: number | null;
  readonly ms: number;
  // The session's last result line, or no fields when the session printed none (it timed out or crashed).
  readonly result: ResultLine;
  readonly session: string | null;
}

const sessionLineSchema = z.object({ session_id: z.string() });

// The run-slim `--out` file: {cwd, args, prompt, status, ms, stdout, stderr}, stdout being the session's
// `--output-format json` result object. Read leniently: a file that is not an object reads as every fallback.
export const slimOutputSchema = z
  .record(z.string(), z.unknown())
  .catch({})
  .pipe(
    z.object({
      cwd: z.string().nullable().catch(null),
      status: z.number().nullable().catch(null),
      ms: z.number().catch(0),
      stdout: z.string().optional().catch(undefined),
    }),
  )
  .transform(({ cwd, status, ms, stdout }): SlimOutput => {
    // Stryker disable next-line ArrayDeclaration: jsonLines drops a line that is not JSON, so a fallback list of strings reads as no entries, as the empty one does
    const entries = stdout === undefined ? [] : jsonLines(stdout, traceLineSchema);

    return { cwd, status, ms, result: lastResult(entries) ?? {}, session: pick(entries, sessionLineSchema).at(-1)?.session_id ?? null };
  });

export function slimOutput(raw: unknown): SlimOutput {
  return slimOutputSchema.parse(raw);
}

// A slim run's --out files in order: result.json, then result-resume-1.json, -2 and so on.
export function outFiles(rawDir: string): string[] {
  const resumes = existsSync(rawDir)
    ? readdirSync(rawDir).flatMap((name) => /^result-resume-(\d+)\.json$/.exec(name)?.[1] ?? []).map(Number)
    : [];

  return [
    `${rawDir}/result.json`,
    ...resumes.sort((a, b) => a - b).map((number) => `${rawDir}/result-resume-${String(number)}.json`),
  ].filter((file) => existsSync(file));
}

export interface ToolCall {
  readonly id: string;
  readonly name: string;
  readonly input: unknown;
  readonly isError: boolean;
  readonly denied: boolean;
  // A command that ran and exited non-zero is an error result that starts "Exit code <n>"; null for any other result.
  readonly exitCode: number | null;
}

// The conversation's own entries; others, such as an api-request-blob, repeat its messages.
const conversationSchema = z.object({
  type: z.enum(['assistant', 'user']),
  message: z.object({ content: z.array(z.unknown()) }),
  permissionDecision: z.object({ decision: z.string().optional().catch(undefined) }).optional().catch(undefined),
});

const toolUseSchema = z.object({ type: z.literal('tool_use'), id: z.unknown().optional(), name: z.unknown().optional(), input: z.unknown().optional() });

const toolResultSchema = z.object({
  type: z.literal('tool_result'),
  tool_use_id: z.unknown().optional(),
  is_error: z.boolean().catch(false),
  content: z.unknown().optional(),
});

interface Part {
  readonly part: unknown;
  readonly entry: z.infer<typeof conversationSchema>;
}

function parts(entries: readonly unknown[]): Part[] {
  return pick(entries, conversationSchema).flatMap((entry) => entry.message.content.map((part) => ({ part, entry })));
}

// Claude Code 2.1.327 records a refused call only as an error tool_result with this text, in plugin-eval traces
// (dontAsk mode) and in slim transcripts alike; no permissionDecision entry is written.
function refusal(content: unknown): boolean {
  return /^Permission to use \S+ .*has been denied/.test(resultText(content));
}

const textPartSchema = z.object({ text: z.string() });

// Both callers match patterns anchored at the start that cannot cross a newline, so only the first line counts, and
// content that is not text (null, a number, an object as JSON gives it) reads as a line neither pattern matches.
function resultText(content: unknown): string {
  if (!Array.isArray(content)) {
    return String(content);
  }

  return content
    .map(
      (part) =>
        textPartSchema.safeParse(part).data?.text ??
        // Stryker disable next-line StringLiteral: the text standing in for a part without text matches neither pattern, and no match can cross the newline after it
        '',
    )
    .join('\n');
}

function exitCode(isError: boolean, content: unknown): number | null {
  const code = isError ? /^Exit code (\d+)/.exec(resultText(content))?.[1] : undefined;

  return code === undefined ? null : Number(code);
}

export function toolCalls(entries: readonly unknown[]): ToolCall[] {
  const all = parts(entries);
  const results = new Map(
    all.flatMap(({ part, entry }) => {
      const parsed = toolResultSchema.safeParse(part);

      return parsed.success ? [[parsed.data.tool_use_id, { result: parsed.data, entry }] as const] : [];
    }),
  );

  return pick(
    all.map(({ part }) => part),
    toolUseSchema,
  ).map((use) => {
    const found = results.get(use.id);
    const isError = found?.result.is_error === true;
    const content = found?.result.content;

    return {
      id: String(use.id),
      name: String(use.name),
      input: use.input,
      isError,
      denied: found?.entry.permissionDecision?.decision === 'reject' || (isError && refusal(content)),
      exitCode: exitCode(isError, content),
    };
  });
}

// The requested alias or its dated id (`<model>-20251001`) names the same model.
export function namesModel(requested: string, model: string): boolean {
  return model === requested || new RegExp(`^${requested.replaceAll('.', '\\.')}-\\d{8}$`).test(model);
}

// Null when the session ran on the requested model. Other modelUsage keys are allowed only as the CLI's own side calls
// (Haiku family); any other model, such as a silent fallback to an older Opus, refuses the run.
export function modelRefusal(requested: string, init: string | null, used: readonly string[]): string | null {
  if (init === null) {
    return `the CLI output names no model; ${requested} was requested`;
  }

  if (!namesModel(requested, init)) {
    return `model mismatch: ${init} ran where ${requested} was requested`;
  }

  if (!used.includes(init)) {
    return `model mismatch: modelUsage (${used.join(', ') || 'empty'}) does not name ${init}`;
  }

  const extra = used.find((model) => !namesModel(requested, model) && !/^claude-haiku-/.test(model));

  return extra === undefined ? null : `model mismatch: ${extra} also ran beside ${requested}`;
}
