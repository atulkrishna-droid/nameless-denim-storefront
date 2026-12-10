import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  ALLOWED_ORIGINS: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
  DEV_ALLOWED_ORIGINS: z.string().optional(),
  SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(720).default(168),
  LOG_LEVEL: z.enum(['silent', 'info', 'warn', 'error']).default('info'),
});

export type AppConfig = {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  databaseUrl: string;
  allowedOrigins: Set<string>;
  sessionTtlHours: number;
  logLevel: 'silent' | 'info' | 'warn' | 'error';
};

export function parseEnvironment(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = schema.safeParse(source);
  if (!parsed.success) throw new Error(`Invalid server configuration: ${parsed.error.issues.map((issue) => issue.path.join('.') || 'environment').join(', ')}`);
  const originSource = parsed.data.NODE_ENV === 'development' && parsed.data.DEV_ALLOWED_ORIGINS?.trim()
    ? parsed.data.DEV_ALLOWED_ORIGINS
    : parsed.data.ALLOWED_ORIGINS;
  const originValues = originSource.split(',').map((origin) => origin.trim()).filter(Boolean);
  const allowedOrigins = new Set<string>();
  for (const origin of originValues) {
    let parsedOrigin: URL;
    try { parsedOrigin = new URL(origin); } catch { throw new Error('Invalid server configuration: ALLOWED_ORIGINS must contain exact origins'); }
    if (!['http:', 'https:'].includes(parsedOrigin.protocol) || parsedOrigin.origin !== origin || parsedOrigin.username || parsedOrigin.password) {
      throw new Error('Invalid server configuration: ALLOWED_ORIGINS must contain exact origins without paths or credentials');
    }
    if (parsed.data.NODE_ENV === 'production' && parsedOrigin.protocol !== 'https:') {
      throw new Error('Invalid server configuration: production ALLOWED_ORIGINS must use HTTPS');
    }
    allowedOrigins.add(origin);
  }
  if (allowedOrigins.size === 0) throw new Error('Invalid server configuration: ALLOWED_ORIGINS must contain at least one origin');
  if (parsed.data.NODE_ENV === 'production' && [...allowedOrigins].some((origin) => origin.includes('localhost') || origin.includes('127.0.0.1'))) {
    throw new Error('Invalid server configuration: production ALLOWED_ORIGINS must not include localhost');
  }
  return { nodeEnv: parsed.data.NODE_ENV, port: parsed.data.PORT, databaseUrl: parsed.data.DATABASE_URL, allowedOrigins, sessionTtlHours: parsed.data.SESSION_TTL_HOURS, logLevel: parsed.data.LOG_LEVEL };
}
