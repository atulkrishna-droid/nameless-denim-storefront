import type { NextFunction, Request, Response } from 'express';
import type { PrismaClient } from '../generated/prisma/client.js';
import type { AppConfig } from '../config/env.js';
import { hashOpaqueToken } from '../utils/security.js';

export const SESSION_COOKIE = 'nameless_sid';

export function readCookie(request: Request, name: string): string | null {
  const raw = request.headers.cookie;
  if (!raw) return null;
  for (const part of raw.split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) {
      try { return decodeURIComponent(value.join('=')); } catch { return null; }
    }
  }
  return null;
}

export function requireAuthentication(db: PrismaClient) {
  return async (request: Request, response: Response, next: NextFunction) => {
    try {
      const rawToken = readCookie(request, SESSION_COOKIE);
      if (!rawToken || rawToken.length > 200) { response.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Authentication is required' } }); return; }
      const session = await db.customerSession.findUnique({ where: { tokenHash: hashOpaqueToken(rawToken) }, include: { customer: true } });
      if (!session || session.revokedAt || session.expiresAt <= new Date() || session.customer.status !== 'ACTIVE') {
        response.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Authentication is required' } }); return;
      }
      request.auth = { customerId: session.customerId, status: session.customer.status, emailVerified: Boolean(session.customer.emailVerifiedAt) };
      next();
    } catch (error) { next(error); }
  };
}

export function sessionCookieOptions(config: AppConfig) {
  return { httpOnly: true, secure: config.nodeEnv === 'production', sameSite: 'lax' as const, path: '/api/v1', maxAge: config.sessionTtlHours * 60 * 60 * 1000 };
}
