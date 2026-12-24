import { config } from './config.js';

const levels: Record<string, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold = levels[config.logLevel] ?? 20;

function emit(level: 'debug' | 'info' | 'warn' | 'error', message: string, meta?: Record<string, unknown>): void {
  if (levels[level] < threshold) return;
  const line = JSON.stringify({ ts: new Date().toISOString(), level, msg: message, ...(meta ?? {}) });
  if (level === 'error' || level === 'warn') process.stderr.write(line + '\n');
  else process.stdout.write(line + '\n');
}

export const logger = {
  debug: (m: string, meta?: Record<string, unknown>) => emit('debug', m, meta),
  info: (m: string, meta?: Record<string, unknown>) => emit('info', m, meta),
  warn: (m: string, meta?: Record<string, unknown>) => emit('warn', m, meta),
  error: (m: string, meta?: Record<string, unknown>) => emit('error', m, meta),
};

/** Remove server-side absolute paths and control chars from user-facing error text. */
export function sanitizeMessage(input: string, maxLength = 280): string {
  let out = (input ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  out = out.replace(/(?:[A-Za-z]:)?(?:\/[\w.@%+-]+){2,}/g, '[internal path]');
  out = out.replace(/https?:\/\/[^\s]+/g, '[url]');
  if (out.length > maxLength) out = out.slice(0, maxLength - 1).trimEnd() + '…';
  return out;
}
