import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface DockerRunOptions {
  image: string;
  cmd: string[];
  timeoutMs?: number;
  maxOutputBytes?: number;
}

export interface DockerRunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  timedOut: boolean;
}

export function buildDockerArgs(opts: DockerRunOptions): string[] {
  return [
    'run',
    '--rm',
    '--network=none',
    '--read-only',
    '--user',
    '65534:65534',
    '--memory=128m',
    '--cpus=1',
    '--pids-limit=64',
    opts.image,
    ...opts.cmd,
  ];
}

export async function runInDockerSandbox(opts: DockerRunOptions): Promise<DockerRunResult> {
  const timeoutMs = opts.timeoutMs ?? 5000;
  const maxBytes = opts.maxOutputBytes ?? 32 * 1024;
  const args = buildDockerArgs(opts);

  try {
    const { stdout, stderr } = await execFileAsync('docker', args, {
      timeout: timeoutMs,
      maxBuffer: maxBytes,
    });
    return {
      stdout: stdout.slice(0, maxBytes),
      stderr: stderr.slice(0, maxBytes),
      exitCode: 0,
      timedOut: false,
    };
  } catch (err: unknown) {
    const e = err as { killed?: boolean; code?: number | string; stdout?: string; stderr?: string; message?: string };
    const timedOut = Boolean(e.killed) || /timed out|ETIMEDOUT/i.test(String(e.message || ''));
    return {
      stdout: String(e.stdout || '').slice(0, maxBytes),
      stderr: String(e.stderr || e.message || 'Sandbox error').slice(0, maxBytes),
      exitCode: typeof e.code === 'number' ? e.code : 1,
      timedOut,
    };
  }
}
