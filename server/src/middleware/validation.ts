import type { ZodType } from 'zod';
import { HttpError } from '../utils/httpError.js';

export function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Request validation failed');
  return result.data;
}
