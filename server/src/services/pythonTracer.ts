export interface TraceRow {
  step: number;
  line: number;
  locals: Record<string, string>;
}

export interface TraceResponse {
  language: string;
  traceAvailable: boolean;
  notice?: string;
  rows: TraceRow[];
}

export const MAX_TRACE_STEPS = 1000;

export function buildPythonTraceScript(userCode: string): string {
  const encoded = Buffer.from(userCode, 'utf-8').toString('base64');
  return `
import sys, json, base64
code = base64.b64decode("${encoded}").decode("utf-8")
trace_rows = []
def tracer(frame, event, arg):
    if event == 'line' and frame.f_code.co_filename == '<user>':
        if len(trace_rows) >= ${MAX_TRACE_STEPS}:
            raise RuntimeError("Max trace steps exceeded")
        clean_locals = {k: repr(v) for k, v in frame.f_locals.items() if not k.startswith('__')}
        trace_rows.append({"step": len(trace_rows) + 1, "line": frame.f_lineno, "locals": clean_locals})
    return tracer
sys.settrace(tracer)
try:
    exec(compile(code, '<user>', 'exec'), {})
finally:
    sys.settrace(None)
print(json.dumps(trace_rows))
`.trim();
}

export function formatUnsupportedTrace(language: string): TraceResponse {
  return {
    language,
    traceAvailable: false,
    notice: 'Trace not available for this language yet',
    rows: [],
  };
}
