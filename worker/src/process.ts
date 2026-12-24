import { spawn } from 'node:child_process';

export interface ProcessResult {
  code: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  aborted: boolean;
}

export interface ProcessOptions {
  cwd: string;
  env?: NodeJS.ProcessEnv;
  timeoutMs: number;
  signal?: AbortSignal;
  onStdoutLine?: (line: string) => void;
  onStderrLine?: (line: string) => void;
  maxCaptureBytes?: number;
}

/** Kill the whole process group so ffmpeg children never survive a timed-out job. */
function killTree(pid: number | undefined, fallback: { kill: (sig: NodeJS.Signals) => boolean }): void {
  if (pid && process.platform !== 'win32') {
    try {
      process.kill(-pid, 'SIGKILL');
      return;
    } catch {
      /* group already gone — fall through */
    }
  }
  try {
    fallback.kill('SIGKILL');
  } catch {
    /* ignore */
  }
}

/**
 * Run an executable with an argument array (never a shell string) and enforce a hard timeout.
 * Only arguments built server-side are ever passed here.
 */
export function runProcess(binary: string, args: string[], options: ProcessOptions): Promise<ProcessResult> {
  return new Promise((resolve) => {
    const child = spawn(binary, args, {
      cwd: options.cwd,
      env: options.env,
      shell: false,
      detached: process.platform !== 'win32',
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const cap = options.maxCaptureBytes ?? 8 * 1024 * 1024;
    let stdout = '';
    let stderr = '';
    let stdoutPartial = '';
    let stderrPartial = '';
    let timedOut = false;
    let aborted = false;
    let settled = false;

    const finish = (code: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', onAbort);
      if (stdoutPartial) options.onStdoutLine?.(stdoutPartial);
      if (stderrPartial) options.onStderrLine?.(stderrPartial);
      resolve({ code, stdout, stderr, timedOut, aborted });
    };

    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child.pid, child);
    }, options.timeoutMs);

    const onAbort = () => {
      aborted = true;
      killTree(child.pid, child);
    };
    if (options.signal) {
      if (options.signal.aborted) onAbort();
      else options.signal.addEventListener('abort', onAbort, { once: true });
    }

    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      if (stdout.length < cap) stdout += chunk;
      stdoutPartial += chunk;
      let idx: number;
      while ((idx = stdoutPartial.indexOf('\n')) >= 0) {
        const line = stdoutPartial.slice(0, idx).replace(/\r$/, '');
        stdoutPartial = stdoutPartial.slice(idx + 1);
        if (line) options.onStdoutLine?.(line);
      }
    });

    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk: string) => {
      if (stderr.length < cap) stderr += chunk;
      stderrPartial += chunk;
      let idx: number;
      while ((idx = stderrPartial.indexOf('\n')) >= 0) {
        const line = stderrPartial.slice(0, idx).replace(/\r$/, '');
        stderrPartial = stderrPartial.slice(idx + 1);
        if (line) options.onStderrLine?.(line);
      }
    });

    child.on('error', (err) => {
      stderr += `\nspawn error: ${err.message}`;
      finish(-1);
    });
    child.on('close', (code) => finish(code));
  });
}
