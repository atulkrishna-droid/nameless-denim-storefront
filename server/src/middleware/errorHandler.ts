import { Prisma } from '../generated/prisma/client.js';
import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError.js';

export const errorHandler: ErrorRequestHandler = (error: unknown, request, response, _next) => {
  if (response.headersSent) return;
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'An unexpected error occurred';
  if (error instanceof HttpError) ({ status, code, message } = error);
  else if (error instanceof ZodError) { status = 400; code = 'VALIDATION_ERROR'; message = 'Request validation failed'; }
  else if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') { status = 409; code = 'CONFLICT'; message = 'A record with those details already exists'; }
  else if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') { status = 404; code = 'NOT_FOUND'; message = 'The requested record was not found'; }
  else if (error instanceof SyntaxError && 'status' in error && error.status === 400) { status = 400; code = 'INVALID_JSON'; message = 'Request body must be valid JSON'; }
  if (status >= 500 && process.env.NODE_ENV !== 'test') {
    const cause = error instanceof Error ? error.name : 'UnknownError';
    console.error(JSON.stringify({ level: 'error', requestId: request.requestId, cause }));
  }
  response.status(status).json({ error: { code, message, requestId: request.requestId } });
};
