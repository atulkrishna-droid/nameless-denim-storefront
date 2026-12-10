import type { NextFunction, Request, Response } from 'express';
import type { AppConfig } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function requireAllowedOrigin(config: AppConfig) {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!mutatingMethods.has(request.method)) { next(); return; }
    const origin = request.get('origin');
    if (!origin || !config.allowedOrigins.has(origin)) { next(new HttpError(403, 'ORIGIN_NOT_ALLOWED', 'Request origin is not allowed')); return; }
    next();
  };
}
