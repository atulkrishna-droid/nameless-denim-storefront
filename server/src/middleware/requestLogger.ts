import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';

export const requestLogger: RequestHandler = (request, response, next) => {
  const requestId = randomUUID();
  request.requestId = requestId;
  response.setHeader('X-Request-ID', requestId);
  const startedAt = process.hrtime.bigint();
  response.on('finish', () => {
    if (process.env.LOG_LEVEL === 'silent') return;
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    console.info(JSON.stringify({ level: 'info', requestId, method: request.method, status: response.statusCode, durationMs: Math.round(durationMs) }));
  });
  next();
};
