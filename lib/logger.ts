const LOG_LEVEL = process.env.NODE_ENV === 'development' || process.env.DEBUG === 'true';

type Level = 'info' | 'warn' | 'error';

export function log(level: Level, message: string, meta?: unknown): void {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] ${level.toUpperCase()}:`;

  if (level === 'error' || LOG_LEVEL) {
    if (meta !== undefined) {
      console[level](prefix, message, meta);
    } else {
      console[level](prefix, message);
    }
  }
}
