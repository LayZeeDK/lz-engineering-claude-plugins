// The grader model: the two `claude plugin eval` grader types the cases use, `regex` on the last message
// or the trace and `tool_used` over the tool calls, as the CLI documents them. Slim runs are graded with it from their own
// transcripts, and `crosscheck` grades every plugin-eval run from its copied trace to catch a gap between this model
// and the CLI. Repository-only; nothing here ships with the plugin.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { readFrontmatter } from './cases.ts';
import { z } from 'zod';
import { errorMessage, exactObject, jsonLines, parseValue, readJson } from './guards.ts';
import { resultArmsSchema, resultPath, verdictListSchema, type GraderVerdict, type PlannedRun } from './run-set.ts';
import { caseTarget, git } from './stage.ts';
import { outFiles, slimOutputSchema, toolCalls, toTraceResult, traceLineSchema, traceResult, type ToolCall } from './trace.ts';

export interface GraderDef {
  readonly name: string;
  readonly type: 'regex' | 'tool_used';
  readonly pattern: string | null;
  readonly flags: string;
  readonly tool: string | null;
  readonly inputMatch: string | null;
  readonly min: number;
  readonly max: number | null;
  // with-only, both or unset; the CLI applies it when it scores, so the model only carries it.
  readonly arm: string | null;
  readonly target: 'last_message' | 'trace';
}

const keysOf: Record<GraderDef['type'], ReadonlySet<string>> = {
  regex: new Set(['type', 'pattern', 'flags', 'arm', 'target']),
  tool_used: new Set(['type', 'tool', 'input_match', 'min', 'max', 'arm']),
};

function isGraderType(value: unknown): value is GraderDef['type'] {
  return value === 'regex' || value === 'tool_used';
}

// file_exists and llm graders are not modelled, so a case that needs one fails here
// instead of passing unchecked.
export function readGrader(file: string): GraderDef {
  return parseGrader(file, readFileSync(file, 'utf8'));
}

const mustBeText = { error: 'must be a string' };
const text = z.string(mustBeText).nullable();
const wholeNumber = { error: 'must be a whole number of at least 0' };
const whole = z.int(wholeNumber).min(0, wholeNumber);

// A grader definition without its name, as readGrader and the check-cases fixtures read it: field types, the defaults
// of fields left out, and the rules without which no run could pass or fail it.
export const graderFieldsSchema = exactObject({
  type: z.enum(['regex', 'tool_used'], { error: (issue) => `${String(issue.input)} is not one the harness models (regex, tool_used)` }),
  pattern: text.default(null),
  flags: z.string(mustBeText).default(''),
  tool: text.default(null),
  inputMatch: text.default(null),
  min: whole.default(1),
  max: whole.nullable().default(null),
  arm: text.default(null),
  target: z.enum(['last_message', 'trace'], { error: (issue) => `${String(issue.input)} is not one the harness models (last_message, trace)` }).default('last_message'),
}).superRefine((fields, ctx) => {
  if (fields.type === 'regex' && fields.pattern === null) {
    ctx.addIssue({ code: 'custom', path: ['pattern'], message: 'is required for a regex grader' });
  }

  if (fields.type === 'tool_used' && fields.tool === null) {
    ctx.addIssue({ code: 'custom', path: ['tool'], message: 'is required for a tool_used grader' });
  }

  if (fields.max !== null && fields.min > fields.max) {
    ctx.addIssue({ code: 'custom', path: ['min'], message: `${String(fields.min)} is above max ${String(fields.max)}, so no run can pass` });
  }
});

function parseGrader(file: string, source: string): GraderDef {
  const fail = (what: string): Error => new Error(`${file}: ${what}`);
  const { data } = readFrontmatter(source);
  const { type } = data;

  if (!isGraderType(type)) {
    throw fail(`grader type ${String(type)} is not one the harness models (regex, tool_used)`);
  }

  const unknown = Object.keys(data).filter((key) => !keysOf[type].has(key));

  if (unknown.length > 0) {
    throw fail(`unknown grader keys ${unknown.join(', ')}`);
  }

  const { input_match: inputMatch, ...fields } = data;
  const def: GraderDef = { name: basename(file, '.md'), ...parseValue({ ...fields, inputMatch }, graderFieldsSchema, file) };

  // Compiled here, before any session is paid for, so a bad pattern never fails a finished run. An absent pattern
  // compiles as /null/, which is as valid as no pattern.
  const compile = (key: string, source: string | null, flags: string): void => {
    try {
      new RegExp(String(source), flags);
    } catch (error) {
      throw fail(`${key} is not a valid regex: ${errorMessage(error)}`);
    }
  };
  compile('pattern', def.pattern, def.flags);
  compile('input_match', def.inputMatch, '');

  return def;
}

export function readGraders(caseDir: string): GraderDef[] {
  const dir = `${caseDir}/graders`;

  return existsSync(dir)
    ? readdirSync(dir)
        .filter((name) => name.endsWith('.md'))
        .sort()
        .map((name) => readGrader(`${dir}/${name}`))
    : [];
}

// A case's graders as the cases tree a result records holds them: stage.ts's casesTree, `<plain root tree>+<-apply
// root tree>`, read from the repository's objects. The case path is `<repo>/evals/<root>/<suite>/<case>`; the root may
// have any name, and an `-apply` suffix selects the second tree. `recorded` is the `<suite>/<case>` the result's run
// set named, which a run set recorded under the old names spells differently from the case folder. A result that
// records no cases tree is read from the working tree.
export function readRecordedGraders(caseDir: string, recorded: string, casesTree: string | null): GraderDef[] {
  if (casesTree === null) {
    return readGraders(caseDir);
  }

  // Unanchored at the start: the greedy repository group starts the leftmost match at the first character.
  const found = /(.+)\/evals\/([^/]+?)(-apply)?\/[^/]+\/[^/]+$/.exec(caseDir);
  const trees = casesTree.split('+');
  const tree = trees[found?.[3] === undefined ? 0 : 1];

  if (found === null || trees.length !== 2 || tree === undefined) {
    throw new Error(`${caseDir}: cannot read its graders from the cases tree ${casesTree}`);
  }

  if (tree === 'none') {
    return [];
  }

  const repo = String(found[1]);

  // git lists nothing for a missing path, which would read as a case with no graders.
  if (git(repo, ['ls-tree', '--name-only', tree, '--', recorded]) === '') {
    throw new Error(`${recorded} is not in the recorded cases tree ${tree}`);
  }

  // -z: without it git quotes a non-ASCII path, which then fails the .md test.
  return git(repo, ['ls-tree', '-z', '--name-only', tree, '--', `${recorded}/graders/`])
    .split('\0')
    .filter((path) => path.endsWith('.md'))
    .sort()
    .map((path) => parseGrader(`${caseDir}/graders/${basename(path)}`, git(repo, ['cat-file', 'blob', `${tree}:${path}`])));
}

export interface Evidence {
  readonly calls: readonly ToolCall[];
  readonly lastMessage: string;
  // The saved trace file's text, one message per line; a slim run has none.
  readonly trace?: string;
}

function passes(def: GraderDef, evidence: Evidence): boolean {
  if (def.type === 'regex') {
    return new RegExp(def.pattern ?? '', def.flags).test(def.target === 'trace' ? (evidence.trace ?? '') : evidence.lastMessage);
  }

  const inputMatch = def.inputMatch === null ? null : new RegExp(def.inputMatch);
  const tools = (def.tool ?? '').split('|');
  const count = evidence.calls.filter(
    (call) => tools.includes(call.name) && (inputMatch === null || inputMatch.test(JSON.stringify(call.input ?? null))),
  ).length;

  return def.min <= count && (def.max === null || count <= def.max);
}

export function gradeRun(defs: readonly GraderDef[], evidence: Evidence): GraderVerdict[] {
  return defs.map((def) => ({ name: def.name, passed: passes(def, evidence), scored: true }));
}

// Claude Code names a project's transcript folder after its working directory, every character other than a letter or
// digit turned into `-`.
export function projectFolder(cwd: string): string {
  return cwd.replace(/[^A-Za-z0-9]/g, '-');
}

// The session's main transcript, then every forked agent's from `<session>/subagents/`.
export function sessionTranscripts(projects: string, cwd: string, session: string): string[] {
  const folder = `${projects}/${projectFolder(cwd)}`;
  const subagents = `${folder}/${session}/subagents`;
  const agents = existsSync(subagents) ? readdirSync(subagents).filter((name) => name.endsWith('.jsonl')) : [];

  return [`${folder}/${session}.jsonl`, ...agents.sort().map((name) => `${subagents}/${name}`)];
}

function uniqueCalls(calls: readonly ToolCall[]): ToolCall[] {
  const seen = new Set<string>();

  return calls.filter((call) => {
    const fresh = !seen.has(call.id);
    seen.add(call.id);

    return fresh;
  });
}

// A refused call, or a call whose result is an error (an Edit that found no match), changed nothing; a command that ran
// and exited non-zero, such as a test run with a failing test, did run.
function tookEffect(call: ToolCall): boolean {
  return !call.denied && (!call.isError || call.exitCode !== null);
}

// A slim run's evidence: the tool calls that took effect in every session its --out files name (a resume may fork a
// new one), with their subagents, each call once; and the reply of the latest --out file. Slim suites are graded only
// here, so they count effects; plugin-eval traces keep the CLI's count, which crosscheck compares against.
export function runEvidence(runDir: string, projectsDir: string): Evidence {
  const outs = outFiles(`${runDir}/raw`).map((file) => readJson(file, slimOutputSchema));
  const sessions = [
    ...new Map(outs.flatMap((out) => (out.session === null ? [] : [[out.session, out.cwd ?? ''] as const]))),
  ];

  if (sessions.length === 0) {
    throw new Error('no session id in any --out file');
  }

  const calls = sessions.flatMap(([session, cwd]) => {
    const files = sessionTranscripts(projectsDir, cwd, session);

    if (!existsSync(String(files[0]))) {
      throw new Error(`no transcript for session ${session}`);
    }

    return files.flatMap((file) => toolCalls(jsonLines(readFileSync(file, 'utf8'), traceLineSchema)));
  });
  const latest = outs.at(-1);

  return {
    calls: uniqueCalls(calls).filter(tookEffect),
    lastMessage: (latest === undefined ? null : toTraceResult(latest.result).resultText) ?? '',
  };
}

// A plugin-eval trace is the session's stream-json: the same assistant and user entries, then one result entry. Its
// text is what the CLI gives a regex grader with target: trace.
export function traceEvidence(text: string): Evidence {
  const entries = jsonLines(text, traceLineSchema);

  return { calls: uniqueCalls(toolCalls(entries)), lastMessage: traceResult(entries)?.resultText ?? '', trace: text };
}

export interface Disagreement {
  readonly caseName: string;
  readonly run: string;
  readonly side: 'with' | 'without';
  readonly grader: string;
  readonly cli: boolean;
  readonly model: boolean;
}

export interface Unchecked {
  readonly run: string;
  readonly reason: string;
}

// agree counts grader verdicts that match, disagree lists those that do not, and unchecked lists arms of runs the
// model could not grade (no copied trace, or a grader it does not model).
export interface Crosscheck {
  readonly agree: number;
  readonly disagree: readonly Disagreement[];
  readonly unchecked: readonly Unchecked[];
}

function cliVerdicts(value: unknown): Map<string, boolean> | null {
  if (value === null) {
    return null;
  }

  const parsed = verdictListSchema.safeParse(value);

  if (!parsed.success) {
    throw new Error(Array.isArray(value) ? 'an arm verdict has no name or passed' : 'arm verdicts are not a list');
  }

  return new Map(parsed.data.map(({ name, passed }) => [name, passed]));
}

function resultArms(runDir: string): z.infer<typeof resultArmsSchema> | Error {
  try {
    return readJson(resultPath(runDir), resultArmsSchema);
  } catch (error) {
    return new Error(errorMessage(error));
  }
}

// Grades every finished plugin-eval run of the plan from its copied traces with the graders of its staged case, and
// compares each verdict with the CLI's.
export function crosscheckRunSet(plan: readonly PlannedRun[], stageRoot: string): Crosscheck {
  let agree = 0;
  const disagree: Disagreement[] = [];
  const unchecked: Unchecked[] = [];
  const finished = plan.filter((run) => run.suite.backend === 'plugin-eval' && existsSync(resultPath(run.runDir)));

  for (const run of finished) {
    const result = resultArms(run.runDir);

    for (const side of ['with', 'without'] as const) {
      try {
        // A result.json that does not parse leaves each side unchecked with the reason.
        if (result instanceof Error) {
          throw result;
        }

        const { casesTree: cases, arms } = result;
        const cli = cliVerdicts(arms[side] ?? null);

        if (cli === null || cli.size === 0) {
          continue;
        }

        const trace = `${run.runDir}/raw/trace-${side}.jsonl`;

        if (!existsSync(trace)) {
          throw new Error(`no copied trace ${trace}`);
        }

        if (run.ref === null) {
          throw new Error('the run has no ref, so it has no staged case');
        }

        if (cases === null) {
          throw new Error('the result records no cases tree, so it has no staged case');
        }

        const target = caseTarget(stageRoot, run.ref, cases);

        if (!existsSync(target)) {
          throw new Error(`no stage holds the cases tree ${cases} the result records; stage the run's commit with those cases`);
        }

        // The stage of the commit a result records holds the case under the name the run set wrote.
        const defs = readGraders(`${target}/evals/${run.recorded.case}`);
        const unmodelled = [...cli.keys()].filter((name) => !defs.some((def) => def.name === name));

        if (unmodelled.length > 0) {
          throw new Error(`the staged case has no modelled grader ${unmodelled.join(', ')}`);
        }

        const model = gradeRun(defs, traceEvidence(readFileSync(trace, 'utf8')));

        for (const verdict of model.filter(({ name }) => cli.has(name))) {
          if (cli.get(verdict.name) === verdict.passed) {
            agree += 1;
          } else {
            disagree.push({
              caseName: run.recorded.case,
              run: run.runDir,
              side,
              grader: verdict.name,
              cli: !verdict.passed,
              model: verdict.passed,
            });
          }
        }
      } catch (error) {
        unchecked.push({ run: run.runDir, reason: `${side}: ${errorMessage(error)}` });
      }
    }
  }

  return { agree, disagree, unchecked };
}
