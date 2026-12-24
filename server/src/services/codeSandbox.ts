import vm from 'node:vm';

export interface SandboxResult {
  stdout: string[];
  returnValue: string;
  timedOut: boolean;
  error: string | null;
}

export function runJsInSandbox(sourceCode: string, timeoutMs = 400): SandboxResult {
  const stdout: string[] = [];
  const context = vm.createContext({
    console: {
      log: (...args: unknown[]) => {
        if (stdout.length < 50) {
          stdout.push(args.map((a) => String(a)).join(' '));
        }
      },
    },
  });

  try {
    const result = vm.runInContext(sourceCode, context, { timeout: timeoutMs });
    return {
      stdout,
      returnValue: result !== undefined ? String(result) : '',
      timedOut: false,
      error: null,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Execution error';
    const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
    const timedOut = code === 'ERR_SCRIPT_EXECUTION_TIMEOUT' || /timed out|timeout/i.test(msg);
    return {
      stdout,
      returnValue: '',
      timedOut,
      error: timedOut ? 'Execution timed out (infinite loop or CPU limit exceeded)' : msg,
    };
  }
}
